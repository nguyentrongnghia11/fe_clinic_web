"use client"

import React, { useState, useEffect, useMemo } from "react"
import {
  Stethoscope,
  MapPin,
  Clock,
  Check,
  ChevronRight,
  ChevronLeft,
  Calendar,
  X,
  Info,
  Activity,
  Sun,
  Sunset,
  Lock,
  Compass,
  Eye,
  Baby,
  Wind,
  Zap,
  Heart,
  Sparkles,
  Smile,
  Search,
  RotateCcw,
} from "lucide-react"
import type { Doctor, SpecialtyService, TimeSlot as Slot } from "../../services/bookingService"
import { formatDate, money, getDoctorName } from "../../utils/bookingHelpers"
import { calculateBranchDistances } from "../../utils/locationDistanceHelper"
import CalendarPickerModal from "../modals/CalendarPickerModal"
import FollowupBanner from "../FollowupBanner"
import SmartSymptomSearch from "../SmartSymptomSearch"
import { useBookingModalStore } from "../../stores/bookingModal.store"

const POPULAR_SYMPTOM_CHIPS = [
  { label: "Ợ chua, dạ dày", keyword: "ợ chua" },
  { label: "Đau tức ngực", keyword: "đau ngực" },
  { label: "Đau khớp gối", keyword: "khớp" },
  { label: "Đau nửa đầu", keyword: "đau đầu" },
  { label: "Mẩn ngứa da", keyword: "mẩn ngứa" },
  { label: "Bé sốt, ho", keyword: "bé sốt" },
  { label: "Mờ mắt", keyword: "mắt" },
  { label: "Khám phụ khoa", keyword: "phụ khoa" },
]

const SYMPTOM_DICTIONARY = [
  { keywords: ["ợ chua", "o chua", "dạ dày", "da day", "trào ngược", "trao nguoc", "tiêu hóa", "đau bụng", "gan", "mật"], specialtyKeyword: "tiêu hóa" },
  { keywords: ["đau ngực", "dau nguc", "tức ngực", "tuc nguc", "tim", "huyết áp", "hồi hộp"], specialtyKeyword: "tim" },
  { keywords: ["khớp", "khop", "gối", "lưng", "xương", "cột sống", "chấn thương", "chỉnh hình"], specialtyKeyword: "khớp" },
  { keywords: ["mẩn ngứa", "man ngua", "dị ứng", "mụn", "da", "viêm da", "rụng tóc"], specialtyKeyword: "da" },
  { keywords: ["đau đầu", "dau dau", "chóng mặt", "mất ngủ", "thần kinh", "tiền đình"], specialtyKeyword: "thần kinh" },
  { keywords: ["phụ khoa", "thai", "sản", "kinh nguyệt"], specialtyKeyword: "sản" },
  { keywords: ["bé sốt", "trẻ em", "nhi", "biếng ăn", "sốt ở bé"], specialtyKeyword: "nhi" },
  { keywords: ["ho", "sốt", "họng", "tai", "mũi", "xoang"], specialtyKeyword: "tai" },
  { keywords: ["mờ mắt", "mắt", "nhức mắt", "cận thị"], specialtyKeyword: "mắt" },
  { keywords: ["hô hấp", "phổi", "khó thở"], specialtyKeyword: "hô hấp" },
  { keywords: ["răng", "hàm", "mặt"], specialtyKeyword: "răng" },
]

const getSpecialtyIcon = (name: string) => {
  const lower = (name || "").toLowerCase()
  if (lower.includes("da liễu") || lower.includes("da")) return Sparkles
  if (lower.includes("hô hấp") || lower.includes("phổi")) return Wind
  if (lower.includes("mắt")) return Eye
  if (lower.includes("răng") || lower.includes("hàm") || lower.includes("mặt")) return Smile
  if (lower.includes("tim")) return Heart
  if (lower.includes("nhi")) return Baby
  if (lower.includes("thần kinh") || lower.includes("não")) return Zap
  if (lower.includes("tai") || lower.includes("mũi") || lower.includes("họng")) return Activity
  if (lower.includes("chấn thương") || lower.includes("xương") || lower.includes("khớp") || lower.includes("chỉnh hình")) return Activity
  if (lower.includes("sản") || lower.includes("phụ")) return Heart
  if (lower.includes("tiêu hóa") || lower.includes("dạ dày") || lower.includes("gan") || lower.includes("mật")) return Activity
  if (lower.includes("ngoại")) return Activity
  return Stethoscope
}

export interface Step1ExactImageLayoutProps {
  specialty: string
  selectedSpecialtyId: string
  specialtyList: Array<{ id: string | number; name: string }>
  chooseSpecialty: (id: string, name: string) => void
  selectedBranchId: string
  appointmentBranches: any[]
  chooseBranch: (branchId: string) => void
  branchName: (branchId: string) => string
  directory: any
  specialtyServices: SpecialtyService[]
  visibleSpecialtyServices: SpecialtyService[]
  specialtyService: SpecialtyService | null
  setSpecialtyService: (srv: SpecialtyService | null) => void
  monthIndex: number
  setMonthIndex: React.Dispatch<React.SetStateAction<number>>
  availableMonths: Array<{ label: string; year: number; month: number }>
  activeMonth?: { label: string; year: number; month: number }
  calendarGrid: Array<{ dateStr: string; dayNum: number } | null>
  dates: string[]
  date: string
  chooseDate: (dateStr: string) => void
  todayStr: string
  slots: Slot[]
  time: string
  selectTimeSlot: (timeStr: string) => void
  doctor: Doctor | null
  setDoctor: React.Dispatch<React.SetStateAction<Doctor | null>>
  availableDoctors: Array<{ doctor: Doctor; slotId: string }>
  selectedDoctorSlotId: string
  setSelectedDoctorSlotId: (slotId: string) => void

  // Smart UX & Follow-up Props
  isFollowupMode?: boolean
  followupDiagnosis?: string
  followupLastVisitDate?: string
  activeProfile?: any

  // Doctor flow props
  bookingFlow?: string
  choosesDoctor?: boolean
  doctors?: Doctor[]
  filteredDoctors?: Doctor[]
  chooseDoctor?: (doc: Doctor) => void
  loadingDoctors?: boolean

  // Health package props
  isHealthPackage?: boolean
  healthPackage?: any
  facilityPackages?: any[]
  onSelectHealthPackage?: (pkg: any) => void
}

export type Step1ServiceSelectionProps = Step1ExactImageLayoutProps

export default function Step1ServiceSelection({
  specialty,
  selectedSpecialtyId,
  specialtyList,
  chooseSpecialty,
  selectedBranchId,
  appointmentBranches,
  chooseBranch,
  branchName,
  directory,
  specialtyServices,
  visibleSpecialtyServices,
  specialtyService,
  setSpecialtyService,
  dates,
  date,
  chooseDate,
  todayStr,
  slots,
  time,
  selectTimeSlot,
  doctor,
  setDoctor,
  availableDoctors,
  selectedDoctorSlotId,
  setSelectedDoctorSlotId,
  isFollowupMode = false,
  followupDiagnosis,
  followupLastVisitDate,
  activeProfile,
  bookingFlow,
  choosesDoctor,
  doctors = [],
  filteredDoctors = [],
  chooseDoctor,
  loadingDoctors = false,
  isHealthPackage: isHealthPackageProp = false,
  healthPackage = null,
  facilityPackages = [],
  onSelectHealthPackage,
}: Step1ExactImageLayoutProps) {
  const { openFollowupModal } = useBookingModalStore()
  const [openSpecialtyModal, setOpenSpecialtyModal] = useState(false)
  const [openBranchModal, setOpenBranchModal] = useState(false)
  const [specialtySearch, setSpecialtySearch] = useState("")
  const [showCalendarModal, setShowCalendarModal] = useState(false)

  // Chỉ hiển thị các ngày khả dụng (có lịch khám thực tế), không hiển thị ngày không khả dụng
  const displayDates = React.useMemo(() => {
    if (!dates || dates.length === 0) return []

    const days = ["CN", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"]
    const now = new Date()
    const fallbackToday = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`
    const today = todayStr || fallbackToday

    // Lọc ngày từ hôm nay trở đi, loại bỏ trùng lặp và sắp xếp tăng dần theo thời gian
    const uniqueAvailableDates = Array.from(
      new Set(dates.map((dt) => dt.slice(0, 10)))
    )
      .filter((dateStr) => dateStr >= today)
      .sort()

    // Lấy tối đa 6 ngày khả dụng gần nhất
    const visibleDates = uniqueAvailableDates.slice(0, 6)

    return visibleDates.map((dateStr) => {
      const [yyyy, mm, dd] = dateStr.split("-").map(Number)
      const d = new Date(yyyy, mm - 1, dd)
      const isToday = dateStr === today
      const dayLabel = isToday ? "Hôm nay" : days[d.getDay()]
      const dateLabel = `${String(dd).padStart(2, "0")}/${String(mm).padStart(2, "0")}`

      return {
        dateStr,
        dayLabel,
        dateLabel,
        isToday,
        hasSchedule: true,
      }
    })
  }, [dates, todayStr])

  // Tự động chọn ngày khả dụng đầu tiên nếu chưa chọn ngày hoặc ngày đang chọn không có lịch
  useEffect(() => {
    if (displayDates.length > 0) {
      const isCurrentDateValid = date && dates.some((dt) => dt.slice(0, 10) === date)
      if (!isCurrentDateValid) {
        chooseDate(displayDates[0].dateStr)
      }
    }
  }, [displayDates, date, dates, chooseDate])

  const isOtherDateSelected = Boolean(
    date && !displayDates.some((d) => d.dateStr === date)
  )

  const [viewDate, setViewDate] = useState(() => {
    if (date) {
      const parsed = new Date(`${date.slice(0, 10)}T00:00:00`)
      if (!Number.isNaN(parsed.getTime())) return parsed
    }
    return new Date()
  })

  // Tự động đồng bộ tháng hiển thị khi ngày được chọn thay đổi
  useEffect(() => {
    if (date) {
      const parsed = new Date(`${date.slice(0, 10)}T00:00:00`)
      if (!Number.isNaN(parsed.getTime())) {
        setViewDate((prev) => {
          if (prev.getFullYear() === parsed.getFullYear() && prev.getMonth() === parsed.getMonth()) {
            return prev
          }
          return parsed
        })
      }
    }
  }, [date])

  const viewYear = viewDate.getFullYear()
  const viewMonth = viewDate.getMonth()
  const monthLabel = `Tháng ${viewMonth + 1}, ${viewYear}`

  // Tính toán các ô ngày cho tháng hiện tại (không bao giờ bị rỗng)
  const monthCalendarGrid = React.useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1)
    let startDayOfWeek = firstDay.getDay()
    // Đưa Chủ Nhật (0) về cuối tuần (6), Thứ 2 về 0
    startDayOfWeek = startDayOfWeek === 0 ? 6 : startDayOfWeek - 1
    const numDays = new Date(viewYear, viewMonth + 1, 0).getDate()

    const cells: Array<{ dateStr: string; dayNum: number } | null> = []
    for (let i = 0; i < startDayOfWeek; i++) {
      cells.push(null)
    }
    for (let day = 1; day <= numDays; day++) {
      const mStr = String(viewMonth + 1).padStart(2, "0")
      const dStr = String(day).padStart(2, "0")
      cells.push({ dateStr: `${viewYear}-${mStr}-${dStr}`, dayNum: day })
    }
    return cells
  }, [viewYear, viewMonth])

  // Tìm kiếm thông minh: hỗ trợ cả tìm theo tên chuyên khoa VÀ theo triệu chứng
  const filteredSpecialties = React.useMemo(() => {
    const q = specialtySearch.trim().toLowerCase()
    if (!q) return specialtyList

    // 1. Tìm các chuyên khoa khớp theo từ điển triệu chứng
    const matchedSymptomSpecialtyNames = new Set<string>()
    SYMPTOM_DICTIONARY.forEach((mapping) => {
      const match = mapping.keywords.some((kw) => kw.includes(q) || q.includes(kw))
      if (match) {
        specialtyList.forEach((s) => {
          if (s.name.toLowerCase().includes(mapping.specialtyKeyword)) {
            matchedSymptomSpecialtyNames.add(s.name)
          }
        })
      }
    })

    const symptomMatches: typeof specialtyList = []
    const directMatches: typeof specialtyList = []

    specialtyList.forEach((s) => {
      const nameLower = s.name.toLowerCase()
      if (matchedSymptomSpecialtyNames.has(s.name)) {
        symptomMatches.push(s)
      } else if (nameLower.includes(q)) {
        directMatches.push(s)
      }
    })

    if (symptomMatches.length > 0) {
      return [...symptomMatches, ...directMatches]
    }
    return directMatches
  }, [specialtyList, specialtySearch])

  // Khử trùng lặp và tổng hợp các khung giờ trùng lặp (ví dụ nhiều bác sĩ cùng trực 08:00 - 08:30)
  const uniqueSlots = useMemo(() => {
    if (!slots || slots.length === 0) return []
    const map = new Map<string, (typeof slots)[number]>()
    for (const s of slots) {
      const key = `${s.startTime}-${s.endTime}`
      if (!map.has(key)) {
        map.set(key, { ...s })
      } else {
        const existing = map.get(key)!
        existing.capacity = (existing.capacity || 0) + (s.capacity || 0)
        existing.occupiedCount = (existing.occupiedCount || 0) + (s.occupiedCount || 0)
        existing.remainingCapacity = (existing.remainingCapacity || 0) + (s.remainingCapacity || 0)
        if ((existing.remainingCapacity || 0) <= 0 && (s.remainingCapacity || 0) > 0) {
          existing.id = s.id
          existing.doctorSlotId = s.doctorSlotId || s.id
        }
      }
    }
    return Array.from(map.values()).sort((a, b) => a.startTime.localeCompare(b.startTime))
  }, [slots])

  const morningSlots = uniqueSlots.filter((s) => Number(s.startTime.slice(0, 2)) < 12)
  const afternoonSlots = uniqueSlots.filter((s) => Number(s.startTime.slice(0, 2)) >= 12)

  // Current branch address
  const branchAddress = selectedBranchId
    ? directory?.branches?.find((b: any) => b.id === selectedBranchId)?.address ||
    appointmentBranches.find((b: any) => b.id === selectedBranchId)?.address ||
    ""
    : ""

  // Profile age and gender for demographic recommendations:
  const profileAge = useMemo(() => {
    if (!activeProfile?.dateOfBirth) return null
    const dob = new Date(activeProfile.dateOfBirth)
    if (Number.isNaN(dob.getTime())) return null
    return Math.abs(new Date(Date.now() - dob.getTime()).getUTCFullYear() - 1970)
  }, [activeProfile?.dateOfBirth])

  const profileGender = activeProfile?.gender || ""

  // Location intelligence: calculate real Haversine distance from profile address or GPS
  const [customUserCoord, setCustomUserCoord] = useState<{ lat: number; lng: number } | null>(null)
  const [gpsLoading, setGpsLoading] = useState(false)
  const [gpsMessage, setGpsMessage] = useState("")

  const branchDistanceAnalysis = useMemo(() => {
    return calculateBranchDistances(activeProfile, appointmentBranches, customUserCoord)
  }, [activeProfile, appointmentBranches, customUserCoord])

  const nearestBranchId = branchDistanceAnalysis.nearestBranchId
  const distancesMap = branchDistanceAnalysis.distancesMap
  const patientDistrict = branchDistanceAnalysis.patientDistrict

  // Data-Driven Golden Slot Congestion Analysis:
  // Đánh giá mật độ lấp đầy thực tế từ bảng ScheduleSlot (occupiedCount / capacity)
  const slotCongestionAnalysis = useMemo(() => {
    if (!uniqueSlots || uniqueSlots.length === 0) {
      return {
        goldSlotIds: new Set<string>(),
        getDensityLevel: (_slot: any): "low" | "normal" | "high" | "full" => "normal",
      }
    }

    // Lọc các slot chưa đầy
    const available = uniqueSlots.filter((s) => s.remainingCapacity > 0)

    // Sắp xếp theo tỷ lệ lấp đầy tăng dần (slot vắng nhất lên trước) và remainingCapacity giảm dần
    const sorted = [...available].sort((a, b) => {
      const loadA = a.occupiedCount / (a.capacity || 1)
      const loadB = b.occupiedCount / (b.capacity || 1)
      if (loadA !== loadB) return loadA - loadB
      return b.remainingCapacity - a.remainingCapacity
    })

    // Tiêu chí Giờ vàng ít chờ (Data-Driven):
    // 1. Tỷ lệ lấp đầy <= 35% (trống trên 65% số chỗ)
    // 2. HOẶC là 2 slot có số lượt đặt thấp nhất trong ngày (occupiedCount <= 1 và remainingCapacity >= 2)
    const goldIds = new Set<string>()
    sorted.forEach((slot, index) => {
      const load = slot.occupiedCount / (slot.capacity || 1)
      if (load <= 0.35 || (index < 2 && slot.occupiedCount <= 1 && slot.remainingCapacity >= 2)) {
        goldIds.add(slot.id)
      }
    })

    const getDensityLevel = (slot: any): "low" | "normal" | "high" | "full" => {
      if (slot.remainingCapacity <= 0) return "full"
      const load = slot.occupiedCount / (slot.capacity || 1)
      if (goldIds.has(slot.id) || load <= 0.35) return "low"
      if (load > 0.75 || slot.remainingCapacity <= 1) return "high"
      return "normal"
    }

    return { goldSlotIds: goldIds, getDensityLevel }
  }, [uniqueSlots])

  // Progressive disclosure stages:
  const isDoctorFlow = bookingFlow === "doctor" || Boolean(choosesDoctor)
  const isHealthPackage = bookingFlow === "health-package" || Boolean(isHealthPackageProp)

  const isStage1Complete = isHealthPackage
    ? Boolean(selectedBranchId)
    : isDoctorFlow
      ? Boolean(doctor || (selectedSpecialtyId && selectedBranchId))
      : Boolean(selectedSpecialtyId && selectedBranchId)

  const isStage2Complete = isHealthPackage
    ? isStage1Complete && Boolean(healthPackage)
    : isDoctorFlow
      ? Boolean(doctor)
      : isStage1Complete && Boolean(specialtyService)

  const isStage3Complete = isStage2Complete && Boolean(date)
  const isStage4Complete = isStage3Complete && Boolean(time)

  // Danh sách bác sĩ hiển thị ở Khối 2 (khi là flow khám bác sĩ)
  const doctorsForSelection = useMemo(() => {
    if (!isDoctorFlow) return []
    let list = filteredDoctors && filteredDoctors.length > 0 ? filteredDoctors : doctors
    if (selectedSpecialtyId) {
      const bySpec = list.filter((d) => String(d.specialtyID) === String(selectedSpecialtyId))
      if (bySpec.length > 0) list = bySpec
    }
    if (selectedBranchId) {
      const byBranch = list.filter((d) => String(d.branchId) === String(selectedBranchId))
      if (byBranch.length > 0) list = byBranch
    }
    return list
  }, [isDoctorFlow, doctors, filteredDoctors, selectedSpecialtyId, selectedBranchId])

  const activeSlotDoctor = useMemo(() => {
    if (!time || !slots || slots.length === 0) return null
    const matched = slots.find((s) => s.startTime === time)
    if (matched?.doctor && matched.doctor.id) {
      return matched.doctor
    }
    return null
  }, [time, slots])

  const effectiveDoctor = activeSlotDoctor || doctor

  const currentSlotDoctors = useMemo(() => {
    if (!time || !slots || slots.length === 0) return []
    const matched = slots.find((s) => s.startTime === time)
    if (matched?.availableDoctors && matched.availableDoctors.length > 0) {
      return matched.availableDoctors
    }
    if (matched?.doctor && matched.doctor.id) {
      return [
        {
          id: matched.doctor.id,
          slotId: matched.doctorSlotId || matched.id,
          displayName: matched.doctor.displayName || (matched.doctor as any).fullName,
          fullName: (matched.doctor as any).fullName || matched.doctor.displayName,
          academicRank: (matched.doctor as any).academicRank,
          avatarUrl: matched.doctor.avatarUrl,
          experienceYears: matched.doctor.experienceYears,
          consultationFee: matched.doctor.consultationFee,
        },
      ]
    }
    if (doctor && doctor.id && doctor.displayName !== "Tiếp nhận chuyên khoa") {
      return [
        {
          id: doctor.id,
          slotId: selectedDoctorSlotId || "",
          displayName: doctor.displayName,
          fullName: (doctor as any).fullName || doctor.displayName,
          academicRank: (doctor as any).academicRank,
          avatarUrl: doctor.avatarUrl,
          experienceYears: doctor.experienceYears,
          consultationFee: doctor.consultationFee,
        },
      ]
    }
    return []
  }, [time, slots, doctor, selectedDoctorSlotId])

  return (
    <div className="space-y-4">
      {/* 1. NẾU LÀ LUỒNG TÁI KHÁM: HIỂN THỊ BANNER TÁI KHÁM ĐẶC QUYỀN */}
      {isFollowupMode && doctor && (
        <FollowupBanner
          doctor={doctor}
          branchName={branchName(selectedBranchId)}
          diagnosis={followupDiagnosis}
          lastVisitDate={followupLastVisitDate}
        />
      )}

      {isFollowupMode && !doctor && (
        <div className="p-5 sm:p-6 rounded-lg border border-dashed border-slate-300 bg-slate-50/50 text-center">
          <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-600 mx-auto flex items-center justify-center mb-2.5 border border-slate-200">
            <RotateCcw className="w-4 h-4 text-slate-600" />
          </div>
          <h4 className="text-sm sm:text-base font-bold text-slate-900">
            Chọn ca khám đã hoàn thành để đặt lịch tái khám
          </h4>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto leading-relaxed">
            Hệ thống cần biết bạn muốn tái khám cho ca khám hoặc chuyên khoa nào đã khám xong tại VitaCare để bác sĩ chuẩn bị phác đồ.
          </p>
          <button
            type="button"
            onClick={() => openFollowupModal()}
            className="mt-3.5 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Mở danh sách ca khám đã xong</span>
          </button>
        </div>
      )}

      {/* 2. CHUYÊN KHOA ĐÃ ĐƯỢC CHUYỂN VÀO TRONG MODAL ĐỂ GIAO DIỆN NGOÀI GỌN GÀNG */}



      {/* ========================================================================= */}
      {/* KHỐI 1: CHUYÊN KHOA & CƠ SỞ Y TẾ THĂM KHÁM                                */}
      {/* ========================================================================= */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
              1
            </span>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              {isHealthPackage ? "Cơ sở y tế & Hình thức khám" : "Chuyên khoa & Cơ sở y tế thăm khám"}
            </h3>
          </div>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          {/* CARD 1: CHUYÊN KHOA HOẶC HÌNH THỨC GÓI KHÁM */}
          {isHealthPackage ? (
            <div className="relative flex items-center justify-between p-3 rounded-lg border border-emerald-500 bg-white shadow-xs">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                  <Activity className="h-4 w-4 stroke-[2]" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400">
                    Hình thức đặt khám
                  </span>
                  <span className="block text-xs font-bold text-slate-900 truncate mt-0.5">
                    Gói khám sức khỏe toàn diện
                  </span>
                  <span className="block text-[10px] text-emerald-700 font-medium truncate">
                    Tầm soát chuyên sâu & xét nghiệm đa dịch vụ
                  </span>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-[9px] font-extrabold uppercase text-emerald-800 bg-emerald-100/90 px-2 py-0.5 rounded-md border border-emerald-200">
                Gói khám
              </span>
            </div>
          ) : (
            <div
              onClick={() => setOpenSpecialtyModal(true)}
              className={`relative flex items-center justify-between p-3 rounded-lg transition-all cursor-pointer group ${specialty ? "border border-emerald-500 bg-white shadow-xs" : "border border-slate-200 bg-white hover:border-slate-300"
                }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className={`flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-lg ${specialty ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                  <Stethoscope className="h-4 w-4 stroke-[2]" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400">
                    Chuyên khoa khám bệnh
                  </span>
                  <span className="block text-xs font-bold text-slate-900 truncate mt-0.5">
                    {specialty || "Chọn chuyên khoa"}
                  </span>
                  <span className="block text-[10px] text-slate-400 truncate">
                    {specialty ? "Nhấn để đổi chuyên khoa" : "Nhấn để chọn chuyên khoa"}
                  </span>
                </div>
              </div>
              <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0 ml-1.5 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
            </div>
          )}

          {/* CARD 2: CƠ SỞ Y TẾ */}
          {(() => {
            const currentBranchName = (selectedBranchId && branchName(selectedBranchId)) || ""
            const isBranchSelected = Boolean(selectedBranchId && currentBranchName)

            return (
              <div
                onClick={() => setOpenBranchModal(true)}
                className={`relative flex items-center justify-between p-3 rounded-lg transition-all cursor-pointer group ${
                  isBranchSelected
                    ? "border border-emerald-500 bg-white shadow-xs"
                    : "border border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-lg ${
                      isBranchSelected
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    <MapPin className="h-4 w-4 stroke-[2]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400">
                        Cơ sở y tế thăm khám
                      </span>
                      {isBranchSelected && nearestBranchId && selectedBranchId === nearestBranchId && distancesMap[selectedBranchId]?.formattedDistance && (
                        <span className="rounded-full bg-emerald-100 border border-emerald-300/80 px-1.5 py-0.2 text-[8px] font-extrabold text-emerald-800 shadow-2xs">
                          📍 Gần bạn nhất ({distancesMap[selectedBranchId].formattedDistance})
                        </span>
                      )}
                      {isBranchSelected && selectedBranchId !== nearestBranchId && distancesMap[selectedBranchId]?.formattedDistance && (
                        <span className="rounded-full bg-slate-100 border border-slate-200 px-1.5 py-0.2 text-[8px] font-semibold text-slate-600">
                          Cách {distancesMap[selectedBranchId].formattedDistance}
                        </span>
                      )}
                    </div>
                    <span className="block text-xs font-bold text-slate-900 truncate mt-0.5">
                      {currentBranchName || "Chọn cơ sở y tế"}
                    </span>
                    <span className="block text-[10px] text-slate-400 truncate">
                      {isBranchSelected
                        ? branchAddress || "Nhấn để đổi cơ sở"
                        : "Nhấn để chọn cơ sở y tế"}
                    </span>
                  </div>
                </div>
                <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0 ml-1.5 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
              </div>
            )
          })()}
        </div>


      </div>

      {/* ========================================================================= */}
      {/* KHỐI 2: CHỌN BÁC SĨ PHỤ TRÁCH HOẶC GÓI DỊCH VỤ KHÁM                       */}
      {/* ========================================================================= */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
              2
            </span>
            <h3
              className={`text-xs font-bold uppercase tracking-wider ${isStage1Complete ? "text-slate-700" : "text-slate-400"
                }`}
            >
              {isHealthPackage ? "Chọn gói khám sức khỏe" : isDoctorFlow ? "Chọn bác sĩ phụ trách" : "Chọn gói dịch vụ khám"}{" "}
              <span className={isStage1Complete ? "text-red-500" : "text-slate-400"}>*</span>
            </h3>
          </div>
          {!isStage1Complete ? (
            <span className="inline-flex items-center gap-1 text-[10px] text-slate-400 font-medium">
              <Lock className="w-2.5 h-2.5 text-slate-400" />
              {isHealthPackage ? "Chờ chọn cơ sở y tế" : "Chờ chọn chuyên khoa & cơ sở"}
            </span>
          ) : (
            <span className="text-xs text-slate-400 font-medium">
              {isHealthPackage
                ? `${(facilityPackages || []).length} gói khả dụng`
                : isDoctorFlow
                  ? `${doctorsForSelection.length} bác sĩ khả dụng`
                  : `${visibleSpecialtyServices.length} gói khả dụng`}
            </span>
          )}
        </div>

        {/* NỘI DUNG KHỐI 2 */}
        {!isStage1Complete ? (
          <div className="p-3.5 rounded-lg border border-dashed border-slate-200 bg-slate-50/50 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
            <Lock className="w-3.5 h-3.5 text-slate-300 shrink-0" />
            <span>
              Vui lòng chọn <strong>{isHealthPackage ? "Cơ sở y tế" : "Chuyên khoa và Cơ sở y tế"}</strong> ở trên để mở danh sách {isHealthPackage ? "gói khám sức khỏe" : isDoctorFlow ? "bác sĩ" : "gói khám"}.
            </span>
          </div>
        ) : isHealthPackage ? (
          /* HIỂN THỊ DANH SÁCH GÓI KHÁM SỨC KHỎE THEO LUXURY DESIGN CHUẨN */
          (facilityPackages || []).length === 0 ? (
            <div className="p-4 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-lg bg-slate-50/50">
              Hiện chưa có gói khám sức khỏe khả dụng tại cơ sở này. Vui lòng chọn cơ sở y tế khác.
            </div>
          ) : (
            <div className="space-y-2.5 animate-in fade-in duration-200">
              <div className="grid gap-2.5 sm:grid-cols-2">
                {(facilityPackages || []).map((pkg: any) => {
                  const isSelected = healthPackage?.id === pkg.id
                  return (
                    <div
                      key={pkg.id}
                      onClick={() => {
                        if (onSelectHealthPackage) {
                          onSelectHealthPackage(pkg)
                        }
                      }}
                      className={`p-3 rounded-lg transition-all cursor-pointer flex flex-col justify-between ${isSelected
                        ? "border border-emerald-500 bg-white shadow-xs"
                        : "border border-slate-200 bg-white hover:border-slate-300"
                        }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <span className="text-[9px] font-bold uppercase tracking-wider text-slate-600 bg-slate-100 border border-slate-200 px-1.5 py-0.2 rounded">
                              Gói khám định kỳ
                            </span>
                            <h4 className="text-xs font-bold text-slate-900 leading-snug line-clamp-2 mt-1">
                              {pkg.name}
                            </h4>
                          </div>
                          {isSelected ? (
                            <div className="h-4.5 w-4.5 rounded-full bg-emerald-600 flex items-center justify-center text-white shrink-0 shadow-2xs mt-0.5">
                              <Check className="w-2.5 h-2.5 stroke-[3]" />
                            </div>
                          ) : (
                            <div className="h-4.5 w-4.5 rounded-full border border-slate-300 shrink-0 mt-0.5" />
                          )}
                        </div>

                        {pkg.description && (
                          <p className="mt-2 text-[11px] text-slate-500 leading-relaxed line-clamp-2">
                            {pkg.description}
                          </p>
                        )}
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-baseline justify-between">
                        <span className="text-[10px] text-slate-400 font-medium">Giá gói trọn gói:</span>
                        <span className={`text-sm font-black ${isSelected ? "text-emerald-700" : "text-slate-900"}`}>
                          {money(Number(pkg.price))}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>

              {!isStage2Complete && (
                <div className="p-2.5 rounded-lg border border-dashed border-emerald-200/80 bg-emerald-50/40 text-center text-xs text-emerald-900 font-medium flex items-center justify-center gap-2">
                  <Info className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  <span>Bấm chọn một gói khám sức khỏe ở trên để tiếp tục chọn ngày và khung giờ tiếp đón.</span>
                </div>
              )}
            </div>
          )
        ) : isDoctorFlow ? (
          /* HIỂN THỊ DANH SÁCH BÁC SĨ (KHI ĐẶT THEO BÁC SĨ) */
          loadingDoctors ? (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {[1, 2].map((i) => (
                <div key={i} className="p-3 rounded-lg border border-slate-200 bg-white animate-pulse flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-100" />
                  <div className="space-y-1.5 flex-1">
                    <div className="h-3 w-28 bg-slate-100 rounded" />
                    <div className="h-2.5 w-20 bg-slate-100 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : doctorsForSelection.length === 0 ? (
            <div className="p-4 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-lg bg-slate-50/50">
              Hiện chưa có lịch bác sĩ cho chuyên khoa này tại cơ sở đã chọn. Vui lòng chọn cơ sở khác hoặc chuyên khoa khác.
            </div>
          ) : (
            <div className="space-y-2.5 animate-in fade-in duration-200">
              <div className="grid gap-2.5 sm:grid-cols-2">
                {doctorsForSelection.map((doc) => {
                  const isSelected = doctor?.id === doc.id
                  return (
                    <div
                      key={doc.id}
                      onClick={() => {
                        if (chooseDoctor) {
                          chooseDoctor(doc)
                        } else {
                          setDoctor(doc)
                          if (chooseSpecialty) chooseSpecialty(doc.specialtyID, doc.specialtyName)
                          if (chooseBranch) chooseBranch(doc.branchId)
                        }
                      }}
                      className={`p-3 rounded-lg transition-all cursor-pointer flex flex-col justify-between ${isSelected
                        ? "border border-emerald-500 bg-white shadow-xs"
                        : "border border-slate-200 bg-white hover:border-slate-300"
                        }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="h-10 w-10 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-xs flex items-center justify-center shrink-0 border border-emerald-200 overflow-hidden">
                              {doc.avatarUrl ? (
                                <img
                                  src={doc.avatarUrl}
                                  alt=""
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                (doc.displayName || doc.lastName || "BS")
                                  .trim()
                                  .split(" ")
                                  .slice(-2)
                                  .map((w) => w[0])
                                  .join("") || "BS"
                              )}
                            </div>
                            <div className="min-w-0">
                              <h4 className="font-bold text-xs text-slate-900 truncate">
                                {getDoctorName(doc)}
                              </h4>
                              <p className="text-[11px] text-slate-500 truncate">
                                {doc.specialtyName || specialty}
                              </p>
                              <p className="text-[10px] text-slate-400 truncate">
                                {doc.experienceYears
                                  ? `${doc.experienceYears} năm kinh nghiệm`
                                  : "Bác sĩ chuyên khoa"}
                              </p>
                            </div>
                          </div>
                          {isSelected ? (
                            <div className="flex h-4.5 w-4.5 items-center justify-center rounded-full bg-emerald-600 text-white shrink-0 shadow-2xs">
                            </div>
                          ) : (
                            <div className="h-4.5 w-4.5 rounded-full border border-slate-300 shrink-0" />
                          )}
                        </div>
                      </div>

                      <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-baseline justify-between">
                        <span className="text-[10px] text-slate-400">Phí khám chuyên gia:</span>
                        <span
                          className={`text-xs sm:text-sm font-black ${isSelected ? "text-emerald-700" : "text-slate-900"
                            }`}
                        >
                          {money(doc.consultationFee || 200000)}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>

              {!doctor && (
                <div className="p-2.5 rounded-lg border border-dashed border-emerald-200/80 bg-emerald-50/40 text-center text-xs text-emerald-900 font-medium flex items-center justify-center gap-2">
                  <Info className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  <span>Bấm chọn bác sĩ phụ trách ở trên để mở lịch ngày và giờ tiếp đón.</span>
                </div>
              )}
            </div>
          )
        ) : (
          /* HIỂN THỊ GÓI DỊCH VỤ KHÁM (KHI ĐẶT THEO CHUYÊN KHOA) */
          visibleSpecialtyServices.length === 0 ? (
            <div className="p-4 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-lg bg-slate-50/50">
              Hiện chưa có gói dịch vụ khám cho chuyên khoa này tại cơ sở đã chọn. Vui lòng chọn cơ sở khác.
            </div>
          ) : (
            <div className="space-y-2.5 animate-in fade-in duration-200">
              <div className="grid gap-2.5 sm:grid-cols-2">
                {visibleSpecialtyServices.map((service) => {
                  const isSelected = specialtyService?.id === service.id
                  return (
                    <div
                      key={service.id}
                      onClick={() => {
                        setSpecialtyService(service)
                        if (specialtyService?.id !== service.id) {
                          chooseDate("")
                        }
                        setDoctor((current: Doctor | null) =>
                          current ? { ...current, consultationFee: service.price } : current
                        )
                      }}
                      className={`p-3 rounded-lg transition-all cursor-pointer flex flex-col justify-between ${isSelected
                        ? "border border-emerald-500 bg-white shadow-xs"
                        : "border border-slate-200 bg-white hover:border-slate-300"
                        }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <h4 className="font-bold text-xs text-slate-900 truncate">
                              {service.name}
                            </h4>
                          </div>
                          {isSelected ? (
                            <div className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-600 text-white shrink-0 shadow-2xs">
                              <Check className="h-2.5 w-2.5 stroke-[3]" />
                            </div>
                          ) : (
                            <div className="h-4 w-4 rounded-full border border-slate-300 shrink-0" />
                          )}
                        </div>

                        <p className="mt-1 text-[11px] text-slate-500 leading-normal line-clamp-2">
                          {service.description ||
                            "Dành cho người bệnh đã có sổ khám hoặc tái khám định kỳ theo chỉ định của bác sĩ."}
                        </p>
                      </div>

                      <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-baseline justify-between">
                        <span className="text-[10px] text-slate-400">Giá niêm yết:</span>
                        <span
                          className={`text-sm font-black ${isSelected ? "text-emerald-700" : "text-slate-900"
                            }`}
                        >
                          {money(service.price)}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>

              {!isStage2Complete && (
                <div className="p-2.5 rounded-lg border border-dashed border-emerald-200/80 bg-emerald-50/40 text-center text-xs text-emerald-900 font-medium flex items-center justify-center gap-2">
                  <Info className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  <span>Bấm chọn một gói dịch vụ khám ở trên để tiếp tục chọn lịch tiếp đón.</span>
                </div>
              )}
            </div>
          )
        )}
      </div>

      {/* ========================================================================= */}
      {/* KHỐI 3: THỜI GIAN TIẾP ĐÓN                                                */}
      {/* ========================================================================= */}
      <div className="space-y-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
          <div className="flex items-center gap-2">
            <span className="flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
              3
            </span>
            <h3
              className={`text-xs font-bold uppercase tracking-wider ${isStage2Complete ? "text-slate-700" : "text-slate-400"
                }`}
            >
              {isHealthPackage ? "Thời gian tiếp đón tại cơ sở" : isDoctorFlow ? "Thời gian tiếp đón" : "Thời gian tiếp đón & Bác sĩ phụ trách"}
            </h3>
          </div>
          {!isStage2Complete && (
            <span className="inline-flex items-center gap-1 text-[10px] text-slate-400 font-medium self-start sm:self-auto">
              <Lock className="w-2.5 h-2.5 text-slate-400" />
              {isHealthPackage ? "Chờ chọn gói khám sức khỏe" : isDoctorFlow ? "Chờ chọn bác sĩ phụ trách" : "Chờ chọn gói dịch vụ khám"}
            </span>
          )}
        </div>

        {/* NỘI DUNG KHỐI 3 */}
        {!isStage2Complete ? (
          <div className="p-3.5 rounded-lg border border-dashed border-slate-200 bg-slate-50/50 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
            <Lock className="w-3.5 h-3.5 text-slate-300 shrink-0" />
            <span>
              Vui lòng chọn <strong>{isHealthPackage ? "Gói khám sức khỏe" : isDoctorFlow ? "Bác sĩ phụ trách" : "Gói dịch vụ khám"}</strong> ở bước 2 để xem ngày và giờ tiếp đón còn trống.
            </span>
          </div>
        ) : (
          <div className="rounded-lg border border-slate-200/90 bg-white p-3 sm:p-3.5 shadow-2xs space-y-3 animate-in fade-in duration-200">
            {/* CHỌN NGÀY: DẢI NGANG 1 HÀNG DUY NHẤT */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  CHỌN NGÀY
                </span>
                <button
                  type="button"
                  onClick={() => setShowCalendarModal(true)}
                  className="text-[10px] font-bold text-emerald-700 hover:text-emerald-800 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Xem lịch tháng</span>
                </button>
              </div>

              {/* Dải các ngày khả dụng + Nút Ngày khác */}
              {displayDates.length === 0 ? (
                <div className="p-3 rounded-lg border border-dashed border-amber-200 bg-amber-50/60 text-xs text-amber-800 flex items-center justify-between gap-2">
                  <span>Hiện chưa có ngày khám khả dụng trong thời gian tới.</span>
                  <button
                    type="button"
                    onClick={() => setShowCalendarModal(true)}
                    className="text-xs font-bold text-emerald-700 hover:text-emerald-800 hover:underline inline-flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <Calendar className="w-3 h-3" />
                    <span>Xem lịch tháng</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-4 sm:grid-flow-col sm:auto-cols-fr gap-1.5">
                  {displayDates.map((item) => {
                    const isSelected = date === item.dateStr
                    return (
                      <button
                        key={item.dateStr}
                        type="button"
                        onClick={() => chooseDate(item.dateStr)}
                        className={`py-1.5 px-1 rounded-lg border text-center transition cursor-pointer flex flex-col items-center justify-center relative ${isSelected
                          ? "border border-emerald-500 bg-white shadow-xs z-10"
                          : "bg-white hover:bg-slate-50/80 border-slate-200 text-slate-700 hover:border-slate-300"
                          }`}
                      >
                        <span
                          className={`text-[9px] font-bold uppercase tracking-tight ${isSelected ? "text-emerald-700" : "text-slate-400"
                            }`}
                        >
                          {item.dayLabel}
                        </span>
                        <span
                          className={`text-xs mt-0.5 ${isSelected ? "font-black text-slate-900" : "font-bold text-slate-800"
                            }`}
                        >
                          {item.dateLabel}
                        </span>

                      </button>
                    )
                  })}

                  {/* Nút Ngày khác */}
                  <button
                    type="button"
                    onClick={() => setShowCalendarModal(true)}
                    className={`py-1.5 px-1 rounded-lg border text-center transition cursor-pointer flex flex-col items-center justify-center ${isOtherDateSelected
                      ? "border border-emerald-500 bg-white text-slate-900 shadow-xs z-10"
                      : "bg-white hover:bg-slate-50/80 border-dashed border-slate-300 hover:border-emerald-500 text-slate-600 hover:text-emerald-700"
                      }`}
                  >
                    <Calendar
                      className={`w-3.5 h-3.5 mb-0.5 ${isOtherDateSelected ? "text-emerald-700" : "text-slate-400"
                        }`}
                    />
                    <span
                      className={`text-[10px] ${isOtherDateSelected ? "font-black text-slate-900" : "font-bold"
                        }`}
                    >
                      {isOtherDateSelected && date
                        ? `${date.slice(8, 10)}/${date.slice(5, 7)}`
                        : "Ngày khác"}
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* KHUNG GIỜ CÒN TRỐNG (CHỈ HIỆN KHI ĐÃ CHỌN NGÀY isStage3Complete) */}
            <div className="pt-2.5 border-t border-slate-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  KHUNG GIỜ CÒN TRỐNG
                </span>
                <span className="text-[10px] text-slate-400 font-medium">
                  Giờ làm việc: 07:30 - 16:30
                </span>
              </div>

              {!isStage3Complete ? (
                <div className="p-3 text-center text-[11px] text-slate-400 border border-dashed border-slate-200 rounded-lg bg-slate-50/50 flex items-center justify-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Vui lòng bấm chọn một ngày khám ở trên để xem các khung giờ tiếp đón còn trống.</span>
                </div>
              ) : slots.length === 0 ? (
                <div className="p-3 text-center text-[11px] text-slate-400 border border-dashed border-slate-200 rounded-lg bg-slate-50/50">
                  Không có khung giờ nhận khám trong ngày này. Vui lòng chọn ngày khác.
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="grid gap-4 sm:grid-cols-2 items-start">
                    {/* CỘT TRÁI: BUỔI SÁNG */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                          <Sun className="w-3.5 h-3.5 text-amber-500" />
                          <span>Buổi Sáng</span>
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">
                          07:30 - 11:30
                        </span>
                      </div>

                      {morningSlots.length === 0 ? (
                        <div className="py-2.5 px-3 text-center text-[11px] text-slate-400 bg-slate-50 rounded-lg border border-slate-100">
                          Hết khung giờ buổi sáng
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-1.5">
                          {morningSlots.map((slot) => {
                            const isSelected = time === slot.startTime
                            const isFull = slot.remainingCapacity <= 0
                            const remainingPct = Math.round((slot.remainingCapacity / (slot.capacity || 1)) * 100)

                            return (
                              <button
                                key={slot.id}
                                type="button"
                                disabled={isFull}
                                onClick={() => selectTimeSlot(slot.startTime)}
                                title={`Còn ${slot.remainingCapacity}/${slot.capacity} chỗ (${remainingPct}% trống)`}
                                className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${isSelected
                                  ? "border border-emerald-500 bg-white text-slate-900 shadow-xs"
                                  : isFull
                                    ? "border-slate-100 bg-slate-50 text-slate-400 cursor-not-allowed"
                                    : "border border-slate-200 bg-white hover:border-slate-300 text-slate-700"
                                  }`}
                              >
                                {isSelected && (
                                  <Check className="h-3 w-3 text-emerald-600 stroke-[2.5]" />
                                )}
                                <span>
                                  {slot.startTime} - {slot.endTime}
                                </span>
                                {isFull && <span className="text-[9px] font-normal text-slate-400">(Hết)</span>}
                              </button>
                            )
                          })}
                        </div>
                      )}
                    </div>

                    {/* CỘT PHẢI: BUỔI CHIỀU */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                          <Sunset className="w-3.5 h-3.5 text-orange-500" />
                          <span>Buổi Chiều</span>
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">
                          13:30 - 16:30
                        </span>
                      </div>

                      {afternoonSlots.length === 0 ? (
                        <div className="py-2.5 px-3 text-center text-[11px] text-slate-400 bg-slate-50 rounded-lg border border-slate-100">
                          Hết khung giờ buổi chiều
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-1.5">
                          {afternoonSlots.map((slot) => {
                            const isSelected = time === slot.startTime
                            const isFull = slot.remainingCapacity <= 0
                            const isAfterHours = Number(slot.startTime.slice(0, 2)) >= 16
                            const remainingPct = Math.round((slot.remainingCapacity / (slot.capacity || 1)) * 100)

                            return (
                              <button
                                key={slot.id}
                                type="button"
                                disabled={isFull}
                                onClick={() => selectTimeSlot(slot.startTime)}
                                title={`Còn ${slot.remainingCapacity}/${slot.capacity} chỗ (${remainingPct}% trống)${isAfterHours ? " - Ngoài giờ" : ""}`}
                                className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${isSelected
                                  ? "border border-emerald-500 bg-white text-slate-900 shadow-xs"
                                  : isFull
                                    ? "border-slate-100 bg-slate-50 text-slate-400 cursor-not-allowed"
                                    : "border border-slate-200 bg-white hover:border-slate-300 text-slate-700"
                                  }`}
                              >
                                {isSelected && (
                                  <Check className="h-3 w-3 text-emerald-600 stroke-[2.5]" />
                                )}
                                <span>
                                  {slot.startTime} - {slot.endTime}
                                </span>
                                {isFull && <span className="text-[9px] font-normal text-slate-400">(Hết)</span>}
                              </button>
                            )
                          })}
                        </div>
                      )}
                    </div>
                  </div>


                  {/* THÔNG BÁO TIẾP ĐÓN ĐỐI VỚI GÓI KHÁM SỨC KHỎE */}
                  {isStage4Complete && isHealthPackage && (
                    <div className="pt-2.5 border-t border-slate-100 flex items-center gap-2 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 font-medium animate-in fade-in duration-200">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>
                        Hệ thống đã tự động giữ chỗ tiếp đón lúc <strong>{time}</strong> tại cơ sở. Bác sĩ chuyên khoa phụ trách thăm khám và tư vấn kết quả sẽ do phòng khám điều phối theo ca trực.
                      </span>
                    </div>
                  )}

                  {/* BÁC SĨ PHỤ TRÁCH THĂM KHÁM (CHỈ HIỆN Ở FLOW CHUYÊN KHOA KHI ĐÃ CHỌN GIỜ, FLOW BÁC SĨ ĐÃ CHỌN Ở KHỐI 2, HEALTH PACKAGE KHÔNG CẦN CHỌN BÁC SĨ) */}
                  {isStage4Complete && !isDoctorFlow && !isHealthPackage && (
                    <div className="pt-3 border-t border-slate-100 space-y-2 animate-in fade-in duration-200">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block">
                            Bác sĩ phụ trách thăm khám
                          </span>
                          {currentSlotDoctors.length > 1 && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              {currentSlotDoctors.length} bác sĩ trực ca (Bấm để chọn)
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-500 font-medium">
                          Khung giờ: <strong className="text-slate-800">{time}</strong>
                        </span>
                      </div>

                      {/* Danh sách Bác Sĩ khả dụng */}
                      {currentSlotDoctors.length > 0 ? (
                        <div className={`grid gap-2 ${currentSlotDoctors.length > 1 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"}`}>
                          {currentSlotDoctors.map((docItem: any) => {
                            const isSelected = doctor && String(doctor.id) === String(docItem.id)
                            return (
                              <div
                                key={docItem.id || docItem.slotId}
                                onClick={() => {
                                  if (setDoctor) {
                                    setDoctor({
                                      id: docItem.id,
                                      displayName: docItem.displayName || docItem.fullName,
                                      firstName: "",
                                      lastName: "",
                                      email: "",
                                      bio: "",
                                      branchId: selectedBranchId,
                                      specialtyID: selectedSpecialtyId,
                                      specialtyName: specialty,
                                      avatarUrl: docItem.avatarUrl || "",
                                      experienceYears: docItem.experienceYears,
                                      consultationFee: docItem.consultationFee,
                                      academicRank: docItem.academicRank,
                                    } as any)
                                  }
                                  if (docItem.slotId && setSelectedDoctorSlotId) {
                                    setSelectedDoctorSlotId(docItem.slotId)
                                  }
                                }}
                                className={`p-2.5 rounded-lg border transition-all cursor-pointer flex items-center justify-between shadow-xs ${
                                  isSelected
                                    ? "border-emerald-600 bg-emerald-50/50 ring-1 ring-emerald-500/30"
                                    : "border-slate-200 bg-white hover:border-emerald-300 hover:bg-slate-50/60"
                                }`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <div
                                    className={`h-9 w-9 rounded-full font-extrabold text-[11px] flex items-center justify-center shrink-0 overflow-hidden border ${
                                      isSelected
                                        ? "bg-emerald-100 text-emerald-900 border-emerald-300"
                                        : "bg-slate-100 text-slate-700 border-slate-200"
                                    }`}
                                  >
                                    {docItem.avatarUrl ? (
                                      <img
                                        src={docItem.avatarUrl}
                                        alt={docItem.displayName || docItem.fullName}
                                        className="h-full w-full object-cover"
                                      />
                                    ) : (
                                      (docItem.displayName || docItem.fullName || "BS")
                                        .trim()
                                        .split(" ")
                                        .slice(-2)
                                        .map((w: string) => w[0])
                                        .join("") || "BS"
                                    )}
                                  </div>
                                  <div className="min-w-0">
                                    <h4 className="text-xs font-bold text-slate-900 truncate">
                                      {docItem.academicRank ? `${docItem.academicRank} ` : "BS. "}
                                      {docItem.fullName || docItem.displayName}
                                    </h4>
                                    <p className="text-[10px] text-slate-500 truncate">
                                      {docItem.roomName ? `Phòng: ${docItem.roomName}` : `Chuyên khoa ${specialty}`}
                                    </p>
                                    <p className="text-[9.5px] text-slate-400 truncate">
                                      {docItem.experienceYears
                                        ? `${docItem.experienceYears} năm kinh nghiệm`
                                        : "Bác sĩ chuyên khoa giàu kinh nghiệm"}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex flex-col items-end gap-1 shrink-0 ml-2">
                                  <div className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-700 text-[10px] font-bold">
                                    <span>★ 4.9</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    {isSelected ? (
                                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-100/80 px-1.5 py-0.5 rounded">
                                        <Check className="w-3 h-3 text-emerald-700 stroke-[3]" />
                                        Đã chọn
                                      </span>
                                    ) : (
                                      <span className="text-[10px] text-slate-400 hover:text-emerald-700 font-medium">
                                        Chọn
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      ) : (
                        <div className="p-2.5 rounded-lg border border-dashed border-slate-200 bg-slate-50 text-center text-[11px] text-slate-500">
                          Phòng khám sẽ tự phân bổ bác sĩ chuyên khoa phù hợp theo ca trực.
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* MODAL / POPOVER CHỌN CHUYÊN KHOA (THIẾT KẾ GỌN GÀNG, CHUẨN CLEAN UX)   */}
      {/* ========================================================================= */}
      {openSpecialtyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-2xl p-4 sm:p-5 shadow-2xl space-y-3 animate-in fade-in zoom-in-95 max-h-[85vh] sm:max-h-[560px] flex flex-col">
            {/* Header: Gọn, chuẩn y tế, không cồng kềnh */}
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 shrink-0">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                  <Stethoscope className="h-4 w-4 stroke-[2.2]" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">
                    Chọn Chuyên Khoa Khám
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpenSpecialtyModal(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Thanh tìm kiếm thông minh kết hợp triệu chứng */}
            <div className="shrink-0 space-y-1.5">
              <div className="relative flex items-center">
                <Search className="absolute left-3.5 h-4 w-4 text-slate-400 pointer-events-none shrink-0" />
                <input
                  type="text"
                  placeholder="Tìm tên khoa hoặc triệu chứng (đau đầu, mắt, da...)"
                  value={specialtySearch}
                  onChange={(e) => setSpecialtySearch(e.target.value)}
                  className="w-full pl-10 pr-9 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50/60 focus:bg-white focus:border-emerald-600 focus:outline-none transition font-medium text-slate-800 placeholder:text-slate-400"
                />
                {specialtySearch && (
                  <button
                    type="button"
                    onClick={() => setSpecialtySearch("")}
                    className="absolute right-2.5 p-1 text-slate-400 hover:text-slate-600 rounded-md cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Dải gợi ý triệu chứng 1 dòng cuộn ngang siêu mượt, ẩn thanh cuộn thô */}
              <div className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden py-0.5">
                <span className="text-[10px] font-semibold text-slate-400 shrink-0">
                  Gợi ý:
                </span>
                {POPULAR_SYMPTOM_CHIPS.map((chip) => {
                  const isActive = specialtySearch.toLowerCase() === chip.keyword.toLowerCase()
                  return (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() => setSpecialtySearch(isActive ? "" : chip.keyword)}
                      className={`shrink-0 px-2 py-0.5 rounded-md text-[10.5px] font-medium transition cursor-pointer ${isActive
                        ? "bg-emerald-600 text-white font-semibold shadow-2xs"
                        : "bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-800"
                        }`}
                    >
                      {chip.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Danh sách chuyên khoa: Tinh tế, không viền cồng kềnh */}
            <div className="flex-1 min-h-0 flex flex-col space-y-1 pt-0.5">
              <div className="flex items-center justify-between text-[11px] text-slate-500 font-semibold px-1 shrink-0 pb-0.5">
                <span>Chuyên khoa ({filteredSpecialties.length})</span>
                <span className="text-[10px] text-slate-400 font-normal">Nhấn để chọn</span>
              </div>

              <div className="flex-1 overflow-y-auto space-y-1 custom-scrollbar pr-0.5">
                {filteredSpecialties.map((item) => {
                  const Icon = getSpecialtyIcon(item.name)
                  const isSelected = String(item.id) === String(selectedSpecialtyId)
                  const isPediatric = profileAge !== null && profileAge < 15 && item.name.toLowerCase().includes("nhi")
                  const isWomenHealth = profileGender === "FEMALE" && (item.name.toLowerCase().includes("sản") || item.name.toLowerCase().includes("phụ"))
                  const isSeniorCare = profileAge !== null && profileAge >= 60 && (item.name.toLowerCase().includes("tim") || item.name.toLowerCase().includes("khớp") || item.name.toLowerCase().includes("lão"))
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        chooseSpecialty(String(item.id), item.name)
                        setOpenSpecialtyModal(false)
                      }}
                      className={`group w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left transition text-xs font-semibold cursor-pointer ${isSelected
                        ? "bg-emerald-50 text-emerald-900 font-bold"
                        : "hover:bg-slate-50 text-slate-700"
                        }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0 pr-2">
                        <div
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors ${isSelected
                            ? "bg-emerald-600 text-white"
                            : "bg-slate-100 text-slate-500 group-hover:bg-emerald-100/80 group-hover:text-emerald-700"
                            }`}
                        >
                          <Icon className="h-3.5 w-3.5 stroke-[2]" />
                        </div>
                        <div className="min-w-0 flex items-center gap-2">
                          <span className="truncate block font-medium text-slate-800 group-hover:text-emerald-900">
                            {item.name}
                          </span>
                          {isPediatric && (
                            <span className="rounded bg-amber-100 text-amber-800 text-[9px] font-bold px-1.5 py-0.2 shrink-0">
                              Bé
                            </span>
                          )}
                          {isWomenHealth && (
                            <span className="rounded bg-pink-100 text-pink-800 text-[9px] font-bold px-1.5 py-0.2 shrink-0">
                              Phụ nữ
                            </span>
                          )}
                          {isSeniorCare && (
                            <span className="rounded bg-emerald-100 text-emerald-800 text-[9px] font-bold px-1.5 py-0.2 shrink-0">
                              Người cao tuổi
                            </span>
                          )}
                        </div>
                      </div>
                      {isSelected && <Check className="h-4 w-4 text-emerald-600 stroke-[2.5] shrink-0 ml-1.5" />}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL / POPOVER CHỌN CƠ SỞ Y TẾ                                          */}
      {/* ========================================================================= */}
      {openBranchModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-2xl p-5 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <MapPin className="h-4 w-4 text-emerald-600" />
                Chọn cơ sở y tế thăm khám
              </h3>
              <button
                type="button"
                onClick={() => setOpenBranchModal(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mb-3 px-1 flex items-center justify-between gap-2 flex-wrap">
              <p className="text-[11px] text-slate-500">
                {patientDistrict ? (
                  <>Khoảng cách tính từ địa chỉ: <strong className="text-slate-800">{patientDistrict}</strong></>
                ) : (
                  "Khoảng cách địa lý thực tế đến từng cơ sở"
                )}
              </p>
              <button
                type="button"
                onClick={() => {
                  if (typeof navigator === "undefined" || !navigator.geolocation) {
                    setGpsMessage("Trình duyệt không hỗ trợ GPS")
                    return
                  }
                  setGpsLoading(true)
                  setGpsMessage("")
                  navigator.geolocation.getCurrentPosition(
                    (pos) => {
                      setCustomUserCoord({ lat: pos.coords.latitude, lng: pos.coords.longitude })
                      setGpsLoading(false)
                      setGpsMessage("Đã cập nhật theo vị trí GPS thực tế")
                    },
                    () => {
                      setGpsLoading(false)
                      setGpsMessage("Không thể lấy vị trí GPS hiện tại")
                    },
                    { timeout: 5000 }
                  )
                }}
                className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 hover:text-emerald-800 hover:underline cursor-pointer"
              >
                <Compass className="w-3 h-3" />
                <span>{gpsLoading ? "Đang định vị..." : "Lấy vị trí GPS"}</span>
              </button>
            </div>
            {gpsMessage && (
              <p className="text-[10px] text-emerald-700 font-medium px-1 mb-2 italic">
                {gpsMessage}
              </p>
            )}

            <div className="max-h-72 overflow-y-auto space-y-2 custom-scrollbar">
              {appointmentBranches.map((branch) => {
                const isSelected = selectedBranchId === branch.id
                const distInfo = distancesMap[branch.id]
                const isNearest = branch.id === nearestBranchId && distInfo?.distanceKm !== null
                return (
                  <button
                    key={branch.id}
                    type="button"
                    onClick={() => {
                      chooseBranch(branch.id)
                      setOpenBranchModal(false)
                    }}
                    className={`w-full flex items-start gap-3 p-3.5 rounded-lg transition text-left cursor-pointer ${isSelected
                      ? "border border-emerald-500 bg-white text-slate-900 shadow-xs"
                      : "border border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50 text-slate-800"
                      }`}
                  >
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg mt-0.5 ${isSelected ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"
                        }`}
                    >
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0 pr-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="block text-xs font-bold truncate">{branch.name}</span>
                        {distInfo && distInfo.distanceKm !== null && (
                          <span className={`rounded-full border px-2 py-0.5 text-[9px] font-extrabold ${isNearest
                            ? "bg-emerald-100 border-emerald-300 text-emerald-800 shadow-2xs"
                            : "bg-slate-100 border-slate-200 text-slate-600"
                            }`}>
                            {isNearest ? `Gần bạn nhất (${distInfo.formattedDistance})` : `Cách ${distInfo.formattedDistance}`}
                          </span>
                        )}
                      </div>
                      {branch.address && (
                        <span className="block text-[10px] text-slate-500 mt-0.5 truncate">
                          {branch.address}
                        </span>
                      )}
                    </div>
                    {isSelected && (
                      <Check className="h-4 w-4 text-emerald-600 shrink-0 stroke-[2.5] mt-1" />
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* MODAL LỊCH THÁNG TRỰC QUAN KHI NGƯỜI DÙNG MUỐN XEM CẢ THÁNG */}
      <CalendarPickerModal
        isOpen={showCalendarModal}
        onClose={() => setShowCalendarModal(false)}
        doctorName={doctor ? getDoctorName(doctor) : undefined}
        selectedDate={date}
        availableDates={dates}
        onSelectDate={(newDate) => {
          chooseDate(newDate)
          setShowCalendarModal(false)
        }}
      />
    </div>
  )
}

export { Step1ServiceSelection as Step1ExactImageLayout }
