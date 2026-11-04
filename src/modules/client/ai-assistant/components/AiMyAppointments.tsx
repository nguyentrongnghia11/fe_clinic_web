"use client"

import { useCallback, useEffect, useState } from 'react'
import { CalendarDays, Info, Loader2, RefreshCw } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { getMyAppointmentsAction } from '../../booking/actions/booking.actions'
import type { MyAppointment } from '../../booking/models/booking.model'
import { CancelAppointmentModal } from '../../users/components/ProfileAppointments'
import { RescheduleModal } from '../../users/components/RescheduleModal'

const labels: Record<string, string> = {
  HOLD: 'Chờ thanh toán', CONFIRMED: 'Đã xác nhận', CHECKED_IN: 'Đã tiếp nhận',
  IN_EXAMINATION: 'Đang khám', COMPLETED: 'Đã khám', CANCELLED: 'Đã hủy',
  NO_SHOW: 'Không đến', EXPIRED: 'Đã hết hạn',
}
const money = (value: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value)
const focusStyle = ' focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2'
type Action = { type: 'cancel' | 'reschedule'; item: MyAppointment }

function paymentInfo(item: MyAppointment) {
  const status = item.paymentStatus
  if (item.invoiceStatus === 'REFUNDED' || status === 'REFUNDED') return 'Đã hoàn tiền'
  if (status === 'REFUND_REQUIRED') return 'Chờ xử lý hoàn tiền'
  if (item.invoiceStatus === 'PAID' || status === 'SUCCESS' || status === 'PAID') return 'Đã thanh toán'
  if (status === 'LATE_SUCCESS' || status === 'MANUAL_REVIEW') return 'Đang đối soát'
  if (item.invoiceStatus === 'CANCELLED') return 'Hóa đơn đã hủy'
  if (status === 'FAILED') return 'Thanh toán chưa thành công'
  if (status === 'EXPIRED') return 'Đã hết hạn thanh toán'
  if (status === 'CANCELLED') return 'Giao dịch đã hủy'
  if (status === 'PENDING') return 'Chờ thanh toán'
  if (item.invoiceStatus === 'UNPAID') return 'Chưa thanh toán'
  return 'Chưa có thông tin'
}

export default function AiMyAppointments() {
  const { user, verifyToken } = useAuth()
  const [items, setItems] = useState<MyAppointment[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [action, setAction] = useState<Action | null>(null)
  const [showAll, setShowAll] = useState(false)
  const [limit, setLimit] = useState(5)
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!user) return
    setLoading(true)
    setError('')
    try {
      const result = await getMyAppointmentsAction()
      if (!result.success) throw new Error(result.error)
      setItems(result.data)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không tải được lịch hẹn. Vui lòng thử lại.')
    } finally { setLoading(false) }
  }, [user?.id])

  useEffect(() => { void load() }, [load])
  useEffect(() => {
    if (user) return
    const focus = () => { void verifyToken() }
    window.addEventListener('focus', focus)
    return () => window.removeEventListener('focus', focus)
  }, [user, verifyToken])

  function completed(text: string) {
    setAction(null)
    setMessage(text)
    void load()
  }

  if (!user) return <div className="space-y-4 text-sm">
    <h3 className="font-semibold text-slate-900">Lịch hẹn của tôi</h3>
    <p>Đăng nhập để xem, hủy hoặc đổi lịch khám của bạn và người thân.</p>
    <a href="/login" target="_blank" rel="noopener noreferrer" className="block font-semibold text-[var(--color-brand-dark)] underline">Đăng nhập trong tab mới</a>
    <button type="button" onClick={() => void verifyToken()} className="text-xs text-slate-600 underline">Tôi đã đăng nhập, tải lịch hẹn</button>
  </div>

  if (action) return <div className="space-y-3">
    {action.type === 'cancel'
      ? <CancelAppointmentModal embedded item={action.item} onClose={() => setAction(null)} onSuccess={completed} />
      : <RescheduleModal embedded item={action.item} onClose={() => setAction(null)} onSuccess={completed} />}
  </div>

  const visible = items.filter(item => showAll || ['HOLD', 'CONFIRMED', 'CHECKED_IN', 'IN_EXAMINATION'].includes(item.status))
  return <section aria-label="Lịch hẹn của tôi" className="space-y-4 text-sm">
    <div className="flex items-center justify-between gap-2">
      <h3 className="flex items-center gap-2 font-semibold text-slate-900"><CalendarDays className="h-4 w-4 text-brand" />Lịch hẹn của tôi</h3>
      <button type="button" onClick={() => void load()} disabled={loading} aria-label="Tải lại lịch hẹn" className={'rounded-lg p-2 text-[var(--color-brand-dark)] hover:bg-brand/5 disabled:opacity-40' + focusStyle}><RefreshCw className={'h-4 w-4 ' + (loading ? 'animate-spin' : '')} /></button>
    </div>
    <label className="flex items-center gap-2 text-xs text-slate-600"><input type="checkbox" checked={showAll} onChange={event => { setShowAll(event.target.checked); setLimit(5) }} className="accent-brand" />Hiện cả lịch đã khám và đã hủy</label>
    {message && <p role="status" className="border-l-2 border-brand pl-3 text-xs leading-5 text-[var(--color-brand-dark)]">{message}</p>}
    {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{error}</p>}
    {loading && <p role="status" className="flex items-center gap-2 text-xs text-slate-500"><Loader2 className="h-4 w-4 animate-spin" />Đang cập nhật lịch hẹn…</p>}
    {!loading && !error && !visible.length && <p className="border-t border-slate-200 py-5 text-slate-500">{showAll ? 'Bạn chưa có lịch hẹn nào.' : 'Không có lịch hẹn đang chờ khám. Bạn có thể bật xem cả lịch đã khám và đã hủy.'}</p>}
    {visible.slice(0, limit).map(item => {
      const payment = paymentInfo(item)
      return <article key={item.id} aria-label={`Lịch hẹn ${item.bookingCode || item.id}`} className="overflow-hidden rounded-xl border border-slate-200 bg-brand/[0.06] text-slate-800">
      <div className="space-y-1.5 p-3">
        <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
          <div className="min-w-0 flex-1">
            <h4 className="break-words text-sm font-bold text-slate-900">{item.patient.fullName}</h4>
            {!['HOLD', 'CONFIRMED'].includes(item.status) && <p className="mt-0.5 text-xs font-medium text-slate-600">{labels[item.status] || item.status}</p>}
          </div>
          <div className="max-w-full text-right">
            <p className="text-[13px] font-bold tabular-nums text-black"><span className="sr-only">Tổng thanh toán: </span>{money(item.totalAmount)}</p>
            <p className="mt-0.5 text-[11px] text-black"><span className="sr-only">Trạng thái thanh toán: </span>{payment}</p>
          </div>
        </div>
        <h5 className="break-words text-[13px] font-semibold leading-5 text-slate-900">{item.service?.name || item.healthPackage?.name || (item.specialty ? `Khám ${item.specialty}` : 'Khám theo bác sĩ')}</h5>
        <dl className="text-xs leading-5">
          <div className="flex flex-wrap gap-x-2 font-semibold text-slate-900">
            <dt className="sr-only">Ngày khám</dt>
            <dd>{item.appointmentDate ? item.appointmentDate.slice(0, 10).split('-').reverse().join('/') : 'Chưa xác định'}</dd>
            {item.startTime && <><dt className="sr-only">Giờ khám</dt><dd className="tabular-nums">· {item.startTime}{item.endTime ? `–${item.endTime}` : ''}</dd></>}
          </div>
          {item.branch && <div><dt className="sr-only">Cơ sở</dt><dd className="break-words text-slate-600">{item.branch.name}</dd></div>}
        </dl>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {item.status === 'CONFIRMED' && (item.rescheduleCount || 0) < 2 && item.scheduleSlotId && item.doctor && <button type="button" disabled={loading} onClick={() => { setMessage(''); setAction({ type: 'reschedule', item }) }} className={'min-h-8 rounded-lg bg-[var(--color-brand-dark)] px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:brightness-90 disabled:opacity-40' + focusStyle}>Đổi lịch (còn {2 - (item.rescheduleCount || 0)} lượt)</button>}
          {['HOLD', 'CONFIRMED'].includes(item.status) && <button type="button" disabled={loading} onClick={() => { setMessage(''); setAction({ type: 'cancel', item }) }} className={'min-h-8 rounded-lg bg-rose-600 px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-rose-700 disabled:opacity-40' + focusStyle}>{item.status === 'HOLD' ? 'Hủy giữ chỗ' : 'Hủy lịch'}</button>}
          <button type="button" onClick={() => setExpandedId(current => current === item.id ? null : item.id)} aria-label={expandedId === item.id ? 'Ẩn chi tiết lịch hẹn' : 'Chi tiết lịch hẹn'} aria-expanded={expandedId === item.id} aria-controls={`ai-appointment-details-${item.id}`} title={expandedId === item.id ? 'Ẩn chi tiết lịch hẹn' : 'Chi tiết lịch hẹn'} className={'ml-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--color-brand-dark)] transition hover:bg-brand/10' + focusStyle}><Info aria-hidden="true" className="h-4 w-4" /></button>
        </div>
        <div id={`ai-appointment-details-${item.id}`} hidden={expandedId !== item.id} className="text-xs leading-5 text-slate-600">
          <dl className="mt-1 space-y-0.5">
            <div className="flex flex-wrap gap-x-1"><dt>Mã hẹn:</dt><dd className="break-all">{item.bookingCode || item.id}</dd></div>
            <div className="flex flex-wrap gap-x-1"><dt>Trạng thái lịch:</dt><dd>{labels[item.status] || item.status}</dd></div>
            {item.doctor && <div className="flex flex-wrap gap-x-1"><dt>Bác sĩ:</dt><dd className="min-w-0 break-words">{item.doctor.fullName}</dd></div>}
            <div className="flex flex-wrap gap-x-1"><dt>Hình thức:</dt><dd>{item.bookingMethod?.name || 'Khám tại phòng khám'}{item.groupType === 'FAMILY' ? ' · Gia đình' : ''}</dd></div>
            {item.room?.name && <div className="flex flex-wrap gap-x-1"><dt>Phòng:</dt><dd className="break-words">{item.room.name}</dd></div>}
          </dl>
        </div>
        {item.status === 'CONFIRMED' && (item.rescheduleCount || 0) >= 2 && <p className="text-xs leading-5 text-slate-600">Đã sử dụng hết 2 lượt đổi lịch.</p>}
      </div>
    </article>})}
    {visible.length > limit && <button type="button" onClick={() => setLimit(value => value + 5)} className="w-full border-t border-slate-200 py-3 text-xs font-semibold text-[var(--color-brand-dark)]">Xem thêm lịch hẹn</button>}
  </section>
}
