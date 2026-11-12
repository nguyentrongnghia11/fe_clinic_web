"use client"

import { useId, useState, type ReactNode } from 'react'
import { Info } from 'lucide-react'

type Props = {
  title: string
  ariaLabel?: string
  subtitle?: string
  serviceName: string
  amount: number
  paymentLabel: string
  date: string | null
  startTime?: string | null
  endTime?: string | null
  branchName?: string
  actions?: ReactNode
  details?: ReactNode
  children?: ReactNode
  hideSummary?: boolean
}

export default function AppointmentSummaryCard({ title, ariaLabel, subtitle, serviceName, amount, paymentLabel,
  date, startTime, endTime, branchName, actions, details, children, hideSummary = false }: Props) {
  const [expanded, setExpanded] = useState(false)
  const detailsId = useId()

  return <article aria-label={ariaLabel || title} className="overflow-hidden rounded-2xl border border-slate-200 bg-[#28a745]/[0.06] text-slate-800">
    {!hideSummary && <div className="space-y-3 p-4">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0 flex-1">
          <h4 className="break-words text-base font-semibold text-slate-900">{title}</h4>
          {subtitle && <p className="mt-1 text-xs font-medium text-slate-600">{subtitle}</p>}
        </div>
        <div className="text-right">
          <p className="text-sm font-semibold tabular-nums text-slate-950">{amount.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })}</p>
          <p className="mt-1 text-xs text-slate-700">{paymentLabel}</p>
        </div>
      </div>
      <h5 className="break-words text-sm font-semibold leading-6 text-slate-900">{serviceName}</h5>
      <dl className="space-y-1 text-sm leading-6">
        <div className="flex flex-wrap gap-x-2 font-medium text-slate-900">
          <dt className="sr-only">Ngày khám</dt>
          <dd>{date ? date.slice(0, 10).split('-').reverse().join('/') : 'Chưa xác định'}</dd>
          {startTime && <><dt className="sr-only">Giờ khám</dt><dd className="tabular-nums">· {startTime}{endTime ? `–${endTime}` : ''}</dd></>}
        </div>
        {branchName && <div><dt className="sr-only">Cơ sở</dt><dd className="break-words text-slate-600">{branchName}</dd></div>}
      </dl>
      {(actions || details) && <div className="flex flex-wrap items-center gap-2">
        {actions}
        {details && <button type="button" onClick={() => setExpanded(value => !value)} aria-label={expanded ? 'Ẩn chi tiết lịch hẹn' : 'Chi tiết lịch hẹn'} aria-expanded={expanded} aria-controls={detailsId} title={expanded ? 'Ẩn chi tiết lịch hẹn' : 'Chi tiết lịch hẹn'} className="ml-auto flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[var(--color-brand-dark)] transition hover:bg-brand/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"><Info aria-hidden="true" className="h-4 w-4" /></button>}
      </div>}
      {details && <div id={detailsId} hidden={!expanded} className="text-xs leading-5 text-slate-600">{details}</div>}
    </div>}
    {children && <div className={"bg-white p-4 sm:p-5" + (hideSummary ? '' : ' border-t border-slate-200')}>{children}</div>}
  </article>
}
