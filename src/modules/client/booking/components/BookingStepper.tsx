"use client"

import React from "react"
import { Check } from "lucide-react"
import { useBookingWizardContext } from "@/modules/client/booking/context/BookingWizardContext"

export default function BookingStepper() {
  const { step, steps = [], bookingFlow, flowConfig, showNewProfile } = useBookingWizardContext()
  const flowConfigTitle = flowConfig?.title || "Dịch vụ khám"
  if (step >= 6) return null

  const isProfileCreation = step === 3 && showNewProfile

  const titleText = isProfileCreation
    ? "Thêm hồ sơ bệnh nhân mới"
    : step <= 1
      ? bookingFlow === "health-package"
        ? "Chọn gói khám sức khỏe & thời gian tiếp đón"
        : `${flowConfigTitle} & Thời gian tiếp đón`
      : step === 3
        ? "Chọn hồ sơ bệnh nhân"
        : step === 4
          ? "Xác nhận thông tin lịch khám"
          : "Thanh toán VietQR (PayOS)"


  const currentIdx = step <= 1 ? 0 : step === 3 ? 1 : step === 4 ? 2 : 3

  return (
    <div
      className={`mx-auto mb-5 px-1 py-1 sm:px-2 transition-all duration-300 ${
        isProfileCreation ? "max-w-3xl" : "max-w-[1000px]"
      }`}
    >
      <h1
        className={`mb-4 text-xl font-bold tracking-tight text-slate-950 sm:text-2xl ${
          isProfileCreation ? "text-center" : "text-left"
        }`}
      >
        {titleText}
      </h1>
      <div className="relative grid grid-cols-4">
        <div className="absolute left-[12%] right-[12%] top-3.5 h-px -translate-y-1/2 bg-slate-200" />
        <div
          className="absolute left-[12%] top-3.5 h-px -translate-y-1/2 bg-emerald-200 transition-all duration-500"
          style={{
            width: `${(currentIdx / 3) * 76}%`,
          }}
        />
        {(steps as string[]).map((label: string, index: number) => {
          const number = index + 1
          const done = index < currentIdx
          const active = index === currentIdx
          return (
            <div className="relative z-10 flex flex-col items-center gap-1 sm:gap-1.5 px-0.5" key={label}>
              <span
                className={`flex h-6 w-6 sm:h-7 sm:w-7 shrink-0 aspect-square items-center justify-center rounded-full text-[11px] sm:text-xs transition-all ${
                  active
                    ? "border-2 border-emerald-600 bg-white text-emerald-700 font-bold shadow-2xs"
                    : done
                      ? "border border-emerald-200 bg-emerald-50 text-emerald-600 font-medium"
                      : "border border-slate-200 bg-white text-slate-400 font-medium"
                }`}
              >
                {done ? <Check className="w-3.5 h-3.5 stroke-[2]" /> : number}
              </span>
              <span
                className={`text-center text-[9px] sm:text-[11px] leading-tight transition-colors line-clamp-2 ${
                  active
                    ? "text-slate-900 font-bold"
                    : done
                      ? "text-slate-600 font-medium"
                      : "text-slate-400 font-normal"
                }`}
              >
                {label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
