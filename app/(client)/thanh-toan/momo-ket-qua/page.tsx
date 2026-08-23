"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { BarcodeFormat, QRCodeWriter } from "@zxing/library";
import { getCheckInPassAction, getPaymentStatusAction } from "@/modules/client/booking/actions/booking.actions";
import type { CheckInPass, PaymentStatusResult } from "@/modules/client/booking/services/bookingService";

type ViewState = "checking" | "success" | "failed" | "pending";

export default function MomoPaymentResultPage() {
  const searchParams = useSearchParams();
  const appointmentId = searchParams.get("appointmentId") || "";
  const [state, setState] = useState<ViewState>("checking");
  const [payment, setPayment] = useState<PaymentStatusResult | null>(null);
  const [checkInPass, setCheckInPass] = useState<CheckInPass | null>(null);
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
        const passResult = await getCheckInPassAction(appointmentId);
        if (!cancelled && passResult.success) setCheckInPass(passResult.data);
        if (!cancelled && !passResult.success) setMessage(passResult.error);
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
      <section className="mx-auto max-w-xl border border-slate-200 bg-white p-7 text-center sm:p-10">
        <div className={`mx-auto grid h-14 w-14 place-items-center border text-2xl font-semibold ${success ? "border-emerald-300 bg-emerald-50 text-emerald-700" : state === "failed" ? "border-red-300 bg-red-50 text-red-600" : "border-slate-300 bg-slate-50 text-slate-600"}`}>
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
        {success && checkInPass ? <div className="mt-7 grid gap-5 border border-emerald-200 bg-emerald-50/30 p-5 text-left sm:grid-cols-[180px_1fr]">
          <div className="border border-slate-200 bg-white p-3"><CheckInQr value={checkInPass.qrPayload} /><p className="mt-2 text-center text-[11px] font-semibold text-slate-500">Đưa mã này vào máy quét khi đến khám</p></div>
          <div><p className="text-xs font-bold uppercase tracking-wide text-emerald-700">Thẻ check-in</p><h2 className="mt-1 text-lg font-black text-slate-900">{checkInPass.bookingCode}</h2><dl className="mt-4 space-y-3 text-sm"><div className="flex justify-between gap-4"><dt className="text-slate-500">Số thứ tự dự kiến</dt><dd className="text-xl font-black text-emerald-700">{checkInPass.estimatedQueueNumber ?? "—"}</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-500">Phòng khám</dt><dd className="font-bold text-slate-900">{checkInPass.room ? `${checkInPass.room.code} · ${checkInPass.room.name}` : "Phòng tiếp nhận"}</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-500">Thời gian</dt><dd className="font-bold text-slate-900">{checkInPass.startTime}–{checkInPass.endTime}, {checkInPass.appointmentDate}</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-500">Dịch vụ</dt><dd className="font-bold text-slate-900">{checkInPass.doctor?.fullName || checkInPass.healthPackage?.name || "Gói khám sức khỏe"}</dd></div></dl><p className="mt-4 text-xs leading-5 text-amber-700">Số thứ tự là dự kiến; số chính thức được cấp khi check-in.</p></div>
        </div> : payment && <div className="mt-6 border border-slate-200 bg-slate-50 p-4 text-left"><p className="text-xs font-bold uppercase tracking-wide text-slate-400">Mã lịch hẹn</p><p className="mt-1 break-all font-mono text-sm font-bold">{payment.bookingCode || payment.appointmentId}</p><div className="mt-3 flex justify-between border-t border-slate-200 pt-3 text-sm"><span className="text-slate-500">Trạng thái</span><span className="font-bold text-slate-800">{payment.status}</span></div></div>}
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className="border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-700">Trang chủ</Link>
          <Link href="/profile/appointments" className="bg-emerald-700 px-6 py-3 font-semibold text-white">Xem lịch khám</Link>
        </div>
      </section>
    </main>
  );
}

function CheckInQr({ value }: { value: string }) {
  const matrix = new QRCodeWriter().encode(value, BarcodeFormat.QR_CODE, 33, 33, new Map())
  const quietZone = 4
  const cells: React.ReactNode[] = []
  for (let y = 0; y < matrix.getHeight(); y += 1) for (let x = 0; x < matrix.getWidth(); x += 1) if (matrix.get(x, y)) cells.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />)
  return <svg aria-label="Mã QR check-in" role="img" viewBox={`${-quietZone} ${-quietZone} ${matrix.getWidth() + quietZone * 2} ${matrix.getHeight() + quietZone * 2}`} className="aspect-square w-full bg-white text-slate-950" shapeRendering="crispEdges"><rect x={-quietZone} y={-quietZone} width={matrix.getWidth() + quietZone * 2} height={matrix.getHeight() + quietZone * 2} fill="white" /> <g fill="currentColor">{cells}</g></svg>
}
