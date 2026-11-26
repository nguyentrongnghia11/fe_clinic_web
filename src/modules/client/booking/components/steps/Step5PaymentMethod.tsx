"use client"

import type { PatientProfile, Doctor, SpecialtyService, PaymentMethodType, TimeSlot } from "../../models/booking.model"
import type { HealthPackage, HealthPackageSchedule } from "@/modules/client/directory/models/directory.model"
import { formatDate, formatTime, money, bookingSubtotal, getPackageImage } from "../../utils/bookingHelpers"
import { formatDoctorDisplayName } from "@/modules/client/doctors/components/DoctorCard"

export interface Step5PaymentMethodProps {
  isHealthPackage: boolean
  selectedBranchId?: string
  bookingMethodCode?: string
  healthPackage: HealthPackage | null
  healthPackageSchedule: HealthPackageSchedule | null
  healthPackageSlot: { startTime: string; endTime: string } | null
  doctor: Doctor | null
  specialtyService: SpecialtyService | null
  selectedProfile: PatientProfile | null
  choosesDoctor: boolean
  date: string
  time: string
  paymentMethod: PaymentMethodType | null
  setPaymentMethod: (method: PaymentMethodType | null) => void
  slots: TimeSlot[]
  branchName: (branchId: string) => string
  appliedVoucher?: { code: string; discountAmount: number; name?: string } | null
}

const PAYMENT_OPTIONS = [
  {
    value: "PAYOS" as PaymentMethodType,
    label: "Chuyển khoản VietQR (PayOS)",
    description: "Quét mã VietQR qua PayOS bằng ứng dụng ngân hàng.",
  },
]

export default function Step5PaymentMethod({
  isHealthPackage,
  selectedBranchId,
  bookingMethodCode,
  healthPackage,
  healthPackageSchedule,
  healthPackageSlot,
  doctor,
  specialtyService,
  choosesDoctor,
  date,
  time,
  paymentMethod,
  setPaymentMethod,
  appliedVoucher,
  slots,
  branchName,
}: Step5PaymentMethodProps) {
  const isOnline = bookingMethodCode === "ONLINE_CONSULTATION"
  const selectedSlot = slots.find((slot) => slot.startTime === time)
  const subtotal = bookingSubtotal(bookingMethodCode, doctor, isHealthPackage ? healthPackage : specialtyService)
  const serviceFee = 10000
  const discountAmount = appliedVoucher?.discountAmount || 0
  const totalAmount = Math.max(0, subtotal + serviceFee - discountAmount)

  const doctorName = choosesDoctor && doctor
    ? formatDoctorDisplayName(doctor.displayName, doctor.academicRank)
    : isHealthPackage && healthPackage
      ? healthPackage.name
      : specialtyService?.name || "Bác sĩ chuyên khoa"

  const specialtyName = isHealthPackage
    ? "Gói khám sức khỏe"
    : (doctor as any)?.specialties?.[0]?.specialty?.name || (doctor as any)?.specialtyName || (doctor as any)?.specialty?.name || specialtyService?.name || "Khoa khám bệnh"

  const displayBranch = branchName(selectedBranchId || (isHealthPackage ? healthPackage?.branchId : doctor?.branchId) || "")
  const roomName = isOnline ? "Tư vấn trực tuyến qua video"
    : isHealthPackage ? "Giờ tiếp nhận, nhân viên điều phối khi bạn đến"
    : selectedSlot?.room?.name || "Phòng khám được cơ sở bố trí"

  const avatarSrc = choosesDoctor && doctor
    ? doctor.avatarUrl || "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=300&auto=format&fit=crop&q=80"
    : isHealthPackage && healthPackage
      ? getPackageImage(
          (healthPackage as { imageUrl?: string; image?: string }).imageUrl ||
            (healthPackage as { imageUrl?: string; image?: string }).image,
          healthPackage.name
        )
      : getPackageImage(
          (specialtyService as { imageUrl?: string; image?: string } | null)?.imageUrl ||
            (specialtyService as { imageUrl?: string; image?: string } | null)?.image,
          specialtyService?.name || doctor?.specialtyName
        )

  const displayTime = isHealthPackage && healthPackageSchedule && healthPackageSlot
    ? `${formatTime(healthPackageSlot.startTime)} – ${formatTime(healthPackageSlot.endTime)}`
    : time ? `${time}${selectedSlot?.endTime ? ` – ${selectedSlot.endTime}` : ""}` : "Chưa chọn giờ"

  const displayDate = isHealthPackage && healthPackageSchedule
    ? formatDate(healthPackageSchedule.examDate, true)
    : formatDate(date, true)

  return (
    <div className="grid items-stretch gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
      {/* CỘT TRÁI: Chọn phương thức thanh toán + Hướng dẫn thanh toán */}
      <section className="flex min-w-0 flex-col rounded border border-slate-200 bg-white p-5 sm:p-7">
        <div className="flex-1">
          <h2 className="text-lg font-bold text-slate-900">Phương thức thanh toán</h2>
          <p className="mt-1 text-xs text-slate-500 leading-relaxed">
            Thanh toán qua PayOS bằng cách quét mã VietQR. Lịch hẹn được xác nhận sau khi thanh toán thành công.
          </p>

          <div className="mt-5">
            <p className="mb-3 text-xs text-slate-500">Chọn phương thức bên dưới để tiếp tục thanh toán.</p>
            {PAYMENT_OPTIONS.map((opt) => {
              const isSelected = paymentMethod === opt.value
              return (
                <label
                  key={opt.value}
                  className={`grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded border border-slate-200 p-3 sm:p-4 text-left cursor-pointer ${isSelected ? "bg-[#28a745]/[0.06]" : "bg-white"}`}
                >
                  <span className="h-10 w-20 sm:h-11 sm:w-24 shrink-0 rounded bg-white border border-slate-200 shadow-2xs px-2 py-1 flex items-center justify-center">
                    <img
                      src="/imgs/vietqr-logo.svg"
                      alt="VietQR Logo"
                      className="w-full h-full object-contain"
                    />
                  </span>

                  <span className="min-w-0">
                    <span className="block break-words text-sm font-bold text-slate-900">{opt.label}</span>
                    <span className="mt-1 block break-words text-xs leading-4 text-slate-500">{opt.description}</span>
                  </span>

                  <span className="relative flex h-4 w-4 shrink-0 items-center justify-center">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={(event) => setPaymentMethod(event.target.checked ? opt.value : null)}
                      aria-label={opt.label}
                      className="peer h-4 w-4 cursor-pointer appearance-none rounded-full border border-slate-300 bg-white checked:border-[#28a745] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#28a745]"
                    />
                    <span aria-hidden="true" className="pointer-events-none absolute h-2 w-2 rounded-full bg-[#28a745] opacity-0 peer-checked:opacity-100" />
                  </span>
                </label>
              )
            })}
          </div>

          {/* Hướng dẫn thanh toán */}
          <div className="mt-5 border-t border-slate-100 pt-4 text-left">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3">
              Hướng dẫn thanh toán
            </h3>
            <ol className="list-decimal list-inside space-y-2.5 text-xs text-slate-600 leading-relaxed">
              <li>Nhấn <strong className="text-slate-800">“Thanh toán”</strong>.</li>
              <li>Quét mã VietQR và kiểm tra số tiền trên trang PayOS.</li>
              <li>Sau khi thanh toán thành công, hệ thống xác nhận lịch hẹn và cấp vé điện tử.</li>
            </ol>
          </div>
        </div>

        <p className="mt-6 border-t border-slate-100 pt-3.5 text-center text-xs text-slate-400">
          Vui lòng hoàn tất thanh toán trong thời gian giữ chỗ hiển thị trên trang thanh toán.
        </p>
      </section>

      {/* Tóm tắt lịch hẹn và chi phí - chỉ hiển thị trên desktop */}
      <aside className="hidden lg:flex min-w-0">
        <section className="flex-1 rounded border border-slate-200 bg-[#28a745]/[0.04] p-5 shadow-xs">
          {/* Header Bác sĩ / Gói khám */}
          <div className="flex items-start gap-3">
            <img
              src={avatarSrc}
              alt={doctorName}
              className="h-14 w-14 shrink-0 rounded object-cover border border-slate-200/90 shadow-2xs"
            />
            <div className="min-w-0 flex-1">
              <span className="inline-block px-2 py-0.5 rounded bg-white/90 border border-slate-200/80 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                {isHealthPackage ? "Gói khám sức khỏe" : isOnline ? "Bác sĩ tư vấn trực tuyến" : choosesDoctor ? "Bác sĩ chuyên khoa" : "Dịch vụ chuyên khoa"}
              </span>
              <h3 className="mt-1 text-sm font-bold text-slate-900 leading-snug break-words">
                {doctorName}
              </h3>
              <p className="text-xs text-slate-600 mt-0.5 break-words">
                {specialtyName}
              </p>
            </div>
          </div>

          {/* Khối Thời gian & Địa điểm (Accent Line) */}
          <div className="mt-4 pt-4 border-t border-slate-200/60 space-y-3.5">
            <div className="border-l-2 border-slate-300 pl-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                {isOnline ? "Thời gian tư vấn" : "Thời gian khám"}
              </p>
              <p className="text-sm font-extrabold text-slate-900 mt-0.5">
                {displayTime}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                {displayDate}
              </p>
            </div>

            <div className="border-l-2 border-slate-300 pl-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                {isOnline ? "Cơ sở phụ trách" : "Cơ sở & Địa điểm"}
              </p>
              <p className="text-sm font-bold text-slate-900 mt-0.5">
                {displayBranch}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                {roomName}
              </p>
            </div>
          </div>

          {/* Khối Chi phí dự kiến */}
          <div className="mt-4 pt-4 border-t border-slate-200/60">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-2.5">
              Chi phí dự kiến
            </h4>
            <div className="space-y-2 text-xs">
              <div className="flex items-baseline justify-between gap-3 text-slate-600">
                <span>{isHealthPackage ? "Phí gói khám" : isOnline ? "Phí tư vấn trực tuyến" : "Phí khám chuyên khoa"}</span>
                <span className="shrink-0 whitespace-nowrap font-semibold text-slate-800">{money(subtotal)}</span>
              </div>
              <div className="flex items-baseline justify-between gap-3 text-slate-600">
                <span>Phí tiện ích dịch vụ</span>
                <span className="shrink-0 whitespace-nowrap font-semibold text-slate-800">{money(serviceFee)}</span>
              </div>
              {appliedVoucher && appliedVoucher.discountAmount > 0 && (
                <div className="flex items-baseline justify-between gap-3 text-[#218838] font-medium">
                  <span className="min-w-0 break-words">Ưu đãi ({appliedVoucher.code})</span>
                  <span className="shrink-0 whitespace-nowrap font-bold">-{money(appliedVoucher.discountAmount)}</span>
                </div>
              )}
            </div>

            <div className="mt-3.5 pt-3 border-t border-slate-200/80 flex items-baseline justify-between">
              <span className="text-sm font-bold text-slate-900">Tổng cộng</span>
              <span className="text-lg font-black text-slate-900 whitespace-nowrap">
                {money(totalAmount)}
              </span>
            </div>

            <p className="mt-3 text-center text-[10px] text-slate-500">
              Đã bao gồm VAT nếu có · Thanh toán an toàn
            </p>
          </div>
        </section>
      </aside>
    </div>
  )
}
