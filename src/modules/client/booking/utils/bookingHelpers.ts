import {
  Heart,
  Sparkles,
  Wind,
  Eye,
  Activity,
  Baby,
  Pill,
  Brain,
  Stethoscope,
} from "lucide-react"
import type { PatientProfile, Doctor } from "../services/bookingService"

export type BookingFlow = "specialty" | "facility" | "health-package" | "online-consultation" | "doctor" | "after-hours" | "family" | "followup"

export const BOOKING_FLOWS: Array<{ id: BookingFlow; title: string; description: string; backendCode?: string }> = [
  { id: "specialty", title: "Khám theo chuyên khoa", description: "Chọn chuyên khoa, cơ sở và gói khám phù hợp.", backendCode: "SPECIALTY_EXAM" },
  { id: "followup", title: "Đặt lịch tái khám", description: "Tái khám theo lịch hẹn bác sĩ hoặc theo dõi định kỳ.", backendCode: "SPECIALTY_EXAM" },
  { id: "family", title: "Đặt khám gia đình", description: "Đặt lịch cho nhiều người thân và thanh toán gộp 1 lần.", backendCode: "FAMILY_BOOKING" },
  { id: "health-package", title: "Gói khám sức khỏe", description: "Chọn gói khám sức khỏe và lịch tiếp nhận của cơ sở." },
  { id: "doctor", title: "Khám với bác sĩ", description: "Chủ động chọn bác sĩ, dịch vụ và thời gian khám.", backendCode: "SPECIALTY_EXAM" },
  { id: "facility", title: "Đặt khám tại cơ sở", description: "Chọn cơ sở y tế, sau đó chọn chuyên khoa và gói khám.", backendCode: "SPECIALTY_EXAM" },
  { id: "online-consultation", title: "Tư vấn online", description: "Chọn bác sĩ để tư vấn trực tuyến theo khung giờ phù hợp.", backendCode: "CONSULTATION" },
  { id: "after-hours", title: "Khám ngoài giờ", description: "Chọn chuyên khoa và khung giờ ngoài giờ hành chính.", backendCode: "AFTER_HOURS" },
]

export const parseBookingFlow = (value: string | null): BookingFlow => {
  if (value === "consultation") return "online-consultation"
  if (value === "followup" || value === "re-exam" || value === "tai-kham") return "followup"
  return BOOKING_FLOWS.some((item) => item.id === value) ? (value as BookingFlow) : "specialty"
}

export const formatDate = (value: string, full = false) => {
  const dateOnly = value.slice(0, 10)
  const parsed = new Date(`${dateOnly}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) return "Ngày chưa xác định"
  return new Intl.DateTimeFormat("vi-VN", full
    ? { weekday: "long", day: "2-digit", month: "long", year: "numeric" }
    : { weekday: "short", day: "2-digit", month: "2-digit" },
  ).format(parsed)
}

export const money = (value: number) => new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(value)

export const formatTime = (value: string) => (value.includes("T") ? value.slice(11, 16) : value.slice(0, 5))

export const isSelfProfile = (profile: PatientProfile) => profile.isMainProfile || profile.relationshipToAccount === "SELF"

export const ageFromDob = (dob?: string | Date | null): number | null => {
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

export const isMinor = (dob?: string | Date | null, limit = 15): boolean => {
  if (!dob) return false
  const d = dob instanceof Date ? dob : new Date(dob)
  if (Number.isNaN(d.getTime())) return false
  const ageDiffMs = Date.now() - d.getTime()
  return Math.abs(new Date(ageDiffMs).getUTCFullYear() - 1970) < limit
}

export const isAuthenticationError = (message?: string | null) =>
  Boolean(message && /token|jwt|phiên đăng nhập|unauthorized|auth_required|đăng nhập/i.test(message))

export const receptionPlaceholder = (branchId: string, specialtyID: string, specialtyName: string): Doctor => ({
  id: "",
  branchId,
  displayName: "Tiếp nhận chuyên khoa",
  firstName: "",
  lastName: "",
  email: "",
  bio: "",
  specialtyID,
  specialtyName,
  experienceYears: null,
  consultationFee: 0,
  avatarUrl: "",
})

export const getDoctorName = (doc?: Doctor | null) => {
  if (!doc) return ""
  return doc.displayName.startsWith("BS") || doc.displayName.startsWith("Bác sĩ") ? doc.displayName : `BS. ${doc.displayName}`
}

export const getDetailedDate = (value: string) => {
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
    month,
  }
}

export const getSpecialtyConfig = (name: string) => {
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
