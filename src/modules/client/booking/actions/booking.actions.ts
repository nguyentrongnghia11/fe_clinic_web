'use server'

import axios from 'axios'
import { cookies } from 'next/headers'
import * as bookingService from '../services/bookingService'

export type BookingActionResult<T> = { success: true; data: T } | { success: false; error: string }

function messageOf(error: unknown) {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message
    if (Array.isArray(message)) return message.join('; ')
    if (typeof message === 'string') return message
  }
  return error instanceof Error ? error.message : 'Không thể kết nối máy chủ.'
}

async function token() {
  return (await cookies()).get('token')?.value ?? ''
}

export async function getDoctorsAction(): Promise<BookingActionResult<bookingService.Doctor[]>> {
  try { return { success: true, data: await bookingService.getDoctors() } }
  catch (error) { return { success: false, error: messageOf(error) } }
}

export async function getScheduleDatesAction(doctorId: string, branchId: string): Promise<BookingActionResult<string[]>> {
  try {
    const accessToken = await token()
    if (!accessToken) return { success: false, error: 'Vui lòng đăng nhập để xem lịch bác sĩ.' }
    return { success: true, data: await bookingService.getScheduleDates(doctorId, branchId, accessToken) }
  } catch (error) { return { success: false, error: messageOf(error) } }
}

export async function getAvailabilityAction(doctorId: string, branchId: string, date: string): Promise<BookingActionResult<bookingService.Availability>> {
  try {
    const accessToken = await token()
    if (!accessToken) return { success: false, error: 'Vui lòng đăng nhập để xem giờ trống.' }
    return { success: true, data: await bookingService.getAvailability(doctorId, branchId, date, accessToken) }
  } catch (error) { return { success: false, error: messageOf(error) } }
}

export async function getPatientProfilesAction(): Promise<BookingActionResult<bookingService.PatientProfile[]>> {
  try {
    const accessToken = await token()
    if (!accessToken) return { success: false, error: 'Phiên đăng nhập đã hết hạn.' }
    return { success: true, data: await bookingService.getPatientProfiles(accessToken) }
  } catch (error) { return { success: false, error: messageOf(error) } }
}

export async function createPatientProfileAction(payload: bookingService.CreatePatientProfilePayload): Promise<BookingActionResult<bookingService.PatientProfile>> {
  try {
    const accessToken = await token()
    if (!accessToken) return { success: false, error: 'Phiên đăng nhập đã hết hạn.' }
    return { success: true, data: await bookingService.createPatientProfile(payload, accessToken) }
  } catch (error) { return { success: false, error: messageOf(error) } }
}

export async function createBookingAction(payload: bookingService.BookingPayload): Promise<BookingActionResult<bookingService.BookingResult>> {
  try {
    const accessToken = await token()
    if (!accessToken) return { success: false, error: 'Phiên đăng nhập đã hết hạn.' }
    return { success: true, data: await bookingService.createBooking(payload, accessToken) }
  } catch (error) { return { success: false, error: messageOf(error) } }
}
