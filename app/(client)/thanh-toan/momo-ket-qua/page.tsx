"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { BarcodeFormat, QRCodeWriter } from "@zxing/library";
import {
  getCheckInPassAction,
  getPaymentStatusAction,
  getGoogleCalendarUrlAction,
  downloadIcsAction,
} from "@/modules/client/booking/actions/booking.actions";
import type { CheckInPass, PaymentStatusResult } from "@/modules/client/booking/services/bookingService";

type ViewState = "checking" | "success" | "failed" | "pending";

export default function MomoPaymentResultPage() {
  const searchParams = useSearchParams();
  const appointmentId = searchParams.get("appointmentId") || searchParams.get("bookingOrderId") || "";
  const [state, setState] = useState<ViewState>("checking");
  const [payment, setPayment] = useState<PaymentStatusResult | null>(null);
  const [checkInPasses, setCheckInPasses] = useState<CheckInPass[]>([]);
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
      const isPaid =
        ["SUCCESS", "LATE_SUCCESS"].includes(result.data.paymentStatus || "") &&
        (result.data.status === "BOOKED" || (result.data.status as any) === "PAID");

      if (isPaid) {
        setState("success");

        // Lấy danh sách toàn bộ mã lịch hẹn trong đơn (nếu là đặt khám gia đình)
        const apptsList = result.data.appointments || [];
        const apptIds =
          apptsList.length > 0
            ? apptsList.map((a) => a.appointmentId)
            : [result.data.appointmentId || appointmentId];

        // Tải phiếu khám cho tất cả thành viên song song
        const passResults = await Promise.all(apptIds.map((id) => getCheckInPassAction(id)));

        const validPasses: CheckInPass[] = [];
        for (const res of passResults) {
          if (res.success && res.data) {
            validPasses.push(res.data);
          }
        }

        if (!cancelled && validPasses.length > 0) {
          setCheckInPasses(validPasses);
        } else if (!cancelled && passResults[0] && !passResults[0].success) {
          setMessage(passResults[0].error);
        }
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
  const isFamily = checkInPasses.length > 1;

  return (
    <main className="min-h-[70vh] bg-slate-50 px-4 py-12 sm:py-16 text-slate-900">
      <section className="mx-auto max-w-3xl border border-slate-200 bg-white p-6 sm:p-10 text-center shadow-sm rounded-2xl">
        <div
          className={`mx-auto grid h-14 w-14 place-items-center rounded-full border text-2xl font-semibold ${
            success
              ? "border-emerald-300 bg-emerald-50 text-emerald-700"
              : state === "failed"
              ? "border-red-300 bg-red-50 text-red-600"
              : "border-slate-300 bg-slate-50 text-slate-600"
          }`}
        >
          {success ? "✓" : state === "failed" ? "!" : "···"}
        </div>
        <h1 className="mt-5 text-2xl sm:text-3xl font-black">
          {success
            ? isFamily
              ? `Đặt khám gia đình thành công (${checkInPasses.length} người)`
              : "Thanh toán thành công"
            : state === "failed"
            ? "Thanh toán chưa thành công"
            : state === "pending"
            ? "Đang chờ MoMo xác nhận"
            : "Đang xác minh thanh toán"}
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-500 max-w-xl mx-auto">
          {success
            ? isFamily
              ? `Hệ thống đã tạo ${checkInPasses.length} phiếu khám điện tử kèm mã QR check-in riêng biệt cho từng thành viên trong gia đình.`
              : "Lịch khám đã được xác nhận. Bạn có thể xuất trình mã QR check-in dưới đây khi đến phòng khám."
            : message || "Hệ thống đang chờ kết quả IPN chính thức từ MoMo. Vui lòng không đóng trang."}
        </p>

        {/* Danh sách phiếu khám bệnh điện tử */}
        {success && checkInPasses.length > 0 ? (
          <div className="mt-8 space-y-6">
            {checkInPasses.map((pass, index) => (
              <CheckInPassCard
                key={pass.appointmentId || index}
                pass={pass}
                index={isFamily ? index + 1 : undefined}
              />
            ))}
          </div>
        ) : payment && (
          <div className="mt-6 border border-slate-200 bg-slate-50 p-4 text-left rounded-xl">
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

        {/* Nút điều hướng chân trang */}
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row border-t border-slate-100 pt-6">
          <Link
            href="/"
            className="rounded-xl border border-slate-300 bg-white px-6 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            Trang chủ
          </Link>
          <Link
            href="/profile/appointments"
            className="rounded-xl bg-emerald-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 transition"
          >
            Quản lý tất cả lịch khám ({checkInPasses.length})
          </Link>
        </div>
      </section>
    </main>
  );
}

/** Component thẻ phiếu khám bệnh điện tử chuẩn */
function CheckInPassCard({ pass, index }: { pass: CheckInPass; index?: number }) {
  return (
    <div className="rounded-2xl border border-slate-300 bg-white p-5 sm:p-7 text-left shadow-xs">
      {/* Header phiếu khám */}
      <div className="border-b border-slate-200 pb-3.5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
            {pass.branch?.name || "Hệ Thống Phòng Khám Đa Khoa VitaCare"}
          </p>
          <h2 className="mt-0.5 text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
            Phiếu khám bệnh điện tử
            {index && (
              <span className="rounded-full bg-emerald-100 px-2 py-0.2 text-[11px] font-bold text-emerald-800">
                Người {index}
              </span>
            )}
          </h2>
          {pass.branch?.address && <p className="mt-0.5 text-[11px] text-slate-500">{pass.branch.address}</p>}
        </div>

        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 border border-emerald-200">
          ✓ ĐÃ XÁC NHẬN
        </span>
      </div>

      {/* Phía trên: QR Code & Số thứ tự */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 bg-slate-50/60 p-3.5 rounded-xl border border-slate-100">
        <div className="flex items-center gap-4">
          <div className="w-24 sm:w-28 shrink-0 rounded-lg border border-slate-200 bg-white p-1.5 shadow-2xs">
            <CheckInQr value={pass.qrPayload} />
          </div>
          <div>
            <p className="text-[11px] font-mono text-slate-500">
              Mã hẹn: <span className="font-bold text-slate-900">#{pass.bookingCode}</span>
            </p>
            <p className="text-xs font-bold text-emerald-900 mt-1">{pass.patient?.fullName || "—"}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {[pass.patient?.nationalId ? `CCCD: ${pass.patient.nationalId}` : null, pass.patient?.phoneNumber ? `SĐT: ${pass.patient.phoneNumber}` : null]
                .filter(Boolean)
                .join(" · ") || "—"}
            </p>
          </div>
        </div>

        <div className="text-right pr-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Số thứ tự khám</span>
          <span className="text-3xl font-black text-emerald-700 block leading-tight">
            {pass.queueNumber != null
              ? String(pass.queueNumber).padStart(2, "0")
              : pass.estimatedQueueNumber != null
              ? String(pass.estimatedQueueNumber).padStart(2, "0")
              : "—"}
          </span>
        </div>
      </div>

      {/* Phía dưới: Bảng thông tin chi tiết */}
      <dl className="mt-4 grid border-l border-t border-slate-200 text-xs sm:grid-cols-2 text-left rounded-lg overflow-hidden">
        <div className="border-b border-r border-slate-200 p-2.5">
          <dt className="text-[10px] uppercase font-semibold text-slate-400">Chuyên khoa khám</dt>
          <dd className="font-bold text-slate-800 text-xs mt-0.5">{pass.specialty || "Khám chuyên khoa"}</dd>
        </div>
        <div className="border-b border-r border-slate-200 p-2.5">
          <dt className="text-[10px] uppercase font-semibold text-slate-400">Dịch vụ / Gói khám</dt>
          <dd className="font-bold text-emerald-800 text-xs mt-0.5">
            {pass.healthPackage?.name ||
              (pass as any).packageName ||
              (pass as any).serviceName ||
              "Khám chuyên khoa tiêu chuẩn"}
          </dd>
        </div>
        <div className="border-b border-r border-slate-200 p-2.5">
          <dt className="text-[10px] uppercase font-semibold text-slate-400">Bác sĩ phụ trách</dt>
          <dd className="font-bold text-slate-900 text-xs mt-0.5">
            {pass.doctor
              ? `${pass.doctor.academicRank ? pass.doctor.academicRank + " " : ""}${pass.doctor.fullName}`
              : "Bác sĩ chuyên khoa"}
          </dd>
        </div>
        <div className="border-b border-r border-slate-200 p-2.5">
          <dt className="text-[10px] uppercase font-semibold text-slate-400">Phòng khám</dt>
          <dd className="font-medium text-slate-800 text-xs mt-0.5">
            {pass.room ? `${pass.room.code} · ${pass.room.name}` : "Phòng tiếp nhận"}
          </dd>
        </div>
        <div className="border-b border-r border-slate-200 p-2.5 sm:col-span-2">
          <dt className="text-[10px] uppercase font-semibold text-slate-400">Thời gian khám</dt>
          <dd className="font-bold text-slate-900 text-xs mt-0.5">
            {pass.startTime}–{pass.endTime}, {pass.appointmentDate}
          </dd>
        </div>
        <div className="col-span-2 border-b border-r border-slate-200 p-2.5 flex items-center justify-between bg-slate-50/40">
          <div>
            <dt className="text-[10px] uppercase font-semibold text-slate-400">Tiền khám</dt>
            <dd className="text-sm font-bold text-slate-900 mt-0.5">
              {new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(pass.totalAmount || 0)}
            </dd>
          </div>
          <span className="rounded bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800 border border-emerald-200">
            ✓ ĐÃ THANH TOÁN
          </span>
        </div>
      </dl>

      <p className="mt-3.5 border-l-2 border-amber-500 bg-amber-50 p-2.5 text-left text-[11px] leading-4 text-amber-800 rounded-r-lg">
        * <strong className="font-semibold">Lưu ý:</strong> Vui lòng xuất trình mã QR này tại quầy tiếp đón trước giờ hẹn 10–15 phút.
      </p>

      {/* Đồng bộ Lịch cho từng phiếu */}
      <div className="mt-3.5 pt-3.5 border-t border-slate-100 flex flex-col sm:flex-row gap-2">
        <button
          type="button"
          onClick={async () => {
            const res = await getGoogleCalendarUrlAction(pass.appointmentId);
            if (res.success && res.data?.url) window.open(res.data.url, "_blank");
          }}
          className="flex-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-semibold py-1.5 px-3 flex items-center justify-center gap-1.5 transition"
        >
          <span>📅 Thêm vào Google Calendar</span>
        </button>
        <button
          type="button"
          onClick={async () => {
            const res = await downloadIcsAction(pass.appointmentId);
            if (res.success && res.data) {
              const blob = new Blob([res.data], { type: "text/calendar;charset=utf-8" });
              const link = document.createElement("a");
              link.href = window.URL.createObjectURL(blob);
              link.setAttribute("download", `vitacare-${pass.bookingCode || "appointment"}.ics`);
              document.body.appendChild(link);
              link.click();
              link.remove();
            }
          }}
          className="flex-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-semibold py-1.5 px-3 flex items-center justify-center gap-1.5 transition"
        >
          <span>📥 Tải file lịch (.ics)</span>
        </button>
      </div>
    </div>
  );
}

function CheckInQr({ value }: { value: string }) {
  const matrix = new QRCodeWriter().encode(value, BarcodeFormat.QR_CODE, 33, 33, new Map());
  const quietZone = 4;
  const cells: React.ReactNode[] = [];
  for (let y = 0; y < matrix.getHeight(); y += 1) {
    for (let x = 0; x < matrix.getWidth(); x += 1) {
      if (matrix.get(x, y)) cells.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />);
    }
  }
  return (
    <svg
      aria-label="Mã QR check-in"
      role="img"
      viewBox={`${-quietZone} ${-quietZone} ${matrix.getWidth() + quietZone * 2} ${matrix.getHeight() + quietZone * 2}`}
      className="aspect-square w-full bg-white text-slate-950"
      shapeRendering="crispEdges"
    >
      <rect x={-quietZone} y={-quietZone} width={matrix.getWidth() + quietZone * 2} height={matrix.getHeight() + quietZone * 2} fill="white" />
      <g fill="currentColor">{cells}</g>
    </svg>
  );
}

