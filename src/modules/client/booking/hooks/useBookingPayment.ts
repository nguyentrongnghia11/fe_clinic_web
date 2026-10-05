"use client"

import { useState, useTransition } from "react"
import type { PaymentMethodType, Doctor, SpecialtyService, TimeSlot as Slot, PayosPaymentResult } from "../services/bookingService"
import type { HealthPackage } from "@/modules/client/directory/types/directory.types"
import {
  createBookingAction,
  createPayosPaymentAction,
  simulatePaymentAction,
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
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>("PAYOS")
  const [ticket, setTicket] = useState("")
  const [paymentId, setPaymentId] = useState("")
  const [payosData, setPayosData] = useState<PayosPaymentResult | null>(null)
  const [showPayosModal, setShowPayosModal] = useState(false)

  // Tính tổng tiền thanh toán
  const subtotal = isHealthPackage
    ? Number(healthPackage?.price || 0)
    : doctor?.consultationFee || specialtyService?.price || 300000
  const serviceFee = 10000
  const discountAmount = appliedVoucher?.discountAmount || 0
  const totalAmount = Math.max(0, subtotal + serviceFee - discountAmount)

  // ─────────────────────────────────────────────────────────────
  // Helper dùng chung: tạo booking và trả về result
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
  // Xác nhận đặt lịch → tạo booking → chuyển hướng sang PayOS
  // ─────────────────────────────────────────────────────────────
  const submit = () => {
    setError("")
    startTransition(async () => {
      const result = await resolveBooking()
      if (!result) return setError("Thông tin gói, dịch vụ hoặc khung giờ đã chọn không còn hợp lệ.")
      if (!result.success) return handleActionError(result.error)

      const appointmentId = result.data.appointmentId
      setTicket(appointmentId)
      setPaymentId(result.data.paymentId)

      // Nếu chọn thanh toán tại quầy
      if (paymentMethod === "COUNTER") {
        window.location.assign(`/thanh-toan/ket-qua?appointmentId=${appointmentId}`)
        return
      }

      // Khởi tạo thanh toán PayOS (VietQR) và chuyển hướng trực tiếp sang cổng thanh toán mặc định của PayOS
      console.log("[useBookingPayment] Bắt đầu gọi createPayosPaymentAction với appointmentId:", appointmentId, "totalAmount:", totalAmount);
      const payos = await createPayosPaymentAction(appointmentId, totalAmount)
      console.log("[useBookingPayment] Kết quả payos:", payos);
      if (!payos.success) return handleActionError(payos.error)

      if (payos.data?.checkoutUrl) {
        console.log("[useBookingPayment] Đang chuyển hướng sang PayOS checkoutUrl:", payos.data.checkoutUrl);
        window.location.assign(payos.data.checkoutUrl)
      } else {
        console.warn("[useBookingPayment] Không tìm thấy checkoutUrl, chuyển hướng về trang kết quả:", payos.data);
        window.location.assign(`/thanh-toan/ket-qua?appointmentId=${appointmentId}`)
      }
    })
  }

  // ─────────────────────────────────────────────────────────────
  // Mô phỏng thanh toán thành công (dev/test)
  // ─────────────────────────────────────────────────────────────
  const handleSimulatePayment = () => {
    setError("")
    startTransition(async () => {
      let currentPaymentId = paymentId
      let currentAppointmentId = ticket

      if (!currentPaymentId) {
        const result = await resolveBooking()
        if (!result) return setError("Thông tin gói, dịch vụ hoặc khung giờ đã chọn không còn hợp lệ.")
        if (!result.success) return handleActionError(result.error)

        currentPaymentId = result.data.paymentId
        currentAppointmentId = result.data.appointmentId
        setTicket(result.data.appointmentId)
        setPaymentId(result.data.paymentId)
      }

      const simulateResult = await simulatePaymentAction(currentPaymentId || currentAppointmentId)
      if (!simulateResult.success) return handleActionError(simulateResult.error)

      window.location.assign(`/thanh-toan/ket-qua?appointmentId=${simulateResult.data.appointmentId || currentAppointmentId}`)
    })
  }

  // ─────────────────────────────────────────────────────────────
  // Thử lại thanh toán PayOS
  // ─────────────────────────────────────────────────────────────
  const retryPayosPayment = () => {
    if (!ticket) return
    setError("")
    startTransition(async () => {
      const result = await createPayosPaymentAction(ticket, totalAmount)
      if (!result.success) return handleActionError(result.error)
      if (result.data.checkoutUrl) {
        window.location.assign(result.data.checkoutUrl)
      }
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
    totalAmount,
    submit,
    handleSimulatePayment,
    retryPayosPayment,
  }
}
