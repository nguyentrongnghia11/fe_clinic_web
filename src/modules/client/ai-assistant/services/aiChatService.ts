import { apiClient, unwrapNestResponse } from '@/lib/api-client'

export interface StructuredAiTriageResponse {
  summary: string
  possibleCauses: string[]
  careAdvice: string[]
  isEmergency: boolean
  emergencyReason?: string
  recommendedSpecialtyCodes: string[]
  confidenceScore: number
  disclaimer: string
}

export interface DoctorCardRecommendation {
  id: string
  fullName: string
  title?: string
  avatarUrl?: string
  specialtyName: string
  branchName: string
  consultationFee: number
}

export interface PackageCardRecommendation {
  id: string
  code: string
  name: string
  description?: string
  price: number
  branchName?: string
}

export interface SpecialtyRecommendation {
  id: string
  code: string
  name: string
  description?: string
  iconUrl?: string
}

export interface AiChatResponsePayload {
  sessionId: string
  sanitizedQuery: string
  triage: StructuredAiTriageResponse
  recommendations: {
    specialties: SpecialtyRecommendation[]
    doctors: DoctorCardRecommendation[]
    packages: PackageCardRecommendation[]
  }
}

export interface AiAgentBookingProposal {
  slotId: string
  servicePackageId?: string
  doctorId: string
  doctorName: string
  specialtyName: string
  packageName?: string
  description?: string
  branchId: string
  branchName: string
  date: string
  startTime: string
  endTime: string
  fee: number
  patientProfileId?: string
  patientProfileName?: string
}

export interface AiAgentChatResponse {
  sessionId: string
  message: string
  step: 'GREETING' | 'COLLECTING_INFO' | 'PROPOSED' | 'CONFIRMED' | 'SUCCESS' | 'ERROR'
  proposal?: AiAgentBookingProposal | null
  proposedPackages?: PackageCardRecommendation[]
  missingSlots?: string[]
  quickSuggestions?: string[]
  bookingResult?: {
    appointmentId: string
    bookingCode: string
    totalAmount: number
    holdExpiresAt: string
    paymentId?: string
  } | null
  availableProfiles?: Array<{ id: string; fullName: string; isMain: boolean; relationship: string }>
}

export async function sendAiAgentMessage(payload: {
  message: string
  sessionId?: string
  confirmBooking?: boolean
  selectedSlotId?: string
  servicePackageId?: string
  selectedProfileId?: string
}): Promise<AiAgentChatResponse> {
  const res = await apiClient.post('/ai/agent/chat', payload)
  return unwrapNestResponse<AiAgentChatResponse>(res.data)
}

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  'http://localhost:8011/api/v1'
).trim().replace(/\/+$/, '')

/**
 * 1. Gửi tin nhắn đồng bộ chuẩn REST
 */
export async function sendAiChatMessage(
  message: string,
  sessionId?: string,
): Promise<{ success: boolean; data?: AiChatResponsePayload; error?: string }> {
  try {
    const res = await apiClient.post('/ai/chat', { message, sessionId })
    const data = unwrapNestResponse<AiChatResponsePayload>(res.data)
    return { success: true, data }
  } catch (err: any) {
    const errorMsg =
      err?.response?.data?.message ||
      err?.message ||
      'Không thể kết nối đến Trợ lý Y tế AI. Vui lòng thử lại sau.'
    return { success: false, error: Array.isArray(errorMsg) ? errorMsg[0] : errorMsg }
  }
}

/**
 * 2. Gửi tin nhắn và nhận Stream từng chữ theo thời gian thực (Server-Sent Events)
 */
export async function streamAiChatMessage(
  message: string,
  sessionId: string | undefined,
  callbacks: {
    onToken: (token: string) => void
    onRecommendations?: (data: { recommendations: any; triage: StructuredAiTriageResponse }) => void
    onDone: (sessionId: string) => void
    onError: (error: string) => void
  },
): Promise<void> {
  try {
    const response = await fetch(`${API_BASE_URL}/ai/stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
      },
      body: JSON.stringify({ message, sessionId }),
    })

    if (!response.ok || !response.body) {
      throw new Error(`Lỗi kết nối máy chủ (${response.status})`)
    }

    const reader = response.body.getReader()
    const decoder = new TextDecoder('utf-8')
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n\n')
      buffer = lines.pop() || ''

      for (const line of lines) {
        if (!line.trim()) continue
        const eventMatch = line.match(/^event:\s*(.+)$/m)
        const dataMatch = line.match(/^data:\s*(.+)$/m)

        if (eventMatch && dataMatch) {
          const eventType = eventMatch[1].trim()
          try {
            const data = JSON.parse(dataMatch[1].trim())
            if (eventType === 'token' && data.token) {
              callbacks.onToken(data.token)
            } else if (eventType === 'recommendations' && callbacks.onRecommendations) {
              callbacks.onRecommendations(data)
            } else if (eventType === 'done') {
              callbacks.onDone(data.sessionId || sessionId || '')
            } else if (eventType === 'error') {
              callbacks.onError(data.message || 'Lỗi xử lý')
            }
          } catch {
            // Ignore parse errors for partial chunks
          }
        }
      }
    }
  } catch (err: any) {
    // Tự động chuyển đổi sang REST fallback nếu stream gặp sự cố mạng
    try {
      const restRes = await sendAiChatMessage(message, sessionId)
      if (restRes.success && restRes.data) {
        const fullText = restRes.data.triage.summary
        // Typewriter simulation
        const words = fullText.split(' ')
        for (const w of words) {
          callbacks.onToken(w + ' ')
          await new Promise((r) => setTimeout(r, 20))
        }
        if (callbacks.onRecommendations) {
          callbacks.onRecommendations({
            recommendations: restRes.data.recommendations,
            triage: restRes.data.triage,
          })
        }
        callbacks.onDone(restRes.data.sessionId)
        return
      }
    } catch {
      // Ignore
    }

    callbacks.onError(err?.message || 'Không thể kết nối đến Trợ lý Y tế AI.')
  }
}

