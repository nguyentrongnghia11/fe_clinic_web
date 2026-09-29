"use client"

import React from "react"
import { Button } from "@/modules/client/common/components/ui"
import { useBookingWizardContext } from "@/modules/client/booking/context/BookingWizardContext"

export default function BookingFooterActions() {
  const {
    step,
    setStep,
    pending,
    showNewProfile,
    setError,
    isHealthPackage,
    healthPackage,
    healthPackageBranchId,
    selectedBranchId,
    date,
    time,
    choosesDoctor,
    doctor,
    isDoctorShiftBooking,
    specialtyService,
    selectedProfileId,
    next,
    submit,
    handleSimulatePayment,
  } = useBookingWizardContext()
  if (step >= 6 || (step === 3 && showNewProfile)) return null

  const isNextDisabled =
    pending ||
    (step === 1 &&
      (isHealthPackage
        ? !healthPackage || (!healthPackageBranchId && !selectedBranchId) || !date || !time
        : !date || !time || (choosesDoctor && !doctor) || (!isDoctorShiftBooking && !specialtyService))) ||
    (step === 3 && !selectedProfileId)

  const nextButtonText =
    step === 1
      ? "Chọn hồ sơ →"
      : step === 4
        ? "Thanh toán →"
        : step === 5
          ? "Thanh toán MoMo →"
          : "Tiếp tục →"

  return (
    <footer className="flex items-center justify-between border-t border-slate-200 bg-white px-3 sm:px-6 py-3 gap-2">
      <Button
        variant="ghost"
        disabled={step === 1 || pending}
        onClick={() => {
          setError("")
          if (step === 3) {
            setStep(1)
          } else {
            setStep((value) => value - 1)
          }
        }}
        className="disabled:invisible text-slate-600 hover:text-slate-900 cursor-pointer text-xs sm:text-sm px-2.5 sm:px-4"
      >
        ← Quay lại
      </Button>
      <div className="flex items-center gap-2 sm:gap-3 ml-auto">
        {step === 5 && (
          <button
            type="button"
            disabled={pending}
            onClick={handleSimulatePayment}
            className="rounded-lg bg-amber-500 px-3 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm transition hover:bg-amber-600 disabled:opacity-50 whitespace-nowrap"
          >
            {pending ? "Đang xử lý..." : "⚡ Thanh toán Demo"}
          </button>
        )}
        <Button
          disabled={isNextDisabled}
          onClick={step === 5 ? submit : next}
          isLoading={pending}
          size="md"
          className="px-4 sm:px-7 py-2 sm:py-2.5 text-xs sm:text-sm whitespace-nowrap"
        >
          {nextButtonText}
        </Button>
      </div>
    </footer>
  )
}
