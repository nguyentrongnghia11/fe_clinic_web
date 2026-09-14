"use client"

import React, { useState } from "react"
import { ChevronLeft, ChevronRight, Calendar, Clock, User, ChevronDown, Info, Check, Stethoscope } from "lucide-react"
import type { Doctor, SpecialtyService, TimeSlot as Slot } from "../services/bookingService"
import type { HealthPackage, HealthPackageSchedule, HealthPackageSlot } from "@/modules/client/directory/types/directory.types"
import { formatDate, formatTime, money, getDoctorName } from "../utils/bookingHelpers"
import CalendarPickerModal from "./CalendarPickerModal"

export interface Step2TimeSelectionProps {
  isHealthPackage: boolean
  healthPackage: HealthPackage | null
  setHealthPackage: (pkg: HealthPackage) => void
  healthPackageBranches: HealthPackage[]
  healthPackageScheduleId: string
  setHealthPackageScheduleId: (id: string) => void
  branchName: (branchId: string) => string
  // Health package calendar props
  hpMonthIndex: number
  setHpMonthIndex: React.Dispatch<React.SetStateAction<number>>
  hpAvailableMonths: Array<{ label: string; year: number; month: number }>
  hpActiveMonth?: { label: string; year: number; month: number }
  hpCalendarGrid: Array<{ dateStr: string; dayNum: number } | null>
  healthPackageDates: string[]
  healthPackageSlotsForDate: Array<HealthPackageSlot & { schedule: HealthPackageSchedule }>
  todayStr: string
  // Standard flow calendar props
  monthIndex: number
  setMonthIndex: React.Dispatch<React.SetStateAction<number>>
  availableMonths: Array<{ label: string; year: number; month: number }>
  activeMonth?: { label: string; year: number; month: number }
  calendarGrid: Array<{ dateStr: string; dayNum: number } | null>
  dates: string[]
  date: string
  setDate: (d: string) => void
  time: string
  setTime: (t: string) => void
  slots: Slot[]
  loadingSlots: boolean
  chooseDate: (dateStr: string) => void
  selectTimeSlot: (timeString: string) => void
  openTimeDropdown: boolean
  setOpenTimeDropdown: React.Dispatch<React.SetStateAction<boolean>>
  // Doctor step props
  hasDoctorStep: boolean
  choosesDoctor: boolean
  doctor: Doctor | null
  setDoctor: (doc: Doctor) => void
  specialty: string
  specialtyService: SpecialtyService | null
  selectedBranchId: string
  directory: any
  openDoctorDropdown: boolean
  setOpenDoctorDropdown: React.Dispatch<React.SetStateAction<boolean>>
  loadingAvailableDoctors: boolean
  availableDoctors: Array<{ doctor: Doctor; slotId: string }>
  selectedDoctorSlotId: string
  setSelectedDoctorSlotId: (slotId: string) => void
  setError: (err: string) => void
  hideSidebar?: boolean
}

export default function Step2TimeSelection({
  isHealthPackage,
  healthPackage,
  setHealthPackage,
  healthPackageBranches,
  healthPackageScheduleId,
  setHealthPackageScheduleId,
  branchName,
  hpMonthIndex,
  setHpMonthIndex,
  hpAvailableMonths,
  hpActiveMonth,
  hpCalendarGrid,
  healthPackageDates,
  healthPackageSlotsForDate,
  todayStr,
  monthIndex,
  setMonthIndex,
  availableMonths,
  activeMonth,
  calendarGrid,
  dates,
  date,
  setDate,
  time,
  setTime,
  slots,
  loadingSlots,
  chooseDate,
  selectTimeSlot,
  openTimeDropdown,
  setOpenTimeDropdown,
  hasDoctorStep,
  choosesDoctor,
  doctor,
  setDoctor,
  specialty,
  specialtyService,
  selectedBranchId,
  directory,
  openDoctorDropdown,
  setOpenDoctorDropdown,
  loadingAvailableDoctors,
  availableDoctors,
  selectedDoctorSlotId,
  setSelectedDoctorSlotId,
  setError,
  hideSidebar = false,
}: Step2TimeSelectionProps) {
  if (isHealthPackage && healthPackage) {
    return (
      <div className={hideSidebar ? "w-full" : "grid gap-6 lg:grid-cols-[1fr_320px] items-stretch"}>
        {/* LEFT: Sub-container for Time Selection */}
        <div className={`flex flex-col justify-between ${hideSidebar ? "rounded-2xl bg-white" : "rounded-2xl border border-slate-200/80 bg-white p-6"}`}>
          {!hideSidebar && (
            <div>
              <h2 className="text-base font-bold text-slate-900">Chọn thời gian khám</h2>
              <p className="mt-0.5 text-xs text-slate-500 font-medium">Vui lòng chọn ngày và khung giờ nhận khám gói dịch vụ.</p>
            </div>
          )}

          {healthPackage.sessionType === "MORNING" && (
            <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900">
              <span className="text-base leading-none mt-0.5">☀️</span>
              <div>
                <p className="font-bold">Gói khám chỉ tiếp nhận vào buổi sáng (07:30 – 11:30)</p>
                <p className="mt-0.5 text-[11px] text-amber-700 font-normal">
                  Khuyến cáo: Quý khách vui lòng nhịn ăn sáng ít nhất 6–8 tiếng để kết quả xét nghiệm máu và siêu âm đạt độ chính xác cao nhất.
                </p>
              </div>
            </div>
          )}
          {healthPackage.sessionType === "AFTERNOON" && (
            <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50/70 p-3 text-xs text-blue-900">
              <span className="text-base leading-none mt-0.5">🌤️</span>
              <div>
                <p className="font-bold">Gói khám tiếp nhận vào buổi chiều (13:30 – 17:00)</p>
              </div>
            </div>
          )}
          {healthPackage.sessionType === "EVENING" && (
            <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-indigo-200 bg-indigo-50/70 p-3 text-xs text-indigo-900">
              <span className="text-base leading-none mt-0.5">🌙</span>
              <div>
                <p className="font-bold">Gói khám ngoài giờ buổi tối (17:00 – 20:30)</p>
                <p className="mt-0.5 text-[11px] text-indigo-700 font-normal">
                  Phù hợp cho bệnh nhân bận rộn cần thăm khám sau giờ làm việc hành chính.
                </p>
              </div>
            </div>
          )}
          {healthPackage.sessionType === "OFFICE_HOURS" && (
            <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs text-slate-800">
              <span className="text-base leading-none mt-0.5">🕒</span>
              <div>
                <p className="font-bold">Tiếp nhận trong giờ hành chính (07:30 – 17:00)</p>
              </div>
            </div>
          )}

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
                      setHealthPackage(item)
                      setHealthPackageScheduleId("")
                      setDate("")
                      setTime("")
                    }}
                    className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all duration-200 ${
                      healthPackage.id === item.id
                        ? "border-emerald-600 bg-emerald-50 text-emerald-700 shadow-sm"
                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50/50 hover:text-slate-900"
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
                      return <div key={`empty-${idx}`} className="aspect-square" />
                    }

                    const { dateStr, dayNum } = cell
                    const hasSchedule = healthPackageDates.some((d) => d.slice(0, 10) === dateStr)
                    const isSelected = date === dateStr
                    const isToday = dateStr === todayStr

                    return (
                      <button
                        key={dateStr}
                        type="button"
                        disabled={!hasSchedule}
                        onClick={() => {
                          setDate(dateStr)
                          setTime("")
                          setHealthPackageScheduleId("")
                        }}
                        className={`aspect-square relative flex flex-col items-center justify-center rounded-xl text-xs font-semibold transition-all ${
                          isSelected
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
                          <span className={`absolute bottom-1 h-1 w-1 rounded-full ${isToday ? "bg-emerald-600" : "bg-emerald-500"}`} />
                        )}
                      </button>
                    )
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
                    ["Buổi chiều", healthPackageSlotsForDate.filter((item) => Number(formatTime(item.startTime).slice(0, 2)) >= 12)],
                  ] as const).map(
                    ([label, periodSchedules]) =>
                      periodSchedules.length > 0 && (
                        <div key={label}>
                          <div className="flex items-center gap-1.5 mb-2.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</p>
                          </div>
                          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                            {periodSchedules.map((schedule) => {
                              const isSelected = healthPackageScheduleId === schedule.id
                              const remaining = Math.max(0, schedule.capacity - schedule.occupiedCount)
                              return (
                                <button
                                  key={schedule.id}
                                  type="button"
                                  onClick={() => {
                                    setHealthPackageScheduleId(schedule.id)
                                    setTime(formatTime(schedule.startTime))
                                  }}
                                  className={`rounded-xl border p-3 text-center transition-all duration-200 ${
                                    isSelected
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
                              )
                            })}
                          </div>
                        </div>
                      )
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT: Unified Service & Pricing Card (Image Match) */}
        {!hideSidebar && (
          <aside className="rounded-2xl border border-[#dbe7d5] bg-[#f1f6eb] p-5 shadow-xs flex flex-col justify-between h-full space-y-4">
          <div className="space-y-3.5">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white border border-[#d2e0cb] text-slate-700 font-bold text-sm shadow-2xs">
                GK
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-700 bg-white/80 border border-[#dbe7d5] px-2 py-0.5 rounded-md">
                  Gói khám sức khỏe
                </span>
                <h4 className="text-sm font-bold text-slate-900 mt-1 truncate">{healthPackage.name}</h4>
              </div>
            </div>

            <div className="pt-3 border-t border-[#dbe7d5] space-y-2.5 text-xs">
              <div className="pl-3 border-l-2 border-slate-300">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">Thời gian khám</span>
                <strong className="text-slate-900 font-bold text-sm block mt-0.5">
                  {healthPackageSlotsForDate.find((slot) => slot.id === healthPackageScheduleId)
                    ? `${formatTime(healthPackageSlotsForDate.find((slot) => slot.id === healthPackageScheduleId)!.startTime)} – ${formatTime(healthPackageSlotsForDate.find((slot) => slot.id === healthPackageScheduleId)!.endTime)}`
                    : time || "Chưa chọn giờ"}
                </strong>
                <span className="text-slate-600 text-[11px] block mt-0.5">
                  {date ? formatDate(date, true) : "Chưa chọn ngày"}
                </span>
              </div>

              <div className="pl-3 border-l-2 border-slate-300">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">Cơ sở & Địa điểm</span>
                <span className="font-semibold text-slate-900 block">{branchName(healthPackage.branchId)}</span>
                <span className="text-slate-600 text-[11px] block mt-0.5">
                  {healthPackageSlotsForDate.find((slot) => slot.id === healthPackageScheduleId)?.schedule.room.name || "Phòng khám sàng lọc"}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-3.5 border-t border-[#dbe7d5] flex-1 flex flex-col justify-between">
            <div>
              <h4 className="pb-2 text-xs font-bold uppercase tracking-wider text-slate-700">Chi phí Dự kiến</h4>
              <dl className="mt-2 space-y-2 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-600">Phí gói khám</dt>
                  <dd className="font-semibold text-slate-900">{money(Number(healthPackage.price))}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-600">Phí dịch vụ</dt>
                  <dd className="font-semibold text-slate-900">{money(0)}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-2 border-t border-[#dbe7d5] pt-2.5 mt-2">
                  <dt className="font-bold text-slate-900 text-sm">Tổng cộng</dt>
                  <dd className="text-lg font-black text-slate-900">{money(Number(healthPackage.price))}</dd>
                </div>
              </dl>
            </div>
            <div className="mt-3 pt-2 border-t border-[#dbe7d5] text-center">
              <p className="text-[11px] text-slate-500">Đã bao gồm VAT nếu có · Thanh toán an toàn</p>
            </div>
          </div>
        </aside>
        )}
      </div>
    )
  }

  if (!isHealthPackage && (doctor || specialtyService)) {
    return (
      <div className={hideSidebar ? "w-full" : "grid gap-6 lg:grid-cols-[1fr_320px] items-stretch"}>
        {/* LEFT: Sub-container for Time Selection */}
        <div className={`flex flex-col justify-between ${hideSidebar ? "rounded-2xl bg-white" : "rounded-2xl border border-slate-200/80 bg-white p-6"}`}>
          {!hideSidebar && (
            <div>
              <h2 className="text-base font-bold text-slate-900">Chọn thời gian khám</h2>
              <p className="mt-0.5 text-xs text-slate-500 font-medium">Vui lòng chọn ngày và khung giờ khám phù hợp.</p>
            </div>
          )}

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
                  <span className="text-xs font-bold text-slate-800 px-2">{activeMonth?.label || "Chọn ngày"}</span>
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
                      return <div key={`empty-${idx}`} className="aspect-square" />
                    }

                    const { dateStr, dayNum } = cell
                    const hasSchedule = dates.some((d) => d.slice(0, 10) === dateStr)
                    const isSelected = date === dateStr
                    const isToday = dateStr === todayStr

                    return (
                      <button
                        key={dateStr}
                        type="button"
                        disabled={!hasSchedule}
                        onClick={() => chooseDate(dateStr)}
                        className={`aspect-square relative flex flex-col items-center justify-center rounded-xl text-xs font-semibold transition-all ${
                          isSelected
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
                          <span className={`absolute bottom-1 h-1 w-1 rounded-full ${isToday ? "bg-emerald-600" : "bg-emerald-500"}`} />
                        )}
                      </button>
                    )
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
                        setOpenTimeDropdown(!openTimeDropdown)
                        setOpenDoctorDropdown(false)
                      }}
                      className={`w-full flex items-center justify-between p-3 bg-slate-50/50 border rounded-2xl text-left transition-all hover:bg-white disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed ${
                        openTimeDropdown ? "border-emerald-500 ring-4 ring-emerald-100/50 bg-white" : "border-slate-100 hover:border-emerald-350"
                      }`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span className={`p-2.5 rounded-full shrink-0 flex items-center justify-center ${!date ? "bg-slate-100 text-slate-400" : "bg-emerald-50 text-emerald-600 shadow-sm"}`}>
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
                            ["Buổi sáng", slots.filter((slot) => Number(slot.startTime.slice(0, 2)) < 12)],
                            ["Buổi chiều", slots.filter((slot) => Number(slot.startTime.slice(0, 2)) >= 12)],
                          ] as const).map(
                            ([label, periodSlots]) =>
                              periodSlots.length > 0 && (
                                <div key={label} className="mb-4 last:mb-0">
                                  <div className="flex items-center gap-1.5 mb-2.5 px-2.5">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                    <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">{label}</p>
                                  </div>
                                  <div className="grid grid-cols-3 gap-2">
                                    {periodSlots.map((item) => {
                                      const isSelected = time === item.startTime
                                      return (
                                        <button
                                          type="button"
                                          key={item.id}
                                          onClick={() => selectTimeSlot(item.startTime)}
                                          className={`rounded-xl py-2 px-1.5 text-center transition-all text-xs font-bold border ${
                                            isSelected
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
                                      )
                                    })}
                                  </div>
                                </div>
                              )
                          )}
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
                          setOpenDoctorDropdown(!openDoctorDropdown)
                          setOpenTimeDropdown(false)
                        }}
                        className={`w-full flex items-center justify-between p-3 bg-slate-50/50 border rounded-2xl text-left transition-all hover:bg-white disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed ${
                          openDoctorDropdown ? "border-emerald-500 ring-4 ring-emerald-100/50 bg-white" : "border-slate-100 hover:border-emerald-350"
                        }`}
                      >
                        <span className="flex items-center gap-3 min-w-0">
                          <span className={`p-2.5 rounded-full shrink-0 flex items-center justify-center ${!time ? "bg-slate-100 text-slate-400" : "bg-emerald-50 text-emerald-600 shadow-sm"}`}>
                            <User className="h-4.5 w-4.5" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-455 leading-none">Bác sĩ khám</span>
                            <span className="block text-xs font-extrabold text-slate-800 mt-1 truncate">
                              {!time
                                ? "Chọn khung giờ trước"
                                : selectedDoctorSlotId && doctor
                                ? getDoctorName(doctor)
                                : "Chọn bác sĩ khám"}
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
                                  const isSelected = selectedDoctorSlotId === slotId
                                  return (
                                    <button
                                      type="button"
                                      key={item.id}
                                      onClick={() => {
                                        setDoctor({ ...item, consultationFee: specialtyService?.price ?? item.consultationFee })
                                        setSelectedDoctorSlotId(slotId)
                                        setOpenDoctorDropdown(false)
                                        setError("")
                                      }}
                                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-all border ${
                                        isSelected
                                          ? "bg-emerald-600 text-white font-semibold shadow-[0_4px_12px_rgba(5,150,105,0.2)] border-transparent"
                                          : "bg-white text-slate-700 hover:bg-slate-50 border-slate-100 hover:border-emerald-100/50"
                                      }`}
                                    >
                                      <div
                                        className={`grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-xl font-bold text-xs ring-2 ${
                                          isSelected ? "bg-emerald-400/30 ring-white/20 text-white" : "bg-emerald-50 ring-emerald-500/10 text-emerald-700"
                                        }`}
                                      >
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
                                  )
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

        {/* RIGHT: Unified Service & Pricing Card (Image Match) */}
        {!hideSidebar && (
          <aside className="rounded-2xl border border-[#dbe7d5] bg-[#f1f6eb] p-5 shadow-xs flex flex-col justify-between h-full space-y-4">
            <div className="space-y-3.5">
              <div className="flex items-center gap-3">
                {choosesDoctor && doctor ? (
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-[#d2e0cb] bg-white shadow-2xs">
                    <img
                      src={doctor.avatarUrl || "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=300"}
                      alt={getDoctorName(doctor)}
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        e.currentTarget.src = "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=300"
                      }}
                    />
                  </div>
                ) : (
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white border border-[#d2e0cb] text-slate-700 font-bold text-sm shadow-2xs">
                    <Stethoscope className="h-5 w-5 text-slate-500" strokeWidth={1.75} />
                  </div>
                )}
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-700 bg-white/80 border border-[#dbe7d5] px-2 py-0.5 rounded-md">
                    {choosesDoctor ? "Bác sĩ chuyên khoa" : "Dịch vụ chuyên khoa"}
                  </span>
                  <h4 className="text-sm font-bold text-slate-900 mt-1 truncate">
                    {choosesDoctor ? getDoctorName(doctor) : specialtyService?.name || "Khám chuyên khoa"}
                  </h4>
                  {doctor && (
                    <p className="text-xs text-slate-600 font-medium mt-0.5">Khoa {doctor.specialtyName || specialty}</p>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-[#dbe7d5] space-y-2.5 text-xs">
                <div className="pl-3 border-l-2 border-slate-300">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                    Thời gian khám
                  </span>
                  <strong className="text-slate-900 font-bold text-sm block mt-0.5">
                    {time
                      ? `${time}${slots.find((s) => s.startTime === time)?.endTime ? ` – ${slots.find((s) => s.startTime === time)?.endTime}` : ""}`
                      : "Chưa chọn giờ"}
                  </strong>
                  <span className="text-slate-600 text-[11px] block mt-0.5">
                    {date ? formatDate(date, true) : "Chưa chọn ngày"}
                  </span>
                </div>

                <div className="pl-3 border-l-2 border-slate-300">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                    Cơ sở & Địa điểm
                  </span>
                  <span className="font-semibold text-slate-900 block">
                    {branchName(doctor?.branchId || selectedBranchId)}
                  </span>
                  <span className="text-slate-600 text-[11px] block mt-0.5">
                    {slots.find((s) => s.startTime === time)?.room?.name || "Phòng khám sàng lọc"}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-3.5 border-t border-[#dbe7d5] flex-1 flex flex-col justify-between">
              <div>
                <h4 className="pb-2 text-xs font-bold uppercase tracking-wider text-slate-700">Chi phí Dự kiến</h4>
                <dl className="mt-2 space-y-2 text-xs">
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-600">Phí khám chuyên khoa</dt>
                    <dd className="font-semibold text-slate-900">
                      {money(specialtyService?.price ?? doctor?.consultationFee ?? 0)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-600">Phí tiện ích dịch vụ</dt>
                    <dd className="font-semibold text-slate-900">{money(10000)}</dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-2 border-t border-[#dbe7d5] pt-2.5 mt-2">
                    <dt className="font-bold text-slate-900 text-sm">Tổng cộng</dt>
                    <dd className="text-lg font-black text-slate-900">
                      {money((specialtyService?.price ?? doctor?.consultationFee ?? 0) + 10000)}
                    </dd>
                  </div>
                </dl>
              </div>
              <div className="mt-3 pt-2 border-t border-[#dbe7d5] text-center">
                <p className="text-[11px] text-slate-500">Đã bao gồm VAT nếu có · Thanh toán an toàn</p>
              </div>
            </div>
          </aside>
        )}
      </div>
    )
  }

  return null
}
