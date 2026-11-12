"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import ReactMarkdown from "react-markdown"
import axios from "axios"
import { ArrowUp, Loader2, Maximize2, Mic, MicOff, Minimize2, RotateCcw, X } from "lucide-react"
import { useAuth } from "@/context/AuthContext"
import { bookingSelectionHref, packageBookingHref } from "../../booking/utils/bookingHelpers"
import { sendAiMessage } from "../services/aiChatService"
import { bookingMethodLabels, type AiAgentChatResponse, type PackageCardRecommendation } from "../models/aiAssistant.model"
import {
  AI_CHAT_BOOKING_SUCCESS_EVENT,
  clearAiPendingBooking,
  consumeAiBookingSuccess,
  formatAiBookingSuccessMessage,
  markAiPendingBooking,
} from "../utils/aiBookingHandoff"
import AiMyAppointments from './AiMyAppointments'
import AiPaymentStatusCard from './AiPaymentStatusCard'
import AppointmentSummaryCard from '../../booking/components/AppointmentSummaryCard'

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
const receptionDayLabel = (days: number[]) => days.length === 7 ? "Hằng ngày"
  : days.length ? days.map(day => day === 0 ? "Chủ nhật" : `Thứ ${day + 1}`).join(", ") : "Chưa mở lịch tiếp nhận"
type BranchReception = NonNullable<PackageCardRecommendation["branches"]>[number]
const groupReceptionBranches = (branches: BranchReception[]) => {
  const groups = new Map<string, { names: string[]; hours: BranchReception["receptionHours"] | null }>()
  for (const branch of branches) {
    const hours = branch.receptionHours || null
    const key = JSON.stringify(hours)
    const group = groups.get(key)
    if (group) { if (!group.names.includes(branch.name)) group.names.push(branch.name) }
    else groups.set(key, { names: [branch.name], hours })
  }
  return [...groups.values()]
}
const receptionHoursLabel = (hours: BranchReception["receptionHours"]) => {
  const sameDays = hours.every(item => JSON.stringify(item.days) === JSON.stringify(hours[0]?.days))
  return hours.map(item => `${sameDays ? "" : receptionDayLabel(item.days) + ": "}${item.startTime}–${item.endTime}`).join(" · ")
}
const iconClass = "grid h-9 w-9 shrink-0 place-items-center rounded-xl transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-40"
const packageBookingClass = "inline-flex min-h-9 items-center justify-center rounded-lg bg-[var(--color-brand-dark)] px-3 py-2 text-xs font-semibold text-white transition hover:brightness-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-40 aria-disabled:opacity-40"

const chatErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    const message: unknown = error.response?.data?.message
    if (typeof message === "string" && message.trim()) return message
    if (Array.isArray(message)) {
      const messages = message.filter((item): item is string => typeof item === "string" && Boolean(item.trim()))
      if (messages.length) return messages.join(". ")
    }
    if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") return "Phản hồi đang mất nhiều thời gian. Vui lòng thử lại."
    return "Chưa thể kết nối với trợ lý. Vui lòng thử lại."
  }
  return error instanceof Error ? error.message : "Chưa gửi được tin nhắn. Vui lòng thử lại."
}

export default function AiBookingAgentWidget({ onClose, expanded = false, onToggleExpand }: {
  onClose: () => void; expanded?: boolean; onToggleExpand?: () => void
}) {
  const { user, isInitializing } = useAuth()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [pending, setPending] = useState<"chat" | null>(null)
  const [error, setError] = useState("")
  const [listening, setListening] = useState(false)
  const [speechSupported, setSpeechSupported] = useState(false)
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
    setManagementOpen(false)
    clearAiPendingBooking()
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
        }
      } catch {}
    } else if (previousOwner.current !== null && previousOwner.current !== owner) {
      reset()
    }
    previousOwner.current = owner
    setHydrated(true)
  }, [user?.id, isInitializing])

  useEffect(() => {
    if (!hydrated || isInitializing) return
    const applySuccessNotification = () => {
      const notification = consumeAiBookingSuccess()
      if (!notification) return
      setManagementOpen(false)
      setMessages(previous => previous.some(item => item.id === notification.id)
        ? previous
        : [...previous, { id: notification.id, sender: "agent", text: formatAiBookingSuccessMessage(notification) }])
    }
    applySuccessNotification()
    window.addEventListener(AI_CHAT_BOOKING_SUCCESS_EVENT, applySuccessNotification)
    return () => window.removeEventListener(AI_CHAT_BOOKING_SUCCESS_EVENT, applySuccessNotification)
  }, [hydrated, isInitializing])

  useEffect(() => {
    if (skipSave.current) { skipSave.current = false; return }
    if (!hydrated || isInitializing) return
    try { sessionStorage.setItem('vitacare-ai-chat', JSON.stringify({ owner: user?.id || null, sessionId: session.current, messages })) } catch {}
  }, [messages, hydrated, user?.id, isInitializing])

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
    if (!text || busy.current) return
    if (paymentAppointmentId) {
      setManagementOpen(false)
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
        setError(chatErrorMessage(cause))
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
      <header className="flex shrink-0 items-center gap-3 border-b border-slate-100 px-4 pb-4 pt-[max(1rem,env(safe-area-inset-top))] sm:px-6">
        <img src="/imgs/logo/logo_favicon.png" alt="" className="h-11 w-11 shrink-0 object-contain" />
        <div className="min-w-0 flex-1">
          <h2 id="vitacare-chat-title" className="text-base font-semibold tracking-tight text-slate-900">Trợ lý VitaCare</h2>
          <p className="mt-0.5 text-xs text-slate-500">Hỗ trợ bạn tìm và đặt lịch khám</p>
        </div>
        <button type="button" onClick={reset} disabled={!!pending || !messages.length} title="Cuộc trò chuyện mới" aria-label="Cuộc trò chuyện mới" className={iconClass + " text-slate-500 hover:bg-slate-100"}>
          <RotateCcw className="h-4 w-4" />
        </button>
        {onToggleExpand && <button type="button" onClick={onToggleExpand} aria-label={expanded ? "Thu gọn khung chat" : "Mở rộng khung chat"} title={expanded ? "Thu gọn" : "Mở rộng"} className={iconClass + " hidden text-slate-500 hover:bg-slate-100 sm:grid"}>
          {expanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </button>}
        <button type="button" onClick={onClose} aria-label="Đóng trò chuyện" className={iconClass + " text-slate-500 hover:bg-slate-100"}>
          <X className="h-5 w-5" />
        </button>
      </header>
      <nav aria-label="Chức năng trợ lý" className="flex shrink-0 gap-2 border-b border-slate-100 px-4 py-2 text-xs">
        <button type="button" disabled={!!pending} aria-pressed={!managementOpen} onClick={() => setManagementOpen(false)} className={'rounded-xl px-3 py-2 font-semibold disabled:opacity-40 ' + (!managementOpen ? 'bg-brand/5 text-[var(--color-brand-dark)]' : 'text-slate-500')}>Trò chuyện</button>
        <button type="button" disabled={!!pending} aria-pressed={managementOpen} onClick={() => setManagementOpen(true)} className={'rounded-xl px-3 py-2 font-semibold disabled:opacity-40 ' + (managementOpen ? 'bg-brand/5 text-[var(--color-brand-dark)]' : 'text-slate-500')}>Lịch hẹn của tôi</button>
      </nav>

      <div ref={scroll} className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-slate-50/60 px-4 py-6 sm:px-6">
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
              const active = message.id === latestAgent && !pending
              return (
                <div key={message.id} className={message.sender === "user" ? "ml-auto max-w-[88%]" : "max-w-full"}>
                  {message.sender === "agent" && <p className="mb-2 text-[11px] font-semibold text-[var(--color-brand-dark)]">VitaCare</p>}
                  <div className={message.sender === "user" ? "whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-brand px-4 py-3 text-[15px] leading-7 text-white" : "break-words text-[15px] leading-7 text-slate-700 [&_p+p]:mt-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_strong]:font-semibold [&_strong]:text-slate-900"}>
                    {message.sender === "user" ? message.text : <ReactMarkdown skipHtml components={{ a: ({ children, href }) => <a href={href} target="_blank" rel="noopener noreferrer" className="text-[var(--color-brand-dark)] underline">{children}</a> }}>{message.text}</ReactMarkdown>}
                  </div>

                  {response?.paymentStatus && <AiPaymentStatusCard payment={response.paymentStatus} disabled={!!pending} onRefresh={() => void send(`Kiểm tra lại thanh toán lịch hẹn ${response.paymentStatus!.bookingCode || response.paymentStatus!.appointmentId}`, response.paymentStatus!.appointmentId)} />}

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
                    <div className="mt-3 space-y-2.5">
                      {response.proposedPackages.map(pkg => (
                        <div key={pkg.id} className="rounded-xl border border-slate-200/80 bg-[#28a745]/[0.06] p-3.5">
                          <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                            <p className="min-w-0 flex-1 text-sm font-semibold leading-5 text-slate-900">{pkg.name}</p>
                            <div className="shrink-0 text-right">
                              <p className="text-sm font-medium leading-5 tabular-nums text-slate-900"><span className="sr-only">Phí khám: </span>{money(pkg.price)}</p>
                            </div>
                          </div>
                          {pkg.description && <p className="mt-1.5 line-clamp-2 text-[13px] leading-5 text-slate-500">{pkg.description}</p>}
                          {!!pkg.branches?.length && (
                            <div className="mt-2.5 space-y-2 text-xs leading-5 text-slate-600">
                              {groupReceptionBranches(pkg.branches).map(group => (
                                <div key={group.names.join("|")} className="space-y-0.5">
                                  <p>{group.names.join(", ")}</p>
                                  <div className="flex flex-wrap gap-x-3 gap-y-0.5">
                                    {group.hours && <p>{receptionDayLabel([...new Set(group.hours.flatMap(item => item.days))].sort((a, b) => (a + 6) % 7 - (b + 6) % 7))}</p>}
                                    <p>Khung giờ: {group.hours === null ? "Xem chi tiết gói" : group.hours.length ? receptionHoursLabel(group.hours) : "Chưa mở lịch tiếp nhận"}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <Link
                              href={packageBookingHref(
                                pkg.bookingMethodCode || (pkg.specialtyId ? "SPECIALTY_EXAM" : "HEALTH_PACKAGE"),
                                pkg.id,
                                pkg.branchId || (pkg.branches?.length === 1 ? pkg.branches[0].id : undefined),
                                pkg.specialtyId?.toString(),
                              )}
                              aria-disabled={!active}
                              tabIndex={active ? undefined : -1}
                              onClick={event => {
                                if (!active) {
                                  event.preventDefault()
                                  return
                                }
                                markAiPendingBooking({
                                  serviceId: pkg.id,
                                  packageName: pkg.name,
                                  sessionId: session.current || response?.sessionId,
                                })
                                onClose()
                              }}
                              className={packageBookingClass}
                            >Đặt lịch</Link>
                            <Link href={"/dich-vu/" + encodeURIComponent(pkg.id)} onClick={onClose} className="ml-auto rounded-lg px-2 py-2 text-xs text-slate-500 underline-offset-2 hover:text-slate-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">Chi tiết</Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {proposal && (
                    <div className="mt-4">
                      <AppointmentSummaryCard
                        title="Lịch khám đề xuất"
                        serviceName={proposal.packageName || proposal.specialtyName || 'Khám theo bác sĩ'}
                        amount={proposal.fee} paymentLabel="Phí khám dự kiến"
                        date={proposal.date} startTime={proposal.startTime} endTime={proposal.endTime}
                        branchName={proposal.branchName}
                        actions={active && (
                          <Link
                            href={bookingSelectionHref(proposal)}
                            onClick={() => {
                              markAiPendingBooking({
                                serviceId: proposal.servicePackageId || proposal.doctorId,
                                packageName: proposal.packageName || proposal.specialtyName || "Khám theo bác sĩ",
                                sessionId: session.current || response?.sessionId,
                              })
                              onClose()
                            }}
                            className="inline-flex min-h-10 items-center justify-center rounded-lg bg-[var(--color-brand-dark)] px-4 py-2 text-sm font-semibold text-white transition hover:brightness-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                          >Đặt lịch</Link>
                        )}
                        details={<dl className="space-y-1">
                          <div className="flex flex-wrap gap-x-1"><dt>Bác sĩ:</dt><dd>{proposal.doctorName}</dd></div>
                          <div className="flex flex-wrap gap-x-1"><dt>Hình thức:</dt><dd>{bookingMethodLabels[proposal.bookingMethodCode]}</dd></div>
                          <div><dt className="sr-only">Trạng thái đề xuất</dt><dd>Lịch chưa được giữ chỗ. Bạn chọn hồ sơ và xác nhận để tiếp tục.</dd></div>
                        </dl>}
                      >
                        {message.id !== latestAgent && <p className="text-xs text-slate-500">Đề xuất trước đó · xem phản hồi mới nhất bên dưới.</p>}
                      </AppointmentSummaryCard>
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
        {error && <div role="alert" className="mb-3 rounded-xl bg-rose-50 px-3 py-2 text-xs leading-5 text-rose-700">{error} <Link href="/dat-lich" onClick={onClose} className="font-semibold underline">Đặt lịch trực tiếp</Link></div>}
        <form onSubmit={event => { event.preventDefault(); void send() }} className="flex items-end gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-2 ">
          <textarea ref={textarea} value={input} onChange={event => setInput(event.target.value)} maxLength={1000} rows={1} disabled={!!pending} aria-label="Tin nhắn cho trợ lý VitaCare" placeholder={listening ? "Đang nghe… Nhấn micro để dừng" : "Bạn cần hỗ trợ khám gì?"} onKeyDown={event => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault()
              void send()
            }
          }} className="min-h-9 min-w-0 flex-1 resize-none border-0 bg-transparent px-2 py-2 text-base leading-6 text-slate-800 outline-none placeholder:text-slate-400 focus:ring-0 disabled:opacity-60" />
          {speechSupported && <button type="button" disabled={!!pending} onClick={toggleSpeech} aria-label={listening ? "Dừng nhập bằng giọng nói" : "Nhập bằng giọng nói"} aria-pressed={listening} className={iconClass + (listening ? " bg-rose-50 text-rose-600" : " text-slate-400 hover:bg-slate-100 hover:text-[var(--color-brand-dark)]")}>{listening ? <MicOff className="h-[18px] w-[18px]" /> : <Mic className="h-[18px] w-[18px]" />}</button>}
          <button type="submit" disabled={!input.trim() || !!pending} aria-label="Gửi tin nhắn" className={iconClass + " bg-brand text-white hover:bg-[var(--color-brand-dark)]"}>{pending ? <Loader2 className="h-[18px] w-[18px] animate-spin" /> : <ArrowUp className="h-5 w-5" />}</button>
        </form>
        <p className="mt-2.5 text-center text-[10px] leading-4 text-slate-400">AI hỗ trợ đặt lịch, không thay thế tư vấn của bác sĩ.</p>
      </footer>}
    </div>
  )
}
