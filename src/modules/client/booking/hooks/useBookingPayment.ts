"use client"

import { useState, useTransition } from "react"
import type { MomoPaymentMethod, Doctor, SpecialtyService, TimeSlot as Slot } from "../services/bookingService"
import type { HealthPackage } from "@/modules/client/directory/types/directory.types"
import {
  createBookingAction,
  createMomoPaymentAction,
  simulateMomoPaymentAction,
} from "../actions/booking.actions"

export interface UseBookingPaymentOptions {
  isHealthPackage: boolean
  healthPackage: HealthPackage | null
  healthPackageSlot: Slot | null
  selectedDoctorSlotId: string
  slots: Slot[]
  time: string
  selectedProfileId: string
  doctor: Doctor | null
  isDoctorShiftBooking: boolean
  specialtyService: SpecialtyService | null
  setStep: React.Dispatch<React.SetStateAction<number>>
  setError: (msg: string) => void
  handleActionError: (msg: string) => void
}

export function useBookingPayment({
  isHealthPackage,
  healthPackage,
  healthPackageSlot,
  selectedDoctorSlotId,
  slots,
  time,
  selectedProfileId,
  doctor,
  isDoctorShiftBooking,
  specialtyService,
  setStep,
  setError,
  handleActionError,
}: UseBookingPaymentOptions) {
  const [pending, startTransition] = useTransition()
  const [appliedVoucher, setAppliedVoucher] = useState<{ code: string; discountAmount: number; name?: string } | null>(null)
  const [paymentMethod, setPaymentMethod] = useState<MomoPaymentMethod>("WALLET")
  const [ticket, setTicket] = useState("")
  const [paymentId, setPaymentId] = useState("")

  // ─────────────────────────────────────────────────────────────
  // Helper dùng chung: tạo booking và trả về result
  // Tránh duplicate logic giữa submit() và handleSimulatePayment()
  // ─────────────────────────────────────────────────────────────
  async function resolveBooking() {
    if (!selectedProfileId) {
      setError("Hồ sơ người bệnh chưa được chọn.")
      return null
    }

    const resolvedSlotId =
      healthPackageSlot?.id ||
      selectedDoctorSlotId ||
      slots.find((s) => s.startTime === time)?.id

    if (isHealthPackage) {
      if (!healthPackage || !resolvedSlotId) return null
      return createBookingAction({
        bookingType: "SERVICE_PACKAGE",
        patientProfileId: selectedProfileId,
        servicePackageId: healthPackage.id,
        scheduleSlotId: resolvedSlotId,
        voucherCode: appliedVoucher?.code,
      })
    }

    // Luồng đặt theo bác sĩ ca trực
    const selectedSlot = slots.find((slot) => slot.startTime === time)
    if (!selectedSlot) return null

    if (isDoctorShiftBooking) {
      if (!doctor) return null
      return createBookingAction({
        bookingType: "DOCTOR",
        patientProfileId: selectedProfileId,
        scheduleSlotId: selectedSlot.id,
        voucherCode: appliedVoucher?.code,
      })
    }

    // Luồng đặt theo dịch vụ / gói chuyên khoa
    if (!specialtyService) return null
    const slotId = selectedDoctorSlotId || selectedSlot.doctorSlotId || selectedSlot.id
    return createBookingAction({
      bookingType: "SERVICE_PACKAGE",
      patientProfileId: selectedProfileId,
      servicePackageId: specialtyService.id,
      scheduleSlotId: slotId,
      voucherCode: appliedVoucher?.code,
    })
  }

  // ─────────────────────────────────────────────────────────────
  // Xác nhận đặt lịch → tạo booking → redirect sang MoMo
  // ─────────────────────────────────────────────────────────────
  const submit = () => {
    setError("")
    startTransition(async () => {
      const result = await resolveBooking()
      if (!result) return setError("Thông tin gói, dịch vụ hoặc khung giờ đã chọn không còn hợp lệ.")
      if (!result.success) return handleActionError(result.error)

      setTicket(result.data.appointmentId)
      setPaymentId(result.data.paymentId)
      setStep(6)

      const momo = await createMomoPaymentAction(result.data.paymentId, paymentMethod)
      if (!momo.success) return handleActionError(momo.error)
      window.location.assign(momo.data.payUrl)
    })
  }

  // ─────────────────────────────────────────────────────────────
  // Mô phỏng thanh toán (dev/test) — dùng booking đã tạo hoặc tạo mới
  // ─────────────────────────────────────────────────────────────
  const handleSimulatePayment = () => {
    setError("")
    startTransition(async () => {
      let currentPaymentId = paymentId
      let currentAppointmentId = ticket

      // Nếu chưa có booking, tạo mới
      if (!currentPaymentId) {
        const result = await resolveBooking()
        if (!result) return setError("Thông tin gói, dịch vụ hoặc khung giờ đã chọn không còn hợp lệ.")
        if (!result.success) return handleActionError(result.error)

        currentPaymentId = result.data.paymentId
        currentAppointmentId = result.data.appointmentId
        setTicket(result.data.appointmentId)
        setPaymentId(result.data.paymentId)
      }

      const simulateResult = await simulateMomoPaymentAction(currentPaymentId)
      if (!simulateResult.success) return handleActionError(simulateResult.error)

      window.location.assign(
        `/thanh-toan/momo-ket-qua?appointmentId=${simulateResult.data.appointmentId || currentAppointmentId}&resultCode=0&message=Thanh+toan+thanh+cong`
      )
    })
  }

  // ─────────────────────────────────────────────────────────────
  // Thử lại thanh toán MoMo (booking đã tạo, chỉ tạo lại payUrl)
  // ─────────────────────────────────────────────────────────────
  const retryMomoPayment = () => {
    if (!paymentId) return
    setError("")
    startTransition(async () => {
      const result = await createMomoPaymentAction(paymentId, paymentMethod)
      if (!result.success) return handleActionError(result.error)
      window.location.assign(result.data.payUrl)
    })
  }

  return {
    pending,
    appliedVoucher,
    setAppliedVoucher,
    paymentMethod,
    setPaymentMethod,
    ticket,
    paymentId,
    submit,
    handleSimulatePayment,
    retryMomoPayment,
  }
}
