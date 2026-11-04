"use client"

import { RefreshCw } from 'lucide-react'
import type { AiAgentChatResponse } from '../models/aiAssistant.model'

const money = (amount: number) => amount.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })

export default function AiPaymentStatusCard({ payment, onRefresh, disabled }: {
  payment: NonNullable<AiAgentChatResponse['paymentStatus']>
  onRefresh: () => void
  disabled: boolean
}) {
  const statusColor = ['CANCELLED', 'EXPIRED', 'FAILED'].includes(payment.status) ? 'text-rose-700'
    : payment.status === 'REFUND_REQUIRED' ? 'text-amber-800'
    : ['PAID', 'REFUNDED'].includes(payment.status) ? 'text-[var(--color-brand-dark)]' : 'text-slate-700';
  return <section aria-label="Kết quả kiểm tra thanh toán" className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-white p-4 text-sm">
    <p className="text-xs text-slate-500">Lịch hẹn: {payment.bookingCode || payment.appointmentId}</p>
    <p className={'font-semibold ' + statusColor}>{payment.label}</p>
    {payment.appointmentStatus === 'CANCELLED' && <p className="text-xs text-slate-600">Lịch hẹn đã bị hủy.</p>}
    {payment.invoiceTotal !== null && <p className="flex justify-between gap-2"><span>{payment.scope === 'BOOKING_ORDER' ? 'Tổng hóa đơn nhóm' : 'Tổng hóa đơn'}</span><strong>{money(payment.invoiceTotal)}</strong></p>}
    {payment.paymentAmount !== null && <p className="flex justify-between gap-2 text-xs text-slate-600"><span>Số tiền giao dịch</span><span>{money(payment.paymentAmount)}</span></p>}
    {payment.freshness === 'GATEWAY_UNAVAILABLE' && <p className="border-l-2 border-amber-400 pl-3 text-xs leading-5 text-amber-800">Chưa đồng bộ được với PayOS. Kết quả trên là trạng thái hệ thống đang ghi nhận; chưa thể kết luận giao dịch ngân hàng mới nhất.</p>}
    {payment.status === 'REFUND_REQUIRED' && <p className="text-xs text-amber-800">Yêu cầu đã được ghi nhận, chưa xác nhận tiền đã được hoàn.</p>}
    <p className="text-xs text-slate-400">Kiểm tra lúc {new Date(payment.checkedAt).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}</p>
    <button type="button" disabled={disabled} onClick={onRefresh} className="flex items-center gap-2 rounded-xl bg-brand/5 px-3 py-2 text-xs font-semibold text-[var(--color-brand-dark)] disabled:opacity-40"><RefreshCw className="h-3.5 w-3.5" />Kiểm tra lại</button>
  </section>
}
