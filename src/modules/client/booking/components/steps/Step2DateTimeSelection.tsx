"use client"

import React, { useState, useMemo, useEffect } from "react"
import {
  Clock,
  Check,
  Calendar,
  X,
  Info,
  Sun,
  Sunset,
  Lock,
  RotateCcw,
  MapPin,
  Stethoscope,
  UserCheck,
} from "lucide-react"
import type { Doctor, SpecialtyService, TimeSlot as Slot } from "../../services/bookingService"
import { formatDate, money, getDoctorName } from "../../utils/bookingHelpers"
import CalendarPickerModal from "../modals/CalendarPickerModal"

export interface Step2DateTimeSelectionProps {
  specialty?: string
  selectedSpecialtyId?: string
  selectedBranchId?: string
  branchName?: (branchId: string) => string
  directory?: any
  specialtyService?: SpecialtyService | null
  dates: string[]
  date: string
  chooseDate: (dateStr: string) => void
  todayStr?: string
  slots: Slot[]
  time: string
  selectTimeSlot: (timeStr: string) => void
  doctor?: Doctor | null
  setDoctor?: React.Dispatch<React.SetStateAction<Doctor | null>>
  availableDoctors?: Array<{ doctor: Doctor; slotId: string }>
  selectedDoctorSlotId?: string
  setSelectedDoctorSlotId?: (slotId: string) => void
  bookingFlow?: string
  choosesDoctor?: boolean
  isHealthPackage?: boolean
  healthPackage?: any
  onBackToService?: () => void
  slotError?: string
  onRetrySlots?: () => void
}

export default function Step2DateTimeSelection({
  specialty = "",
  selectedBranchId = "",
  branchName = (id) => id,
  directory,
  specialtyService = null,
  dates = [],
  date = "",
  chooseDate,
  todayStr = "",
  slots = [],
  time = "",
  selectTimeSlot,
  doctor = null,
  setDoctor,
  availableDoctors = [],
  selectedDoctorSlotId = "",
  setSelectedDoctorSlotId,
  bookingFlow = "",
  choosesDoctor = false,
  isHealthPackage = false,
  healthPackage = null,
  onBackToService,
  slotError = "",
  onRetrySlots,
}: Step2DateTimeSelectionProps) {
  const [showCalendarModal, setShowCalendarModal] = useState(false)

  // Visible available dates
  const displayDates = useMemo(() => {
    if (!dates || dates.length === 0) return []

    const days = ["CN", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"]
    const today = todayStr || new Date().toISOString().slice(0, 10)

    const uniqueAvailableDates = Array.from(
      new Set(dates.map((dt) => dt.slice(0, 10)))
    )
      .filter((dateStr) => dateStr >= today)
      .sort()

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

  // Auto select first date if current date invalid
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

  // Unique slots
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

  const isDoctorFlow = bookingFlow === "doctor" || Boolean(choosesDoctor)

  const selectedItemName = isHealthPackage
    ? healthPackage?.name || "Gói khám sức khỏe"
    : isDoctorFlow && doctor
      ? getDoctorName(doctor)
      : specialtyService?.name || "Dịch vụ khám"

  const selectedItemFee = isHealthPackage
    ? Number(healthPackage?.price || 0)
    : isDoctorFlow && doctor
      ? Number(
          (bookingFlow === "online-consultation"
            ? (doctor as any).onlineConsultationFee || doctor.consultationFee
            : doctor.consultationFee) || 200000
        )
      : specialtyService?.price || 0

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      {/* TÓM TẮT DỊCH VỤ / BÁC SĨ ĐÃ CHỌN Ở BƯỚC 1 */}
      <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/40 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-9 w-9 rounded-lg bg-emerald-700 text-white flex items-center justify-center shrink-0 shadow-2xs">
            {isDoctorFlow ? <UserCheck className="w-5 h-5" /> : <Stethoscope className="w-5 h-5" />}
          </div>
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100/80 px-1.5 py-0.2 rounded">
              {isHealthPackage ? "Gói khám" : isDoctorFlow ? "Bác sĩ phụ trách" : "Dịch vụ khám"}
            </span>
            <h4 className="text-xs sm:text-sm font-bold text-slate-900 truncate mt-0.5">
              {selectedItemName}
            </h4>
            <p className="text-[11px] text-slate-500 truncate">
              {specialty || doctor?.specialtyName} • {branchName(selectedBranchId)} • <strong className="text-emerald-700">{money(selectedItemFee)}</strong>
            </p>
          </div>
        </div>

        {onBackToService && (
          <button
            type="button"
            onClick={onBackToService}
            className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-800 bg-white border border-emerald-200 px-2.5 py-1.5 rounded-lg transition hover:bg-emerald-50 shrink-0 cursor-pointer shadow-2xs"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Đổi</span>
          </button>
        )}
      </div>

      {/* KHỐI CHỌN NGÀY VÀ GIỜ */}
      <div className="rounded-lg border border-slate-200/90 bg-white p-3 sm:p-4 shadow-2xs space-y-4">
        {/* SLOT ERROR BANNER */}
        {slotError && (
          <div className="flex items-center justify-between gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            <span>{slotError}</span>
            {onRetrySlots && (
              <button
                type="button"
                onClick={onRetrySlots}
                className="flex items-center gap-1 text-xs font-bold text-rose-700 hover:text-rose-800 hover:underline shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Thử lại</span>
              </button>
            )}
          </div>
        )}
        {/* CHỌN NGÀY */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
              1. CHỌN NGÀY TIẾP ĐÓN
            </span>
            <button
              type="button"
              onClick={() => setShowCalendarModal(true)}
              className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800 hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Xem lịch tháng</span>
            </button>
          </div>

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
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
              {displayDates.map((item) => {
                const isSelected = date === item.dateStr
                return (
                  <button
                    key={item.dateStr}
                    type="button"
                    onClick={() => chooseDate(item.dateStr)}
                    className={`flex-1 min-w-[70px] sm:min-w-[80px] p-2 rounded-lg border text-center transition cursor-pointer flex flex-col items-center justify-center ${isSelected
                        ? "border-emerald-600 bg-emerald-700 text-white shadow-xs font-bold"
                        : "border-slate-200 bg-white hover:border-emerald-300 text-slate-800 hover:bg-emerald-50/30"
                      }`}
                  >
                    <span className={`text-[10px] ${isSelected ? "text-emerald-100" : "text-slate-400"}`}>
                      {item.dayLabel}
                    </span>
                    <span className="text-xs font-extrabold mt-0.5">{item.dateLabel}</span>
                  </button>
                )
              })}

              <button
                type="button"
                onClick={() => setShowCalendarModal(true)}
                className={`flex-1 min-w-[75px] sm:min-w-[85px] p-2 rounded-lg border text-center transition cursor-pointer flex flex-col items-center justify-center ${isOtherDateSelected
                    ? "border-emerald-600 bg-emerald-700 text-white font-bold shadow-xs"
                    : "border-dashed border-slate-300 bg-slate-50 hover:bg-emerald-50/40 text-slate-600 hover:text-emerald-800"
                  }`}
              >
                <span className={`text-[10px] ${isOtherDateSelected ? "text-emerald-100" : "text-slate-400"}`}>
                  Khác
                </span>
                <span className="text-xs font-bold mt-0.5">
                  {isOtherDateSelected ? date.slice(5) : "Chọn ngày"}
                </span>
              </button>
            </div>
          )}
        </div>

        {/* CHỌN GIỜ */}
        <div className="space-y-2 pt-3 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
              2. CHỌN KHUNG GIỜ TIẾP ĐÓN
            </span>
            <span className="text-[10px] text-slate-400 font-medium">
              {time ? `Đã chọn: ${time}` : "Mỗi lượt khám 20 - 30 phút"}
            </span>
          </div>

          {!date ? (
            <div className="p-3 text-center text-xs text-slate-400 bg-slate-50 border border-dashed border-slate-200 rounded-lg">
              Vui lòng chọn ngày khám ở trên trước để hiển thị khung giờ.
            </div>
          ) : uniqueSlots.length === 0 ? (
            <div className="p-4 text-center text-xs text-slate-500 bg-slate-50 border border-dashed border-slate-200 rounded-lg">
              Không có khung giờ khả dụng cho ngày {formatDate(date)}. Vui lòng chọn ngày tiếp đón khác.
            </div>
          ) : (
            <div className="space-y-3">
              {morningSlots.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-800">
                    <Sun className="w-3 h-3 text-amber-500" />
                    <span>Buổi sáng</span>
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-1.5">
                    {morningSlots.map((slot) => {
                      const isSelected = time === slot.startTime
                      const isAvailable = slot.isAvailable !== false
                      return (
                        <button
                          key={slot.id || slot.startTime}
                          type="button"
                          disabled={!isAvailable}
                          onClick={() => selectTimeSlot(slot.startTime)}
                          className={`p-2 rounded-lg border text-center transition cursor-pointer text-xs font-bold flex items-center justify-center ${isSelected
                              ? "border-emerald-600 bg-emerald-700 text-white shadow-xs"
                              : isAvailable
                                ? "border-slate-200 bg-white hover:border-emerald-400 text-slate-800 hover:bg-emerald-50/30"
                                : "border-slate-100 bg-slate-50 text-slate-300 cursor-not-allowed"
                            }`}
                        >
                          {slot.startTime}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {afternoonSlots.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-orange-800">
                    <Sunset className="w-3 h-3 text-orange-500" />
                    <span>Buổi chiều</span>
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-1.5">
                    {afternoonSlots.map((slot) => {
                      const isSelected = time === slot.startTime
                      const isAvailable = slot.isAvailable !== false
                      return (
                        <button
                          key={slot.id || slot.startTime}
                          type="button"
                          disabled={!isAvailable}
                          onClick={() => selectTimeSlot(slot.startTime)}
                          className={`p-2 rounded-lg border text-center transition cursor-pointer text-xs font-bold flex items-center justify-center ${isSelected
                              ? "border-emerald-600 bg-emerald-700 text-white shadow-xs"
                              : isAvailable
                                ? "border-slate-200 bg-white hover:border-emerald-400 text-slate-800 hover:bg-emerald-50/30"
                                : "border-slate-100 bg-slate-50 text-slate-300 cursor-not-allowed"
                            }`}
                        >
                          {slot.startTime}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Phân bổ bác sĩ (khi khám chuyên khoa đã chọn giờ) */}
          {time && !isDoctorFlow && !isHealthPackage && (
            <div className="mt-2.5 pt-2.5 border-t border-slate-100 text-[11px] text-slate-500 flex items-center gap-2">
              <Info className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>
                Hệ thống tiếp đón lúc <strong>{time}</strong> - <strong>{formatDate(date, true)}</strong>. Bác sĩ chuyên khoa phụ trách thăm khám sẽ do cơ sở điều phối theo ca trực.
              </span>
            </div>
          )}
        </div>
      </div>

      {/* MODAL LỊCH THÁNG */}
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
