'use server'

import axios from 'axios'
import { withServerAuth } from '@/lib/server-auth'
import * as bookingService from '../services/bookingService'
import type * as BookingModel from '../models/booking.model'

export type BookingActionResult<T> = { success: true; data: T } | { success: false; error: string }

function messageOf(error: unknown) {
  if (axios.isAxiosError(error)) {
    const resData = error.response?.data
    if (resData?.errors && typeof resData.errors === 'object') {
      const errEntries = Object.entries(resData.errors)
        .map(([k, v]) => `${k}: ${v}`)
        .filter(Boolean)
      if (errEntries.length > 0) return errEntries.join('; ')
    }
    const message = resData?.message
    if (Array.isArray(message)) return message.join('; ')
    if (typeof message === 'string') return message
  }
  return error instanceof Error ? error.message : 'Không thể kết nối máy chủ.'
}

export async function getBookingInitAction(params: {
  flow?: string
  branchId?: string
  specialtyId?: string
} = {}): Promise<BookingActionResult<BookingModel.BookingInitResponse>> {
  try { return { success: true, data: await bookingService.getBookingInit(params) } }
  catch (error) { return { success: false, error: messageOf(error) } }
}

export async function getBookingSlotsAction(params: {
  bookingMethodCode?: string
  branchId?: string
  date?: string
  specialtyId?: string
  doctorId?: string
  servicePackageId?: string
  days?: string
} = {}): Promise<BookingActionResult<BookingModel.BookingSlotsResponse>> {
  try { return { success: true, data: await bookingService.getBookingSlots(params) } }
  catch (error) { return { success: false, error: messageOf(error) } }
}

export async function getPatientProfilesAction(): Promise<BookingActionResult<BookingModel.PatientProfile[]>> {
  try {
    return { success: true, data: await withServerAuth((accessToken) => bookingService.getPatientProfiles(accessToken)) }
  } catch (error) { return { success: false, error: messageOf(error) } }
}

export async function createPatientProfileAction(
  payload: BookingModel.CreatePatientProfilePayload,
): Promise<BookingActionResult<BookingModel.PatientProfile> & { fieldErrors?: Record<string, string> }> {
  try {
    return { success: true, data: await withServerAuth((accessToken) => bookingService.createPatientProfile(payload, accessToken)) }
  } catch (error) {
    const fieldErrors = axios.isAxiosError(error) ? error.response?.data?.errors : undefined
    return { success: false, error: messageOf(error), fieldErrors }
  }
}

export async function updatePatientProfileAction(id: string, payload: Partial<BookingModel.CreatePatientProfilePayload>): Promise<BookingActionResult<BookingModel.PatientProfile>> {
  try {
    return { success: true, data: await withServerAuth((accessToken) => bookingService.updatePatientProfile(id, payload, accessToken)) }
  } catch (error) { return { success: false, error: messageOf(error) } }
}

export async function getMedicalRecordAction(patientProfileId: string): Promise<BookingActionResult<any>> {
  try {
    return {
      success: true,
      data: await withServerAuth((accessToken) => bookingService.getMedicalRecord(patientProfileId, accessToken)),
    }
  } catch (error) {
    return { success: false, error: messageOf(error) }
  }
}

export async function deletePatientProfileAction(id: string): Promise<BookingActionResult<{ deleted: boolean; id: string }>> {
  try {
    return {
      success: true,
      data: await withServerAuth((accessToken) => bookingService.deletePatientProfile(id, accessToken)),
    }
  } catch (error) {
    return { success: false, error: messageOf(error) }
  }
}

export async function createBookingAction(payload: BookingModel.BookingPayload): Promise<BookingActionResult<BookingModel.BookingResult>> {
  try {
    return { success: true, data: await withServerAuth((accessToken) => bookingService.createBooking(payload, accessToken)) }
  } catch (error) { return { success: false, error: messageOf(error) } }
}

export async function getAvailableVouchersAction(): Promise<BookingActionResult<BookingModel.VoucherItem[]>> {
  try {
    return { success: true, data: await withServerAuth((accessToken) => bookingService.getAvailableVouchers(accessToken)).catch(() => bookingService.getAvailableVouchers()) }
  } catch (error) { return { success: false, error: messageOf(error) } }
}

export async function validateVoucherAction(code: string, subtotal: number): Promise<BookingActionResult<BookingModel.ValidateVoucherResult>> {
  try {
    return { success: true, data: await withServerAuth((accessToken) => bookingService.validateVoucher(code, subtotal, accessToken)).catch(() => bookingService.validateVoucher(code, subtotal)) }
  } catch (error) { return { success: false, error: messageOf(error) } }
}

export async function batchCheckoutBookingAction(payload: BookingModel.BatchBookingPayload): Promise<BookingActionResult<BookingModel.BatchBookingResult>> {
  try {
    return { success: true, data: await withServerAuth((accessToken) => bookingService.createBatchBooking(payload, accessToken)) }
  } catch (error) { return { success: false, error: messageOf(error) } }
}


export async function createPayosPaymentAction(appointmentId: string, amount: number, description?: string): Promise<BookingActionResult<BookingModel.PayosPaymentResult>> {
  try {
    console.log(`[createPayosPaymentAction] Bắt đầu gọi PayOS cho appointmentId: ${appointmentId}, amount: ${amount}`);
    const data = await withServerAuth((accessToken) =>
      bookingService.createPayosPayment(appointmentId, amount, description, accessToken),
    );
    console.log(`[createPayosPaymentAction] PayOS data:`, JSON.stringify(data));
    return { success: true, data };
  } catch (error) {
    console.error(`[createPayosPaymentAction] Lỗi tạo thanh toán PayOS:`, error);
    return { success: false, error: messageOf(error) };
  }
}

export async function simulatePaymentAction(paymentId: string): Promise<BookingActionResult<{ success: boolean; appointmentId: string; message: string }>> {
  try {
    return { success: true, data: await withServerAuth((accessToken) => bookingService.simulatePayment(paymentId, accessToken)) }
  } catch (error) { return { success: false, error: messageOf(error) } }
}

export async function syncPaymentAction(payload: { appointmentId?: string; orderCode?: string | number }): Promise<BookingActionResult<any>> {
  try {
    const data = await withServerAuth((accessToken) => bookingService.syncPayment(payload, accessToken))
    return { success: true, data }
  } catch (error) { return { success: false, error: messageOf(error) } }
}


export async function getPaymentStatusAction(appointmentId: string): Promise<BookingActionResult<BookingModel.PaymentStatusResult>> {
  try {
    return { success: true, data: await withServerAuth((accessToken) => bookingService.getPaymentStatus(appointmentId, accessToken)) }
  } catch (error) { return { success: false, error: messageOf(error) } }
}

export async function getMyAppointmentsAction(): Promise<BookingActionResult<BookingModel.MyAppointment[]>> {
  try {
    return { success: true, data: await withServerAuth((accessToken) => bookingService.getMyAppointments(accessToken)) }
  } catch (error) { return { success: false, error: messageOf(error) } }
}

export async function getCheckInPassAction(appointmentId: string): Promise<BookingActionResult<BookingModel.CheckInPass>> {
  try {
    return { success: true, data: await withServerAuth((accessToken) => bookingService.getCheckInPass(appointmentId, accessToken)) }
  } catch (error) { return { success: false, error: messageOf(error) } }
}

export async function getAppointmentQueueStatusAction(appointmentId: string): Promise<BookingActionResult<BookingModel.AppointmentQueueStatus>> {
  try {
    return { success: true, data: await withServerAuth((accessToken) => bookingService.getAppointmentQueueStatus(appointmentId, accessToken)) }
  } catch (error) { return { success: false, error: messageOf(error) } }
}

export async function getGoogleCalendarUrlAction(appointmentId: string): Promise<BookingActionResult<{ url: string }>> {
  try {
    return { success: true, data: await withServerAuth((accessToken) => bookingService.getGoogleCalendarUrl(appointmentId, accessToken)) }
  } catch (error) { return { success: false, error: messageOf(error) } }
}

export async function downloadIcsAction(appointmentId: string): Promise<BookingActionResult<string>> {
  try {
    return { success: true, data: await withServerAuth((accessToken) => bookingService.downloadIcs(appointmentId, accessToken)) }
  } catch (error) { return { success: false, error: messageOf(error) } }
}

export async function getCancellationQuoteAction(appointmentId: string): Promise<BookingActionResult<bookingService.CancellationQuote>> {
  try {
    return { success: true, data: await withServerAuth(accessToken => bookingService.getCancellationQuote(appointmentId, accessToken)) }
  } catch (error) { return { success: false, error: messageOf(error) } }
}

export async function cancelMyAppointmentAction(
  appointmentId: string,
  reason?: string,
  refundBank?: bookingService.RefundBankInfo,
  expectedRefundQuote?: string,
): Promise<BookingActionResult<{ success: boolean; isUrgent?: boolean; message: string }>> {
  try {
    return {
      success: true,
      data: await withServerAuth((accessToken) => bookingService.cancelMyAppointment(appointmentId, reason, accessToken, refundBank, expectedRefundQuote)),
    }
  } catch (error) { return { success: false, error: messageOf(error) } }
}

export async function getBanksAction(): Promise<BookingActionResult<any[]>> {
  try {
    return { success: true, data: await bookingService.getBanks() }
  } catch (error) { return { success: false, error: messageOf(error) } }
}

export async function lookupBankAccountAction(
  bin: string,
  accountNumber: string,
): Promise<BookingActionResult<{ success: boolean; accountName?: string; message?: string }>> {
  try {
    return { success: true, data: await bookingService.lookupBankAccount(bin, accountNumber) }
  } catch (error) { return { success: false, error: messageOf(error) } }
}

export async function getMyClinicalOrderPassAction(appointmentId: string): Promise<BookingActionResult<BookingModel.ClinicalOrderPass>> {
  try {
    return { success: true, data: await withServerAuth((accessToken) => bookingService.getMyClinicalOrderPass(appointmentId, accessToken)) }
  } catch (error) { return { success: false, error: messageOf(error) } }
}

export async function rescheduleMyAppointmentAction(
  appointmentId: string,
  newScheduleSlotId: string,
  reason?: string,
  isReception = false,
): Promise<BookingActionResult<BookingModel.RescheduleResult>> {
  try {
    return {
      success: true,
      data: await withServerAuth((accessToken) =>
        bookingService.rescheduleMyAppointment(appointmentId, newScheduleSlotId, reason, accessToken, isReception),
      ),
    }
  } catch (error) {
    return { success: false, error: messageOf(error) }
  }
}
