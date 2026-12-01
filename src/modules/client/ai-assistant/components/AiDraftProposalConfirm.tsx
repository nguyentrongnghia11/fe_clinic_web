"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { CheckCircle2, Clock, ExternalLink, Loader2, QrCode, UserCheck } from "lucide-react"
import { useAuth } from "@/context/AuthContext"
import {
  createBooking,
  createPayosPayment,
  getPatientProfiles,
  getPaymentStatus,
  syncPayment,
} from "../../booking/services/bookingService"
import type { PatientProfile, PayosPaymentResult } from "../../booking/models/booking.model"
import type { AiAgentBookingProposal } from "../models/aiAssistant.model"

export interface AiDraftProposalConfirmProps {
  proposal: AiAgentBookingProposal
  initialProfileId?: string
  profiles?: PatientProfile[]
  loadingProfiles?: boolean
  disabled?: boolean
  onClose: () => void
  onPaymentConfirmed: (appointmentId: string, orderCode: string, transferAmount: number) => void
}

const money = (value: number) => value.toLocaleString("vi-VN", { style: "currency", currency: "VND" })

const formatCountdown = (seconds: number): string => {
  const safe = Math.max(0, Math.floor(seconds))
  const mins = Math.floor(safe / 60)
  const secs = safe % 60
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
}

export default function AiDraftProposalConfirm({
  proposal,
  initialProfileId,
  profiles: profilesProp,
  loadingProfiles: loadingProfilesProp,
  disabled = false,
  onClose,
  onPaymentConfirmed,
}: AiDraftProposalConfirmProps) {
  const { isAuthenticated } = useAuth()
  const [localProfiles, setLocalProfiles] = useState<PatientProfile[]>([])
  const [localLoadingProfiles, setLocalLoadingProfiles] = useState(false)
  const [profileId, setProfileId] = useState("")
  const profiles = profilesProp ?? localProfiles
  const loadingProfiles = loadingProfilesProp ?? localLoadingProfiles
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [createdOrder, setCreatedOrder] = useState<{
    appointmentId: string
    orderCode: string
    holdExpiresAt: number
    totalAmount: number
    transferAmount: number
    payos: PayosPaymentResult
  } | null>(null)
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0)
  const [paid, setPaid] = useState(false)
  const notifiedRef = useRef(false)
  const heldBookingRef = useRef<{
    appointmentId: string
    orderCode: string
    holdExpiresAt: number
    totalAmount: number
    profileId: string
    slotId: string | number
  } | null>(null)
  const onPaymentConfirmedRef = useRef(onPaymentConfirmed)
  onPaymentConfirmedRef.current = onPaymentConfirmed
  const expired = Boolean(createdOrder && !paid && remainingSeconds <= 0)

  useEffect(() => {
    if (profilesProp !== undefined || !isAuthenticated) return
    let active = true
    setLocalLoadingProfiles(true)
    void getPatientProfiles("")
      .then((list) => {
        if (!active) return
        setLocalProfiles(list)
      })
      .catch(() => {})
      .finally(() => { if (active) setLocalLoadingProfiles(false) })
    return () => { active = false }
  }, [isAuthenticated, profilesProp])

  useEffect(() => {
    if (profiles.length === 0) return
    setProfileId((prev) => {
      if (prev && profiles.some((p) => p.id === prev)) return prev
      const preferred = initialProfileId ? profiles.find((p) => p.id === initialProfileId) : undefined
      const main = preferred || profiles.find((p) => p.isMainProfile || p.relationshipToAccount === "SELF") || profiles[0]
      return main.id
    })
  }, [profiles, initialProfileId])

  useEffect(() => {
    if (!createdOrder || paid) return
    const updateCountdown = () => {
      const diff = Math.max(0, Math.floor((createdOrder.holdExpiresAt - Date.now()) / 1000))
      setRemainingSeconds(diff)
    }
    updateCountdown()
    const timer = setInterval(updateCountdown, 1000)
    return () => clearInterval(timer)
  }, [createdOrder, paid])

  useEffect(() => {
    if (!createdOrder || paid || expired) return
    let active = true
    let pollCount = 0

    const notifyConfirmed = () => {
      setPaid(true)
      if (!notifiedRef.current) {
        notifiedRef.current = true
        onPaymentConfirmedRef.current(createdOrder.appointmentId, createdOrder.orderCode, createdOrder.transferAmount)
      }
    }

    const poll = async () => {
      pollCount += 1
      try {
        // 1. Ưu tiên đọc trạng thái từ DB (do PayOS webhook callback cập nhật ở production)
        const statusRes = await getPaymentStatus(createdOrder.appointmentId, "").catch(() => null)
        if (!active) return
        if (
          statusRes &&
          (statusRes.paymentStatus === "PAID" ||
            statusRes.paymentStatus === "SUCCESS" ||
            statusRes.status === "CONFIRMED" ||
            statusRes.status === "WAITING" ||
            statusRes.status === "CHECKED_IN")
        ) {
          notifyConfirmed()
          return
        }

        // 2. Fallback chủ động sync với PayOS mỗi ~10.5s nếu webhook chưa về (ví dụ môi trường dev/localhost)
        if (pollCount % 3 === 0) {
          const synced = await syncPayment({ appointmentId: createdOrder.appointmentId }).catch(() => null)
          if (!active) return
          if (synced?.status === "PAID") {
            notifyConfirmed()
          }
        }
      } catch {
        // Ignore transient network errors during background polling
      }
    }

    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return
      void poll()
    }, 3500)

    const onVisibilityChange = () => {
      if (typeof document !== "undefined" && !document.hidden) {
        void poll()
      }
    }
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", onVisibilityChange)
    }

    return () => {
      active = false
      clearInterval(interval)
      if (typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", onVisibilityChange)
      }
    }
  }, [createdOrder, paid, expired])

  const handleConfirm = async () => {
    if (!profileId || submitting) return
    setSubmitting(true)
    setError(null)
    notifiedRef.current = false
    setPaid(false)
    try {
      const reusable = heldBookingRef.current
      const canReuse =
        reusable &&
        reusable.profileId === profileId &&
        reusable.slotId === proposal.slotId &&
        reusable.holdExpiresAt > Date.now()

      let held = canReuse ? reusable : null
      if (!held) {
        const booking = await createBooking(
          {
            bookingMethodCode: proposal.bookingMethodCode,
            patientProfileId: profileId,
            ...(proposal.servicePackageId ? { servicePackageId: String(proposal.servicePackageId) } : {}),
            scheduleSlotId: String(proposal.slotId),
          },
          "",
        )
        const expiresAtMs = booking.holdExpiresAt
          ? Date.parse(booking.holdExpiresAt)
          : Date.now() + 15 * 60 * 1000
        held = {
          appointmentId: booking.appointmentId,
          orderCode: booking.orderCode,
          holdExpiresAt: Number.isFinite(expiresAtMs) ? expiresAtMs : Date.now() + 15 * 60 * 1000,
          totalAmount: Number(booking.totalAmount ?? proposal.fee),
          profileId,
          slotId: proposal.slotId,
        }
        heldBookingRef.current = held
      }

      const payos = await createPayosPayment(held.appointmentId, held.totalAmount)
      const transferAmount = Number(payos.amount && payos.amount > 0 ? payos.amount : Math.min(held.totalAmount, 2000))

      setRemainingSeconds(Math.max(0, Math.floor((held.holdExpiresAt - Date.now()) / 1000)))
      setCreatedOrder({
        appointmentId: held.appointmentId,
        orderCode: held.orderCode,
        holdExpiresAt: held.holdExpiresAt,
        totalAmount: held.totalAmount,
        transferAmount,
        payos,
      })
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || "Không thể xác nhận lịch khám. Vui lòng thử lại."
      setError(Array.isArray(msg) ? msg.join(". ") : String(msg))
    } finally {
      setSubmitting(false)
    }
  }

  if (createdOrder) {
    const { payos } = createdOrder
    const vietQrUrl = payos.bin && payos.accountNumber
      ? `https://img.vietqr.io/image/${encodeURIComponent(payos.bin)}-${encodeURIComponent(payos.accountNumber)}-compact2.png?amount=${Math.round(createdOrder.transferAmount)}&addInfo=${encodeURIComponent(payos.description || createdOrder.orderCode)}&accountName=${encodeURIComponent(payos.accountName || "")}`
      : null

    if (paid) {
      return (
        <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/60 px-3.5 py-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-emerald-900">
                Đã thanh toán &amp; xác nhận lịch khám
              </p>
              <p className="mt-0.5 truncate text-[11px] text-emerald-700 tabular-nums">
                Mã đơn: {createdOrder.orderCode} • Đã chuyển {money(createdOrder.transferAmount)}
              </p>
            </div>
          </div>
        </div>
      )
    }

    return (
      <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/80 px-3.5 py-2.5">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            <span className="text-xs font-bold text-slate-900">Thanh toán giữ chỗ</span>
          </div>
          <span
            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
              expired
                ? "bg-rose-50 text-rose-700"
                : remainingSeconds <= 120
                  ? "bg-amber-50 text-amber-700"
                  : "bg-slate-200/70 text-slate-700"
            }`}
          >
            <Clock className="h-3 w-3" />
            {expired ? "Hết hạn" : `Giữ chỗ ${formatCountdown(remainingSeconds)}`}
          </span>
        </div>

        <div className="space-y-3 p-3.5">
          {/* Thông tin đơn & số tiền */}
          <div className="flex items-start justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Mã đơn</p>
              <p className="truncate font-mono text-[11px] font-medium text-slate-700">
                {createdOrder.orderCode}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Số tiền chuyển</p>
              <p className="text-sm font-bold text-slate-900 tabular-nums">
                {money(createdOrder.transferAmount)}
              </p>
              {createdOrder.transferAmount < createdOrder.totalAmount && (
                <p className="text-[10px] text-slate-500 tabular-nums">
                  Phí gói {money(createdOrder.totalAmount)}
                </p>
              )}
            </div>
          </div>

          {expired ? (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-center text-xs font-medium text-rose-700">
              Đã hết thời gian giữ chỗ. Vui lòng chọn lại lịch khám.
            </div>
          ) : (
            <>
              {vietQrUrl && (
                <div className="flex flex-col items-center rounded-lg border border-slate-100 bg-white p-3">
                  <img
                    src={vietQrUrl}
                    alt={`Mã QR thanh toán đơn ${createdOrder.orderCode}`}
                    className="h-40 w-40 object-contain"
                  />
                  {payos.accountNumber && (
                    <p className="mt-2 text-center text-[11px] text-slate-500">
                      STK: <span className="font-semibold text-slate-800 tabular-nums">{payos.accountNumber}</span>
                      {payos.accountName ? ` • ${payos.accountName}` : ""}
                    </p>
                  )}
                </div>
              )}

              <div className="space-y-2">
                {payos.checkoutUrl && (
                  <a
                    href={payos.checkoutUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white transition hover:bg-slate-800"
                  >
                    <QrCode className="h-3.5 w-3.5" />
                    Mở cổng thanh toán PayOS
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
                  <Loader2 className="h-3 w-3 animate-spin text-slate-400" />
                  Tự động xác nhận ngay khi bạn hoàn tất chuyển khoản
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href="/login"
          onClick={onClose}
          className="inline-flex min-h-10 items-center justify-center rounded-lg bg-[var(--color-brand-dark)] px-4 py-2 text-xs font-semibold text-white transition hover:brightness-90"
        >
          Đăng nhập để đặt lịch
        </Link>
      </div>
    )
  }

  if (loadingProfiles) {
    return (
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
        Đang tải hồ sơ bệnh nhân...
      </div>
    )
  }

  if (profiles.length === 0) {
    return (
      <Link
        href="/profile/records"
        onClick={onClose}
        className="inline-flex min-h-10 items-center justify-center rounded-lg bg-[var(--color-brand-dark)] px-4 py-2 text-xs font-semibold text-white"
      >
        Tạo hồ sơ bệnh nhân để tiếp tục
      </Link>
    )
  }

  return (
    <div className="w-full space-y-2.5">
      <div>
        <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
          <UserCheck className="h-3.5 w-3.5 text-emerald-700" />
          Chọn hồ sơ khám
        </label>
        <select
          value={profileId}
          onChange={(e) => setProfileId(e.target.value)}
          disabled={submitting}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 outline-none focus:border-emerald-600"
        >
          {profiles.map((p) => (
            <option key={p.id} value={p.id}>
              {p.fullName} {p.relationshipToAccount === "SELF" ? "(Bản thân)" : ""}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p className="rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs text-rose-700">
          {error}
        </p>
      )}

      <button
        type="button"
        disabled={submitting || disabled || !profileId}
        onClick={() => void handleConfirm()}
        className="inline-flex w-full min-h-10 items-center justify-center gap-2 rounded-lg bg-[var(--color-brand-dark)] px-4 py-2 text-xs font-semibold text-white transition hover:brightness-90 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
      >
        {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
        {submitting ? "Đang giữ chỗ & tạo mã QR..." : "Xác nhận & Tạo mã thanh toán"}
      </button>
    </div>
  )
}
