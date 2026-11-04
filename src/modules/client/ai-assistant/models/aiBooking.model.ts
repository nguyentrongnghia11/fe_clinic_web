import type { AiAgentBookingProposal } from './aiAssistant.model'

export const bookingMethodLabels: Record<string, string> = {
  CONSULTATION: 'Khám theo bác sĩ', ONLINE_CONSULTATION: 'Khám trực tuyến',
  SPECIALTY_EXAM: 'Khám chuyên khoa', AFTER_HOURS: 'Khám ngoài giờ',
}

export interface AiBookingQuote {
  quoteId: string
  proposal: AiAgentBookingProposal
  patientProfileId: string
  patientName: string
  subtotal: number
  serviceFee: number
  discountAmount: number
  totalAmount: number
  expiresAt: string
}

export interface AiBookingReceipt {
  appointmentId: string
  paymentId: string
  holdExpiresAt: string
  totalAmount: number
  patientName: string
  proposal: AiAgentBookingProposal
}

export interface AiBookingState {
  booking: AiBookingReceipt
  status: { status: string; paymentStatus: string | null; bookingCode?: string; holdExpiresAt?: string }
}

export interface AiPaymentCard {
  qrImageDataUrl: string
  checkoutUrl: string
  amount: number
  description: string
  accountNumber: string
  accountName: string
  holdExpiresAt: string
  demo: boolean
}
