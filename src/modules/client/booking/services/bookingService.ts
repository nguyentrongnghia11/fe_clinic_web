import { apiClient, unwrapNestResponse } from '@/lib/api-client'

export type Branch = { id: string; code: string; name: string; address?: string; latitude?: number | null; longitude?: number | null }
export type BookingMethodItem = {
  id: string
  branchId?: string
  bookingMethodId?: string
  type: string
  code: string
  displayName: string
  name?: string
  description?: string
  route?: string
  sortOrder?: number
  isEnabled?: boolean
}
export type Doctor = {

  id: string
  branchId: string
  displayName: string
  firstName: string
  lastName: string
  email: string
  bio: string
  specialtyID: string
  specialtyName: string
  experienceYears: number | null
  consultationFee: number
  avatarUrl: string
  rating?: number
}
export type TimeSlot = {
  id: string;
  doctorSlotId?: string;
  startTime: string;
  endTime: string;
  capacity: number;
  occupiedCount: number;
  remainingCapacity: number;
  isAvailable: boolean;
  room?: RoomSummary & { branch?: { id: string; name: string; address?: string } };
  doctor?: Doctor;
  availableDoctors?: Array<{
    id: string;
    slotId: string;
    displayName: string;
    fullName: string;
    academicRank?: string | null;
    avatarUrl?: string | null;
    experienceYears?: number | null;
    consultationFee: number;
    roomName?: string | null;
    remainingSlots?: number;
  }>;
}
export type Availability = { doctorId: string; date: string; slots: TimeSlot[]; hasSchedule: boolean }
export type SpecialtyService = { id: string; code: string; slug?: string | null; name: string; description?: string | null; price: number; durationMin: number; branchId: string; specialtyId: number; bookingMethod?: { id: string; code: string; name: string } }
export type BookingPayload =
  | { bookingType: 'SERVICE_PACKAGE'; patientProfileId: string; servicePackageId: string; scheduleSlotId: string; servicePackageScheduleSlotId?: string; note?: string; voucherCode?: string }
  | { bookingType: 'DOCTOR'; patientProfileId: string; scheduleSlotId: string; note?: string; voucherCode?: string }
export type BatchBookingItem = {
  patientProfileId: string
  bookingType?: 'SERVICE_PACKAGE' | 'DOCTOR'
  scheduleSlotId?: string
  servicePackageId?: string
  servicePackageScheduleSlotId?: string
  symptomsDescription?: string
  bookedViaAi?: boolean
}
export type BatchBookingPayload = {
  items: BatchBookingItem[]
  groupType?: 'SINGLE' | 'FAMILY'
  note?: string
  voucherCode?: string
}
export type BatchBookingResult = {
  bookingOrderId: string
  orderCode: string
  invoiceId: string
  paymentId: string
  subtotal?: number
  serviceFee?: number
  discountAmount?: number
  totalAmount: number
  groupType: string
  holdStartedAt: string
  holdExpiresAt: string
  appointments: Array<{ appointmentId: string; patientProfileId: string; status: string }>
}
export type BookingResult = {
  appointmentId: string
  invoiceId: string
  paymentId: string
  status: 'HOLD'
  holdStartedAt: string
  holdExpiresAt: string
  subtotal?: number
  serviceFee?: number
  discountAmount?: number
  totalAmount?: number
}
export type VoucherItem = {
  id: string
  code: string
  name: string
  description: string | null
  discountType: 'PERCENTAGE' | 'FIXED_AMOUNT'
  discountValue: number
  minOrderValue: number
  maxDiscount: number | null
  endDate: string
}
export type ValidateVoucherResult = {
  valid: boolean
  discountAmount: number
  voucher: {
    id: string
    code: string
    name: string
    description: string | null
    discountType: 'PERCENTAGE' | 'FIXED_AMOUNT'
    discountValue: number
    maxDiscount: number | null
    minOrderValue: number | null
  }
  message: string
}
export type PayosPaymentResult = {
  orderCode: number
  amount?: number
  description?: string
  accountNumber?: string
  accountName?: string
  bin?: string
  checkoutUrl: string
  qrCode: string
  paymentLinkId: string
}
export type PaymentMethodType = 'PAYOS' | 'COUNTER'
export type RoomSummary = { id: string; code: string; name: string }
export type PaymentStatusResult = {
  appointmentId: string;
  bookingOrderId?: string | null;
  status: string;
  holdExpiresAt: string | null;
  paymentStatus: string | null;
  hasQr: boolean;
  bookingCode?: string | null;
  queueNumber?: number | null;
  estimatedQueueNumber?: number;
  room?: RoomSummary | null;
  branch?: { id?: string; name?: string; address?: string } | null;
  totalAmount?: number | null;
  appointments?: Array<{
    appointmentId: string;
    bookingCode: string;
    status: string;
    queueNumber?: number | null;
    patient?: { id: string; fullName: string };
    hasQr?: boolean;
  }>;
};

export type CheckInPass = {
  appointmentId: string;
  bookingCode: string;
  qrPayload: string;
  expiresAt: string;
  status: string;
  queueNumber: number | null;
  estimatedQueueNumber: number | null;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  room: RoomSummary | null;
  branch: { id: string; name: string; address?: string };
  doctor: { id: string; fullName: string; academicRank?: string | null } | null;
  specialty?: string | null;
  healthPackage?: { id: string; name: string } | null;
  patient: {
    id: string;
    fullName: string;
    gender?: string | null;
    dateOfBirth?: string | null;
    nationalId?: string | null;
    phoneNumber?: string | null;
  };
  totalAmount?: number;
  paymentStatus?: string | null;
}
export type ClinicalOrderPass = { medicalVisitId: string; appointmentId: string; qrPayload: string; qrImageDataUrl: string; orders: Array<{ id: string; serviceName: string; category: 'LAB_TEST'|'IMAGING'|'PROCEDURE'; status: 'ORDERED'|'IN_PROGRESS'|'COMPLETED'|'CANCELLED'; room: RoomSummary | null; queueDate: string | null; queueNumber: number | null; receivedAt: string | null; completedAt: string | null; result: Record<string, any> | null }> }
export type MyAppointment = {
  id: string; bookingCode: string | null; status: string; queueNumber?: number | null; holdExpiresAt: string | null; createdAt: string
  bookingOrderId?: string | null; orderCode?: string | null; groupType?: string | null;
  appointmentDate: string | null; startTime: string | null; endTime: string | null
  scheduleSlotId?: string | null; servicePackageId?: string | null; branchId?: string | null; doctorId?: string | null;
  rescheduleCount?: number;
  patient: { id: string; fullName: string }; doctor: { id: string; fullName: string } | null
  specialty?: string | null;
  service: { id: string; name: string } | null; healthPackage: { id: string; name: string } | null
  branch: { id: string; name: string; address?: string } | null; room: RoomSummary | null
  totalAmount: number; invoiceStatus: string | null; paymentStatus: string | null
}
export type PatientProfile = {
  id: string
  patientCode?: string
  fullName: string
  dateOfBirth: string
  gender?: 'MALE' | 'FEMALE' | 'OTHER'
  phoneNumber?: string
  nationalId?: string
  healthInsuranceNumber?: string
  
  provinceCode?: string
  provinceName?: string
  districtCode?: string
  districtName?: string
  wardCode?: string
  wardName?: string
  streetAddress?: string
  address?: string

  ethnicity?: string
  nationality?: string
  occupation?: string

  guardianName?: string
  guardianPhone?: string
  guardianRelationship?: string

  medicalHistory?: string | null
  allergies?: string | null
  bloodGroup?: string | null
  height?: number | null
  weight?: number | null

  relationshipToAccount: string
  isMainProfile: boolean
}
export type CreatePatientProfilePayload = {
  fullName: string
  dateOfBirth: string
  gender?: 'MALE' | 'FEMALE' | 'OTHER'
  phoneNumber?: string
  nationalId?: string
  healthInsuranceNumber?: string

  provinceCode?: string
  provinceName?: string
  districtCode?: string
  districtName?: string
  wardCode?: string
  wardName?: string
  streetAddress?: string
  address?: string

  ethnicity?: string
  nationality?: string
  occupation?: string

  guardianName?: string
  guardianPhone?: string
  guardianRelationship?: string

  medicalHistory?: string | null
  allergies?: string | null
  bloodGroup?: string | null
  height?: number | null
  weight?: number | null

  relationshipToAccount: string
  isMainProfile?: boolean
}

type DoctorApiRow = {
  id: string
  fullName: string
  consultationFee?: number | string
  branchAssignments?: Array<{ branch?: { id?: string } }>
  specialties?: Array<{ isPrimary?: boolean; specialty?: { id?: string | number; name?: string } }>
  department?: { id?: string | number; name?: string }
}

const bearer = (token?: string) => token ? { headers: { Authorization: `Bearer ${token}` } } : undefined

export async function getDoctors(): Promise<Doctor[]> {
  const response = await apiClient.get('/doctors')
  const rows = unwrapNestResponse<DoctorApiRow[]>(response.data)
  return rows.flatMap((row) => {
    const names = String(row.fullName ?? '').trim().split(/\s+/)
    const specialties = (row.specialties ?? []).map((item) => item.specialty).filter((item): item is NonNullable<typeof item> => Boolean(item?.id))
    const doctorSpecialties = specialties.length ? specialties : [{ id: row.department?.id, name: row.department?.name }]
    return (row.branchAssignments ?? [])
      .filter((assignment): assignment is { branch: { id: string } } => Boolean(assignment?.branch?.id))
      .flatMap(({ branch }) => doctorSpecialties.map((specialty) => ({
        id: row.id,
        branchId: branch.id,
        displayName: row.fullName,
        firstName: names.at(-1) ?? row.fullName,
        lastName: names[0] ?? '',
        email: '', bio: '', avatarUrl: '', experienceYears: null,
        specialtyID: String(specialty?.id ?? row.department?.id ?? ''),
        specialtyName: specialty?.name ?? row.department?.name ?? 'Đa khoa',
        consultationFee: Number(row.consultationFee ?? 0),
      })))
  })
}

export async function getSpecialtyServices(branchId: string | undefined, specialtyId: string): Promise<SpecialtyService[]> {
  const response = await apiClient.get('/public/specialty-services', { params: { ...(branchId ? { branchId } : {}), specialtyId } })
  return unwrapNestResponse<SpecialtyService[]>(response.data).map((item) => ({ ...item, price: Number(item.price) }))
}

export async function getScheduleDates(doctorId: string, branchId: string, token?: string): Promise<string[]> {
  const response = await apiClient.get(`/doctors/${doctorId}/available-dates`, { params: { branchId }, ...bearer(token) })
  return unwrapNestResponse<string[]>(response.data)
}

export async function getAvailability(doctorId: string, branchId: string, date: string, token?: string): Promise<Availability> {
  const response = await apiClient.get(`/doctors/${doctorId}/timeslots`, { params: { branchId, date }, ...bearer(token) })
  const slots = unwrapNestResponse<TimeSlot[]>(response.data).filter((slot) => slot.isAvailable)
  return { doctorId, date, slots, hasSchedule: slots.length > 0 }
}

export async function getBranchScheduleDates(branchId: string, specialtyId?: string): Promise<string[]> {
  const response = await apiClient.get('/public/branch-available-dates', {
    params: { branchId, ...(specialtyId ? { specialtyId } : {}) },
  })
  return unwrapNestResponse<string[]>(response.data)
}

export async function getBranchTimeslots(branchId: string, date: string, specialtyId?: string): Promise<TimeSlot[]> {
  const response = await apiClient.get('/public/branch-timeslots', {
    params: { branchId, date, ...(specialtyId ? { specialtyId } : {}) },
  })
  return unwrapNestResponse<TimeSlot[]>(response.data).filter((slot) => slot.isAvailable)
}

export async function getSpecialtyScheduleDates(packageId: string): Promise<string[]> {
  const response = await apiClient.get('/public/service-package-schedule-dates', { params: { packageId } })
  return unwrapNestResponse<string[]>(response.data)
}

export async function getSpecialtyAvailability(packageId: string, date: string): Promise<Availability> {
  const response = await apiClient.get('/public/service-package-timeslots', { params: { packageId, date } })
  const slots = unwrapNestResponse<TimeSlot[]>(response.data).filter((slot) => slot.isAvailable)
  return { doctorId: '', date, slots, hasSchedule: slots.length > 0 }
}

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
    '/appointments/checkout',
    payload.bookingType === 'DOCTOR'
      ? {
          bookingType: payload.bookingType,
          patientProfileId: payload.patientProfileId,
          scheduleSlotId: payload.scheduleSlotId,
          symptomsDescription: payload.note,
          voucherCode: payload.voucherCode,
        }
      : {
          bookingType: payload.bookingType,
          patientProfileId: payload.patientProfileId,
          servicePackageId: payload.servicePackageId,
          scheduleSlotId: payload.scheduleSlotId,
          servicePackageScheduleSlotId: payload.servicePackageScheduleSlotId,
          symptomsDescription: payload.note,
          voucherCode: payload.voucherCode,
        },
    bearer(token),
  )
  return unwrapNestResponse<BookingResult>(response.data)
}

export async function createBatchBooking(payload: BatchBookingPayload, token: string): Promise<BatchBookingResult> {
  const response = await apiClient.post('/appointments/batch-checkout', payload, bearer(token))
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
  const response = await apiClient.get(`/appointments/${appointmentId}/payment-status`, bearer(token))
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

export async function cancelMyAppointment(
  appointmentId: string,
  reason: string | undefined,
  token: string,
  refundBank?: RefundBankInfo,
): Promise<{ success: boolean; isUrgent?: boolean; message: string }> {
  const response = await apiClient.post(`/appointments/${appointmentId}/cancel`, { reason, refundBank }, bearer(token))
  return unwrapNestResponse<{ success: boolean; isUrgent?: boolean; message: string }>(response.data)
}

export type RescheduleResult = {
  success: boolean
  message: string
  appointmentId: string
  bookingCode?: string | null
  newDate: string
  newTime: string
  newQueueNumber?: number | null
  rescheduleCount: number
}

export async function rescheduleMyAppointment(
  appointmentId: string,
  newScheduleSlotId: string,
  reason: string | undefined,
  token: string,
): Promise<RescheduleResult> {
  const response = await apiClient.post(
    `/appointments/${appointmentId}/reschedule`,
    { newScheduleSlotId, reason },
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

export type BookingInitResponse = {
  flow: string
  branches: Array<{
    id: string
    code: string
    slug: string | null
    name: string
    address: string | null
    phoneNumber: string | null
    imageUrl: string | null
    latitude: number | null
    longitude: number | null
  }>
  selectedBranch: any
  bookingMethods: Array<{
    id: string
    code: string
    name: string
    description: string | null
    route: string | null
  }>
  doctors?: any[]
  specialties?: any[]
  services?: any[]
  healthPackages?: any[]
}

export type CalculatedSlotDoctor = {
  slotId: string
  doctorId: string
  doctorName: string
  academicRank?: string | null
  avatarUrl?: string | null
  experienceYears?: number | null
  consultationFee: number
  roomId?: string | null
  roomName?: string | null
  remainingSlots: number
}

export type CalculatedSlot = {
  startTime: string
  endTime: string
  label: string
  period: 'MORNING' | 'AFTERNOON' | 'EVENING'
  totalCapacity: number
  occupiedCount: number
  remainingSlots: number
  isFull: boolean
  representativeSlotId: string
  doctors: CalculatedSlotDoctor[]
}

export type BookingSlotsResponse = {
  date: string | null
  availableDates: string[]
  totalAvailableSlots: number
  summary: {
    morning: number
    afternoon: number
    evening: number
  }
  slots: CalculatedSlot[]
}

/**
 * API 1: Khởi tạo dữ liệu theo luồng (Bootstrap API)
 * GET /api/v1/booking/init?flow=doctor | specialty | health-package | facility
 */
export async function getBookingInit(params: {
  flow?: string
  branchId?: string
  specialtyId?: string
} = {}): Promise<BookingInitResponse> {
  const query = new URLSearchParams()
  if (params.flow) query.set('flow', params.flow)
  if (params.branchId) query.set('branchId', params.branchId)
  if (params.specialtyId) query.set('specialtyId', params.specialtyId)
  const qs = query.toString() ? `?${query.toString()}` : ''
  const response = await apiClient.get(`/booking/init${qs}`)
  return unwrapNestResponse<BookingInitResponse>(response.data)
}

/**
 * API 2: Tính toán lịch & khung giờ khả dụng (Availability API)
 * GET /api/v1/booking/slots?branchId=...&specialtyId=...&doctorId=...&date=...
 */
export async function getBookingSlots(params: {
  branchId?: string
  date?: string
  specialtyId?: string
  doctorId?: string
  servicePackageId?: string
  days?: string
} = {}): Promise<BookingSlotsResponse> {
  const query = new URLSearchParams()
  if (params.branchId) query.set('branchId', params.branchId)
  if (params.date) query.set('date', params.date)
  if (params.specialtyId) query.set('specialtyId', params.specialtyId)
  if (params.doctorId) query.set('doctorId', params.doctorId)
  if (params.servicePackageId) query.set('servicePackageId', params.servicePackageId)
  if (params.days) query.set('days', params.days)
  const qs = query.toString() ? `?${query.toString()}` : ''
  const response = await apiClient.get(`/booking/slots${qs}`)
  return unwrapNestResponse<BookingSlotsResponse>(response.data)
}

/**
 * API: Lấy danh sách các hình thức đặt khám từ Database (đang bật tại chi nhánh/hệ thống)
 * GET /api/v1/schedules/booking-methods
 */
export async function getBookingMethods(branchId?: string): Promise<BookingMethodItem[]> {
  try {
    const qs = branchId ? `?branchId=${encodeURIComponent(branchId)}` : ''
    const response = await apiClient.get(`/schedules/booking-methods${qs}`)
    const data = unwrapNestResponse<BookingMethodItem[]>(response.data)
    if (Array.isArray(data) && data.length > 0) {
      return data
    }
  } catch (err) {
    console.warn('Could not fetch booking methods from backend', err)
  }
  return []
}



