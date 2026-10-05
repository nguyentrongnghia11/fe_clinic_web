"use client"

import React from "react"
import Link from "next/link"
import { useBookingWizardContext } from "@/modules/client/booking/context/BookingWizardContext"
import { QrCode } from "lucide-react"

export default function Step6PaymentRedirect() {
    const { ticket, pending, retryPayosPayment, handleSimulatePayment } = useBookingWizardContext()

    return (
        <section className="py-10 text-center">
            <div className="mx-auto grid h-20 w-20 place-items-center rounded-2xl bg-emerald-100 text-emerald-700 shadow-sm">
                <QrCode className="w-10 h-10 stroke-[2.2]" />
            </div>
            <h1 className="mt-6 text-3xl font-bold text-slate-900">Đang chuyển đến cổng VietQR PayOS</h1>
            <p className="mt-2 text-slate-500 max-w-md mx-auto">
                Lịch được giữ tối đa 10 phút và sẽ tự động xác nhận ngay khi bạn hoàn tất chuyển khoản.
            </p>
            <div className="mx-auto mt-7 max-w-lg rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
                <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">Mã lịch hẹn tạm</p>
                <p className="mt-2 break-all font-mono text-sm font-black text-slate-900">{ticket}</p>
            </div>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link href="/" className="rounded-lg bg-slate-100 px-6 py-3 font-semibold text-slate-700 hover:bg-slate-200 transition">
                    Trang chủ
                </Link>
                {ticket && (
                    <button
                        type="button"
                        disabled={pending}
                        onClick={retryPayosPayment}
                        className="rounded-lg bg-emerald-700 hover:bg-emerald-800 px-6 py-3 font-bold text-white disabled:opacity-60 cursor-pointer transition shadow-sm"
                    >
                        {pending ? "Đang kết nối..." : "Mở cổng PayOS (VietQR)"}
                    </button>
                )}
                <button
                    type="button"
                    disabled={pending}
                    onClick={handleSimulatePayment}
                    className="rounded-lg bg-amber-500 hover:bg-amber-600 px-6 py-3 font-bold text-white shadow-md transition disabled:opacity-60 cursor-pointer"
                >
                    {pending ? "Đang xử lý..." : "⚡ Xác nhận thanh toán Demo (Tức thì)"}
                </button>
            </div>
        </section>
    )
}
