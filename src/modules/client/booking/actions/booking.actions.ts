'use server'

import axios from 'axios'
import { cookies } from 'next/headers'
import { withServerAuth } from '@/lib/server-auth'
import * as bookingService from '../services/bookingService'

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
} = {}): Promise<BookingActionResult<bookingService.BookingInitResponse>> {
  try { return { success: true, data: await bookingService.getBookingInit(params) } }
  catch (error) { return { success: false, error: messageOf(error) } }
}

export async function getBookingSlotsAction(params: {
  branchId?: string
  date?: string
  specialtyId?: string
  doctorId?: string
  servicePackageId?: string
  days?: string
} = {}): Promise<BookingActionResult<bookingService.BookingSlotsResponse>> {
  try { return { success: true, data: await bookingService.getBookingSlots(params) } }
  catch (error) { return { success: false, error: messageOf(error) } }
}

export async function getDoctorsAction(): Promise<BookingActionResult<bookingService.Doctor[]>> {
  try { return { success: true, data: await bookingService.getDoctors() } }
  catch (error) { return { success: false, error: messageOf(error) } }
}

export async function getSpecialtyServicesAction(branchId: string | undefined, specialtyId: string): Promise<BookingActionResult<bookingService.SpecialtyService[]>> {
  try { return { success: true, data: await bookingService.getSpecialtyServices(branchId, specialtyId) } }
  catch (error) { return { success: false, error: messageOf(error) } }
}

export async function getScheduleDatesAction(doctorId: string, branchId: string): Promise<BookingActionResult<string[]>> {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get('token')?.value
    return { success: true, data: await bookingService.getScheduleDates(doctorId, branchId, token) }
  } catch (error) { return { success: false, error: messageOf(error) } }
}

export async function getAvailabilityAction(doctorId: string, branchId: string, date: string): Promise<BookingActionResult<bookingService.Availability>> {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get('token')?.value
    return { success: true, data: await bookingService.getAvailability(doctorId, branchId, date, token) }
  } catch (error) { return { success: false, error: messageOf(error) } }
}

export async function getBranchScheduleDatesAction(branchId: string, specialtyId?: string): Promise<BookingActionResult<string[]>> {
  try {
    return { success: true, data: await bookingService.getBranchScheduleDates(branchId, specialtyId) }
  } catch (error) { return { success: false, error: messageOf(error) } }
}

export async function getBranchTimeslotsAction(branchId: string, date: string, specialtyId?: string): Promise<BookingActionResult<bookingService.TimeSlot[]>> {
  try {
    return { success: true, data: await bookingService.getBranchTimeslots(branchId, date, specialtyId) }
  } catch (error) { return { success: false, error: messageOf(error) } }
}

export async function getSpecialtyScheduleDatesAction(packageId: string): Promise<BookingActionResult<string[]>> {
  try { return { success: true, data: await bookingService.getSpecialtyScheduleDates(packageId) } }
  catch (error) { return { success: false, error: messageOf(error) } }
}

export async function getSpecialtyAvailabilityAction(packageId: string, date: string): Promise<BookingActionResult<bookingService.Availability>> {
  try { return { success: true, data: await bookingService.getSpecialtyAvailability(packageId, date) } }
  catch (error) { return { success: false, error: messageOf(error) } }
}

export async function getPatientProfilesAction(): Promise<BookingActionResult<bookingService.PatientProfile[]>> {
  try {
    return { success: true, data: await withServerAuth((accessToken) => bookingService.getPatientProfiles(accessToken)) }
  } catch (error) { return { success: false, error: messageOf(error) } }
}

export async function createPatientProfileAction(payload: bookingService.CreatePatientProfilePayload): Promise<BookingActionResult<bookingService.PatientProfile>> {
  try {
    return { success: true, data: await withServerAuth((accessToken) => bookingService.createPatientProfile(payload, accessToken)) }
  } catch (error) { return { success: false, error: messageOf(error) } }
}

export async function updatePatientProfileAction(id: string, payload: Partial<bookingService.CreatePatientProfilePayload>): Promise<BookingActionResult<bookingService.PatientProfile>> {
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

export async function createBookingAction(payload: bookingService.BookingPayload): Promise<BookingActionResult<bookingService.BookingResult>> {
  try {
    return { success: true, data: await withServerAuth((accessToken) => bookingService.createBooking(payload, accessToken)) }
  } catch (error) { return { success: false, error: messageOf(error) } }
}

export async function getAvailableVouchersAction(): Promise<BookingActionResult<bookingService.VoucherItem[]>> {
  try {
    return { success: true, data: await withServerAuth((accessToken) => bookingService.getAvailableVouchers(accessToken)).catch(() => bookingService.getAvailableVouchers()) }
  } catch (error) { return { success: false, error: messageOf(error) } }
}

export async function validateVoucherAction(code: string, subtotal: number): Promise<BookingActionResult<bookingService.ValidateVoucherResult>> {
  try {
    return { success: true, data: await withServerAuth((accessToken) => bookingService.validateVoucher(code, subtotal, accessToken)).catch(() => bookingService.validateVoucher(code, subtotal)) }
  } catch (error) { return { success: false, error: messageOf(error) } }
}

export async function batchCheckoutBookingAction(payload: bookingService.BatchBookingPayload): Promise<BookingActionResult<bookingService.BatchBookingResult>> {
  try {
    return { success: true, data: await withServerAuth((accessToken) => bookingService.createBatchBooking(payload, accessToken)) }
  } catch (error) { return { success: false, error: messageOf(error) } }
}


export async function createPayosPaymentAction(appointmentId: string, amount: number, description?: string): Promise<BookingActionResult<bookingService.PayosPaymentResult>> {
  try {
    console.log(`[createPayosPaymentAction] Bắt đầu gọi PayOS cho appointmentId: ${appointmentId}, amount: ${amount}`);
    const data = await withServerAuth((accessToken) =>
      bookingService.createPayosPayment(appointmentId, amount, description, accessToken),
    ).catch((err) => {
      console.warn(`[createPayosPaymentAction] withServerAuth fallback:`, err?.message);
      return bookingService.createPayosPayment(appointmentId, amount, description);
    });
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
    const data = await withServerAuth((accessToken) => bookingService.syncPayment(payload, accessToken)).catch(() => bookingService.syncPayment(payload))
    return { success: true, data }
  } catch (error) { return { success: false, error: messageOf(error) } }
}


export async function getPaymentStatusAction(appointmentId: string): Promise<BookingActionResult<bookingService.PaymentStatusResult>> {
  try {
    return { success: true, data: await withServerAuth((accessToken) => bookingService.getPaymentStatus(appointmentId, accessToken)) }
  } catch (error) { return { success: false, error: messageOf(error) } }
}

export async function getMyAppointmentsAction(): Promise<BookingActionResult<bookingService.MyAppointment[]>> {
  try {
    return { success: true, data: await withServerAuth((accessToken) => bookingService.getMyAppointments(accessToken)) }
  } catch (error) { return { success: false, error: messageOf(error) } }
}

export async function getCheckInPassAction(appointmentId: string): Promise<BookingActionResult<bookingService.CheckInPass>> {
  try {
    return { success: true, data: await withServerAuth((accessToken) => bookingService.getCheckInPass(appointmentId, accessToken)) }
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

export async function cancelMyAppointmentAction(
  appointmentId: string,
  reason?: string,
  refundBank?: bookingService.RefundBankInfo,
): Promise<BookingActionResult<{ success: boolean; isUrgent?: boolean; message: string }>> {
  try {
    return {
      success: true,
      data: await withServerAuth((accessToken) => bookingService.cancelMyAppointment(appointmentId, reason, accessToken, refundBank)),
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

export async function getMyClinicalOrderPassAction(appointmentId: string): Promise<BookingActionResult<bookingService.ClinicalOrderPass>> {
  try {
    return { success: true, data: await withServerAuth((accessToken) => bookingService.getMyClinicalOrderPass(appointmentId, accessToken)) }
  } catch (error) { return { success: false, error: messageOf(error) } }
}

export async function rescheduleMyAppointmentAction(
  appointmentId: string,
  newScheduleSlotId: string,
  reason?: string,
): Promise<BookingActionResult<bookingService.RescheduleResult>> {
  try {
    return {
      success: true,
      data: await withServerAuth((accessToken) =>
        bookingService.rescheduleMyAppointment(appointmentId, newScheduleSlotId, reason, accessToken),
      ),
    }
  } catch (error) {
    return { success: false, error: messageOf(error) }
  }
}

