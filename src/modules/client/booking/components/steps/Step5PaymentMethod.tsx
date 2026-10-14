"use client"

import React from "react"
import type { PatientProfile, Doctor, SpecialtyService, PaymentMethodType } from "../../services/bookingService"
import type { HealthPackage, HealthPackageSchedule } from "@/modules/client/directory/types/directory.types"
import { formatDate, formatTime, money, getDoctorName } from "../../utils/bookingHelpers"
import { QrCode, ShieldCheck, Check } from "lucide-react"

export interface Step5PaymentMethodProps {
  isHealthPackage: boolean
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
  paymentMethod: PaymentMethodType
  setPaymentMethod: (method: PaymentMethodType) => void
  appliedVoucher?: { code: string; discountAmount: number; name?: string } | null
}

const PAYMENT_OPTIONS = [
  {
    value: "PAYOS" as PaymentMethodType,
    label: "Chuyển khoản VietQR (PayOS)",
    description: "Quét mã QR tự động xác nhận qua mọi ứng dụng ngân hàng & ví điện tử",
    badge: "Khuyên dùng",
    badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    icon: QrCode,
    iconColor: "text-emerald-700 bg-emerald-50 border border-emerald-200/70",
    activeClass: "border-slate-300 bg-white shadow-2xs",
    checkClass: "border-emerald-600 bg-emerald-600 text-white",
  },
]

export default function Step5PaymentMethod({
  isHealthPackage,
  bookingMethodCode,
  healthPackage,
  healthPackageSchedule,
  healthPackageSlot,
  doctor,
  specialtyService,
  selectedProfile,
  choosesDoctor,
  date,
  time,
  paymentMethod,
  setPaymentMethod,
  appliedVoucher,
}: Step5PaymentMethodProps) {
  const doctorFee = bookingMethodCode === "ONLINE_CONSULTATION"
    ? (doctor?.onlineConsultationFee || doctor?.consultationFee)
    : doctor?.consultationFee
  const subtotal = isHealthPackage
    ? Number(healthPackage?.price || 0)
    : doctorFee || specialtyService?.price || 300000
  const serviceFee = 10000
  const discountAmount = appliedVoucher?.discountAmount || 0
  const totalAmount = Math.max(0, subtotal + serviceFee - discountAmount)

  const doctorName = choosesDoctor && doctor
    ? getDoctorName(doctor)
    : isHealthPackage && healthPackage
      ? healthPackage.name
      : specialtyService?.name || "Bác sĩ chuyên khoa"

  const specialtyName = isHealthPackage
    ? "Gói khám sức khỏe"
    : (doctor as any)?.specialties?.[0]?.specialty?.name || (doctor as any)?.specialtyName || (doctor as any)?.specialty?.name || specialtyService?.name || "Khoa khám bệnh"

  const branchName = (doctor as any)?.branchAssignments?.[0]?.branch?.name || (doctor as any)?.branchName || "VitaCare Clinic"
  const roomName = (doctor as any)?.roomName || "Phòng khám sàng lọc"

  const avatarSrc = doctor?.avatarUrl || "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=300&auto=format&fit=crop&q=80"

  const displayTime = isHealthPackage && healthPackageSchedule && healthPackageSlot
    ? `${formatTime(healthPackageSlot.startTime)} – ${formatTime(healthPackageSlot.endTime)}`
    : time || "08:00 – 08:30"

  const displayDate = isHealthPackage && healthPackageSchedule
    ? formatDate(healthPackageSchedule.examDate)
    : formatDate(date)

  return (
    <div className="mx-auto grid max-w-4xl gap-5 lg:grid-cols-[1fr_330px]">
      {/* CỘT TRÁI: Chọn phương thức thanh toán + Hướng dẫn thanh toán */}
      <section className="flex min-h-[430px] flex-col rounded-xl border border-slate-200 bg-white p-5 sm:p-7">
        <div className="flex-1">
          <h2 className="text-lg font-bold text-slate-900">Chọn phương thức thanh toán</h2>
          <p className="mt-1 text-xs text-slate-500 leading-relaxed">
            Thanh toán trực tuyến 24/7 an toàn qua cổng VietQR PayOS bằng mọi ứng dụng ngân hàng & ví điện tử.
          </p>

          <div className="mt-5">
            {PAYMENT_OPTIONS.map((opt) => {
              const isSelected = paymentMethod === opt.value
              const IconComp = opt.icon
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setPaymentMethod(opt.value)}
                  className={`flex items-center gap-4 rounded-lg border p-4 text-left transition cursor-pointer w-full ${isSelected
                    ? opt.activeClass
                    : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                >
                  <div className="h-11 w-24 shrink-0 rounded-md bg-white border border-slate-200 shadow-2xs px-2 py-1 flex items-center justify-center">
                    <img
                      src="/imgs/vietqr-logo.svg"
                      alt="VietQR Logo"
                      className="w-full h-full object-contain"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-slate-900">{opt.label}</span>
                    </div>
                    <span className="mt-1 block text-xs leading-4 text-slate-500">{opt.description}</span>
                  </div>

                  <div
                    className={`grid h-5 w-5 place-items-center rounded-full border-2 ${isSelected
                      ? opt.checkClass
                      : "border-slate-300 bg-white"
                      }`}
                  >
                    {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                </button>
              )
            })}
          </div>

          {/* HƯỚNG DẪN THANH TOÁN (ẢNH 1 ĐÃ CHUYỂN QUA CỘT TRÁI) */}
          <div className="mt-6 rounded-xl border border-slate-200/90 bg-slate-50/70 p-5 text-left">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3">
              Hướng dẫn thanh toán
            </h3>
            <ol className="list-decimal list-inside space-y-2.5 text-xs text-slate-600 leading-relaxed">
              <li>Nhấn <strong className="text-slate-800">“Tiến hành thanh toán”</strong>.</li>
              <li>Quét mã VietQR trên cổng PayOS bằng mọi app ngân hàng.</li>
              <li>Hệ thống tự động xác nhận lịch hẹn và cấp mã vé điện tử.</li>
            </ol>
          </div>
        </div>

        <p className="mt-6 border-t border-slate-100 pt-3.5 text-center text-xs text-slate-400">
          Lịch khám được giữ tối đa 10 phút sau khi tạo yêu cầu thanh toán.
        </p>
      </section>

      {/* CỘT PHẢI: CHI TIẾT LỊCH HẸN & BẢNG GIÁ THEO THIẾT KẾ ẢNH 2 */}
      <aside>
        <section className="rounded-2xl border border-[#dce7cf] bg-[#f1f6eb] p-5 shadow-xs">
          {/* Header Bác sĩ / Gói khám */}
          <div className="flex items-start gap-3">
            <img
              src={avatarSrc}
              alt={doctorName}
              className="h-12 w-12 shrink-0 rounded-xl object-cover border border-slate-200/90 shadow-2xs"
            />
            <div className="min-w-0 flex-1">
              <span className="inline-block px-2 py-0.5 rounded bg-white/90 border border-slate-200/80 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                {isHealthPackage ? "Gói khám sức khỏe" : "Bác sĩ chuyên khoa"}
              </span>
              <h3 className="mt-1 text-sm font-bold text-slate-900 leading-snug truncate">
                {doctorName}
              </h3>
              <p className="text-xs text-slate-600 mt-0.5 truncate">
                {specialtyName}
              </p>
            </div>
          </div>

          {/* Khối Thời gian & Địa điểm (Accent Line) */}
          <div className="mt-4 pt-4 border-t border-slate-200/60 space-y-3.5">
            <div className="border-l-2 border-emerald-400 pl-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Thời gian khám
              </p>
              <p className="text-sm font-extrabold text-slate-900 mt-0.5">
                {displayTime}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                {displayDate}
              </p>
            </div>

            <div className="border-l-2 border-emerald-400 pl-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Cơ sở & Địa điểm
              </p>
              <p className="text-sm font-bold text-slate-900 mt-0.5">
                {branchName}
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
              <div className="flex justify-between items-center text-slate-600">
                <span>{isHealthPackage ? "Phí gói khám" : "Phí khám chuyên khoa"}</span>
                <span className="font-semibold text-slate-800">{money(subtotal)}</span>
              </div>
              <div className="flex justify-between items-center text-slate-600">
                <span>Phí tiện ích dịch vụ</span>
                <span className="font-semibold text-slate-800">{money(serviceFee)}</span>
              </div>
              {appliedVoucher && appliedVoucher.discountAmount > 0 && (
                <div className="flex justify-between items-center text-emerald-800 font-medium">
                  <span>Ưu đãi ({appliedVoucher.code})</span>
                  <span className="font-bold">-{money(appliedVoucher.discountAmount)}</span>
                </div>
              )}
            </div>

            <div className="mt-3.5 pt-3 border-t border-slate-200/80 flex items-baseline justify-between">
              <span className="text-sm font-bold text-slate-900">Tổng cộng</span>
              <span className="text-lg font-black text-slate-900 underline decoration-slate-400 decoration-1 underline-offset-2">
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
