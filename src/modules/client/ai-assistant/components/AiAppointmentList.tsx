"use client"

import { useCallback, useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { Loader2, RefreshCw } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { getMyAppointmentsAction } from '../../booking/actions/booking.actions'
import AppointmentSummaryCard from '../../booking/components/AppointmentSummaryCard'
import type { MyAppointment } from '../../booking/models/booking.model'
import { getAppointmentEligibility, useAppointmentClock } from '../../booking/hooks/useAppointmentEligibility'

const formLoading = () => <p role="status" className="text-sm text-slate-500">Đang tải biểu mẫu…</p>
const CancelForm = dynamic(() => import('../../users/components/ProfileAppointments').then(module => module.CancelAppointmentModal), { loading: formLoading })
const RescheduleForm = dynamic(() => import('../../users/components/RescheduleModal').then(module => module.RescheduleModal), { loading: formLoading })
const statuses: Record<string, string> = { HOLD: 'Chờ thanh toán', CONFIRMED: 'Đã xác nhận', CHECKED_IN: 'Đã tiếp nhận', COMPLETED: 'Đã hoàn tất', CANCELLED: 'Đã hủy', NO_SHOW: 'Không đến', EXPIRED: 'Đã hết hạn' }
const actionClass = 'min-h-9 rounded-lg px-3 py-2 text-xs font-semibold text-white transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-40'

function paymentLabel(item: MyAppointment) {
  if (item.invoiceStatus === 'REFUNDED' || item.paymentStatus === 'REFUNDED') return 'Đã hoàn tiền'
  if (item.paymentStatus === 'REFUND_REQUIRED') return 'Chờ xử lý hoàn tiền'
  if (item.invoiceStatus === 'PAID' || ['SUCCESS', 'PAID'].includes(item.paymentStatus || '')) return 'Đã thanh toán'
  if (['LATE_SUCCESS', 'MANUAL_REVIEW'].includes(item.paymentStatus || '')) return 'Đang đối soát'
  if (item.invoiceStatus === 'CANCELLED') return 'Hóa đơn đã hủy'
  return ({ FAILED: 'Thanh toán chưa thành công', EXPIRED: 'Đã hết hạn thanh toán', CANCELLED: 'Giao dịch đã hủy', PENDING: 'Chờ thanh toán' } as Record<string, string>)[item.paymentStatus || '']
    || (item.invoiceStatus === 'UNPAID' ? 'Chưa thanh toán' : 'Chưa có thông tin thanh toán')
}

export default function AiAppointmentList({ disabled = false, onCancelSuccess, onRescheduleSuccess }: {
  disabled?: boolean;
  onCancelSuccess?: (message: string) => void;
  onRescheduleSuccess?: (message: string) => void;
}) {
  const { user, verifyToken } = useAuth()
  const now = useAppointmentClock()
  const [items, setItems] = useState<MyAppointment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [showAll, setShowAll] = useState(false)
  const [limit, setLimit] = useState(5)
  const [action, setAction] = useState<{ type: 'cancel' | 'reschedule'; item: MyAppointment } | null>(null)
  const request = useRef(0)

  const load = useCallback(async () => {
    if (!user) return
    const current = ++request.current
    setLoading(true)
    setError('')
    try {
      const result = await getMyAppointmentsAction()
      if (current !== request.current) return
      if (!result.success) throw new Error(result.error)
      setItems(result.data)
    } catch (cause) {
      if (current === request.current) setError(cause instanceof Error ? cause.message : 'Không tải được lịch hẹn. Vui lòng thử lại.')
    } finally { if (current === request.current) setLoading(false) }
  }, [user?.id])

  useEffect(() => { void load(); return () => { request.current++ } }, [load])
  useEffect(() => {
    if (user) return
    const refreshAuth = () => { void verifyToken() }
    window.addEventListener('focus', refreshAuth)
    return () => window.removeEventListener('focus', refreshAuth)
  }, [user, verifyToken])

  function completed(message: string) {
    const actionType = action?.type
    setAction(null)
    if (actionType === 'cancel' && onCancelSuccess) {
      setNotice('')
      onCancelSuccess(message)
    } else if (actionType === 'reschedule' && onRescheduleSuccess) {
      setNotice('')
      onRescheduleSuccess(message)
    } else setNotice(message)
    void load()
  }

  if (!user) return <div className="mt-3 space-y-3 text-sm">
    <p className="text-slate-600">Đăng nhập để xem lịch khám của bạn và người thân ngay tại đây.</p>
    <a href="/login" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center rounded-lg bg-[var(--color-brand-dark)] px-4 py-2 font-semibold text-white">Đăng nhập trong tab mới</a>
    <button type="button" onClick={() => void verifyToken()} className="block rounded-lg px-2 py-2 text-sm text-[var(--color-brand-dark)] underline">Tôi đã đăng nhập, tải lịch hẹn</button>
  </div>

  if (action) return <div className="mt-3 rounded-xl border border-slate-200 bg-white p-4">
    {action.type === 'cancel'
      ? <CancelForm embedded item={action.item} onClose={() => setAction(null)} onSuccess={completed} />
      : <RescheduleForm embedded item={action.item} onClose={() => setAction(null)} onSuccess={completed} />}
  </div>

  const visible = items.filter(item => showAll || getAppointmentEligibility(item, now).isUpcoming)
  return <section aria-label="Lịch hẹn của tôi" className="mt-3 space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <label className="flex items-center gap-2 text-xs text-slate-600"><input type="checkbox" checked={showAll} onChange={event => { setShowAll(event.target.checked); setLimit(5) }} className="accent-brand" />Hiện cả lịch đã khám và đã hủy</label>
      <button type="button" disabled={loading || disabled} onClick={() => void load()} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 py-2 text-xs text-[var(--color-brand-dark)] hover:bg-brand/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-40"><RefreshCw aria-hidden="true" className={'h-3.5 w-3.5' + (loading ? ' animate-spin' : '')} />Tải lại</button>
    </div>
    {notice && <p role="status" className="rounded-lg bg-brand/5 p-3 text-sm text-[var(--color-brand-dark)]">{notice}</p>}
    {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
    {loading && <p role="status" className="flex items-center gap-2 text-sm text-slate-500"><Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />Đang tải lịch khám…</p>}
    {!loading && !error && !visible.length && <p className="py-4 text-sm text-slate-500">{showAll ? 'Bạn chưa có lịch hẹn nào.' : 'Chưa có lịch hẹn đang chờ khám. Bật tùy chọn trên để xem lịch đã khám hoặc đã hủy.'}</p>}
    {visible.slice(0, limit).map(item => <AppointmentSummaryCard key={item.id}
      title={item.patient.fullName} ariaLabel={`Lịch hẹn ${item.bookingCode || item.id}`}
      subtitle={!['HOLD', 'CONFIRMED'].includes(item.status) ? statuses[item.status] || item.status : undefined}
      serviceName={item.service?.name || item.healthPackage?.name || (item.specialty ? `Khám ${item.specialty}` : 'Khám theo bác sĩ')}
      amount={item.totalAmount} paymentLabel={paymentLabel(item)} date={item.appointmentDate}
      startTime={item.startTime} endTime={item.endTime} branchName={item.branch?.name}
      actions={getAppointmentEligibility(item, now).canCancel ? <>
        {getAppointmentEligibility(item, now).canReschedule && item.scheduleSlotId && item.doctor && <button type="button" disabled={disabled || loading} onClick={() => setAction({ type: 'reschedule', item })} className={actionClass + ' bg-[var(--color-brand-dark)] hover:brightness-90'}>Đổi lịch</button>}
        {getAppointmentEligibility(item, now).canCancel && <button type="button" disabled={disabled || loading} onClick={() => setAction({ type: 'cancel', item })} className={actionClass + ' bg-rose-600 hover:bg-rose-700'}>{item.status === 'HOLD' ? 'Hủy giữ chỗ' : 'Hủy lịch'}</button>}
      </> : null}
      details={<dl className="space-y-1">
        <div className="flex flex-wrap gap-x-1"><dt>Mã lịch hẹn:</dt><dd className="break-all">{item.bookingCode || item.id}</dd></div>
        <div className="flex flex-wrap gap-x-1"><dt>Trạng thái lịch:</dt><dd>{statuses[item.status] || item.status}</dd></div>
        {item.doctor && <div className="flex flex-wrap gap-x-1"><dt>Bác sĩ:</dt><dd>{item.doctor.fullName}</dd></div>}
        <div className="flex flex-wrap gap-x-1"><dt>Hình thức:</dt><dd>{item.bookingMethod?.name || 'Khám tại phòng khám'}</dd></div>
        {item.room?.name && <div className="flex flex-wrap gap-x-1"><dt>Phòng:</dt><dd>{item.room.name}</dd></div>}
      </dl>}
    />)}
    {visible.length > limit && <button type="button" onClick={() => setLimit(value => value + 5)} className="w-full rounded-lg py-3 text-sm font-medium text-[var(--color-brand-dark)] hover:bg-brand/5">Xem thêm lịch hẹn</button>}
  </section>
}
