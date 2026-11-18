"use client";

import { Button } from "@/modules/client/common/components/ui/Button";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BarcodeFormat, QRCodeWriter } from "@zxing/library";
import { Maximize2, X, Download, Calendar, MapPin, QrCode } from "lucide-react";
import {
  getCheckInPassAction,
  getPaymentStatusAction,
  getGoogleCalendarUrlAction,
  downloadIcsAction,
  createPayosPaymentAction,
  syncPaymentAction,
} from "@/modules/client/booking/actions/booking.actions";
import type { CheckInPass, PaymentStatusResult } from "@/modules/client/booking/models/booking.model";
import { formatDate, formatTime } from "@/modules/client/booking/utils/bookingHelpers";
import {
  consumeAiPendingBookingForResult,
  publishAiBookingSuccess,
} from "@/modules/client/ai-assistant/utils/aiBookingHandoff";

type ViewState = "checking" | "success" | "failed" | "pending" | "refund-required" | "refunded";

export default function PaymentResultClient() {
  const searchParams = useSearchParams();
  const appointmentId = searchParams.get("appointmentId") || searchParams.get("bookingOrderId") || "";
  const orderCode = searchParams.get("orderCode") || "";
  const [state, setState] = useState<ViewState>("checking");
  const [payment, setPayment] = useState<PaymentStatusResult | null>(null);
  const [checkInPasses, setCheckInPasses] = useState<CheckInPass[]>([]);
  const [message, setMessage] = useState("");
  const [retrying, setRetrying] = useState(false);
  const [rechecking, setRechecking] = useState(false);
  const [verification, setVerification] = useState(0);
  const syncBusy = useRef(false);

  const handleOpenPayos = async () => {
    if (!appointmentId) return;
    setRetrying(true);
    try {
      const res = await createPayosPaymentAction(appointmentId, payment?.totalAmount || 1000);
      if (res.success && res.data?.checkoutUrl) {
        window.location.assign(res.data.checkoutUrl);
      } else {
        setMessage(res.success ? "Không lấy được link thanh toán PayOS" : res.error);
      }
    } catch (e: any) {
      setMessage(e.message || "Lỗi kết nối PayOS");
    } finally {
      setRetrying(false);
    }
  };

  const handleCheckPayment = async () => {
    if (!appointmentId || syncBusy.current) return;
    syncBusy.current = true;
    setRechecking(true);
    try {
      const result = await syncPaymentAction({ appointmentId, orderCode: orderCode || undefined });
      if (!result.success) setMessage(result.error);
      setVerification(value => value + 1);
    } catch {
      setMessage("Chưa thể kiểm tra thanh toán. Vui lòng thử lại sau.");
    } finally {
      syncBusy.current = false;
      setRechecking(false);
    }
  };

  useEffect(() => {
    if (!appointmentId) {
      setState("failed");
      setMessage("Không tìm thấy mã lịch hẹn trong kết quả thanh toán.");
      return;
    }

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let attempts = 0;
    setState("checking");
    setMessage("");
    setPayment(null);
    setCheckInPasses([]);

    const verify = async () => {
      if (cancelled) return;
      // Read DB first; contact PayOS once only if confirmation is still delayed.
      if (attempts === 5 && !syncBusy.current) {
        syncBusy.current = true;
        try {
          await syncPaymentAction({ appointmentId, orderCode: orderCode || undefined });
        } finally {
          syncBusy.current = false;
        }
        if (cancelled) return;
      }
      const result = await getPaymentStatusAction(appointmentId);
      if (cancelled) return;
      if (!result.success) {
        setState("pending");
        setMessage(result.error);
        return;
      }
      const payment = result.data;
      setPayment(payment);
      if (payment.paymentStatus === "REFUND_REQUIRED" || payment.paymentStatus === "REFUNDED") {
        setState(payment.paymentStatus === "REFUND_REQUIRED" ? "refund-required" : "refunded");
        setMessage(payment.paymentStatus === "REFUND_REQUIRED"
          ? "Hệ thống đã ghi nhận thanh toán nhưng lịch khám đã bị hủy. Yêu cầu hoàn tiền đang chờ xử lý. Bạn không cần thanh toán lại."
          : "Khoản thanh toán đã được hoàn tiền.");
        return;
      }
      const confirmed = ["CONFIRMED", "CHECKED_IN", "COMPLETED", "EXAMINED", "PAID"].includes(payment.status);
      if (confirmed && !["FAILED", "CANCELLED"].includes(payment.paymentStatus || "")) {
        setState("success");
        const apptIds = payment.appointments?.length
          ? payment.appointments.filter(a => ["CONFIRMED", "CHECKED_IN", "COMPLETED"].includes(a.status)).map(a => a.appointmentId)
          : [payment.appointmentId || appointmentId];
        const passResults = await Promise.all(apptIds.map(id => getCheckInPassAction(id)));
        if (cancelled) return;
        const passes: CheckInPass[] = [];
        for (const pass of passResults) if (pass.success && pass.data) passes.push(pass.data);
        setCheckInPasses(passes);
        if (!passes.length && passResults[0] && !passResults[0].success) setMessage(passResults[0].error);
        const resolvedAppointmentId = payment.appointmentId || appointmentId;
        const pendingAiBooking = consumeAiPendingBookingForResult(resolvedAppointmentId);
        if (pendingAiBooking) {
          const primaryPass = passes[0];
          publishAiBookingSuccess({
            appointmentId: resolvedAppointmentId,
            bookingCode: primaryPass?.bookingCode || payment.bookingCode,
            serviceName: primaryPass?.healthPackage?.name || primaryPass?.specialty || pendingAiBooking.packageName,
            branchName: primaryPass?.branch?.name || payment.branch?.name,
            doctorName: primaryPass?.doctor?.fullName,
            date: primaryPass?.appointmentDate ? formatDate(primaryPass.appointmentDate, true) : undefined,
            time: primaryPass?.startTime && primaryPass?.endTime
              ? `${formatTime(primaryPass.startTime)} – ${formatTime(primaryPass.endTime)}`
              : primaryPass?.startTime ? formatTime(primaryPass.startTime) : undefined,
          });
        }
        return;
      }
      if (["FAILED", "CANCELLED"].includes(payment.paymentStatus || "") || payment.status === "CANCELLED") {
        setState("failed");
        setMessage(payment.status === "CANCELLED" ? "Lịch khám đã bị hủy." : "Giao dịch thanh toán không thành công.");
        return;
      }
      attempts += 1;
      if (attempts < 15) timer = setTimeout(() => { void verify().catch(showError); }, 2_000);
      else setState("pending");
    };
    const showError = () => {
      if (!cancelled) {
        setState("pending");
        setMessage("Chưa thể kiểm tra thanh toán. Vui lòng thử lại sau.");
      }
    };
    void verify().catch(showError);
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [appointmentId, orderCode, verification]);

  const success = state === "success";
  const isFamily = checkInPasses.length > 1;
  const refund = state === "refund-required" || state === "refunded";
  const canPay = payment?.paymentStatus === "PENDING"
    && ["HOLD", "UNPAID", "PENDING_PAYMENT"].includes(payment.status)
    && (!payment.holdExpiresAt || new Date(payment.holdExpiresAt).getTime() > Date.now());

  return (
    <main className="min-h-[70vh] bg-slate-50 px-3 py-4 sm:py-6 text-slate-900 flex flex-col justify-center">
      <section className="mx-auto max-w-3xl w-full bg-white p-4 sm:p-6 text-center shadow-xs rounded-xl border border-slate-200/90">
        <div className="flex items-center justify-center gap-2 mb-1">
          <div
            className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold shrink-0 ${
              success
                ? "bg-emerald-100 text-emerald-700"
                : state === "failed"
                ? "bg-red-100 text-red-600"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            {success ? "✓" : state === "failed" ? "!" : "···"}
          </div>
          <h1 className="text-lg sm:text-xl font-bold text-slate-900">
            {success
              ? isFamily
                ? `Đặt khám gia đình thành công (${checkInPasses.length} người)`
                : "Thanh toán thành công"
              : state === "refund-required"
              ? "Đang chờ hoàn tiền"
              : state === "refunded"
              ? "Đã hoàn tiền"
              : state === "failed"
              ? "Thanh toán chưa thành công"
              : state === "pending"
              ? "Đang chờ xác nhận thanh toán"
              : "Đang xác minh thanh toán"}
          </h1>
        </div>
        <p className="text-xs text-slate-500 max-w-lg mx-auto">
          {success
            ? "Lịch khám đã được xác nhận. Xuất trình mã QR check-in dưới đây khi đến phòng khám."
            : message || "Hệ thống đang kiểm tra kết quả thanh toán. Bạn có thể xem lại trong mục lịch hẹn."}
        </p>

        {/* Danh sách phiếu khám bệnh điện tử */}
        {success && checkInPasses.length > 0 ? (
          <div className="mt-3.5 space-y-4">
            {checkInPasses.map((pass, index) => (
              <CheckInPassCard
                key={pass.appointmentId || index}
                pass={pass}
                index={isFamily ? index + 1 : undefined}
              />
            ))}
          </div>
        ) : payment && (
          <div className="mt-4 bg-slate-50/80 p-4 text-left rounded-2xl border border-slate-100">
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Mã lịch hẹn</p>
            <p className="mt-0.5 break-all font-mono text-xs font-bold text-slate-800">{payment.bookingCode || payment.appointmentId}</p>
            <div className="mt-2 flex justify-between border-t border-slate-200/60 pt-2 text-xs">
              <span className="text-slate-500">Trạng thái</span>
              <span className="font-bold text-slate-800">{payment.status}</span>
            </div>
            {payment.branch && (
              <div className="mt-1.5 text-xs text-slate-600">
                <p className="font-semibold">{payment.branch.name}</p>
                {payment.branch.address && <p className="text-slate-500 text-[11px]">{payment.branch.address}</p>}
              </div>
            )}
          </div>
        )}

        {/* Nút điều hướng chân trang */}
        <div className="mt-4 flex flex-col-reverse sm:flex-row items-center justify-center gap-3 pt-1">
          <Button
            href="/"
            variant="outline"
            size="md"
            className="w-full sm:w-auto"
          >
            Về trang chủ
          </Button>
          {!success && !refund && appointmentId && (
            <Button variant="outline" size="md" isLoading={rechecking} onClick={handleCheckPayment}>
              Kiểm tra lại thanh toán
            </Button>
          )}
          {canPay ? (
            <Button
              variant="primary"
              size="md"
              isLoading={retrying}
              onClick={handleOpenPayos}
              className="w-full sm:w-auto bg-emerald-700 hover:bg-emerald-800 text-white flex items-center justify-center gap-2"
            >
              <QrCode className="w-4 h-4" />
              Mở trang quét mã VietQR PayOS
            </Button>
          ) : success || refund ? (
            <Button
              href="/profile/appointments"
              variant="primary"
              size="md"
              className="w-full sm:w-auto"
            >
              Xem chi tiết lịch hẹn
            </Button>
          ) : null}
        </div>
      </section>
    </main>
  );
}

/** Hàm xuất file ảnh phiếu khám bệnh offline (PNG chất lượng cao) */
function downloadTicketImage(pass: CheckInPass) {
  try {
    const canvas = document.createElement("canvas");
    const scale = 2;
    const width = 420 * scale;
    const height = 580 * scale;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Background trắng sạch
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);

    // Khối vé bo góc nền xám nhẹ
    ctx.fillStyle = "#f8fafc";
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1.5 * scale;
    ctx.beginPath();
    ctx.roundRect(12 * scale, 12 * scale, (420 - 24) * scale, (580 - 24) * scale, 16 * scale);
    ctx.fill();
    ctx.stroke();

    // Tiêu đề phòng khám & địa chỉ
    ctx.fillStyle = "#475569";
    ctx.font = `bold ${10.5 * scale}px sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText((pass.branch?.name || "HỆ THỐNG PHÒNG KHÁM VITACARE").toUpperCase(), width / 2, 32 * scale);

    if (pass.branch?.address) {
      ctx.fillStyle = "#64748b";
      ctx.font = `${8 * scale}px sans-serif`;
      ctx.fillText(pass.branch.address.slice(0, 50), width / 2, 45 * scale);
    }

    // Tiêu đề phiếu
    ctx.fillStyle = "#0f172a";
    ctx.font = `bold ${16 * scale}px sans-serif`;
    ctx.fillText("PHIẾU KHÁM BỆNH ĐIỆN TỬ", width / 2, 62 * scale);

    // STT Tiếp đón
    const queueNum =
      pass.queueNumber != null
        ? String(pass.queueNumber).padStart(2, "0")
        : pass.estimatedQueueNumber != null
        ? String(pass.estimatedQueueNumber).padStart(2, "0")
        : "01";

    ctx.fillStyle = "#f1f5f9";
    ctx.beginPath();
    ctx.roundRect((width - 150 * scale) / 2, 74 * scale, 150 * scale, 24 * scale, 12 * scale);
    ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.font = `bold ${11 * scale}px sans-serif`;
    ctx.fillText(`STT TIẾP ĐÓN: ${queueNum}`, width / 2, 90 * scale);

    // Vẽ QR Code 140x140 từ ZXing matrix
    const qrSize = 135 * scale;
    const qrX = (width - qrSize) / 2;
    const qrY = 106 * scale;

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.roundRect(qrX - 6 * scale, qrY - 6 * scale, qrSize + 12 * scale, qrSize + 12 * scale, 10 * scale);
    ctx.fill();
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1 * scale;
    ctx.stroke();

    const matrix = new QRCodeWriter().encode(pass.qrPayload, BarcodeFormat.QR_CODE, 33, 33, new Map());
    const quietZone = 4;
    const mWidth = matrix.getWidth() + quietZone * 2;
    const cellW = qrSize / mWidth;

    ctx.fillStyle = "#0f172a";
    for (let y = 0; y < matrix.getHeight(); y++) {
      for (let x = 0; x < matrix.getWidth(); x++) {
        if (matrix.get(x, y)) {
          ctx.fillRect(qrX + (x + quietZone) * cellW, qrY + (y + quietZone) * cellW, cellW + 0.5, cellW + 0.5);
        }
      }
    }

    // Thông tin bệnh nhân
    ctx.fillStyle = "#64748b";
    ctx.font = `bold ${10 * scale}px monospace`;
    ctx.fillText(`Mã hẹn: #${pass.bookingCode}`, width / 2, 268 * scale);

    ctx.fillStyle = "#0f172a";
    ctx.font = `bold ${14.5 * scale}px sans-serif`;
    ctx.fillText(pass.patient?.fullName || "—", width / 2, 288 * scale);

    ctx.fillStyle = "#64748b";
    ctx.font = `${10 * scale}px sans-serif`;
    const patientDetails = [
      pass.patient?.nationalId ? `CCCD: ${pass.patient.nationalId}` : null,
      pass.patient?.phoneNumber ? `SĐT: ${pass.patient.phoneNumber}` : null,
    ]
      .filter(Boolean)
      .join(" · ");
    ctx.fillText(patientDetails || "—", width / 2, 306 * scale);

    // Đường đứt nét vé (Perforated line)
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1.5 * scale;
    ctx.setLineDash([5 * scale, 4 * scale]);
    ctx.beginPath();
    ctx.moveTo(24 * scale, 324 * scale);
    ctx.lineTo((420 - 24) * scale, 324 * scale);
    ctx.stroke();
    ctx.setLineDash([]);

    // Thông tin chi tiết lịch khám
    ctx.textAlign = "left";
    const leftX = 32 * scale;
    const rightX = 224 * scale;

    const printItem = (label: string, val: string, x: number, y: number, color = "#0f172a") => {
      ctx.fillStyle = "#94a3b8";
      ctx.font = `bold ${9 * scale}px sans-serif`;
      ctx.fillText(label.toUpperCase(), x, y);
      ctx.fillStyle = color;
      ctx.font = `bold ${11 * scale}px sans-serif`;
      ctx.fillText(val, x, y + 14 * scale);
    };

    printItem("Chuyên khoa", (pass.specialty || "Khám chuyên khoa").slice(0, 22), leftX, 348 * scale);
    printItem(
      "Gói khám",
      (
        pass.healthPackage?.name ||
        (pass as any).packageName ||
        (pass as any).serviceName ||
        "Tiêu chuẩn"
      ).slice(0, 20),
      rightX,
      348 * scale,
      "#0f172a"
    );

    const docName = pass.doctor
      ? `${pass.doctor.academicRank ? pass.doctor.academicRank + " " : ""}${pass.doctor.fullName}`
      : "Bác sĩ chuyên khoa";
    printItem("Bác sĩ", docName.slice(0, 22), leftX, 394 * scale);
    printItem(
      "Phòng khám",
      (pass.room ? `${pass.room.code} - ${pass.room.name}` : "Phòng tiếp nhận").slice(0, 20),
      rightX,
      394 * scale
    );

    printItem(
      "Thời gian khám",
      `${pass.startTime}–${pass.endTime}, ${pass.appointmentDate}`,
      leftX,
      440 * scale
    );
    const cost = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(
      pass.totalAmount || 0
    );
    printItem("Tiền khám", `${cost} (Đã TT)`, rightX, 440 * scale);

    // Chân vé
    ctx.fillStyle = "#78350f";
    ctx.font = `italic ${9 * scale}px sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText("* Xuất trình phiếu/mã QR này tại quầy tiếp đón trước giờ hẹn 10–15 phút.", width / 2, 500 * scale);

    // Tải ảnh về
    const link = document.createElement("a");
    link.download = `phieu-kham-${pass.bookingCode || "vitacare"}.png`;
    link.href = canvas.toDataURL("image/png");
    document.body.appendChild(link);
    link.click();
    link.remove();
  } catch (err) {
    console.error("Lỗi xuất ảnh phiếu khám", err);
  }
}

/** Component thẻ phiếu khám bệnh điện tử chuẩn - Bố cục Ngang Vé Tiếp Đón (Compact Boarding Pass) */
function CheckInPassCard({ pass }: { pass: CheckInPass; index?: number }) {
  const [showZoom, setShowZoom] = useState(false);

  const queueDisplay =
    pass.queueNumber != null
      ? String(pass.queueNumber).padStart(2, "0")
      : pass.estimatedQueueNumber != null
      ? String(pass.estimatedQueueNumber).padStart(2, "0")
      : "01";

  return (
    <>
      <div className="relative rounded-xl bg-slate-50/90 border border-slate-200/90 shadow-xs overflow-hidden text-left">
        <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
          {/* CỘT TRÁI (5/12 CỘT TRÊN DESKTOP): QR Code, STT & Bệnh nhân */}
          <div className="relative md:col-span-5 p-4 sm:p-5 flex flex-col items-center justify-center text-center bg-white/80 border-b md:border-b-0 md:border-r-2 border-dashed border-slate-300">
            {/* VẾT CẮT VÉ RĂNG CƯA (TICKET NOTCHES) */}
            <div className="hidden md:block absolute -top-2.5 -right-2.5 w-5 h-5 rounded-full bg-white border border-slate-200/90 z-10 pointer-events-none" />
            <div className="hidden md:block absolute -bottom-2.5 -right-2.5 w-5 h-5 rounded-full bg-white border border-slate-200/90 z-10 pointer-events-none" />

            <div className="md:hidden absolute -bottom-2.5 -left-2.5 w-5 h-5 rounded-full bg-white border border-slate-200/90 z-10 pointer-events-none" />
            <div className="md:hidden absolute -bottom-2.5 -right-2.5 w-5 h-5 rounded-full bg-white border border-slate-200/90 z-10 pointer-events-none" />

            {/* Badge STT Khám */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-slate-100 text-slate-600 text-xs font-medium mb-2 border border-slate-200/80">
              <span>STT TIẾP ĐÓN:</span>
              <span className="text-base font-extrabold text-slate-950">{queueDisplay}</span>
            </div>

            {/* QR Code */}
            <div
              onClick={() => setShowZoom(true)}
              className="group relative w-32 h-32 bg-white p-2 rounded-lg shadow-2xs border border-slate-200 cursor-pointer hover:border-slate-400 transition-all flex items-center justify-center"
              title="Bấm để phóng to"
            >
              <CheckInQr value={pass.qrPayload} />
              <div className="absolute inset-0 bg-slate-900/20 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white font-medium text-xs gap-1 backdrop-blur-[1px]">
                <Maximize2 className="w-4 h-4" />
                <span>Phóng to</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowZoom(true)}
              className="mt-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5 text-slate-400" />
              <span>Chạm phóng to quét Kiosk</span>
            </button>

            {/* Thông tin bệnh nhân */}
            <div className="mt-2.5 min-w-0 w-full pt-2 border-t border-slate-200/60 text-center">
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400 block">
                Bệnh nhân tiếp đón
              </span>
              <h3 className="text-base font-bold text-slate-800 truncate leading-snug mt-0.5">
                {pass.patient?.fullName || "—"}
              </h3>
              <div className="text-xs text-slate-500 mt-1 flex items-center justify-center gap-1.5 flex-wrap">
                <span className="font-medium text-slate-700">Mã: #{pass.bookingCode}</span>
                {pass.patient?.nationalId && <span>· CCCD: {pass.patient.nationalId}</span>}
                {pass.patient?.phoneNumber && <span>· SĐT: {pass.patient.phoneNumber}</span>}
              </div>
            </div>
          </div>

          {/* CỘT PHẢI (7/12 CỘT TRÊN DESKTOP): Cơ sở khám, Chi tiết khám, Lưu ý & Nút công cụ */}
          <div className="md:col-span-7 p-4 sm:p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-3 pb-2.5 border-b border-slate-200/80">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                    {pass.branch?.name || "Hệ Thống Phòng Khám VitaCare"}
                  </p>
                  <h2 className="text-base font-bold text-slate-800 leading-snug mt-0.5 truncate">
                    Phiếu khám bệnh điện tử
                  </h2>
                  {pass.branch?.address && (
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{pass.branch.address}</span>
                    </p>
                  )}
                </div>
                <span className="shrink-0 rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200/70">
                  ✓ ĐÃ XÁC NHẬN
                </span>
              </div>

              {/* Thông tin chi tiết lịch hẹn */}
              <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
                <div>
                  <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400 block">
                    Chuyên khoa
                  </span>
                  <span className="font-medium text-slate-800 text-sm truncate block mt-0.5">
                    {pass.specialty || "Khám chuyên khoa"}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400 block">
                    Gói khám
                  </span>
                  <span className="font-semibold text-slate-900 text-sm truncate block mt-0.5">
                    {pass.healthPackage?.name ||
                      (pass as any).packageName ||
                      (pass as any).serviceName ||
                      "Khám tiêu chuẩn"}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400 block">
                    Bác sĩ phụ trách
                  </span>
                  <span className="font-medium text-slate-800 text-sm truncate block mt-0.5">
                    {pass.doctor
                      ? `${pass.doctor.academicRank ? pass.doctor.academicRank + " " : ""}${pass.doctor.fullName}`
                      : "Bác sĩ chuyên khoa"}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400 block">
                    Phòng khám
                  </span>
                  <span className="font-medium text-slate-800 text-sm truncate block mt-0.5">
                    {pass.room ? `${pass.room.code} · ${pass.room.name}` : "Phòng tiếp nhận"}
                  </span>
                </div>
                <div className="col-span-2 flex items-baseline justify-between pt-2 border-t border-slate-100">
                  <div>
                    <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400 block">
                      Thời gian khám
                    </span>
                    <span className="font-semibold text-slate-800 text-sm mt-0.5 block">
                      {pass.startTime}–{pass.endTime}, {pass.appointmentDate}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400 block">
                      Chi phí đã trả
                    </span>
                    <span className="text-sm font-bold text-slate-900 mt-0.5 block">
                      {new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(pass.totalAmount || 0)}
                    </span>
                  </div>
                </div>
              </div>

              <p className="mt-2.5 text-xs text-amber-800 bg-amber-50/80 px-3 py-1.5 rounded-md border border-amber-200/50 leading-normal">
                * Vui lòng xuất trình mã QR tại quầy tiếp đón trước giờ hẹn 10–15 phút.
              </p>
            </div>

            {/* Bộ công cụ tiện ích */}
            <div className="mt-3.5 pt-2.5 border-t border-slate-200/80 grid grid-cols-3 gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => downloadTicketImage(pass)}
                leftIcon={<Download className="w-3.5 h-3.5 text-slate-600" />}
                className="w-full text-xs font-semibold"
                title="Lưu ảnh vé PNG về máy"
              >
                <span className="truncate">Lưu ảnh vé</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={async () => {
                  const res = await getGoogleCalendarUrlAction(pass.appointmentId);
                  if (res.success && res.data?.url) window.open(res.data.url, "_blank");
                }}
                leftIcon={<Calendar className="w-3.5 h-3.5 text-slate-600" />}
                className="w-full text-xs font-semibold"
                title="Thêm vào Google Calendar"
              >
                <span className="truncate">Calendar</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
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
                leftIcon={<span className="text-xs">📥</span>}
                className="w-full text-xs font-semibold"
                title="Tải file lịch .ics"
              >
                <span className="truncate">File .ics</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal phóng to toàn màn hình mã QR */}
      {showZoom && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={() => setShowZoom(false)}
        >
          <div
            className="bg-white rounded-xl p-6 max-w-sm w-full text-center shadow-2xl space-y-3.5 animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700">Mã QR Check-in Quầy / Kiosk</span>
              <button
                type="button"
                onClick={() => setShowZoom(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-md bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-200">
              <span>STT TIẾP ĐÓN:</span>
              <span className="text-lg font-black text-slate-950">{queueDisplay}</span>
            </div>

            <div className="w-60 h-60 mx-auto p-3 bg-white rounded-lg border border-slate-200 shadow-md flex items-center justify-center">
              <CheckInQr value={pass.qrPayload} />
            </div>

            <div>
              <p className="text-base font-extrabold text-slate-900">{pass.patient?.fullName}</p>
              <p className="text-xs font-mono text-slate-500 mt-0.5">Mã hẹn: #{pass.bookingCode}</p>
              <p className="text-xs font-bold text-slate-700 mt-1">{pass.branch?.name}</p>
              {pass.branch?.address && (
                <p className="text-xs text-slate-500 flex items-center justify-center gap-1 mt-0.5">
                  <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                  <span>{pass.branch.address}</span>
                </p>
              )}
            </div>

            <p className="text-xs text-slate-400">
              Đưa mã này trước camera của máy quét Kiosk hoặc quầy tiếp tân để nhận phiếu số thứ tự.
            </p>

            <Button
              type="button"
              variant="secondary"
              size="md"
              fullWidth
              onClick={() => setShowZoom(false)}
            >
              Đóng phóng to
            </Button>
          </div>
        </div>
      )}
    </>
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
