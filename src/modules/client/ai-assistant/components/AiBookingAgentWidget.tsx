"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import ReactMarkdown from "react-markdown"
import axios from "axios"
import { ArrowRight, Calendar, CheckCircle2, Clock, Loader2, MapPin, Maximize2, Minimize2, RotateCcw, X } from "lucide-react"
import { useAuth } from "@/context/AuthContext"
import { packageBookingHref } from "../../booking/utils/bookingHelpers"
import { getAvailableVouchers, getPatientProfiles } from "../../booking/services/bookingService"
import type { PatientProfile, VoucherItem } from "../../booking/models/booking.model"
import { sendAiMessageStream } from "../services/aiChatService"
import { type AiAgentChatResponse, type PackageCardRecommendation } from "../models/aiAssistant.model"
import {
  AI_CHAT_BOOKING_SUCCESS_EVENT,
  clearAiPendingBooking,
  consumeAiBookingSuccess,
  formatAiBookingSuccessMessage,
  markAiPendingBooking,
} from "../utils/aiBookingHandoff"
import AiPaymentStatusCard from './AiPaymentStatusCard'
import AiAppointmentList from './AiAppointmentList'
import AiInChatBookingForm, { type InChatBookingTarget } from './AiInChatBookingForm'
import AiDraftProposalConfirm from './AiDraftProposalConfirm'
import AiChatComposer, { CHAT_COMPOSER_FORM_ID } from './AiChatComposer'
import AppointmentSummaryCard from '../../booking/components/AppointmentSummaryCard'
import { formatDoctorDisplayName } from '../../doctors/components/DoctorCard'

type ConfirmedReceipt = {
  appointmentId: string
  orderCode: string
  serviceName: string
  date: string | null
  startTime: string
  endTime: string
  branchName: string
  transferAmount: number
}
type Message = { id: string; sender: "user" | "agent"; text: string; response?: AiAgentChatResponse; kind?: 'appointment-action' | 'booking-form'; bookingFormTarget?: InChatBookingTarget; proposalProfileId?: string; proposalVoucherCode?: string; proposalDiscountAmount?: number; directDraft?: boolean; confirmedReceipt?: ConfirmedReceipt }
const suggestions = ["Tìm gói khám", "Tìm bác sĩ trực tuyến", "Xem lịch đã đặt"]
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
const iconClass = "h-9 w-9 shrink-0 place-items-center rounded-xl transition cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-40 disabled:cursor-not-allowed"
const packageBookingClass = "inline-flex min-h-9 items-center justify-center rounded-lg bg-[var(--color-brand-dark)] px-3 py-2 text-xs font-semibold text-white transition hover:brightness-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-40 aria-disabled:opacity-40"
const MAX_CHAT_MESSAGES = 30

function BookingActionLink({ href, serviceId, packageName, sessionId, onClose }: {
  href: string
  serviceId: string
  packageName?: string
  sessionId?: string
  onClose: () => void
}) {
  return (
    <Link
      href={href}
      onClick={() => {
        markAiPendingBooking({ serviceId, packageName, sessionId })
        onClose()
      }}
      className={packageBookingClass}
    >
      Đặt lịch
    </Link>
  )
}

function DoctorAvatar({ name, avatarUrl }: { name: string; avatarUrl?: string | null }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const source = avatarUrl?.trim() || null
  const initials = name.trim().split(/\s+/).slice(-2).map(part => part[0]).join('').toUpperCase()
  return <div className="flex h-20 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100 sm:h-24 sm:w-20">
    {source && source !== failedUrl
      ? <img src={source} alt={`Ảnh bác sĩ ${name}`} loading="lazy" onError={() => setFailedUrl(source)} className="h-full w-full object-cover object-top" />
      : <span role="img" aria-label={`Chưa có ảnh bác sĩ ${name}`} className="text-lg font-semibold text-slate-500">{initials || 'BS'}</span>}
  </div>
}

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
  const [pending, setPending] = useState<"chat" | null>(null)
  const [error, setError] = useState("")
  const [hydrated, setHydrated] = useState(false)
  const [selectedProfileId, setSelectedProfileId] = useState<string | undefined>(undefined)
  const [profiles, setProfiles] = useState<PatientProfile[]>([])
  const [loadingProfiles, setLoadingProfiles] = useState(false)
  const [vouchers, setVouchers] = useState<VoucherItem[]>([])

  useEffect(() => {
    if (isInitializing) return
    if (!user?.id) {
      setProfiles([])
      setVouchers([])
      setLoadingProfiles(false)
      return
    }
    let active = true
    setLoadingProfiles(true)
    void Promise.all([
      getPatientProfiles("").catch(() => []),
      getAvailableVouchers().catch(() => []),
    ])
      .then(([profileList, voucherList]) => {
        if (!active) return
        setProfiles(Array.isArray(profileList) ? profileList : [])
        setVouchers(Array.isArray(voucherList) ? voucherList : [])
      })
      .finally(() => { if (active) setLoadingProfiles(false) })
    return () => { active = false }
  }, [user?.id, isInitializing])

  function openInChatBookingForm(target: InChatBookingTarget) {
    const label = target.type === "doctor" ? target.doctor.fullName : target.pkg.name
    setMessages((previous) => [
      ...previous.filter((item) => item.kind !== "booking-form"),
      {
        id: crypto.randomUUID(),
        sender: "agent" as const,
        text: `Bạn chọn thông tin đặt lịch và mã giảm giá (nếu có) cho **${label}** bên dưới nhé:`,
        kind: "booking-form" as const,
        bookingFormTarget: target,
      },
    ].slice(-MAX_CHAT_MESSAGES))
  }
  const previousOwner = useRef<string | null | undefined>(undefined)
  const skipSave = useRef(false)
  const session = useRef<string | undefined>(undefined)
  const generation = useRef(0)
  const busy = useRef(false)
  const scroll = useRef<HTMLDivElement>(null)
  const storageTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  function reset() {
    generation.current++
    session.current = undefined
    busy.current = false
    setMessages([])
    setPending(null)
    setError("")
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
          // Chỉ dùng lại sessionId nếu cùng chủ sở hữu; nếu vừa đăng nhập từ phiên guest thì tạo sessionId mới ở backend
          session.current = saved.owner === owner ? saved.sessionId : undefined
          setMessages(saved.messages.slice(-MAX_CHAT_MESSAGES))
        }
      } catch {}
    } else if (previousOwner.current !== owner) {
      if (previousOwner.current === null && owner !== null) {
        session.current = undefined
      } else {
        reset()
      }
    }
    previousOwner.current = owner
    setHydrated(true)
  }, [user?.id, isInitializing])

  useEffect(() => {
    if (!hydrated || isInitializing) return
    const applySuccessNotification = () => {
      const notification = consumeAiBookingSuccess()
      if (!notification) return
      setMessages(previous => previous.some(item => item.id === notification.id)
        ? previous
        : [...previous, { id: notification.id, sender: "agent" as const, text: formatAiBookingSuccessMessage(notification) }].slice(-MAX_CHAT_MESSAGES))
    }
    applySuccessNotification()
    window.addEventListener(AI_CHAT_BOOKING_SUCCESS_EVENT, applySuccessNotification)
    return () => window.removeEventListener(AI_CHAT_BOOKING_SUCCESS_EVENT, applySuccessNotification)
  }, [hydrated, isInitializing])

  useEffect(() => {
    if (skipSave.current) { skipSave.current = false; return }
    if (!hydrated || isInitializing) return
    if (storageTimer.current) clearTimeout(storageTimer.current)
    storageTimer.current = setTimeout(() => {
      try {
        sessionStorage.setItem('vitacare-ai-chat', JSON.stringify({
          owner: user?.id || null, sessionId: session.current, messages: messages.slice(-MAX_CHAT_MESSAGES),
        }))
      } catch {}
    }, 300)
    return () => {
      if (storageTimer.current) clearTimeout(storageTimer.current)
    }
  }, [messages, hydrated, user?.id, isInitializing])

  useEffect(() => () => { generation.current++ }, [])

  useEffect(() => {
    scroll.current?.scrollTo({ top: scroll.current.scrollHeight, behavior: pending === "chat" ? "auto" : "smooth" })
  }, [messages, pending])

  function appendResponse(response: AiAgentChatResponse, messageId?: string) {
    session.current = response.sessionId
    setMessages(previous => {
      const next = messageId
        ? previous.map(item => item.id === messageId ? { ...item, text: response.message, response } : item)
        : [...previous, { id: crypto.randomUUID(), sender: "agent" as const, text: response.message, response }]
      return next.slice(-MAX_CHAT_MESSAGES)
    })
  }

  async function send(text: string, paymentAppointmentId?: string): Promise<boolean> {
    text = text.trim()
    if (!text || busy.current) return false
    busy.current = true
    const current = generation.current
    setError("")
    setPending("chat")
    const streamedMessageId = crypto.randomUUID()
    setMessages(previous => [
      ...previous,
      { id: crypto.randomUUID(), sender: "user" as const, text },
      { id: streamedMessageId, sender: "agent" as const, text: "" },
    ].slice(-MAX_CHAT_MESSAGES))
    try {
      const response = await sendAiMessageStream(
        text,
        session.current,
        paymentAppointmentId,
        delta => setMessages(previous => previous.map(item => item.id === streamedMessageId
          ? { ...item, text: item.text + delta } : item)),
      )
      if (current !== generation.current) return false
      appendResponse(response, streamedMessageId)
      return true
    } catch (cause) {
      if (current === generation.current) {
        const status = (cause as { status?: number; response?: { status?: number } })?.response?.status
          ?? (cause as { status?: number })?.status
        if (status === 403) {
          session.current = undefined
        }
        setError(chatErrorMessage(cause))
      }
      return false
    } finally {
      if (current === generation.current) {
        busy.current = false
        setPending(null)
      }
    }
  }

  const latestAgent = messages.findLast(message => message.sender === "agent" && message.kind !== 'appointment-action')?.id

  return (
    <div className="flex h-full min-h-0 flex-col bg-white text-slate-800">
      <header className="flex shrink-0 items-center gap-3 border-b border-slate-100 px-4 pb-4 pt-[max(1rem,env(safe-area-inset-top))] sm:px-6">
        <img src="/imgs/logo/logo_favicon.png" alt="" className="h-11 w-11 shrink-0 object-contain" />
        <div className="min-w-0 flex-1">
          <h2 id="vitacare-chat-title" className="text-base font-semibold tracking-tight text-slate-900">Trợ lý đặt lịch VitaCare</h2>
          <p className="mt-0.5 text-xs text-slate-500">Hỗ trợ bạn tìm và đặt lịch khám</p>
        </div>
        <button type="reset" form={CHAT_COMPOSER_FORM_ID} onClick={reset} disabled={!!pending || !messages.length} title="Cuộc trò chuyện mới" aria-label="Cuộc trò chuyện mới" className={iconClass + " grid text-slate-500 hover:bg-slate-100"}>
          <RotateCcw className="h-4 w-4" />
        </button>
        {onToggleExpand && <button type="button" onClick={onToggleExpand} aria-label={expanded ? "Thu gọn khung chat" : "Mở rộng khung chat"} title={expanded ? "Thu gọn" : "Mở rộng"} className={iconClass + " hidden text-slate-500 hover:bg-slate-100 sm:grid"}>
          {expanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </button>}
        <button type="button" onClick={onClose} aria-label="Đóng trò chuyện" className={iconClass + " grid text-slate-500 hover:bg-slate-100"}>
          <X className="h-5 w-5" />
        </button>
      </header>

      <div ref={scroll} className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-gutter:stable] bg-slate-50/60 px-4 py-6 sm:px-6">
        {!messages.length ? (
          <div className="flex min-h-full flex-col justify-center pb-8">
            <span className="mb-5 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-brand-dark)]">Chào bạn, mình là VitaCare</span>
            <h3 className="max-w-xs text-[28px] font-semibold leading-tight tracking-tight text-slate-900">Bạn cần hỗ trợ<br />đặt lịch?</h3>
            <p className="mt-4 max-w-sm text-sm leading-6 text-slate-500">Tìm gói khám, bác sĩ, lịch trống hoặc tra cứu lịch đã đặt và thanh toán tại VitaCare.</p>
            <div className="mt-7 flex flex-wrap gap-2">
              {suggestions.map(text => (
                <button key={text} type="button" onClick={() => void send(text)} className="cursor-pointer rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 transition hover:border-brand/20 hover:bg-brand/5 hover:text-[var(--color-brand-dark)]">{text}</button>
              ))}
            </div>
          </div>
        ) : (
          <div role="log" aria-label="Nội dung trò chuyện" aria-live="polite" aria-relevant="additions" className="space-y-6">
            {messages.map(message => {
              const response = message.response
              const proposal = response?.proposal
              return (
                <div key={message.id} className={message.sender === "user" ? "ml-auto w-fit max-w-[88%]" : "max-w-full"}>
                  {message.sender === "agent" && <p className="mb-2 text-[11px] font-semibold text-[var(--color-brand-dark)]">VitaCare</p>}
                  <div className={message.sender === "user" ? "whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-brand px-3.5 py-2.5 text-[15px] leading-7 text-white" : "break-words text-[15px] leading-7 text-slate-700 [&_p+p]:mt-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_strong]:font-semibold [&_strong]:text-slate-900"}>
                    {message.sender === "user" ? message.text : <ReactMarkdown skipHtml components={{ a: ({ children, href }) => <a href={href} target="_blank" rel="noopener noreferrer" className="text-[var(--color-brand-dark)] underline">{children}</a> }}>{message.text}</ReactMarkdown>}
                  </div>

                  {message.bookingFormTarget && (
                    <AiInChatBookingForm
                      target={message.bookingFormTarget}
                      profiles={profiles}
                      loadingProfiles={loadingProfiles}
                      vouchers={vouchers}
                      disabled={!!pending}
                      onCancel={() =>
                        setMessages((previous) => previous.filter((item) => item.id !== message.id))
                      }
                      onSubmit={(queryMessage, chosenProfileId) => {
                        if (chosenProfileId) setSelectedProfileId(chosenProfileId)
                        setMessages((previous) => previous.filter((item) => item.id !== message.id))
                        void send(queryMessage)
                      }}
                      onDirectConfirm={({ proposal: directProposal, profileId: chosenProfileId, voucherCode, discountAmount }) => {
                        setSelectedProfileId(chosenProfileId)
                        setMessages((previous) => [
                          ...previous.filter((item) => item.id !== message.id),
                          {
                            id: crypto.randomUUID(),
                            sender: "agent" as const,
                            text: "Đây là lịch khám đề xuất của bạn. Vui lòng kiểm tra lại thông tin trước khi xác nhận thanh toán:",
                            proposalProfileId: chosenProfileId,
                            proposalVoucherCode: voucherCode,
                            proposalDiscountAmount: discountAmount,
                            directDraft: true,
                            response: {
                              sessionId: session.current || "direct",
                              message: "Đây là lịch khám đề xuất của bạn. Vui lòng kiểm tra lại thông tin trước khi xác nhận thanh toán:",
                              step: "PROPOSED" as const,
                              proposal: directProposal,
                            },
                          },
                        ].slice(-MAX_CHAT_MESSAGES))
                      }}
                    />
                  )}

                  {response?.paymentStatus && <AiPaymentStatusCard payment={response.paymentStatus} disabled={!!pending} onRefresh={() => void send(`Kiểm tra lại thanh toán lịch hẹn ${response.paymentStatus!.bookingCode || response.paymentStatus!.appointmentId}`, response.paymentStatus!.appointmentId)} />}
                  {response?.showAppointments && (message.id === latestAgent
                    ? <AiAppointmentList
                        key={user?.id || 'guest'}
                        disabled={!!pending}
                        onCancelSuccess={text => {
                          setMessages(previous => previous.some(item => item.id === message.id)
                            ? [...previous, { id: crypto.randomUUID(), sender: 'agent', text, kind: 'appointment-action' }]
                            : previous)
                        }}
                        onRescheduleSuccess={text => {
                          setMessages(previous => previous.some(item => item.id === message.id)
                            ? [...previous, { id: crypto.randomUUID(), sender: 'agent', text, kind: 'appointment-action' }]
                            : previous)
                        }}
                      />
                    : <p className="mt-3 text-xs text-slate-500">Xem danh sách lịch khám ở phản hồi mới nhất.</p>)}

                  {!!response?.doctors?.length && (
                    <div className="mt-3 space-y-3" aria-label="Danh sách bác sĩ">
                      {response.doctors.map(doctor => (
                        <article key={doctor.id + doctor.branchId} className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
                          <div className="flex items-start gap-3.5 sm:gap-4">
                          <DoctorAvatar name={doctor.fullName} avatarUrl={doctor.avatarUrl} />
                          <div className="min-w-0 flex-1">
                          <h4 className="break-words text-sm font-semibold leading-6 text-slate-900">{formatDoctorDisplayName(doctor.fullName, doctor.title)}</h4>
                          <p className="mt-1 text-xs leading-5 text-slate-600">{doctor.specialtyName}</p>
                          <p className="text-xs leading-5 text-slate-500">{doctor.branchName}</p>
                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                            <div><p className="text-xs text-slate-500">Phí khám</p><p className="mt-0.5 text-sm font-semibold tabular-nums text-slate-900">{money(doctor.consultationFee)}</p></div>
                            <button
                              type="button"
                              disabled={!!pending}
                              onClick={() => openInChatBookingForm({ type: "doctor", doctor, preferences: response.bookingPreferences })}
                              className={`${packageBookingClass} cursor-pointer`}
                            >
                              Đặt lịch
                            </button>
                          </div>
                          </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}

                  {!!response?.proposedPackages?.length && (
                    <div className="mt-3 space-y-2.5">
                      {response.proposedPackages.map(pkg => (
                        <div key={pkg.id} className="rounded-xl border border-slate-200/80 bg-brand/[0.06] p-3.5">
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
                            {pkg.bookingMethodCode === "HEALTH_PACKAGE" ? (
                              <BookingActionLink
                                href={packageBookingHref(
                                  pkg.bookingMethodCode,
                                  pkg.id,
                                  response.bookingPreferences?.branchId || pkg.branchId || (pkg.branches?.length === 1 ? pkg.branches[0].id : undefined),
                                  pkg.specialtyId?.toString(),
                                  response.bookingPreferences,
                                )}
                                serviceId={pkg.id}
                                packageName={pkg.name}
                                sessionId={session.current || response?.sessionId}
                                onClose={onClose}
                              />
                            ) : (
                              <button
                                type="button"
                                disabled={!!pending}
                                onClick={() => openInChatBookingForm({ type: "package", pkg, preferences: response.bookingPreferences })}
                                className={`${packageBookingClass} cursor-pointer`}
                              >
                                Đặt lịch
                              </button>
                            )}
                            <Link href={"/dich-vu/" + encodeURIComponent(pkg.id)} onClick={onClose} className="ml-auto rounded-lg px-2 py-2 text-xs text-slate-500 underline-offset-2 hover:text-slate-700 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">Chi tiết</Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {proposal && (
                    <div className="mt-4 w-full max-w-md">
                      <AppointmentSummaryCard
                        title="Lịch khám đề xuất"
                        serviceName={proposal.packageName || proposal.specialtyName || 'Khám theo bác sĩ'}
                        amount={proposal.fee} paymentLabel="Phí khám dự kiến"
                        date={proposal.date} startTime={proposal.startTime} endTime={proposal.endTime}
                        branchName={proposal.branchName}
                      >
                        <AiDraftProposalConfirm
                          proposal={proposal}
                          initialProfileId={message.proposalProfileId || selectedProfileId}
                          initialVoucherCode={message.proposalVoucherCode}
                          initialDiscountAmount={message.proposalDiscountAmount}
                          hideSelectionFields={message.directDraft}
                          profiles={profiles}
                          loadingProfiles={loadingProfiles}
                          vouchers={vouchers}
                          disabled={!!pending}
                          onClose={onClose}
                          onPaymentConfirmed={(appointmentId, orderCode, transferAmount) => {
                            const confirmedMsgId = `paid-${appointmentId}`
                            const serviceLabel = proposal.packageName || proposal.specialtyName || 'Khám theo bác sĩ'
                            setMessages((previous) => {
                              if (previous.some((item) => item.id === confirmedMsgId)) return previous
                              return [
                                ...previous,
                                {
                                  id: confirmedMsgId,
                                  sender: "agent" as const,
                                  text: "Thanh toán thành công! Lịch khám của bạn đã được xác nhận.",
                                  confirmedReceipt: {
                                    appointmentId,
                                    orderCode,
                                    serviceName: serviceLabel,
                                    date: proposal.date,
                                    startTime: proposal.startTime,
                                    endTime: proposal.endTime,
                                    branchName: proposal.branchName,
                                    transferAmount,
                                  },
                                },
                              ].slice(-MAX_CHAT_MESSAGES)
                            })
                          }}
                        />
                        {!message.directDraft && message.id !== latestAgent && <p className="mt-3 text-xs text-slate-500">Đề xuất trước đó · Giá và khung giờ sẽ được kiểm tra lại khi đặt.</p>}
                      </AppointmentSummaryCard>
                    </div>
                  )}

                  {message.confirmedReceipt && (() => {
                    const receipt = message.confirmedReceipt
                    const formattedDate = receipt.date
                      ? receipt.date.slice(0, 10).split("-").reverse().join("/")
                      : "Chưa xác định"
                    return (
                      <div className="mt-2.5 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
                        <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/80 px-3.5 py-2.5">
                          <div className="flex items-center gap-1.5">
                            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                            <span className="text-xs font-bold text-slate-900">Đặt lịch thành công</span>
                          </div>
                          <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                            Đã thanh toán
                          </span>
                        </div>

                        <div className="space-y-2.5 p-3.5">
                          <p className="text-sm font-bold text-slate-900">{receipt.serviceName}</p>

                          <div className="grid grid-cols-1 gap-1.5 text-xs text-slate-600 sm:grid-cols-2">
                            <div className="flex items-center gap-1.5">
                              <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                              <span className="tabular-nums font-medium text-slate-800">{formattedDate}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                              <span className="tabular-nums font-medium text-slate-800">
                                {receipt.startTime}{receipt.endTime ? `–${receipt.endTime}` : ""}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 sm:col-span-2">
                              <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                              <span className="font-medium text-slate-800">{receipt.branchName}</span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50/80 px-3 py-2">
                            <div className="min-w-0">
                              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Mã đơn</p>
                              <p className="truncate font-mono text-[11px] font-medium text-slate-700">{receipt.orderCode}</p>
                            </div>
                            <div className="shrink-0 text-right">
                              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Đã thanh toán</p>
                              <p className="text-xs font-bold text-emerald-700 tabular-nums">{money(receipt.transferAmount)}</p>
                            </div>
                          </div>

                          <Link
                            href="/profile/appointments"
                            onClick={onClose}
                            className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white transition hover:bg-slate-800"
                          >
                            Xem lịch hẹn &amp; Phiếu khám
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </div>
                    )
                  })()}

                </div>
              )
            })}
            {pending === "chat" && <div role="status" className="flex items-center gap-2 text-xs text-slate-500"><Loader2 className="h-4 w-4 animate-spin text-brand" />VitaCare đang tìm thông tin…</div>}
          </div>
        )}
      </div>

      <footer className="shrink-0 border-t border-slate-100 bg-white px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
        {error && <div role="alert" className="mb-3 rounded-xl bg-rose-50 px-3 py-2 text-xs leading-5 text-rose-700">{error} <Link href="/dat-lich" onClick={onClose} className="font-semibold underline">Đặt lịch trực tiếp</Link></div>}
        <AiChatComposer key={user?.id || 'guest'} disabled={!!pending} onSend={send} onError={setError} />
        <p className="mt-2.5 text-center text-[10px] leading-4 text-slate-400">Hỗ trợ tìm kiếm và đặt lịch. Không tư vấn triệu chứng hoặc chẩn đoán bệnh.</p>
      </footer>
    </div>
  )
}
