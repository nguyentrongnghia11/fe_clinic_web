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
  const detailsButton = details ? <button type="button" onClick={() => setExpanded(value => !value)} aria-label={expanded ? 'Ẩn chi tiết lịch hẹn' : 'Chi tiết lịch hẹn'} aria-expanded={expanded} aria-controls={detailsId} title={expanded ? 'Ẩn chi tiết lịch hẹn' : 'Chi tiết lịch hẹn'} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[var(--color-brand-dark)] transition hover:bg-brand/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"><Info aria-hidden="true" className="h-4 w-4" /></button> : null

  return <article aria-label={ariaLabel || title} className="overflow-hidden rounded-2xl border border-slate-200 bg-[#28a745]/[0.06] text-slate-800">
    {!hideSummary && <div className="space-y-2 p-3 sm:p-4">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <h4 className="break-words text-sm font-semibold leading-5 text-slate-900">{title}</h4>
            {subtitle && <p className="text-xs font-medium text-slate-600">{subtitle}</p>}
          </div>
          <h5 className="break-words text-sm font-semibold leading-5 text-slate-900">{serviceName}</h5>
        </div>
        <div className="max-w-[9rem] text-right">
          <p className="whitespace-nowrap text-sm font-semibold leading-5 tabular-nums text-slate-950">{amount.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })}</p>
          <p className="mt-1 text-xs leading-4 text-slate-600">{paymentLabel}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <dl className="flex min-w-0 flex-1 flex-wrap gap-x-4 gap-y-1 text-xs leading-5">
          <div className="flex flex-wrap gap-x-1.5 font-medium text-slate-800">
            <dt className="sr-only">Ngày khám</dt>
            <dd className="whitespace-nowrap">{date ? date.slice(0, 10).split('-').reverse().join('/') : 'Chưa xác định'}</dd>
            {startTime && <><dt className="sr-only">Giờ khám</dt><dd className="whitespace-nowrap tabular-nums">· {startTime}{endTime ? `–${endTime}` : ''}</dd></>}
          </div>
          {branchName && <div className="min-w-0"><dt className="sr-only">Cơ sở</dt><dd className="break-words text-slate-600">{branchName}</dd></div>}
        </dl>
        {!actions && detailsButton}
      </div>
      {actions && <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2">{actions}</div>
        {detailsButton}
      </div>}
      {details && <div id={detailsId} hidden={!expanded} className="text-xs leading-5 text-slate-600">{details}</div>}
    </div>}
    {children && <div className={"bg-white p-4 sm:p-5" + (hideSummary ? '' : ' border-t border-slate-200')}>{children}</div>}
  </article>
}
