"use client"

import { useRef, useState, useTransition } from "react"
import { bookingSubtotal } from "../utils/bookingHelpers"
import { searchAnalytics } from '@/common/utils/searchAnalytics'
import { attachAppointmentToAiPendingBooking } from "@/modules/client/ai-assistant/utils/aiBookingHandoff"
import type { BookingResult, PaymentMethodType, Doctor, SpecialtyService, TimeSlot as Slot } from "../models/booking.model"
import type { HealthPackage } from "@/modules/client/directory/models/directory.model"
import {
  createBookingAction,
  createPayosPaymentAction,
  simulatePaymentAction,
} from "../actions/booking.actions"

export interface UseBookingPaymentOptions {
  branchId?: string
  bookingMethodCode?: string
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
  setError: (msg: string) => void
  handleActionError: (msg: string) => void
}

export function useBookingPayment({
  branchId,
  bookingMethodCode,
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
  setError,
  handleActionError,
}: UseBookingPaymentOptions) {
  const [pending, startTransition] = useTransition()
  const [appliedVoucher, setAppliedVoucher] = useState<{ code: string; discountAmount: number; name?: string } | null>(null)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType | null>(null)
  const heldBooking = useRef<{ key: string; data: BookingResult } | null>(null)
  const busy = useRef(false)
  const [ticket, setTicket] = useState("")
  const [paymentId, setPaymentId] = useState("")

  // Tính tổng tiền thanh toán
  const subtotal = bookingSubtotal(bookingMethodCode, doctor, isHealthPackage ? healthPackage : specialtyService)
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
    if (!bookingMethodCode) {
      setError("Không xác định được hình thức khám từ dữ liệu đặt lịch.")
      return null
    }

    const key = JSON.stringify([selectedProfileId, bookingMethodCode, healthPackage?.id, specialtyService?.id, selectedDoctorSlotId, time, slots.find(slot => slot.startTime === time)?.id, appliedVoucher?.code])
    if (heldBooking.current) {
      if (heldBooking.current.key !== key) {
        throw new Error('Bạn đang có lịch giữ chỗ với lựa chọn trước đó. Vui lòng hoàn tất hoặc hủy lịch đó trước khi đặt lịch khác.')
      }
      if (heldBooking.current.data.holdExpiresAt && new Date(heldBooking.current.data.holdExpiresAt).getTime() <= Date.now()) {
        throw new Error('Đã hết thời gian giữ chỗ. Vui lòng tải lại trang và đặt lịch lại.')
      }
      return { success: true as const, data: heldBooking.current.data }
    }
    const createCheckout = async (payload: Parameters<typeof createBookingAction>[0]) => {
      const result = await createBookingAction(payload)
      if (result.success) {
        heldBooking.current = { key, data: result.data }
        setTicket(result.data.appointmentId)
        setPaymentId(result.data.paymentId)
        attachAppointmentToAiPendingBooking(result.data.appointmentId)
      }
      return result
    }
    const resolvedSlotId =
      healthPackageSlot?.id ||
      selectedDoctorSlotId ||
      slots.find((s) => s.startTime === time)?.id
    const attribution = await searchAnalytics.checkoutSource({
      packageId: isHealthPackage ? healthPackage?.id : specialtyService?.id, doctorId: doctor?.id, branchId,
    }).catch(() => ({}))

    if (isHealthPackage) {
      if (!healthPackage || !resolvedSlotId) return null
      return createCheckout({
        ...attribution,
        bookingMethodCode,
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
      return createCheckout({
        ...attribution,
        bookingMethodCode,
        patientProfileId: selectedProfileId,
        scheduleSlotId: selectedSlot.id,
        voucherCode: appliedVoucher?.code,
      })
    }

    // Luồng đặt theo dịch vụ / gói chuyên khoa
    if (!specialtyService) return null
    const slotId = selectedDoctorSlotId || selectedSlot.doctorSlotId || selectedSlot.id
    return createCheckout({
      ...attribution,
      bookingMethodCode,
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
    if (busy.current) return
    if (!paymentMethod) {
      setError("Vui lòng chọn phương thức thanh toán trước khi tiếp tục.")
      return
    }
    setError("")
    busy.current = true
    startTransition(async () => {
      try {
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
        const payos = await createPayosPaymentAction(appointmentId, result.data.totalAmount ?? totalAmount)
        if (!payos.success) return handleActionError(payos.error)

        if (payos.data?.checkoutUrl) {
          window.location.assign(payos.data.checkoutUrl)
        } else {
          setError("PayOS chưa trả về liên kết thanh toán. Vui lòng thử lại.")
        }
      } catch (error) {
        setError(error instanceof Error ? error.message : "Không thể khởi tạo thanh toán. Vui lòng thử lại.")
      } finally {
        busy.current = false
      }
    })
  }

  // ─────────────────────────────────────────────────────────────
  // Mô phỏng thanh toán thành công (dev/test)
  // ─────────────────────────────────────────────────────────────
  const handleSimulatePayment = () => {
    if (busy.current) return
    if (!paymentMethod) return setError('Vui lòng chọn phương thức thanh toán trước khi tiếp tục.')
    setError('')
    busy.current = true
    startTransition(async () => {
      try {
        const result = await resolveBooking()
        if (!result) return
        if (!result.success) return handleActionError(result.error)
        const simulateResult = await simulatePaymentAction(result.data.paymentId || result.data.appointmentId)
        if (!simulateResult.success) return handleActionError(simulateResult.error)
        window.location.assign(`/thanh-toan/ket-qua?appointmentId=${simulateResult.data.appointmentId || result.data.appointmentId}`)
      } catch (error) {
        setError(error instanceof Error ? error.message : 'Không thể mô phỏng thanh toán.')
      } finally {
        busy.current = false
      }
    })
  }

  // ─────────────────────────────────────────────────────────────
  // Thử lại thanh toán PayOS
  // ─────────────────────────────────────────────────────────────
  const retryPayosPayment = submit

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
