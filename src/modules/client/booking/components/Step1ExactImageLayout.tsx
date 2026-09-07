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
} from "lucide-react"
import type { Doctor, SpecialtyService, TimeSlot as Slot } from "../services/bookingService"
import { formatDate, money, getDoctorName } from "../utils/bookingHelpers"
import { calculateBranchDistances } from "../utils/locationDistanceHelper"
import CalendarPickerModal from "./CalendarPickerModal"
import FollowupBanner from "./FollowupBanner"
import SmartSymptomSearch from "./SmartSymptomSearch"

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
}

export default function Step1ExactImageLayout({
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
}: Step1ExactImageLayoutProps) {
  const [openSpecialtyModal, setOpenSpecialtyModal] = useState(false)
  const [openBranchModal, setOpenBranchModal] = useState(false)
  const [specialtySearch, setSpecialtySearch] = useState("")
  const [showCalendarModal, setShowCalendarModal] = useState(false)

  // Dải 6 ngày liên tiếp bắt đầu từ hôm nay (dạng date strip siêu tiết kiệm diện tích)
  const displayDates = React.useMemo(() => {
    const list: Array<{
      dateStr: string
      dayLabel: string
      dateLabel: string
      isToday: boolean
      hasSchedule: boolean
    }> = []

    const base = new Date()
    const days = ["CN", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"]

    for (let i = 0; i < 6; i++) {
      const d = new Date(base)
      d.setDate(base.getDate() + i)
      const yyyy = d.getFullYear()
      const mm = String(d.getMonth() + 1).padStart(2, "0")
      const dd = String(d.getDate()).padStart(2, "0")
      const dateStr = `${yyyy}-${mm}-${dd}`

      const dayLabel = i === 0 ? "Hôm nay" : days[d.getDay()]
      const dateLabel = `${dd}/${mm}`
      const hasSchedule = dates.length > 0 ? dates.some((dt) => dt.slice(0, 10) === dateStr) : true

      list.push({
        dateStr,
        dayLabel,
        dateLabel,
        isToday: i === 0,
        hasSchedule,
      })
    }
    return list
  }, [dates, todayStr])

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

  const filteredSpecialties = specialtyList.filter((s) =>
    s.name.toLowerCase().includes(specialtySearch.toLowerCase())
  )

  const morningSlots = slots.filter((s) => Number(s.startTime.slice(0, 2)) < 12)
  const afternoonSlots = slots.filter((s) => Number(s.startTime.slice(0, 2)) >= 12)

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
    if (!slots || slots.length === 0) {
      return {
        goldSlotIds: new Set<string>(),
        getDensityLevel: (_slot: any): "low" | "normal" | "high" | "full" => "normal",
      }
    }

    // Lọc các slot chưa đầy
    const available = slots.filter((s) => s.remainingCapacity > 0)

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
  }, [slots])

  // Progressive disclosure stages:
  const isStage1Complete = Boolean(selectedSpecialtyId && selectedBranchId)
  const isStage2Complete = isStage1Complete && Boolean(specialtyService)
  const isStage3Complete = isStage2Complete && Boolean(date)
  const isStage4Complete = isStage3Complete && Boolean(time)

  return (
    <div className="space-y-4">
      {/* 1. NẾU LÀ LUỒNG TÁI KHÁM: HIỂN THỊ BANNER TÁI KHÁM ĐẶC QUYỀN */}
      {isFollowupMode && doctor && (
        <FollowupBanner
          doctor={doctor}
          branchName={branchName(selectedBranchId)}
          diagnosis={followupDiagnosis}
          lastVisitDate={followupLastVisitDate}
          onChangeDoctor={() => {
            setDoctor(null)
            setSpecialtyService(null)
          }}
        />
      )}

      {/* 2. NẾU KHÁM MỚI: HIỂN THỊ THANH TÌM KIẾM TRIỆU CHỨNG THÔNG MINH */}
      {!isFollowupMode && (
        <SmartSymptomSearch
          specialtyList={specialtyList}
          onSelectSpecialty={chooseSpecialty}
          currentSpecialtyName={specialty}
        />
      )}



      {/* ========================================================================= */}
      {/* KHỐI 1: CHUYÊN KHOA & CƠ SỞ Y TẾ THĂM KHÁM                                */}
      {/* ========================================================================= */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className={`flex h-4.5 w-4.5 items-center justify-center rounded-full text-[10px] font-extrabold ${
              isStage1Complete ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-500"
            }`}>
              {isStage1Complete ? <Check className="w-2.5 h-2.5 stroke-[3]" /> : "1"}
            </span>
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
              Chuyên khoa & Cơ sở y tế thăm khám
            </h3>
          </div>
          {isStage1Complete && (
            <span className="inline-flex items-center gap-1 text-[10px] text-emerald-800 font-bold bg-emerald-50 border border-emerald-200/70 px-2 py-0.5 rounded-full">
              <Check className="w-3 h-3 text-emerald-600" />
              Đã chọn
            </span>
          )}
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          {/* CARD 1: CHUYÊN KHOA */}
          <div
            onClick={() => setOpenSpecialtyModal(true)}
            className={`relative flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer group ${
              specialty ? "border-emerald-500/80 bg-[#f0fdf4]/50 shadow-2xs" : "border-slate-200/90 bg-white hover:border-emerald-500 hover:shadow-2xs"
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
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

          {/* CARD 2: CƠ SỞ Y TẾ */}
          <div
            onClick={() => setOpenBranchModal(true)}
            className={`relative flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer group ${
              selectedBranchId ? "border-emerald-500/80 bg-[#f0fdf4]/50 shadow-2xs" : "border-slate-200/90 bg-white hover:border-emerald-500 hover:shadow-2xs"
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                <MapPin className="h-4 w-4 stroke-[2]" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400">
                    Cơ sở y tế thăm khám
                  </span>
                  {selectedBranchId && nearestBranchId && selectedBranchId === nearestBranchId && distancesMap[selectedBranchId]?.distanceKm !== null && (
                    <span className="rounded-full bg-emerald-100 border border-emerald-300/80 px-1.5 py-0.2 text-[8px] font-extrabold text-emerald-800 shadow-2xs">
                      📍 Gần bạn nhất ({distancesMap[selectedBranchId].formattedDistance})
                    </span>
                  )}
                  {selectedBranchId && selectedBranchId !== nearestBranchId && distancesMap[selectedBranchId]?.distanceKm !== null && (
                    <span className="rounded-full bg-slate-100 border border-slate-200 px-1.5 py-0.2 text-[8px] font-semibold text-slate-600">
                      Cách {distancesMap[selectedBranchId].formattedDistance}
                    </span>
                  )}
                </div>
                <span className="block text-xs font-bold text-slate-900 truncate mt-0.5">
                  {(selectedBranchId && branchName(selectedBranchId)) || "Chọn cơ sở y tế"}
                </span>
                <span className="block text-[10px] text-slate-400 truncate">
                  {selectedBranchId ? (branchAddress || "Nhấn để đổi cơ sở") : "Nhấn để chọn cơ sở y tế"}
                </span>
              </div>
            </div>
            <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0 ml-1.5 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
          </div>
        </div>

        {/* Hướng dẫn nếu chưa chọn xong Khối 1 */}
        {!isStage1Complete && (
          <div className="p-3 rounded-xl border border-dashed border-emerald-200/80 bg-emerald-50/40 text-center text-xs text-emerald-900 font-medium flex items-center justify-center gap-2">
            <Info className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            <span>Vui lòng chọn <strong>Chuyên khoa</strong> và <strong>Cơ sở y tế</strong> ở trên để tiếp tục.</span>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* KHỐI 2: CHỌN GÓI DỊCH VỤ KHÁM *                                          */}
      {/* ========================================================================= */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span
              className={`flex h-4.5 w-4.5 items-center justify-center rounded-full text-[10px] font-extrabold ${
                isStage2Complete
                  ? "bg-emerald-600 text-white"
                  : isStage1Complete
                    ? "bg-slate-200 text-slate-700"
                    : "bg-slate-100 text-slate-400"
              }`}
            >
              {isStage2Complete ? <Check className="w-2.5 h-2.5 stroke-[3]" /> : "2"}
            </span>
            <h3
              className={`text-[11px] font-bold uppercase tracking-wider ${
                isStage1Complete ? "text-slate-600" : "text-slate-400"
              }`}
            >
              Chọn gói dịch vụ khám <span className={isStage1Complete ? "text-red-500" : "text-slate-400"}>*</span>
            </h3>
          </div>
          {isStage2Complete ? (
            <span className="inline-flex items-center gap-1 text-[10px] text-emerald-800 font-bold bg-emerald-50 border border-emerald-200/70 px-2 py-0.5 rounded-full">
              <Check className="w-3 h-3 text-emerald-600" />
              Đã chọn: {specialtyService?.name}
            </span>
          ) : !isStage1Complete ? (
            <span className="inline-flex items-center gap-1 text-[10px] text-slate-400 font-medium bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-full">
              <Lock className="w-2.5 h-2.5 text-slate-400" />
              Chờ chọn chuyên khoa & cơ sở
            </span>
          ) : (
            <span className="text-[10px] text-slate-400 font-medium">
              {visibleSpecialtyServices.length} gói khả dụng
            </span>
          )}
        </div>

        {/* NỘI DUNG KHỐI 2 */}
        {!isStage1Complete ? (
          <div className="p-3.5 rounded-xl border border-dashed border-slate-200 bg-slate-50/50 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
            <Lock className="w-3.5 h-3.5 text-slate-300 shrink-0" />
            <span>Vui lòng chọn <strong>Chuyên khoa</strong> và <strong>Cơ sở y tế</strong> ở trên để mở danh sách gói khám.</span>
          </div>
        ) : visibleSpecialtyServices.length === 0 ? (
          <div className="p-4 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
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
                    className={`p-3 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? "border-emerald-600 bg-[#f0fdf4] shadow-2xs"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <h4 className="font-bold text-xs text-slate-900 truncate">
                            {service.name}
                          </h4>
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 text-[9px] font-bold shrink-0">
                            <Clock className="w-2.5 h-2.5" />
                            {service.durationMin}p
                          </span>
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
                        className={`text-sm font-black ${
                          isSelected ? "text-emerald-700" : "text-slate-900"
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
              <div className="p-2.5 rounded-xl border border-dashed border-emerald-200/80 bg-emerald-50/40 text-center text-xs text-emerald-900 font-medium flex items-center justify-center gap-2">
                <Info className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>Bấm chọn một gói dịch vụ khám ở trên để tiếp tục chọn lịch tiếp đón.</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* KHỐI 3: THỜI GIAN TIẾP ĐÓN & BÁC SĨ PHỤ TRÁCH                            */}
      {/* ========================================================================= */}
      <div className="space-y-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5">
            <span
              className={`flex h-4.5 w-4.5 items-center justify-center rounded-full text-[10px] font-extrabold ${
                isStage4Complete
                  ? "bg-emerald-600 text-white"
                  : isStage2Complete
                    ? "bg-slate-200 text-slate-700"
                    : "bg-slate-100 text-slate-400"
              }`}
            >
              {isStage4Complete ? <Check className="w-2.5 h-2.5 stroke-[3]" /> : "3"}
            </span>
            <h3
              className={`text-[11px] font-bold uppercase tracking-wider ${
                isStage2Complete ? "text-slate-600" : "text-slate-400"
              }`}
            >
              Thời gian tiếp đón & Bác sĩ phụ trách
            </h3>
          </div>
          {isStage4Complete ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#f0fdf4] border border-emerald-200 text-emerald-800 text-[10px] font-bold self-start sm:self-auto">
              <Check className="w-3 h-3 text-emerald-600" />
              Đã chọn: {formatDate(date)} • {time}
            </span>
          ) : !isStage2Complete ? (
            <span className="inline-flex items-center gap-1 text-[10px] text-slate-400 font-medium bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-full self-start sm:self-auto">
              <Lock className="w-2.5 h-2.5 text-slate-400" />
              Chờ chọn gói dịch vụ khám
            </span>
          ) : null}
        </div>

        {/* NỘI DUNG KHỐI 3 */}
        {!isStage2Complete ? (
          <div className="p-3.5 rounded-xl border border-dashed border-slate-200 bg-slate-50/50 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
            <Lock className="w-3.5 h-3.5 text-slate-300 shrink-0" />
            <span>Vui lòng chọn <strong>Gói dịch vụ khám</strong> ở bước 2 để xem ngày và giờ tiếp đón còn trống.</span>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200/90 bg-white p-3 sm:p-3.5 shadow-2xs space-y-3 animate-in fade-in duration-200">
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
                  <Calendar className="w-3 h-3" />
                  <span>Xem lịch tháng</span>
                </button>
              </div>

              {/* Dải 6 ngày gần nhất + Nút Ngày khác */}
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
                {displayDates.map((item) => {
                  const isSelected = date === item.dateStr
                  return (
                    <button
                      key={item.dateStr}
                      type="button"
                      onClick={() => chooseDate(item.dateStr)}
                      className={`py-1.5 px-1 rounded-xl border text-center transition cursor-pointer flex flex-col items-center justify-center relative ${
                        isSelected
                          ? "border-emerald-600 bg-[#f0fdf4] shadow-xs scale-102 z-10"
                          : "bg-white hover:bg-slate-50/80 border-slate-200 text-slate-700 hover:border-slate-300"
                      }`}
                    >
                      <span
                        className={`text-[9px] font-bold uppercase tracking-tight ${
                          isSelected ? "text-emerald-700" : "text-slate-400"
                        }`}
                      >
                        {item.dayLabel}
                      </span>
                      <span
                        className={`text-xs mt-0.5 ${
                          isSelected ? "font-black text-emerald-950" : "font-bold text-slate-800"
                        }`}
                      >
                        {item.dateLabel}
                      </span>
                      {item.hasSchedule && (
                        <span
                          className={`h-1 w-1 rounded-full mt-0.5 ${
                            isSelected ? "bg-emerald-600 ring-2 ring-emerald-200/60" : "bg-emerald-500"
                          }`}
                        />
                      )}
                    </button>
                  )
                })}

                {/* Nút Ngày khác */}
                <button
                  type="button"
                  onClick={() => setShowCalendarModal(true)}
                  className={`py-1.5 px-1 rounded-xl border text-center transition cursor-pointer flex flex-col items-center justify-center ${
                    isOtherDateSelected
                      ? "border-emerald-600 bg-[#f0fdf4] text-emerald-950 shadow-xs scale-102 z-10"
                      : "bg-white hover:bg-slate-50/80 border-dashed border-slate-300 hover:border-emerald-500 text-slate-600 hover:text-emerald-700"
                  }`}
                >
                  <Calendar
                    className={`w-3.5 h-3.5 mb-0.5 ${
                      isOtherDateSelected ? "text-emerald-700" : "text-slate-400"
                    }`}
                  />
                  <span
                    className={`text-[10px] ${
                      isOtherDateSelected ? "font-black text-emerald-950" : "font-bold"
                    }`}
                  >
                    {isOtherDateSelected && date
                      ? `${date.slice(8, 10)}/${date.slice(5, 7)}`
                      : "Ngày khác"}
                  </span>
                </button>
              </div>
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
                <div className="p-3 text-center text-[11px] text-slate-400 border border-dashed border-slate-200 rounded-xl bg-slate-50/50 flex items-center justify-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Vui lòng bấm chọn một ngày khám ở trên để xem các khung giờ tiếp đón còn trống.</span>
                </div>
              ) : slots.length === 0 ? (
                <div className="p-3 text-center text-[11px] text-slate-400 border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                  Không có khung giờ nhận khám trong ngày này. Vui lòng chọn ngày khác.
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Thanh Trạng Thái Tiếp Nhận Theo Khung Giờ (Data-Driven Crowd Density Legend) */}
                  <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200/80 rounded-lg text-[10.5px]">
                    <div className="flex items-center gap-1.5 font-semibold text-slate-700">
                      <Activity className="w-3.5 h-3.5 text-slate-500" />
                      <span>Trạng thái tiếp nhận:</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-slate-600">
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                        <span>Vắng (Tiếp đón nhanh)</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                        <span>Vừa phải</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                        <span>Cao điểm</span>
                      </span>
                    </div>
                  </div>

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
                            const density = slotCongestionAnalysis.getDensityLevel(slot)
                            const remainingPct = Math.round((slot.remainingCapacity / (slot.capacity || 1)) * 100)
                            const congestionText =
                              density === "low"
                                ? `Vắng (${remainingPct}% trống - còn ${slot.remainingCapacity}/${slot.capacity} chỗ, tiếp đón nhanh)`
                                : density === "high"
                                  ? `Cao điểm (sắp hết chỗ, chỉ còn ${slot.remainingCapacity}/${slot.capacity} lượt)`
                                  : `Vừa phải (còn ${slot.remainingCapacity}/${slot.capacity} chỗ)`

                            return (
                              <button
                                key={slot.id}
                                type="button"
                                disabled={isFull}
                                onClick={() => selectTimeSlot(slot.startTime)}
                                title={congestionText}
                                className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                                  isSelected
                                    ? "border-emerald-600 bg-[#f0fdf4] text-emerald-900 shadow-2xs"
                                    : isFull
                                      ? "border-slate-100 bg-slate-50 text-slate-400 cursor-not-allowed"
                                      : "border-slate-200 bg-white hover:border-emerald-400 text-slate-700"
                                }`}
                              >
                                {isSelected && (
                                  <Check className="h-3 w-3 text-emerald-600 stroke-[2.5]" />
                                )}
                                {!isSelected && !isFull && (
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                      density === "low"
                                        ? "bg-emerald-500 ring-1 ring-emerald-300"
                                        : density === "high"
                                          ? "bg-rose-500 ring-1 ring-rose-300"
                                          : "bg-amber-400"
                                    }`}
                                  />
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
                            const density = slotCongestionAnalysis.getDensityLevel(slot)
                            const isAfterHours = Number(slot.startTime.slice(0, 2)) >= 16
                            const remainingPct = Math.round((slot.remainingCapacity / (slot.capacity || 1)) * 100)
                            const congestionText =
                              density === "low"
                                ? `Vắng (${remainingPct}% trống - còn ${slot.remainingCapacity}/${slot.capacity} chỗ, tiếp đón nhanh)`
                                : density === "high"
                                  ? `Cao điểm (sắp hết chỗ, chỉ còn ${slot.remainingCapacity}/${slot.capacity} lượt)`
                                  : `Vừa phải (còn ${slot.remainingCapacity}/${slot.capacity} chỗ)`

                            return (
                              <button
                                key={slot.id}
                                type="button"
                                disabled={isFull}
                                onClick={() => selectTimeSlot(slot.startTime)}
                                title={`${congestionText}${isAfterHours ? " - Ngoài giờ làm việc" : ""}`}
                                className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                                  isSelected
                                    ? "border-emerald-600 bg-[#f0fdf4] text-emerald-900 shadow-2xs"
                                    : isFull
                                      ? "border-slate-100 bg-slate-50 text-slate-400 cursor-not-allowed"
                                      : "border-slate-200 bg-white hover:border-emerald-400 text-slate-700"
                                }`}
                              >
                                {isSelected && (
                                  <Check className="h-3 w-3 text-emerald-600 stroke-[2.5]" />
                                )}
                                {!isSelected && !isFull && (
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                      density === "low"
                                        ? "bg-emerald-500 ring-1 ring-emerald-300"
                                        : density === "high"
                                          ? "bg-rose-500 ring-1 ring-rose-300"
                                          : "bg-amber-400"
                                    }`}
                                  />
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

                  {/* BÁC SĨ PHỤ TRÁCH THĂM KHÁM (CHỈ HIỆN KHI ĐÃ CHỌN GIỜ isStage4Complete) */}
                  {isStage4Complete && (
                    <div className="pt-3 border-t border-slate-100 space-y-1.5 animate-in fade-in duration-200">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block">
                          Bác sĩ phụ trách thăm khám
                        </span>
                        <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                          Khung giờ: {time}
                        </span>
                      </div>

                      {/* Card Bác Sĩ */}
                      {doctor ? (
                        <div className="p-2.5 rounded-xl border border-emerald-500 bg-[#f0fdf4] flex items-center justify-between shadow-2xs">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="h-8.5 w-8.5 rounded-full bg-emerald-200/80 text-emerald-900 font-extrabold text-[11px] flex items-center justify-center shrink-0">
                              {doctor.avatarUrl ? (
                                <img
                                  src={doctor.avatarUrl}
                                  alt=""
                                  className="h-full w-full rounded-full object-cover"
                                />
                              ) : (
                                doctor.displayName
                                  .trim()
                                  .split(" ")
                                  .slice(-2)
                                  .map((w) => w[0])
                                  .join("") || "BS"
                              )}
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-xs font-bold text-slate-900 truncate">
                                {getDoctorName(doctor)}
                              </h4>
                              <p className="text-[10px] text-slate-500 truncate">
                                Chuyên gia {doctor.specialtyName || specialty}
                              </p>
                              <p className="text-[9.5px] text-slate-400 truncate">
                                {doctor.experienceYears
                                  ? `${doctor.experienceYears} năm kinh nghiệm BV ĐHYD`
                                  : "15 năm kinh nghiệm BV ĐHYD"}
                              </p>
                            </div>
                          </div>

                          <div className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-700 text-[10px] font-bold shrink-0 ml-1.5">
                            <span>★ 4.9</span>
                            <span className="text-[9px] text-amber-600/80 font-normal">(128)</span>
                          </div>
                        </div>
                      ) : (
                        <div className="p-2.5 rounded-xl border border-dashed border-slate-200 bg-slate-50 text-center text-[11px] text-slate-500">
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
      {/* MODAL / POPOVER CHỌN CHUYÊN KHOA                                         */}
      {/* ========================================================================= */}
      {openSpecialtyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-2xl p-5 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <Stethoscope className="h-4 w-4 text-emerald-600" />
                Chọn chuyên khoa khám
              </h3>
              <button
                type="button"
                onClick={() => setOpenSpecialtyModal(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <input
              type="text"
              placeholder="Tìm kiếm chuyên khoa..."
              value={specialtySearch}
              onChange={(e) => setSpecialtySearch(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-600"
            />

            <div className="max-h-64 overflow-y-auto space-y-1.5 custom-scrollbar">
              {filteredSpecialties.map((item) => {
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
                    className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition text-xs font-semibold cursor-pointer ${isSelected
                      ? "border-emerald-600 bg-[#f0fdf4] text-emerald-900 font-bold"
                      : "border-slate-100 hover:border-slate-200 hover:bg-slate-50 text-slate-700"
                      }`}
                  >
                    <div className="flex items-center gap-2 flex-wrap min-w-0 pr-2">
                      <span className="truncate">{item.name}</span>
                      {isPediatric && (
                        <span className="rounded-full bg-amber-100 text-amber-800 text-[9px] font-extrabold px-2 py-0.5 shadow-2xs">
                          👶 Phù hợp cho bé
                        </span>
                      )}
                      {isWomenHealth && (
                        <span className="rounded-full bg-pink-100 text-pink-800 text-[9px] font-extrabold px-2 py-0.5 shadow-2xs">
                          🌸 Đề xuất cho bạn
                        </span>
                      )}
                      {isSeniorCare && (
                        <span className="rounded-full bg-emerald-100 text-emerald-800 text-[9px] font-extrabold px-2 py-0.5 shadow-2xs">
                          🧓 Chăm sóc người cao tuổi
                        </span>
                      )}
                    </div>
                    {isSelected && <Check className="h-4 w-4 text-emerald-600 stroke-[2.5] shrink-0" />}
                  </button>
                )
              })}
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
                    className={`w-full flex items-start gap-3 p-3.5 rounded-xl border text-left transition cursor-pointer ${isSelected
                      ? "border-emerald-600 bg-[#f0fdf4] text-emerald-950 shadow-2xs"
                      : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50 text-slate-800"
                      }`}
                  >
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg mt-0.5 ${isSelected ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-500"
                        }`}
                    >
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0 pr-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="block text-xs font-bold truncate">{branch.name}</span>
                        {distInfo && distInfo.distanceKm !== null && (
                          <span className={`rounded-full border px-2 py-0.5 text-[9px] font-extrabold ${
                            isNearest
                              ? "bg-emerald-100 border-emerald-300 text-emerald-800 shadow-2xs"
                              : "bg-slate-100 border-slate-200 text-slate-600"
                          }`}>
                            {isNearest ? `📍 Gần bạn nhất (${distInfo.formattedDistance})` : `Cách ${distInfo.formattedDistance}`}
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
