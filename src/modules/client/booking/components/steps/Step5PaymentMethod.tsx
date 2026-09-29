"use client"

import React from "react"
import type { PatientProfile, Doctor, SpecialtyService } from "../../services/bookingService"
import type { HealthPackage, HealthPackageSchedule } from "@/modules/client/directory/types/directory.types"
import { formatDate, formatTime, money, getDoctorName } from "../../utils/bookingHelpers"

export interface Step5PaymentMethodProps {
  isHealthPackage: boolean
  healthPackage: HealthPackage | null
  healthPackageSchedule: HealthPackageSchedule | null
  healthPackageSlot: { startTime: string; endTime: string } | null
  doctor: Doctor | null
  specialtyService: SpecialtyService | null
  selectedProfile: PatientProfile | null
  choosesDoctor: boolean
  date: string
  time: string
  paymentMethod: "WALLET" | "ATM" | "CREDIT_CARD" | "PAYOS"
  setPaymentMethod: (method: any) => void
  appliedVoucher?: { code: string; discountAmount: number; name?: string } | null
}

const PAYMENT_OPTIONS = [
  ["WALLET", "Ví MoMo", "Quét QR bằng ứng dụng MoMo", "MoMo"],
  ["ATM", "Thẻ ATM nội địa", "Thanh toán qua ngân hàng/Napas", "ATM"],
  ["CREDIT_CARD", "Visa/Mastercard/JCB", "Thanh toán bằng thẻ quốc tế", "CARD"],
  ["PAYOS", "Cổng PayOS (VietQR)", "Quét mã QR bằng ứng dụng ngân hàng", "PayOS"],
] as const

export default function Step5PaymentMethod({
  isHealthPackage,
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
  const subtotal = isHealthPackage
    ? Number(healthPackage?.price || 0)
    : doctor?.consultationFee || 0
  const serviceFee = 10000
  const discountAmount = appliedVoucher?.discountAmount || 0
  const totalAmount = Math.max(0, subtotal + serviceFee - discountAmount)


  return (
    <div className="mx-auto grid max-w-4xl gap-5 lg:grid-cols-[1fr_320px]">
      <section className="flex min-h-[430px] flex-col rounded-md border border-slate-200 bg-white p-4 sm:p-6 lg:p-8">
        <div className="flex-1">
          <h2 className="text-lg font-semibold text-slate-950">Chọn phương thức thanh toán</h2>
          <p className="mt-1 text-sm text-slate-500">Bạn sẽ được chuyển đến cổng MoMo để hoàn tất giao dịch.</p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {PAYMENT_OPTIONS.map(([value, label, description, badge]) => (
              <button
                key={value}
                type="button"
                onClick={() => setPaymentMethod(value)}
                className={`flex min-h-24 items-center gap-3 rounded-md border p-4 text-left transition ${
                  paymentMethod === value
                    ? "border-pink-500 bg-pink-50/50 ring-1 ring-pink-500"
                    : "border-slate-200 bg-white hover:border-slate-400"
                }`}
              >
                <span
                  className={`grid h-10 min-w-10 place-items-center rounded text-[10px] font-bold ${
                    value === "WALLET"
                      ? "bg-[#a50064] text-white"
                      : value === "ATM"
                      ? "bg-blue-50 text-blue-700"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {badge}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-slate-950">{label}</span>
                  <span className="mt-1 block text-xs leading-4 text-slate-500">{description}</span>
                </span>
                <span
                  className={`h-5 w-5 rounded-full border-2 ${
                    paymentMethod === value
                      ? "border-pink-600 bg-pink-600 shadow-[inset_0_0_0_4px_white]"
                      : "border-slate-400"
                  }`}
                />
              </button>
            ))}
          </div>

          <div className="mt-7 w-full border border-slate-200 bg-slate-50 px-5 py-4 text-center">
            <p className="text-[10px] font-semibold uppercase tracking-[.14em] text-slate-400">Số tiền thanh toán</p>
            <p className="mt-2 text-2xl font-semibold text-green-700">{money(totalAmount)}</p>
          </div>
        </div>

        <p className="mt-7 border-t border-slate-100 pt-4 text-center text-xs text-slate-400">
          Lịch khám được giữ tối đa 10 phút sau khi tạo yêu cầu thanh toán.
        </p>
      </section>

      <aside className="space-y-4">
        <section className="rounded-md border border-slate-200 bg-white p-5">
          <h2 className="border-b border-slate-200 pb-4 font-semibold text-slate-950">Chi tiết lịch hẹn</h2>
          <dl className="mt-4 space-y-4 text-sm">
            {isHealthPackage && healthPackage ? (
              <>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Gói khám</dt>
                  <dd className="max-w-[170px] text-right font-medium">{healthPackage.name}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Thời gian</dt>
                  <dd className="text-right font-medium">
                    {healthPackageSchedule && healthPackageSlot
                      ? `${formatTime(healthPackageSlot.startTime)} – ${formatTime(healthPackageSlot.endTime)}`
                      : "—"}
                    <span className="block text-xs font-normal text-slate-400">
                      {healthPackageSchedule ? formatDate(healthPackageSchedule.examDate) : "—"}
                    </span>
                  </dd>
                </div>
              </>
            ) : (
              <>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">{choosesDoctor ? "Bác sĩ" : "Dịch vụ"}</dt>
                  <dd className="max-w-[170px] text-right font-medium">
                    {choosesDoctor && doctor ? getDoctorName(doctor) : specialtyService?.name}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Thời gian</dt>
                  <dd className="text-right font-medium">
                    {time}
                    <span className="block text-xs font-normal text-slate-400">{formatDate(date)}</span>
                  </dd>
                </div>
              </>
            )}

            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Người bệnh</dt>
              <dd className="max-w-[170px] text-right font-medium">{selectedProfile?.fullName || "—"}</dd>
            </div>

            <div className="flex justify-between gap-4 border-t border-slate-100 pt-3">
              <dt className="text-slate-500">Tiền khám</dt>
              <dd className="text-right font-medium text-slate-900">{money(subtotal)}</dd>
            </div>

            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Phí tiện ích</dt>
              <dd className="text-right font-medium text-slate-900">{money(serviceFee)}</dd>
            </div>

            {appliedVoucher && appliedVoucher.discountAmount > 0 && (
              <div className="flex justify-between gap-4 text-emerald-800">
                <dt className="font-medium">Mã ưu đãi ({appliedVoucher.code})</dt>
                <dd className="font-bold text-right">-{money(appliedVoucher.discountAmount)}</dd>
              </div>
            )}

            <div className="flex items-end justify-between border-t border-slate-100 pt-3">
              <dt className="font-bold text-slate-900 text-sm">Tổng cộng</dt>
              <dd className="text-lg font-black text-slate-900">{money(totalAmount)}</dd>
            </div>

          </dl>
        </section>

        <section className="rounded-lg border border-slate-200 bg-slate-50/70 p-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">Hướng dẫn thanh toán</h2>
          <ol className="mt-3 list-inside list-decimal space-y-2 text-xs leading-5 text-slate-600">
            <li>Nhấn “Tiến hành thanh toán”.</li>
            <li>Thanh toán trên cổng MoMo.</li>
            <li>Chờ hệ thống xác nhận giao dịch.</li>
          </ol>
        </section>
      </aside>
    </div>
  )
}
