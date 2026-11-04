"use client"

import { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import Link from 'next/link'
import { CheckCircle2, Loader2, UserPlus } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { usePatientProfiles } from '../../booking/hooks/usePatientProfiles'
import Step3NewProfileForm from '../../booking/components/steps/step3/Step3NewProfileForm'
import type { AiAgentBookingProposal } from '../models/aiAssistant.model'
import { bookingMethodLabels, type AiBookingQuote, type AiBookingState, type AiPaymentCard } from '../models/aiBooking.model'
import { cancelAiBooking, confirmAiBooking, createAiPayment, getAiBookingState, prepareAiBooking } from '../services/aiChatService'

const money = (value: number) => value.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })
const button = 'w-full rounded-lg bg-brand px-4 py-3 text-sm font-semibold text-white transition hover:bg-[var(--color-brand-dark)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-40'
const errorMessage = (error: unknown) => axios.isAxiosError(error)
  ? String(error.response?.data?.message || 'Chưa thể thực hiện. Vui lòng thử lại.')
  : error instanceof Error ? error.message : 'Chưa thể thực hiện. Vui lòng thử lại.'
const terminal = (state: AiBookingState) => ['SUCCESS', 'REFUND_REQUIRED', 'REFUNDED', 'CANCELLED', 'FAILED'].includes(state.status.paymentStatus || '')
  || state.status.status !== 'HOLD'

export default function AiBookingCheckout({ sessionId, proposal, onBooked, onBusyChange }: {
  sessionId: string; proposal?: AiAgentBookingProposal; onBooked: () => void; onBusyChange: (busy: boolean) => void
}) {
  const { user, verifyToken } = useAuth()
  const [error, setError] = useState('')
  const [syncError, setSyncError] = useState('')
  const [pending, setPending] = useState(false)
  const [quote, setQuote] = useState<AiBookingQuote | null>(null)
  const [state, setState] = useState<AiBookingState | null>(null)
  const [payment, setPayment] = useState<AiPaymentCard | null>(null)
  const [voucher, setVoucher] = useState('')
  const [acknowledged, setAcknowledged] = useState(false)
  const [now, setNow] = useState(Date.now())
  const busy = useRef(false)
  const profiles = usePatientProfiles({ isAuthenticated: !!user, setError, handleActionError: setError })
  const callback = useRef(onBooked)
  callback.current = onBooked

  useEffect(() => {
    const focus = () => { if (!user) void verifyToken() }
    window.addEventListener('focus', focus)
    return () => window.removeEventListener('focus', focus)
  }, [user, verifyToken])

  useEffect(() => { setQuote(null); setAcknowledged(false) }, [profiles.selectedProfileId, voucher, proposal?.id])

  useEffect(() => {
    if (!user) return
    let disposed = false
    let polling = false
    async function refresh() {
      if (disposed || polling || document.hidden) return
      polling = true
      try {
        const result = await getAiBookingState(sessionId)
        if (!disposed) setSyncError('')
        if (!disposed && result) {
          setState(result)
          callback.current()
        }
      } catch (cause) { if (!disposed) setSyncError(errorMessage(cause)) }
      finally { polling = false }
    }
    void refresh()
    const interval = window.setInterval(() => {
      if (!state || !terminal(state)) void refresh()
    }, 4000)
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('focus', refresh)
    return () => {
      disposed = true
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [user?.id, sessionId, state?.status.status, state?.status.paymentStatus])

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(interval)
  }, [])

  async function run(action: () => Promise<void>) {
    if (busy.current) return
    busy.current = true
    setPending(true)
    onBusyChange(true)
    setError('')
    try { await action() } catch (cause) { setError(errorMessage(cause)) }
    finally { busy.current = false; setPending(false); onBusyChange(false) }
  }

  async function confirm() {
    if (!quote || !acknowledged) return
    const receipt = await confirmAiBooking(sessionId, quote.quoteId, quote.proposal.bookingMethodCode)
    setState({ booking: receipt, status: { status: 'HOLD', paymentStatus: 'PENDING' } })
    callback.current()
    // Keep the receipt even if PayOS fails so retry never creates another appointment.
    setPayment(await createAiPayment(sessionId))
  }

  const waiting = state?.status.status === 'HOLD' && state.status.paymentStatus === 'PENDING'
  const seconds = state ? Math.max(0, Math.ceil((Date.parse(state.booking.holdExpiresAt) - now) / 1000)) : 0
  const paid = state?.status.paymentStatus === 'SUCCESS' && state.status.status !== 'CANCELLED'
  const refund = state && ['REFUND_REQUIRED', 'REFUNDED'].includes(state.status.paymentStatus || '')

  if (!user) return (
    <div className="mt-4 space-y-3 border-t border-slate-200 pt-4 text-sm">
      {proposal && <p className="flex items-center justify-between gap-3"><span className="text-xs text-slate-500">Phí khám dự kiến</span><strong className="text-[var(--color-brand-dark)]">{money(proposal.fee)}</strong></p>}
      <p>Đăng nhập để chọn hồ sơ và thanh toán ngay tại đây. Lịch đang chọn được giữ lại trong cuộc trò chuyện.</p>
      <a href="/login" target="_blank" rel="noopener noreferrer" className="font-semibold text-[var(--color-brand-dark)] underline">Đăng nhập trong tab mới</a>
      <button type="button" onClick={() => void verifyToken()} className="block text-xs text-slate-600 underline">Tôi đã đăng nhập, tiếp tục</button>
    </div>
  )

  return (
    <section aria-label="Xác nhận và thanh toán lịch khám" className={state ? 'space-y-4 text-sm' : 'mt-4 space-y-4 border-t border-slate-200 pt-4 text-sm'}>
      {state ? <>
        <p className="font-semibold text-slate-900">{state.booking.patientName} · {bookingMethodLabels[state.booking.proposal.bookingMethodCode]}</p>
        <p>{state.booking.proposal.doctorName} · {state.booking.proposal.branchName}</p>
        <p>{state.booking.proposal.date} · {state.booking.proposal.startTime}–{state.booking.proposal.endTime}</p>
        <p>Tổng chi phí khám: <strong>{money(state.booking.totalAmount)}</strong></p>
        {paid ? <div role="status" className="space-y-3 border-l-2 border-brand pl-3 text-[var(--color-brand-dark)]">
          <p className="flex items-center gap-2 font-semibold"><CheckCircle2 className="h-5 w-5" />Thanh toán thành công</p>
          <p>Mã lịch hẹn: {state.status.bookingCode || state.booking.appointmentId}</p>
          <Link href={`/thanh-toan/ket-qua?appointmentId=${state.booking.appointmentId}`} className="font-semibold underline">Xem vé hẹn</Link>
        </div> : refund ? <p role="status" className="border-l-2 border-amber-400 pl-3 leading-6 text-amber-800">{state.status.paymentStatus === 'REFUNDED' ? 'Giao dịch đã được hoàn tiền.' : 'Đã ghi nhận thanh toán nhưng lịch không còn hiệu lực. Giao dịch cần được xử lý hoàn tiền; vui lòng liên hệ phòng khám.'}</p>
          : waiting ? <>
            <p role="status" className="border-l-2 border-amber-400 pl-3 text-amber-800">{seconds > 0 ? `Đang giữ chỗ · ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')} còn lại` : 'Đã hết thời gian trên đồng hồ. Đang kiểm tra trạng thái với hệ thống; vui lòng không chuyển thêm tiền.'}</p>
            {payment && seconds > 0 ? <>
              {payment.demo && <p className="text-xs leading-5 text-amber-800">Thanh toán demo: QR thu {money(payment.amount)}. Chi phí khám thực tế ở trên là {money(state.booking.totalAmount)}.</p>}
              <p className="text-center font-semibold">Số tiền chuyển khoản: {money(payment.amount)}</p>
              <img src={payment.qrImageDataUrl} width={280} height={280} alt="Mã VietQR thanh toán lịch khám" className="mx-auto h-auto max-w-full rounded-xl" />
              <div className="space-y-1 break-words text-xs text-slate-600"><p>Tài khoản: {payment.accountNumber} · {payment.accountName}</p><p>Nội dung: {payment.description}</p></div>
              <a href={payment.checkoutUrl} target="_blank" rel="noopener noreferrer" className={button + ' block text-center'}>Mở trang thanh toán</a>
              <p className="text-xs text-slate-500">Kết quả tự cập nhật sau khi hệ thống xác nhận nhận tiền.</p>
            </> : seconds > 0 && <button type="button" disabled={pending} className={button} onClick={() => void run(async () => setPayment(await createAiPayment(sessionId)))}>Hiển thị / thử lại mã thanh toán</button>}
            <button type="button" disabled={pending} className="text-xs text-rose-700 underline disabled:opacity-40" onClick={() => void run(async () => { setState(await cancelAiBooking(sessionId)); setPayment(null) })}>Hủy giữ chỗ</button>
          </> : <p role="status" className="border-t border-slate-200 pt-3 text-slate-600">{state.status.status === 'CANCELLED' ? 'Lịch đã hủy hoặc hết hạn giữ chỗ. Bạn có thể mở cuộc trò chuyện mới để chọn lại lịch.' : 'Giao dịch đã kết thúc. Vui lòng xem chi tiết lịch hẹn để kiểm tra trạng thái.'}</p>}
      </> : proposal && <>
        {quote ? <>
          <p>Người bệnh: <strong>{quote.patientName}</strong></p>
          <dl className="space-y-2"><div className="flex justify-between"><dt>Phí khám</dt><dd>{money(quote.subtotal)}</dd></div><div className="flex justify-between"><dt>Phí dịch vụ</dt><dd>{money(quote.serviceFee)}</dd></div><div className="flex justify-between"><dt>Giảm giá</dt><dd>{money(quote.discountAmount)}</dd></div><div className="flex justify-between border-t pt-2 font-semibold"><dt>Tổng thanh toán</dt><dd>{money(quote.totalAmount)}</dd></div></dl>
          <label className="flex items-start gap-2 text-xs leading-5"><input type="checkbox" checked={acknowledged} onChange={event => setAcknowledged(event.target.checked)} className="mt-1 accent-brand" />Tôi xác nhận đúng người bệnh, lịch khám và hình thức {bookingMethodLabels[quote.proposal.bookingMethodCode]?.toLowerCase()}.</label>
          <button type="button" disabled={pending || !acknowledged || Date.parse(quote.expiresAt) <= now} className={button} onClick={() => void run(confirm)}>Xác nhận & tạo mã thanh toán</button>
          {Date.parse(quote.expiresAt) <= now && <p className="text-xs text-amber-700">Thông tin xác nhận đã hết hạn. Vui lòng bấm kiểm tra lại thông tin bên dưới.</p>}
          <button type="button" disabled={pending} onClick={() => { setQuote(null); setAcknowledged(false) }} className="text-xs text-slate-600 underline">Chỉnh sửa / kiểm tra lại thông tin</button>
          <p className="text-xs text-slate-500">Chỗ được giữ sau khi xác nhận. Thanh toán bằng PayOS / VietQR.</p>
        </> : <>
          <p className="flex items-center justify-between gap-3"><span className="text-xs text-slate-500">Phí khám dự kiến</span><strong className="text-[var(--color-brand-dark)]">{money(proposal.fee)}</strong></p>
          <label className="block space-y-2"><span>Chọn hồ sơ người bệnh</span><select value={profiles.selectedProfileId} disabled={pending || profiles.loadingProfiles} onChange={event => profiles.setSelectedProfileId(event.target.value)} className="w-full rounded-xl border border-slate-200 p-3"><option value="">{profiles.loadingProfiles ? 'Đang tải hồ sơ…' : 'Chọn hồ sơ'}</option>{profiles.profiles.map(profile => <option key={profile.id} value={profile.id}>{profile.fullName} · {profile.dateOfBirth.slice(0, 10)}</option>)}</select></label>
          <button type="button" onClick={() => profiles.setShowNewProfile(!profiles.showNewProfile)} className="flex items-center gap-2 text-xs font-medium text-[var(--color-brand-dark)]"><UserPlus className="h-4 w-4" />Thêm hồ sơ mới</button>
          {profiles.showNewProfile && <Step3NewProfileForm newProfile={profiles.newProfile} setNewProfile={profiles.setNewProfile} createProfile={() => profiles.createProfile()} onCancel={() => profiles.setShowNewProfile(false)} pending={profiles.creatingProfile} handleScannedDocument={profiles.handleScannedDocument} provincesList={profiles.provincesList} wardsList={profiles.wardsList} handleProvinceChange={profiles.handleProvinceChange} handleWardChange={profiles.handleWardChange} />}
          <label className="block space-y-2"><span>Mã ưu đãi (nếu có)</span><input value={voucher} maxLength={50} onChange={event => setVoucher(event.target.value)} className="w-full rounded-xl border border-slate-200 p-3" /></label>
          <button type="button" className={button} disabled={pending || !profiles.selectedProfileId || profiles.creatingProfile} onClick={() => void run(async () => setQuote(await prepareAiBooking(sessionId, proposal.id, profiles.selectedProfileId, voucher.trim())))}>Kiểm tra & xác nhận thông tin</button>
        </>}
      </>}
      {pending && <p role="status" className="flex items-center gap-2 text-xs text-slate-500"><Loader2 className="h-4 w-4 animate-spin" />Đang xử lý…</p>}
      {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{error}</p>}
      {syncError && <p role="status" className="text-xs text-amber-700">Chưa cập nhật được trạng thái: {syncError}</p>}
    </section>
  )
}
