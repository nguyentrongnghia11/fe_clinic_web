"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import ReactMarkdown from "react-markdown"
import { ArrowUp, CalendarDays, Clock3, Loader2, MapPin, Mic, MicOff, RotateCcw, X } from "lucide-react"
import { useAuth } from "@/context/AuthContext"
import { bookingSelectionHref } from "../../booking/utils/bookingHelpers"
import { sendAiMessage } from "../services/aiChatService"
import type { AiAgentChatResponse } from "../models/aiAssistant.model"
import AiBookingCheckout from './AiBookingCheckout'
import AiMyAppointments from './AiMyAppointments'
import AiPaymentStatusCard from './AiPaymentStatusCard'
import { bookingMethodLabels } from '../models/aiBooking.model'

type Message = { id: string; sender: "user" | "agent"; text: string; response?: AiAgentChatResponse }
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

const suggestions = ["Tìm bác sĩ phù hợp", "Xem lịch khám trống", "Tư vấn khám trực tuyến"]
const money = (value: number) => value.toLocaleString("vi-VN", { style: "currency", currency: "VND" })
const dateLabel = (value: string) => new Date(value).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Ho_Chi_Minh" })
const iconClass = "grid h-9 w-9 shrink-0 place-items-center rounded-xl transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-40"

export default function AiBookingAgentWidget({ onClose }: { onClose: () => void }) {
  const { user, isInitializing } = useAuth()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [pending, setPending] = useState<"chat" | null>(null)
  const [error, setError] = useState("")
  const [listening, setListening] = useState(false)
  const [speechSupported, setSpeechSupported] = useState(false)
  const [bookingCreated, setBookingCreated] = useState(false)
  const [checkoutBusy, setCheckoutBusy] = useState(false)
  const [managementOpen, setManagementOpen] = useState(false)
  const [hydrated, setHydrated] = useState(false)
  const previousOwner = useRef<string | null | undefined>(undefined)
  const skipSave = useRef(false)
  const session = useRef<string | undefined>(undefined)
  const generation = useRef(0)
  const busy = useRef(false)
  const speech = useRef<SpeechInput | null>(null)
  const scroll = useRef<HTMLDivElement>(null)
  const textarea = useRef<HTMLTextAreaElement>(null)

  function reset() {
    generation.current++
    session.current = undefined
    busy.current = false
    speech.current?.abort()
    setListening(false)
    setMessages([])
    setInput("")
    setPending(null)
    setError("")
    setBookingCreated(false)
    setManagementOpen(false)
    try { sessionStorage.removeItem('vitacare-ai-chat') } catch {}
  }

  useEffect(() => {
    if (isInitializing) return
    const owner = user?.id || null
    skipSave.current = true
    if (previousOwner.current === undefined) {
      try {
        const saved = JSON.parse(sessionStorage.getItem('vitacare-ai-chat') || 'null')
        if (saved && (saved.owner === owner || saved.owner === null) && Array.isArray(saved.messages)) {
          session.current = saved.sessionId
          setMessages(saved.messages)
          setBookingCreated(!!saved.bookingCreated)
        }
      } catch {}
    } else if (previousOwner.current !== null && previousOwner.current !== owner) {
      reset()
    }
    previousOwner.current = owner
    setHydrated(true)
  }, [user?.id, isInitializing])

  useEffect(() => {
    if (skipSave.current) { skipSave.current = false; return }
    if (!hydrated || isInitializing) return
    try { sessionStorage.setItem('vitacare-ai-chat', JSON.stringify({ owner: user?.id || null, sessionId: session.current, messages, bookingCreated })) } catch {}
  }, [messages, bookingCreated, hydrated, user?.id, isInitializing])

  useEffect(() => () => { generation.current++ }, [])

  useEffect(() => {
    scroll.current?.scrollTo({ top: scroll.current.scrollHeight, behavior: "smooth" })
  }, [messages, pending])

  useEffect(() => {
    if (!textarea.current) return
    textarea.current.style.height = "auto"
    textarea.current.style.height = Math.min(textarea.current.scrollHeight, 112) + "px"
  }, [input, managementOpen])

  useEffect(() => {
    const browser = window as typeof window & {
      SpeechRecognition?: new () => SpeechInput
      webkitSpeechRecognition?: new () => SpeechInput
    }
    const Recognition = browser.SpeechRecognition || browser.webkitSpeechRecognition
    if (!Recognition) return
    const recognition = new Recognition()
    recognition.lang = "vi-VN"
    recognition.interimResults = true
    recognition.onresult = event => {
      setInput(Array.from(event.results, result => result[0].transcript).join("").slice(0, 1000))
    }
    recognition.onerror = event => {
      setListening(false)
      if (event.error === "aborted") return
      setError("Không nhận được giọng nói. Bạn có thể kiểm tra quyền micro hoặc nhập tin nhắn.")
    }
    recognition.onend = () => setListening(false)
    speech.current = recognition
    setSpeechSupported(true)
    return () => {
      recognition.onresult = null
      recognition.onerror = null
      recognition.onend = null
      recognition.abort()
    }
  }, [])

  function toggleSpeech() {
    if (listening) {
      speech.current?.stop()
      setListening(false)
      return
    }
    try {
      setError("")
      speech.current?.start()
      setListening(true)
    } catch {
      setError("Chưa thể bật micro. Vui lòng thử lại hoặc nhập tin nhắn.")
    }
  }

  function appendResponse(response: AiAgentChatResponse) {
    if (response.showAppointments) setManagementOpen(true)
    session.current = response.sessionId
    setMessages(previous => [...previous, { id: crypto.randomUUID(), sender: "agent", text: response.message, response }])
  }

  async function send(text = input, paymentAppointmentId?: string) {
    text = text.trim()
    if (!text || busy.current || (bookingCreated && !paymentAppointmentId) || checkoutBusy) return
    if (paymentAppointmentId) {
      setManagementOpen(false)
      if (bookingCreated) { session.current = undefined; setBookingCreated(false) }
    }
    busy.current = true
    const current = generation.current
    speech.current?.abort()
    setListening(false)
    setInput("")
    setError("")
    setPending("chat")
    setMessages(previous => [...previous, { id: crypto.randomUUID(), sender: "user", text }])
    try {
      const response = await sendAiMessage(text, session.current, paymentAppointmentId)
      if (current === generation.current) appendResponse(response)
    } catch (cause) {
      if (current === generation.current) {
        setError(cause instanceof Error ? cause.message : "Chưa gửi được tin nhắn. Vui lòng thử lại.")
        setInput(text)
      }
    } finally {
      if (current === generation.current) {
        busy.current = false
        setPending(null)
        textarea.current?.focus()
      }
    }
  }

  const latestAgent = messages.findLast(message => message.sender === "agent")?.id

  return (
    <div className="flex h-full min-h-0 flex-col bg-white text-slate-800">
      <header className="flex shrink-0 items-center gap-3 border-b border-slate-100 px-5 py-4">
        <img src="/imgs/logo/logo_favicon.png" alt="" className="h-11 w-11 shrink-0 object-contain" />
        <div className="min-w-0 flex-1">
          <h2 id="vitacare-chat-title" className="text-base font-semibold tracking-tight text-slate-900">Trợ lý VitaCare</h2>
          <p className="mt-0.5 text-xs text-slate-500">Hỗ trợ bạn tìm và đặt lịch khám</p>
        </div>
        <button type="button" onClick={reset} disabled={!!pending || checkoutBusy || !messages.length} title="Cuộc trò chuyện mới" aria-label="Cuộc trò chuyện mới" className={iconClass + " text-slate-500 hover:bg-slate-100"}>
          <RotateCcw className="h-4 w-4" />
        </button>
        <button type="button" onClick={onClose} aria-label="Đóng trò chuyện" className={iconClass + " text-slate-500 hover:bg-slate-100"}>
          <X className="h-5 w-5" />
        </button>
      </header>
      <nav aria-label="Chức năng trợ lý" className="flex shrink-0 gap-2 border-b border-slate-100 px-4 py-2 text-xs">
        <button type="button" disabled={!!pending || checkoutBusy} aria-pressed={!managementOpen} onClick={() => setManagementOpen(false)} className={'rounded-xl px-3 py-2 font-semibold disabled:opacity-40 ' + (!managementOpen ? 'bg-brand/5 text-[var(--color-brand-dark)]' : 'text-slate-500')}>Trò chuyện</button>
        <button type="button" disabled={!!pending || checkoutBusy} aria-pressed={managementOpen} onClick={() => setManagementOpen(true)} className={'rounded-xl px-3 py-2 font-semibold disabled:opacity-40 ' + (managementOpen ? 'bg-brand/5 text-[var(--color-brand-dark)]' : 'text-slate-500')}>Lịch hẹn của tôi</button>
      </nav>

      <div ref={scroll} className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-slate-50/60 px-5 py-6">
        {managementOpen ? <AiMyAppointments key={user?.id || 'guest'} /> : !messages.length ? (
          <div className="flex min-h-full flex-col justify-center pb-8">
            <span className="mb-5 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-brand-dark)]">Chào bạn, mình là VitaCare</span>
            <h3 className="max-w-xs text-[28px] font-semibold leading-tight tracking-tight text-slate-900">Bạn muốn khám gì<br />hôm nay?</h3>
            <p className="mt-4 max-w-sm text-sm leading-6 text-slate-500">Cho mình biết nhu cầu khám, thời gian hoặc bác sĩ bạn muốn gặp. Mình sẽ giúp bạn tìm lịch phù hợp.</p>
            <div className="mt-7 flex flex-wrap gap-2">
              {suggestions.map(text => (
                <button key={text} type="button" onClick={() => void send(text)} className="rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 transition hover:border-brand/20 hover:bg-brand/5 hover:text-[var(--color-brand-dark)]">{text}</button>
              ))}
            </div>
          </div>
        ) : (
          <div role="log" aria-label="Nội dung trò chuyện" aria-live="polite" aria-relevant="additions" className="space-y-6">
            {messages.map(message => {
              const response = message.response
              const proposal = response?.proposal
              const active = message.id === latestAgent && !pending && !bookingCreated && !checkoutBusy
              const bookedProposal = bookingCreated && message.id === latestAgent
              return (
                <div key={message.id} className={message.sender === "user" ? "ml-auto max-w-[88%]" : "max-w-full"}>
                  {message.sender === "agent" && <p className="mb-2 text-[11px] font-semibold text-[var(--color-brand-dark)]">VitaCare</p>}
                  <div className={message.sender === "user" ? "whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-brand px-4 py-3 text-sm leading-6 text-white" : "break-words text-sm leading-6 text-slate-700 [&_p+p]:mt-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_strong]:font-semibold [&_strong]:text-slate-900"}>
                    {message.sender === "user" ? message.text : <ReactMarkdown skipHtml components={{ a: ({ children, href }) => <a href={href} target="_blank" rel="noopener noreferrer" className="text-[var(--color-brand-dark)] underline">{children}</a> }}>{message.text}</ReactMarkdown>}
                  </div>

                  {response?.paymentStatus && <AiPaymentStatusCard payment={response.paymentStatus} disabled={!!pending || checkoutBusy} onRefresh={() => void send(`Kiểm tra lại thanh toán lịch hẹn ${response.paymentStatus!.bookingCode || response.paymentStatus!.appointmentId}`, response.paymentStatus!.appointmentId)} />}

                  {!!response?.doctors?.length && (
                    <div className="mt-3 divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
                      {response.doctors.map(doctor => (
                        <div key={doctor.id + doctor.branchId} className="p-4">
                          <p className="text-sm font-semibold text-slate-900">{doctor.fullName}</p>
                          <p className="mt-1 text-xs leading-5 text-slate-500">{doctor.specialtyName} · {doctor.branchName}</p>
                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                            <span className="text-sm font-medium text-[var(--color-brand-dark)]">{money(doctor.consultationFee)}</span>
                            <button type="button" disabled={!active} onClick={() => void send("Tìm lịch với bác sĩ " + doctor.fullName + " tại " + doctor.branchName)} className="rounded-lg bg-brand/5 px-3 py-2 text-xs font-semibold text-[var(--color-brand-dark)] hover:bg-brand/5 disabled:opacity-40">Tìm lịch trống</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {!!response?.proposedPackages?.length && (
                    <div className="mt-3 divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
                      {response.proposedPackages.map(pkg => (
                        <div key={pkg.id} className="p-4">
                          <p className="text-sm font-semibold text-slate-900">{pkg.name}</p>
                          {pkg.description && <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">{pkg.description}</p>}
                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                            <span className="text-sm font-medium text-[var(--color-brand-dark)]">{money(pkg.price)}</span>
                            <div className="flex items-center gap-3">
                              <Link href={"/dich-vu/" + encodeURIComponent(pkg.id)} onClick={onClose} className="text-xs text-slate-500 underline underline-offset-2">Chi tiết</Link>
                              {pkg.bookingMethodCode !== "HEALTH_PACKAGE" && <button type="button" disabled={!active} onClick={() => void send("Tìm lịch khám gói " + pkg.name)} className="rounded-lg bg-brand/5 px-3 py-2 text-xs font-semibold text-[var(--color-brand-dark)] hover:bg-brand/5 disabled:opacity-40">Tìm lịch</button>}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {proposal && (
                    <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white">
                      <div className="border-b border-slate-100 px-4 py-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--color-brand-dark)]">{bookedProposal ? 'Lịch khám của bạn' : 'Lịch khám đề xuất'}</p>
                        <h4 className="mt-1 text-sm font-semibold text-slate-900">{proposal.packageName || proposal.specialtyName}</h4>
                      </div>
                      <div className="space-y-3 p-4 text-sm">
                        {!bookedProposal && <>
                        <p className="font-medium text-slate-900">{proposal.doctorName}</p>
                        <p className="font-medium text-[var(--color-brand-dark)]">{bookingMethodLabels[proposal.bookingMethodCode]}</p>
                        <p className="flex items-center gap-2 text-slate-600"><CalendarDays className="h-4 w-4 shrink-0 text-brand" />{dateLabel(proposal.date)}</p>
                        <p className="flex items-center gap-2 text-slate-600"><Clock3 className="h-4 w-4 shrink-0 text-brand" />{proposal.startTime} – {proposal.endTime}</p>
                        <p className="flex items-start gap-2 text-slate-600"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand" />{proposal.branchName}</p>
                        </>}
                        {message.id === latestAgent ? (
                          <>
                            {!pending && <AiBookingCheckout key={response!.sessionId + proposal.id + (user?.id || "guest")} sessionId={response!.sessionId} proposal={proposal} onBooked={() => setBookingCreated(true)} onBusyChange={setCheckoutBusy} />}
                            {!bookingCreated && active && <Link href={bookingSelectionHref(proposal)} onClick={onClose} className="block text-center text-xs text-slate-500 underline">Mở form đặt lịch để chỉnh sửa lựa chọn</Link>}
                          </>
                        ) : <p className="text-xs text-slate-400">Đề xuất trước đó · xem phản hồi mới nhất bên dưới.</p>}
                      </div>
                    </div>
                  )}

                  {active && !!response?.quickSuggestions?.length && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {response.quickSuggestions.map(text => <button key={text} type="button" onClick={() => void send(text)} className="rounded-full border border-brand/20 bg-white px-3 py-2 text-left text-xs text-[var(--color-brand-dark)] transition hover:bg-brand/5">{text}</button>)}
                    </div>
                  )}
                </div>
              )
            })}
            {pending === "chat" && <div role="status" className="flex items-center gap-2 text-xs text-slate-500"><Loader2 className="h-4 w-4 animate-spin text-brand" />VitaCare đang tìm thông tin…</div>}
          </div>
        )}
      </div>

      {!managementOpen && <footer className="shrink-0 border-t border-slate-100 bg-white px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
        {bookingCreated && <p className="mb-2 text-xs text-[var(--color-brand-dark)]">Phiên đã tạo lịch. Theo dõi thanh toán bên trên hoặc mở cuộc trò chuyện mới để đặt lịch khác.</p>}
        {error && <div role="alert" className="mb-3 rounded-xl bg-rose-50 px-3 py-2 text-xs leading-5 text-rose-700">{error} <Link href="/dat-lich" onClick={onClose} className="font-semibold underline">Đặt lịch trực tiếp</Link></div>}
        <form onSubmit={event => { event.preventDefault(); void send() }} className="flex items-end gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-2 ">
          <textarea ref={textarea} value={input} onChange={event => setInput(event.target.value)} maxLength={1000} rows={1} disabled={!!pending || bookingCreated || checkoutBusy} aria-label="Tin nhắn cho trợ lý VitaCare" placeholder={listening ? "Đang nghe… Nhấn micro để dừng" : "Bạn cần hỗ trợ khám gì?"} onKeyDown={event => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault()
              void send()
            }
          }} className="min-h-9 min-w-0 flex-1 resize-none border-0 bg-transparent px-2 py-2 text-sm leading-5 text-slate-800 outline-none placeholder:text-slate-400 focus:ring-0 disabled:opacity-60" />
          {speechSupported && <button type="button" disabled={!!pending || bookingCreated || checkoutBusy} onClick={toggleSpeech} aria-label={listening ? "Dừng nhập bằng giọng nói" : "Nhập bằng giọng nói"} aria-pressed={listening} className={iconClass + (listening ? " bg-rose-50 text-rose-600" : " text-slate-400 hover:bg-slate-100 hover:text-[var(--color-brand-dark)]")}>{listening ? <MicOff className="h-[18px] w-[18px]" /> : <Mic className="h-[18px] w-[18px]" />}</button>}
          <button type="submit" disabled={!input.trim() || !!pending || bookingCreated || checkoutBusy} aria-label="Gửi tin nhắn" className={iconClass + " bg-brand text-white hover:bg-[var(--color-brand-dark)]"}>{pending ? <Loader2 className="h-[18px] w-[18px] animate-spin" /> : <ArrowUp className="h-5 w-5" />}</button>
        </form>
        <p className="mt-2.5 text-center text-[10px] leading-4 text-slate-400">AI hỗ trợ đặt lịch, không thay thế tư vấn của bác sĩ.</p>
      </footer>}
    </div>
  )
}
