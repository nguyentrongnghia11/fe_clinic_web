"use client"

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
      <BookingTimeline steps={steps} currentIndex={currentIdx} />
    </div>
  )
}

export function BookingTimeline({
  steps,
  currentIndex,
  onStepClick,
}: {
  steps: string[]
  currentIndex: number
  onStepClick?: (index: number) => void
}) {
  const inset = 50 / Math.max(steps.length, 1)
  const progress = steps.length > 1 ? (currentIndex / (steps.length - 1)) * (100 - inset * 2) : 0

  return (
    <nav aria-label="Tiến trình đặt lịch" className="relative">
      {steps.length > 1 && (
        <>
          <div
            className="absolute top-3.5 h-px -translate-y-1/2 bg-slate-200"
            style={{ left: `${inset}%`, right: `${inset}%` }}
          />
          <div
            className="absolute top-3.5 h-px -translate-y-1/2 bg-brand transition-all duration-500"
            style={{ left: `${inset}%`, width: `${progress}%` }}
          />
        </>
      )}
      <ol className="relative grid" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
        {steps.map((label, index) => {
          const done = index < currentIndex
          const active = index === currentIndex
          const content = (
            <>
              <span
                className={`flex h-6 w-6 sm:h-7 sm:w-7 shrink-0 aspect-square items-center justify-center rounded-full text-[11px] sm:text-xs transition-all ${
                  active
                    ? "border-2 border-brand bg-brand text-white font-bold shadow-2xs"
                    : done
                      ? "border border-brand bg-brand text-white font-medium"
                      : "border border-slate-200 bg-white text-slate-400 font-medium"
                }`}
              >
                {done ? <Check className="w-3.5 h-3.5 stroke-[2]" /> : index + 1}
              </span>
              <span
                className={`text-center text-[9px] sm:text-[11px] leading-tight transition-colors line-clamp-2 ${
                  active ? "text-brand-dark font-bold" : done ? "text-brand-dark font-medium" : "text-slate-400 font-normal"
                }`}
              >
                {label}
              </span>
            </>
          )
          const itemClassName = "flex w-full flex-col items-center gap-1 sm:gap-1.5 px-0.5"
          return (
            <li key={label} className="relative z-10" aria-current={active ? "step" : undefined}>
              {onStepClick ? (
                <button
                  type="button"
                  onClick={() => onStepClick(index)}
                  className={`${itemClassName} rounded-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30`}
                >
                  {content}
                </button>
              ) : (
                <div className={itemClassName}>{content}</div>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
