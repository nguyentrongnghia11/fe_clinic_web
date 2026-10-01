"use client"

import React, { useState, useEffect, useRef } from "react"
import {
  X,
  QrCode,
  Copy,
  Check,
  Loader2,
  Clock,
  ExternalLink,
  ShieldCheck,
  Zap,
  Building2,
} from "lucide-react"
import { BarcodeFormat, QRCodeWriter } from "@zxing/library"
import type { PayosPaymentResult } from "../../services/bookingService"
import { getPaymentStatusAction, simulatePaymentAction } from "../../actions/booking.actions"
import { money } from "../../utils/bookingHelpers"

export interface PayosPaymentQrModalProps {
  isOpen: boolean
  onClose: () => void
  payosData: PayosPaymentResult | null
  appointmentId: string
  totalAmount: number
  paymentId?: string
}

function VietQrSvg({ value }: { value: string }) {
  if (!value) return null
  try {
    const matrix = new QRCodeWriter().encode(value, BarcodeFormat.QR_CODE, 33, 33, new Map())
    const quietZone = 2
    const cells: React.ReactNode[] = []
    for (let y = 0; y < matrix.getHeight(); y += 1) {
      for (let x = 0; x < matrix.getWidth(); x += 1) {
        if (matrix.get(x, y)) {
          cells.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />)
        }
      }
    }
    return (
      <svg
        aria-label="Mã QR VietQR PayOS"
        role="img"
        viewBox={`${-quietZone} ${-quietZone} ${matrix.getWidth() + quietZone * 2} ${matrix.getHeight() + quietZone * 2}`}
        className="aspect-square w-full h-full bg-white text-slate-950"
        shapeRendering="crispEdges"
      >
        <rect
          x={-quietZone}
          y={-quietZone}
          width={matrix.getWidth() + quietZone * 2}
          height={matrix.getHeight() + quietZone * 2}
          fill="white"
        />
        <g fill="currentColor">{cells}</g>
      </svg>
    )
  } catch {
    return (
      <div className="flex flex-col items-center justify-center p-6 text-center text-xs text-slate-400">
        <QrCode className="w-12 h-12 text-slate-300 mb-2" />
        <span>Không thể tạo mã QR. Vui lòng chuyển khoản theo thông tin bên dưới.</span>
      </div>
    )
  }
}

export default function PayosPaymentQrModal({
  isOpen,
  onClose,
  payosData,
  appointmentId,
  totalAmount,
  paymentId,
}: PayosPaymentQrModalProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null)
  const [secondsLeft, setSecondsLeft] = useState(600) // 10 phút đếm ngược
  const [isPaid, setIsPaid] = useState(false)
  const [simulating, setSimulating] = useState(false)
  const pollTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const copyToClipboard = (text: string, field: string) => {
    if (!text) return
    navigator.clipboard.writeText(text)
    setCopiedField(field)
    setTimeout(() => setCopiedField(null), 2000)
  }

  // 1. Đồng hồ đếm ngược 10 phút
  useEffect(() => {
    if (!isOpen) return
    setSecondsLeft(600)
    setIsPaid(false)

    const countdown = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(countdown)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(countdown)
  }, [isOpen])

  // 2. Tự động kiểm tra trạng thái thanh toán (Polling mỗi 2.5s)
  useEffect(() => {
    if (!isOpen || !appointmentId || isPaid) return

    const checkStatus = async () => {
      try {
        const res = await getPaymentStatusAction(appointmentId)
        if (res.success && res.data) {
          const isSuccess =
            res.data.paymentStatus === "SUCCESS" ||
            res.data.status === "CONFIRMED" ||
            (res.data.status as any) === "PAID"
          if (isSuccess) {
            setIsPaid(true)
            if (pollTimerRef.current) clearInterval(pollTimerRef.current)
            setTimeout(() => {
              window.location.assign(`/thanh-toan/ket-qua?appointmentId=${appointmentId}`)
            }, 1200)
          }
        }
      } catch {
        // bỏ qua lỗi polling mạng
      }
    }

    pollTimerRef.current = setInterval(checkStatus, 2500)
    return () => {
      if (pollTimerRef.current) clearInterval(pollTimerRef.current)
    }
  }, [isOpen, appointmentId, isPaid])

  // 3. Xử lý xác nhận thanh toán Demo (mô phỏng)
  const handleQuickDemoPay = async () => {
    setSimulating(true)
    try {
      const targetId = paymentId || appointmentId
      const simRes = await simulatePaymentAction(targetId)
      if (simRes.success) {
        setIsPaid(true)
        setTimeout(() => {
          window.location.assign(`/thanh-toan/ket-qua?appointmentId=${appointmentId}`)
        }, 1000)
      }
    } finally {
      setSimulating(false)
    }
  }

  if (!isOpen || !payosData) return null

  const minutes = Math.floor(secondsLeft / 60)
  const seconds = secondsLeft % 60
  const formattedTime = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`

  const displayAmount = payosData.amount || totalAmount
  const descriptionText = payosData.description || `KHAM ${payosData.orderCode}`

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-4 sm:p-6 border border-slate-100 relative my-auto animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-200/80">
              <QrCode className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-tight">
                Quét mã VietQR để thanh toán
              </h3>
              <p className="text-[11px] text-slate-500">
                Tự động xác nhận giao dịch qua mọi ứng dụng ngân hàng & ví điện tử
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition cursor-pointer"
            title="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* THÔNG BÁO THÀNH CÔNG NẾU ĐÃ THANH TOÁN */}
        {isPaid ? (
          <div className="py-12 text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center animate-bounce">
              <Check className="w-8 h-8 stroke-[3]" />
            </div>
            <h4 className="text-lg font-black text-slate-900">Thanh toán thành công!</h4>
            <p className="text-xs text-slate-500 max-w-xs mx-auto">
              Hệ thống đang chuyển bạn đến trang nhận Phiếu khám bệnh điện tử...
            </p>
            <Loader2 className="w-5 h-5 text-emerald-600 animate-spin mx-auto mt-2" />
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {/* ĐỒNG HỒ ĐẾM NGƯỢC */}
            <div className="flex items-center justify-between bg-emerald-50/80 px-3.5 py-2 rounded-lg border border-emerald-200/70 text-xs">
              <div className="flex items-center gap-1.5 text-emerald-900 font-semibold">
                <Clock className="w-3.5 h-3.5 text-emerald-700" />
                <span>Mã QR có hiệu lực trong:</span>
              </div>
              <span className="font-mono font-bold text-emerald-800 bg-white px-2 py-0.5 rounded border border-emerald-200 shadow-2xs">
                {formattedTime}
              </span>
            </div>

            {/* KHUNG MÃ QR & LOGO VIETQR */}
            <div className="flex flex-col sm:flex-row items-center gap-4 bg-slate-50/70 p-3 sm:p-4 rounded-xl border border-slate-200/80">
              {/* KHỐI QR */}
              <div className="w-44 h-44 sm:w-48 sm:h-48 bg-white p-2.5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-center shrink-0">
                <VietQrSvg value={payosData.qrCode} />
              </div>

              {/* THÔNG TIN NHANH */}
              <div className="flex-1 min-w-0 space-y-2 w-full text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                    Số tiền thanh toán
                  </span>
                  <span className="text-lg font-black text-emerald-700 block mt-0.5">
                    {money(displayAmount)}
                  </span>
                  {displayAmount === 1000 && (
                    <span className="inline-block mt-0.5 text-[9px] font-bold text-amber-800 bg-amber-100 px-1.5 py-0.2 rounded border border-amber-200">
                      Chế độ Test/Demo (1.000đ)
                    </span>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-200/70 space-y-1.5">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-slate-500">Mã đơn hàng:</span>
                    <span className="font-mono font-bold text-slate-800">#{payosData.orderCode}</span>
                  </div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-slate-500">Nội dung CK:</span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(descriptionText, "desc")}
                      className="font-mono font-extrabold text-slate-900 bg-white px-1.5 py-0.5 rounded border border-slate-200 flex items-center gap-1 hover:border-emerald-500 transition cursor-pointer"
                      title="Bấm để sao chép"
                    >
                      <span>{descriptionText}</span>
                      {copiedField === "desc" ? (
                        <Check className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <Copy className="w-3 h-3 text-slate-400" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-1 text-[11px] text-slate-500 pt-1">
                  <Loader2 className="w-3 h-3 text-emerald-600 animate-spin shrink-0" />
                  <span>Đang chờ bạn quét mã và chuyển khoản...</span>
                </div>
              </div>
            </div>

            {/* THÔNG TIN TÀI KHOẢN CHI TIẾT (Nếu chuyển khoản thủ công) */}
            {payosData.accountNumber && (
              <div className="bg-white rounded-lg border border-slate-200 p-3 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5 text-slate-400" />
                    Chủ tài khoản:
                  </span>
                  <span className="font-bold text-slate-800">{payosData.accountName || "PHONG KHAM VITACARE"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Số tài khoản:</span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(payosData.accountNumber || "", "acc")}
                    className="font-mono font-bold text-slate-900 flex items-center gap-1 hover:text-emerald-700 cursor-pointer"
                  >
                    <span>{payosData.accountNumber}</span>
                    {copiedField === "acc" ? (
                      <Check className="w-3 h-3 text-emerald-600" />
                    ) : (
                      <Copy className="w-3 h-3 text-slate-400" />
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* NÚT THAO TÁC / TIỆN ÍCH */}
            <div className="pt-2 flex flex-col sm:flex-row items-center gap-2">
              {payosData.checkoutUrl && (
                <a
                  href={payosData.checkoutUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold transition"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Mở trang thanh toán PayOS</span>
                </a>
              )}

              <button
                type="button"
                disabled={simulating}
                onClick={handleQuickDemoPay}
                className="w-full sm:flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow-xs transition disabled:opacity-50 cursor-pointer"
              >
                {simulating ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Zap className="w-3.5 h-3.5" />
                )}
                <span>⚡ Xác nhận thanh toán Demo</span>
              </button>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-400 pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Giao dịch được bảo mật & mã hóa qua cổng PayOS (VietQR Napas 247)</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
