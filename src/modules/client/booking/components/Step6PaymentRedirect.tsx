"use client"

import React from "react"
import Link from "next/link"
import { useBookingWizardContext } from "@/modules/client/booking/context/BookingWizardContext"

export default function Step6PaymentRedirect() {
    const { ticket, paymentId, pending, retryMomoPayment, handleSimulatePayment } = useBookingWizardContext()

    return (
        <section className="py-10 text-center">
            <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-pink-100 text-2xl font-black text-[#a50064]">
                MoMo
            </div>
            <h1 className="mt-6 text-3xl font-bold">Đang chuyển đến MoMo</h1>
            <p className="mt-2 text-slate-500">
                Lịch được giữ tối đa 10 phút và chỉ xác nhận sau khi backend nhận kết quả từ MoMo.
            </p>
            <div className="mx-auto mt-7 max-w-lg rounded-2xl border border-amber-200 bg-amber-50 p-6">
                <p className="text-xs font-bold uppercase tracking-widest text-amber-700">Mã lịch tạm</p>
                <p className="mt-2 break-all font-mono text-sm font-black">{ticket}</p>
            </div>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link href="/" className="rounded-lg bg-slate-100 px-6 py-3 font-semibold">
                    Trang chủ
                </Link>
                {paymentId && (
                    <button
                        type="button"
                        disabled={pending}
                        onClick={retryMomoPayment}
                        className="rounded-lg bg-[#a50064] px-6 py-3 font-bold text-white disabled:opacity-60 cursor-pointer"
                    >
                        {pending ? "Đang kết nối..." : "Thử lại thanh toán MoMo"}
                    </button>
                )}
                <button
                    type="button"
                    disabled={pending}
                    onClick={handleSimulatePayment}
                    className="rounded-lg bg-emerald-600 px-6 py-3 font-bold text-white shadow-md transition hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
                >
                    {pending ? "Đang xử lý..." : "⚡ Xác nhận thanh toán Demo (Tức thì)"}
                </button>
            </div>
        </section>
    )
}
