"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { getPaymentStatusAction } from "@/modules/client/booking/actions/booking.actions";
import type { PaymentStatusResult } from "@/modules/client/booking/services/bookingService";

type ViewState = "checking" | "success" | "failed" | "pending";

export default function MomoPaymentResultPage() {
  const searchParams = useSearchParams();
  const appointmentId = searchParams.get("appointmentId") || "";
  const [state, setState] = useState<ViewState>("checking");
  const [payment, setPayment] = useState<PaymentStatusResult | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!appointmentId) {
      setState("failed");
      setMessage("Không tìm thấy mã lịch hẹn trong kết quả thanh toán.");
      return;
    }

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let attempts = 0;

    const verify = async () => {
      const result = await getPaymentStatusAction(appointmentId);
      if (cancelled) return;
      if (!result.success) {
        setState("failed");
        setMessage(result.error);
        return;
      }
      setPayment(result.data);
      if (["SUCCESS", "LATE_SUCCESS"].includes(result.data.paymentStatus || "") && result.data.status === "BOOKED") {
        setState("success");
        return;
      }
      if (["FAILED", "EXPIRED", "CANCELLED", "REFUND_REQUIRED", "MANUAL_REVIEW"].includes(result.data.paymentStatus || "")) {
        setState("failed");
        setMessage(result.data.paymentStatus === "FAILED" ? "Giao dịch MoMo không thành công." : "Giao dịch cần được kiểm tra thêm.");
        return;
      }
      attempts += 1;
      if (attempts < 15) {
        setState("checking");
        timer = setTimeout(verify, 2_000);
      } else {
        setState("pending");
      }
    };

    void verify();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [appointmentId]);

  const success = state === "success";
  return (
    <main className="min-h-[70vh] bg-slate-50 px-4 py-16 text-slate-900">
      <section className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-7 text-center shadow-xl shadow-slate-200/50 sm:p-10">
        <div className={`mx-auto grid h-20 w-20 place-items-center rounded-full text-3xl font-black ${success ? "bg-emerald-100 text-emerald-700" : state === "failed" ? "bg-red-100 text-red-600" : "bg-pink-100 text-[#a50064]"}`}>
          {success ? "✓" : state === "failed" ? "!" : "···"}
        </div>
        <h1 className="mt-6 text-2xl font-black">
          {success ? "Thanh toán thành công" : state === "failed" ? "Thanh toán chưa thành công" : state === "pending" ? "Đang chờ MoMo xác nhận" : "Đang xác minh thanh toán"}
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-500">
          {success
            ? "Lịch khám đã được xác nhận. Bạn có thể theo dõi lịch và mã check-in trong hồ sơ."
            : message || "Hệ thống đang chờ kết quả IPN chính thức từ MoMo. Vui lòng không đóng trang."}
        </p>
        {payment && <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-left"><p className="text-xs font-bold uppercase tracking-wide text-slate-400">Mã lịch hẹn</p><p className="mt-1 break-all font-mono text-sm font-bold">{payment.appointmentId}</p><div className="mt-3 flex justify-between border-t border-slate-200 pt-3 text-sm"><span className="text-slate-500">Trạng thái</span><span className="font-bold text-slate-800">{payment.status}</span></div></div>}
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className="rounded-xl bg-slate-100 px-6 py-3 font-bold text-slate-700">Trang chủ</Link>
          <Link href="/profile" className="rounded-xl bg-emerald-600 px-6 py-3 font-bold text-white">Xem lịch khám</Link>
        </div>
      </section>
    </main>
  );
}
