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
      <section className="mx-auto max-w-2xl border border-slate-200 bg-white p-7 text-center sm:p-10 shadow-sm">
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
        {success && checkInPass ? (
          <div className="mt-6 border border-slate-300 bg-white p-6 text-left shadow-sm sm:p-7">
            <div className="border-b border-slate-200 pb-3 text-center">
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                {checkInPass.branch?.name || "Hệ Thống Phòng Khám Đa Khoa VitaCare"}
              </p>
              <h2 className="mt-0.5 text-xl font-black text-slate-900">Phiếu khám bệnh điện tử</h2>
              {checkInPass.branch?.address && (
                <p className="mt-0.5 text-[11px] text-slate-500">{checkInPass.branch.address}</p>
              )}
            </div>

            {/* Phía trên: QR Code & Số thứ tự */}
            <div className="mt-4 flex items-center justify-center gap-6 text-center">
              <div className="w-28 border border-slate-200 bg-white p-2 shadow-sm">
                <CheckInQr value={checkInPass.qrPayload} />
              </div>
              <div className="text-left">
                <p className="font-mono text-xs text-slate-400">
                  Mã hẹn: <span className="font-bold text-slate-800">#{checkInPass.bookingCode}</span>
                </p>
                <div className="mt-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Số thứ tự khám
                  </span>
                  <span className="text-3xl font-black text-emerald-700 block leading-tight">
                    {checkInPass.queueNumber != null
                      ? String(checkInPass.queueNumber).padStart(2, "0")
                      : checkInPass.estimatedQueueNumber != null
                        ? String(checkInPass.estimatedQueueNumber).padStart(2, "0")
                        : "—"}
                  </span>
                </div>
              </div>
            </div>

            {/* Phía dưới: Bảng thông tin đầy đủ */}
            <dl className="mt-4 grid border-l border-t border-slate-200 text-xs sm:grid-cols-2 text-left">
              <div className="border-b border-r border-slate-200 p-2.5">
                <dt className="text-[10px] uppercase font-semibold text-slate-400">Bệnh nhân</dt>
                <dd className="font-bold text-slate-900 text-xs mt-0.5">
                  {checkInPass.patient?.fullName || "—"}
                </dd>
              </div>
              <div className="border-b border-r border-slate-200 p-2.5">
                <dt className="text-[10px] uppercase font-semibold text-slate-400">CCCD / SĐT</dt>
                <dd className="font-medium text-slate-800 text-xs mt-0.5">
                  {[checkInPass.patient?.nationalId ? `CCCD: ${checkInPass.patient.nationalId}` : null, checkInPass.patient?.phoneNumber ? `SĐT: ${checkInPass.patient.phoneNumber}` : null].filter(Boolean).join(" · ") || "—"}
                </dd>
              </div>
              <div className="border-b border-r border-slate-200 p-2.5">
                <dt className="text-[10px] uppercase font-semibold text-slate-400">Chuyên khoa</dt>
                <dd className="font-semibold text-slate-800 text-xs mt-0.5">
                  {checkInPass.specialty || "Khám chuyên khoa"}
                </dd>
              </div>
              <div className="border-b border-r border-slate-200 p-2.5">
                <dt className="text-[10px] uppercase font-semibold text-slate-400">Dịch vụ / Gói khám</dt>
                <dd className="font-bold text-emerald-800 text-xs mt-0.5">
                  {checkInPass.healthPackage?.name || (checkInPass as any).packageName || (checkInPass as any).serviceName || "Khám chuyên khoa tiêu chuẩn"}
                </dd>
              </div>
              <div className="border-b border-r border-slate-200 p-2.5">
                <dt className="text-[10px] uppercase font-semibold text-slate-400">Bác sĩ phụ trách</dt>
                <dd className="font-bold text-slate-900 text-xs mt-0.5">
                  {checkInPass.doctor
                    ? `${checkInPass.doctor.academicRank ? checkInPass.doctor.academicRank + " " : ""}${checkInPass.doctor.fullName}`
                    : "Bác sĩ chuyên khoa"}
                </dd>
              </div>
              <div className="border-b border-r border-slate-200 p-2.5">
                <dt className="text-[10px] uppercase font-semibold text-slate-400">Phòng khám</dt>
                <dd className="font-medium text-slate-800 text-xs mt-0.5">
                  {checkInPass.room ? `${checkInPass.room.code} · ${checkInPass.room.name}` : "Phòng tiếp nhận"}
                </dd>
              </div>
              <div className="border-b border-r border-slate-200 p-2.5 sm:col-span-2">
                <dt className="text-[10px] uppercase font-semibold text-slate-400">Thời gian khám</dt>
                <dd className="font-bold text-slate-900 text-xs mt-0.5">
                  {checkInPass.startTime}–{checkInPass.endTime}, {checkInPass.appointmentDate}
                </dd>
              </div>
              <div className="col-span-2 border-b border-r border-slate-200 p-2.5 flex items-center justify-between bg-slate-50/40">
                <div>
                  <dt className="text-[10px] uppercase font-semibold text-slate-400">Tiền khám</dt>
                  <dd className="text-base font-black text-slate-900 mt-0.5">
                    {new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(checkInPass.totalAmount || 0)}
                  </dd>
                </div>
                <span className="rounded bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800 border border-emerald-200">
                  ✓ ĐÃ THANH TOÁN
                </span>
              </div>
            </dl>

            <p className="mt-4 border-l-2 border-amber-500 bg-amber-50 p-2.5 text-left text-[11px] leading-4 text-amber-800">
              * <strong className="font-semibold">Lưu ý:</strong> Quý khách vui lòng đến trước 10–15 phút và xuất trình mã QR này tại quầy tiếp đón.
            </p>

            {/* Đồng bộ Lịch */}
            <div className="mt-4 pt-4 border-t border-slate-200 flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={async () => {
                  const res = await (await import("@/modules/client/booking/actions/booking.actions")).getGoogleCalendarUrlAction(checkInPass.appointmentId);
                  if (res.success && res.data?.url) window.open(res.data.url, "_blank");
                }}
                className="flex-1 border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold py-2 px-3 flex items-center justify-center gap-1.5 transition"
              >
                <span>📅 Thêm vào Google Calendar</span>
              </button>
              <button
                type="button"
                onClick={async () => {
                  const res = await (await import("@/modules/client/booking/actions/booking.actions")).downloadIcsAction(checkInPass.appointmentId);
                  if (res.success && res.data) {
                    const blob = new Blob([res.data], { type: "text/calendar;charset=utf-8" });
                    const link = document.createElement("a");
                    link.href = window.URL.createObjectURL(blob);
                    link.setAttribute("download", `vitacare-${checkInPass.bookingCode || "appointment"}.ics`);
                    document.body.appendChild(link);
                    link.click();
                    link.remove();
                  }
                }}
                className="flex-1 border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold py-2 px-3 flex items-center justify-center gap-1.5 transition"
              >
                <span>📥 Tải file lịch (.ics)</span>
              </button>
            </div>
          </div>
        ) : payment && (
          <div className="mt-6 border border-slate-200 bg-slate-50 p-4 text-left">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-400">Mã lịch hẹn</p>
            <p className="mt-1 break-all font-mono text-sm font-bold">{payment.bookingCode || payment.appointmentId}</p>
            <div className="mt-3 flex justify-between border-t border-slate-200 pt-3 text-sm">
              <span className="text-slate-500">Trạng thái</span>
              <span className="font-bold text-slate-800">{payment.status}</span>
            </div>
            {payment.branch && (
              <div className="mt-2 text-xs text-slate-600">
                <p className="font-semibold">{payment.branch.name}</p>
                {payment.branch.address && <p className="text-slate-500">{payment.branch.address}</p>}
              </div>
            )}
          </div>
        )}
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className="border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-700 hover:bg-slate-50">
            Trang chủ
          </Link>
          <Link href="/profile/appointments" className="bg-emerald-700 px-6 py-3 font-semibold text-white hover:bg-emerald-800">
            Xem lịch khám
          </Link>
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
