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
  simulateMomoPaymentAction,
  getAvailabilityAction,
  getDoctorsAction,
  getSpecialtyServicesAction,
  getPatientProfilesAction,
  getScheduleDatesAction,
  getSpecialtyScheduleDatesAction,
  getSpecialtyAvailabilityAction,
} from "./actions/booking.actions"
import type { Doctor, MomoPaymentMethod, PatientProfile, SpecialtyService, TimeSlot } from "./services/bookingService"
import FamilyBookingView from "./components/FamilyBookingView"
import DocumentCodeScanner from "./components/DocumentCodeScanner"
import { getProvinces, getWards, parseAndMatchVietnamAddress } from "./utils/vietnamAddressParser"
import type { ScannedDocument } from "./utils/documentQrParser"
import {
  Stethoscope,
  Eye,
  Heart,
  Activity,
  Zap,
  Sparkles,
  Baby,
  Wind,
  MapPin,
  Phone,
  Check,
  Building2,
  Building,
  Shield,
  FileText,
  Clock,
  Plus,
  Pill,
  Brain,
  User,
  ChevronDown,
  BriefcaseMedical,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Info,
  Users,
} from "lucide-react"

type BookingFlow = "specialty" | "facility" | "health-package" | "online-consultation" | "doctor" | "after-hours" | "family"

const BOOKING_FLOWS: Array<{ id: BookingFlow; title: string; description: string; backendCode?: string }> = [
  { id: "specialty", title: "Khám theo chuyên khoa", description: "Chọn chuyên khoa, cơ sở và gói khám phù hợp.", backendCode: "SPECIALTY_EXAM" },
  { id: "family", title: "Đặt khám gia đình", description: "Đặt lịch cho nhiều người thân và thanh toán gộp 1 lần.", backendCode: "FAMILY_BOOKING" },
  { id: "health-package", title: "Gói khám sức khỏe", description: "Chọn gói khám sức khỏe và lịch tiếp nhận của cơ sở." },
  { id: "doctor", title: "Khám với bác sĩ", description: "Chủ động chọn bác sĩ, dịch vụ và thời gian khám.", backendCode: "SPECIALTY_EXAM" },
  { id: "facility", title: "Đặt khám tại cơ sở", description: "Chọn cơ sở y tế, sau đó chọn chuyên khoa và gói khám.", backendCode: "SPECIALTY_EXAM" },
  { id: "online-consultation", title: "Tư vấn online", description: "Chọn bác sĩ để tư vấn trực tuyến theo khung giờ phù hợp.", backendCode: "CONSULTATION" },
  { id: "after-hours", title: "Khám ngoài giờ", description: "Chọn chuyên khoa và khung giờ ngoài giờ hành chính.", backendCode: "AFTER_HOURS" },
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
const ageFromDob = (dob?: string | Date | null): number | null => {
  if (!dob) return null
  const d = dob instanceof Date ? dob : new Date(dob)
  if (Number.isNaN(d.getTime())) return null
  const now = new Date()
  let age = now.getFullYear() - d.getFullYear()
  const m = now.getMonth() - d.getMonth()
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) {
    age--
  }
  return age >= 0 ? age : null
}
const isAuthenticationError = (message: string) =>
  /token|jwt|phiên đăng nhập|unauthorized|auth_required/i.test(message)
const receptionPlaceholder = (branchId: string, specialtyID: string, specialtyName: string): Doctor => ({ id: "", branchId, displayName: "Tiếp nhận chuyên khoa", firstName: "", lastName: "", email: "", bio: "", specialtyID, specialtyName, experienceYears: null, consultationFee: 0, avatarUrl: "" })
const getDoctorName = (doc?: Doctor | null) => {
  if (!doc) return ""
  return doc.displayName.startsWith("BS") || doc.displayName.startsWith("Bác sĩ") ? doc.displayName : `BS. ${doc.displayName}`
}
const getDetailedDate = (value: string) => {
  const dateOnly = value.slice(0, 10)
  const parsed = new Date(`${dateOnly}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) return { weekday: "—", day: "—", month: "—" }
  const weekdays = ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"]
  const shortWeekdays = ["CN", "T. Hai", "T. Ba", "T. Tư", "T. Năm", "T. Sáu", "T. Bảy"]
  const day = parsed.getDate().toString().padStart(2, "0")
  const month = (parsed.getMonth() + 1).toString().padStart(2, "0")
  return {
    weekday: shortWeekdays[parsed.getDay()],
    fullWeekday: weekdays[parsed.getDay()],
    day,
    month
  }
}


const getSpecialtyConfig = (name: string) => {
  const lower = (name || "").toLowerCase()
  if (lower.includes("tim")) {
    return {
      icon: Heart,
      color: "text-rose-600 bg-rose-50 border-rose-100",
      activeBg: "bg-rose-600 text-white",
      desc: "Khám & điều trị các bệnh lý tim mạch, huyết áp",
    }
  }
  if (lower.includes("da liễu")) {
    return {
      icon: Sparkles,
      color: "text-purple-600 bg-purple-50 border-purple-100",
      activeBg: "bg-purple-600 text-white",
      desc: "Điều trị mụn, sẹo, bệnh ngoài da & thẩm mỹ da liễu",
    }
  }
  if (lower.includes("hô hấp")) {
    return {
      icon: Wind,
      color: "text-sky-600 bg-sky-50 border-sky-100",
      activeBg: "bg-sky-600 text-white",
      desc: "Khám bệnh phổi, phế quản, hen suyễn & hô hấp",
    }
  }
  if (lower.includes("mắt")) {
    return {
      icon: Eye,
      color: "text-teal-600 bg-teal-50 border-teal-100",
      activeBg: "bg-teal-600 text-white",
      desc: "Đo khúc xạ, khám điều trị tật mắt & bệnh lý về mắt",
    }
  }
  if (lower.includes("chấn thương") || lower.includes("chỉnh hình")) {
    return {
      icon: Activity,
      color: "text-amber-600 bg-amber-50 border-amber-100",
      activeBg: "bg-amber-600 text-white",
      desc: "Điều trị chấn thương xương khớp, cơ gân, cột sống",
    }
  }
  if (lower.includes("nhi")) {
    return {
      icon: Baby,
      color: "text-pink-600 bg-pink-50 border-pink-100",
      activeBg: "bg-pink-600 text-white",
      desc: "Chăm sóc sức khỏe, tiêm ngừa & điều trị cho trẻ nhỏ",
    }
  }
  if (lower.includes("nội tiết") || lower.includes("đái tháo")) {
    return {
      icon: Pill,
      color: "text-orange-600 bg-orange-50 border-orange-100",
      activeBg: "bg-orange-600 text-white",
      desc: "Khám bệnh đái tháo đường, tuyến giáp & tuyến nội tiết",
    }
  }
  if (lower.includes("răng") || lower.includes("hàm") || lower.includes("mặt")) {
    return {
      icon: Sparkles,
      color: "text-yellow-600 bg-yellow-50 border-yellow-100",
      activeBg: "bg-yellow-600 text-white",
      desc: "Nha khoa thẩm mỹ, nhổ răng, lấy cao răng & chăm sóc",
    }
  }
  if (lower.includes("sản") || lower.includes("phụ")) {
    return {
      icon: Heart,
      color: "text-rose-600 bg-rose-50 border-rose-100",
      activeBg: "bg-rose-600 text-white",
      desc: "Theo dõi thai sản, khám và tầm soát phụ khoa định kỳ",
    }
  }
  if (lower.includes("tai") || lower.includes("mũi") || lower.includes("họng")) {
    return {
      icon: Activity,
      color: "text-teal-600 bg-teal-50 border-teal-100",
      activeBg: "bg-teal-600 text-white",
      desc: "Điều trị viêm xoang, viêm họng, viêm amidan & tai",
    }
  }
  if (lower.includes("thần kinh")) {
    return {
      icon: Brain,
      color: "text-indigo-600 bg-indigo-50 border-indigo-100",
      activeBg: "bg-indigo-600 text-white",
      desc: "Khám rối loạn tiền đình, đau đầu, cột sống & tiền đình",
    }
  }
  if (lower.includes("tiêu hóa") || lower.includes("gan") || lower.includes("mật")) {
    return {
      icon: Stethoscope,
      color: "text-emerald-600 bg-emerald-50 border-emerald-100",
      activeBg: "bg-emerald-600 text-white",
      desc: "Khám dạ dày, tá tràng, đại tràng & các bệnh gan mật",
    }
  }
  return {
    icon: Stethoscope,
    color: "text-emerald-600 bg-emerald-50 border-emerald-100",
    activeBg: "bg-emerald-600 text-white",
    desc: "Tư vấn khám và điều trị cùng bác sĩ chuyên khoa",
  }
}

export default function BookingPage() {
  const searchParams = useSearchParams()
  const bookingFlow = searchParams.get("doctor") && !searchParams.get("type") ? "doctor" : parseBookingFlow(searchParams.get("type"))
  const flowConfig = BOOKING_FLOWS.find((item) => item.id === bookingFlow) ?? BOOKING_FLOWS[0]
  const choosesDoctor = bookingFlow === "online-consultation" || bookingFlow === "doctor"
  const showsDoctorPicker = choosesDoctor
  const usesDoctorSidebar = bookingFlow === "online-consultation"
  const steps = [bookingFlow === "health-package" ? "Gói khám" : bookingFlow === "facility" ? "Cơ sở & chuyên khoa" : showsDoctorPicker ? "Bác sĩ & dịch vụ" : "Chuyên khoa & cơ sở", "Thời gian", "Hồ sơ", "Xác thực", "Thanh toán"]
  const isHealthPackage = bookingFlow === "health-package"
  const hasDoctorStep = !choosesDoctor && !isHealthPackage
  const { data: healthPackages = [] } = useHealthPackagesQuery("")
  const { data: directory } = useHomepageQuery("")
  const { isAuthenticated, logout, user } = useAuth()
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
  const [bookerInfo, setBookerInfo] = useState({
    fullName: "",
    relationship: "PARENT",
    phoneNumber: "",
    email: "",
  })
  const [bookerErrors, setBookerErrors] = useState<{ fullName?: string; relationship?: string; phoneNumber?: string }>({})

  useEffect(() => {
    if (user) {
      setBookerInfo((prev) => ({
        ...prev,
        fullName: prev.fullName || user.fullName || "",
        phoneNumber: prev.phoneNumber || user.phoneNumber || user.phone || "",
        email: prev.email || user.email || "",
      }))
    }
  }, [user])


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
    address: "",
    ethnicity: "",
    nationality: "Việt Nam",
    occupation: "",
    guardianName: "",
    guardianPhone: "",
    guardianRelationship: "",
  })
  const provincesList = useMemo(() => getProvinces(), [])
  const [wardsList, setWardsList] = useState<Array<{ code: string; name: string }>>([])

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
    // 1. Kiểm tra xem số CCCD hoặc BHYT này đã có trong danh sách profiles của tài khoản chưa
    const existing = profiles.find((p) => {
      const matchNationalId = data.nationalId && p.nationalId && p.nationalId.trim() === data.nationalId.trim()
      const matchInsurance = data.healthInsuranceNumber && p.healthInsuranceNumber && p.healthInsuranceNumber.trim().toUpperCase() === data.healthInsuranceNumber.trim().toUpperCase()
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

    // 2. Nếu chưa có -> Tự động điền đầy đủ dữ liệu vào form tạo mới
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


  const isMinor = useMemo(() => {
    if (!newProfile.dateOfBirth) return false;
    const dob = new Date(newProfile.dateOfBirth);
    if (isNaN(dob.getTime())) return false;
    const ageDiffMs = Date.now() - dob.getTime();
    const ageDate = new Date(ageDiffMs);
    const age = Math.abs(ageDate.getUTCFullYear() - 1970);
    return age < 15;
  }, [newProfile.dateOfBirth]);

  const [error, setError] = useState("")
  const [loadingDoctors, setLoadingDoctors] = useState(true)
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [ticket, setTicket] = useState("")
  const [paymentId, setPaymentId] = useState("")
  const [paymentMethod, setPaymentMethod] = useState<MomoPaymentMethod>("WALLET")
  const [availableDoctors, setAvailableDoctors] = useState<Array<{ doctor: Doctor; slotId: string }>>([])
  const [loadingAvailableDoctors, setLoadingAvailableDoctors] = useState(false)
  const [selectedDoctorSlotId, setSelectedDoctorSlotId] = useState("")
  const [openTimeDropdown, setOpenTimeDropdown] = useState(false)
  const [openDoctorDropdown, setOpenDoctorDropdown] = useState(false)
  const [healthPackageCode, setHealthPackageCode] = useState("")
  const [healthPackage, setHealthPackage] = useState<HealthPackage | null>(null)
  const [healthPackageBranchId, setHealthPackageBranchId] = useState("")
  const [healthPackageScheduleId, setHealthPackageScheduleId] = useState("")

  const [monthIndex, setMonthIndex] = useState(0)
  const [hpMonthIndex, setHpMonthIndex] = useState(0)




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

  const specialtyList = (directory?.specialties ?? directory?.departments ?? [])
  const isFacilityFirst = bookingFlow === "facility"
  const selectedSpecialty = specialtyList.find((item) => String(item.id) === selectedSpecialtyId)
  const appointmentBranches = (directory?.branches ?? []).filter((branch) => selectedSpecialtyId
    ? selectedSpecialty?.branches?.some((entry: any) => entry.branchId === branch.id)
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
  const branchName = (branchId: string) => directory?.branches.find((item) => item.id === branchId)?.name || "Cơ sở VitaCare"

  const availableMonths = useMemo(() => {
    if (!dates.length) return [];
    const monthsMap = new Map<string, { year: number; month: number; label: string }>();
    dates.forEach((dStr) => {
      const dPart = dStr.slice(0, 10);
      const parsed = new Date(`${dPart}T00:00:00`);
      if (!isNaN(parsed.getTime())) {
        const y = parsed.getFullYear();
        const m = parsed.getMonth();
        const key = `${y}-${m}`;
        if (!monthsMap.has(key)) {
          monthsMap.set(key, {
            year: y,
            month: m,
            label: `Tháng ${m + 1}, ${y}`
          });
        }
      }
    });
    return Array.from(monthsMap.values()).sort((a, b) => {
      if (a.year !== b.year) return a.year - b.year;
      return a.month - b.month;
    });
  }, [dates]);

  const activeMonth = availableMonths[monthIndex];

  const calendarGrid = useMemo(() => {
    if (!activeMonth) return [];
    const { year, month } = activeMonth;
    const firstDay = new Date(year, month, 1);
    let startDayOfWeek = firstDay.getDay();
    startDayOfWeek = startDayOfWeek === 0 ? 6 : startDayOfWeek - 1;
    const numDays = new Date(year, month + 1, 0).getDate();
    const cells: Array<{ dateStr: string; dayNum: number; isCurrentMonth: boolean } | null> = [];
    for (let i = 0; i < startDayOfWeek; i++) {
      cells.push(null);
    }
    for (let day = 1; day <= numDays; day++) {
      const mStr = String(month + 1).padStart(2, "0");
      const dStr = String(day).padStart(2, "0");
      cells.push({
        dateStr: `${year}-${mStr}-${dStr}`,
        dayNum: day,
        isCurrentMonth: true
      });
    }
    return cells;
  }, [activeMonth]);

  const hpAvailableMonths = useMemo(() => {
    if (!healthPackageDates.length) return [];
    const monthsMap = new Map<string, { year: number; month: number; label: string }>();
    healthPackageDates.forEach((dStr) => {
      const dPart = dStr.slice(0, 10);
      const parsed = new Date(`${dPart}T00:00:00`);
      if (!isNaN(parsed.getTime())) {
        const y = parsed.getFullYear();
        const m = parsed.getMonth();
        const key = `${y}-${m}`;
        if (!monthsMap.has(key)) {
          monthsMap.set(key, {
            year: y,
            month: m,
            label: `Tháng ${m + 1}, ${y}`
          });
        }
      }
    });
    return Array.from(monthsMap.values()).sort((a, b) => {
      if (a.year !== b.year) return a.year - b.year;
      return a.month - b.month;
    });
  }, [healthPackageDates]);

  const hpActiveMonth = hpAvailableMonths[hpMonthIndex];

  const hpCalendarGrid = useMemo(() => {
    if (!hpActiveMonth) return [];
    const { year, month } = hpActiveMonth;
    const firstDay = new Date(year, month, 1);
    let startDayOfWeek = firstDay.getDay();
    startDayOfWeek = startDayOfWeek === 0 ? 6 : startDayOfWeek - 1;
    const numDays = new Date(year, month + 1, 0).getDate();
    const cells: Array<{ dateStr: string; dayNum: number; isCurrentMonth: boolean } | null> = [];
    for (let i = 0; i < startDayOfWeek; i++) {
      cells.push(null);
    }
    for (let day = 1; day <= numDays; day++) {
      const mStr = String(month + 1).padStart(2, "0");
      const dStr = String(day).padStart(2, "0");
      cells.push({
        dateStr: `${year}-${mStr}-${dStr}`,
        dayNum: day,
        isCurrentMonth: true
      });
    }
    return cells;
  }, [hpActiveMonth]);

  const todayStr = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }, []);

  useEffect(() => {
    setMonthIndex(0);
  }, [dates]);

  useEffect(() => {
    setHpMonthIndex(0);
  }, [healthPackageDates]);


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
    setSelectedDepartmentId(specialtyId)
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
    setSelectedDoctorSlotId("")
    setAvailableDoctors([])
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
    setSelectedDoctorSlotId("")
    setAvailableDoctors([])
    setOpenTimeDropdown(false)
    setOpenDoctorDropdown(false)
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
  const selectTimeSlot = (timeString: string) => {
    setTime(timeString)
    setSelectedDoctorSlotId("")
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
              const slot = res.data.slots.find((s) => formatTime(s.startTime) === formatTime(timeString))
              if (slot && slot.remainingCapacity > 0) {
                return { doctor: doc, slotId: slot.id }
              }
            }
            return null
          })
        )
        setAvailableDoctors(results.filter((r): r is NonNullable<typeof r> => r !== null))
        setLoadingAvailableDoctors(false)
      })
    }
  }
  const next = () => {
    setError("")
    if (step === 1) return goToSchedule()
    if (step === 2 && (isHealthPackage ? !healthPackageSlot : (!date || !time))) return setError("Vui lòng chọn ngày và giờ khám.")
    if (step === 2 && hasDoctorStep && !selectedDoctorSlotId) return setError("Vui lòng chọn bác sĩ khám.")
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
    if (step === 3) {
      if (!selectedProfileId) return setError("Vui lòng chọn hoặc tạo hồ sơ người bệnh.")
      const selProfile = profiles.find((p) => p.id === selectedProfileId)
      if (selProfile && !isSelfProfile(selProfile)) {
        const errs: { fullName?: string; relationship?: string; phoneNumber?: string } = {}
        if (!bookerInfo.fullName.trim()) errs.fullName = "Vui lòng nhập họ và tên!"
        if (!bookerInfo.relationship) errs.relationship = "Chọn mối quan hệ"
        if (!bookerInfo.phoneNumber.trim()) errs.phoneNumber = "Vui lòng nhập số điện thoại"
        if (Object.keys(errs).length > 0) {
          setBookerErrors(errs)
          return setError("Vui lòng nhập đầy đủ thông tin người đặt khám.")
        }
      }
    }
    setStep((value) => value + 1)
  }


  const createProfile = () => {
    if (!newProfile.fullName.trim() || !newProfile.dateOfBirth) return setError("Vui lòng nhập họ tên và ngày sinh người bệnh.")
    if (!newProfile.phoneNumber?.trim()) return setError("Vui lòng nhập số điện thoại liên hệ.")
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
          return createBookingAction({ bookingType: "SERVICE_PACKAGE", patientProfileId: selectedProfileId, servicePackageId: specialtyService.id, servicePackageScheduleSlotId: selectedSlot.id, ...(selectedDoctorSlotId ? { scheduleSlotId: selectedDoctorSlotId } : selectedSlot.doctorSlotId ? { scheduleSlotId: selectedSlot.doctorSlotId } : {}) })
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
            ? await createBookingAction({ bookingType: "SERVICE_PACKAGE", patientProfileId: selectedProfileId, servicePackageId: healthPackage.id, servicePackageScheduleSlotId: healthPackageSlot.id })
            : null
          : await (async () => {
            if (!doctor) return null
            const selectedSlot = slots.find((slot) => slot.startTime === time)
            if (!selectedSlot) return null
            if (bookingFlow === "doctor") return createBookingAction({ bookingType: "DOCTOR", patientProfileId: selectedProfileId, scheduleSlotId: selectedSlot.id })
            if (!specialtyService) return null
            return createBookingAction({ bookingType: "SERVICE_PACKAGE", patientProfileId: selectedProfileId, servicePackageId: specialtyService.id, servicePackageScheduleSlotId: selectedSlot.id, ...(selectedDoctorSlotId ? { scheduleSlotId: selectedDoctorSlotId } : selectedSlot.doctorSlotId ? { scheduleSlotId: selectedSlot.doctorSlotId } : {}) })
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
      window.location.assign(`/thanh-toan/momo-ket-qua?appointmentId=${simulateResult.data.appointmentId || currentAppointmentId}&resultCode=0&message=Thanh+toan+thanh+cong`)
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

  if (bookingFlow === "family") {
    return (
      <div className="min-h-screen bg-[#f6f8f7] px-4 pb-20 pt-8 text-slate-900 sm:px-6 lg:px-8">
        <FamilyBookingView />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f6f8f7] px-4 pb-20 pt-8 text-slate-900 sm:px-6 lg:px-8">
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

        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="min-h-[440px] p-5 sm:p-7 lg:p-9">
            {error && !isAuthenticationError(error) && <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</div>}

            {step === 1 && <div className="space-y-7">
              {bookingFlow === "health-package" ? <div className="grid gap-7 lg:grid-cols-[300px_1fr]">
                <aside className="h-fit rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft">
                  <div className="border-b border-slate-100 pb-4 mb-4">
                    <h2 className="font-bold text-slate-900 flex items-center gap-2">
                      <MapPin className="h-5 w-5 text-emerald-600 shrink-0" />
                      1. Chọn cơ sở y tế
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">Chỉ hiển thị cơ sở đang có gói khám nhận đặt lịch.</p>
                  </div>
                  <div className="space-y-3">
                    {facilityBranches.map((branch) => {
                      const isSelected = healthPackageBranchId === branch.id;
                      return (
                        <button
                          type="button"
                          key={branch.id}
                          onClick={() => {
                            setHealthPackageBranchId(branch.id);
                            setHealthPackage(null);
                            setHealthPackageCode("");
                            setDate("");
                            setTime("");
                            setHealthPackageScheduleId("");
                            setError("");
                          }}
                          className={`w-full relative flex items-start gap-3 p-4 text-left transition-all duration-300 rounded-xl border ${isSelected
                            ? "border-emerald-600 bg-emerald-50/30 ring-2 ring-emerald-600/30 shadow-sm shadow-emerald-50"
                            : "border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50/30"
                            }`}
                        >
                          <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-all duration-300 ${isSelected ? "bg-emerald-600 text-white" : "bg-slate-50 text-slate-500 border border-slate-100"
                            }`}>
                            <Building2 className="h-4.5 w-4.5 shrink-0" />
                          </div>
                          <div className="flex-1 min-w-0 pr-5">
                            <span className={`block text-xs font-bold transition-colors ${isSelected ? "text-emerald-950" : "text-slate-900"
                              }`}>
                              {branch.name}
                            </span>
                            <span className={`mt-1 block text-[10px] leading-relaxed transition-colors line-clamp-2 ${isSelected ? "text-emerald-800/80" : "text-slate-500"
                              }`}>
                              {branch.address || "Địa chỉ đang cập nhật"}
                            </span>
                          </div>
                          {isSelected && (
                            <span className="absolute right-3 top-3 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-600 text-white shadow-sm">
                              <Check className="h-2.5 w-2.5" strokeWidth={3} />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {!facilityBranches.length && (
                    <div className="border border-dashed border-slate-200 rounded-xl p-6 text-center text-xs text-slate-500 bg-slate-50/50">
                      Chưa có cơ sở được cấu hình gói khám.
                    </div>
                  )}
                </aside>
                <section className="border border-slate-200 bg-white p-5">
                  <div className="mb-5"><h2 className="font-semibold text-slate-950">2. Chọn gói khám</h2><p className="mt-1 text-xs text-slate-500">{healthPackageBranchId ? `Các gói đang áp dụng tại ${branchName(healthPackageBranchId)}.` : "Vui lòng chọn cơ sở trước để xem các gói phù hợp."}</p></div>
                  {healthPackageBranchId ? facilityPackages.length ? <div className="grid gap-3 md:grid-cols-2">{facilityPackages.map((item) => <button type="button" key={item.id} onClick={() => { setHealthPackage(item); setHealthPackageCode(item.code); setDate(""); setTime(""); setHealthPackageScheduleId(""); setError("") }} className={`min-h-36 border p-5 text-left transition-all duration-200 rounded-xl ${healthPackage?.id === item.id ? "border-slate-900 bg-slate-50/50 ring-1 ring-slate-900 shadow-sm text-slate-950 font-semibold" : "border-slate-200 bg-white hover:border-slate-350 hover:bg-slate-50/30"}`}><span className="block font-semibold text-slate-950">{item.name}</span><span className="mt-2 line-clamp-2 block text-xs leading-5 text-slate-500">{item.description || item.items.slice(0, 3).map((entry) => entry.medicalService.name).join(" · ")}</span><span className="mt-4 block font-bold text-green-700">{money(Number(item.price))}</span></button>)}</div> : <p className="border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">Cơ sở này chưa có gói khám đang hoạt động.</p> : <div className="border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-sm text-slate-500">Danh sách gói khám sẽ hiển thị sau khi bạn chọn cơ sở.</div>}
                </section>
              </div> : <div className={`grid gap-7 ${usesDoctorSidebar ? "lg:grid-cols-[280px_1fr]" : "grid-cols-1"}`}>
                <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
                  <div className="border-b border-slate-100 pb-4 mb-6">
                    <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <Building2 className="h-5 w-5 text-emerald-600 shrink-0" />
                      Chọn thông tin đặt lịch
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">Vui lòng điền đầy đủ các thông tin chuyên khoa và cơ sở thăm khám dưới đây.</p>
                  </div>

                  {isFacilityFirst && (
                    <div className="mb-8">
                      <div className="flex items-center gap-2 mb-4">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700">1</span>
                        <span className="text-sm font-bold uppercase tracking-wider text-slate-700">Cơ sở y tế thăm khám</span>
                      </div>
                      <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
                        {appointmentBranches.map((branch) => {
                          const isSelected = selectedBranchId === branch.id;
                          return (
                            <button
                              type="button"
                              key={branch.id}
                              onClick={() => chooseBranch(branch.id)}
                              className={`group relative flex items-start gap-4 p-5 rounded-2xl border text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-md ${isSelected
                                ? "border-emerald-600 bg-emerald-50/30 ring-2 ring-emerald-600/30 shadow-md shadow-emerald-50"
                                : "border-slate-200/80 bg-white hover:border-slate-350 hover:bg-slate-50/30"
                                }`}
                            >
                              <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-all duration-300 ${isSelected ? "bg-emerald-600 text-white" : "bg-slate-50 text-slate-500 border border-slate-100 group-hover:bg-emerald-50 group-hover:text-emerald-600"
                                }`}>
                                <MapPin className="h-5.5 w-5.5 shrink-0" />
                              </div>
                              <div className="flex-1 min-w-0 pr-6">
                                <span className={`block text-sm font-bold transition-colors ${isSelected ? "text-emerald-950" : "text-slate-900"
                                  }`}>
                                  {branch.name}
                                </span>
                                {branch.address && (
                                  <span className={`mt-1.5 block text-xs transition-colors line-clamp-2 ${isSelected ? "text-emerald-800/80" : "text-slate-500"
                                    }`}>
                                    {branch.address}
                                  </span>
                                )}
                                {branch.phoneNumber && (
                                  <span className={`mt-2 flex items-center gap-1.5 text-[11px] transition-colors ${isSelected ? "text-emerald-800/60" : "text-slate-400"
                                    }`}>
                                    <Phone className="h-3 w-3 shrink-0" />
                                    {branch.phoneNumber}
                                  </span>
                                )}
                              </div>
                              {isSelected && (
                                <span className="absolute right-4 top-4 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-white shadow-sm">
                                  <Check className="h-3 w-3" strokeWidth={3} />
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {(!isFacilityFirst || selectedBranchId) && (
                    <div className={isFacilityFirst ? "mt-8 pt-6 border-t border-slate-100" : ""}>
                      <div className="flex items-center gap-2 mb-4">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700">
                          {isFacilityFirst ? 2 : 1}
                        </span>
                        <span className="text-sm font-bold uppercase tracking-wider text-slate-700">Chuyên khoa khám bệnh</span>
                      </div>
                      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                        {specialtyList.map((item) => {
                          const id = String(item.id);
                          const isSelected = selectedSpecialtyId === id;
                          const config = getSpecialtyConfig(item.name);
                          return (
                            <button
                              type="button"
                              key={item.id}
                              onClick={() => chooseSpecialty(id, item.name)}
                              className={`group relative flex flex-col items-start p-5 rounded-2xl border text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-md ${isSelected
                                ? "border-emerald-600 bg-emerald-50/30 ring-2 ring-emerald-600/30 shadow-md shadow-emerald-50"
                                : "border-slate-200/80 bg-white hover:border-slate-350 hover:bg-slate-50/30"
                                }`}
                            >
                              <div className="pr-6">
                                <span className={`block text-sm font-bold transition-colors ${isSelected ? "text-emerald-955" : "text-slate-900"
                                  }`}>
                                  {item.name}
                                </span>
                                <span className={`mt-1.5 block text-[11px] leading-relaxed transition-colors line-clamp-2 ${isSelected ? "text-emerald-800/80" : "text-slate-500"
                                  }`}>
                                  {config.desc}
                                </span>
                              </div>
                              {isSelected && (
                                <span className="absolute right-4 top-4 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-white shadow-sm">
                                  <Check className="h-3 w-3" strokeWidth={3} />
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {isFacilityFirst && !selectedBranchId && (
                    <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col items-center justify-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                      <MapPin className="h-8 w-8 text-slate-400 animate-pulse mb-2" />
                      <p className="text-sm font-medium text-slate-500">Vui lòng chọn cơ sở y tế ở bước 1 để hiển thị danh sách chuyên khoa.</p>
                    </div>
                  )}

                  {!isFacilityFirst && !showsDoctorPicker && selectedSpecialtyId && (
                    <div className="mt-8 pt-6 border-t border-slate-100">
                      <div className="flex items-center gap-2 mb-4">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700">2</span>
                        <span className="text-sm font-bold uppercase tracking-wider text-slate-700">Cơ sở y tế thăm khám</span>
                      </div>
                      <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
                        {appointmentBranches.map((branch) => {
                          const isSelected = selectedBranchId === branch.id;
                          return (
                            <button
                              type="button"
                              key={branch.id}
                              onClick={() => chooseBranch(branch.id)}
                              className={`group relative flex items-start gap-4 p-5 rounded-2xl border text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-md ${isSelected
                                ? "border-emerald-600 bg-emerald-50/30 ring-2 ring-emerald-600/30 shadow-md shadow-emerald-50"
                                : "border-slate-200/80 bg-white hover:border-slate-350 hover:bg-slate-50/30"
                                }`}
                            >
                              <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-all duration-300 ${isSelected ? "bg-emerald-600 text-white" : "bg-slate-50 text-slate-500 border border-slate-100 group-hover:bg-emerald-50 group-hover:text-emerald-600"
                                }`}>
                                <MapPin className="h-5.5 w-5.5 shrink-0" />
                              </div>
                              <div className="flex-1 min-w-0 pr-6">
                                <span className={`block text-sm font-bold transition-colors ${isSelected ? "text-emerald-950" : "text-slate-900"
                                  }`}>
                                  {branch.name}
                                </span>
                                {branch.address && (
                                  <span className={`mt-1.5 block text-xs transition-colors line-clamp-2 ${isSelected ? "text-emerald-800/80" : "text-slate-500"
                                    }`}>
                                    {branch.address}
                                  </span>
                                )}
                                {branch.phoneNumber && (
                                  <span className={`mt-2 flex items-center gap-1.5 text-[11px] transition-colors ${isSelected ? "text-emerald-800/60" : "text-slate-400"
                                    }`}>
                                    <Phone className="h-3 w-3 shrink-0" />
                                    {branch.phoneNumber}
                                  </span>
                                )}
                              </div>
                              {isSelected && (
                                <span className="absolute right-4 top-4 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-white shadow-sm">
                                  <Check className="h-3 w-3" strokeWidth={3} />
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </aside>
                <section>
                  <div className="mb-4 flex items-center justify-between"><div><p className="text-sm font-semibold text-slate-950">{showsDoctorPicker ? `${filteredDoctors.length} bác sĩ phù hợp` : "Chọn gói khám theo chuyên khoa"}</p><p className="mt-1 text-xs text-slate-500">{bookingFlow === "doctor" ? "Chọn bác sĩ để đặt lịch trực tiếp, không cần chọn gói dịch vụ." : showsDoctorPicker ? "Chọn bác sĩ tư vấn phù hợp trước khi chọn gói dịch vụ." : "Phòng tiếp nhận được xác nhận khi người bệnh check-in tại cơ sở."}</p></div>{showsDoctorPicker && <span className="rounded-md border border-slate-200 px-3 py-2 text-xs text-slate-500">Sắp xếp: Đề xuất</span>}</div>
                  {showsDoctorPicker && (loadingDoctors || pending && !doctors.length ? <div className="grid gap-4 md:grid-cols-2">{[1, 2].map((i) => <div key={i} className="h-36 animate-pulse rounded-2xl bg-slate-100" />)}</div> :
                    filteredDoctors.length ? (
                      <div className="grid gap-4 md:grid-cols-2">
                        {filteredDoctors.map((item) => {
                          const isSelected = doctor?.id === item.id;
                          const initials = item.displayName.trim().split(" ").slice(-1)[0]?.[0] ?? "BS";
                          return (
                            <button
                              key={`${item.id}-${item.branchId}`}
                              type="button"
                              onClick={() => chooseDoctor(item)}
                              className={`relative flex flex-col gap-4 rounded-xl border p-5 text-left transition-all duration-200 ${isSelected
                                ? "border-emerald-500 bg-emerald-50/40 ring-1 ring-emerald-500/10 shadow-sm"
                                : "border-slate-200 bg-white hover:border-emerald-300 hover:shadow-sm"
                                }`}
                            >
                              {/* Selection Indicator */}
                              <span className={`absolute right-4 top-4 flex h-5 w-5 items-center justify-center rounded-full border-2 transition-all ${isSelected ? "border-emerald-500 bg-emerald-500 text-white" : "border-slate-300 bg-white"
                                }`}>
                                {isSelected && <Check className="h-3 w-3" strokeWidth={3} />}
                              </span>

                              {/* Main Info Row */}
                              <div className="flex gap-4">
                                {/* Avatar */}
                                <div className={`grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-full font-bold shadow-sm ${isSelected ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-650"
                                  }`}>
                                  {item.avatarUrl ? (
                                    <img src={item.avatarUrl} alt="" className="h-full w-full object-cover" />
                                  ) : (
                                    initials
                                  )}
                                </div>

                                {/* Names & Specialty */}
                                <div className="min-w-0 flex-1 pr-6">
                                  <h3 className="truncate text-sm font-bold text-slate-900">
                                    BS. {item.displayName}
                                  </h3>
                                  <p className="mt-1 inline-flex items-center rounded bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                                    {item.specialtyName}
                                  </p>
                                  {item.experienceYears !== null && (
                                    <p className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-505">
                                      <BriefcaseMedical className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                                      <span>{item.experienceYears} năm kinh nghiệm</span>
                                    </p>
                                  )}
                                </div>
                              </div>

                              {/* Footer Details */}
                              <div className="mt-auto border-t border-slate-150 pt-3 flex flex-col gap-1.5 text-xs text-slate-500">
                                <p className="flex items-center gap-1.5">
                                  <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                                  <span className="truncate">{branchName(item.branchId)}</span>
                                </p>
                                <p className="flex items-center gap-1.5 font-medium">
                                  <svg viewBox="0 0 20 20" fill="none" className="h-3.5 w-3.5 text-slate-400 shrink-0" stroke="currentColor" strokeWidth="1.8">
                                    <rect x="2" y="5" width="16" height="11" rx="2" />
                                    <path d="M5 9h4M5 12h7" strokeLinecap="round" />
                                  </svg>
                                  <span className={bookingFlow === "doctor" ? "text-orange-600 font-bold" : "text-slate-400 font-normal"}>
                                    {bookingFlow === "doctor" ? `Phí khám: ${money(item.consultationFee)}` : "Giá được xác định theo dịch vụ khám"}
                                  </span>
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    ) : <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-slate-500">Chưa có bác sĩ khả dụng cho chuyên khoa này.</div>)}
                  {bookingFlow === "doctor" && doctor && <div className="mt-6 border border-slate-200 bg-white p-5"><h2 className="font-semibold text-slate-950">Thông tin chuyên khoa</h2><div className="mt-4 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-3"><div><p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Chuyên khoa</p><p className="mt-1 font-semibold text-emerald-700">{doctor.specialtyName}</p></div><div><p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Cơ sở</p><p className="mt-1 font-medium text-slate-800">{branchName(doctor.branchId)}</p></div><div><p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Phí khám</p><p className="mt-1 font-semibold text-slate-950">{money(doctor.consultationFee)}</p></div></div></div>}
                  {bookingFlow !== "doctor" && selectedBranchId && selectedSpecialtyId && <div className={showsDoctorPicker ? "mt-6 rounded-xl border border-slate-200 bg-white p-5" : "rounded-xl border border-slate-200 bg-white p-5"}><div className="mb-4"><h2 className="font-semibold text-slate-950">Chọn dịch vụ khám <span className="text-red-500">*</span></h2><p className="mt-1 text-xs text-slate-500">Dịch vụ quyết định mức phí và thời lượng của lịch khám.</p></div>{pending && !specialtyServices.length ? <p className="text-sm text-slate-500">Đang tải dịch vụ...</p> : <div className="grid gap-3 md:grid-cols-2">{visibleSpecialtyServices.map((service) => <button type="button" key={service.id} onClick={() => { setSpecialtyService(service); setDoctor((current) => current ? { ...current, consultationFee: service.price } : current) }} className={`rounded-xl border p-4 text-left transition-all duration-200 ${specialtyService?.id === service.id ? 'border-slate-950 bg-slate-50 ring-1 ring-slate-900 text-slate-900 font-semibold shadow-sm' : 'border-slate-200 bg-white hover:border-slate-350 hover:bg-slate-50/50 hover:text-slate-900'}`}><span className="block font-semibold text-slate-900">{service.name}</span><span className="mt-1 block text-xs text-slate-500">Thời lượng dự kiến: {service.durationMin} phút</span><span className="mt-2 block font-bold text-orange-500">{money(service.price)}</span></button>)}</div>}{!pending && !visibleSpecialtyServices.length && <p className="text-sm text-amber-700">Chuyên khoa này chưa có gói phù hợp với loại hình đã chọn.</p>}{!showsDoctorPicker && !doctor && !pending && <p className="mt-3 text-xs text-amber-700">Cơ sở chưa mở lịch tiếp nhận cho chuyên khoa này.</p>}</div>}
                </section>
              </div>}
            </div>}

            {step === 2 && isHealthPackage && healthPackage && (
              <div className="grid gap-6 lg:grid-cols-[1fr_320px] items-stretch">
                {/* LEFT: Sub-container for Time Selection */}
                <div className="rounded-2xl border border-slate-200/80 bg-white p-6 flex flex-col justify-between">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Chọn thời gian khám</h2>
                    <p className="mt-0.5 text-xs text-slate-500 font-medium">Vui lòng chọn ngày và khung giờ nhận khám gói dịch vụ.</p>
                  </div>

                  {/* Branch selector if applicable */}
                  {healthPackageBranches.length > 1 && (
                    <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/60 p-4">
                      <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">Cơ sở áp dụng</p>
                      <div className="flex flex-wrap gap-2">
                        {healthPackageBranches.map((item) => (
                          <button
                            type="button"
                            key={item.id}
                            onClick={() => {
                              setHealthPackage(item);
                              setHealthPackageScheduleId("");
                              setDate("");
                              setTime("");
                            }}
                            className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all duration-200 ${healthPackage.id === item.id
                                ? "border-emerald-600 bg-emerald-50 text-emerald-750 shadow-sm"
                                : "border-slate-200 bg-white text-slate-655 hover:border-slate-355 hover:bg-slate-50/50 hover:text-slate-900"
                              }`}
                          >
                            {branchName(item.branchId)}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Calendar & Time Slots Side-by-side */}
                  <div className="mt-6 grid gap-6 lg:grid-cols-[330px_1fr] flex-1">
                    {/* Calendar Column */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">1. Chọn ngày khám</span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={hpMonthIndex === 0}
                            onClick={() => setHpMonthIndex((idx) => idx - 1)}
                            className="p-1 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:pointer-events-none transition-all"
                          >
                            <ChevronLeft className="h-3.5 w-3.5" />
                          </button>
                          <span className="text-xs font-bold text-slate-800 px-2">
                            {hpActiveMonth?.label || "Chọn ngày"}
                          </span>
                          <button
                            type="button"
                            disabled={hpMonthIndex === hpAvailableMonths.length - 1}
                            onClick={() => setHpMonthIndex((idx) => idx + 1)}
                            className="p-1 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:pointer-events-none transition-all"
                          >
                            <ChevronRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="rounded-2xl border border-slate-100 bg-slate-50/40 p-3">
                        {/* Days of Week */}
                        <div className="grid grid-cols-7 gap-1 text-center mb-2">
                          {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((dayName) => (
                            <span key={dayName} className="text-[10px] font-bold text-slate-400 uppercase tracking-wider py-1">
                              {dayName}
                            </span>
                          ))}
                        </div>

                        {/* Calendar Grid */}
                        <div className="grid grid-cols-7 gap-1">
                          {hpCalendarGrid.map((cell, idx) => {
                            if (!cell) {
                              return <div key={`empty-${idx}`} className="aspect-square" />;
                            }

                            const { dateStr, dayNum } = cell;
                            const hasSchedule = healthPackageDates.some((d) => d.slice(0, 10) === dateStr);
                            const isSelected = date === dateStr;
                            const isToday = dateStr === todayStr;

                            return (
                              <button
                                key={dateStr}
                                type="button"
                                disabled={!hasSchedule}
                                onClick={() => {
                                  setDate(dateStr);
                                  setTime("");
                                  setHealthPackageScheduleId("");
                                }}
                                className={`aspect-square relative flex flex-col items-center justify-center rounded-xl text-xs font-semibold transition-all ${isSelected
                                    ? "bg-emerald-600 text-white font-bold shadow-[0_4px_12px_rgba(5,150,105,0.25)] border-transparent"
                                    : hasSchedule
                                      ? isToday
                                        ? "bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-300 font-bold"
                                        : "bg-white hover:bg-emerald-50 text-slate-700 border border-slate-200/80"
                                      : "bg-transparent text-slate-300 pointer-events-none border border-transparent"
                                  }`}
                              >
                                <span>{dayNum}</span>
                                {hasSchedule && !isSelected && (
                                  <span className={`absolute bottom-1 h-1 w-1 rounded-full ${isToday ? 'bg-emerald-600' : 'bg-emerald-500'}`} />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Time Slots Column */}
                    <div className="border-l border-slate-100 pl-0 lg:pl-6 flex flex-col justify-start">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-3">2. Chọn khung giờ khám</p>

                      {!date ? (
                        <div className="flex-1 min-h-[220px] flex flex-col items-center justify-center text-center p-6 border border-dashed border-slate-200 rounded-2xl bg-slate-50/40">
                          <Calendar className="h-8 w-8 text-slate-400 mb-3 animate-pulse" />
                          <p className="text-sm font-bold text-slate-700">Chọn ngày khám trên lịch</p>
                          <p className="mt-1 text-xs text-slate-500">Các khung giờ nhận khám còn trống sẽ hiển thị tại đây.</p>
                        </div>
                      ) : (
                        <div className="space-y-6">
                          {([
                            ["Buổi sáng", healthPackageSlotsForDate.filter((item) => Number(formatTime(item.startTime).slice(0, 2)) < 12)],
                            ["Buổi chiều", healthPackageSlotsForDate.filter((item) => Number(formatTime(item.startTime).slice(0, 2)) >= 12)]
                          ] as const).map(([label, periodSchedules]) => periodSchedules.length > 0 && (
                            <div key={label}>
                              <div className="flex items-center gap-1.5 mb-2.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</p>
                              </div>
                              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                                {periodSchedules.map((schedule) => {
                                  const isSelected = healthPackageScheduleId === schedule.id;
                                  const remaining = Math.max(0, schedule.capacity - schedule.occupiedCount);
                                  return (
                                    <button
                                      key={schedule.id}
                                      onClick={() => {
                                        setHealthPackageScheduleId(schedule.id);
                                        setTime(formatTime(schedule.startTime));
                                      }}
                                      className={`rounded-xl border p-3 text-center transition-all duration-200 ${isSelected
                                          ? "border-emerald-600 bg-emerald-600 text-white shadow-[0_4px_14px_rgba(5,150,105,0.25)]"
                                          : "border-slate-200 bg-slate-50/60 text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/20 hover:text-emerald-800"
                                        }`}
                                    >
                                      <span className="block text-xs font-bold">
                                        {formatTime(schedule.startTime)}–{formatTime(schedule.endTime)}
                                      </span>
                                      <span className={`mt-0.5 block text-[9px] ${isSelected ? "text-emerald-100" : "text-slate-400"}`}>
                                        Còn {remaining} chỗ
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* RIGHT: Sage Green Aside sidebar */}
                <aside className="h-full rounded-2xl border border-[#dce7cf] border-l-4 border-l-emerald-600 bg-[#f4f8ed] p-6 shadow-sm flex flex-col justify-between">
                  <div className="space-y-4 text-sm">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Gói khám</p>
                      <p className="mt-1 text-base font-bold text-slate-900 leading-snug">
                        {healthPackage.name}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-[#dce7cf]/70">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Cơ sở</p>
                      <p className="mt-1 font-semibold text-slate-800">
                        {branchName(healthPackage.branchId)}
                      </p>
                    </div>

                    {(date || time) && (
                      <div className="pt-2 border-t border-[#dce7cf]/70">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Thời gian</p>
                        <p className="mt-1 font-bold text-slate-900">
                          {time || "Chưa chọn giờ"}
                        </p>
                        {date && (
                          <p className="text-xs text-slate-600 mt-0.5 font-medium">
                            {formatDate(date, true)}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="pt-3 border-t border-[#dce7cf] flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-600">Phí khám</span>
                      <span className="text-lg font-black text-emerald-700">
                        {money(Number(healthPackage.price))}
                      </span>
                    </div>
                  </div>

                  <div className="mt-auto pt-5">
                    <div className="rounded-xl bg-white/70 p-3.5 border border-[#dce7cf] text-[11px] leading-relaxed text-slate-600 flex gap-2">
                      <Info className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>Thời gian hiển thị theo giờ địa phương. Vui lòng đến sớm 15 phút.</span>
                    </div>
                  </div>
                </aside>
              </div>
            )}

            {step === 2 && !isHealthPackage && (doctor || specialtyService) && (
              <div className="grid gap-6 lg:grid-cols-[1fr_320px] items-stretch">
                {/* LEFT: Sub-container for Time Selection */}
                <div className="rounded-2xl border border-slate-200/80 bg-white p-6 flex flex-col justify-between">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Chọn thời gian khám</h2>
                    <p className="mt-0.5 text-xs text-slate-500 font-medium">Vui lòng chọn ngày và khung giờ khám phù hợp.</p>
                  </div>

                  <div className="mt-6 grid gap-6 lg:grid-cols-[330px_1fr] flex-1">
                    {/* Calendar Column */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">1. Chọn ngày khám</span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={monthIndex === 0}
                            onClick={() => setMonthIndex((idx) => idx - 1)}
                            className="p-1 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:pointer-events-none transition-all"
                          >
                            <ChevronLeft className="h-3.5 w-3.5" />
                          </button>
                          <span className="text-xs font-bold text-slate-800 px-2">
                            {activeMonth?.label || "Chọn ngày"}
                          </span>
                          <button
                            type="button"
                            disabled={monthIndex === availableMonths.length - 1}
                            onClick={() => setMonthIndex((idx) => idx + 1)}
                            className="p-1 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:pointer-events-none transition-all"
                          >
                            <ChevronRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="rounded-2xl border border-slate-100 bg-slate-50/40 p-3">
                        {/* Days of Week */}
                        <div className="grid grid-cols-7 gap-1 text-center mb-2">
                          {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((dayName) => (
                            <span key={dayName} className="text-[10px] font-bold text-slate-400 uppercase tracking-wider py-1">
                              {dayName}
                            </span>
                          ))}
                        </div>

                        {/* Calendar Grid */}
                        <div className="grid grid-cols-7 gap-1">
                          {calendarGrid.map((cell, idx) => {
                            if (!cell) {
                              return <div key={`empty-${idx}`} className="aspect-square" />;
                            }

                            const { dateStr, dayNum } = cell;
                            const hasSchedule = dates.some((d) => d.slice(0, 10) === dateStr);
                            const isSelected = date === dateStr;
                            const isToday = dateStr === todayStr;

                            return (
                              <button
                                key={dateStr}
                                type="button"
                                disabled={!hasSchedule}
                                onClick={() => chooseDate(dateStr)}
                                className={`aspect-square relative flex flex-col items-center justify-center rounded-xl text-xs font-semibold transition-all ${isSelected
                                    ? "bg-emerald-600 text-white font-bold shadow-[0_4px_12px_rgba(5,150,105,0.25)] border-transparent"
                                    : hasSchedule
                                      ? isToday
                                        ? "bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-300 font-bold"
                                        : "bg-white hover:bg-emerald-50 text-slate-700 border border-slate-200/80"
                                      : "bg-transparent text-slate-300 pointer-events-none border border-transparent"
                                  }`}
                              >
                                <span>{dayNum}</span>
                                {hasSchedule && !isSelected && (
                                  <span className={`absolute bottom-1 h-1 w-1 rounded-full ${isToday ? 'bg-emerald-600' : 'bg-emerald-500'}`} />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Time / Doctor Pickers Column */}
                    <div className="border-l border-slate-100 pl-0 lg:pl-6 flex flex-col justify-start">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-3">2. Chọn giờ & bác sĩ</p>

                      {!date ? (
                        <div className="flex-1 min-h-[220px] flex flex-col items-center justify-center text-center p-6 border border-dashed border-slate-200 rounded-2xl bg-slate-50/40">
                          <Calendar className="h-8 w-8 text-slate-400 mb-3 animate-pulse" />
                          <p className="text-sm font-bold text-slate-700">Vui lòng chọn ngày khám trước</p>
                          <p className="mt-1 text-xs text-slate-500">Sau khi chọn ngày trên lịch, các khung giờ khám trống sẽ được hiển thị.</p>
                        </div>
                      ) : loadingSlots ? (
                        <div className="flex-1 min-h-[220px] flex flex-col items-center justify-center text-center">
                          <svg className="animate-spin h-8 w-8 text-emerald-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          <p className="mt-3 text-xs font-bold text-slate-400">Đang tìm khung giờ trống...</p>
                        </div>
                      ) : (
                        <div className="space-y-5">
                          {/* Selector 1: Khung giờ khám */}
                          <div className="relative">
                            <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-2">Khung giờ khám</label>
                            <button
                              type="button"
                              disabled={!date}
                              onClick={() => {
                                setOpenTimeDropdown(!openTimeDropdown);
                                setOpenDoctorDropdown(false);
                              }}
                              className={`w-full flex items-center justify-between p-3 bg-slate-50/50 border rounded-2xl text-left transition-all hover:bg-white disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed ${openTimeDropdown
                                  ? "border-emerald-500 ring-4 ring-emerald-100/50 bg-white"
                                  : "border-slate-100 hover:border-emerald-350"
                                }`}
                            >
                              <span className="flex items-center gap-3 min-w-0">
                                <span className={`p-2.5 rounded-full shrink-0 flex items-center justify-center ${!date ? 'bg-slate-100 text-slate-400' : 'bg-emerald-50 text-emerald-600 shadow-sm'}`}>
                                  <Clock className="h-4.5 w-4.5" />
                                </span>
                                <span className="min-w-0">
                                  <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-455 leading-none">Khung giờ</span>
                                  <span className="block text-xs font-extrabold text-slate-800 mt-1 truncate">
                                    {time ? `${time}–${slots.find((s) => s.startTime === time)?.endTime || ""}` : "Chọn khung giờ"}
                                  </span>
                                </span>
                              </span>
                              <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform duration-250 shrink-0 ${openTimeDropdown ? "rotate-180 text-emerald-600" : ""}`} />
                            </button>

                            {openTimeDropdown && (
                              <>
                                <div className="fixed inset-0 z-20" onClick={() => setOpenTimeDropdown(false)} />
                                <div className="absolute left-0 right-0 mt-2 bg-white border border-slate-100 rounded-2xl shadow-[0_15px_50px_-15px_rgba(0,0,0,0.12)] z-30 max-h-72 overflow-y-auto animate-in fade-in slide-in-from-top-1 duration-200 p-3">
                                  {([
                                    ['Buổi sáng', slots.filter((slot) => Number(slot.startTime.slice(0, 2)) < 12)],
                                    ['Buổi chiều', slots.filter((slot) => Number(slot.startTime.slice(0, 2)) >= 12)]
                                  ] as const).map(([label, periodSlots]) => periodSlots.length > 0 && (
                                    <div key={label} className="mb-4 last:mb-0">
                                      <div className="flex items-center gap-1.5 mb-2.5 px-2.5">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                        <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">{label}</p>
                                      </div>
                                      <div className="grid grid-cols-3 gap-2">
                                        {periodSlots.map((item) => {
                                          const isSelected = time === item.startTime;
                                          return (
                                            <button
                                              type="button"
                                              key={item.id}
                                              onClick={() => selectTimeSlot(item.startTime)}
                                              className={`rounded-xl py-2 px-1.5 text-center transition-all text-xs font-bold border ${isSelected
                                                  ? "bg-emerald-600 text-white border-transparent shadow-[0_4px_12px_rgba(5,150,105,0.2)] scale-[1.02]"
                                                  : "bg-slate-50 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-100 border-transparent"
                                                }`}
                                            >
                                              <span className="block text-[11px] font-bold leading-tight">
                                                {item.startTime}–{item.endTime}
                                              </span>
                                              <span className={`block text-[8px] font-normal mt-0.5 ${isSelected ? "text-emerald-100" : "text-slate-400"}`}>
                                                {item.remainingCapacity} chỗ
                                              </span>
                                            </button>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  ))}
                                  {slots.length === 0 && (
                                    <div className="p-6 text-center text-xs text-slate-400 font-medium">Không có khung giờ trống nào trong ngày này.</div>
                                  )}
                                </div>
                              </>
                            )}
                          </div>

                          {/* Selector 2: Bác sĩ khám */}
                          {hasDoctorStep && (
                            <div className="relative">
                              <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-2">Bác sĩ khám</label>
                              <button
                                type="button"
                                disabled={!time}
                                onClick={() => {
                                  setOpenDoctorDropdown(!openDoctorDropdown);
                                  setOpenTimeDropdown(false);
                                }}
                                className={`w-full flex items-center justify-between p-3 bg-slate-50/50 border rounded-2xl text-left transition-all hover:bg-white disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed ${openDoctorDropdown
                                    ? "border-emerald-500 ring-4 ring-emerald-100/50 bg-white"
                                    : "border-slate-100 hover:border-emerald-350"
                                  }`}
                              >
                                <span className="flex items-center gap-3 min-w-0">
                                  <span className={`p-2.5 rounded-full shrink-0 flex items-center justify-center ${!time ? 'bg-slate-100 text-slate-400' : 'bg-emerald-50 text-emerald-600 shadow-sm'}`}>
                                    <User className="h-4.5 w-4.5" />
                                  </span>
                                  <span className="min-w-0">
                                    <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-455 leading-none">Bác sĩ khám</span>
                                    <span className="block text-xs font-extrabold text-slate-800 mt-1 truncate">
                                      {!time
                                        ? "Chọn khung giờ trước"
                                        : selectedDoctorSlotId && doctor
                                          ? getDoctorName(doctor)
                                          : "Chọn bác sĩ khám"
                                      }
                                    </span>
                                  </span>
                                </span>
                                <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform duration-255 shrink-0 ${openDoctorDropdown ? "rotate-180 text-emerald-600" : ""}`} />
                              </button>

                              {openDoctorDropdown && time && (
                                <>
                                  <div className="fixed inset-0 z-20" onClick={() => setOpenDoctorDropdown(false)} />
                                  <div className="absolute left-0 right-0 mt-2 bg-white border border-slate-100 rounded-2xl shadow-[0_15px_50px_-15px_rgba(0,0,0,0.12)] z-30 max-h-72 overflow-y-auto animate-in fade-in slide-in-from-top-1 duration-200 p-2">
                                    {loadingAvailableDoctors ? (
                                      <div className="p-5 flex flex-col items-center justify-center gap-3 text-slate-455 text-xs font-semibold">
                                        <svg className="animate-spin h-6 w-6 text-emerald-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        <span>Đang kiểm tra danh sách bác sĩ...</span>
                                      </div>
                                    ) : availableDoctors.length > 0 ? (
                                      <div className="p-1.5 space-y-1.5">
                                        {availableDoctors.map(({ doctor: item, slotId }) => {
                                          const isSelected = selectedDoctorSlotId === slotId;
                                          return (
                                            <button
                                              type="button"
                                              key={item.id}
                                              onClick={() => {
                                                setDoctor({ ...item, consultationFee: specialtyService?.price ?? item.consultationFee });
                                                setSelectedDoctorSlotId(slotId);
                                                setOpenDoctorDropdown(false);
                                                setError("");
                                              }}
                                              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-all border ${isSelected
                                                  ? "bg-emerald-600 text-white font-semibold shadow-[0_4px_12px_rgba(5,150,105,0.2)] border-transparent"
                                                  : "bg-white text-slate-705 hover:bg-slate-50 border-slate-100 hover:border-emerald-100/50"
                                                }`}
                                            >
                                              <div className={`grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-xl font-bold text-xs ring-2 ${isSelected ? "bg-emerald-450/30 ring-white/20 text-white" : "bg-emerald-50 ring-emerald-500/10 text-emerald-700"
                                                }`}>
                                                {item.avatarUrl ? (
                                                  <img src={item.avatarUrl} alt="" className="h-full w-full object-cover" />
                                                ) : (
                                                  item.firstName?.[0] || "BS"
                                                )}
                                              </div>
                                              <div className="min-w-0 flex-1 leading-tight">
                                                <span className={`block font-extrabold text-xs truncate ${isSelected ? "text-white" : "text-slate-900"}`}>
                                                  {getDoctorName(item)}
                                                </span>
                                                <span className={`mt-1 block text-[10px] font-bold tracking-wide ${isSelected ? "text-emerald-100" : "text-emerald-600"}`}>
                                                  {item.experienceYears !== null ? `${item.experienceYears} năm kinh nghiệm` : "Bác sĩ chuyên khoa"}
                                                </span>
                                              </div>
                                            </button>
                                          );
                                        })}
                                      </div>
                                    ) : (
                                      <div className="p-6 text-center text-xs text-slate-400 font-medium">Không có bác sĩ trống lịch vào khung giờ này.</div>
                                    )}
                                  </div>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* RIGHT: Sage Green Aside sidebar */}
                <aside className="h-full rounded-2xl border border-[#dce7cf] border-l-4 border-l-emerald-600 bg-[#f4f8ed] p-6 shadow-sm flex flex-col justify-between">
                  <div className="space-y-4 text-sm">
                    {/* Doctor / Specialty */}
                    {doctor && (
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          {choosesDoctor ? "Bác sĩ" : "Dịch vụ"}
                        </p>
                        <p className="mt-1 text-base font-bold text-slate-900 leading-snug">
                          {choosesDoctor ? getDoctorName(doctor) : specialtyService?.name || getDoctorName(doctor)}
                        </p>
                        <p className="mt-0.5 text-xs font-semibold text-emerald-700">{specialty}</p>
                      </div>
                    )}

                    {/* Branch */}
                    {selectedBranchId && directory?.branches && (() => {
                      const branch = directory.branches.find((b: any) => b.id === selectedBranchId)
                      return branch ? (
                        <div className="pt-2 border-t border-[#dce7cf]/70">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Cơ sở</p>
                          <p className="mt-1 font-semibold text-slate-800 leading-snug">{branch.name}</p>
                          {branch.address && <p className="mt-1 text-xs text-slate-500 leading-relaxed">{branch.address}</p>}
                        </div>
                      ) : null
                    })()}

                    {/* Date & Time */}
                    {(date || time) && (
                      <div className="pt-2 border-t border-[#dce7cf]/70">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Thời gian</p>
                        <p className="mt-1 font-bold text-slate-900">
                          {time ? `${time}${slots.find((s) => s.startTime === time)?.endTime ? ` – ${slots.find((s) => s.startTime === time)?.endTime}` : ""}` : ""}
                        </p>
                        {date && (
                          <p className="text-xs text-slate-600 mt-0.5 font-medium">{formatDate(date, true)}</p>
                        )}
                      </div>
                    )}

                    {/* Estimated Room */}
                    {slots.find((s) => s.startTime === time)?.room?.name && (
                      <div className="pt-2 border-t border-[#dce7cf]/70">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Phòng dự kiến</p>
                        <p className="mt-1 font-semibold text-slate-800">
                          {slots.find((s) => s.startTime === time)?.room?.name}
                        </p>
                      </div>
                    )}

                    {/* Fee */}
                    <div className="pt-3 border-t border-[#dce7cf] flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-600">Phí khám</span>
                      <span className="text-lg font-black text-emerald-700">
                        {money(specialtyService?.price ?? doctor?.consultationFee ?? 0)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-auto pt-5">
                    <div className="rounded-xl bg-white/70 p-3.5 border border-[#dce7cf] text-[11px] leading-relaxed text-slate-600 flex gap-2">
                      <Info className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>
                        {choosesDoctor
                          ? "Vui lòng đến trước giờ hẹn 15 phút để làm thủ tục check-in."
                          : "Phòng tiếp nhận sẽ được xác nhận khi check-in tại quầy cơ sở y tế."
                        }
                      </span>
                    </div>
                  </div>
                </aside>
              </div>
            )}

            {step === 4 && isHealthPackage && healthPackage && healthPackageSchedule && healthPackageSlot && selectedProfile && (
              <div className="grid gap-5 lg:grid-cols-[1fr_360px] items-stretch">
                {/* LEFT BLOCK: Detailed Patient Profile Card */}
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs flex flex-col justify-between h-full">
                  <div className="space-y-4">
                    {/* Header */}
                    <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
                      <div>
                        <h3 className="text-base font-bold text-slate-900">Thông tin người khám</h3>
                        <p className="text-xs text-slate-500 font-medium mt-0.5">Hồ sơ bệnh nhân được sử dụng để đăng ký lịch khám</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep(3)}
                        className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 hover:underline cursor-pointer bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 transition"
                      >
                        Đổi hồ sơ
                      </button>
                    </div>

                    {/* Patient Name & Primary Badges */}
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h4 className="text-lg font-bold text-slate-900">{selectedProfile.fullName}</h4>
                      {selectedProfile.patientCode && (
                        <span className="font-mono text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                          {selectedProfile.patientCode}
                        </span>
                      )}
                      <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                        {selectedProfile.relationshipToAccount === 'SELF' ? 'Chủ tài khoản' : selectedProfile.relationshipToAccount === 'CHILD' ? 'Con' : selectedProfile.relationshipToAccount === 'SPOUSE' ? 'Vợ/Chồng' : selectedProfile.relationshipToAccount === 'PARENT' ? 'Cha/Mẹ' : 'Người thân'}
                      </span>
                    </div>

                    {/* Detailed Information Grid */}
                    <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-3 border-t border-slate-100 text-xs">
                      <div>
                        <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Ngày sinh</dt>
                        <dd className="font-bold text-slate-800 mt-0.5">
                          {new Date(selectedProfile.dateOfBirth).toLocaleDateString("vi-VN")}
                          {ageFromDob(selectedProfile.dateOfBirth) !== null && (
                            <span className="text-slate-500 font-normal"> ({ageFromDob(selectedProfile.dateOfBirth)} tuổi)</span>
                          )}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Giới tính</dt>
                        <dd className="font-bold text-slate-800 mt-0.5">
                          {selectedProfile.gender === "MALE" ? "Nam" : selectedProfile.gender === "FEMALE" ? "Nữ" : selectedProfile.gender === "OTHER" ? "Khác" : "Chưa cung cấp"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Số điện thoại</dt>
                        <dd className="font-bold text-slate-800 mt-0.5">
                          {selectedProfile.phoneNumber || "Chưa cung cấp"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Số CCCD / Định danh</dt>
                        <dd className="font-bold text-slate-800 mt-0.5">
                          {selectedProfile.nationalId || "Chưa cung cấp"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Mã thẻ BHYT / BHXH</dt>
                        <dd className="font-bold text-slate-800 mt-0.5">
                          {selectedProfile.healthInsuranceNumber || "Chưa cung cấp"}
                        </dd>
                      </div>
                      <div className="sm:col-span-3">
                        <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Địa chỉ cư trú</dt>
                        <dd className="font-medium text-slate-800 mt-0.5">
                          {selectedProfile.address || selectedProfile.streetAddress || "Chưa cung cấp"}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-500">
                    <Info className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>Vui lòng kiểm tra kỹ thông tin hành chính trước khi xác nhận đặt khám.</span>
                  </div>
                </div>

                {/* RIGHT BLOCK: Unified Service & Pricing Card (Full #f1f6eb Background) */}
                <div className="rounded-2xl border border-emerald-200/80 bg-[#f1f6eb] p-5 shadow-xs flex flex-col justify-between h-full space-y-4">
                  {/* Top: Service / Appointment Info Box */}
                  <div className="space-y-3.5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white font-bold text-sm shadow-xs">
                        GK
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-white/90 border border-emerald-200 px-2 py-0.5 rounded">
                          Gói khám sức khỏe
                        </span>
                        <h4 className="text-sm font-bold text-slate-900 mt-1 truncate">{healthPackage.name}</h4>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-emerald-600/15 space-y-2.5 text-xs">
                      <div className="pl-3 border-l-2 border-emerald-600">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800/80 block">Thời gian khám</span>
                        <strong className="text-emerald-950 font-bold text-sm block mt-0.5">
                          {formatTime(healthPackageSlot.startTime)} – {formatTime(healthPackageSlot.endTime)}
                        </strong>
                        <span className="text-emerald-800 text-[11px] block">{formatDate(healthPackageSchedule.examDate, true)}</span>
                      </div>
                      <div className="pl-3 border-l-2 border-emerald-600">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800/80 block">Cơ sở & Địa điểm</span>
                        <span className="font-semibold text-slate-900 block">{branchName(healthPackage.branchId)}</span>
                        <span className="text-slate-600 text-[11px] block mt-0.5">{healthPackageSchedule.room.name}</span>
                      </div>
                    </div>
                  </div>

                  {/* Bottom: Pricing Breakdown */}
                  <div className="pt-3.5 border-t border-emerald-600/20 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="pb-2 text-xs font-bold uppercase tracking-wider text-emerald-900">Chi phí Dự kiến</h4>
                      <dl className="mt-2 space-y-2 text-xs">
                        <div className="flex justify-between gap-2">
                          <dt className="text-emerald-900/70">Phí gói khám</dt>
                          <dd className="font-semibold text-slate-900">{money(Number(healthPackage.price))}</dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="text-emerald-900/70">Phí dịch vụ</dt>
                          <dd className="font-semibold text-slate-900">{money(0)}</dd>
                        </div>
                        <div className="flex items-baseline justify-between gap-2 border-t border-emerald-600/20 pt-2.5 mt-2">
                          <dt className="font-bold text-slate-900 text-sm">Tổng cộng</dt>
                          <dd className="text-lg font-extrabold text-emerald-800">{money(Number(healthPackage.price))}</dd>
                        </div>
                      </dl>
                    </div>
                    <div className="mt-3 pt-2 border-t border-emerald-600/15 text-center">
                      <p className="text-[11px] text-emerald-800/70">Đã bao gồm VAT nếu có · Thanh toán an toàn</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {step === 4 && !isHealthPackage && doctor && selectedProfile && (
              <div className="grid gap-5 lg:grid-cols-[1fr_360px] items-stretch">
                {/* LEFT BLOCK: Detailed Patient Profile Card */}
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs flex flex-col justify-between h-full">
                  <div className="space-y-4">
                    {/* Header */}
                    <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
                      <div>
                        <h3 className="text-base font-bold text-slate-900">Thông tin người khám</h3>
                        <p className="text-xs text-slate-500 font-medium mt-0.5">Hồ sơ bệnh nhân được sử dụng để đăng ký lịch khám</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep(3)}
                        className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 hover:underline cursor-pointer bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 transition"
                      >
                        Đổi hồ sơ
                      </button>
                    </div>

                    {/* Patient Name & Primary Badges */}
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h4 className="text-lg font-bold text-slate-900">{selectedProfile.fullName}</h4>
                      {selectedProfile.patientCode && (
                        <span className="font-mono text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                          {selectedProfile.patientCode}
                        </span>
                      )}
                      <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                        {selectedProfile.relationshipToAccount === 'SELF' ? 'Chủ tài khoản' : selectedProfile.relationshipToAccount === 'CHILD' ? 'Con' : selectedProfile.relationshipToAccount === 'SPOUSE' ? 'Vợ/Chồng' : selectedProfile.relationshipToAccount === 'PARENT' ? 'Cha/Mẹ' : 'Người thân'}
                      </span>
                    </div>

                    {/* Detailed Information Grid */}
                    <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-3 border-t border-slate-100 text-xs">
                      <div>
                        <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Ngày sinh</dt>
                        <dd className="font-bold text-slate-800 mt-0.5">
                          {new Date(selectedProfile.dateOfBirth).toLocaleDateString("vi-VN")}
                          {ageFromDob(selectedProfile.dateOfBirth) !== null && (
                            <span className="text-slate-500 font-normal"> ({ageFromDob(selectedProfile.dateOfBirth)} tuổi)</span>
                          )}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Giới tính</dt>
                        <dd className="font-bold text-slate-800 mt-0.5">
                          {selectedProfile.gender === "MALE" ? "Nam" : selectedProfile.gender === "FEMALE" ? "Nữ" : selectedProfile.gender === "OTHER" ? "Khác" : "Chưa cung cấp"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Số điện thoại</dt>
                        <dd className="font-bold text-slate-800 mt-0.5">
                          {selectedProfile.phoneNumber || "Chưa cung cấp"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Số CCCD / Định danh</dt>
                        <dd className="font-bold text-slate-800 mt-0.5">
                          {selectedProfile.nationalId || "Chưa cung cấp"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Mã thẻ BHYT / BHXH</dt>
                        <dd className="font-bold text-slate-800 mt-0.5">
                          {selectedProfile.healthInsuranceNumber || "Chưa cung cấp"}
                        </dd>
                      </div>
                      <div className="sm:col-span-3">
                        <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Địa chỉ cư trú</dt>
                        <dd className="font-medium text-slate-800 mt-0.5">
                          {selectedProfile.address || selectedProfile.streetAddress || "Chưa cung cấp"}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-500">
                    <Info className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>Vui lòng kiểm tra kỹ thông tin hành chính trước khi xác nhận đặt khám.</span>
                  </div>
                </div>

                {/* RIGHT BLOCK: Unified Service & Pricing Card (Full #f1f6eb Background) */}
                <div className="rounded-2xl border border-emerald-200/80 bg-[#f1f6eb] p-5 shadow-xs flex flex-col justify-between h-full space-y-4">
                  {/* Top: Service / Appointment Info Box */}
                  <div className="space-y-3.5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white font-bold text-sm shadow-xs">
                        {choosesDoctor ? "BS" : "DV"}
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-white/90 border border-emerald-200 px-2 py-0.5 rounded">
                          {choosesDoctor ? "Bác sĩ chuyên khoa" : "Dịch vụ chuyên khoa"}
                        </span>
                        <h4 className="text-sm font-bold text-slate-900 mt-1 truncate">
                          {choosesDoctor ? getDoctorName(doctor) : specialtyService?.name || "Khám chuyên khoa"}
                        </h4>
                        <p className="text-xs text-slate-600 font-medium mt-0.5">Khoa {doctor.specialtyName}</p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-emerald-600/15 space-y-2.5 text-xs">
                      <div className="pl-3 border-l-2 border-emerald-600">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800/80 block">Thời gian khám</span>
                        <strong className="text-emerald-950 font-bold text-sm block mt-0.5">
                          {time}{slots.find((slot) => slot.startTime === time)?.endTime ? ` – ${slots.find((slot) => slot.startTime === time)?.endTime}` : ""}
                        </strong>
                        <span className="text-emerald-800 text-[11px] block">{formatDate(date, true)}</span>
                      </div>
                      <div className="pl-3 border-l-2 border-emerald-600">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800/80 block">Cơ sở & Địa điểm</span>
                        <span className="font-semibold text-slate-900 block">{branchName(doctor.branchId)}</span>
                        <span className="text-slate-600 text-[11px] block mt-0.5">{slots.find((slot) => slot.startTime === time)?.room?.name || "Phòng khám sàng lọc"}</span>
                      </div>
                    </div>
                  </div>

                  {/* Bottom: Pricing Breakdown */}
                  <div className="pt-3.5 border-t border-emerald-600/20 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="pb-2 text-xs font-bold uppercase tracking-wider text-emerald-900">Chi phí Dự kiến</h4>
                      <dl className="mt-2 space-y-2 text-xs">
                        <div className="flex justify-between gap-2">
                          <dt className="text-emerald-900/70">Phí khám chuyên khoa</dt>
                          <dd className="font-semibold text-slate-900">{money(doctor.consultationFee)}</dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="text-emerald-900/70">Phí dịch vụ</dt>
                          <dd className="font-semibold text-slate-900">{money(0)}</dd>
                        </div>
                        <div className="flex items-baseline justify-between gap-2 border-t border-emerald-600/20 pt-2.5 mt-2">
                          <dt className="font-bold text-slate-900 text-sm">Tổng cộng</dt>
                          <dd className="text-lg font-extrabold text-emerald-800">{money(doctor.consultationFee)}</dd>
                        </div>
                      </dl>
                    </div>
                    <div className="mt-3 pt-2 border-t border-emerald-600/15 text-center">
                      <p className="text-[11px] text-emerald-800/70">Đã bao gồm VAT nếu có · Thanh toán an toàn</p>
                    </div>
                  </div>
                </div>
              </div>
            )}


            {step === 3 && (
              <div className="grid gap-6 lg:grid-cols-[1fr_320px] items-stretch">
                {/* LEFT: Profile selection sub-card */}
                <div className="rounded-2xl border border-slate-200/80 bg-white p-6 flex flex-col justify-between">
                  <div>
                    {/* Header */}
                    <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                      {showNewProfile ? (
                        <div>
                          <h2 className="text-base font-bold text-slate-900">Thêm hồ sơ mới</h2>
                          <p className="mt-0.5 text-xs text-slate-500 font-medium">Nhập thông tin hành chính theo chuẩn Bộ Y tế.</p>
                        </div>
                      ) : (
                        <div>
                          <h2 className="text-base font-bold text-slate-900">Chọn hồ sơ khám bệnh</h2>
                          <p className="mt-0.5 text-xs text-slate-500 font-medium">Vui lòng chọn hồ sơ bệnh nhân cho lịch hẹn này.</p>
                        </div>
                      )}
                      {showNewProfile && (
                        <button
                          type="button"
                          onClick={() => setShowNewProfile(false)}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition"
                        >
                          Hủy quay lại
                        </button>
                      )}
                    </div>

                    {/* Content */}
                    <div className="pt-6 flex-1">
                      {/* Loading skeleton */}
                      {pending && !profiles.length && !showNewProfile && (
                        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                          {[1, 2, 3].map((i) => (
                            <div key={i} className="h-36 animate-pulse rounded-xl bg-slate-100" />
                          ))}
                        </div>
                      )}

                      {/* Profile grid + add card */}
                      {!pending && !showNewProfile && (
                        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                          {profiles.map((profile) => {
                            const selected = selectedProfileId === profile.id
                            const initials = profile.fullName.trim().split(/\s+/).slice(-2).map((p) => p[0]).join("").toUpperCase()
                            const age = profile.dateOfBirth
                              ? Math.floor((Date.now() - new Date(profile.dateOfBirth).getTime()) / (365.25 * 24 * 60 * 60 * 1000))
                              : null
                            const dob = profile.dateOfBirth
                              ? new Date(profile.dateOfBirth).toLocaleDateString("vi-VN")
                              : "—"
                            const relationLabel = isSelfProfile(profile)
                              ? "Bản thân"
                              : profile.relationshipToAccount === "CHILD" ? "Con"
                                : profile.relationshipToAccount === "PARENT" ? "Cha/Mẹ"
                                  : profile.relationshipToAccount === "SPOUSE" ? "Vợ/Chồng"
                                    : "Người thân"
                            return (
                              <button
                                key={profile.id}
                                type="button"
                                onClick={() => setSelectedProfileId(profile.id)}
                                className={`relative flex flex-col gap-2.5 rounded-xl border p-4 text-left transition-all duration-150 ${selected
                                  ? "border-emerald-500 bg-emerald-50/50 shadow-sm ring-1 ring-emerald-500/10"
                                  : "border-slate-200 bg-white hover:border-emerald-300 hover:shadow-sm"
                                  }`}
                              >
                                {/* Select indicator */}
                                <span className={`absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full border-2 transition-all ${selected ? "border-emerald-500 bg-emerald-500 text-white" : "border-slate-300 bg-white"
                                  }`}>
                                  {selected && (
                                    <svg viewBox="0 0 12 12" fill="none" className="h-3 w-3">
                                      <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                  )}
                                </span>

                                {/* Avatar + name row */}
                                <div className="flex items-center gap-2.5">
                                  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-bold ${isSelfProfile(profile) ? "bg-emerald-500 text-white" : "bg-sky-400 text-white"
                                    }`}>
                                    {initials || "BN"}
                                  </span>
                                  <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold text-slate-900 leading-none">{profile.fullName}</p>
                                    <span className={`inline-block rounded px-1.5 py-0.5 text-[9px] font-semibold mt-1.5 ${isSelfProfile(profile) ? "bg-emerald-100 text-emerald-700" : "bg-sky-100 text-sky-700"
                                      }`}>
                                      {relationLabel}
                                    </span>
                                  </div>
                                </div>

                                {/* Details */}
                                <div className="space-y-1.5 mt-2.5 pl-0.5">
                                  <p className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                                    <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4 shrink-0 text-slate-400" stroke="currentColor" strokeWidth="1.5">
                                      <rect x="3" y="4" width="14" height="13" rx="2" />
                                      <path d="M7 2v2M13 2v2M3 8h14" strokeLinecap="round" />
                                    </svg>
                                    {dob}{age !== null ? ` (${age} tuổi)` : ""}
                                  </p>
                                  {(profile.healthInsuranceNumber || profile.nationalId) && (
                                    <p className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                                      <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4 shrink-0 text-slate-400" stroke="currentColor" strokeWidth="1.5">
                                        <rect x="2" y="5" width="16" height="11" rx="2" />
                                        <path d="M5 9h4M5 12h7" strokeLinecap="round" />
                                      </svg>
                                      {profile.healthInsuranceNumber ? `${profile.healthInsuranceNumber}` : profile.nationalId}
                                    </p>
                                  )}
                                </div>
                              </button>
                            )
                          })}

                          {/* Add new profile card */}
                          <button
                            type="button"
                            onClick={() => { setShowNewProfile(true); setNewProfile((v) => ({ ...v, relationshipToAccount: "OTHER" })) }}
                            className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-white p-4 text-center transition hover:border-emerald-400 hover:bg-emerald-50/30"
                          >
                            <span className="grid h-10 w-10 place-items-center rounded-full bg-emerald-50 text-emerald-500">
                              <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.8">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM3 20a6 6 0 0 1 12 0v1H3v-1Z" />
                              </svg>
                            </span>
                            <div>
                              <p className="text-sm font-semibold text-emerald-600">Thêm hồ sơ mới</p>
                              <p className="mt-0.5 text-xs text-slate-400">Đăng ký người thân</p>
                            </div>
                          </button>
                        </div>
                      )}

                      {/* Thông tin người đặt (Khi đặt cho người thân) */}
                      {!pending && !showNewProfile && selectedProfileId && (() => {
                        const selProf = profiles.find((p) => p.id === selectedProfileId)
                        const isSelf = selProf ? isSelfProfile(selProf) : true
                        if (isSelf) return null

                        return (
                          <div className="mt-6 rounded-2xl border border-slate-200/80 bg-slate-50/50 p-5">
                            <h3 className="text-sm font-bold text-sky-600 mb-3.5 flex items-center gap-2">
                              Thông tin người đặt
                            </h3>
                            <div className="grid gap-4 sm:grid-cols-2">
                              {/* Họ và tên */}
                              <div>
                                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                                  Họ và tên (có dấu) <span className="text-red-500">*</span>
                                </label>
                                <input
                                  type="text"
                                  value={bookerInfo.fullName}
                                  onChange={(e) => {
                                    setBookerInfo((prev) => ({ ...prev, fullName: e.target.value }))
                                    if (e.target.value.trim()) setBookerErrors((err) => ({ ...err, fullName: undefined }))
                                  }}
                                  placeholder="Nhập họ và tên người đặt"
                                  className={`w-full rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm font-medium outline-none transition ${
                                    bookerErrors.fullName
                                      ? "border-red-400 bg-red-50/30 text-red-900 focus:border-red-500 ring-1 ring-red-400"
                                      : "border-slate-200 bg-white text-slate-900 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                                  }`}
                                />
                                {bookerErrors.fullName && (
                                  <p className="mt-1 text-[11px] text-red-500 font-medium">{bookerErrors.fullName}</p>
                                )}
                              </div>

                              {/* Quan hệ với người khám */}
                              <div>
                                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                                  Quan hệ với người khám <span className="text-red-500">*</span>
                                </label>
                                <select
                                  value={bookerInfo.relationship}
                                  onChange={(e) => {
                                    setBookerInfo((prev) => ({ ...prev, relationship: e.target.value }))
                                    if (e.target.value) setBookerErrors((err) => ({ ...err, relationship: undefined }))
                                  }}
                                  className={`w-full rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm font-medium outline-none transition ${
                                    bookerErrors.relationship
                                      ? "border-red-400 bg-red-50/30 text-red-900 focus:border-red-500 ring-1 ring-red-400"
                                      : "border-slate-200 bg-white text-slate-900 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                                  }`}
                                >
                                  <option value="">Chọn mối quan hệ</option>
                                  <option value="PARENT">Cha / Mẹ</option>
                                  <option value="CHILD">Con</option>
                                  <option value="SPOUSE">Vợ / Chồng</option>
                                  <option value="GUARDIAN">Người giám hộ</option>
                                  <option value="OTHER">Khác</option>
                                </select>
                                {bookerErrors.relationship && (
                                  <p className="mt-1 text-[11px] text-red-500 font-medium">{bookerErrors.relationship}</p>
                                )}
                              </div>

                              {/* Số điện thoại */}
                              <div>
                                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                                  Số điện thoại <span className="text-red-500">*</span>
                                </label>
                                <input
                                  type="tel"
                                  value={bookerInfo.phoneNumber}
                                  onChange={(e) => {
                                    const val = e.target.value.replace(/\D/g, "").slice(0, 11)
                                    setBookerInfo((prev) => ({ ...prev, phoneNumber: val }))
                                    if (val.length >= 10) setBookerErrors((err) => ({ ...err, phoneNumber: undefined }))
                                  }}
                                  placeholder="Nhập số điện thoại người đặt"
                                  className={`w-full rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm font-medium outline-none transition ${
                                    bookerErrors.phoneNumber
                                      ? "border-red-400 bg-red-50/30 text-red-900 focus:border-red-500 ring-1 ring-red-400"
                                      : "border-slate-200 bg-white text-slate-900 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                                  }`}
                                />
                                {bookerErrors.phoneNumber && (
                                  <p className="mt-1 text-[11px] text-red-500 font-medium">{bookerErrors.phoneNumber}</p>
                                )}
                              </div>

                              {/* Địa chỉ Email */}
                              <div>
                                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                                  Địa chỉ Email
                                </label>
                                <input
                                  type="email"
                                  value={bookerInfo.email}
                                  onChange={(e) => setBookerInfo((prev) => ({ ...prev, email: e.target.value }))}
                                  placeholder="Nhập địa chỉ email người đặt"
                                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm font-medium text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                                />
                              </div>
                            </div>
                          </div>
                        )
                      })()}


                      {/* Create profile form */}
                      {showNewProfile && (
                        <div className="grid gap-4 sm:grid-cols-2">
                          <DocumentCodeScanner onScanned={handleScannedDocument} />

                          {/* 1. Họ tên & SĐT */}
                          <label className="space-y-2 text-sm font-semibold text-slate-700">Họ và tên <span className="text-red-500">*</span><input value={newProfile.fullName} onChange={(e) => setNewProfile((value) => ({ ...value, fullName: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 font-normal text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition" placeholder="Họ và tên đầy đủ" /></label>
                          <label className="space-y-2 text-sm font-semibold text-slate-700">Số điện thoại <span className="text-red-500">*</span><input type="tel" value={newProfile.phoneNumber} onChange={(e) => setNewProfile((value) => ({ ...value, phoneNumber: e.target.value.replace(/\D/g, "").slice(0, 11) }))} className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 font-normal text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition" placeholder="Nhập số điện thoại" /></label>

                          {/* 2. Ngày sinh & Giới tính */}
                          <label className="space-y-2 text-sm font-semibold text-slate-700">Ngày sinh <span className="text-red-500">*</span><input type="date" max={new Date().toISOString().slice(0, 10)} value={newProfile.dateOfBirth} onChange={(e) => setNewProfile((value) => ({ ...value, dateOfBirth: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 font-normal text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition" /></label>
                          <label className="space-y-2 text-sm font-semibold text-slate-700">Giới tính <span className="text-red-500">*</span><select value={newProfile.gender} onChange={(e) => setNewProfile((value) => ({ ...value, gender: e.target.value as typeof value.gender }))} className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 font-normal text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition"><option value="">Chọn giới tính</option><option value="MALE">Nam</option><option value="FEMALE">Nữ</option><option value="OTHER">Khác</option></select></label>

                          {/* 3. Mối quan hệ & Nghề nghiệp */}
                          <label className="space-y-2 text-sm font-semibold text-slate-700">Mối quan hệ <span className="text-red-500">*</span><select value={newProfile.relationshipToAccount} onChange={(e) => setNewProfile((value) => ({ ...value, relationshipToAccount: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 font-normal text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition"><option value="SELF">Bản thân</option><option value="CHILD">Con</option><option value="PARENT">Cha / mẹ</option><option value="SPOUSE">Vợ / chồng</option><option value="OTHER">Người thân khác</option></select></label>
                          <label className="space-y-2 text-sm font-semibold text-slate-700">Nghề nghiệp<input value={newProfile.occupation} onChange={(e) => setNewProfile((value) => ({ ...value, occupation: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 font-normal text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition" placeholder="Nhân viên văn phòng, Học sinh..." /></label>

                          {/* 4. Dân tộc & Quốc tịch */}
                          <label className="space-y-2 text-sm font-semibold text-slate-700">Dân tộc<input value={newProfile.ethnicity} onChange={(e) => setNewProfile((value) => ({ ...value, ethnicity: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 font-normal text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition" placeholder="Kinh, Tày, Thái..." /></label>
                          <label className="space-y-2 text-sm font-semibold text-slate-700">Quốc tịch<input value={newProfile.nationality} onChange={(e) => setNewProfile((value) => ({ ...value, nationality: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 font-normal text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition" placeholder="Việt Nam" /></label>

                          {/* 5. CCCD & BHYT */}
                          <label className="space-y-2 text-sm font-semibold text-slate-700">Số CCCD / Hộ chiếu<input inputMode="numeric" maxLength={12} value={newProfile.nationalId} onChange={(e) => setNewProfile((value) => ({ ...value, nationalId: e.target.value.replace(/\D/g, "").slice(0, 12) }))} className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 font-normal text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition" placeholder="12 số" /></label>
                          <label className="space-y-2 text-sm font-semibold text-slate-700">Mã BHYT / BHXH<input value={newProfile.healthInsuranceNumber} onChange={(e) => setNewProfile((value) => ({ ...value, healthInsuranceNumber: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 15) }))} className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 font-normal text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition" placeholder="15 ký tự" /></label>

                          {/* 6. Địa chỉ 2 cấp */}
                          <div className="sm:col-span-2 grid gap-3 sm:grid-cols-2 border-t border-slate-100 pt-4 mt-2">
                            <label className="space-y-2 text-sm font-semibold text-slate-700">Tỉnh / Thành phố <span className="text-red-500">*</span>
                              <select value={newProfile.provinceCode} onChange={(e) => handleProvinceChange(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 font-normal text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition">
                                <option value="">Chọn Tỉnh/Thành</option>
                                {provincesList.map(p => <option key={p.code} value={p.code}>{p.name}</option>)}
                              </select>
                            </label>
                            <label className="space-y-2 text-sm font-semibold text-slate-700">Phường / Xã <span className="text-red-500">*</span>
                              <select value={newProfile.wardCode} disabled={!newProfile.provinceCode} onChange={(e) => handleWardChange(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 font-normal text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition disabled:bg-slate-50 disabled:cursor-not-allowed">
                                <option value="">Chọn Phường/Xã</option>
                                {wardsList.map(w => <option key={w.code} value={w.code}>{w.name}</option>)}
                              </select>
                            </label>
                          </div>

                          {/* 7. Địa chỉ cụ thể */}
                          <label className="space-y-2 text-sm font-semibold text-slate-700 sm:col-span-2">Địa chỉ cụ thể <span className="text-red-500">*</span><input value={newProfile.streetAddress} onChange={(e) => setNewProfile((value) => ({ ...value, streetAddress: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 font-normal text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition" placeholder="Số nhà, đường, thôn/xóm..." /></label>

                          {/* 8. Giám hộ nếu dưới 15 tuổi */}
                          {isMinor && (
                            <div className="sm:col-span-2 grid gap-3 sm:grid-cols-3 rounded-xl border border-dashed border-emerald-300 bg-emerald-50/30 p-4 mt-2">
                              <div className="sm:col-span-3">
                                <p className="text-sm font-semibold text-emerald-800">Thông tin người giám hộ</p>
                                <p className="text-xs text-slate-500 mt-0.5 font-medium">Bắt buộc cho trẻ dưới 15 tuổi.</p>
                              </div>
                              <label className="space-y-2 text-sm font-semibold text-slate-700">Họ tên người giám hộ <span className="text-red-500">*</span><input value={newProfile.guardianName} onChange={(e) => setNewProfile((value) => ({ ...value, guardianName: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 font-normal text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition" placeholder="Họ tên người giám hộ" /></label>
                              <label className="space-y-2 text-sm font-semibold text-slate-700">SĐT người giám hộ <span className="text-red-500">*</span><input type="tel" value={newProfile.guardianPhone} onChange={(e) => setNewProfile((value) => ({ ...value, guardianPhone: e.target.value.replace(/\D/g, "").slice(0, 11) }))} className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 font-normal text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition" placeholder="SĐT" /></label>
                              <label className="space-y-2 text-sm font-semibold text-slate-700">Quan hệ <span className="text-red-500">*</span><select value={newProfile.guardianRelationship} onChange={(e) => setNewProfile((value) => ({ ...value, guardianRelationship: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 font-normal text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition"><option value="">Chọn quan hệ</option><option value="FATHER">Cha (Bố)</option><option value="MOTHER">Mẹ</option><option value="GRANDPARENT">Ông / bà</option><option value="SIBLING">Anh / chị / em</option><option value="OTHER">Khác</option></select></label>
                            </div>
                          )}

                          <button type="button" disabled={pending} onClick={createProfile} className="rounded-lg bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60 sm:col-span-2 sm:justify-self-start shadow-sm hover:shadow active:scale-98">
                            {pending ? "Đang tạo..." : "Lưu hồ sơ"}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>{/* end LEFT */}

                {/* RIGHT: Sage Green Aside sidebar */}
                <aside className="h-full rounded-2xl border border-[#dce7cf] border-l-4 border-l-emerald-600 bg-[#f4f8ed] p-6 shadow-sm flex flex-col justify-between">
                  <div className="space-y-4 text-sm">
                    {/* Doctor / Specialty */}
                    {doctor && (
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          {choosesDoctor ? "Bác sĩ" : "Dịch vụ"}
                        </p>
                        <p className="mt-1 text-base font-bold text-slate-900 leading-snug">
                          {choosesDoctor ? getDoctorName(doctor) : specialtyService?.name || getDoctorName(doctor)}
                        </p>
                        <p className="mt-0.5 text-xs font-semibold text-emerald-700">{specialty}</p>
                      </div>
                    )}

                    {/* Health package */}
                    {isHealthPackage && healthPackage && (
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Gói khám</p>
                        <p className="mt-1 text-base font-bold text-slate-900 leading-snug">{healthPackage.name}</p>
                      </div>
                    )}

                    {/* Branch */}
                    {selectedBranchId && directory?.branches && (() => {
                      const branch = directory.branches.find((b: any) => b.id === selectedBranchId)
                      return branch ? (
                        <div className="pt-2 border-t border-[#dce7cf]/70">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Cơ sở</p>
                          <p className="mt-1 font-semibold text-slate-800 leading-snug">{branch.name}</p>
                          {branch.address && <p className="mt-1 text-xs text-slate-500 leading-relaxed">{branch.address}</p>}
                        </div>
                      ) : null
                    })()}

                    {/* Date & Time */}
                    {(date || time) && (
                      <div className="pt-2 border-t border-[#dce7cf]/70">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Thời gian</p>
                        <p className="mt-1 font-bold text-slate-900">
                          {time ? `${time}${slots.find((s) => s.startTime === time)?.endTime ? ` – ${slots.find((s) => s.startTime === time)?.endTime}` : ""}` : ""}
                        </p>
                        {date && (
                          <p className="text-xs text-slate-600 mt-0.5 font-medium">{formatDate(date, true)}</p>
                        )}
                      </div>
                    )}

                    {/* Estimated Room (if any) */}
                    {slots.find((s) => s.startTime === time)?.room?.name && (
                      <div className="pt-2 border-t border-[#dce7cf]/70">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Phòng dự kiến</p>
                        <p className="mt-1 font-semibold text-slate-800">
                          {slots.find((s) => s.startTime === time)?.room?.name}
                        </p>
                      </div>
                    )}

                    {/* Fee */}
                    <div className="pt-3 border-t border-[#dce7cf] flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-600">Phí khám</span>
                      <span className="text-lg font-black text-emerald-700">
                        {money(isHealthPackage ? Number(healthPackage?.price || 0) : specialtyService?.price ?? doctor?.consultationFee ?? 0)}
                      </span>
                    </div>
                  </div>
                </aside>
              </div>
            )}

            {step === 5 && isHealthPackage && healthPackage && <div className="mx-auto grid max-w-4xl gap-5 lg:grid-cols-[1fr_320px]"><section className="flex min-h-[430px] flex-col rounded-md border border-slate-200 bg-white p-7 sm:p-10"><div className="flex-1"><h2 className="text-lg font-semibold text-slate-950">Chọn phương thức thanh toán</h2><p className="mt-1 text-sm text-slate-500">Bạn sẽ được chuyển đến cổng MoMo để hoàn tất giao dịch.</p><div className="mt-6 grid gap-3 sm:grid-cols-2">{([["WALLET", "Ví MoMo", "Quét QR bằng ứng dụng MoMo", "MoMo"], ["ATM", "Thẻ ATM nội địa", "Thanh toán qua ngân hàng/Napas", "ATM"], ["CREDIT_CARD", "Visa/Mastercard/JCB", "Thanh toán bằng thẻ quốc tế", "CARD"]] as const).map(([value, label, description, badge]) => <button key={value} type="button" onClick={() => setPaymentMethod(value)} className={`flex min-h-24 items-center gap-3 rounded-md border p-4 text-left transition ${paymentMethod === value ? "border-pink-500 bg-pink-50/50 ring-1 ring-pink-500" : "border-slate-200 bg-white hover:border-slate-400"}`}><span className={`grid h-10 min-w-10 place-items-center rounded text-[10px] font-bold ${value === "WALLET" ? "bg-[#a50064] text-white" : value === "ATM" ? "bg-blue-50 text-blue-700" : "bg-slate-100 text-slate-700"}`}>{badge}</span><span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-slate-950">{label}</span><span className="mt-1 block text-xs leading-4 text-slate-500">{description}</span></span><span className={`h-5 w-5 rounded-full border-2 ${paymentMethod === value ? "border-pink-600 bg-pink-600 shadow-[inset_0_0_0_4px_white]" : "border-slate-400"}`} /></button>)}</div><div className="mt-7 w-full border border-slate-200 bg-slate-50 px-5 py-4 text-center"><p className="text-[10px] font-semibold uppercase tracking-[.14em] text-slate-400">Số tiền thanh toán</p><p className="mt-2 text-2xl font-semibold text-green-700">{money(Number(healthPackage.price))}</p></div></div><p className="mt-7 border-t border-slate-100 pt-4 text-center text-xs text-slate-400">Lịch khám được giữ tối đa 10 phút sau khi tạo yêu cầu thanh toán.</p></section><aside className="space-y-4"><section className="rounded-md border border-slate-200 bg-white p-5"><h2 className="border-b border-slate-200 pb-4 font-semibold text-slate-950">Chi tiết lịch hẹn</h2><dl className="mt-4 space-y-4 text-sm"><div className="flex justify-between gap-4"><dt className="text-slate-500">Gói khám</dt><dd className="max-w-[170px] text-right font-medium">{healthPackage.name}</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-500">Thời gian</dt><dd className="text-right font-medium">{healthPackageSchedule && healthPackageSlot ? `${formatTime(healthPackageSlot.startTime)} – ${formatTime(healthPackageSlot!.endTime)}` : "—"}<span className="block text-xs font-normal text-slate-400">{healthPackageSchedule ? formatDate(healthPackageSchedule.examDate) : "—"}</span></dd></div><div className="flex justify-between gap-4"><dt className="text-slate-500">Người bệnh</dt><dd className="max-w-[170px] text-right font-medium">{selectedProfile?.fullName || "—"}</dd></div><div className="flex items-end justify-between border-t border-slate-200 pt-4"><dt className="font-semibold">Tổng cộng</dt><dd className="text-lg font-bold text-green-700">{money(Number(healthPackage.price))}</dd></div></dl></section><section className="rounded-md border border-[#dce7cf] bg-[#f1f6eb] p-5"><h2 className="text-xs font-semibold uppercase tracking-wider text-green-800">Hướng dẫn thanh toán</h2><ol className="mt-3 list-inside list-decimal space-y-2 text-xs leading-5 text-slate-600"><li>Nhấn “Tiến hành thanh toán”.</li><li>Thanh toán trên cổng MoMo.</li><li>Chờ hệ thống xác nhận giao dịch.</li></ol></section></aside></div>}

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
                <section className="rounded-md border border-slate-200 bg-white p-5"><h2 className="border-b border-slate-200 pb-4 font-semibold text-slate-950">Chi tiết lịch hẹn</h2><dl className="mt-4 space-y-4 text-sm"><div className="flex justify-between gap-4"><dt className="text-slate-500">{choosesDoctor ? "Bác sĩ" : "Dịch vụ"}</dt><dd className="max-w-[170px] text-right font-medium">{choosesDoctor ? getDoctorName(doctor) : specialtyService?.name}</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-500">Thời gian</dt><dd className="text-right font-medium">{time}<span className="block text-xs font-normal text-slate-400">{formatDate(date)}</span></dd></div><div className="flex justify-between gap-4"><dt className="text-slate-500">Người bệnh</dt><dd className="max-w-[170px] text-right font-medium">{selectedProfile?.fullName || "—"}</dd></div><div className="flex items-end justify-between border-t border-slate-200 pt-4"><dt className="font-semibold">Tổng cộng</dt><dd className="text-lg font-bold text-green-700">{money(doctor.consultationFee)}</dd></div></dl></section>
                <section className="rounded-md border border-[#dce7cf] bg-[#f1f6eb] p-5"><h2 className="text-xs font-semibold uppercase tracking-wider text-green-800">Hướng dẫn thanh toán</h2><ol className="mt-3 list-inside list-decimal space-y-2 text-xs leading-5 text-slate-600"><li>Nhấn “Tiến hành thanh toán”.</li><li>Thanh toán trên cổng MoMo.</li><li>Chờ hệ thống xác nhận giao dịch.</li></ol></section>
              </aside>
            </div>}

            {step === 6 && <section className="py-10 text-center"><div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-pink-100 text-2xl font-black text-[#a50064]">MoMo</div><h1 className="mt-6 text-3xl font-bold">Đang chuyển đến MoMo</h1><p className="mt-2 text-slate-500">Lịch được giữ tối đa 10 phút và chỉ xác nhận sau khi backend nhận kết quả từ MoMo.</p><div className="mx-auto mt-7 max-w-lg rounded-2xl border border-amber-200 bg-amber-50 p-6"><p className="text-xs font-bold uppercase tracking-widest text-amber-700">Mã lịch tạm</p><p className="mt-2 break-all font-mono text-sm font-black">{ticket}</p></div><div className="mt-8 flex flex-wrap justify-center gap-3"><Link href="/" className="rounded-xl bg-slate-100 px-6 py-3 font-semibold">Trang chủ</Link>{paymentId && <button type="button" disabled={pending} onClick={retryMomoPayment} className="rounded-xl bg-[#a50064] px-6 py-3 font-bold text-white disabled:opacity-60">{pending ? "Đang kết nối..." : "Thử lại thanh toán MoMo"}</button>}<button type="button" disabled={pending} onClick={handleSimulatePayment} className="rounded-xl bg-emerald-600 px-6 py-3 font-bold text-white shadow-md transition hover:bg-emerald-700 disabled:opacity-60">{pending ? "Đang xử lý..." : "⚡ Xác nhận thanh toán Demo (Tức thì)"}</button></div></section>}
          </div>

          {step < 6 && (
            <footer className="flex items-center justify-between border-t border-slate-200 bg-white px-6 py-4 sm:px-9">
              <button
                type="button"
                disabled={step === 1 || pending}
                onClick={() => {
                  setError("");
                  if (isHealthPackage && step === 2) window.history.back();
                  else setStep((value) => value - 1);
                }}
                className="rounded-lg px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 disabled:invisible"
              >
                ← Quay lại
              </button>
              <div className="flex items-center gap-3">
                {step === 1 && !isAuthenticated && (
                  <Link href="/login?redirect=/dat-lich" className="text-sm font-semibold text-emerald-700 hover:underline">
                    Đăng nhập để tiếp tục
                  </Link>
                )}
                {step === 5 && (
                  <button
                    type="button"
                    disabled={pending}
                    onClick={handleSimulatePayment}
                    className="rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-amber-600 disabled:opacity-50"
                  >
                    {pending ? "Đang xử lý..." : "⚡ Thanh toán Demo"}
                  </button>
                )}
                <button
                  type="button"
                  disabled={pending || (step === 3 && !selectedProfileId) || (step === 2 && hasDoctorStep && !selectedDoctorSlotId)}
                  onClick={step === 5 ? submit : next}
                  className="rounded-xl bg-emerald-600 px-7 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50"
                >
                  {pending
                    ? "Đang xử lý..."
                    : step === 1
                      ? "Tiếp tục →"
                      : step === 4
                        ? "Xác nhận & Thanh toán →"
                        : step === 5
                          ? "Tiến hành thanh toán MoMo →"
                          : "Tiếp tục →"}
                </button>
              </div>
            </footer>
          )}
        </div>
      </div>
    </div>
  )
}

