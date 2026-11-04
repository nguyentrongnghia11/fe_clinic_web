import { apiClient, unwrapNestResponse } from '@/lib/api-client'
import type { AiAgentChatResponse } from '../models/aiAssistant.model'
import type { AiBookingQuote, AiBookingReceipt, AiBookingState, AiPaymentCard } from '../models/aiBooking.model'

async function bookingRequest<T>(action: string, body: object): Promise<T> {
  const response = await apiClient.post(`/ai/booking/${action}`, body, { timeout: 45000 })
  return unwrapNestResponse<T>(response.data)
}

export const prepareAiBooking = (sessionId: string, proposalId: string, patientProfileId: string, voucherCode?: string) =>
  bookingRequest<AiBookingQuote>('prepare', { sessionId, proposalId, patientProfileId, voucherCode: voucherCode || undefined })

export const confirmAiBooking = (sessionId: string, quoteId: string, bookingMethodCode: string) =>
  bookingRequest<AiBookingReceipt>('confirm', { sessionId, quoteId, bookingMethodCode })

export const getAiBookingState = (sessionId: string) => bookingRequest<AiBookingState | null>('state', { sessionId })

export const createAiPayment = (sessionId: string) => bookingRequest<AiPaymentCard>('payment', { sessionId })

export const cancelAiBooking = (sessionId: string) => bookingRequest<AiBookingState>('cancel', { sessionId })

export async function sendAiMessage(message: string, sessionId?: string, paymentAppointmentId?: string): Promise<AiAgentChatResponse> {
  const response = await apiClient.post('/ai/chat', { message, sessionId, paymentAppointmentId }, { timeout: 60000 })
  return unwrapNestResponse<AiAgentChatResponse>(response.data)
}

