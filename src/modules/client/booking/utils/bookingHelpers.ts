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
import type { PatientProfile, Doctor, TimeSlot, BookingPreferences } from "../models/booking.model"

export type BookingFlow = "specialty" | "health-package" | "online-consultation" | "doctor" | "after-hours" | "family" | "followup"

export function bookingSelectionHref(selection: {
  bookingMethodCode: string; branchId: string; specialtyId?: string; doctorId: string;
  servicePackageId?: string; date: string; startTime: string; slotId: string;
}): string {
  const flows: Record<string, BookingFlow> = { CONSULTATION: "doctor", ONLINE_CONSULTATION: "online-consultation", SPECIALTY_EXAM: "specialty", AFTER_HOURS: "after-hours" }
  const type = flows[selection.bookingMethodCode]
  if (!type) return "/dat-lich"
  const params = new URLSearchParams({ type, branch: selection.branchId, doctor: selection.doctorId,
    date: selection.date.slice(0, 10), time: selection.startTime, slotId: selection.slotId })
  if (selection.specialtyId) params.set("specialty", selection.specialtyId)
  if (selection.servicePackageId) params.set("service", selection.servicePackageId)
  return "/dat-lich?" + params
}

export function findAvailableBookingSlot(slots: TimeSlot[], time: string, doctorId?: string, slotId?: string) {
  const slot = slots.find(item => item.startTime === time && item.isAvailable)
  const doctor = slot?.availableDoctors?.find(item => (item.remainingSlots ?? 0) > 0
    && (!doctorId || item.id === doctorId) && (!slotId || String(item.slotId) === slotId))
  return slot && doctor ? { slot, doctor } : null
}

export function timeRangesOverlap(start: string | null | undefined, end: string | null | undefined, otherStart: string | null | undefined, otherEnd: string | null | undefined): boolean {
  if (!start || !end || !otherStart || !otherEnd) return false
  const clock = (value: string) => value.includes('T') ? value.slice(11, 16) : value.slice(0, 5)
  return clock(start) < clock(otherEnd) && clock(end) > clock(otherStart)
}

function appendBookingPreferences(params: URLSearchParams, preferences?: BookingPreferences) {
  if (preferences?.date) params.set("date", preferences.date)
  if (preferences?.period) params.set("period", preferences.period)
  if (preferences?.startTime) params.set("time", preferences.startTime)
}

export function packageBookingHref(methodCode: string | undefined, service: string, branch?: string, specialty?: string, preferences?: BookingPreferences): string {
  const type = methodCode === "SPECIALTY_EXAM" ? "specialty" : methodCode === "AFTER_HOURS" ? "after-hours" : methodCode === "HEALTH_PACKAGE" ? "health-package" : undefined
  if (!type) return `/dich-vu/${encodeURIComponent(service)}`
  const params = new URLSearchParams({ type, [type === "health-package" ? "package" : "service"]: service })
  if (branch) params.set("branch", branch)
  if (specialty && type !== "health-package") params.set("specialty", specialty)
  appendBookingPreferences(params, preferences)
  return `/dat-lich?${params}`
}

export function doctorBookingHref(doctorId: string, branchId?: string, methodCode: 'CONSULTATION' | 'ONLINE_CONSULTATION' = 'CONSULTATION', preferences?: BookingPreferences): string {
  const params = new URLSearchParams({ type: methodCode === 'ONLINE_CONSULTATION' ? 'online-consultation' : 'doctor', doctor: doctorId })
  if (branchId) params.set("branch", branchId)
  appendBookingPreferences(params, preferences)
  return `/dat-lich?${params}`
}

export const BOOKING_FLOWS: Array<{ id: BookingFlow; title: string; description: string }> = [
  { id: "specialty", title: "Khám theo chuyên khoa", description: "Chọn chuyên khoa, cơ sở và gói khám phù hợp." },
  { id: "followup", title: "Đặt lịch tái khám", description: "Tái khám theo lịch hẹn bác sĩ hoặc theo dõi định kỳ." },
  { id: "family", title: "Đặt khám gia đình", description: "Đặt lịch cho nhiều người thân và thanh toán gộp 1 lần." },
  { id: "health-package", title: "Gói khám sức khỏe", description: "Chọn gói khám sức khỏe và lịch tiếp nhận của cơ sở." },
  { id: "doctor", title: "Khám với bác sĩ", description: "Chủ động chọn bác sĩ và thời gian khám." },
  { id: "online-consultation", title: "Tư vấn online", description: "Chọn bác sĩ để tư vấn trực tuyến theo khung giờ phù hợp." },
  { id: "after-hours", title: "Khám ngoài giờ", description: "Chọn chuyên khoa và khung giờ khám thứ Bảy, Chủ nhật." },
]

export const parseBookingFlow = (value: string | null, doctor?: string | null): BookingFlow => {
  if (!value && doctor) return "doctor"
  if (value === "consultation") return "online-consultation"
  if (value === "followup" || value === "re-exam" || value === "tai-kham") return "followup"
  return BOOKING_FLOWS.some((item) => item.id === value) ? (value as BookingFlow) : "specialty"
}

export function bookingSubtotal(
  bookingMethodCode: string | undefined,
  doctor: Pick<Doctor, "consultationFee" | "onlineConsultationFee"> | null,
  servicePackage: { price?: number | string | null } | null,
): number {
  const price = bookingMethodCode === "ONLINE_CONSULTATION"
    ? doctor?.onlineConsultationFee ?? doctor?.consultationFee
    : bookingMethodCode === "CONSULTATION"
      ? doctor?.consultationFee
      : servicePackage?.price
  return Number(price ?? 0)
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

const DEFAULT_PACKAGE_IMAGES = [
  "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=500&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1579154204601-01588f351e67?w=500&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=500&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?w=500&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=500&auto=format&fit=crop&q=80",
]

export const getPackageImage = (imageUrl?: string | null, keyString?: string) => {
  if (imageUrl && imageUrl.trim()) return imageUrl
  const hash = (keyString || "pkg").split("").reduce((acc, char) => acc + char.charCodeAt(0), 0)
  return DEFAULT_PACKAGE_IMAGES[hash % DEFAULT_PACKAGE_IMAGES.length]
}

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
