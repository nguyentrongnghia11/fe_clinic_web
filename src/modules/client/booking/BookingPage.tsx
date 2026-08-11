"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useEffect, useMemo, useState, useTransition } from "react"
import { useAuth } from "@/context/AuthContext"
import { useHealthPackagesQuery, useHomepageQuery } from "@/modules/client/directory/hooks/useDirectory"
import type { HealthPackage } from "@/modules/client/directory/types/directory.types"
import {
  createPatientProfileAction,
  createBookingAction,
  createMomoPaymentAction,
  getAvailabilityAction,
  getDoctorsAction,
  getSpecialtyServicesAction,
  getPatientProfilesAction,
  getScheduleDatesAction,
  getSpecialtyScheduleDatesAction,
  getSpecialtyAvailabilityAction,
} from "./actions/booking.actions"
import type { Doctor, MomoPaymentMethod, PatientProfile, SpecialtyService, TimeSlot } from "./services/bookingService"
import DocumentCodeScanner from "./components/DocumentCodeScanner"

type BookingFlow = "specialty" | "facility" | "health-package" | "online-consultation" | "doctor" | "after-hours"

const BOOKING_FLOWS: Array<{ id: BookingFlow; title: string; description: string; backendCode?: string }> = [
  { id: "specialty", title: "Khám theo chuyên khoa", description: "Chọn chuyên khoa, cơ sở và gói khám phù hợp.", backendCode: "SPECIALTY_EXAM" },
  { id: "online-consultation", title: "Tư vấn online", description: "Chọn bác sĩ để tư vấn trực tuyến theo khung giờ phù hợp.", backendCode: "CONSULTATION" },
  { id: "after-hours", title: "Khám ngoài giờ", description: "Chọn chuyên khoa và khung giờ ngoài giờ hành chính.", backendCode: "AFTER_HOURS" },
  { id: "doctor", title: "Khám với bác sĩ", description: "Chủ động chọn bác sĩ, dịch vụ và thời gian khám.", backendCode: "SPECIALTY_EXAM" },
  { id: "facility", title: "Đặt khám tại cơ sở", description: "Chọn cơ sở y tế, sau đó chọn chuyên khoa và gói khám.", backendCode: "SPECIALTY_EXAM" },
  { id: "health-package", title: "Gói khám sức khỏe", description: "Chọn gói khám sức khỏe và lịch tiếp nhận của cơ sở." },
]

const parseBookingFlow = (value: string | null): BookingFlow => {
  if (value === "consultation") return "online-consultation"
  return BOOKING_FLOWS.some((item) => item.id === value) ? value as BookingFlow : "specialty"
}

const formatDate = (value: string, full = false) => {
  const dateOnly = value.slice(0, 10)
  const parsed = new Date(`${dateOnly}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) return "Ngày chưa xác định"
  return new Intl.DateTimeFormat("vi-VN", full
    ? { weekday: "long", day: "2-digit", month: "long", year: "numeric" }
    : { weekday: "short", day: "2-digit", month: "2-digit" },
  ).format(parsed)
}

const money = (value: number) => new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(value)
const formatTime = (value: string) => value.includes("T") ? value.slice(11, 16) : value.slice(0, 5)
const isSelfProfile = (profile: PatientProfile) => profile.isMainProfile || profile.relationshipToAccount === "SELF"
const isAuthenticationError = (message: string) =>
  /token|jwt|phiên đăng nhập|unauthorized|auth_required/i.test(message)
const receptionPlaceholder = (branchId: string, specialtyID: string, specialtyName: string): Doctor => ({ id: "", branchId, displayName: "Tiếp nhận chuyên khoa", firstName: "", lastName: "", email: "", bio: "", specialtyID, specialtyName, experienceYears: null, consultationFee: 0, avatarUrl: "" })

export default function BookingPage() {
  const searchParams = useSearchParams()
  const bookingFlow = searchParams.get("doctor") && !searchParams.get("type") ? "doctor" : parseBookingFlow(searchParams.get("type"))
  const flowConfig = BOOKING_FLOWS.find((item) => item.id === bookingFlow) ?? BOOKING_FLOWS[0]
  const choosesDoctor = bookingFlow === "online-consultation" || bookingFlow === "doctor"
  const showsDoctorPicker = choosesDoctor
  const usesDoctorSidebar = bookingFlow === "online-consultation"
  const steps = [bookingFlow === "health-package" ? "Gói khám" : bookingFlow === "facility" ? "Cơ sở & chuyên khoa" : showsDoctorPicker ? "Bác sĩ & dịch vụ" : "Chuyên khoa & cơ sở", "Thời gian", "Hồ sơ", "Xác thực", "Thanh toán"]
  const isHealthPackage = bookingFlow === "health-package"
  const { data: healthPackages = [] } = useHealthPackagesQuery("")
  const { data: directory } = useHomepageQuery("")
  const { isAuthenticated, logout } = useAuth()
  const [pending, startTransition] = useTransition()
  const [step, setStep] = useState(1)
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [doctor, setDoctor] = useState<Doctor | null>(null)
  const [specialtyServices, setSpecialtyServices] = useState<SpecialtyService[]>([])
  const [specialtyService, setSpecialtyService] = useState<SpecialtyService | null>(null)
  const [specialty, setSpecialty] = useState("")
  const [selectedSpecialtyId, setSelectedSpecialtyId] = useState("")
  const [selectedDepartmentId, setSelectedDepartmentId] = useState("")
  const [selectedBranchId, setSelectedBranchId] = useState("")
  const [dates, setDates] = useState<string[]>([])
  const [date, setDate] = useState("")
  const [slots, setSlots] = useState<TimeSlot[]>([])
  const [time, setTime] = useState("")
  const [profiles, setProfiles] = useState<PatientProfile[]>([])
  const [selectedProfileId, setSelectedProfileId] = useState("")
  const [profileGroup, setProfileGroup] = useState<"self" | "relative">("self")
  const [showNewProfile, setShowNewProfile] = useState(false)
  const [newProfile, setNewProfile] = useState({ fullName: "", dateOfBirth: "", gender: "" as "" | "MALE" | "FEMALE" | "OTHER", relationshipToAccount: "OTHER", nationalId: "", healthInsuranceNumber: "", address: "" })
  const [error, setError] = useState("")
  const [loadingDoctors, setLoadingDoctors] = useState(true)
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [ticket, setTicket] = useState("")
  const [paymentId, setPaymentId] = useState("")
  const [paymentMethod, setPaymentMethod] = useState<MomoPaymentMethod>("WALLET")
  const [healthPackageCode, setHealthPackageCode] = useState("")
  const [healthPackage, setHealthPackage] = useState<HealthPackage | null>(null)
  const [healthPackageBranchId, setHealthPackageBranchId] = useState("")
  const [healthPackageScheduleId, setHealthPackageScheduleId] = useState("")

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
      const requestedSpecialtyId = searchParams.get("specialtyId")
      const requestedServiceId = searchParams.get("serviceId")
      const requestedBranchId = searchParams.get("branchId")
      if (bookingFlow === "specialty" && requestedSpecialtyId) {
        const assignedDoctor = result.data.find((item) => item.specialtyID === requestedSpecialtyId && (!requestedBranchId || item.branchId === requestedBranchId))
          ?? result.data.find((item) => item.specialtyID === requestedSpecialtyId)
        if (assignedDoctor) {
          setSpecialty(assignedDoctor.specialtyName)
          setSelectedSpecialtyId(assignedDoctor.specialtyID)
          setSelectedBranchId(assignedDoctor.branchId)
          setDoctor(assignedDoctor)
          const servicesResult = await getSpecialtyServicesAction(assignedDoctor.branchId, requestedSpecialtyId)
          if (servicesResult.success) {
            setSpecialtyServices(servicesResult.data)
            const selectedService = servicesResult.data.find((item) => item.id === requestedServiceId) ?? null
            setSpecialtyService(selectedService)
            if (selectedService) setDoctor({ ...assignedDoctor, consultationFee: selectedService.price })
          }
          return
        }
      }
      if (bookingFlow === "facility" && requestedBranchId) setSelectedBranchId(requestedBranchId)
      const requestedId = searchParams.get("doctor")
      const requested = requestedId ? result.data.find((item) => item.id === requestedId) : undefined
      if (requested && choosesDoctor) {
        setDoctor(requested)
        setSpecialty(requested.specialtyName)
        setSelectedSpecialtyId(requested.specialtyID)
        setSelectedBranchId(requested.branchId)
        if (bookingFlow !== "doctor") {
          const servicesResult = await getSpecialtyServicesAction(requested.branchId, requested.specialtyID)
          if (servicesResult.success) setSpecialtyServices(servicesResult.data)
        }
      } else if (bookingFlow === "doctor" && result.data[0]) {
        const initialDoctor = result.data[0]
        setDoctor(initialDoctor)
        setSpecialty(initialDoctor.specialtyName)
        setSelectedSpecialtyId(initialDoctor.specialtyID)
        setSelectedBranchId(initialDoctor.branchId)
      } else if (showsDoctorPicker && result.data[0]) {
        const initialDoctor = result.data[0]
        setSpecialty(initialDoctor.specialtyName)
        setSelectedSpecialtyId(initialDoctor.specialtyID)
      }
    })
  }, [searchParams, bookingFlow, choosesDoctor, showsDoctorPicker, isHealthPackage])

  useEffect(() => {
    if (!isHealthPackage || !healthPackages.length || healthPackage || healthPackageBranchId) return
    const requestedId = searchParams.get("packageId")
    const requestedBranchId = searchParams.get("branchId")
    const requested = requestedId ? healthPackages.find((item) => item.id === requestedId) : undefined
    const initialBranchId = requested?.branchId
      ?? (requestedBranchId && healthPackages.some((item) => item.branchId === requestedBranchId) ? requestedBranchId : "")
    if (initialBranchId) setHealthPackageBranchId(initialBranchId)
    if (requested) {
      setHealthPackageCode(requested.code)
      setHealthPackage(requested)
      setStep(2)
    }
  }, [healthPackage, healthPackageBranchId, healthPackages, isHealthPackage, searchParams])

  useEffect(() => {
    if (!selectedSpecialtyId || selectedDepartmentId || !directory?.departments.length) return
    const department = directory.departments.find((item) => item.specialties.some((entry) => String(entry.id) === selectedSpecialtyId))
    if (department) setSelectedDepartmentId(String(department.id))
  }, [directory, selectedDepartmentId, selectedSpecialtyId])

  const isFacilityFirst = bookingFlow === "facility"
  const specialtyGroups = (directory?.departments ?? []).map((department) => ({
    ...department,
    specialties: department.specialties.filter((item) => !isFacilityFirst || !selectedBranchId || item.branches?.some((entry) => entry.branchId === selectedBranchId)),
  })).filter((department) => department.specialties.length > 0)
  const selectedDepartment = specialtyGroups.find((department) => String(department.id) === selectedDepartmentId)
  const selectedSpecialty = directory?.departments.flatMap((department) => department.specialties).find((item) => String(item.id) === selectedSpecialtyId)
  const appointmentBranches = (directory?.branches ?? []).filter((branch) => selectedSpecialtyId
    ? selectedSpecialty?.branches?.some((entry) => entry.branchId === branch.id)
    : !isFacilityFirst || doctors.some((item) => item.branchId === branch.id))
  const filteredDoctors = doctors.filter((item) => item.specialtyID === selectedSpecialtyId)
  const visibleSpecialtyServices = specialtyServices.filter((item) => !flowConfig.backendCode || !item.bookingMethod?.code || item.bookingMethod.code === flowConfig.backendCode)
  const visibleProfiles = profiles.filter((profile) =>
    profileGroup === "self" ? isSelfProfile(profile) : !isSelfProfile(profile),
  )
  const selectedProfile = profiles.find((profile) => profile.id === selectedProfileId)
  const facilityBranches = (directory?.branches ?? []).filter((branch) => healthPackages.some((item) => item.branchId === branch.id))
  const facilityPackages = healthPackageBranchId ? healthPackages.filter((item) => item.branchId === healthPackageBranchId) : []
  const healthPackageBranches = healthPackages.filter((item) => item.code === healthPackageCode)
  const healthPackageSchedule = healthPackage?.schedules.find((item) => item.slots.some((slot) => slot.id === healthPackageScheduleId))
  const healthPackageSlot = healthPackageSchedule?.slots.find((slot) => slot.id === healthPackageScheduleId)
  const healthPackageDates = [...new Set((healthPackage?.schedules ?? []).map((item) => item.examDate.slice(0, 10)))]
  const healthPackageSlotsForDate = (healthPackage?.schedules ?? []).filter((item) => item.examDate.slice(0, 10) === date).flatMap((schedule) => schedule.slots.map((slot) => ({ ...slot, schedule })))
  const branchName = (branchId: string) => directory?.branches.find((item) => item.id === branchId)?.name || "Cơ sở MediLink"

  const handleActionError = (message: string) => {
    if (isAuthenticationError(message)) {
      setError("")
      logout()
      return
    }
    setError(message)
  }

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
    const assignedDoctor = doctors.find((item) => item.specialtyID === specialtyId && (!isFacilityFirst || item.branchId === selectedBranchId)) ?? null
    setSpecialty(specialtyName)
    setSelectedSpecialtyId(specialtyId)
    const department = directory?.departments.find((item) => item.specialties.some((entry) => String(entry.id) === specialtyId))
    if (department) setSelectedDepartmentId(String(department.id))
    if (!isFacilityFirst) setSelectedBranchId(bookingFlow === "doctor" ? assignedDoctor?.branchId ?? "" : "")
    setDoctor(showsDoctorPicker ? null : assignedDoctor ?? receptionPlaceholder(selectedBranchId, specialtyId, specialtyName))
    setSpecialtyService(null)
    setSpecialtyServices([])
    setDates([])
    setDate("")
    setTime("")
    setError("")
    if (!showsDoctorPicker) {
      startTransition(async () => {
        const result = await getSpecialtyServicesAction(bookingFlow === "doctor" ? assignedDoctor?.branchId : isFacilityFirst ? selectedBranchId : undefined, specialtyId)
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
      setSelectedDepartmentId("")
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

  const goToSchedule = () => {
    if (isHealthPackage) {
      if (!healthPackageBranchId) return setError("Vui lòng chọn cơ sở y tế.")
      if (!healthPackage) return setError("Vui lòng chọn gói khám tại cơ sở.")
      setError("")
      setStep(2)
      return
    }
    if (choosesDoctor && !doctor) return setError("Vui lòng chọn bác sĩ.")
    if (!choosesDoctor && (!selectedBranchId || !selectedSpecialtyId)) return setError("Vui lòng chọn chuyên khoa và cơ sở.")
    if (bookingFlow !== "doctor" && !specialtyService) return setError("Vui lòng chọn dịch vụ khám.")
    if (!isAuthenticated) return setError("Vui lòng đăng nhập trước khi chọn lịch khám.")
    setError("")
    setStep(2)
    setLoadingSlots(true)
    startTransition(async () => {
      const result = bookingFlow === "doctor" && doctor
        ? await getScheduleDatesAction(doctor.id, doctor.branchId)
        : await getSpecialtyScheduleDatesAction(specialtyService!.id)
      setLoadingSlots(false)
      if (!result.success) return handleActionError(result.error)
      setDates(result.data)
      if (!result.data.length) setError(choosesDoctor ? "Bác sĩ chưa có lịch làm việc trong 28 ngày tới." : "Chuyên khoa chưa có lịch khám phù hợp trong 28 ngày tới.")
    })
  }

  const chooseDate = (value: string) => {
    if (choosesDoctor && !doctor) return
    setDate(value)
    setTime("")
    setSlots([])
    setError("")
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
      const result = await getSpecialtyAvailabilityAction(specialtyService!.id, value)
      setLoadingSlots(false)
      if (!result.success) return handleActionError(result.error)
      let availableSlots = result.data.slots
      if (choosesDoctor && doctor) {
        const doctorResult = await getAvailabilityAction(doctor.id, doctor.branchId, value)
        if (!doctorResult.success) return handleActionError(doctorResult.error)
        availableSlots = availableSlots.flatMap((packageSlot) => {
          const doctorSlot = doctorResult.data.slots.find((item) => formatTime(item.startTime) === formatTime(packageSlot.startTime))
          return doctorSlot ? [{ ...packageSlot, doctorSlotId: doctorSlot.id }] : []
        })
      }
      setSlots(availableSlots)
      if (!availableSlots.length) setError("Ngày này đã hết khung giờ trống.")
    })
  }

  const next = () => {
    setError("")
    if (step === 1) return goToSchedule()
    if (step === 2 && (isHealthPackage ? !healthPackageSlot : (!date || !time))) return setError("Vui lòng chọn ngày và giờ khám.")
    if (step === 2) {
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
    if (step === 3 && !selectedProfileId) return setError("Vui lòng chọn hoặc tạo hồ sơ người bệnh.")
    setStep((value) => value + 1)
  }

  const createProfile = () => {
    if (!newProfile.fullName.trim() || !newProfile.dateOfBirth) return setError("Vui lòng nhập họ tên và ngày sinh người bệnh.")
    setError("")
    startTransition(async () => {
      const result = await createPatientProfileAction({
        fullName: newProfile.fullName.trim(),
        dateOfBirth: newProfile.dateOfBirth,
        gender: newProfile.gender || undefined,
        relationshipToAccount: profileGroup === "self" ? "SELF" : newProfile.relationshipToAccount,
        nationalId: newProfile.nationalId || undefined,
        healthInsuranceNumber: newProfile.healthInsuranceNumber || undefined,
        address: newProfile.address || undefined,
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
          ? await createBookingAction({ bookingType: "SERVICE_PACKAGE", patientProfileId: selectedProfileId, servicePackageId: healthPackage.id, servicePackageScheduleSlotId: healthPackageSlot.id })
          : null
        : await (async () => {
            if (!doctor) return null
            const selectedSlot = slots.find((slot) => slot.startTime === time)
            if (!selectedSlot) return null
            if (bookingFlow === "doctor") return createBookingAction({ bookingType: "DOCTOR", patientProfileId: selectedProfileId, scheduleSlotId: selectedSlot.id })
            if (!specialtyService) return null
            return createBookingAction({ bookingType: "SERVICE_PACKAGE", patientProfileId: selectedProfileId, servicePackageId: specialtyService.id, servicePackageScheduleSlotId: selectedSlot.id, ...(selectedSlot.doctorSlotId ? { scheduleSlotId: selectedSlot.doctorSlotId } : {}) })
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

  const retryMomoPayment = () => {
    if (!paymentId) return
    setError("")
    startTransition(async () => {
      const result = await createMomoPaymentAction(paymentId, paymentMethod)
      if (!result.success) return handleActionError(result.error)
      window.location.assign(result.data.payUrl)
    })
  }

  return (
    <main className="min-h-screen bg-[#f6f8f7] px-4 pb-20 pt-8 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1220px]">
        {step < 6 && (
          <div className={`mx-auto mb-9 px-2 py-2 sm:px-8 ${step === 1 ? "max-w-3xl" : "max-w-[1220px]"}`}>
            <h1 className={`mb-6 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl ${step === 1 ? "text-center" : "text-left"}`}>{[flowConfig.title, "Chọn Thời gian khám", "Chọn Hồ sơ bệnh nhân", "Xác nhận Thông tin", "Thanh toán qua Momo"][step - 1]}</h1>
            <div className="relative grid grid-cols-5">
              <div className="absolute left-[10%] right-[10%] top-3.5 h-px bg-slate-300" />
              <div className="absolute left-[10%] top-3.5 h-px bg-green-700 transition-all duration-500" style={{ width: `${((step - 1) / 4) * 80}%` }} />
              {steps.map((label, index) => {
                const number = index + 1
                const done = number < step
                const active = number === step
                return (
                  <div className="relative z-10 flex flex-col items-center gap-2" key={label}>
                    <span className={`grid h-7 w-7 place-items-center rounded-full border text-[11px] font-bold transition ${done || active ? "border-green-700 bg-green-700 text-white" : "border-slate-300 bg-[#f6f8f7] text-slate-500"}`}>
                      {done ? "✓" : number}
                    </span>
                    <span className={`text-center text-[10px] font-medium sm:text-xs ${active ? "text-green-700" : done ? "text-slate-700" : "text-slate-500"}`}>{label}</span>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        <div className={step <= 2 ? "overflow-hidden" : "overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_12px_35px_-28px_rgba(15,23,42,.45)]"}>
          <div className={step <= 2 ? "min-h-[440px]" : "min-h-[440px] p-5 sm:p-7 lg:p-9"}>
            {error && !isAuthenticationError(error) && <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</div>}

            {step === 1 && <div className="space-y-7">
              {bookingFlow === "health-package" ? <div className="grid gap-7 lg:grid-cols-[300px_1fr]">
                <aside className="h-fit border border-slate-200 bg-white p-5">
                  <h2 className="font-semibold text-slate-950">1. Chọn cơ sở y tế</h2>
                  <p className="mt-1 text-xs leading-5 text-slate-500">Chỉ hiển thị cơ sở đang có gói khám nhận đặt lịch.</p>
                  <div className="mt-5 space-y-2">{facilityBranches.map((branch) => <button type="button" key={branch.id} onClick={() => { setHealthPackageBranchId(branch.id); setHealthPackage(null); setHealthPackageCode(""); setDate(""); setTime(""); setHealthPackageScheduleId(""); setError("") }} className={`w-full border px-4 py-3 text-left transition ${healthPackageBranchId === branch.id ? "border-green-700 bg-green-50 text-green-800" : "border-slate-200 hover:border-green-500"}`}><span className="block text-sm font-semibold">{branch.name}</span><span className="mt-1 block text-xs text-slate-500">{branch.address || "Địa chỉ đang cập nhật"}</span></button>)}</div>
                  {!facilityBranches.length && <p className="mt-5 border border-dashed border-slate-300 p-5 text-sm text-slate-500">Chưa có cơ sở được cấu hình gói khám.</p>}
                </aside>
                <section className="border border-slate-200 bg-white p-5">
                  <div className="mb-5"><h2 className="font-semibold text-slate-950">2. Chọn gói khám</h2><p className="mt-1 text-xs text-slate-500">{healthPackageBranchId ? `Các gói đang áp dụng tại ${branchName(healthPackageBranchId)}.` : "Vui lòng chọn cơ sở trước để xem các gói phù hợp."}</p></div>
                  {healthPackageBranchId ? facilityPackages.length ? <div className="grid gap-3 md:grid-cols-2">{facilityPackages.map((item) => <button type="button" key={item.id} onClick={() => { setHealthPackage(item); setHealthPackageCode(item.code); setDate(""); setTime(""); setHealthPackageScheduleId(""); setError("") }} className={`min-h-36 border p-5 text-left transition ${healthPackage?.id === item.id ? "border-green-700 bg-green-50 ring-1 ring-green-700" : "border-slate-200 hover:border-green-500"}`}><span className="block font-semibold text-slate-950">{item.name}</span><span className="mt-2 line-clamp-2 block text-xs leading-5 text-slate-500">{item.description || item.items.slice(0, 3).map((entry) => entry.medicalService.name).join(" · ")}</span><span className="mt-4 block font-bold text-green-700">{money(Number(item.price))}</span></button>)}</div> : <p className="border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">Cơ sở này chưa có gói khám đang hoạt động.</p> : <div className="border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-sm text-slate-500">Danh sách gói khám sẽ hiển thị sau khi bạn chọn cơ sở.</div>}
                </section>
              </div> : <div className={`grid gap-7 ${usesDoctorSidebar ? "lg:grid-cols-[280px_1fr]" : "grid-cols-1"}`}>
              <aside className="h-fit rounded-md border border-slate-200 bg-white p-5">
                <p className="mb-4 text-base font-semibold text-slate-900">Chọn thông tin khám</p>
                {isFacilityFirst && <><p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">1. Cơ sở y tế</p><div className="mb-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{appointmentBranches.map((branch) => <button type="button" key={branch.id} onClick={() => chooseBranch(branch.id)} className={`border px-3 py-2 text-left text-sm font-medium ${selectedBranchId === branch.id ? "border-green-600 bg-green-50 text-green-800" : "border-slate-200 text-slate-600 hover:border-green-400"}`}>{branch.name}</button>)}</div></>}
                <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">{isFacilityFirst ? "2. Khoa và chuyên khoa" : "1. Khoa và chuyên khoa"}</p>
                {(!isFacilityFirst || selectedBranchId) && <><div className="flex flex-wrap gap-2">{specialtyGroups.map((department) => <button type="button" key={department.id} onClick={() => { setSelectedDepartmentId(String(department.id)); setSpecialty(""); setSelectedSpecialtyId(""); setDoctor(null); setSpecialtyService(null); setSpecialtyServices([]); setSelectedBranchId(isFacilityFirst ? selectedBranchId : "") }} className={`border px-3 py-2 text-sm font-semibold transition ${selectedDepartmentId === String(department.id) ? "border-green-700 bg-green-700 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-green-500"}`}>{department.name}</button>)}</div><div className="mt-4">{selectedDepartment ? <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{selectedDepartment.specialties.map((item) => { const id = String(item.id); return <button type="button" key={item.id} onClick={() => chooseSpecialty(id, item.name)} className={`border px-4 py-3 text-left text-sm font-medium transition ${selectedSpecialtyId === id ? "border-green-600 bg-green-50 text-green-800" : "border-slate-200 text-slate-600 hover:border-green-400"}`}>{item.name}</button> })}</div> : <p className="border border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-500">Chọn khoa chính để xem danh sách chuyên khoa.</p>}</div></>}
                {isFacilityFirst && !selectedBranchId && <p className="mb-4 text-xs text-slate-400">Chọn cơ sở trước để xem chuyên khoa.</p>}
                {!isFacilityFirst && !showsDoctorPicker && selectedSpecialtyId && <><p className="mb-2 mt-6 text-[10px] font-bold uppercase tracking-wider text-slate-500">2. Cơ sở y tế</p><div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{appointmentBranches.map((branch) => <button type="button" key={branch.id} onClick={() => chooseBranch(branch.id)} className={`border px-3 py-2 text-left text-sm font-medium ${selectedBranchId === branch.id ? "border-green-600 bg-green-50 text-green-800" : "border-slate-200 text-slate-600 hover:border-green-400"}`}>{branch.name}</button>)}</div></>}
              </aside>
              <section>
                <div className="mb-4 flex items-center justify-between"><div><p className="text-sm font-semibold text-slate-950">{showsDoctorPicker ? `${filteredDoctors.length} bác sĩ phù hợp` : "Chọn gói khám theo chuyên khoa"}</p><p className="mt-1 text-xs text-slate-500">{bookingFlow === "doctor" ? "Chọn bác sĩ để đặt lịch trực tiếp, không cần chọn gói dịch vụ." : showsDoctorPicker ? "Chọn bác sĩ tư vấn phù hợp trước khi chọn gói dịch vụ." : "Phòng tiếp nhận được xác nhận khi người bệnh check-in tại cơ sở."}</p></div>{showsDoctorPicker && <span className="rounded-md border border-slate-200 px-3 py-2 text-xs text-slate-500">Sắp xếp: Đề xuất</span>}</div>
                {showsDoctorPicker && (loadingDoctors || pending && !doctors.length ? <div className="grid gap-4 md:grid-cols-2">{[1, 2].map((i) => <div key={i} className="h-36 animate-pulse rounded-2xl bg-slate-100" />)}</div> :
                  filteredDoctors.length ? <div className="grid gap-4 md:grid-cols-2">{filteredDoctors.map((item) => <button key={`${item.id}-${item.branchId}`} onClick={() => chooseDoctor(item)} className={`relative flex min-h-52 flex-col rounded-md border bg-white p-5 text-left transition hover:border-green-500 ${doctor?.id === item.id ? "border-green-600 ring-1 ring-green-600" : "border-slate-200"}`}>
                    <span className="flex gap-4">
                    <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full bg-green-100 text-xl font-bold text-green-700">{item.avatarUrl ? <img src={item.avatarUrl} alt="" className="h-full w-full object-cover" /> : item.firstName?.[0] || "BS"}</div>
                    <span className="min-w-0 flex-1"><span className="block truncate font-semibold text-slate-950">BS. {item.displayName}</span><span className="mt-1 block text-sm font-medium text-green-700">{item.specialtyName}</span>{item.experienceYears !== null && <span className="mt-2 block text-xs text-slate-500">{item.experienceYears} năm kinh nghiệm</span>}<span className="mt-3 block text-xs text-slate-500">{branchName(item.branchId)}</span><span className="mt-1 block text-xs text-slate-400">{bookingFlow === "doctor" ? `Phí khám ${money(item.consultationFee)}` : "Giá được xác định theo dịch vụ khám"}</span></span>
                    </span>
                    <span className={`mt-5 block w-full rounded-sm border px-4 py-2.5 text-center text-xs font-semibold ${doctor?.id === item.id ? "border-green-600 bg-green-600 text-white" : "border-green-600 text-green-700"}`}>{doctor?.id === item.id ? "Đã chọn" : "Chọn Bác sĩ"} →</span>
                    {doctor?.id === item.id && <span className="absolute right-3 top-3 grid h-6 w-6 place-items-center rounded-full bg-emerald-600 text-xs text-white">✓</span>}
                  </button>)}</div> : <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-slate-500">Chưa có bác sĩ khả dụng cho chuyên khoa này.</div>)}
                {bookingFlow === "doctor" && doctor && <div className="mt-6 border border-slate-200 bg-white p-5"><h2 className="font-semibold text-slate-950">Thông tin chuyên khoa</h2><div className="mt-4 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-3"><div><p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Chuyên khoa</p><p className="mt-1 font-semibold text-emerald-700">{doctor.specialtyName}</p></div><div><p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Cơ sở</p><p className="mt-1 font-medium text-slate-800">{branchName(doctor.branchId)}</p></div><div><p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Phí khám</p><p className="mt-1 font-semibold text-slate-950">{money(doctor.consultationFee)}</p></div></div></div>}
                {bookingFlow !== "doctor" && (doctor || (!showsDoctorPicker && selectedBranchId && selectedSpecialtyId)) && <div className={showsDoctorPicker ? "mt-6 rounded-xl border border-slate-200 bg-white p-5" : "rounded-xl border border-slate-200 bg-white p-5"}><div className="mb-4"><h2 className="font-semibold text-slate-950">Chọn dịch vụ khám <span className="text-red-500">*</span></h2><p className="mt-1 text-xs text-slate-500">Dịch vụ quyết định mức phí và thời lượng của lịch khám.</p></div>{pending && !specialtyServices.length ? <p className="text-sm text-slate-500">Đang tải dịch vụ...</p> : <div className="grid gap-3 md:grid-cols-2">{visibleSpecialtyServices.map((service) => <button type="button" key={service.id} onClick={() => { setSpecialtyService(service); setDoctor((current) => current ? { ...current, consultationFee: service.price } : current) }} className={`rounded-lg border p-4 text-left transition ${specialtyService?.id === service.id ? 'border-green-600 bg-green-50 ring-1 ring-green-600' : 'border-slate-200 hover:border-green-400'}`}><span className="block font-semibold text-slate-900">{service.name}</span><span className="mt-1 block text-xs text-slate-500">Thời lượng dự kiến: {service.durationMin} phút</span><span className="mt-2 block font-bold text-orange-500">{money(service.price)}</span></button>)}</div>}{!pending && !visibleSpecialtyServices.length && <p className="text-sm text-amber-700">Chuyên khoa này chưa có gói phù hợp với loại hình đã chọn.</p>}{!showsDoctorPicker && !doctor && !pending && <p className="mt-3 text-xs text-amber-700">Cơ sở chưa mở lịch tiếp nhận cho chuyên khoa này.</p>}</div>}
              </section>
            </div>}
            </div>}

            {step === 2 && isHealthPackage && healthPackage && <div className="grid gap-5 lg:grid-cols-[285px_1fr]"><aside className="h-fit rounded-md border border-[#dce7cf] bg-[#f4f8ed] p-5"><p className="text-[10px] font-semibold uppercase tracking-[.14em] text-slate-500">Gói khám đã chọn</p><div className="mt-4 flex items-center gap-3"><div className="grid h-14 w-14 place-items-center rounded-full bg-white font-bold text-green-700">GK</div><div className="min-w-0"><p className="font-semibold">{healthPackage.name}</p><p className="mt-0.5 text-xs text-green-700">{branchName(healthPackage.branchId)}</p></div></div><dl className="mt-5 space-y-3 border-t border-[#dce7cf] pt-4 text-sm"><div><dt className="text-[10px] uppercase tracking-wider text-slate-400">Cơ sở</dt><dd className="mt-1 font-medium">{branchName(healthPackage.branchId)}</dd></div><div className="flex justify-between gap-3"><dt className="text-slate-500">Phí khám</dt><dd className="font-semibold">{money(Number(healthPackage.price))}</dd></div></dl><p className="mt-5 border-t border-[#dce7cf] pt-4 text-xs leading-5 text-slate-500">Thời gian hiển thị theo giờ địa phương. Vui lòng đến sớm 15 phút.</p></aside><section className="overflow-hidden rounded-md border border-slate-200 bg-white"><div className="border-b border-slate-200 px-5 py-4"><p className="font-semibold text-slate-950">Chọn ngày khám</p>{healthPackageBranches.length > 1 && <div className="mt-4"><p className="mb-2 text-[10px] font-bold uppercase tracking-[.14em] text-slate-500">Cơ sở áp dụng</p><div className="flex flex-wrap gap-2">{healthPackageBranches.map((item) => <button type="button" key={item.id} onClick={() => { setHealthPackage(item); setHealthPackageScheduleId(""); setDate(""); setTime("") }} className={`rounded-sm border px-3 py-2 text-xs font-semibold ${healthPackage.id === item.id ? "border-green-700 bg-[#edf5e7] text-green-800" : "border-slate-200 bg-white hover:border-green-500"}`}>{branchName(item.branchId)}</button>)}</div></div>}<div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">{healthPackageDates.map((item) => <button key={item} onClick={() => { setDate(item); setTime(""); setHealthPackageScheduleId("") }} className={`rounded-sm border px-2 py-3 text-xs font-semibold transition ${date === item ? "border-green-700 bg-[#edf5e7] text-green-800" : "border-slate-200 bg-white hover:border-green-500"}`}>{formatDate(item)}</button>)}</div></div><div className="min-h-64 bg-slate-50/50 p-5">{!date ? <p className="text-sm text-slate-500">Chọn một ngày để xem giờ khám.</p> : <div className="space-y-6">{([["Buổi sáng", healthPackageSlotsForDate.filter((item) => Number(formatTime(item.startTime).slice(0, 2)) < 12)],["Buổi chiều", healthPackageSlotsForDate.filter((item) => Number(formatTime(item.startTime).slice(0, 2)) >= 12)]] as const).map(([label, periodSchedules]) => periodSchedules.length > 0 && <div key={label}><p className="mb-3 text-[10px] font-bold uppercase tracking-[.14em] text-slate-500">{label}</p><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{periodSchedules.map((schedule) => <button key={schedule.id} onClick={() => { setHealthPackageScheduleId(schedule.id); setTime(formatTime(schedule.startTime)) }} className={`rounded-sm border px-3 py-3 text-sm font-semibold ${healthPackageScheduleId === schedule.id ? "border-green-700 bg-green-600 text-white" : "border-slate-200 bg-white hover:border-green-500"}`}><span>{formatTime(schedule.startTime)}–{formatTime(schedule.endTime)}</span><span className="mt-1 block text-[10px] font-normal opacity-70">Còn {Math.max(0, schedule.capacity - schedule.occupiedCount)} chỗ</span></button>)}</div></div>)}</div>}</div></section></div>}

            {step === 2 && !isHealthPackage && (doctor || specialtyService) && <div className="grid gap-5 lg:grid-cols-[285px_1fr]">
              <aside className="h-fit rounded-md border border-[#dce7cf] bg-[#f4f8ed] p-5"><p className="text-[10px] font-semibold uppercase tracking-[.14em] text-slate-500">{choosesDoctor ? "Bác sĩ đã chọn" : "Dịch vụ đã chọn"}</p><div className="mt-4 flex items-center gap-3"><div className="grid h-14 w-14 place-items-center rounded-full bg-white font-bold text-green-700">{choosesDoctor ? doctor?.firstName?.[0] || "BS" : "DV"}</div><div className="min-w-0"><p className="truncate font-semibold">{choosesDoctor ? `BS. ${doctor?.displayName}` : specialtyService?.name}</p><p className="mt-0.5 text-xs text-green-700">{doctor?.specialtyName || specialty}</p></div></div><dl className="mt-5 space-y-3 border-t border-[#dce7cf] pt-4 text-sm"><div><dt className="text-[10px] uppercase tracking-wider text-slate-400">Cơ sở</dt><dd className="mt-1 font-medium">{branchName(doctor?.branchId || selectedBranchId)}</dd></div><div className="flex justify-between gap-3"><dt className="text-slate-500">Phí khám</dt><dd className="font-semibold">{money(specialtyService?.price ?? doctor?.consultationFee ?? 0)}</dd></div></dl><p className="mt-5 border-t border-[#dce7cf] pt-4 text-xs leading-5 text-slate-500">{choosesDoctor ? "Thời gian hiển thị theo giờ địa phương. Vui lòng đến sớm 15 phút." : "Phòng tiếp nhận được xác nhận khi người bệnh check-in tại cơ sở."}</p></aside>
              <section className="overflow-hidden rounded-md border border-slate-200 bg-white"><div className="border-b border-slate-200 px-5 py-4"><p className="font-semibold text-slate-950">Chọn ngày khám</p><div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">{dates.map((item) => <button key={item} onClick={() => chooseDate(item)} className={`rounded-sm border px-2 py-3 text-xs font-semibold transition ${date === item ? "border-green-700 bg-[#edf5e7] text-green-800" : "border-slate-200 bg-white hover:border-green-500"}`}>{formatDate(item)}</button>)}</div>{loadingSlots && !date && <p className="mt-4 text-sm text-slate-500">Đang tải lịch làm việc...</p>}</div><div className="min-h-64 bg-slate-50/50 p-5">{!date ? <p className="text-sm text-slate-500">Chọn một ngày để xem giờ khám.</p> : loadingSlots ? <p className="text-sm text-slate-500">Đang kiểm tra giờ trống...</p> : <div className="space-y-6">{([['Buổi sáng', slots.filter((slot) => Number(slot.startTime.slice(0, 2)) < 12)], ['Buổi chiều', slots.filter((slot) => Number(slot.startTime.slice(0, 2)) >= 12)]] as const).map(([label, periodSlots]) => periodSlots.length > 0 && <div key={label}><p className="mb-3 text-[10px] font-bold uppercase tracking-[.14em] text-slate-500">{label}</p><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{periodSlots.map((item) => <button key={item.id} onClick={() => setTime(item.startTime)} className={`rounded-sm border px-3 py-3 text-sm font-semibold ${time === item.startTime ? "border-green-700 bg-green-600 text-white" : "border-slate-200 bg-white hover:border-green-500"}`}><span>{item.startTime}–{item.endTime}</span><span className="mt-1 block text-[10px] font-normal opacity-70">Còn {item.remainingCapacity} chỗ{item.room?.name ? ` · ${item.room.name}` : ""}</span></button>)}</div></div>)}</div>}</div></section>
            </div>}

            {step === 4 && isHealthPackage && healthPackage && healthPackageSchedule && healthPackageSlot && selectedProfile && <div className="grid gap-6 lg:grid-cols-[1fr_330px]"><div className="space-y-5"><section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm"><header className="flex items-center gap-2 border-b border-slate-200 px-5 py-4"><h2 className="font-semibold text-slate-950">Chi tiết lịch hẹn</h2></header><div className="grid gap-5 p-5 sm:grid-cols-[minmax(0,1fr)_minmax(250px,.9fr)] sm:p-6"><div className="flex items-start gap-4"><div className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-green-100 font-bold text-green-700">GK</div><div className="min-w-0"><p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Gói khám sức khỏe</p><p className="mt-1 font-semibold text-slate-950">{healthPackage.name}</p><p className="mt-1 text-xs font-medium text-green-700">{healthPackageSchedule.room.name}</p></div></div><dl className="space-y-4 border-l-2 border-green-600 bg-[#f1f6eb] p-4 text-sm"><div><dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Thời gian</dt><dd className="mt-1"><strong>{formatTime(healthPackageSlot.startTime)} – {formatTime(healthPackageSlot.endTime)}</strong><span className="mt-0.5 block text-xs text-slate-500">{formatDate(healthPackageSchedule.examDate, true)}</span></dd></div><div><dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Cơ sở</dt><dd className="mt-1 font-medium">{branchName(healthPackage.branchId)}</dd></div></dl></div></section><section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm"><header className="flex items-center justify-between border-b border-slate-200 px-5 py-4"><h2 className="font-semibold text-slate-950">Hồ sơ Bệnh nhân</h2><button type="button" onClick={() => setStep(3)} className="text-xs font-semibold text-blue-600 hover:underline">Sửa</button></header><div className="p-5 sm:p-6"><p className="text-lg font-semibold text-slate-950">{selectedProfile.fullName}</p><dl className="mt-5 grid gap-x-8 gap-y-5 text-sm sm:grid-cols-2"><div><dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Ngày sinh</dt><dd className="mt-1 font-medium text-slate-800">{new Date(selectedProfile.dateOfBirth).toLocaleDateString("vi-VN")}</dd></div><div><dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Giới tính</dt><dd className="mt-1 font-medium text-slate-800">{selectedProfile.gender === "MALE" ? "Nam" : selectedProfile.gender === "FEMALE" ? "Nữ" : selectedProfile.gender === "OTHER" ? "Khác" : "Chưa cung cấp"}</dd></div><div><dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Số điện thoại / CCCD</dt><dd className="mt-1 font-medium text-slate-800">{selectedProfile.nationalId || "Chưa cung cấp"}</dd></div><div><dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Mã BHYT / BHXH</dt><dd className="mt-1 font-medium text-slate-800">{selectedProfile.healthInsuranceNumber || "Chưa cung cấp"}</dd></div>{selectedProfile.address && <div className="sm:col-span-2"><dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Địa chỉ</dt><dd className="mt-1 font-medium text-slate-800">{selectedProfile.address}</dd></div>}</dl></div></section></div><aside className="h-fit rounded-lg border border-slate-200 bg-white p-5 sm:p-6"><h2 className="border-b border-slate-200 pb-4 font-semibold text-slate-950">Chi phí Dự kiến</h2><dl className="mt-5 space-y-4 text-sm"><div className="flex justify-between gap-4"><dt className="text-slate-500">Phí gói khám</dt><dd className="font-medium">{money(Number(healthPackage.price))}</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-500">Phí dịch vụ</dt><dd className="font-medium">{money(0)}</dd></div><div className="flex items-end justify-between gap-4 border-t border-slate-200 pt-5"><dt className="font-semibold text-slate-950">Tổng cộng</dt><dd className="text-xl font-bold text-green-700">{money(Number(healthPackage.price))}</dd></div></dl><p className="mt-2 text-right text-[10px] text-slate-400">Đã bao gồm VAT nếu có</p><p className="mt-6 border-t border-slate-100 pt-4 text-center text-xs text-slate-400">Thanh toán an toàn và bảo mật</p></aside></div>}

            {step === 4 && !isHealthPackage && doctor && selectedProfile && <div className="grid gap-6 lg:grid-cols-[1fr_330px]">
              <div className="space-y-5">
                <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
                  <header className="flex items-center gap-2 border-b border-slate-200 px-5 py-4"><h2 className="font-semibold text-slate-950">Chi tiết lịch hẹn</h2></header>
                  <div className="grid gap-5 p-5 sm:grid-cols-[minmax(0,1fr)_minmax(250px,.9fr)] sm:p-6">
                    <div className="flex items-start gap-4"><div className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-green-100 font-bold text-green-700">{choosesDoctor ? "BS" : "DV"}</div><div className="min-w-0"><p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{choosesDoctor ? "Bác sĩ chuyên khoa" : "Dịch vụ chuyên khoa"}</p><p className="mt-1 truncate font-semibold text-slate-950">{choosesDoctor ? `BS. ${doctor.displayName}` : specialtyService?.name}</p><p className="mt-1 text-xs font-medium text-green-700">Khoa {doctor.specialtyName}</p></div></div>
                    <dl className="space-y-4 border-l-2 border-green-600 bg-[#f1f6eb] p-4 text-sm"><div><dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Thời gian</dt><dd className="mt-1"><strong>{time}{slots.find((slot) => slot.startTime === time)?.endTime ? ` – ${slots.find((slot) => slot.startTime === time)?.endTime}` : ""}</strong><span className="mt-0.5 block text-xs text-slate-500">{formatDate(date, true)}</span></dd></div><div><dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Cơ sở</dt><dd className="mt-1 font-medium">{branchName(doctor.branchId)}</dd></div><div><dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Phòng dự kiến</dt><dd className="mt-1 font-medium">{slots.find((slot) => slot.startTime === time)?.room?.name || "Chưa phân phòng"}</dd></div></dl>
                  </div>
                </section>

                <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
                  <header className="flex items-center justify-between border-b border-slate-200 px-5 py-4"><h2 className="font-semibold text-slate-950">Hồ sơ Bệnh nhân</h2><button type="button" onClick={() => setStep(3)} className="text-xs font-semibold text-blue-600 hover:underline">Sửa</button></header>
                  <div className="p-5 sm:p-6"><p className="text-lg font-semibold text-slate-950">{selectedProfile.fullName}</p><dl className="mt-5 grid gap-x-8 gap-y-5 text-sm sm:grid-cols-2"><div><dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Ngày sinh</dt><dd className="mt-1 font-medium text-slate-800">{new Date(selectedProfile.dateOfBirth).toLocaleDateString("vi-VN")}</dd></div><div><dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Giới tính</dt><dd className="mt-1 font-medium text-slate-800">{selectedProfile.gender === "MALE" ? "Nam" : selectedProfile.gender === "FEMALE" ? "Nữ" : selectedProfile.gender === "OTHER" ? "Khác" : "Chưa cung cấp"}</dd></div><div><dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Số điện thoại / CCCD</dt><dd className="mt-1 font-medium text-slate-800">{selectedProfile.nationalId || "Chưa cung cấp"}</dd></div><div><dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Mã BHYT / BHXH</dt><dd className="mt-1 font-medium text-slate-800">{selectedProfile.healthInsuranceNumber || "Chưa cung cấp"}</dd></div>{selectedProfile.address && <div className="sm:col-span-2"><dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Địa chỉ</dt><dd className="mt-1 font-medium text-slate-800">{selectedProfile.address}</dd></div>}</dl></div>
                </section>
              </div>

              <aside className="h-fit rounded-lg border border-slate-200 bg-white p-5 sm:p-6"><h2 className="border-b border-slate-200 pb-4 font-semibold text-slate-950">Chi phí Dự kiến</h2><dl className="mt-5 space-y-4 text-sm"><div className="flex justify-between gap-4"><dt className="text-slate-500">Phí khám chuyên khoa</dt><dd className="font-medium">{money(doctor.consultationFee)}</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-500">Phí dịch vụ</dt><dd className="font-medium">{money(0)}</dd></div><div className="flex items-end justify-between gap-4 border-t border-slate-200 pt-5"><dt className="font-semibold text-slate-950">Tổng cộng</dt><dd className="text-xl font-bold text-green-700">{money(doctor.consultationFee)}</dd></div></dl><p className="mt-2 text-right text-[10px] text-slate-400">Đã bao gồm VAT nếu có</p><p className="mt-6 border-t border-slate-100 pt-4 text-center text-xs text-slate-400">Thanh toán an toàn và bảo mật</p></aside>
            </div>}

            {step === 3 && <div className="mx-auto max-w-4xl">
              <div className="mb-7 flex flex-col gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="inline-flex w-full rounded-xl bg-slate-100 p-1 sm:w-auto">
                  {([ ["self", "Hồ sơ của tôi"], ["relative", "Người thân"] ] as const).map(([id, title]) => <button key={id} type="button" onClick={() => { setProfileGroup(id); setSelectedProfileId(""); setShowNewProfile(false); setError("") }} className={`flex-1 rounded-lg px-5 py-2.5 text-sm font-bold transition sm:flex-none ${profileGroup === id ? "bg-white text-emerald-700 shadow-sm ring-1 ring-slate-200" : "text-slate-500 hover:text-slate-800"}`}>{title}</button>)}
                </div>
                {!showNewProfile && <button type="button" onClick={() => { setShowNewProfile(true); setSelectedProfileId(""); setNewProfile((value) => ({ ...value, relationshipToAccount: profileGroup === "self" ? "SELF" : "OTHER" })) }} className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 hover:shadow-md"><span className="text-xl font-light leading-none">+</span>Tạo hồ sơ mới</button>}
              </div>
              {pending && !profiles.length && !showNewProfile ? <div className="grid gap-4 sm:grid-cols-2">{[1, 2].map((item) => <div key={item} className="h-32 animate-pulse rounded-2xl bg-slate-100" />)}</div> : !showNewProfile ? <div>
                <div className="mb-4 flex items-end justify-between gap-4"><div><h2 className="font-bold text-slate-900">{profileGroup === "self" ? "Hồ sơ cá nhân" : "Hồ sơ người thân"}</h2><p className="mt-1 text-sm text-slate-500">Chọn người bệnh sẽ đến khám</p></div><span className="text-xs font-semibold text-slate-400">{visibleProfiles.length} hồ sơ</span></div>
                <div className="grid gap-4 sm:grid-cols-2">
                {visibleProfiles.map((profile) => {
                  const selected = selectedProfileId === profile.id
                  const initials = profile.fullName.trim().split(/\s+/).slice(-2).map((part) => part[0]).join("").toUpperCase()
                  return <button key={profile.id} type="button" onClick={() => setSelectedProfileId(profile.id)} className={`group relative flex min-h-32 items-center gap-4 rounded-2xl border p-5 text-left transition-all ${selected ? "border-emerald-500 bg-emerald-50/70 shadow-[0_8px_24px_-16px_rgba(5,150,105,.8)] ring-2 ring-emerald-100" : "border-slate-200 bg-white hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"}`}>
                    <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-sm font-black ${selected ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-600 group-hover:bg-emerald-100 group-hover:text-emerald-700"}`}>{initials || "BN"}</span>
                    <span className="min-w-0"><span className="block truncate font-bold text-slate-900">{profile.fullName}</span><span className="mt-1.5 block text-sm text-slate-500">Sinh ngày {new Date(profile.dateOfBirth).toLocaleDateString("vi-VN")}</span><span className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${selected ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{isSelfProfile(profile) ? "Hồ sơ chính" : "Người thân"}</span></span>
                    <span className={`absolute right-4 top-4 grid h-6 w-6 place-items-center rounded-full border text-xs transition ${selected ? "border-emerald-600 bg-emerald-600 text-white" : "border-slate-300 bg-white text-transparent"}`}>✓</span>
                  </button>
                })}
                {!visibleProfiles.length && <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-10 text-center"><span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-white text-slate-400 shadow-sm"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-6 w-6" stroke="currentColor" strokeWidth="1.8"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.5 20.1a7.5 7.5 0 0 1 15 0 17.9 17.9 0 0 1-15 0Z" /></svg></span><p className="mt-4 font-bold text-slate-700">Chưa có hồ sơ {profileGroup === "self" ? "cá nhân" : "người thân"}</p><p className="mt-1 text-sm text-slate-500">Tạo hồ sơ mới để tiếp tục đặt lịch khám.</p></div>}
                </div>
              </div> : <div className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:grid-cols-2">
                <div className="flex items-center justify-between sm:col-span-2"><div><p className="font-bold">Tạo {profileGroup === "self" ? "hồ sơ của tôi" : "hồ sơ người thân"}</p><p className="mt-1 text-xs text-slate-500">Quét mã hoặc nhập thông tin thủ công.</p></div><button type="button" onClick={() => setShowNewProfile(false)} className="rounded-lg px-3 py-2 text-sm font-bold text-slate-500 hover:bg-slate-200">Hủy</button></div>
                <DocumentCodeScanner onScanned={(data) => setNewProfile((value) => ({ ...value, fullName: data.fullName || value.fullName, dateOfBirth: data.dateOfBirth || value.dateOfBirth, gender: data.gender || value.gender, nationalId: data.nationalId || value.nationalId, healthInsuranceNumber: data.healthInsuranceNumber || value.healthInsuranceNumber, address: data.address || value.address }))} />
                <label className="space-y-2 text-sm font-bold">Họ và tên<input value={newProfile.fullName} onChange={(e) => setNewProfile((value) => ({ ...value, fullName: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-normal" /></label>
                <label className="space-y-2 text-sm font-bold">Ngày sinh<input type="date" max={new Date().toISOString().slice(0, 10)} value={newProfile.dateOfBirth} onChange={(e) => setNewProfile((value) => ({ ...value, dateOfBirth: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-normal" /></label>
                <label className="space-y-2 text-sm font-bold">Giới tính<select value={newProfile.gender} onChange={(e) => setNewProfile((value) => ({ ...value, gender: e.target.value as typeof value.gender }))} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-normal"><option value="">Không cung cấp</option><option value="MALE">Nam</option><option value="FEMALE">Nữ</option><option value="OTHER">Khác</option></select></label>
                {profileGroup === "relative" && <label className="space-y-2 text-sm font-bold">Mối quan hệ<select value={newProfile.relationshipToAccount} onChange={(e) => setNewProfile((value) => ({ ...value, relationshipToAccount: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-normal"><option value="CHILD">Con</option><option value="PARENT">Cha / mẹ</option><option value="SPOUSE">Vợ / chồng</option><option value="OTHER">Người thân khác</option></select></label>}
                <label className="space-y-2 text-sm font-bold">Số CCCD<input inputMode="numeric" maxLength={12} value={newProfile.nationalId} onChange={(e) => setNewProfile((value) => ({ ...value, nationalId: e.target.value.replace(/\D/g, "").slice(0, 12) }))} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-normal" /></label>
                <label className="space-y-2 text-sm font-bold">Mã BHYT / BHXH<input value={newProfile.healthInsuranceNumber} onChange={(e) => setNewProfile((value) => ({ ...value, healthInsuranceNumber: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 15) }))} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-normal" /></label>
                <label className="space-y-2 text-sm font-bold sm:col-span-2">Địa chỉ<input value={newProfile.address} onChange={(e) => setNewProfile((value) => ({ ...value, address: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-normal" /></label>
                <button type="button" disabled={pending} onClick={createProfile} className="rounded-xl bg-emerald-600 px-5 py-3 font-bold text-white disabled:opacity-60 sm:col-span-2 sm:justify-self-start">{pending ? "Đang tạo..." : "Lưu và chọn hồ sơ"}</button>
              </div>}
            </div>}

            {step === 5 && isHealthPackage && healthPackage && <div className="mx-auto grid max-w-4xl gap-5 lg:grid-cols-[1fr_320px]"><section className="flex min-h-[430px] flex-col rounded-md border border-slate-200 bg-white p-7 sm:p-10"><div className="flex-1"><h2 className="text-lg font-semibold text-slate-950">Chọn phương thức thanh toán</h2><p className="mt-1 text-sm text-slate-500">Bạn sẽ được chuyển đến cổng MoMo để hoàn tất giao dịch.</p><div className="mt-6 grid gap-3 sm:grid-cols-2">{([["WALLET","Ví MoMo","Quét QR bằng ứng dụng MoMo","MoMo"],["ATM","Thẻ ATM nội địa","Thanh toán qua ngân hàng/Napas","ATM"],["CREDIT_CARD","Visa/Mastercard/JCB","Thanh toán bằng thẻ quốc tế","CARD"]] as const).map(([value,label,description,badge]) => <button key={value} type="button" onClick={() => setPaymentMethod(value)} className={`flex min-h-24 items-center gap-3 rounded-md border p-4 text-left transition ${paymentMethod === value ? "border-pink-500 bg-pink-50/50 ring-1 ring-pink-500" : "border-slate-200 bg-white hover:border-slate-400"}`}><span className={`grid h-10 min-w-10 place-items-center rounded text-[10px] font-bold ${value === "WALLET" ? "bg-[#a50064] text-white" : value === "ATM" ? "bg-blue-50 text-blue-700" : "bg-slate-100 text-slate-700"}`}>{badge}</span><span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-slate-950">{label}</span><span className="mt-1 block text-xs leading-4 text-slate-500">{description}</span></span><span className={`h-5 w-5 rounded-full border-2 ${paymentMethod === value ? "border-pink-600 bg-pink-600 shadow-[inset_0_0_0_4px_white]" : "border-slate-400"}`} /></button>)}</div><div className="mt-7 w-full border border-slate-200 bg-slate-50 px-5 py-4 text-center"><p className="text-[10px] font-semibold uppercase tracking-[.14em] text-slate-400">Số tiền thanh toán</p><p className="mt-2 text-2xl font-semibold text-green-700">{money(Number(healthPackage.price))}</p></div></div><p className="mt-7 border-t border-slate-100 pt-4 text-center text-xs text-slate-400">Lịch khám được giữ tối đa 10 phút sau khi tạo yêu cầu thanh toán.</p></section><aside className="space-y-4"><section className="rounded-md border border-slate-200 bg-white p-5"><h2 className="border-b border-slate-200 pb-4 font-semibold text-slate-950">Chi tiết lịch hẹn</h2><dl className="mt-4 space-y-4 text-sm"><div className="flex justify-between gap-4"><dt className="text-slate-500">Gói khám</dt><dd className="max-w-[170px] text-right font-medium">{healthPackage.name}</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-500">Thời gian</dt><dd className="text-right font-medium">{healthPackageSchedule && healthPackageSlot ? `${formatTime(healthPackageSlot.startTime)} – ${formatTime(healthPackageSlot!.endTime)}` : "—"}<span className="block text-xs font-normal text-slate-400">{healthPackageSchedule ? formatDate(healthPackageSchedule.examDate) : "—"}</span></dd></div><div className="flex justify-between gap-4"><dt className="text-slate-500">Người bệnh</dt><dd className="max-w-[170px] text-right font-medium">{selectedProfile?.fullName || "—"}</dd></div><div className="flex items-end justify-between border-t border-slate-200 pt-4"><dt className="font-semibold">Tổng cộng</dt><dd className="text-lg font-bold text-green-700">{money(Number(healthPackage.price))}</dd></div></dl></section><section className="rounded-md border border-[#dce7cf] bg-[#f1f6eb] p-5"><h2 className="text-xs font-semibold uppercase tracking-wider text-green-800">Hướng dẫn thanh toán</h2><ol className="mt-3 list-inside list-decimal space-y-2 text-xs leading-5 text-slate-600"><li>Nhấn “Tiến hành thanh toán”.</li><li>Thanh toán trên cổng MoMo.</li><li>Chờ hệ thống xác nhận giao dịch.</li></ol></section></aside></div>}

            {step === 5 && !isHealthPackage && doctor && <div className="mx-auto grid max-w-4xl gap-5 lg:grid-cols-[1fr_320px]">
              <section className="flex min-h-[430px] flex-col rounded-md border border-slate-200 bg-white p-7 sm:p-10">
                <div className="flex-1"><h2 className="text-lg font-semibold text-slate-950">Chọn phương thức thanh toán</h2><p className="mt-1 text-sm text-slate-500">Bạn sẽ được chuyển đến cổng MoMo để hoàn tất giao dịch.</p><div className="mt-6 grid gap-3 sm:grid-cols-2">{([
                  ["WALLET", "Ví MoMo", "Quét QR bằng ứng dụng MoMo", "MoMo"],
                  ["ATM", "Thẻ ATM nội địa", "Thanh toán qua ngân hàng/Napas", "ATM"],
                  ["CREDIT_CARD", "Visa/Mastercard/JCB", "Thanh toán bằng thẻ quốc tế", "CARD"],
                ] as const).map(([value, label, description, badge]) => <button key={value} type="button" onClick={() => setPaymentMethod(value)} className={`flex min-h-24 items-center gap-3 rounded-md border p-4 text-left transition ${paymentMethod === value ? "border-pink-500 bg-pink-50/50 ring-1 ring-pink-500" : "border-slate-200 bg-white hover:border-slate-400"}`}><span className={`grid h-10 min-w-10 place-items-center rounded text-[10px] font-bold ${value === "WALLET" ? "bg-[#a50064] text-white" : value === "ATM" ? "bg-blue-50 text-blue-700" : "bg-slate-100 text-slate-700"}`}>{badge}</span><span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-slate-950">{label}</span><span className="mt-1 block text-xs leading-4 text-slate-500">{description}</span></span><span className={`h-5 w-5 rounded-full border-2 ${paymentMethod === value ? "border-pink-600 bg-pink-600 shadow-[inset_0_0_0_4px_white]" : "border-slate-400"}`} /></button>)}</div><div className="mt-7 w-full border border-slate-200 bg-slate-50 px-5 py-4 text-center"><p className="text-[10px] font-semibold uppercase tracking-[.14em] text-slate-400">Số tiền thanh toán</p><p className="mt-2 text-2xl font-semibold text-green-700">{money(doctor.consultationFee)}</p></div></div>
                <p className="mt-7 border-t border-slate-100 pt-4 text-center text-xs text-slate-400">Lịch khám được giữ tối đa 10 phút sau khi tạo yêu cầu thanh toán.</p>
              </section>
              <aside className="space-y-4">
                <section className="rounded-md border border-slate-200 bg-white p-5"><h2 className="border-b border-slate-200 pb-4 font-semibold text-slate-950">Chi tiết lịch hẹn</h2><dl className="mt-4 space-y-4 text-sm"><div className="flex justify-between gap-4"><dt className="text-slate-500">{choosesDoctor ? "Bác sĩ" : "Dịch vụ"}</dt><dd className="max-w-[170px] text-right font-medium">{choosesDoctor ? `BS. ${doctor.displayName}` : specialtyService?.name}</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-500">Thời gian</dt><dd className="text-right font-medium">{time}<span className="block text-xs font-normal text-slate-400">{formatDate(date)}</span></dd></div><div className="flex justify-between gap-4"><dt className="text-slate-500">Người bệnh</dt><dd className="max-w-[170px] text-right font-medium">{selectedProfile?.fullName || "—"}</dd></div><div className="flex items-end justify-between border-t border-slate-200 pt-4"><dt className="font-semibold">Tổng cộng</dt><dd className="text-lg font-bold text-green-700">{money(doctor.consultationFee)}</dd></div></dl></section>
                <section className="rounded-md border border-[#dce7cf] bg-[#f1f6eb] p-5"><h2 className="text-xs font-semibold uppercase tracking-wider text-green-800">Hướng dẫn thanh toán</h2><ol className="mt-3 list-inside list-decimal space-y-2 text-xs leading-5 text-slate-600"><li>Nhấn “Tiến hành thanh toán”.</li><li>Thanh toán trên cổng MoMo.</li><li>Chờ hệ thống xác nhận giao dịch.</li></ol></section>
              </aside>
            </div>}

            {step === 6 && <section className="py-10 text-center"><div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-pink-100 text-2xl font-black text-[#a50064]">MoMo</div><h1 className="mt-6 text-3xl font-bold">Đang chuyển đến MoMo</h1><p className="mt-2 text-slate-500">Lịch được giữ tối đa 10 phút và chỉ xác nhận sau khi backend nhận kết quả từ MoMo.</p><div className="mx-auto mt-7 max-w-lg rounded-2xl border border-amber-200 bg-amber-50 p-6"><p className="text-xs font-bold uppercase tracking-widest text-amber-700">Mã lịch tạm</p><p className="mt-2 break-all font-mono text-sm font-black">{ticket}</p></div><div className="mt-8 flex justify-center gap-3"><Link href="/" className="rounded-xl bg-slate-100 px-6 py-3 font-semibold">Trang chủ</Link>{paymentId && <button type="button" disabled={pending} onClick={retryMomoPayment} className="rounded-xl bg-[#a50064] px-6 py-3 font-bold text-white disabled:opacity-60">{pending ? "Đang kết nối..." : "Thử lại thanh toán MoMo"}</button>}</div></section>}
          </div>

          {step < 6 && <footer className={`mt-5 flex items-center justify-between px-1 py-4 ${step <= 2 ? "" : "border-t border-slate-200 bg-white sm:px-9"}`}><button disabled={step === 1 || pending} onClick={() => { setError(""); if (isHealthPackage && step === 2) window.history.back(); else setStep((value) => value - 1) }} className="rounded-md px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:invisible">← Quay lại</button><div className="flex items-center gap-3">{step === 1 && !isAuthenticated && <Link href="/login?redirect=/dat-lich" className="text-sm font-semibold text-green-700">Đăng nhập để tiếp tục</Link>}<button disabled={pending || (step === 3 && !selectedProfileId)} onClick={step === 5 ? submit : next} className="rounded-sm bg-green-600 px-7 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:opacity-60">{pending ? "Đang xử lý..." : step === 1 ? "Tiếp tục →" : step === 4 ? "Xác nhận & Thanh toán →" : step === 5 ? "Tiến hành thanh toán →" : "Tiếp tục →"}</button></div></footer>}
        </div>
      </div>
    </main>
  )
}

