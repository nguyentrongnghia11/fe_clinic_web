import { apiClient, unwrapNestResponse } from '@/lib/api-client'

export type Branch = { id: string; code: string; name: string; address?: string }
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
export type TimeSlot = { id: string; startTime: string; endTime: string; capacity: number; occupiedCount: number; remainingCapacity: number; isAvailable: boolean }
export type Availability = { doctorId: string; date: string; slots: TimeSlot[]; hasSchedule: boolean }
export type SpecialtyService = { id: string; code: string; name: string; description?: string | null; price: number; durationMin: number; branchId: string; specialtyId: number; bookingMethod?: { id: string; code: string; name: string } }
export type BookingPayload =
  | { bookingType?: 'SPECIALTY_SERVICE'; patientProfileId: string; scheduleSlotId: string; specialtyServiceId: string; note?: string }
  | { bookingType: 'HEALTH_PACKAGE'; patientProfileId: string; healthPackageId: string; healthPackageScheduleSlotId: string; note?: string }
export type BookingResult = { appointmentId: string; invoiceId: string; paymentId: string; status: 'PENDING_PAYMENT'; holdStartedAt: string; holdExpiresAt: string }
export type MomoPaymentMethod = 'WALLET' | 'ATM' | 'CREDIT_CARD'
export type MomoPaymentResult = { paymentId: string; appointmentId: string; paymentMethod: MomoPaymentMethod; payUrl: string; deeplink?: string; qrCodeUrl?: string; holdExpiresAt: string }
export type RoomSummary = { id: string; code: string; name: string }
export type PaymentStatusResult = { appointmentId: string; status: string; holdExpiresAt: string | null; paymentStatus: string | null; hasQr: boolean; bookingCode?: string | null; estimatedQueueNumber?: number; room?: RoomSummary | null }
export type CheckInPass = { appointmentId: string; bookingCode: string; qrPayload: string; expiresAt: string; status: string; queueNumber: number | null; estimatedQueueNumber: number | null; appointmentDate: string; startTime: string; endTime: string; room: RoomSummary; branch: { id: string; name: string; address?: string }; doctor: { id: string; fullName: string } | null; healthPackage?: { id: string; name: string } | null; patient: { id: string; fullName: string } }
export type MyAppointment = {
  id: string; bookingCode: string | null; status: string; holdExpiresAt: string | null; createdAt: string
  appointmentDate: string | null; startTime: string | null; endTime: string | null
  patient: { id: string; fullName: string }; doctor: { id: string; fullName: string } | null
  service: { id: string; name: string } | null; healthPackage: { id: string; name: string } | null
  branch: { id: string; name: string; address?: string } | null; room: RoomSummary | null
  totalAmount: number; invoiceStatus: string | null; paymentStatus: string | null
}
export type PatientProfile = {
  id: string
  fullName: string
  dateOfBirth: string
  gender?: 'MALE' | 'FEMALE' | 'OTHER'
  nationalId?: string
  healthInsuranceNumber?: string
  address?: string
  relationshipToAccount: string
  isMainProfile: boolean
}
export type CreatePatientProfilePayload = {
  fullName: string
  dateOfBirth: string
  gender?: 'MALE' | 'FEMALE' | 'OTHER'
  nationalId?: string
  healthInsuranceNumber?: string
  address?: string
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
    const branch = row.branchAssignments?.[0]?.branch
    if (!branch?.id) return []
    const specialty = row.specialties?.find((item) => item.isPrimary)?.specialty ?? row.specialties?.[0]?.specialty
    const names = String(row.fullName ?? '').trim().split(/\s+/)
    return [{
      id: row.id,
      branchId: branch.id,
      displayName: row.fullName,
      firstName: names.at(-1) ?? row.fullName,
      lastName: names[0] ?? '',
      email: '', bio: '', avatarUrl: '', experienceYears: null,
      specialtyID: String(specialty?.id ?? row.department?.id ?? ''),
      specialtyName: specialty?.name ?? row.department?.name ?? 'Đa khoa',
      consultationFee: Number(row.consultationFee ?? 0),
    }]
  })
}

export async function getSpecialtyServices(branchId: string, specialtyId: string): Promise<SpecialtyService[]> {
  const response = await apiClient.get('/public/specialty-services', { params: { branchId, specialtyId } })
  return unwrapNestResponse<SpecialtyService[]>(response.data).map((item) => ({ ...item, price: Number(item.price) }))
}

export async function getScheduleDates(doctorId: string, branchId: string, token: string): Promise<string[]> {
  const response = await apiClient.get(`/doctors/${doctorId}/available-dates`, { params: { branchId }, ...bearer(token) })
  return unwrapNestResponse<string[]>(response.data)
}

export async function getAvailability(doctorId: string, branchId: string, date: string, token: string): Promise<Availability> {
  const response = await apiClient.get(`/doctors/${doctorId}/timeslots`, { params: { branchId, date }, ...bearer(token) })
  const slots = unwrapNestResponse<TimeSlot[]>(response.data).filter((slot) => slot.isAvailable)
  return { doctorId, date, slots, hasSchedule: slots.length > 0 }
}

export async function getPatientProfiles(token: string): Promise<PatientProfile[]> {
  const profilesResponse = await apiClient.get('/patient-profiles', bearer(token))
  return unwrapNestResponse<PatientProfile[]>(profilesResponse.data)
}

export async function createPatientProfile(payload: CreatePatientProfilePayload, token: string): Promise<PatientProfile> {
  const response = await apiClient.post('/patient-profiles', payload, bearer(token))
  return unwrapNestResponse<PatientProfile>(response.data)
}

export async function createBooking(payload: BookingPayload, token: string): Promise<BookingResult> {
  const response = await apiClient.post('/appointments/checkout', payload.bookingType === 'HEALTH_PACKAGE'
    ? { bookingType: payload.bookingType, patientProfileId: payload.patientProfileId, healthPackageId: payload.healthPackageId, healthPackageScheduleSlotId: payload.healthPackageScheduleSlotId, symptomsDescription: payload.note }
    : { bookingType: 'SPECIALTY_SERVICE', patientProfileId: payload.patientProfileId, scheduleSlotId: payload.scheduleSlotId, specialtyServiceId: payload.specialtyServiceId, symptomsDescription: payload.note }, bearer(token))
  return unwrapNestResponse<BookingResult>(response.data)
}

export async function createMomoPayment(paymentId: string, paymentMethod: MomoPaymentMethod, token: string): Promise<MomoPaymentResult> {
  const response = await apiClient.post('/payments/momo/create', { paymentId, paymentMethod }, {
    ...bearer(token),
    timeout: 35_000,
  })
  return unwrapNestResponse<MomoPaymentResult>(response.data)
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
