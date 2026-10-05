"use client"

import React from "react"
import { Calendar, Check } from "lucide-react"
import type { TimeSlot as Slot, Doctor } from "../../../services/bookingService"

export interface Step1TimeSlotsProps {
  isStage3Complete: boolean
  isStage4Complete: boolean
  isHealthPackage: boolean
  isDoctorFlow: boolean
  slots: Slot[]
  morningSlots: Slot[]
  afternoonSlots: Slot[]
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
  morningSlots,
  afternoonSlots,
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
  return (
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
              <div className="flex items-center gap-1.5 pb-1 border-b border-slate-100">
                <span className="text-xs font-bold text-slate-800">Buổi sáng</span>
                <span className="text-[10px] font-medium text-slate-400">
                  ({morningSlots.length} khung giờ)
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
                        className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                          isSelected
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
              <div className="flex items-center gap-1.5 pb-1 border-b border-slate-100">
                <span className="text-xs font-bold text-slate-800">Buổi chiều</span>
                <span className="text-[10px] font-medium text-slate-400">
                  ({afternoonSlots.length} khung giờ)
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
                        className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                          isSelected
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

          {/* BÁC SĨ PHỤ TRÁCH THĂM KHÁM (CHỈ HIỆN Ở FLOW CHUYÊN KHOA KHI ĐÃ CHỌN GIỜ) */}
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
  )
}
