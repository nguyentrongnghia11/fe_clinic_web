"use client"

import React, { useEffect, useState, useTransition } from "react"
import { Tag, Check, X, ChevronDown, ChevronUp, Loader2, Sparkles } from "lucide-react"
import { getAvailableVouchersAction, validateVoucherAction } from "../actions/booking.actions"
import type { VoucherItem } from "../services/bookingService"
import { money } from "../utils/bookingHelpers"

export interface AppliedVoucherState {
  code: string
  discountAmount: number
  name?: string
}

interface VoucherInputSectionProps {
  subtotal: number
  appliedVoucher: AppliedVoucherState | null
  onApplyVoucher: (voucher: AppliedVoucherState | null) => void
}

export default function VoucherInputSection({
  subtotal,
  appliedVoucher,
  onApplyVoucher,
}: VoucherInputSectionProps) {
  const [inputCode, setInputCode] = useState("")
  const [errorMsg, setErrorMsg] = useState("")
  const [successMsg, setSuccessMsg] = useState("")
  const [isPending, startTransition] = useTransition()
  const [availableVouchers, setAvailableVouchers] = useState<VoucherItem[]>([])
  const [showVoucherList, setShowVoucherList] = useState(false)
  const [loadingVouchers, setLoadingVouchers] = useState(false)

  // Load available vouchers on mount
  useEffect(() => {
    let isMounted = true
    setLoadingVouchers(true)
    getAvailableVouchersAction().then((res) => {
      if (isMounted) {
        setLoadingVouchers(false)
        if (res.success && Array.isArray(res.data)) {
          setAvailableVouchers(res.data)
        }
      }
    })
    return () => {
      isMounted = false
    }
  }, [])

  const handleApply = (codeToApply?: string) => {
    const code = (codeToApply || inputCode).trim().toUpperCase()
    if (!code) {
      setErrorMsg("Vui lòng nhập mã ưu đãi")
      return
    }
    setErrorMsg("")
    setSuccessMsg("")

    startTransition(async () => {
      const res = await validateVoucherAction(code, subtotal)
      if (!res.success) {
        setErrorMsg(res.error)
        return
      }
      onApplyVoucher({
        code: res.data.voucher.code,
        discountAmount: res.data.discountAmount,
        name: res.data.voucher.name,
      })
      setSuccessMsg(res.data.message)
      setInputCode("")
    })
  }

  const handleRemove = () => {
    onApplyVoucher(null)
    setSuccessMsg("")
    setErrorMsg("")
    setInputCode("")
  }

  return (
    <div className="rounded-xl border border-emerald-600/20 bg-emerald-50/40 p-3.5 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
          <Tag className="h-3.5 w-3.5 text-emerald-600" />
          <span>Mã ưu đãi / Voucher</span>
        </div>
        {availableVouchers.length > 0 && (
          <button
            type="button"
            onClick={() => setShowVoucherList((prev) => !prev)}
            className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 transition cursor-pointer"
          >
            <span>{availableVouchers.length} mã khả dụng</span>
            {showVoucherList ? (
              <ChevronUp className="h-3 w-3" />
            ) : (
              <ChevronDown className="h-3 w-3" />
            )}
          </button>
        )}
      </div>

      {appliedVoucher ? (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-emerald-300 bg-white px-3 py-2 text-xs shadow-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="grid h-6 w-6 place-items-center rounded bg-emerald-100 text-emerald-800 shrink-0">
              <Check className="h-3.5 w-3.5" />
            </span>
            <div className="min-w-0">
              <p className="font-bold text-emerald-950 truncate">
                {appliedVoucher.code}{" "}
                <span className="font-normal text-emerald-700">
                  (-{money(appliedVoucher.discountAmount)})
                </span>
              </p>
              {appliedVoucher.name && (
                <p className="text-[11px] text-slate-500 truncate">{appliedVoucher.name}</p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={handleRemove}
            title="Gỡ mã giảm giá"
            className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex gap-1.5">
            <input
              type="text"
              value={inputCode}
              onChange={(e) => setInputCode(e.target.value.toUpperCase())}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault()
                  handleApply()
                }
              }}
              placeholder="Nhập mã (VD: CHAOBANMOI)"
              className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs uppercase tracking-wider font-semibold text-slate-900 placeholder:normal-case placeholder:font-normal placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
            <button
              type="button"
              onClick={() => handleApply()}
              disabled={isPending || !inputCode.trim()}
              className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center gap-1 shrink-0 cursor-pointer"
            >
              {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Áp dụng</span>
            </button>
          </div>

          {errorMsg && (
            <p className="text-[11px] font-medium text-rose-600 animate-fadeIn">{errorMsg}</p>
          )}
          {successMsg && (
            <p className="text-[11px] font-medium text-emerald-700 animate-fadeIn">{successMsg}</p>
          )}
        </div>
      )}

      {/* Available Vouchers Drawer */}
      {showVoucherList && (
        <div className="pt-2 border-t border-emerald-600/15 space-y-2 max-h-48 overflow-y-auto">
          <p className="text-[11px] font-semibold text-emerald-950 flex items-center gap-1">
            <Sparkles className="h-3 w-3 text-amber-500" />
            <span>Mã ưu đãi có thể dùng:</span>
          </p>
          {loadingVouchers ? (
            <div className="flex items-center justify-center py-2 text-xs text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin mr-1" /> Đang tải mã...
            </div>
          ) : availableVouchers.length === 0 ? (
            <p className="text-xs text-slate-400 py-1">Hiện chưa có thêm mã ưu đãi nào.</p>
          ) : (
            availableVouchers.map((v) => {
              const isCurrent = appliedVoucher?.code === v.code
              const isEligible = !v.minOrderValue || subtotal >= v.minOrderValue
              return (
                <div
                  key={v.id}
                  className={`flex items-center justify-between gap-2 p-2 rounded-lg border text-xs transition ${
                    isCurrent
                      ? "border-emerald-400 bg-emerald-50"
                      : "border-slate-200 bg-white hover:border-emerald-300"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-emerald-900 uppercase tracking-wide">
                        {v.code}
                      </span>
                      <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">
                        {v.discountType === "PERCENTAGE"
                          ? `Giảm ${v.discountValue}%`
                          : `Giảm ${money(v.discountValue)}`}
                      </span>
                    </div>
                    {v.description && (
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">{v.description}</p>
                    )}
                    {v.minOrderValue > 0 && (
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        Đơn tối thiểu: {money(v.minOrderValue)}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (isCurrent) handleRemove()
                      else handleApply(v.code)
                    }}
                    disabled={!isEligible}
                    className={`px-2.5 py-1 rounded text-[11px] font-bold shrink-0 transition cursor-pointer ${
                      isCurrent
                        ? "bg-slate-100 text-slate-700 hover:bg-rose-50 hover:text-rose-600"
                        : isEligible
                        ? "bg-emerald-600 text-white hover:bg-emerald-700 shadow-2xs"
                        : "bg-slate-100 text-slate-400 cursor-not-allowed"
                    }`}
                  >
                    {isCurrent ? "Bỏ chọn" : isEligible ? "Dùng ngay" : "Chưa đủ ĐK"}
                  </button>
                </div>
              )
            })
          )}
        </div>
      )}
    </div>
  )
}
