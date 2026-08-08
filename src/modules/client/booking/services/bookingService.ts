import { apiClient, unwrapNestResponse } from '@/lib/api-client'

export type Doctor = {
  id: string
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

export type Availability = {
  doctorId: string
  date: string
  slots: string[]
  shifts: Array<{ shiftID: string; name: string; startTime: string; endTime: string; slots: string[] }>
  hasSchedule: boolean
}

export type BookingPayload = {
  doctorId: string
  appointmentDate: string
  startTime: string
  note?: string
}

export type BookingResult = {
  message: string
  appointment: { id: string; ticket: string; appointmentDate: string; startTime: string; status: string }
}

const bearer = (token?: string) => token ? { headers: { Authorization: `Bearer ${token}` } } : undefined

export async function getDoctors(): Promise<Doctor[]> {
  const response = await apiClient.get('/doctors')
  return unwrapNestResponse<{ doctors: Doctor[] }>(response.data).doctors ?? []
}

export async function getScheduleDates(doctorId: string, token: string): Promise<string[]> {
  const response = await apiClient.get('/appointments/schedule-dates', {
    params: { doctorId },
    ...bearer(token),
  })
  return unwrapNestResponse<{ dates: string[] }>(response.data).dates ?? []
}

export async function getAvailability(doctorId: string, date: string, token: string): Promise<Availability> {
  const response = await apiClient.get('/appointments/availability', {
    params: { doctorId, date },
    ...bearer(token),
  })
  return unwrapNestResponse<Availability>(response.data)
}

export async function createBooking(payload: BookingPayload, token: string): Promise<BookingResult> {
  const response = await apiClient.post('/appointments', payload, bearer(token))
  return unwrapNestResponse<BookingResult>(response.data)
}
