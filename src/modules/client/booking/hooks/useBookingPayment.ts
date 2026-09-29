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
  healthPackageSlot: any
  healthPackageScheduleId: string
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
  healthPackageScheduleId,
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

  const submit = () => {
    setError("")
    startTransition(async () => {
      if (!selectedProfileId) return setError("Hồ sơ người bệnh chưa được chọn.")

      const result = isHealthPackage
        ? healthPackage && (healthPackageSlot?.id || healthPackageScheduleId || selectedDoctorSlotId || slots.find((s) => s.startTime === time)?.id)
          ? await createBookingAction({
            bookingType: "SERVICE_PACKAGE",
            patientProfileId: selectedProfileId,
            servicePackageId: healthPackage.id,
            scheduleSlotId: healthPackageSlot?.id || healthPackageScheduleId || selectedDoctorSlotId || slots.find((s) => s.startTime === time)!.id,
            voucherCode: appliedVoucher?.code,
          })
          : null
        : await (async () => {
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
          if (!specialtyService) return null
          const slotId = selectedDoctorSlotId || selectedSlot.doctorSlotId || selectedSlot.id
          return createBookingAction({
            bookingType: "SERVICE_PACKAGE",
            patientProfileId: selectedProfileId,
            servicePackageId: specialtyService.id,
            scheduleSlotId: slotId,
            voucherCode: appliedVoucher?.code,
          })
        })()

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

  const handleSimulatePayment = () => {
    setError("")
    startTransition(async () => {
      let currentPaymentId = paymentId
      let currentAppointmentId = ticket

      if (!currentPaymentId) {
        if (!selectedProfileId) return setError("Hồ sơ người bệnh chưa được chọn.")

        const result = isHealthPackage
          ? healthPackage && (healthPackageSlot?.id || healthPackageScheduleId || selectedDoctorSlotId || slots.find((s) => s.startTime === time)?.id)
            ? await createBookingAction({
              bookingType: "SERVICE_PACKAGE",
              patientProfileId: selectedProfileId,
              servicePackageId: healthPackage.id,
              scheduleSlotId: healthPackageSlot?.id || healthPackageScheduleId || selectedDoctorSlotId || slots.find((s) => s.startTime === time)!.id,
              voucherCode: appliedVoucher?.code,
            })
            : null
          : await (async () => {
            if (!doctor) return null
            const selectedSlot = slots.find((slot) => slot.startTime === time)
            if (!selectedSlot) return null
            if (isDoctorShiftBooking)
              return createBookingAction({
                bookingType: "DOCTOR",
                patientProfileId: selectedProfileId,
                scheduleSlotId: selectedSlot.id,
                voucherCode: appliedVoucher?.code,
              })
            if (!specialtyService) return null
            const slotId = selectedDoctorSlotId || selectedSlot.doctorSlotId || selectedSlot.id
            return createBookingAction({
              bookingType: "SERVICE_PACKAGE",
              patientProfileId: selectedProfileId,
              servicePackageId: specialtyService.id,
              scheduleSlotId: slotId,
              voucherCode: appliedVoucher?.code,
            })
          })()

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
