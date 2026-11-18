import { apiBaseUrl } from '@/lib/api-client'
import type { AiAgentChatResponse } from '../models/aiAssistant.model'

export async function sendAiMessageStream(
  message: string,
  sessionId: string | undefined,
  paymentAppointmentId: string | undefined,
  onDelta: (delta: string) => void,
): Promise<AiAgentChatResponse> {
  const url = typeof window !== 'undefined' && window.location.protocol === 'https:' && apiBaseUrl.startsWith('http://')
    ? '/api/v1/ai/chat/stream'
    : `${apiBaseUrl}/ai/chat/stream`
  const response = await fetch(url, {
    method: 'POST',
    credentials: 'include',
    headers: { Accept: 'text/event-stream', 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, sessionId, paymentAppointmentId }),
  })
  if (!response.ok || !response.body) throw new Error('Chưa thể kết nối với trợ lý.')

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let result: AiAgentChatResponse | undefined
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    const events = buffer.split('\n\n')
    buffer = events.pop() || ''
    for (const event of events) {
      const line = event.split('\n').find(item => item.startsWith('data: '))
      if (!line) continue
      const payload = JSON.parse(line.slice(6)) as
        | { type: 'delta'; delta: string }
        | { type: 'response'; data: AiAgentChatResponse }
        | { type: 'error'; message: string }
      if (payload.type === 'delta') onDelta(payload.delta)
      else if (payload.type === 'response') result = payload.data
      else throw new Error(payload.message)
    }
  }
  if (!result) throw new Error('Trợ lý không trả về kết quả.')
  return result
}
