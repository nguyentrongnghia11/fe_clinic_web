"use client"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, useMemo, useState, useTransition } from "react"
import { CalendarDays, Clock, Check } from "lucide-react"
import { motion } from "framer-motion"
import { useAuth } from "@/context/AuthContext"
import { useHealthPackagesQuery, useHomepageQuery } from "@/modules/client/directory/hooks/useDirectory"
import type { HealthPackage } from "@/modules/client/directory/types/directory.types"
import {
  createPatientProfileAction,
  createBookingAction,
  createMomoPaymentAction,
  simulateMomoPaymentAction,
  getAvailabilityAction,
  getDoctorsAction,
  getSpecialtyServicesAction,
  getPatientProfilesAction,
  getScheduleDatesAction,
  getSpecialtyScheduleDatesAction,
  getSpecialtyAvailabilityAction,
} from "./actions/booking.actions"
import type { Doctor, MomoPaymentMethod, PatientProfile, SpecialtyService, TimeSlot as Slot } from "./services/bookingService"
import FamilyBookingView from "./components/FamilyBookingView"
import { Button } from "@/modules/client/common/components/ui"
import { getProvinces, getWards, parseAndMatchVietnamAddress } from "./utils/vietnamAddressParser"
import type { ScannedDocument } from "./utils/documentQrParser"
import { findBranchBySlugOrId, findSpecialtyBySlugOrId, findServicePackageBySlugOrId, toSlug } from "@/common/utils/slug"
import {
  BOOKING_FLOWS,
  parseBookingFlow,
  isSelfProfile,
  isAuthenticationError,
  receptionPlaceholder,
  formatDate,
  money,
  getDoctorName,
} from "./utils/bookingHelpers"

// Step Components
import Step1ExactImageLayout from "./components/Step1ExactImageLayout"
import Step1ServiceSelection from "./components/Step1ServiceSelection"
import Step2TimeSelection from "./components/Step2TimeSelection"
import Step3ProfileSelection from "./components/Step3ProfileSelection"
import Step4BookingConfirmation from "./components/Step4BookingConfirmation"
import Step5PaymentMethod from "./components/Step5PaymentMethod"
import PatientProfileDetailModal from "./components/PatientProfileDetailModal"
import { useBookingModalStore } from "./stores/bookingModal.store"

export default function BookingPage() {
  const router = useRouter()
  const { openFollowupModal } = useBookingModalStore()
  const searchParams = useSearchParams()
  const urlFlow = searchParams.get("flow") || searchParams.get("type")
  const bookingFlow = searchParams.get("doctor") && !urlFlow ? "doctor" : parseBookingFlow(urlFlow)
  const isFollowupMode = bookingFlow === "followup" || searchParams.get("flow") === "followup"
  const followupDiagnosis = searchParams.get("diagnosis") || ""
  const followupLastVisitDate = searchParams.get("lastVisit") || searchParams.get("date") || ""
  const flowConfig = BOOKING_FLOWS.find((item) => item.id === bookingFlow) ?? BOOKING_FLOWS[0]
  const choosesDoctor = bookingFlow === "online-consultation" || bookingFlow === "doctor" || isFollowupMode
  const showsDoctorPicker = choosesDoctor
  const isHealthPackage = bookingFlow === "health-package"
  const hasDoctorStep = !choosesDoctor && !isHealthPackage
  const steps = [
    bookingFlow === "health-package"
      ? "Gói khám & Thời gian"
      : "Dịch vụ & Thời gian",
    "Hồ sơ người bệnh",
    "Xác nhận thông tin",
    "Thanh toán",
  ]

  const { data: healthPackages = [] } = useHealthPackagesQuery("")
  const { data: directory } = useHomepageQuery("")
  const { isAuthenticated, logout } = useAuth()
  const [pending, startTransition] = useTransition()
  const [step, setStep] = useState(1)

  // Step 1 State
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [doctor, setDoctor] = useState<Doctor | null>(null)
  const [specialtyServices, setSpecialtyServices] = useState<SpecialtyService[]>([])
  const [specialtyService, setSpecialtyService] = useState<SpecialtyService | null>(null)
  const [specialty, setSpecialty] = useState("")
  const [selectedSpecialtyId, setSelectedSpecialtyId] = useState("")
  const [openSpecialtyDropdown, setOpenSpecialtyDropdown] = useState(false)
  const [openBranchDropdown, setOpenBranchDropdown] = useState(false)
  const [selectedBranchId, setSelectedBranchId] = useState("")
  const [healthPackageCode, setHealthPackageCode] = useState("")
  const [healthPackage, setHealthPackage] = useState<HealthPackage | null>(null)
  const [healthPackageBranchId, setHealthPackageBranchId] = useState("")

  // Step 2 State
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
  const [openTimeDropdown, setOpenTimeDropdown] = useState(false)
  const [openDoctorDropdown, setOpenDoctorDropdown] = useState(false)

  // Step 3 State
  const [profiles, setProfiles] = useState<PatientProfile[]>([])
  const [selectedProfileId, setSelectedProfileId] = useState("")
  const [profileGroup, setProfileGroup] = useState<"self" | "relative">("self")
  const [showNewProfile, setShowNewProfile] = useState(false)
  const [viewingProfile, setViewingProfile] = useState<PatientProfile | null>(null)

  const provincesList = useMemo(() => getProvinces(), [])
  const [wardsList, setWardsList] = useState<Array<{ code: string; name: string }>>([])
  const [newProfile, setNewProfile] = useState({
    fullName: "",
    dateOfBirth: "",
    gender: "" as "" | "MALE" | "FEMALE" | "OTHER",
    relationshipToAccount: "OTHER",
    phoneNumber: "",
    nationalId: "",
    healthInsuranceNumber: "",
    provinceCode: "",
    provinceName: "",
    districtCode: "",
    districtName: "",
    wardCode: "",
    wardName: "",
    streetAddress: "",
    ethnicity: "",
    nationality: "Việt Nam",
    occupation: "",
    guardianName: "",
    guardianPhone: "",
    guardianRelationship: "",
    medicalHistory: "",
    allergies: "",
    bloodGroup: "",
    height: "" as string | number,
    weight: "" as string | number,
  })

  // Step 4, 5, 6 State
  const [appliedVoucher, setAppliedVoucher] = useState<{ code: string; discountAmount: number; name?: string } | null>(null)
  const [paymentMethod, setPaymentMethod] = useState<MomoPaymentMethod>("WALLET")
  const [ticket, setTicket] = useState("")
  const [paymentId, setPaymentId] = useState("")
  const [error, setError] = useState("")
  const [loadingDoctors, setLoadingDoctors] = useState(true)
  const [loadingSlots, setLoadingSlots] = useState(false)

  const isMinor = useMemo(() => {
    if (!newProfile.dateOfBirth) return false
    const dob = new Date(newProfile.dateOfBirth)
    if (Number.isNaN(dob.getTime())) return false
    const ageDiffMs = Date.now() - dob.getTime()
    const ageDate = new Date(ageDiffMs)
    return Math.abs(ageDate.getUTCFullYear() - 1970) < 15
  }, [newProfile.dateOfBirth])

  // Address handlers for Step 3
  const handleProvinceChange = (provinceCode: string) => {
    const provinceName = provincesList.find((p) => p.code === provinceCode)?.name || ""
    const nextWards = getWards(provinceCode)
    setWardsList(nextWards)
    setNewProfile((val) => ({ ...val, provinceCode, provinceName, districtCode: "", districtName: "", wardCode: "", wardName: "" }))
  }

  const handleWardChange = (wardCode: string) => {
    const wardName = wardsList.find((w) => w.code === wardCode)?.name || ""
    setNewProfile((val) => ({ ...val, wardCode, wardName }))
  }

  const handleScannedDocument = (data: ScannedDocument) => {
    const existing = profiles.find((p) => {
      const matchNationalId = data.nationalId && p.nationalId && p.nationalId.trim() === data.nationalId.trim()
      const matchInsurance =
        data.healthInsuranceNumber &&
        p.healthInsuranceNumber &&
        p.healthInsuranceNumber.trim().toUpperCase() === data.healthInsuranceNumber.trim().toUpperCase()
      return Boolean(matchNationalId || matchInsurance)
    })

    if (existing) {
      setSelectedProfileId(existing.id)
      const isSelf = existing.isMainProfile || existing.relationshipToAccount === "SELF"
      setProfileGroup(isSelf ? "self" : "relative")
      setShowNewProfile(false)
      alert(`Đã nhận diện hồ sơ [${existing.fullName}] có sẵn trong tài khoản của bạn!`)
      return
    }

    setNewProfile((value) => ({
      ...value,
      fullName: data.fullName || value.fullName,
      dateOfBirth: data.dateOfBirth || value.dateOfBirth,
      gender: data.gender || value.gender,
      nationalId: data.nationalId || value.nationalId,
      healthInsuranceNumber: data.healthInsuranceNumber || value.healthInsuranceNumber,
      streetAddress: data.address || value.streetAddress,
    }))

    if (data.address) {
      try {
        const matchResult = parseAndMatchVietnamAddress(data.address)
        if (matchResult.wardsList && matchResult.wardsList.length > 0) {
          setWardsList(matchResult.wardsList)
        }
        setNewProfile((value) => ({
          ...value,
          provinceCode: matchResult.provinceCode || value.provinceCode,
          provinceName: matchResult.provinceName || value.provinceName,
          wardCode: matchResult.wardCode || value.wardCode,
          wardName: matchResult.wardName || value.wardName,
          streetAddress: matchResult.streetAddress || data.address || value.streetAddress,
        }))
      } catch (err) {
        console.error("Failed to parse and match address from CCCD", err)
      }
    }
  }

  // Fetch patient profiles early when authenticated for smart demographic/location badges
  useEffect(() => {
    if (!isAuthenticated) return
    startTransition(async () => {
      const result = await getPatientProfilesAction()
      if (result.success && result.data.length > 0) {
        setProfiles(result.data)
        const requestedProfileId = searchParams.get("profileId")
        if (requestedProfileId && result.data.some((p) => p.id === requestedProfileId)) {
          setSelectedProfileId(requestedProfileId)
          const target = result.data.find((p) => p.id === requestedProfileId)
          setProfileGroup(target?.isMainProfile || target?.relationshipToAccount === "SELF" ? "self" : "relative")
        } else {
          const main = result.data.find((item) => item.isMainProfile || item.relationshipToAccount === "SELF") || result.data[0]
          setSelectedProfileId((current) => current || main?.id || "")
          setProfileGroup(main?.isMainProfile || main?.relationshipToAccount === "SELF" ? "self" : "relative")
        }
      }
    })
  }, [isAuthenticated, searchParams])

  // Load doctors & initial URL params
  useEffect(() => {
    if (isHealthPackage) {
      setLoadingDoctors(false)
      return
    }
    startTransition(async () => {
      const result = await getDoctorsAction()
      setLoadingDoctors(false)
      if (!result.success) return setError(result.error)
      setDoctors(result.data)

      const rawBranchParam = searchParams.get("branch") || searchParams.get("branchId")
      const rawSpecialtyParam = searchParams.get("specialty") || searchParams.get("specialtyId")
      const rawServiceParam = searchParams.get("service") || searchParams.get("serviceId")

      // Resolve branch
      const matchedBranch = findBranchBySlugOrId(directory?.branches, rawBranchParam)
      const requestedBranchId = matchedBranch?.id || rawBranchParam

      // Resolve specialty
      const matchedSpecialty = findSpecialtyBySlugOrId(directory?.specialties, rawSpecialtyParam)
      const requestedSpecialtyId = matchedSpecialty ? String(matchedSpecialty.id) : (
        rawSpecialtyParam ? (
          result.data.find(
            (d) => d.specialtyID === rawSpecialtyParam || toSlug(d.specialtyName) === toSlug(rawSpecialtyParam)
          )?.specialtyID || rawSpecialtyParam
        ) : null
      )

      if (bookingFlow === "specialty" && requestedSpecialtyId) {
        const assignedDoctor =
          result.data.find(
            (item) => item.specialtyID === requestedSpecialtyId && (!requestedBranchId || item.branchId === requestedBranchId)
          ) ?? result.data.find((item) => item.specialtyID === requestedSpecialtyId)
        if (assignedDoctor) {
          setSpecialty(assignedDoctor.specialtyName)
          setSelectedSpecialtyId(assignedDoctor.specialtyID)
          const targetBranchId = requestedBranchId || assignedDoctor.branchId
          if (targetBranchId) {
            setSelectedBranchId(targetBranchId)
            setDoctor(assignedDoctor)
            const servicesResult = await getSpecialtyServicesAction(targetBranchId, assignedDoctor.specialtyID)
            if (servicesResult.success) {
              setSpecialtyServices(servicesResult.data)
              const selectedService = findServicePackageBySlugOrId(servicesResult.data, rawServiceParam) ?? null
              setSpecialtyService(selectedService)
              if (selectedService) setDoctor({ ...assignedDoctor, consultationFee: selectedService.price })
            }
          }
          return
        }
      }
      if (bookingFlow === "facility" && requestedBranchId) setSelectedBranchId(requestedBranchId)
      const requestedId = searchParams.get("doctor") || searchParams.get("doctorId")
      const requested = requestedId ? result.data.find((item) => item.id === requestedId) : undefined
      const requestedProfileId = searchParams.get("profileId")
      if (requestedProfileId) setSelectedProfileId(requestedProfileId)
      if (requested) {
        setDoctor(requested)
        setSpecialty(requested.specialtyName)
        setSelectedSpecialtyId(requested.specialtyID)
        setSelectedBranchId(requested.branchId)
        if (bookingFlow !== "doctor" || isFollowupMode) {
          const servicesResult = await getSpecialtyServicesAction(requested.branchId, requested.specialtyID)
          if (servicesResult.success) {
            setSpecialtyServices(servicesResult.data)
            if (isFollowupMode) {
              const followupSrv = servicesResult.data.find(
                (srv) => srv.code.toUpperCase().includes("FOLLOWUP") || srv.name.toLowerCase().includes("tái khám")
              )
              if (followupSrv) {
                setSpecialtyService(followupSrv)
                setDoctor({ ...requested, consultationFee: followupSrv.price })
              }
            } else if (rawServiceParam) {
              const srv = findServicePackageBySlugOrId(servicesResult.data, rawServiceParam)
              if (srv) {
                setSpecialtyService(srv)
                setDoctor({ ...requested, consultationFee: srv.price })
              }
            }
          }
        }
      }
    })
  }, [searchParams, bookingFlow, choosesDoctor, showsDoctorPicker, isHealthPackage, isFollowupMode, directory?.branches, directory?.specialties])

  // Tự động mở modal chọn ca đã khám xong nếu ở luồng tái khám nhưng chưa chọn bác sĩ/ca khám
  useEffect(() => {
    if (isFollowupMode && !searchParams.get("doctor") && !searchParams.get("doctorId") && !doctor) {
      openFollowupModal()
    }
  }, [isFollowupMode, searchParams, doctor, openFollowupModal])

  // Sync health package from URL params
  useEffect(() => {
    if (!isHealthPackage || !healthPackages.length || healthPackage || healthPackageBranchId) return
    const rawPackageParam = searchParams.get("package") || searchParams.get("packageId")
    const rawBranchParam = searchParams.get("branch") || searchParams.get("branchId")

    const matchedBranch = findBranchBySlugOrId(directory?.branches, rawBranchParam)
    const requestedBranchId = matchedBranch?.id || rawBranchParam

    const requested = rawPackageParam
      ? findServicePackageBySlugOrId(healthPackages, rawPackageParam)
      : undefined

    const initialBranchId =
      requested?.branchId ?? (requestedBranchId && healthPackages.some((item) => item.branchId === requestedBranchId) ? requestedBranchId : "")
    if (initialBranchId) setHealthPackageBranchId(initialBranchId)
    if (requested) {
      setHealthPackageCode(requested.code)
      setHealthPackage(requested)
      setStep(2)
    }
  }, [healthPackage, healthPackageBranchId, healthPackages, isHealthPackage, searchParams, directory?.branches])

  // Computed data for Step 1
  const specialtyList = directory?.specialties ?? directory?.departments ?? []
  const isFacilityFirst = bookingFlow === "facility"
  const selectedSpecialty = specialtyList.find((item: any) => String(item.id) === selectedSpecialtyId)
  const appointmentBranches = (directory?.branches ?? []).filter((branch: any) =>
    selectedSpecialtyId
      ? selectedSpecialty?.branches?.some((entry: any) => entry.branchId === branch.id)
      : !isFacilityFirst || doctors.some((item) => item.branchId === branch.id)
  )
  const filteredDoctors = doctors.filter((item) => item.specialtyID === selectedSpecialtyId)
  const visibleSpecialtyServices = specialtyServices.filter(
    (item) => !flowConfig.backendCode || !item.bookingMethod?.code || item.bookingMethod.code === flowConfig.backendCode
  )
  const facilityBranches = (directory?.branches ?? []).filter((branch: any) =>
    healthPackages.some((item) => item.branchId === branch.id)
  )
  const facilityPackages = healthPackageBranchId ? healthPackages.filter((item) => item.branchId === healthPackageBranchId) : []
  const healthPackageBranches = healthPackages.filter((item) => item.code === healthPackageCode)
  const healthPackageSchedule = healthPackage?.schedules.find((item) =>
    item.slots.some((slot) => slot.id === healthPackageScheduleId)
  )
  const healthPackageSlot = healthPackageSchedule?.slots.find((slot) => slot.id === healthPackageScheduleId)
  const healthPackageDates = [...new Set((healthPackage?.schedules ?? []).map((item) => item.examDate.slice(0, 10)))]
  const healthPackageSlotsForDate = (healthPackage?.schedules ?? [])
    .filter((item) => item.examDate.slice(0, 10) === date)
    .flatMap((schedule) => schedule.slots.map((slot) => ({ ...slot, schedule })))
  const branchName = (bId: string) => (!bId ? "" : directory?.branches?.find((item: any) => item.id === bId)?.name || "")

  // Calendar calculations for Step 2
  const availableMonths = useMemo(() => {
    if (!dates.length) return []
    const monthsMap = new Map<string, { year: number; month: number; label: string }>()
    dates.forEach((dStr) => {
      const dPart = dStr.slice(0, 10)
      const parsed = new Date(`${dPart}T00:00:00`)
      if (!Number.isNaN(parsed.getTime())) {
        const y = parsed.getFullYear()
        const m = parsed.getMonth()
        const key = `${y}-${m}`
        if (!monthsMap.has(key)) {
          monthsMap.set(key, { year: y, month: m, label: `Tháng ${m + 1}, ${y}` })
        }
      }
    })
    return Array.from(monthsMap.values()).sort((a, b) => (a.year !== b.year ? a.year - b.year : a.month - b.month))
  }, [dates])

  const activeMonth = availableMonths[monthIndex]

  const calendarGrid = useMemo(() => {
    if (!activeMonth) return []
    const { year, month } = activeMonth
    const firstDay = new Date(year, month, 1)
    let startDayOfWeek = firstDay.getDay()
    startDayOfWeek = startDayOfWeek === 0 ? 6 : startDayOfWeek - 1
    const numDays = new Date(year, month + 1, 0).getDate()
    const cells: Array<{ dateStr: string; dayNum: number; isCurrentMonth: boolean } | null> = []
    for (let i = 0; i < startDayOfWeek; i++) {
      cells.push(null)
    }
    for (let day = 1; day <= numDays; day++) {
      const mStr = String(month + 1).padStart(2, "0")
      const dStr = String(day).padStart(2, "0")
      cells.push({ dateStr: `${year}-${mStr}-${dStr}`, dayNum: day, isCurrentMonth: true })
    }
    return cells
  }, [activeMonth])

  const hpAvailableMonths = useMemo(() => {
    if (!healthPackageDates.length) return []
    const monthsMap = new Map<string, { year: number; month: number; label: string }>()
    healthPackageDates.forEach((dStr) => {
      const dPart = dStr.slice(0, 10)
      const parsed = new Date(`${dPart}T00:00:00`)
      if (!Number.isNaN(parsed.getTime())) {
        const y = parsed.getFullYear()
        const m = parsed.getMonth()
        const key = `${y}-${m}`
        if (!monthsMap.has(key)) {
          monthsMap.set(key, { year: y, month: m, label: `Tháng ${m + 1}, ${y}` })
        }
      }
    })
    return Array.from(monthsMap.values()).sort((a, b) => (a.year !== b.year ? a.year - b.year : a.month - b.month))
  }, [healthPackageDates])

  const hpActiveMonth = hpAvailableMonths[hpMonthIndex]

  const hpCalendarGrid = useMemo(() => {
    if (!hpActiveMonth) return []
    const { year, month } = hpActiveMonth
    const firstDay = new Date(year, month, 1)
    let startDayOfWeek = firstDay.getDay()
    startDayOfWeek = startDayOfWeek === 0 ? 6 : startDayOfWeek - 1
    const numDays = new Date(year, month + 1, 0).getDate()
    const cells: Array<{ dateStr: string; dayNum: number; isCurrentMonth: boolean } | null> = []
    for (let i = 0; i < startDayOfWeek; i++) {
      cells.push(null)
    }
    for (let day = 1; day <= numDays; day++) {
      const mStr = String(month + 1).padStart(2, "0")
      const dStr = String(day).padStart(2, "0")
      cells.push({ dateStr: `${year}-${mStr}-${dStr}`, dayNum: day, isCurrentMonth: true })
    }
    return cells
  }, [hpActiveMonth])

  const todayStr = useMemo(() => {
    const now = new Date()
    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, "0")
    const day = String(now.getDate()).padStart(2, "0")
    return `${year}-${month}-${day}`
  }, [])

  useEffect(() => {
    setMonthIndex(0)
  }, [dates])

  useEffect(() => {
    setHpMonthIndex(0)
  }, [healthPackageDates])

  const handleActionError = (message: string) => {
    if (isAuthenticationError(message)) {
      setError("")
      logout()
      return
    }
    setError(message)
  }

  // Selection actions
  const chooseDoctor = (item: Doctor) => {
    setDoctor(item)
    setSpecialty(item.specialtyName)
    setSelectedBranchId(item.branchId)
    setSelectedSpecialtyId(item.specialtyID)
    setDates([])
    setDate("")
    setTime("")
    setError("")
    setSpecialtyServices([])
    setSpecialtyService(null)
    if (bookingFlow === "doctor") return
    startTransition(async () => {
      const result = await getSpecialtyServicesAction(item.branchId, item.specialtyID)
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
    setDoctor(showsDoctorPicker ? null : assignedDoctor ?? receptionPlaceholder(selectedBranchId, specialtyId, specialtyName))
    setSpecialtyService(null)
    setSpecialtyServices([])
    setDates([])
    setDate("")
    setTime("")
    setError("")
    if (!showsDoctorPicker) {
      startTransition(async () => {
        const result = await getSpecialtyServicesAction(isFacilityFirst ? selectedBranchId : undefined, specialtyId)
        if (!result.success) return setError(result.error)
        setSpecialtyServices(result.data)
      })
    }
  }

  const chooseBranch = (branchId: string) => {
    setSelectedBranchId(branchId)
    setSpecialtyService(null)
    setSpecialtyServices([])
    setDates([])
    setDate("")
    setTime("")
    setError("")
    if (isFacilityFirst) {
      setSpecialty("")
      setSelectedSpecialtyId("")
      setDoctor(null)
      return
    }
    const assignedDoctor = doctors.find((item) => item.branchId === branchId && item.specialtyID === selectedSpecialtyId) ?? null
    setDoctor(assignedDoctor ?? receptionPlaceholder(branchId, selectedSpecialtyId, specialty))
    startTransition(async () => {
      const result = await getSpecialtyServicesAction(branchId, selectedSpecialtyId)
      if (!result.success) return setError(result.error)
      setSpecialtyServices(result.data)
    })
  }

  // Tự động tải ngày làm việc trống khi chọn dịch vụ hoặc bác sĩ trong Bước 1
  useEffect(() => {
    if (isHealthPackage) return
    if (bookingFlow === "doctor") {
      if (!doctor?.id || !doctor?.branchId) return
      setLoadingSlots(true)
      startTransition(async () => {
        const res = await getScheduleDatesAction(doctor.id, doctor.branchId)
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
      return
    }

    if (specialtyService?.id) {
      setLoadingSlots(true)
      startTransition(async () => {
        const res = await getSpecialtyScheduleDatesAction(specialtyService.id)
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
    }
  }, [specialtyService?.id, doctor?.id, doctor?.branchId, bookingFlow, isHealthPackage])

  const goToSchedule = () => {
    if (isHealthPackage) {
      if (!healthPackageBranchId) return setError("Vui lòng chọn cơ sở y tế.")
      if (!healthPackage) return setError("Vui lòng chọn gói khám tại cơ sở.")
      return
    }
    if (choosesDoctor && !doctor) return setError("Vui lòng chọn bác sĩ.")
    if (!choosesDoctor && (!selectedBranchId || !selectedSpecialtyId)) return setError("Vui lòng chọn chuyên khoa và cơ sở.")
    if (bookingFlow !== "doctor" && !specialtyService) return setError("Vui lòng chọn dịch vụ khám.")
  }

  const chooseDate = (value: string, explicitServiceId?: string) => {
    if (choosesDoctor && !doctor) return
    setDate(value)
    setTime("")
    setSelectedDoctorSlotId("")
    setAvailableDoctors([])
    setOpenTimeDropdown(false)
    setOpenDoctorDropdown(false)
    setSlots([])
    setError("")

    if (isHealthPackage) {
      return
    }

    setLoadingSlots(true)
    startTransition(async () => {
      if (bookingFlow === "doctor" && doctor) {
        const doctorResult = await getAvailabilityAction(doctor.id, doctor.branchId, value)
        setLoadingSlots(false)
        if (!doctorResult.success) return handleActionError(doctorResult.error)
        setSlots(doctorResult.data.slots)
        if (!doctorResult.data.slots.length) setError("Ngày này đã hết khung giờ trống.")
        return
      }

      const serviceId = explicitServiceId || specialtyService?.id
      if (!serviceId) {
        setLoadingSlots(false)
        return
      }

      const result = await getSpecialtyAvailabilityAction(serviceId, value)
      setLoadingSlots(false)
      if (!result.success) return handleActionError(result.error)
      let availableSlots = result.data.slots
      if (choosesDoctor && doctor) {
        const doctorResult = await getAvailabilityAction(doctor.id, doctor.branchId, value)
        if (!doctorResult.success) return handleActionError(doctorResult.error)
        availableSlots = availableSlots.flatMap((packageSlot) => {
          const doctorSlot = doctorResult.data.slots.find((item) => item.startTime === packageSlot.startTime)
          return doctorSlot ? [{ ...packageSlot, doctorSlotId: doctorSlot.id }] : []
        })
      }
      setSlots(availableSlots)
      if (!availableSlots.length) setError("Ngày này đã hết khung giờ trống.")
    })
  }

  const selectTimeSlot = (timeString: string) => {
    setTime(timeString)
    const currentSlot = slots.find((s) => s.startTime === timeString)
    const slotIdFallback = currentSlot?.doctorSlotId || currentSlot?.id || ""
    setSelectedDoctorSlotId(slotIdFallback)
    setOpenTimeDropdown(false)
    if (hasDoctorStep) {
      setOpenDoctorDropdown(true)
      setLoadingAvailableDoctors(true)
      startTransition(async () => {
        const branchDoctors = doctors.filter((item) => item.branchId === selectedBranchId && item.specialtyID === selectedSpecialtyId)
        const results = await Promise.all(
          branchDoctors.map(async (doc) => {
            const res = await getAvailabilityAction(doc.id, doc.branchId, date)
            if (res.success) {
              const slot = res.data.slots.find((s) => s.startTime === timeString)
              if (slot && slot.remainingCapacity > 0) {
                return { doctor: doc, slotId: slot.id }
              }
            }
            return null
          })
        )
        const available = results.filter((r): r is NonNullable<typeof r> => r !== null)
        setAvailableDoctors(available)
        if (available.length > 0) {
          setDoctor(available[0].doctor)
          setSelectedDoctorSlotId(available[0].slotId)
        } else if (currentSlot) {
          setSelectedDoctorSlotId(currentSlot.doctorSlotId || currentSlot.id)
        }
        setLoadingAvailableDoctors(false)
      })
    }
  }

  const next = () => {
    setError("")
    if (step === 1) {
      if (isHealthPackage) {
        if (!healthPackageBranchId) return setError("Vui lòng chọn cơ sở y tế.")
        if (!healthPackage) return setError("Vui lòng chọn gói khám tại cơ sở.")
        if (!healthPackageSlot) return setError("Vui lòng chọn ngày và giờ khám.")
      } else {
        if (choosesDoctor && !doctor) return setError("Vui lòng chọn bác sĩ.")
        if (!choosesDoctor && (!selectedBranchId || !selectedSpecialtyId)) return setError("Vui lòng chọn chuyên khoa và cơ sở.")
        if (bookingFlow !== "doctor" && !specialtyService) return setError("Vui lòng chọn dịch vụ khám.")
        if (!date || !time) return setError("Vui lòng chọn ngày và giờ khám.")
      }
      if (!isAuthenticated) {
        if (typeof window !== "undefined") {
          const url = new URL(window.location.href)
          if (bookingFlow) url.searchParams.set("flow", bookingFlow)
          if (selectedBranchId) url.searchParams.set("branchId", selectedBranchId)
          if (selectedSpecialtyId) url.searchParams.set("specialtyId", selectedSpecialtyId)
          if (specialtyService?.id) url.searchParams.set("serviceId", specialtyService.id)
          if (doctor?.id) url.searchParams.set("doctor", doctor.id)
          if (date) url.searchParams.set("date", date)
          if (healthPackageCode) url.searchParams.set("packageId", healthPackageCode)
          const redirectPath = url.pathname + url.search
          router.push(`/login?redirect=${encodeURIComponent(redirectPath)}`)
        } else {
          router.push(`/login?redirect=${encodeURIComponent("/dat-lich")}`)
        }
        return
      }

      // Chuyển thẳng từ Bước 1 sang Bước Hồ sơ người bệnh (Step 3)
      setStep(3)
      startTransition(async () => {
        const result = await getPatientProfilesAction()
        if (!result.success) return handleActionError(result.error)
        setProfiles(result.data)
        const main = result.data.find((item) => item.isMainProfile)
        setSelectedProfileId((current) => current || main?.id || "")
        setProfileGroup(main ? "self" : result.data.length ? "relative" : "self")
      })
      return
    }

    if (step === 3) {
      if (!selectedProfileId) return setError("Vui lòng chọn hoặc tạo hồ sơ người bệnh.")
    }
    setStep((value) => value + 1)
  }

  const createProfile = () => {
    if (!newProfile.fullName.trim() || !newProfile.dateOfBirth) return setError("Vui lòng nhập họ tên và ngày sinh người bệnh.")
    if (!newProfile.phoneNumber?.trim()) return setError("Vui lòng nhập số điện thoại liên hệ.")
    if (!isMinor) {
      if (!newProfile.nationalId?.trim()) {
        return setError("Bệnh nhân từ 15 tuổi trở lên bắt buộc phải nhập số CCCD / Hộ chiếu.")
      }
      if (newProfile.nationalId.trim().length !== 12 && newProfile.nationalId.trim().length !== 9) {
        return setError("Số CCCD phải có đúng 12 chữ số (hoặc CMND 9 số).")
      }
    }
    if (!newProfile.provinceCode || !newProfile.wardCode || !newProfile.streetAddress.trim()) {
      return setError("Vui lòng điền đầy đủ Tỉnh/Thành phố, Phường/Xã và địa chỉ chi tiết.")
    }
    if (isMinor) {
      if (!newProfile.guardianName.trim() || !newProfile.guardianPhone.trim() || !newProfile.guardianRelationship.trim()) {
        return setError("Hồ sơ trẻ em dưới 15 tuổi yêu cầu nhập đầy đủ thông tin người giám hộ.")
      }
    }
    setError("")
    startTransition(async () => {
      const result = await createPatientProfileAction({
        fullName: newProfile.fullName.trim(),
        dateOfBirth: newProfile.dateOfBirth,
        gender: newProfile.gender || undefined,
        phoneNumber: newProfile.phoneNumber.trim(),
        relationshipToAccount: profileGroup === "self" ? "SELF" : newProfile.relationshipToAccount,
        nationalId: newProfile.nationalId || undefined,
        healthInsuranceNumber: newProfile.healthInsuranceNumber || undefined,
        provinceCode: newProfile.provinceCode,
        provinceName: newProfile.provinceName,
        districtCode: newProfile.districtCode,
        districtName: newProfile.districtName,
        wardCode: newProfile.wardCode,
        wardName: newProfile.wardName,
        streetAddress: newProfile.streetAddress.trim(),
        ethnicity: newProfile.ethnicity || undefined,
        nationality: newProfile.nationality || undefined,
        occupation: newProfile.occupation || undefined,
        guardianName: isMinor ? newProfile.guardianName.trim() : undefined,
        guardianPhone: isMinor ? newProfile.guardianPhone.trim() : undefined,
        guardianRelationship: isMinor ? newProfile.guardianRelationship.trim() : undefined,
        medicalHistory: newProfile.medicalHistory?.trim() || undefined,
        allergies: newProfile.allergies?.trim() || undefined,
        bloodGroup: newProfile.bloodGroup?.trim() || undefined,
        height: newProfile.height ? Number(newProfile.height) : undefined,
        weight: newProfile.weight ? Number(newProfile.weight) : undefined,
        isMainProfile: profileGroup === "self",
      })
      if (!result.success) return handleActionError(result.error)
      setProfiles((current) => [...current, result.data])
      setSelectedProfileId(result.data.id)
      setProfileGroup(result.data.isMainProfile ? "self" : "relative")
      setShowNewProfile(false)
    })
  }

  const submit = () => {
    setError("")
    startTransition(async () => {
      if (!selectedProfileId) return setError("Hồ sơ người bệnh chưa được chọn.")
      const result = isHealthPackage
        ? healthPackage && healthPackageSlot
          ? await createBookingAction({
            bookingType: "SERVICE_PACKAGE",
            patientProfileId: selectedProfileId,
            servicePackageId: healthPackage.id,
            scheduleSlotId: healthPackageSlot.id,
            voucherCode: appliedVoucher?.code,
          })
          : null
        : await (async () => {
          const selectedSlot = slots.find((slot) => slot.startTime === time)
          if (!selectedSlot) return null
          if (bookingFlow === "doctor") {
            if (!doctor) return null
            return createBookingAction({
              bookingType: "DOCTOR",
              patientProfileId: selectedProfileId,
              scheduleSlotId: selectedSlot.id,
              voucherCode: appliedVoucher?.code,
            })
          }
          if (!specialtyService) return null
          const slotId = selectedDoctorSlotId || selectedSlot.doctorSlotId || selectedSlot.id
          return createBookingAction({
            bookingType: "SERVICE_PACKAGE",
            patientProfileId: selectedProfileId,
            servicePackageId: specialtyService.id,
            scheduleSlotId: slotId,
            voucherCode: appliedVoucher?.code,
          })
        })()
      if (!result) return setError("Thông tin gói, dịch vụ hoặc khung giờ đã chọn không còn hợp lệ.")
      if (!result.success) return handleActionError(result.error)
      setTicket(result.data.appointmentId)
      setPaymentId(result.data.paymentId)
      setStep(6)
      const momo = await createMomoPaymentAction(result.data.paymentId, paymentMethod)
      if (!momo.success) return handleActionError(momo.error)
      window.location.assign(momo.data.payUrl)
    })
  }

  const handleSimulatePayment = () => {
    setError("")
    startTransition(async () => {
      let currentPaymentId = paymentId
      let currentAppointmentId = ticket
      if (!currentPaymentId) {
        if (!selectedProfileId) return setError("Hồ sơ người bệnh chưa được chọn.")
        const result = isHealthPackage
          ? healthPackage && healthPackageSlot
            ? await createBookingAction({
              bookingType: "SERVICE_PACKAGE",
              patientProfileId: selectedProfileId,
              servicePackageId: healthPackage.id,
              scheduleSlotId: healthPackageSlot.id,
              voucherCode: appliedVoucher?.code,
            })
            : null
          : await (async () => {
            if (!doctor) return null
            const selectedSlot = slots.find((slot) => slot.startTime === time)
            if (!selectedSlot) return null
            if (bookingFlow === "doctor")
              return createBookingAction({
                bookingType: "DOCTOR",
                patientProfileId: selectedProfileId,
                scheduleSlotId: selectedSlot.id,
                voucherCode: appliedVoucher?.code,
              })
            if (!specialtyService) return null
            const slotId = selectedDoctorSlotId || selectedSlot.doctorSlotId || selectedSlot.id
            return createBookingAction({
              bookingType: "SERVICE_PACKAGE",
              patientProfileId: selectedProfileId,
              servicePackageId: specialtyService.id,
              scheduleSlotId: slotId,
              voucherCode: appliedVoucher?.code,
            })
          })()
        if (!result) return setError("Thông tin gói, dịch vụ hoặc khung giờ đã chọn không còn hợp lệ.")
        if (!result.success) return handleActionError(result.error)
        currentPaymentId = result.data.paymentId
        currentAppointmentId = result.data.appointmentId
        setTicket(result.data.appointmentId)
        setPaymentId(result.data.paymentId)
      }

      const simulateResult = await simulateMomoPaymentAction(currentPaymentId)
      if (!simulateResult.success) return handleActionError(simulateResult.error)
      window.location.assign(
        `/thanh-toan/momo-ket-qua?appointmentId=${simulateResult.data.appointmentId || currentAppointmentId}&resultCode=0&message=Thanh+toan+thanh+cong`
      )
    })
  }

  const retryMomoPayment = () => {
    if (!paymentId) return
    setError("")
    startTransition(async () => {
      const result = await createMomoPaymentAction(paymentId, paymentMethod)
      if (!result.success) return handleActionError(result.error)
      window.location.assign(result.data.payUrl)
    })
  }

  const selectedProfile = profiles.find((profile) => profile.id === selectedProfileId) || null
  const activeProfile = selectedProfile || profiles.find((p) => isSelfProfile(p)) || profiles[0] || null

  if (bookingFlow === "family") {
    return (
      <div className="min-h-screen bg-[#f6f8f7] px-4 pb-20 pt-8 text-slate-900 sm:px-6 lg:px-8">
        <FamilyBookingView />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f6f8f7] px-4 pb-20 pt-3 sm:pt-5 text-slate-900 sm:px-6 lg:px-8">
      <div className={`mx-auto transition-all duration-300 ${step === 3 && showNewProfile ? "max-w-3xl" : "max-w-[1000px]"}`}>
              {step < 6 && (
                <div
                  className={`mx-auto mb-5 px-1 py-1 sm:px-2 transition-all duration-300 ${step === 3 && showNewProfile ? "max-w-3xl" : "max-w-[1000px]"
                    }`}
                >
                  <h1
                    className={`mb-4 text-xl font-bold tracking-tight text-slate-950 sm:text-2xl ${step === 3 && showNewProfile ? "text-center" : "text-left"
                      }`}
                  >
                    {step === 3 && showNewProfile
                      ? "Thêm hồ sơ bệnh nhân mới"
                      : step === 1
                        ? bookingFlow === "health-package"
                          ? "Chọn gói khám sức khỏe & thời gian tiếp đón"
                          : `${flowConfig.title} & Thời gian tiếp đón`
                        : step === 3
                          ? "Chọn hồ sơ bệnh nhân"
                          : step === 4
                            ? "Xác nhận thông tin lịch khám"
                            : "Thanh toán qua MoMo"}
                  </h1>
                  <div className="relative grid grid-cols-4">
                    <div className="absolute left-[12%] right-[12%] top-3.5 h-0.5 -translate-y-1/2 bg-slate-200" />
                    <div
                      className="absolute left-[12%] top-3.5 h-0.5 -translate-y-1/2 bg-emerald-600 transition-all duration-500"
                      style={{
                        width: `${((step === 1 ? 0 : step === 3 ? 1 : step === 4 ? 2 : 3) / 3) * 76
                          }%`,
                      }}
                    />
                    {steps.map((label, index) => {
                      const currentIdx = step === 1 ? 0 : step === 3 ? 1 : step === 4 ? 2 : 3
                      const number = index + 1
                      const done = index < currentIdx
                      const active = index === currentIdx
                      return (
                        <div className="relative z-10 flex flex-col items-center gap-1.5" key={label}>
                          <span
                            className={`flex h-7 w-7 shrink-0 aspect-square items-center justify-center rounded-full border text-xs font-bold transition-all ${
                              active
                                ? "border-emerald-600 bg-emerald-600 text-white shadow-xs ring-4 ring-emerald-100/80"
                                : done
                                ? "border-emerald-600 bg-emerald-600 text-white shadow-xs"
                                : "border-slate-300 bg-white text-slate-500"
                            }`}
                          >
                            {done ? <Check className="w-3.5 h-3.5 stroke-[2.8]" /> : number}
                          </span>
                          <span
                            className={`text-center text-[10px] font-semibold sm:text-[11px] transition-colors ${
                              active ? "text-emerald-700 font-bold" : done ? "text-slate-700" : "text-slate-400"
                            }`}
                          >
                            {label}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
                <div className="min-h-[380px] p-4 sm:p-5 lg:p-6">
                  {error && !isAuthenticationError(error) && (
                    <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                      {error}
                    </div>
                  )}

                  {/* BƯỚC 1: CHỌN DỊCH VỤ / BÁC SĨ & THỜI GIAN TIẾP ĐÓN (CHUẨN THEO BỐ CỤC ẢNH) */}
                  {step === 1 && (
                    <>
                      {bookingFlow === "health-package" ? (
                        <div className="space-y-8">
                          <Step1ServiceSelection
                            bookingFlow={bookingFlow}
                            facilityBranches={facilityBranches}
                            healthPackageBranchId={healthPackageBranchId}
                            setHealthPackageBranchId={setHealthPackageBranchId}
                            healthPackage={healthPackage}
                            setHealthPackage={setHealthPackage}
                            setHealthPackageCode={setHealthPackageCode}
                            setDate={setDate}
                            setTime={setTime}
                            setHealthPackageScheduleId={setHealthPackageScheduleId}
                            setError={setError}
                            branchName={branchName}
                            facilityPackages={facilityPackages}
                            isFacilityFirst={isFacilityFirst}
                            openBranchDropdown={openBranchDropdown}
                            setOpenBranchDropdown={setOpenBranchDropdown}
                            openSpecialtyDropdown={openSpecialtyDropdown}
                            setOpenSpecialtyDropdown={setOpenSpecialtyDropdown}
                            selectedBranchId={selectedBranchId}
                            appointmentBranches={appointmentBranches}
                            chooseBranch={chooseBranch}
                            directory={directory}
                            selectedSpecialtyId={selectedSpecialtyId}
                            chooseSpecialty={chooseSpecialty}
                            specialtyList={specialtyList}
                            specialty={specialty}
                            showsDoctorPicker={showsDoctorPicker}
                            loadingDoctors={loadingDoctors}
                            pending={pending}
                            doctors={doctors}
                            filteredDoctors={filteredDoctors}
                            doctor={doctor}
                            chooseDoctor={chooseDoctor}
                            specialtyServices={specialtyServices}
                            visibleSpecialtyServices={visibleSpecialtyServices}
                            specialtyService={specialtyService}
                            setSpecialtyService={setSpecialtyService}
                            setDoctor={setDoctor}
                          />
                          <div className="border-t border-slate-100 pt-6">
                            <Step2TimeSelection
                              isHealthPackage={isHealthPackage}
                              healthPackage={healthPackage}
                              setHealthPackage={setHealthPackage}
                              healthPackageBranches={healthPackageBranches}
                              healthPackageScheduleId={healthPackageScheduleId}
                              setHealthPackageScheduleId={setHealthPackageScheduleId}
                              branchName={branchName}
                              hpMonthIndex={hpMonthIndex}
                              setHpMonthIndex={setHpMonthIndex}
                              hpAvailableMonths={hpAvailableMonths}
                              hpActiveMonth={hpActiveMonth}
                              hpCalendarGrid={hpCalendarGrid}
                              healthPackageDates={healthPackageDates}
                              healthPackageSlotsForDate={healthPackageSlotsForDate}
                              todayStr={todayStr}
                              monthIndex={monthIndex}
                              setMonthIndex={setMonthIndex}
                              availableMonths={availableMonths}
                              activeMonth={activeMonth}
                              calendarGrid={calendarGrid}
                              dates={dates}
                              date={date}
                              setDate={setDate}
                              time={time}
                              setTime={setTime}
                              slots={slots}
                              loadingSlots={loadingSlots}
                              chooseDate={chooseDate}
                              selectTimeSlot={selectTimeSlot}
                              openTimeDropdown={openTimeDropdown}
                              setOpenTimeDropdown={setOpenTimeDropdown}
                              hasDoctorStep={hasDoctorStep}
                              choosesDoctor={choosesDoctor}
                              doctor={doctor}
                              setDoctor={setDoctor}
                              specialty={specialty}
                              specialtyService={specialtyService}
                              selectedBranchId={selectedBranchId}
                              directory={directory}
                              openDoctorDropdown={openDoctorDropdown}
                              setOpenDoctorDropdown={setOpenDoctorDropdown}
                              loadingAvailableDoctors={loadingAvailableDoctors}
                              availableDoctors={availableDoctors}
                              selectedDoctorSlotId={selectedDoctorSlotId}
                              setSelectedDoctorSlotId={setSelectedDoctorSlotId}
                              setError={setError}
                              hideSidebar={true}
                            />
                          </div>
                        </div>
                      ) : (
                        <Step1ExactImageLayout
                          specialty={specialty}
                          selectedSpecialtyId={selectedSpecialtyId}
                          specialtyList={specialtyList}
                          chooseSpecialty={chooseSpecialty}
                          selectedBranchId={selectedBranchId}
                          appointmentBranches={appointmentBranches}
                          chooseBranch={chooseBranch}
                          branchName={branchName}
                          directory={directory}
                          specialtyServices={specialtyServices}
                          visibleSpecialtyServices={visibleSpecialtyServices}
                          specialtyService={specialtyService}
                          setSpecialtyService={setSpecialtyService}
                          monthIndex={monthIndex}
                          setMonthIndex={setMonthIndex}
                          availableMonths={availableMonths}
                          activeMonth={activeMonth}
                          calendarGrid={calendarGrid}
                          dates={dates}
                          date={date}
                          chooseDate={chooseDate}
                          todayStr={todayStr}
                          slots={slots}
                          time={time}
                          selectTimeSlot={selectTimeSlot}
                          doctor={doctor}
                          setDoctor={setDoctor}
                          availableDoctors={availableDoctors}
                          selectedDoctorSlotId={selectedDoctorSlotId}
                          setSelectedDoctorSlotId={setSelectedDoctorSlotId}
                          isFollowupMode={isFollowupMode}
                          followupDiagnosis={followupDiagnosis}
                          followupLastVisitDate={followupLastVisitDate}
                          activeProfile={activeProfile}
                          bookingFlow={bookingFlow}
                          choosesDoctor={choosesDoctor}
                          doctors={doctors}
                          filteredDoctors={filteredDoctors}
                          chooseDoctor={chooseDoctor}
                          loadingDoctors={loadingDoctors}
                        />
                      )}
                    </>
                  )}

                  {/* BƯỚC 3: CHỌN HỒ SƠ BỆNH NHÂN */}
                  {step === 3 && (
                    <Step3ProfileSelection
                      profiles={profiles}
                      selectedProfileId={selectedProfileId}
                      setSelectedProfileId={setSelectedProfileId}
                      profileGroup={profileGroup}
                      setProfileGroup={setProfileGroup}
                      showNewProfile={showNewProfile}
                      setShowNewProfile={setShowNewProfile}
                      newProfile={newProfile}
                      setNewProfile={setNewProfile}
                      createProfile={createProfile}
                      pending={pending}
                      handleScannedDocument={handleScannedDocument}
                      onViewProfile={(p) => setViewingProfile(p)}
                      provincesList={provincesList}
                      wardsList={wardsList}
                      handleProvinceChange={handleProvinceChange}
                      handleWardChange={handleWardChange}
                      doctor={doctor}
                      specialty={specialty}
                      specialtyService={specialtyService}
                      isHealthPackage={isHealthPackage}
                      healthPackage={healthPackage}
                      selectedBranchId={selectedBranchId}
                      directory={directory}
                      date={date}
                      time={time}
                      slots={slots}
                      choosesDoctor={choosesDoctor}
                      branchName={branchName}
                      healthPackageSchedule={healthPackageSchedule || null}
                      healthPackageSlot={healthPackageSlot || null}
                    />
                  )}

                  {/* BƯỚC 4: XÁC NHẬN LỊCH HẸN */}
                  {step === 4 && (
                    <Step4BookingConfirmation
                      isHealthPackage={isHealthPackage}
                      healthPackage={healthPackage}
                      healthPackageSchedule={healthPackageSchedule || null}
                      healthPackageSlot={healthPackageSlot || null}
                      selectedProfile={selectedProfile}
                      doctor={doctor}
                      specialtyService={specialtyService}
                      choosesDoctor={choosesDoctor}
                      date={date}
                      time={time}
                      slots={slots}
                      branchName={branchName}
                      onEditProfile={() => setStep(3)}
                      appliedVoucher={appliedVoucher}
                      onApplyVoucher={setAppliedVoucher}
                    />
                  )}

                  {/* BƯỚC 5: PHƯƠNG THỨC THANH TOÁN */}
                  {step === 5 && (
                    <Step5PaymentMethod
                      isHealthPackage={isHealthPackage}
                      healthPackage={healthPackage}
                      healthPackageSchedule={healthPackageSchedule || null}
                      healthPackageSlot={healthPackageSlot || null}
                      doctor={doctor}
                      specialtyService={specialtyService}
                      selectedProfile={selectedProfile}
                      choosesDoctor={choosesDoctor}
                      date={date}
                      time={time}
                      paymentMethod={paymentMethod}
                      setPaymentMethod={setPaymentMethod}
                      appliedVoucher={appliedVoucher}
                    />
                  )}

                  {/* BƯỚC 6: CHUYỂN HƯỚNG MOMO */}
                  {step === 6 && (
                    <section className="py-10 text-center">
                      <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-pink-100 text-2xl font-black text-[#a50064]">
                        MoMo
                      </div>
                      <h1 className="mt-6 text-3xl font-bold">Đang chuyển đến MoMo</h1>
                      <p className="mt-2 text-slate-500">Lịch được giữ tối đa 10 phút và chỉ xác nhận sau khi backend nhận kết quả từ MoMo.</p>
                      <div className="mx-auto mt-7 max-w-lg rounded-2xl border border-amber-200 bg-amber-50 p-6">
                        <p className="text-xs font-bold uppercase tracking-widest text-amber-700">Mã lịch tạm</p>
                        <p className="mt-2 break-all font-mono text-sm font-black">{ticket}</p>
                      </div>
                      <div className="mt-8 flex flex-wrap justify-center gap-3">
                        <Link href="/" className="rounded-xl bg-slate-100 px-6 py-3 font-semibold">
                          Trang chủ
                        </Link>
                        {paymentId && (
                          <button
                            type="button"
                            disabled={pending}
                            onClick={retryMomoPayment}
                            className="rounded-xl bg-[#a50064] px-6 py-3 font-bold text-white disabled:opacity-60"
                          >
                            {pending ? "Đang kết nối..." : "Thử lại thanh toán MoMo"}
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={pending}
                          onClick={handleSimulatePayment}
                          className="rounded-xl bg-emerald-600 px-6 py-3 font-bold text-white shadow-md transition hover:bg-emerald-700 disabled:opacity-60"
                        >
                          {pending ? "Đang xử lý..." : "⚡ Xác nhận thanh toán Demo (Tức thì)"}
                        </button>
                      </div>
                    </section>
                  )}
                </div>

                {/* FOOTER ACTIONS */}
                {step < 6 && !(step === 3 && showNewProfile) && (
                  <footer className="flex items-center justify-between border-t border-slate-200 bg-white px-4 py-3 sm:px-6">
                    <Button
                      variant="ghost"
                      disabled={step === 1 || pending}
                      onClick={() => {
                        setError("")
                        if (step === 3) {
                          setStep(1)
                        } else {
                          setStep((value) => value - 1)
                        }
                      }}
                      className="disabled:invisible text-slate-600 hover:text-slate-900 cursor-pointer"
                    >
                      ← Quay lại
                    </Button>
                    <div className="flex items-center gap-3">
                      {step === 1 && !isAuthenticated && (
                        <button
                          type="button"
                          onClick={() => {
                            if (typeof window !== "undefined") {
                              const url = new URL(window.location.href)
                              if (bookingFlow) url.searchParams.set("flow", bookingFlow)
                              if (selectedBranchId) url.searchParams.set("branchId", selectedBranchId)
                              if (selectedSpecialtyId) url.searchParams.set("specialtyId", selectedSpecialtyId)
                              if (specialtyService?.id) url.searchParams.set("serviceId", specialtyService.id)
                              if (doctor?.id) url.searchParams.set("doctor", doctor.id)
                              if (date) url.searchParams.set("date", date)
                              if (healthPackageCode) url.searchParams.set("packageId", healthPackageCode)
                              const redirectPath = url.pathname + url.search
                              router.push(`/login?redirect=${encodeURIComponent(redirectPath)}`)
                            } else {
                              router.push(`/login?redirect=${encodeURIComponent("/dat-lich")}`)
                            }
                          }}
                          className="text-sm font-semibold text-emerald-700 hover:underline cursor-pointer"
                        >
                          Đăng nhập để tiếp tục
                        </button>
                      )}
                      {step === 5 && (
                        <button
                          type="button"
                          disabled={pending}
                          onClick={handleSimulatePayment}
                          className="rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-amber-600 disabled:opacity-50"
                        >
                          {pending ? "Đang xử lý..." : "⚡ Thanh toán Demo"}
                        </button>
                      )}
                      <Button
                        disabled={
                          pending ||
                          (step === 1 &&
                            (isHealthPackage
                              ? !healthPackageSlot || !healthPackageBranchId
                              : !date || !time || (choosesDoctor && !doctor) || (bookingFlow !== "doctor" && !specialtyService))) ||
                          (step === 3 && !selectedProfileId)
                        }
                        onClick={step === 5 ? submit : next}
                        isLoading={pending}
                        size="md"
                        className="px-7 py-2.5"
                      >
                        {step === 1
                          ? "Tiếp tục chọn hồ sơ →"
                          : step === 4
                            ? "Xác nhận & Thanh toán →"
                            : step === 5
                              ? "Tiến hành thanh toán MoMo →"
                              : "Tiếp tục →"}
                      </Button>
                    </div>
                  </footer>
                )}
              </div>
      </div>

      {/* POPUP MODAL: CHI TIẾT & CHỈNH SỬA HỒ SƠ */}
      <PatientProfileDetailModal
        profile={viewingProfile}
        isOpen={Boolean(viewingProfile)}
        onClose={() => setViewingProfile(null)}
        onProfileUpdated={(updated) => {
          setProfiles((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
          setViewingProfile(updated)
        }}
        provincesList={provincesList}
      />
    </div>
  )
}
