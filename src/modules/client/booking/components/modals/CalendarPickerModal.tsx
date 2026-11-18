"use client";

import { useMemo, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight, X } from "lucide-react";

interface CalendarPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  doctorName?: string;
  selectedDate: string;
  availableDates: string[];
  onSelectDate: (dateStr: string) => void;
}

export default function CalendarPickerModal({
  isOpen,
  onClose,
  doctorName,
  selectedDate,
  availableDates,
  onSelectDate,
}: CalendarPickerModalProps) {
  const [calendarViewMonth, setCalendarViewMonth] = useState<Date>(() => {
    if (selectedDate) {
      const d = new Date(selectedDate);
      if (!isNaN(d.getTime())) return d;
    }
    return new Date();
  });

  // Tạo lưới lịch tháng trực quan (Interactive Monthly Calendar)
  const calendarDays = useMemo(() => {
    const year = calendarViewMonth.getFullYear();
    const month = calendarViewMonth.getMonth(); // 0-indexed

    // Ngày 1 của tháng
    const firstDay = new Date(year, month, 1);
    // Thứ của ngày 1 (0: CN, 1: T2, ..., 6: T7) -> đưa Thứ 2 về 0, Chủ Nhật về 6
    const startDayIndex = (firstDay.getDay() + 6) % 7;

    // Tổng số ngày trong tháng này
    const totalDays = new Date(year, month + 1, 0).getDate();

    // Hôm nay dạng YYYY-MM-DD
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

    const days: Array<{
      dayNum: number;
      dateStr: string;
      isPast: boolean;
      isAvailable: boolean;
      isSelected: boolean;
      isToday: boolean;
    }> = [];

    for (let d = 1; d <= totalDays; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      days.push({
        dayNum: d,
        dateStr,
        isPast: dateStr < todayStr,
        isAvailable: availableDates.includes(dateStr),
        isSelected: dateStr === selectedDate,
        isToday: dateStr === todayStr,
      });
    }

    return {
      year,
      month,
      startDayIndex,
      days,
    };
  }, [calendarViewMonth, availableDates, selectedDate]);

  const isPrevMonthDisabled = useMemo(() => {
    const now = new Date();
    return (
      calendarViewMonth.getFullYear() < now.getFullYear() ||
      (calendarViewMonth.getFullYear() === now.getFullYear() &&
        calendarViewMonth.getMonth() <= now.getMonth())
    );
  }, [calendarViewMonth]);

  const handlePrevMonth = () => {
    setCalendarViewMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCalendarViewMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[10002] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150">
      {/* Backdrop bấm ngoài để đóng */}
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-sm sm:max-w-md p-4 sm:p-6 z-10 space-y-4 mx-auto">
        {/* Header Modal */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#28a745]/5 text-[#218838] flex items-center justify-center border border-[#28a745]/15">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Lịch làm việc của bác sĩ</h3>
              {doctorName && (
                <p className="text-[11px] text-slate-500">
                  BS. {doctorName}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng lịch"
            className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Thanh chuyển tháng (Previous / Next Month) */}
        <div className="flex items-center justify-between px-1 py-0.5">
          <button
            type="button"
            disabled={isPrevMonthDisabled}
            onClick={handlePrevMonth}
            className={`p-1.5 rounded-lg border transition ${
              isPrevMonthDisabled
                ? "opacity-30 border-transparent text-slate-300 cursor-not-allowed"
                : "border-slate-200 hover:bg-slate-100 text-slate-700 cursor-pointer"
            }`}
            title="Tháng trước"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <span className="text-sm font-bold text-slate-800">
            Tháng {calendarDays.month + 1}, {calendarDays.year}
          </span>

          <button
            type="button"
            onClick={handleNextMonth}
            className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 transition cursor-pointer"
            title="Tháng sau"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Bảng lưới Lịch (Calendar Grid) */}
        <div>
          {/* Thứ trong tuần */}
          <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
            {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((dayName, idx) => (
              <div
                key={dayName}
                className={`text-[11px] font-bold py-1 ${
                  idx >= 5 ? "text-amber-600" : "text-slate-500"
                }`}
              >
                {dayName}
              </div>
            ))}
          </div>

          {/* Các ngày trong tháng */}
          <div className="grid grid-cols-7 gap-1">
            {/* Ô trống trước ngày 1 */}
            {Array.from({ length: calendarDays.startDayIndex }).map((_, i) => (
              <div key={`empty-${i}`} className="h-9" />
            ))}

            {/* Ngày trong tháng */}
            {calendarDays.days.map((item) => {
              const isClickable = !item.isPast;

              return (
                <button
                  key={item.dateStr}
                  type="button"
                  disabled={!isClickable}
                  onClick={() => {
                    if (isClickable) {
                      onSelectDate(item.dateStr);
                      onClose();
                    }
                  }}
                  aria-label={`Ngày ${item.dayNum}/${calendarDays.month + 1}/${calendarDays.year}`}
                  aria-pressed={item.isSelected}
                  className={`h-9 rounded border flex flex-col items-center justify-center relative transition text-xs font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#28a745] ${
                    item.isSelected
                      ? "bg-[#28a745] border-[#28a745] text-white"
                      : item.isAvailable
                      ? "bg-[#28a745]/5 text-[#218838] font-bold border-[#28a745]/25 hover:bg-[#28a745]/10 hover:border-[#28a745] cursor-pointer"
                      : item.isPast
                      ? "border-transparent text-slate-500 cursor-not-allowed"
                      : "border-transparent text-slate-800 hover:bg-slate-100 cursor-pointer"
                  }`}
                >
                  <span>{item.dayNum}</span>
                  {/* Chấm tròn chỉ báo bác sĩ có lịch trực */}
                  {item.isAvailable && !item.isSelected && (
                    <span className="w-1 h-1 rounded-full bg-[#28a745] -mt-0.5" />
                  )}
                  {item.isSelected && (
                    <span className="w-1 h-1 rounded-full bg-white/80 -mt-0.5" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Chú thích trạng thái lịch */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#28a745]" />
            <span>Có lịch trực</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#28a745]" />
            <span className="font-semibold text-[#218838]">Đang chọn</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-slate-200" />
            <span className="text-slate-400">Không có lịch</span>
          </div>
        </div>
      </div>
    </div>
  );
}
