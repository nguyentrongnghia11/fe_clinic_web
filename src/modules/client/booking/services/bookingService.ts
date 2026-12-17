import { apiClient, unwrapNestResponse, cleanParams } from '@/lib/api-client'
import type {
  BookingMethodItem,
  BookingPayload,
  BatchBookingPayload,
  BatchBookingResult,
  BookingResult,
  VoucherItem,
  ValidateVoucherResult,
  PayosPaymentResult,
  PaymentStatusResult,
  CheckInPass,
  AppointmentQueueStatus,
  ClinicalOrderPass,
  MyAppointment,
  PatientProfile,
  CreatePatientProfilePayload,
  RescheduleResult,
  BookingInitResponse,
  BookingSlotsResponse,
} from '../models/booking.model'

const bearer = (token?: string) => token ? { headers: { Authorization: `Bearer ${token}` } } : undefined

export async function getPatientProfiles(token: string): Promise<PatientProfile[]> {
  const profilesResponse = await apiClient.get('/patient-profiles', bearer(token))
  return unwrapNestResponse<PatientProfile[]>(profilesResponse.data)
}

export async function createPatientProfile(payload: CreatePatientProfilePayload, token: string): Promise<PatientProfile> {
  const response = await apiClient.post('/patient-profiles', payload, bearer(token))
  return unwrapNestResponse<PatientProfile>(response.data)
}

export async function updatePatientProfile(id: string, payload: Partial<CreatePatientProfilePayload>, token: string): Promise<PatientProfile> {
  const response = await apiClient.patch(`/patient-profiles/${id}`, payload, bearer(token))
  return unwrapNestResponse<PatientProfile>(response.data)
}

export async function deletePatientProfile(id: string, token: string): Promise<{ deleted: boolean; id: string }> {
  const response = await apiClient.delete(`/patient-profiles/${id}`, bearer(token))
  return unwrapNestResponse<{ deleted: boolean; id: string }>(response.data)
}

export async function getMedicalRecord(patientProfileId: string, token: string): Promise<any> {
  const response = await apiClient.get(`/patient-profiles/${patientProfileId}/medical-records`, bearer(token))
  return unwrapNestResponse<any>(response.data)
}

export async function getAvailableVouchers(token?: string): Promise<VoucherItem[]> {
  const response = await apiClient.get('/vouchers/available', token ? bearer(token) : undefined)
  return unwrapNestResponse<VoucherItem[]>(response.data)
}

export async function validateVoucher(code: string, subtotal: number, token?: string): Promise<ValidateVoucherResult> {
  const response = await apiClient.post('/vouchers/validate', { code, subtotal }, token ? bearer(token) : undefined)
  return unwrapNestResponse<ValidateVoucherResult>(response.data)
}

export async function createBooking(payload: BookingPayload, token: string): Promise<BookingResult> {
  const response = await apiClient.post(
    '/bookings/checkout',
    {
      bookingMethodCode: payload.bookingMethodCode,
      patientProfileId: payload.patientProfileId,
      servicePackageId: payload.servicePackageId,
      scheduleSlotId: payload.scheduleSlotId,
      receptionSlotId: payload.receptionSlotId,
      symptomsDescription: payload.note,
      voucherCode: payload.voucherCode,
    },
    bearer(token),
  )
  return unwrapNestResponse<BookingResult>(response.data)
}

export async function createBatchBooking(payload: BatchBookingPayload, token: string): Promise<BatchBookingResult> {
  const response = await apiClient.post('/bookings/batch-checkout', payload, bearer(token))
  return unwrapNestResponse<BatchBookingResult>(response.data)
}

export async function createPayosPayment(appointmentId: string, amount: number, description?: string, token?: string): Promise<PayosPaymentResult> {
  const response = await apiClient.post('/payments/create', { appointmentId, amount, description }, {
    ...(token ? bearer(token) : {}),
    timeout: 35_000,
  })
  const raw = response.data
  const data = unwrapNestResponse<PayosPaymentResult>(raw)
  const result: PayosPaymentResult = {
    orderCode: data?.orderCode ?? (raw as any)?.data?.orderCode ?? 0,
    amount: data?.amount ?? (raw as any)?.data?.amount ?? amount,
    description: data?.description ?? (raw as any)?.data?.description ?? description,
    accountNumber: data?.accountNumber ?? (raw as any)?.data?.accountNumber ?? '',
    accountName: data?.accountName ?? (raw as any)?.data?.accountName ?? '',
    bin: data?.bin ?? (raw as any)?.data?.bin ?? '',
    checkoutUrl: data?.checkoutUrl || (raw as any)?.data?.checkoutUrl || (raw as any)?.data?.data?.checkoutUrl || '',
    qrCode: data?.qrCode || (raw as any)?.data?.qrCode || (raw as any)?.data?.data?.qrCode || '',
    paymentLinkId: data?.paymentLinkId || (raw as any)?.data?.paymentLinkId || '',
  }
  return result
}

export async function simulatePayment(paymentId: string, token?: string): Promise<{ success: boolean; appointmentId: string; message: string }> {
  const response = await apiClient.post('/payments/simulate-success', { paymentId }, token ? bearer(token) : undefined)
  return unwrapNestResponse(response.data)
}

export async function syncPayment(payload: { appointmentId?: string; orderCode?: string | number }, token?: string): Promise<any> {
  const response = await apiClient.post('/payments/sync', payload, token ? bearer(token) : undefined)
  return unwrapNestResponse(response.data)
}

export async function getPaymentStatus(appointmentId: string, token: string): Promise<PaymentStatusResult> {
  const response = await apiClient.get(`/payments/appointments/${appointmentId}/status`, bearer(token))
  return unwrapNestResponse<PaymentStatusResult>(response.data)
}

export async function getMyAppointments(token: string): Promise<MyAppointment[]> {
  const response = await apiClient.get('/appointments/my-bookings', bearer(token))
  const payload = unwrapNestResponse<MyAppointment[] | { appointments?: MyAppointment[] }>(response.data)
  return Array.isArray(payload) ? payload : Array.isArray(payload?.appointments) ? payload.appointments : []
}

export async function getCheckInPass(appointmentId: string, token: string): Promise<CheckInPass> {
  const response = await apiClient.get(`/appointments/${appointmentId}/check-in-pass`, bearer(token))
  return unwrapNestResponse<CheckInPass>(response.data)
}

export async function getAppointmentQueueStatus(appointmentId: string, token: string): Promise<AppointmentQueueStatus> {
  const response = await apiClient.get(`/appointments/${appointmentId}/queue-status`, bearer(token))
  return unwrapNestResponse<AppointmentQueueStatus>(response.data)
}

export async function getGoogleCalendarUrl(appointmentId: string, token: string): Promise<{ url: string }> {
  const response = await apiClient.get(`/appointments/${appointmentId}/google-calendar-url`, bearer(token))
  return unwrapNestResponse<{ url: string }>(response.data)
}

export async function downloadIcs(appointmentId: string, token: string): Promise<string> {
  const response = await apiClient.get(`/appointments/${appointmentId}/calendar.ics`, {
    ...bearer(token),
    responseType: 'text',
  })
  return typeof response.data === 'string' ? response.data : JSON.stringify(response.data)
}

export interface RefundBankInfo {
  bankCode?: string
  bankName?: string
  bankBin?: string
  accountNumber?: string
  accountName?: string
}

export async function getBanks(): Promise<Array<{ id: number; name: string; code: string; bin: string; shortName: string; logo: string }>> {
  const response = await apiClient.get('/payments/banks')
  const unwrapped = unwrapNestResponse<any>(response.data)
  return unwrapped?.data || (Array.isArray(unwrapped) ? unwrapped : [])
}

export async function lookupBankAccount(bin: string, accountNumber: string): Promise<{ success: boolean; accountName?: string; message?: string }> {
  const response = await apiClient.post('/payments/bank-lookup', { bin, accountNumber })
  return unwrapNestResponse<{ success: boolean; accountName?: string; message?: string }>(response.data)
}

export interface CancellationQuote {
  cancellationReasons: string[]
  isPaid: boolean
  paidAmount: number | null
  refundRate: number | null
  refundAmount: number | null
  retainedAmount: number | null
  requiresManualReview: boolean
  policyVersion: string
  quoteKey: string
}

export async function getCancellationQuote(appointmentId: string, token: string): Promise<CancellationQuote> {
  const response = await apiClient.get(`/appointments/${appointmentId}/cancellation-quote`, bearer(token))
  return unwrapNestResponse<CancellationQuote>(response.data)
}

export async function cancelMyAppointment(
  appointmentId: string,
  reason: string | undefined,
  token: string,
  refundBank?: RefundBankInfo,
  expectedRefundQuote?: string,
): Promise<{ success: boolean; isUrgent?: boolean; message: string }> {
  const response = await apiClient.post(`/appointments/${appointmentId}/cancel`, { reason, refundBank, expectedRefundQuote }, bearer(token))
  return unwrapNestResponse<{ success: boolean; isUrgent?: boolean; message: string }>(response.data)
}

export async function rescheduleMyAppointment(
  appointmentId: string,
  newScheduleSlotId: string,
  reason: string | undefined,
  token: string,
  isReception = false,
): Promise<RescheduleResult> {
  const response = await apiClient.post(
    `/appointments/${appointmentId}/reschedule`,
    { ...(isReception ? { newReceptionSlotId: newScheduleSlotId } : { newScheduleSlotId }), reason },
    bearer(token),
  )
  return unwrapNestResponse<RescheduleResult>(response.data)
}

export async function getMyClinicalOrderPass(appointmentId: string, token: string): Promise<ClinicalOrderPass> {
  const response = await apiClient.get(`/clinical-queue/my-pass/${appointmentId}`, bearer(token))
  return unwrapNestResponse<ClinicalOrderPass>(response.data)
}

// ─────────────────────────────────────────────────────────────
// BFF / Facade Pattern: API Hướng nghiệp vụ cho Flow Đặt lịch
// ─────────────────────────────────────────────────────────────

/**
 * API 1: Khởi tạo dữ liệu theo luồng (Bootstrap API)
 * GET /api/v1/booking/init?flow=doctor | specialty | online-consultation | after-hours | family | all
 */
export async function getBookingInit(params: {
  flow?: string
  branchId?: string
  specialtyId?: string
} = {}): Promise<BookingInitResponse> {
  const response = await apiClient.get('/booking/init', { params: cleanParams(params) })
  return unwrapNestResponse<BookingInitResponse>(response.data)
}

/**
 * API 2: Tính toán lịch & khung giờ khả dụng (Availability API)
 * GET /api/v1/booking/slots?branchId=...&specialtyId=...&doctorId=...&date=...
 */
export async function getBookingSlots(params: {
  bookingMethodCode?: string
  branchId?: string
  date?: string
  specialtyId?: string
  doctorId?: string
  servicePackageId?: string
  days?: string
} = {}): Promise<BookingSlotsResponse> {
  const response = await apiClient.get('/booking/slots', { params: cleanParams(params) })
  return unwrapNestResponse<BookingSlotsResponse>(response.data)
}

/**
 * API: Lấy danh sách các hình thức đặt khám từ Database (đang bật tại chi nhánh/hệ thống)
 * GET /api/v1/schedules/booking-methods
 */
export async function getBookingMethods(branchId?: string): Promise<BookingMethodItem[]> {
  try {
    const response = await apiClient.get('/schedules/booking-methods', {
      params: cleanParams({ branchId }),
    })
    const data = unwrapNestResponse<BookingMethodItem[]>(response.data)
    if (Array.isArray(data) && data.length > 0) {
      return data
    }
  } catch (err) {
    console.warn('Could not fetch booking methods from backend', err)
  }
  return []
}
