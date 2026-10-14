"use client"

import React from "react"
import { Info, Stethoscope } from "lucide-react"
import type { PatientProfile, Doctor, SpecialtyService, TimeSlot as Slot } from "../../services/bookingService"
import type { HealthPackage, HealthPackageSchedule } from "@/modules/client/directory/types/directory.types"
import { formatDate, formatTime, money, ageFromDob, getDoctorName } from "../../utils/bookingHelpers"
import VoucherInputSection, { AppliedVoucherState } from "../VoucherInputSection"

export interface Step4BookingConfirmationProps {
  isHealthPackage: boolean
  bookingMethodCode?: string
  healthPackage: HealthPackage | null
  healthPackageSchedule: HealthPackageSchedule | null
  healthPackageSlot: { startTime: string; endTime: string } | null
  selectedProfile: PatientProfile | null
  doctor: Doctor | null
  specialtyService: SpecialtyService | null
  choosesDoctor: boolean
  date: string
  time: string
  slots: Slot[]
  branchName: (branchId: string) => string
  onEditProfile: () => void
  appliedVoucher?: AppliedVoucherState | null
  onApplyVoucher?: (voucher: AppliedVoucherState | null) => void
}

export type Step4ConfirmationProps = Step4BookingConfirmationProps

export default function Step4Confirmation({
  isHealthPackage,
  bookingMethodCode,
  healthPackage,
  healthPackageSchedule,
  healthPackageSlot,
  selectedProfile,
  doctor,
  specialtyService,
  choosesDoctor,
  date,
  time,
  slots,
  branchName,
  onEditProfile,
  appliedVoucher,
  onApplyVoucher,
}: Step4BookingConfirmationProps) {
  if (!selectedProfile) return null

  if (isHealthPackage && healthPackage && healthPackageSchedule && healthPackageSlot) {
    return (
      <div className="grid gap-5 lg:grid-cols-[1fr_360px] items-start">
        {/* LEFT BLOCK: Detailed Patient Profile Card & Voucher Selection */}
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs flex flex-col justify-between">
            <div className="space-y-4">
              {/* Header */}
              <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Thông tin người khám</h3>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">Hồ sơ bệnh nhân được sử dụng để đăng ký lịch khám</p>
                </div>
                <button
                  type="button"
                  onClick={onEditProfile}
                  className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 hover:underline cursor-pointer bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 transition"
                >
                  Đổi hồ sơ
                </button>
              </div>

              {/* Patient Name & Primary Badges */}
              <div className="flex flex-wrap items-center gap-2.5">
                <h4 className="text-lg font-bold text-slate-900">{selectedProfile.fullName}</h4>
                {selectedProfile.patientCode && (
                  <span className="font-mono text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                    {selectedProfile.patientCode}
                  </span>
                )}
                <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                  {selectedProfile.relationshipToAccount === "SELF"
                    ? "Chủ tài khoản"
                    : selectedProfile.relationshipToAccount === "CHILD"
                    ? "Con"
                    : selectedProfile.relationshipToAccount === "SPOUSE"
                    ? "Vợ/Chồng"
                    : selectedProfile.relationshipToAccount === "PARENT"
                    ? "Cha/Mẹ"
                    : "Người thân"}
                </span>
              </div>

              {/* Detailed Information Grid */}
              <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-3 border-t border-slate-100 text-xs">
                <div>
                  <dt className="text-[10px] font-medium uppercase tracking-wider text-slate-400">Ngày sinh</dt>
                  <dd className="font-medium text-slate-800 mt-0.5">
                    {new Date(selectedProfile.dateOfBirth).toLocaleDateString("vi-VN")}
                    {ageFromDob(selectedProfile.dateOfBirth) !== null && (
                      <span className="text-slate-500 font-normal"> ({ageFromDob(selectedProfile.dateOfBirth)} tuổi)</span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-medium uppercase tracking-wider text-slate-400">Giới tính</dt>
                  <dd className="font-medium text-slate-800 mt-0.5">
                    {selectedProfile.gender === "MALE" ? "Nam" : selectedProfile.gender === "FEMALE" ? "Nữ" : selectedProfile.gender === "OTHER" ? "Khác" : "Chưa cung cấp"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-medium uppercase tracking-wider text-slate-400">Số điện thoại</dt>
                  <dd className="font-medium text-slate-800 mt-0.5">
                    {selectedProfile.phoneNumber || "Chưa cung cấp"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-medium uppercase tracking-wider text-slate-400">Số CCCD / Định danh</dt>
                  <dd className="font-medium text-slate-800 mt-0.5">
                    {selectedProfile.nationalId || "Chưa cung cấp"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-medium uppercase tracking-wider text-slate-400">Mã thẻ BHYT / BHXH</dt>
                  <dd className="font-medium text-slate-800 mt-0.5">
                    {selectedProfile.healthInsuranceNumber || "Chưa cung cấp"}
                  </dd>
                </div>
                <div className="sm:col-span-3">
                  <dt className="text-[10px] font-medium uppercase tracking-wider text-slate-400">Địa chỉ cư trú</dt>
                  <dd className="font-medium text-slate-800 mt-0.5">
                    {selectedProfile.address || selectedProfile.streetAddress || "Chưa cung cấp"}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-500">
              <Info className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>Vui lòng kiểm tra kỹ thông tin hành chính trước khi xác nhận đặt khám.</span>
            </div>
          </div>

          {/* VOUCHER / DISCOUNT SELECTION (CỘT TRÁI) */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <VoucherInputSection
              subtotal={Number(healthPackage.price)}
              appliedVoucher={appliedVoucher || null}
              onApplyVoucher={onApplyVoucher || (() => {})}
            />
          </div>
        </div>

        {/* RIGHT BLOCK: Unified Service & Pricing Card */}
        <div className="rounded-2xl border border-[#dbe7d5] bg-[#f1f6eb] p-5 shadow-xs flex flex-col justify-between space-y-4">
          <div className="space-y-3.5">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white border border-[#d2e0cb] text-slate-700 font-bold text-sm shadow-2xs">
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
                  {formatTime(healthPackageSlot.startTime)} – {formatTime(healthPackageSlot.endTime)}
                </strong>
                <span className="text-slate-600 text-[11px] block mt-0.5">{formatDate(healthPackageSchedule.examDate, true)}</span>
              </div>
              <div className="pl-3 border-l-2 border-slate-300">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">Cơ sở & Địa điểm</span>
                <span className="font-semibold text-slate-900 block">{branchName(healthPackage.branchId)}</span>
                <span className="text-slate-600 text-[11px] block mt-0.5">{healthPackageSchedule.room.name}</span>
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
                  <dt className="text-slate-600">Phí tiện ích dịch vụ</dt>
                  <dd className="font-semibold text-slate-900">{money(10000)}</dd>
                </div>
                {appliedVoucher && appliedVoucher.discountAmount > 0 && (
                  <div className="flex justify-between gap-2 text-emerald-700 font-medium">
                    <dt>Mã ưu đãi ({appliedVoucher.code})</dt>
                    <dd className="font-bold">-{money(appliedVoucher.discountAmount)}</dd>
                  </div>
                )}
                <div className="flex items-baseline justify-between gap-2 border-t border-[#dbe7d5] pt-2.5 mt-2">
                  <dt className="font-bold text-slate-900 text-sm">Tổng cộng</dt>
                  <dd className="text-lg font-black text-slate-900">
                    {money(Math.max(0, Number(healthPackage.price) + 10000 - (appliedVoucher?.discountAmount || 0)))}
                  </dd>
                </div>
              </dl>
            </div>
            <div className="mt-3 pt-2 border-t border-[#dbe7d5] text-center">
              <p className="text-[11px] text-slate-500">Đã bao gồm VAT nếu có · Thanh toán an toàn</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!isHealthPackage && doctor) {
    return (
      <div className="grid gap-5 lg:grid-cols-[1fr_360px] items-start">
        {/* LEFT BLOCK: Detailed Patient Profile Card & Voucher Selection */}
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs flex flex-col justify-between">
            <div className="space-y-4">
              {/* Header */}
              <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Thông tin người khám</h3>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">Hồ sơ bệnh nhân được sử dụng để đăng ký lịch khám</p>
                </div>
                <button
                  type="button"
                  onClick={onEditProfile}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                >
                  Đổi hồ sơ
                </button>
              </div>

              {/* Grid 2 cột thông tin chi tiết */}
              <div className="grid gap-3.5 sm:grid-cols-2 text-xs">
                <div className="space-y-1">
                  <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400">Họ và tên</span>
                  <p className="font-medium text-slate-800 text-xs sm:text-sm">{selectedProfile.fullName}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400">Mã bệnh nhân</span>
                  <p className="font-medium text-slate-800 text-xs sm:text-sm">{selectedProfile.patientCode || "Tạo mới khi đến khám"}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400">Số điện thoại</span>
                  <p className="font-medium text-slate-800 text-xs sm:text-sm">{selectedProfile.phoneNumber || "Chưa cập nhật"}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400">CCCD / Định danh</span>
                  <p className="font-medium text-slate-800 text-xs sm:text-sm">{selectedProfile.nationalId || "Chưa cập nhật"}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400">Ngày sinh & Giới tính</span>
                  <p className="font-medium text-slate-800 text-xs sm:text-sm">
                    {formatDate(selectedProfile.dateOfBirth)} ({ageFromDob(selectedProfile.dateOfBirth)} tuổi) ·{" "}
                    {selectedProfile.gender === "MALE" ? "Nam" : selectedProfile.gender === "FEMALE" ? "Nữ" : "Khác"}
                  </p>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400">Địa chỉ</span>
                  <p className="font-medium text-slate-800 text-xs sm:text-sm line-clamp-2">{selectedProfile.address || selectedProfile.streetAddress || "Chưa cập nhật"}</p>
                </div>
              </div>

              {/* Thông tin y tế cơ bản nếu có */}
              {(selectedProfile.bloodGroup || selectedProfile.allergies) && (
                <div className="pt-3 border-t border-slate-100 flex items-center gap-4 text-xs">
                  {selectedProfile.bloodGroup && (
                    <span className="inline-flex items-center gap-1 text-slate-600">
                      <span className="text-slate-400">Nhóm máu:</span>
                      <strong className="text-slate-800 font-bold">{selectedProfile.bloodGroup}</strong>
                    </span>
                  )}
                  {selectedProfile.allergies && (
                    <span className="inline-flex items-center gap-1 text-slate-600">
                      <span className="text-slate-400">Dị ứng:</span>
                      <strong className="text-amber-700 font-semibold">{selectedProfile.allergies}</strong>
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-500">
              <Info className="h-4 w-4 shrink-0 text-slate-400" />
              <span>Vui lòng mang theo CCCD gắn chip khi đến cơ sở để đối soát thông tin nhanh chóng.</span>
            </div>
          </div>

          {/* NHẬP MÃ ƯU ĐÃI / VOUCHER */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <VoucherInputSection
              subtotal={bookingMethodCode === "ONLINE_CONSULTATION"
                ? (doctor.onlineConsultationFee || doctor.consultationFee)
                : doctor.consultationFee}
              appliedVoucher={appliedVoucher || null}
              onApplyVoucher={onApplyVoucher || (() => {})}
            />
          </div>
        </div>

        {/* RIGHT BLOCK: Unified Service & Pricing Card */}
        <div className="rounded-2xl border border-[#dbe7d5] bg-[#f1f6eb] p-5 shadow-xs flex flex-col justify-between space-y-4">
          <div className="space-y-3.5">
            <div className="flex items-center gap-3">
              {choosesDoctor ? (
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-[#d2e0cb] bg-white shadow-2xs">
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
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white border border-[#d2e0cb] text-slate-700 font-bold text-sm shadow-2xs">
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
                <p className="text-xs text-slate-600 font-medium mt-0.5">Khoa {doctor.specialtyName}</p>
              </div>
            </div>

            <div className="pt-3 border-t border-[#dbe7d5] space-y-2.5 text-xs">
              <div className="pl-3 border-l-2 border-slate-300">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">Thời gian khám</span>
                <strong className="text-slate-900 font-bold text-sm block mt-0.5">
                  {time}{slots.find((slot) => slot.startTime === time)?.endTime ? ` – ${slots.find((slot) => slot.startTime === time)?.endTime}` : ""}
                </strong>
                <span className="text-slate-600 text-[11px] block mt-0.5">{formatDate(date, true)}</span>
              </div>
              <div className="pl-3 border-l-2 border-slate-300">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">Cơ sở & Địa điểm</span>
                <span className="font-semibold text-slate-900 block">{branchName(doctor.branchId)}</span>
                <span className="text-slate-600 text-[11px] block mt-0.5">
                  {slots.find((slot) => slot.startTime === time)?.room?.name || "Phòng khám sàng lọc"}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-3.5 border-t border-[#dbe7d5] flex-1 flex flex-col justify-between">
            <div>
              <h4 className="pb-2 text-xs font-bold uppercase tracking-wider text-slate-700">Chi phí Dự kiến</h4>
              <dl className="mt-2 space-y-2 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-600">
                    {bookingMethodCode === "ONLINE_CONSULTATION" ? "Phí tư vấn trực tuyến" : "Phí khám chuyên khoa"}
                  </dt>
                  <dd className="font-semibold text-slate-900">{money(bookingMethodCode === "ONLINE_CONSULTATION"
                    ? (doctor.onlineConsultationFee || doctor.consultationFee)
                    : doctor.consultationFee)}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-600">Phí tiện ích dịch vụ</dt>
                  <dd className="font-semibold text-slate-900">{money(10000)}</dd>
                </div>
                {appliedVoucher && appliedVoucher.discountAmount > 0 && (
                  <div className="flex justify-between gap-2 text-emerald-700 font-medium">
                    <dt>Mã ưu đãi ({appliedVoucher.code})</dt>
                    <dd className="font-bold">-{money(appliedVoucher.discountAmount)}</dd>
                  </div>
                )}
                <div className="flex items-baseline justify-between gap-2 border-t border-[#dbe7d5] pt-2.5 mt-2">
                  <dt className="font-bold text-slate-900 text-sm">Tổng cộng</dt>
                  <dd className="text-lg font-black text-slate-900">
                    {money(Math.max(0, (bookingMethodCode === "ONLINE_CONSULTATION"
                      ? (doctor.onlineConsultationFee || doctor.consultationFee)
                      : doctor.consultationFee) + 10000 - (appliedVoucher?.discountAmount || 0)))}
                  </dd>
                </div>
              </dl>
            </div>
            <div className="mt-3 pt-2 border-t border-[#dbe7d5] text-center">
              <p className="text-[11px] text-slate-500">Đã bao gồm VAT nếu có · Thanh toán an toàn</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return null
}

export { Step4Confirmation as Step4BookingConfirmation }
