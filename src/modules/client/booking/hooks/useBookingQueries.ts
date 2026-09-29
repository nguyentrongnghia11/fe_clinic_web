"use client"

import { useQuery } from "@tanstack/react-query"
import {
  getDoctorsAction,
  getPatientProfilesAction,
  getSpecialtyServicesAction,
  getSpecialtyScheduleDatesAction,
  getAvailabilityAction,
  getScheduleDatesAction,
  getSpecialtyAvailabilityAction,
} from "../actions/booking.actions"
import type { Doctor, PatientProfile, SpecialtyService, Availability, TimeSlot as Slot } from "../services/bookingService"
import { useMemo, useState, useEffect, useTransition } from "react"
import { useSearchParams } from "next/navigation"
import { BOOKING_FLOWS, parseBookingFlow, type BookingFlow, receptionPlaceholder } from "../utils/bookingHelpers"
import {
  findBranchBySlugOrId,
  findSpecialtyBySlugOrId,
  findDoctorBySlugOrId,
  findServicePackageBySlugOrId,
  toSlug,
} from "@/common/utils/slug"
import type { HealthPackage } from "@/modules/client/directory/types/directory.types"

// ─────────────────────────────────────────────────────────────
// 1. REACT QUERY KEYS & BASIC DATA QUERIES
// ─────────────────────────────────────────────────────────────
export const bookingQueryKeys = {
  doctors: ["booking", "doctors"] as const,
  profiles: ["booking", "profiles"] as const,
  specialtyServices: (branchId?: string, specialtyId?: string) =>
    ["booking", "specialty-services", branchId || "", specialtyId || ""] as const,
  specialtyScheduleDates: (serviceId?: string) =>
    ["booking", "specialty-schedule-dates", serviceId || ""] as const,
  availability: (doctorId?: string, branchId?: string, date?: string) =>
    ["booking", "availability", doctorId || "", branchId || "", date || ""] as const,
}

export function useBookingDoctors(enabled = true) {
  return useQuery<Doctor[]>({
    queryKey: bookingQueryKeys.doctors,
    queryFn: async () => {
      const res = await getDoctorsAction()
      if (!res.success) throw new Error(res.error)
      return res.data || []
    },
    enabled,
    staleTime: 5 * 60 * 1000,
  })
}

export function usePatientProfilesQuery(enabled = true) {
  return useQuery<PatientProfile[]>({
    queryKey: bookingQueryKeys.profiles,
    queryFn: async () => {
      const res = await getPatientProfilesAction()
      if (!res.success) throw new Error(res.error)
      return res.data || []
    },
    enabled,
    staleTime: 2 * 60 * 1000,
  })
}

export function useSpecialtyServicesQuery(branchId?: string, specialtyId?: string, enabled = true) {
  return useQuery<SpecialtyService[]>({
    queryKey: bookingQueryKeys.specialtyServices(branchId, specialtyId),
    queryFn: async () => {
      if (!specialtyId) return []
      const res = await getSpecialtyServicesAction(branchId, specialtyId)
      if (!res.success) throw new Error(res.error)
      return res.data || []
    },
    enabled: Boolean(enabled && specialtyId),
    staleTime: 5 * 60 * 1000,
  })
}

export function useSpecialtyScheduleDatesQuery(servicePackageId?: string, enabled = true) {
  return useQuery<string[]>({
    queryKey: bookingQueryKeys.specialtyScheduleDates(servicePackageId),
    queryFn: async () => {
      if (!servicePackageId) return []
      const res = await getSpecialtyScheduleDatesAction(servicePackageId)
      if (!res.success) throw new Error(res.error)
      return res.data || []
    },
    enabled: Boolean(enabled && servicePackageId),
    staleTime: 2 * 60 * 1000,
  })
}

export function useDoctorAvailabilityQuery(
  doctorId?: string,
  branchId?: string,
  date?: string,
  enabled = true
) {
  return useQuery<Availability>({
    queryKey: bookingQueryKeys.availability(doctorId, branchId, date),
    queryFn: async () => {
      if (!doctorId || !branchId || !date) {
        return { doctorId: doctorId || "", date: date || "", slots: [], hasSchedule: false }
      }
      const res = await getAvailabilityAction(doctorId, branchId, date)
      if (!res.success) throw new Error(res.error)
      return res.data
    },
    enabled: Boolean(enabled && doctorId && branchId && date),
    staleTime: 60 * 1000,
  })
}

// ─────────────────────────────────────────────────────────────
// 2. URL SYNC HOOK
// ─────────────────────────────────────────────────────────────
export function useBookingUrlSync(directory?: any, doctors: Doctor[] = []) {
  const searchParams = useSearchParams()

  const urlFlow = searchParams.get("flow") || searchParams.get("type")
  const rawDoctorParam = searchParams.get("doctor") || searchParams.get("doctorId")
  const bookingFlow: BookingFlow = rawDoctorParam && !urlFlow ? "doctor" : parseBookingFlow(urlFlow)
  const isFollowupMode = bookingFlow === "followup" || searchParams.get("flow") === "followup"
  const followupDiagnosis = searchParams.get("diagnosis") || ""
  const rawLastVisit = searchParams.get("lastVisit") || searchParams.get("date") || ""
  const followupLastVisitDate = rawLastVisit.replace(/-/g, "/")

  const flowConfig = useMemo(() => {
    return BOOKING_FLOWS.find((item) => item.id === bookingFlow) ?? BOOKING_FLOWS[0]
  }, [bookingFlow])

  const choosesDoctor = bookingFlow === "online-consultation" || bookingFlow === "doctor" || isFollowupMode
  const isDoctorShiftBooking = bookingFlow === "doctor" || bookingFlow === "online-consultation"
  const showsDoctorPicker = choosesDoctor
  const isHealthPackage = bookingFlow === "health-package"
  const hasDoctorStep = !choosesDoctor && !isHealthPackage

  const steps = useMemo(() => [
    bookingFlow === "health-package" ? "Gói khám sức khỏe" : choosesDoctor ? "Bác sĩ phụ trách" : "Dịch vụ khám",
    "Ngày & Giờ",
    "Hồ sơ người bệnh",
    "Xác nhận thông tin",
    "Thanh toán",
  ], [bookingFlow, choosesDoctor])

  // Raw query params
  const rawBranchParam = searchParams.get("branch") || searchParams.get("branchId")
  const rawSpecialtyParam = searchParams.get("specialty") || searchParams.get("specialtyId")
  const rawServiceParam = searchParams.get("service") || searchParams.get("serviceId")
  const rawPackageParam = searchParams.get("package") || searchParams.get("packageId")
  const requestedProfileId = searchParams.get("profileId")

  // Resolved entities
  const matchedBranch = useMemo(() => {
    return findBranchBySlugOrId(directory?.branches, rawBranchParam)
  }, [directory?.branches, rawBranchParam])
  const requestedBranchId = matchedBranch?.id || rawBranchParam || ""

  const matchedSpecialty = useMemo(() => {
    return findSpecialtyBySlugOrId(directory?.specialties, rawSpecialtyParam)
  }, [directory?.specialties, rawSpecialtyParam])

  const requestedSpecialtyId = useMemo(() => {
    if (matchedSpecialty) return String(matchedSpecialty.id)
    if (!rawSpecialtyParam) return ""
    const foundDoc = doctors.find(
      (d) => d.specialtyID === rawSpecialtyParam || toSlug(d.specialtyName) === toSlug(rawSpecialtyParam)
    )
    return foundDoc?.specialtyID || rawSpecialtyParam
  }, [matchedSpecialty, rawSpecialtyParam, doctors])

  const requestedDoctor = useMemo(() => {
    if (!rawDoctorParam || !doctors.length) return null
    return findDoctorBySlugOrId(doctors, rawDoctorParam) ?? null
  }, [rawDoctorParam, doctors])

  return {
    searchParams,
    bookingFlow,
    isFollowupMode,
    followupDiagnosis,
    followupLastVisitDate,
    flowConfig,
    choosesDoctor,
    isDoctorShiftBooking,
    showsDoctorPicker,
    isHealthPackage,
    hasDoctorStep,
    steps,
    rawBranchParam,
    rawSpecialtyParam,
    rawServiceParam,
    rawPackageParam,
    requestedProfileId,
    matchedBranch,
    requestedBranchId,
    matchedSpecialty,
    requestedSpecialtyId,
    requestedDoctor,
  }
}

// ─────────────────────────────────────────────────────────────
// 3. SELECTION DOMAIN HOOK
// ─────────────────────────────────────────────────────────────
export interface UseBookingSelectionOptions {
  bookingFlow: string
  isHealthPackage: boolean
  isDoctorShiftBooking: boolean
  isFollowupMode: boolean
  showsDoctorPicker: boolean
  directory: any
  doctors: Doctor[]
  healthPackages: HealthPackage[]
  rawServiceParam?: string | null
  rawPackageParam?: string | null
  requestedBranchId?: string
  requestedSpecialtyId?: string
  requestedDoctor?: Doctor | null
  setError: (msg: string) => void
}

export function useBookingSelection({
  bookingFlow,
  isHealthPackage,
  isDoctorShiftBooking,
  isFollowupMode,
  showsDoctorPicker,
  directory,
  doctors,
  healthPackages,
  rawServiceParam,
  rawPackageParam,
  requestedBranchId,
  requestedSpecialtyId,
  requestedDoctor,
  setError,
}: UseBookingSelectionOptions) {
  const [specialty, setSpecialty] = useState("")
  const [selectedSpecialtyId, setSelectedSpecialtyId] = useState("")
  const [selectedBranchId, setSelectedBranchId] = useState("")
  const [doctor, setDoctor] = useState<Doctor | null>(null)
  const [specialtyServices, setSpecialtyServices] = useState<SpecialtyService[]>([])
  const [specialtyService, setSpecialtyService] = useState<SpecialtyService | null>(null)
  const [healthPackageCode, setHealthPackageCode] = useState("")
  const [healthPackage, setHealthPackage] = useState<HealthPackage | null>(null)
  const [healthPackageBranchId, setHealthPackageBranchId] = useState("")

  const isFacilityFirst = bookingFlow === "facility"

  // Initial Sync from URL & Doctors
  useEffect(() => {
    if (isHealthPackage || !doctors.length) return
    let isCancelled = false

    const syncInitialParams = async () => {
      if (bookingFlow === "specialty" && requestedSpecialtyId) {
        const assignedDoctor =
          doctors.find(
            (item) => item.specialtyID === requestedSpecialtyId && (!requestedBranchId || item.branchId === requestedBranchId)
          ) ?? doctors.find((item) => item.specialtyID === requestedSpecialtyId)

        if (assignedDoctor) {
          setSpecialty(assignedDoctor.specialtyName)
          setSelectedSpecialtyId(assignedDoctor.specialtyID)

          if (requestedBranchId) {
            setSelectedBranchId(requestedBranchId)
            setDoctor(assignedDoctor)
            const servicesResult = await getSpecialtyServicesAction(requestedBranchId, assignedDoctor.specialtyID)
            if (isCancelled) return
            if (servicesResult.success) {
              setSpecialtyServices(servicesResult.data)
              const selectedService = findServicePackageBySlugOrId(servicesResult.data, rawServiceParam) ?? null
              setSpecialtyService(selectedService)
              if (selectedService) setDoctor({ ...assignedDoctor, consultationFee: selectedService.price })
            }
          } else {
            setSelectedBranchId("")
            setDoctor(receptionPlaceholder("", assignedDoctor.specialtyID, assignedDoctor.specialtyName))
          }
          return
        }
      }

      if (bookingFlow === "facility" && requestedBranchId) {
        setSelectedBranchId(requestedBranchId)
      }

      if (requestedDoctor) {
        setDoctor(requestedDoctor)
        setSpecialty(requestedDoctor.specialtyName)
        setSelectedSpecialtyId(requestedDoctor.specialtyID)
        setSelectedBranchId(requestedDoctor.branchId)

        if (bookingFlow !== "doctor" || isFollowupMode) {
          const servicesResult = await getSpecialtyServicesAction(requestedDoctor.branchId, requestedDoctor.specialtyID)
          if (isCancelled) return
          if (servicesResult.success) {
            setSpecialtyServices(servicesResult.data)
            if (isFollowupMode) {
              const followupSrv = servicesResult.data.find(
                (srv) => srv.code.toUpperCase().includes("FOLLOWUP") || srv.name.toLowerCase().includes("tái khám")
              )
              if (followupSrv) {
                setSpecialtyService(followupSrv)
                setDoctor({ ...requestedDoctor, consultationFee: followupSrv.price })
              }
            } else if (rawServiceParam) {
              const srv = findServicePackageBySlugOrId(servicesResult.data, rawServiceParam)
              if (srv) {
                setSpecialtyService(srv)
                setDoctor({ ...requestedDoctor, consultationFee: srv.price })
              }
            }
          }
        }
      }
    }

    void syncInitialParams()

    return () => {
      isCancelled = true
    }
  }, [doctors, bookingFlow, requestedSpecialtyId, requestedBranchId, requestedDoctor, rawServiceParam, isFollowupMode, isHealthPackage])

  // Sync health package from URL params
  useEffect(() => {
    if (!isHealthPackage || !healthPackages.length || healthPackage || healthPackageBranchId) return

    const requested = rawPackageParam
      ? findServicePackageBySlugOrId(healthPackages, rawPackageParam)
      : undefined

    const initialBranchId =
      requested?.branchId ?? (requestedBranchId && healthPackages.some((item) => item.branchId === requestedBranchId) ? requestedBranchId : "")

    if (initialBranchId) {
      setHealthPackageBranchId(initialBranchId)
      setSelectedBranchId(initialBranchId)
    }

    if (requested) {
      setHealthPackageCode(requested.code)
      setHealthPackage(requested)
      setSpecialtyService(requested as any)
    }
  }, [healthPackage, healthPackageBranchId, healthPackages, isHealthPackage, rawPackageParam, requestedBranchId])

  // Computed data
  const doctorDerivedSpecialties = useMemo(() => {
    const map = new Map<string, any>()
    for (const d of doctors) {
      if (d.specialtyID && !map.has(String(d.specialtyID))) {
        map.set(String(d.specialtyID), {
          id: Number(d.specialtyID) || d.specialtyID,
          name: d.specialtyName || "Chuyên khoa",
          description: "",
        })
      }
    }
    return Array.from(map.values())
  }, [doctors])

  const rawSpecialties = directory?.specialties ?? directory?.departments ?? []
  const specialtyList = rawSpecialties.length > 0 ? rawSpecialties : doctorDerivedSpecialties
  const selectedSpecialty = specialtyList.find((item: any) => String(item.id) === selectedSpecialtyId)

  const appointmentBranches = useMemo(() => {
    const allBranches: any[] = directory?.branches ?? []
    if (!selectedSpecialtyId) {
      return isFacilityFirst ? allBranches : allBranches.filter((branch) =>
        doctors.some((d) => d.branchId === branch.id)
      )
    }
    const hasSpecialtyBranchData = (selectedSpecialty?.branches?.length ?? 0) > 0
    if (hasSpecialtyBranchData) {
      return allBranches.filter((branch) =>
        selectedSpecialty!.branches!.some((entry: any) => entry.branchId === branch.id)
      )
    }
    const branchIdsWithSpecialty = new Set(
      doctors.filter((d) => d.specialtyID === selectedSpecialtyId).map((d) => d.branchId)
    )
    return branchIdsWithSpecialty.size > 0
      ? allBranches.filter((branch) => branchIdsWithSpecialty.has(branch.id))
      : allBranches
  }, [directory?.branches, selectedSpecialtyId, selectedSpecialty, isFacilityFirst, doctors])

  const filteredDoctors = useMemo(() => {
    return doctors.filter((item) => item.specialtyID === selectedSpecialtyId)
  }, [doctors, selectedSpecialtyId])

  const facilityBranches = useMemo(() => {
    return (directory?.branches ?? []).filter((branch: any) =>
      healthPackages.length === 0 || healthPackages.some((item) => item.branchId === branch.id)
    )
  }, [directory?.branches, healthPackages])

  const facilityPackages = useMemo(() => {
    const activeBranch = healthPackageBranchId || selectedBranchId
    return activeBranch
      ? healthPackages.filter((item) => item.branchId === activeBranch)
      : []
  }, [healthPackageBranchId, selectedBranchId, healthPackages])

  const branchName = (bId: string) => (!bId ? "" : directory?.branches?.find((item: any) => item.id === bId)?.name || "")

  // Actions
  const chooseDoctor = (item: Doctor) => {
    setDoctor(item)
    setSpecialty(item.specialtyName)
    setSelectedBranchId(item.branchId)
    setSelectedSpecialtyId(item.specialtyID)
    setError("")
    setSpecialtyServices([])
    setSpecialtyService(null)
    if (isDoctorShiftBooking) return

    void getSpecialtyServicesAction(item.branchId, item.specialtyID).then((result) => {
      if (!result.success) return setError(result.error)
      setSpecialtyServices(result.data)
    })
  }

  const chooseSpecialty = (specialtyId: string, specialtyName: string) => {
    const assignedDoctor =
      doctors.find((item) => item.specialtyID === specialtyId && (!isFacilityFirst || item.branchId === selectedBranchId)) ?? null
    setSpecialty(specialtyName)
    setSelectedSpecialtyId(specialtyId)
    if (!isFacilityFirst) setSelectedBranchId("")
    setDoctor(
      showsDoctorPicker
        ? null
        : (isFacilityFirst && selectedBranchId
            ? (assignedDoctor ?? receptionPlaceholder(selectedBranchId, specialtyId, specialtyName))
            : receptionPlaceholder("", specialtyId, specialtyName))
    )
    setSpecialtyService(null)
    setSpecialtyServices([])
    setError("")
    if (!showsDoctorPicker) {
      void getSpecialtyServicesAction(isFacilityFirst ? selectedBranchId : undefined, specialtyId).then((result) => {
        if (!result.success) return setError(result.error)
        setSpecialtyServices(result.data)
      })
    }
  }

  const chooseBranch = (branchId: string) => {
    setSelectedBranchId(branchId)
    setError("")
    if (isHealthPackage) return
    if (!isFacilityFirst) {
      if (selectedSpecialtyId) {
        void getSpecialtyServicesAction(branchId, selectedSpecialtyId).then((result) => {
          if (!result.success) return setError(result.error)
          setSpecialtyServices(result.data)
        })
      }
    } else {
      if (selectedSpecialtyId) {
        void getSpecialtyServicesAction(branchId, selectedSpecialtyId).then((result) => {
          if (!result.success) return setError(result.error)
          setSpecialtyServices(result.data)
        })
      }
    }
  }

  return {
    specialty,
    setSpecialty,
    selectedSpecialtyId,
    setSelectedSpecialtyId,
    selectedBranchId,
    setSelectedBranchId,
    doctor,
    setDoctor,
    specialtyServices,
    setSpecialtyServices,
    specialtyService,
    setSpecialtyService,
    healthPackageCode,
    setHealthPackageCode,
    healthPackage,
    setHealthPackage,
    healthPackageBranchId,
    setHealthPackageBranchId,
    specialtyList,
    selectedSpecialty,
    appointmentBranches,
    filteredDoctors,
    facilityBranches,
    facilityPackages,
    branchName,
    chooseDoctor,
    chooseSpecialty,
    chooseBranch,
  }
}

// ─────────────────────────────────────────────────────────────
// 4. SCHEDULE DOMAIN HOOK
// ─────────────────────────────────────────────────────────────
export interface UseBookingScheduleOptions {
  isHealthPackage: boolean
  isDoctorShiftBooking: boolean
  choosesDoctor: boolean
  hasDoctorStep: boolean
  doctor: Doctor | null
  setDoctor: React.Dispatch<React.SetStateAction<Doctor | null>>
  specialtyService: SpecialtyService | null
  healthPackage: HealthPackage | null
  selectedBranchId: string
  healthPackageBranchId: string
  selectedSpecialtyId: string
  doctors: Doctor[]
  directory: any
  setError: (msg: string) => void
  handleActionError: (msg: string) => void
}

export function useBookingSchedule({
  isHealthPackage,
  isDoctorShiftBooking,
  choosesDoctor,
  hasDoctorStep,
  doctor,
  setDoctor,
  specialtyService,
  healthPackage,
  selectedBranchId,
  healthPackageBranchId,
  selectedSpecialtyId,
  doctors,
  directory,
  setError,
  handleActionError,
}: UseBookingScheduleOptions) {
  const [, startTransition] = useTransition()
  const [dates, setDates] = useState<string[]>([])
  const [date, setDate] = useState("")
  const [slots, setSlots] = useState<Slot[]>([])
  const [time, setTime] = useState("")
  const [healthPackageScheduleId, setHealthPackageScheduleId] = useState("")
  const [monthIndex, setMonthIndex] = useState(0)
  const [hpMonthIndex, setHpMonthIndex] = useState(0)
  const [availableDoctors, setAvailableDoctors] = useState<Array<{ doctor: Doctor; slotId: string }>>([])
  const [loadingAvailableDoctors, setLoadingAvailableDoctors] = useState(false)
  const [selectedDoctorSlotId, setSelectedDoctorSlotId] = useState("")
  const [loadingSlots, setLoadingSlots] = useState(false)

  // Auto load dates when doctor/service selected
  useEffect(() => {
    if (isHealthPackage) return
    let isCancelled = false

    if (isDoctorShiftBooking) {
      if (!doctor?.id || !doctor?.branchId) return
      setLoadingSlots(true)
      void getScheduleDatesAction(doctor.id, doctor.branchId).then((res) => {
        if (isCancelled) return
        setLoadingSlots(false)
        if (res.success && res.data.length) {
          setDates(res.data)
          if (date && !res.data.includes(date)) {
            setDate("")
            setTime("")
          }
        } else {
          setDates([])
          setDate("")
          setTime("")
        }
      })
      return () => {
        isCancelled = true
      }
    }

    if (specialtyService?.id) {
      setLoadingSlots(true)
      void getSpecialtyScheduleDatesAction(specialtyService.id).then((res) => {
        if (isCancelled) return
        setLoadingSlots(false)
        if (res.success && res.data.length) {
          setDates(res.data)
          if (date && !res.data.includes(date)) {
            setDate("")
            setTime("")
          }
        } else {
          setDates([])
          setDate("")
          setTime("")
        }
      })
      return () => {
        isCancelled = true
      }
    }
  }, [specialtyService?.id, doctor?.id, doctor?.branchId, isDoctorShiftBooking, isHealthPackage])

  // Load timeslots when date selected
  useEffect(() => {
    if (!date || isHealthPackage) {
      if (!isHealthPackage) setSlots([])
      return
    }
    let isCancelled = false

    if (isDoctorShiftBooking) {
      if (!doctor?.id || !doctor?.branchId) return
      setLoadingSlots(true)
      void getAvailabilityAction(doctor.id, doctor.branchId, date).then((res) => {
        if (isCancelled) return
        setLoadingSlots(false)
        if (res.success) {
          const availSlots: Slot[] = res.data.slots.map((s) => ({
            ...s,
            id: s.id || `${date}_${s.startTime}`,
            doctorSlotId: s.id,
            occupiedCount: s.occupiedCount ?? 0,
            remainingCapacity: s.remainingCapacity ?? Math.max(0, (s.capacity || 1) - (s.occupiedCount || 0)),
          }))
          setSlots(availSlots)
        } else {
          handleActionError(res.error)
          setSlots([])
        }
      })
      return () => {
        isCancelled = true
      }
    }

    if (specialtyService?.id) {
      setLoadingSlots(true)
      void getSpecialtyAvailabilityAction(specialtyService.id, date).then((res) => {
        if (isCancelled) return
        setLoadingSlots(false)
        if (res.success) {
          const raw = res.data.slots || []
          const mapped: Slot[] = raw.map((s) => ({
            id: s.id,
            startTime: s.startTime,
            endTime: s.endTime,
            isAvailable: s.isAvailable,
            capacity: s.capacity,
            occupiedCount: (s as any).occupiedCount ?? (s as any).occupied ?? 0,
            remainingCapacity: (s as any).remainingCapacity ?? Math.max(0, (s.capacity || 1) - ((s as any).occupiedCount || 0)),
            doctorSlotId: (s as any).doctorSlotId || s.id,
          }))
          setSlots(mapped)
        } else {
          handleActionError(res.error)
          setSlots([])
        }
      })
      return () => {
        isCancelled = true
      }
    }
  }, [date, specialtyService?.id, doctor?.id, doctor?.branchId, isDoctorShiftBooking, isHealthPackage])

  // Load health package dates & slots
  const effectiveHpBranchId = healthPackageBranchId || selectedBranchId
  const healthPackageSchedules = useMemo(() => {
    return (healthPackage?.schedules || []).filter(
      (s: any) => !effectiveHpBranchId || s.branchId === effectiveHpBranchId
    )
  }, [healthPackage, effectiveHpBranchId])

  const hpAvailableDates = useMemo(() => {
    return Array.from(new Set(healthPackageSchedules.map((s: any) => s.workDate.slice(0, 10)))).sort()
  }, [healthPackageSchedules])

  const activeHpDates = isHealthPackage ? hpAvailableDates : dates

  useEffect(() => {
    if (!isHealthPackage || !date) return
    const scheduleForDate = healthPackageSchedules.find((s: any) => s.workDate.slice(0, 10) === date)
    if (scheduleForDate) {
      setHealthPackageScheduleId(scheduleForDate.id)
      const mapped: Slot[] = (scheduleForDate.slots || []).map((s: any) => ({
        id: s.id,
        startTime: s.startTime,
        endTime: s.endTime,
        isAvailable: s.status === "AVAILABLE" && (s.capacity === 0 || s.occupiedCount < s.capacity),
        capacity: s.capacity,
        occupiedCount: s.occupiedCount || 0,
        remainingCapacity: Math.max(0, (s.capacity || 0) - (s.occupiedCount || 0)),
        doctorSlotId: s.id,
      }))
      setSlots(mapped)
    } else {
      setSlots([])
    }
  }, [date, isHealthPackage, healthPackageSchedules])

  // Calendar grid calculations
  const availableMonths = useMemo(() => {
    const months: Array<{ label: string; year: number; month: number }> = []
    const now = new Date()
    for (let i = 0; i < 3; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() + i, 1)
      months.push({
        label: `Tháng ${d.getMonth() + 1}/${d.getFullYear()}`,
        year: d.getFullYear(),
        month: d.getMonth(),
      })
    }
    return months
  }, [])

  const activeMonth = availableMonths[isHealthPackage ? hpMonthIndex : monthIndex] ?? availableMonths[0]

  const calendarGrid = useMemo(() => {
    if (!activeMonth) return []
    const firstDay = new Date(activeMonth.year, activeMonth.month, 1).getDay()
    const daysInMonth = new Date(activeMonth.year, activeMonth.month + 1, 0).getDate()
    const pad = firstDay === 0 ? 6 : firstDay - 1
    const cells: Array<{ dateStr: string; dayNum: number } | null> = Array(pad).fill(null)
    for (let d = 1; d <= daysInMonth; d++) {
      const mm = String(activeMonth.month + 1).padStart(2, "0")
      const dd = String(d).padStart(2, "0")
      cells.push({ dateStr: `${activeMonth.year}-${mm}-${dd}`, dayNum: d })
    }
    return cells
  }, [activeMonth])

  const chooseDate = (newDate: string) => {
    setDate(newDate)
    setTime("")
    setSelectedDoctorSlotId("")
    setAvailableDoctors([])
    setError("")
  }

  const selectTimeSlot = (timeStr: string) => {
    setTime(timeStr)
    setError("")
    const matchedSlot = slots.find((s) => s.startTime === timeStr)
    if (matchedSlot?.doctorSlotId) {
      setSelectedDoctorSlotId(matchedSlot.doctorSlotId)
    }
  }

  const healthPackageSchedule = healthPackageSchedules.find((s: any) => s.workDate.slice(0, 10) === date)
  const healthPackageSlot = slots.find((s) => s.startTime === time)

  return {
    dates: activeHpDates,
    setDates,
    date,
    setDate,
    slots,
    setSlots,
    time,
    setTime,
    healthPackageScheduleId,
    monthIndex,
    setMonthIndex,
    hpMonthIndex,
    setHpMonthIndex,
    availableDoctors,
    setAvailableDoctors,
    loadingAvailableDoctors,
    selectedDoctorSlotId,
    setSelectedDoctorSlotId,
    loadingSlots,
    availableMonths,
    activeMonth,
    calendarGrid,
    chooseDate,
    selectTimeSlot,
    healthPackageSchedule,
    healthPackageSlot,
  }
}
