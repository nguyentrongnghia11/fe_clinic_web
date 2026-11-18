"use client"

import { useEffect, useRef, useState } from 'react'
import { ArrowUp, Loader2, Mic, MicOff } from 'lucide-react'

type SpeechInput = {
  lang: string
  interimResults: boolean
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onerror: ((event: { error: string }) => void) | null
  onend: (() => void) | null
  start(): void
  stop(): void
  abort(): void
}
const buttonClass = 'grid h-9 w-9 shrink-0 place-items-center rounded-xl transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-40'
export const CHAT_COMPOSER_FORM_ID = 'vitacare-chat-composer'

function resizeTextarea(field: HTMLTextAreaElement) {
  field.style.overflowY = 'hidden'
  field.style.height = '0px'
  const height = field.scrollHeight
  field.style.height = Math.min(height, 112) + 'px'
  field.style.overflowY = height > 112 ? 'auto' : 'hidden'
}

function writeDraft(field: HTMLTextAreaElement | null, text: string) {
  if (!field) return
  field.value = text
  resizeTextarea(field)
}

export default function AiChatComposer({ disabled, onSend, onError }: {
  disabled: boolean; onSend: (text: string) => Promise<boolean>; onError: (message: string) => void
}) {
  const [speechState, setSpeechState] = useState<'unsupported' | 'idle' | 'listening'>('unsupported')
  const textarea = useRef<HTMLTextAreaElement>(null)
  const speech = useRef<SpeechInput | null>(null)
  const sending = useRef(false)
  const listening = speechState === 'listening'

  useEffect(() => {
    const browser = window as typeof window & { SpeechRecognition?: new () => SpeechInput; webkitSpeechRecognition?: new () => SpeechInput }
    const Recognition = browser.SpeechRecognition || browser.webkitSpeechRecognition
    if (!Recognition) return
    const recognition = new Recognition()
    recognition.lang = 'vi-VN'
    recognition.interimResults = true
    recognition.onresult = event => writeDraft(textarea.current, Array.from(event.results, result => result[0].transcript).join('').slice(0, 1000))
    recognition.onerror = event => {
      setSpeechState('idle')
      if (event.error !== 'aborted') onError('Không nhận được giọng nói. Bạn có thể kiểm tra quyền micro hoặc nhập tin nhắn.')
    }
    recognition.onend = () => setSpeechState('idle')
    speech.current = recognition
    setSpeechState('idle')
    return () => {
      recognition.onresult = null
      recognition.onerror = null
      recognition.onend = null
      recognition.abort()
      speech.current = null
    }
  }, [onError])

  useEffect(() => {
    if (disabled && speech.current) {
      speech.current.abort()
      setSpeechState('idle')
    }
  }, [disabled])

  function toggleSpeech() {
    if (listening) {
      speech.current?.stop()
      setSpeechState('idle')
      return
    }
    try {
      onError('')
      speech.current?.start()
      setSpeechState('listening')
    } catch { onError('Chưa thể bật micro. Vui lòng thử lại hoặc nhập tin nhắn.') }
  }

  async function submit() {
    const text = textarea.current?.value.trim()
    if (!text || disabled || sending.current) return
    sending.current = true
    speech.current?.abort()
    if (speech.current) setSpeechState('idle')
    writeDraft(textarea.current, '')
    try {
      if (!await onSend(text)) writeDraft(textarea.current, text)
    } finally {
      sending.current = false
      requestAnimationFrame(() => textarea.current?.focus({ preventScroll: true }))
    }
  }

  return <form id={CHAT_COMPOSER_FORM_ID} onReset={() => {
    writeDraft(textarea.current, '')
    speech.current?.abort()
    if (speech.current) setSpeechState('idle')
  }} onSubmit={event => { event.preventDefault(); void submit() }} className="flex items-end gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-2">
    <textarea ref={textarea} onInput={event => resizeTextarea(event.currentTarget)} onFocus={event => resizeTextarea(event.currentTarget)} maxLength={1000} rows={1} disabled={disabled} aria-label="Tin nhắn cho trợ lý đặt lịch VitaCare" placeholder={listening ? 'Đang nghe… Nhấn micro để dừng' : 'Tìm dịch vụ, bác sĩ, lịch trống hoặc tra cứu lịch hẹn…'} onKeyDown={event => {
      if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); void submit() }
    }} className="peer min-h-9 min-w-0 flex-1 resize-none overflow-y-hidden [scrollbar-gutter:stable] border-0 bg-transparent px-2 py-2 text-base leading-6 text-slate-800 outline-none placeholder:text-slate-400 focus:ring-0 disabled:opacity-60" />
    {speechState !== 'unsupported' && <button type="button" disabled={disabled} onClick={toggleSpeech} aria-label={listening ? 'Dừng nhập bằng giọng nói' : 'Nhập bằng giọng nói'} aria-pressed={listening} className={buttonClass + (listening ? ' bg-rose-50 text-rose-600' : ' text-slate-400 hover:bg-slate-100 hover:text-[var(--color-brand-dark)]')}>{listening ? <MicOff className="h-[18px] w-[18px]" /> : <Mic className="h-[18px] w-[18px]" />}</button>}
    <button type="submit" disabled={disabled} aria-label="Gửi tin nhắn" className={buttonClass + ' bg-brand text-white hover:bg-[var(--color-brand-dark)] peer-placeholder-shown:opacity-40'}>{disabled ? <Loader2 className="h-[18px] w-[18px] animate-spin" /> : <ArrowUp className="h-5 w-5" />}</button>
  </form>
}
