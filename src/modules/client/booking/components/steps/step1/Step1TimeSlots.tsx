"use client"

import React, { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Calendar, Check } from "lucide-react"
import type { TimeSlot as Slot, Doctor } from "../../../models/booking.model"

export interface Step1TimeSlotsProps {
  isStage3Complete: boolean
  isStage4Complete: boolean
  isHealthPackage: boolean
  isDoctorFlow: boolean
  slots: Slot[]
  time: string
  selectTimeSlot: (timeStr: string) => void
  currentSlotDoctors: any[]
  doctor: Doctor | null
  setDoctor: React.Dispatch<React.SetStateAction<Doctor | null>>
  setSelectedDoctorSlotId: (slotId: string) => void
  selectedBranchId: string
  selectedSpecialtyId: string
  specialty: string
}

export default function Step1TimeSlots({
  isStage3Complete,
  isStage4Complete,
  isHealthPackage,
  isDoctorFlow,
  slots,
  time,
  selectTimeSlot,
  currentSlotDoctors,
  doctor,
  setDoctor,
  setSelectedDoctorSlotId,
  selectedBranchId,
  selectedSpecialtyId,
  specialty,
}: Step1TimeSlotsProps) {
  const periods = [
    { code: "MORNING", label: "Buổi sáng" },
    { code: "AFTERNOON", label: "Buổi chiều" },
    { code: "EVENING", label: "Buổi tối" },
  ] as const
  const searchParams = useSearchParams()
  const requestedPeriod = searchParams.get("period") || ""
  const hasPeriodPreference = periods.some(period => period.code === requestedPeriod)
  const [periodFilter, setPeriodFilter] = useState(hasPeriodPreference ? requestedPeriod : "")
  useEffect(() => { setPeriodFilter(hasPeriodPreference ? requestedPeriod : "") }, [requestedPeriod, hasPeriodPreference])
  const groups = periods.filter(period => !periodFilter || period.code === periodFilter).map((period) => ({
    ...period,
    slots: slots.filter((slot) => slot.period === period.code),
  })).filter((group) => group.slots.length > 0)

  return (
    <div className="pt-2.5 border-t border-slate-100">
      {isHealthPackage && <p className="mb-3 text-sm leading-6 text-slate-600">Đây là giờ tiếp nhận. Nhân viên sẽ hướng dẫn và điều phối khi bạn đến; bạn không cần chọn bác sĩ, phòng hoặc số thứ tự.</p>}
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
          KHUNG GIỜ CÒN TRỐNG
        </span>
        <span className="text-[10px] text-slate-400 font-medium">
          Chọn khung giờ tiếp nhận
        </span>
      </div>

      {hasPeriodPreference && <label className="mb-3 flex flex-wrap items-center gap-2 text-sm text-slate-600">
        <span>Buổi khám</span>
        <select value={periodFilter} onChange={event => {
          const value = event.target.value
          setPeriodFilter(value)
          if (value && time && !slots.some(slot => slot.startTime === time && slot.period === value)) selectTimeSlot("")
        }} className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20">
          <option value="">Tất cả các buổi</option>
          {periods.map(period => <option key={period.code} value={period.code}>{period.label}</option>)}
        </select>
      </label>}

      {!isStage3Complete ? (
        <div className="p-3 text-center text-[11px] text-slate-400 border border-dashed border-slate-200 rounded bg-slate-50/50 flex items-center justify-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>Vui lòng bấm chọn một ngày khám ở trên để xem các khung giờ tiếp đón còn trống.</span>
        </div>
      ) : slots.length === 0 ? (
        <div className="p-3 text-center text-[11px] text-slate-400 border border-dashed border-slate-200 rounded bg-slate-50/50">
          Không có khung giờ nhận khám trong ngày này. Vui lòng chọn ngày khác.
        </div>
      ) : (
        <div className="space-y-3">
          {!groups.length && <p role="status" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">Không có khung giờ thuộc buổi đã chọn. Bạn có thể đổi buổi hoặc chọn ngày khác.</p>}
          <div className="grid gap-4 sm:grid-cols-2 items-start">
            {groups.map((group) => (
              <div key={group.code} className="space-y-1.5">
                <div className="flex items-center gap-1.5 pb-1 border-b border-slate-100">
                  <span className="text-xs font-bold text-slate-800">{group.label}</span>
                  <span className="text-[10px] font-medium text-slate-400">({group.slots.length} khung giờ)</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {group.slots.map((slot) => {
                    const isSelected = time === slot.startTime
                    const isFull = slot.remainingCapacity <= 0
                    const remainingPct = Math.round((slot.remainingCapacity / (slot.capacity || 1)) * 100)

                    return (
                      <button
                        key={slot.id}
                        type="button"
                        disabled={isFull}
                        aria-pressed={isSelected}
                        onClick={() => selectTimeSlot(slot.startTime)}
                        title={`Còn ${slot.remainingCapacity}/${slot.capacity} chỗ (${remainingPct}% trống)`}
                        className={`py-1.5 px-2 rounded text-[11px] font-semibold border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                          isSelected
                            ? "border-slate-200 bg-[#28a745] text-white"
                            : isFull
                              ? "border-slate-100 bg-slate-50 text-slate-400 cursor-not-allowed"
                              : "border border-slate-200 bg-white hover:border-slate-300 text-slate-700"
                        }`}
                      >
                        <span>
                          {slot.startTime} - {slot.endTime}
                        </span>
                        {isFull && <span className="text-[9px] font-normal text-slate-400">(Hết)</span>}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* THÔNG BÁO TIẾP ĐÓN ĐỐI VỚI GÓI KHÁM SỨC KHỎE */}
          {isStage4Complete && isHealthPackage && (
            <div className="pt-2.5 border-t border-slate-100 flex items-center gap-2 p-3 rounded bg-slate-50 border border-slate-200 text-xs text-slate-700 font-medium animate-in fade-in duration-200">
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                Hệ thống đã tự động giữ chỗ tiếp đón lúc <strong>{time}</strong> tại cơ sở. Bác sĩ chuyên khoa phụ trách thăm khám và tư vấn kết quả sẽ do phòng khám điều phối theo ca trực.
              </span>
            </div>
          )}

          {/* BÁC SĨ PHỤ TRÁCH THĂM KHÁM (CHỈ HIỆN Ở FLOW CHUYÊN KHOA KHI ĐÃ CHỌN GIỜ) */}
          {isStage4Complete && !isDoctorFlow && !isHealthPackage && (
            <div className="pt-3 border-t border-slate-100 space-y-2 animate-in fade-in duration-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block">
                    Bác sĩ phụ trách thăm khám
                  </span>
                </div>
                <span className="text-[11px] text-slate-500 font-medium">
                  Khung giờ: <strong className="text-slate-800">{time}</strong>
                </span>
              </div>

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
                        className={`p-2.5 rounded border transition-all cursor-pointer flex items-center justify-between shadow-xs ${
                          isSelected
                            ? "border-slate-200 bg-[#28a745]/[0.06]"
                            : "border-slate-200 bg-white hover:bg-slate-50/60"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className={`h-9 w-9 rounded-full font-extrabold text-[11px] flex items-center justify-center shrink-0 overflow-hidden border ${
                              isSelected
                                ? "bg-[#28a745]/10 text-[#218838] border-slate-200"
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
                <div className="p-2.5 rounded border border-dashed border-slate-200 bg-slate-50 text-center text-[11px] text-slate-500">
                  Phòng khám sẽ tự phân bổ bác sĩ chuyên khoa phù hợp theo ca trực.
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
