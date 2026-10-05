"use client"

import React from "react"
import { Calendar } from "lucide-react"

export interface DisplayDateItem {
  dateStr: string
  dayLabel: string
  dateLabel: string
  isToday: boolean
  hasSchedule: boolean
}

export interface Step1DateSelectorProps {
  displayDates: DisplayDateItem[]
  date: string
  chooseDate: (dateStr: string) => void
  isOtherDateSelected: boolean
  onOpenCalendarModal: () => void
}

export default function Step1DateSelector({
  displayDates,
  date,
  chooseDate,
  isOtherDateSelected,
  onOpenCalendarModal,
}: Step1DateSelectorProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
          CHỌN NGÀY
        </span>
        <button
          type="button"
          onClick={onOpenCalendarModal}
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
            onClick={onOpenCalendarModal}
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
                className={`py-1.5 px-1 rounded-lg border text-center transition cursor-pointer flex flex-col items-center justify-center relative ${
                  isSelected
                    ? "border border-emerald-500 bg-white shadow-xs z-10"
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
                    isSelected ? "font-black text-slate-900" : "font-bold text-slate-800"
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
            onClick={onOpenCalendarModal}
            className={`py-1.5 px-1 rounded-lg border text-center transition cursor-pointer flex flex-col items-center justify-center ${
              isOtherDateSelected
                ? "border border-emerald-500 bg-white text-slate-900 shadow-xs z-10"
                : "bg-white hover:bg-slate-50/80 border-dashed border-slate-300 hover:border-emerald-500 text-slate-600 hover:text-emerald-700"
            }`}
          >
            <Calendar
              className={`w-3.5 h-3.5 mb-0.5 ${isOtherDateSelected ? "text-emerald-700" : "text-slate-400"}`}
            />
            <span
              className={`text-[10px] ${isOtherDateSelected ? "font-black text-slate-900" : "font-bold"}`}
            >
              {isOtherDateSelected && date
                ? `${date.slice(8, 10)}/${date.slice(5, 7)}`
                : "Ngày khác"}
            </span>
          </button>
        </div>
      )}
    </div>
  )
}
