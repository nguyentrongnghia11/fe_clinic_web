export const AI_CHAT_OPEN_EVENT = "open-ai-chat"
export const AI_CHAT_BOOKING_SUCCESS_EVENT = "ai-chat-booking-success"

const PENDING_BOOKING_KEY = "vitacare-ai-pending-booking"
const BOOKING_SUCCESS_KEY = "vitacare-ai-booking-success"
const PENDING_TTL_MS = 2 * 60 * 60 * 1000

export interface AiPendingBooking {
  serviceId?: string
  packageName?: string
  sessionId?: string
  appointmentId?: string
  startedAt: number
}

export interface AiBookingSuccessNotification {
  id: string
  appointmentId: string
  bookingCode?: string | null
  serviceName?: string
  branchName?: string
  doctorName?: string
  date?: string
  time?: string
  createdAt: number
}

function readPendingBooking(): AiPendingBooking | null {
  try {
    const raw = sessionStorage.getItem(PENDING_BOOKING_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as AiPendingBooking | null
    if (!parsed || typeof parsed.startedAt !== "number") return null
    if (Date.now() - parsed.startedAt > PENDING_TTL_MS) {
      sessionStorage.removeItem(PENDING_BOOKING_KEY)
      return null
    }
    return parsed
  } catch {
    return null
  }
}

export function markAiPendingBooking(data: { serviceId?: string; packageName?: string; sessionId?: string }) {
  try {
    sessionStorage.removeItem(BOOKING_SUCCESS_KEY)
    sessionStorage.setItem(PENDING_BOOKING_KEY, JSON.stringify({ ...data, startedAt: Date.now() }))
  } catch {}
}

export function clearAiPendingBooking() {
  try {
    sessionStorage.removeItem(PENDING_BOOKING_KEY)
  } catch {}
}

export function syncAiPendingBookingOnWizard(urlIds: string[]) {
  const pending = readPendingBooking()
  if (!pending) return
  if (pending.appointmentId) return
  if (!urlIds.length || (pending.serviceId && !urlIds.includes(pending.serviceId))) {
    clearAiPendingBooking()
  }
}

export function attachAppointmentToAiPendingBooking(appointmentId: string) {
  const pending = readPendingBooking()
  if (!pending || !appointmentId) return
  try {
    sessionStorage.setItem(PENDING_BOOKING_KEY, JSON.stringify({ ...pending, appointmentId }))
  } catch {}
}

export function consumeAiPendingBookingForResult(appointmentId: string): AiPendingBooking | null {
  const pending = readPendingBooking()
  if (!pending) return null
  if (pending.appointmentId && pending.appointmentId !== appointmentId) return null
  clearAiPendingBooking()
  return pending
}

export function publishAiBookingSuccess(payload: Omit<AiBookingSuccessNotification, "id" | "createdAt">) {
  const notification: AiBookingSuccessNotification = {
    ...payload,
    id: `booking-success-${payload.appointmentId}`,
    createdAt: Date.now(),
  }
  try {
    sessionStorage.setItem(BOOKING_SUCCESS_KEY, JSON.stringify(notification))
  } catch {}
  window.dispatchEvent(new Event(AI_CHAT_OPEN_EVENT))
  window.dispatchEvent(new Event(AI_CHAT_BOOKING_SUCCESS_EVENT))
}

export function consumeAiBookingSuccess(): AiBookingSuccessNotification | null {
  try {
    const raw = sessionStorage.getItem(BOOKING_SUCCESS_KEY)
    if (!raw) return null
    sessionStorage.removeItem(BOOKING_SUCCESS_KEY)
    const parsed = JSON.parse(raw) as AiBookingSuccessNotification | null
    if (!parsed || typeof parsed.id !== "string") return null
    return parsed
  } catch {
    return null
  }
}

export function formatAiBookingSuccessMessage(notification: AiBookingSuccessNotification): string {
  const lines = ["🎉 **Đặt lịch thành công!**"]
  if (notification.serviceName) lines.push(`- **Dịch vụ:** ${notification.serviceName}`)
  if (notification.bookingCode) lines.push(`- **Mã lịch hẹn:** \`${notification.bookingCode}\``)
  if (notification.date || notification.time) {
    const when = [notification.time, notification.date].filter(Boolean).join(", ")
    lines.push(`- **Thời gian:** ${when}`)
  }
  if (notification.branchName) lines.push(`- **Cơ sở:** ${notification.branchName}`)
  if (notification.doctorName) lines.push(`- **Bác sĩ:** ${notification.doctorName}`)
  lines.push("", "Bạn có thể xem mã QR check-in ngay trên trang kết quả hoặc trong mục **Lịch hẹn của tôi**.")
  return lines.join("\n")
}

