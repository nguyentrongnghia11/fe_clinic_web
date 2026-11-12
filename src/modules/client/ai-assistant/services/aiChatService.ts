import { apiClient, unwrapNestResponse } from '@/lib/api-client'
import type { AiAgentChatResponse } from '../models/aiAssistant.model'

export async function sendAiMessage(message: string, sessionId?: string, paymentAppointmentId?: string): Promise<AiAgentChatResponse> {
  const response = await apiClient.post('/ai/chat', { message, sessionId, paymentAppointmentId }, { timeout: 60000 })
  return unwrapNestResponse<AiAgentChatResponse>(response.data)
}
