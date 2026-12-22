"use client";

import Link from "next/link";
import { getAppointmentEligibility, getTelehealthEntry, useAppointmentClock } from "../../booking/hooks/useAppointmentEligibility";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import { BarcodeFormat, QRCodeWriter } from "@zxing/library";
import { CalendarPlus, Download, AlertTriangle, X, RotateCcw, CreditCard, Loader2, Video } from "lucide-react";
import { getCheckInPassAction, getMyAppointmentsAction, getGoogleCalendarUrlAction, downloadIcsAction, cancelMyAppointmentAction, getBanksAction, lookupBankAccountAction, createPayosPaymentAction } from "@/modules/client/booking/actions/booking.actions";
import type { CheckInPass, MyAppointment } from "@/modules/client/booking/models/booking.model";
import { getDoctorSlug, getBranchSlug } from "@/common/utils/slug";
import { isAuthenticationError } from "@/modules/client/booking/utils/bookingHelpers";
import { RescheduleModal } from "./RescheduleModal";
import { DoctorQueueRealtimeModal } from "./DoctorQueueRealtimeModal";
import { type AppointmentCardAction } from "./AppointmentActionsMenu";
import { getCancellationQuoteAction } from "@/modules/client/booking/actions/booking.actions";
import type { CancellationQuote } from "@/modules/client/booking/services/bookingService";

const statusInfo: Record<string, { label: string; style: string }> = {
  HOLD: { label: "Chờ thanh toán", style: "bg-amber-50 text-amber-700" },
  CONFIRMED: { label: "Đã xác nhận", style: "bg-emerald-50 text-emerald-700" },
  CHECKED_IN: { label: "Đã check-in", style: "bg-blue-50 text-blue-700" },
  COMPLETED: { label: "Hoàn thành", style: "bg-slate-100 text-slate-700" },
  CANCELLED: { label: "Đã hủy", style: "bg-red-50 text-red-700" },
  EXPIRED: { label: "Hết hạn giữ chỗ", style: "bg-slate-100 text-slate-600" },
  NO_SHOW: { label: "Không đến", style: "bg-slate-100 text-slate-500" },
};

const money = (value: number) => new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(value);
const dateLabel = (value: string | null) => value ? new Date(`${value}T00:00:00`).toLocaleDateString("vi-VN", { weekday: "long", day: "2-digit", month: "2-digit", year: "numeric" }) : "Chưa xác định";

const isTelehealthAppointment = (item: MyAppointment | CheckInPass | null | undefined): boolean => {
  if (!item) return false;
  return Boolean(
    (item as any).isTelehealth ||
    (item as any).bookingMethod?.code === "ONLINE_CONSULTATION"
  );
};

export function ProfileAppointments() {
  const now = useAppointmentClock();
  const [items, setItems] = useState<MyAppointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<"all" | "upcoming" | "history">("all");
  const [pass, setPass] = useState<CheckInPass | null>(null);
  const [passLoading, setPassLoading] = useState("");
  const [payingId, setPayingId] = useState("");
  const [cancelModalItem, setCancelModalItem] = useState<MyAppointment | null>(null);
  const [rescheduleModalItem, setRescheduleModalItem] = useState<MyAppointment | null>(null);
  const [queueModalItem, setQueueModalItem] = useState<MyAppointment | null>(null);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const router = useRouter();

  const handleContinuePayment = async (item: MyAppointment) => {
    if (payingId) return;
    setPayingId(item.id);
    setError("");
    try {
      const res = await createPayosPaymentAction(item.id, item.totalAmount);
      if (!res.success) {
        setError(res.error || "Không thể tạo liên kết thanh toán. Vui lòng thử lại.");
        return;
      }
      if (res.data?.checkoutUrl) {
        window.location.assign(res.data.checkoutUrl);
      } else {
        setError("PayOS chưa trả về liên kết thanh toán. Vui lòng thử lại.");
      }
    } catch {
      setError("Không thể kết nối cổng thanh toán. Vui lòng thử lại.");
    } finally {
      setPayingId("");
    }
  };

  // Tạo URL đặt lại lịch từ thông tin lịch đã hủy
  const buildRebookUrl = (item: MyAppointment): string => {
    const params = new URLSearchParams();
    if (item.doctor?.id) {
      params.set("type", "doctor");
      params.set("doctorId", item.doctor.id);
    } else if (item.healthPackage?.id) {
      params.set("type", "package");
      params.set("packageId", item.healthPackage.id);
    } else {
      params.set("type", "specialty");
    }
    if (item.branch?.id) params.set("branchId", item.branch.id);
    if (item.patient?.id) params.set("profileId", item.patient.id);
    if (item.service?.id) params.set("serviceId", item.service.id);
    return `/dat-lich?${params.toString()}`;
  };

  const refreshList = () => {
    void getMyAppointmentsAction().then((result) => {
      if (result.success) {
        setItems(Array.isArray(result.data) ? result.data : []);
      } else {
        if (isAuthenticationError(result.error)) {
          setIsRedirecting(true);
          router.replace(`/login?redirect=${encodeURIComponent("/profile/appointments")}`);
          return;
        }
        setError(result.error);
      }
    }).finally(() => setLoading(false));
  };

  useEffect(() => {
    refreshList();
  }, []);


  const visible = useMemo(() => (Array.isArray(items) ? items : []).filter((item) => {
    if (filter === "upcoming") return getAppointmentEligibility(item, now).isUpcoming;
    if (filter === "history") return !getAppointmentEligibility(item, now).isUpcoming;
    return true;
  }), [filter, items, now]);

  const showQr = async (id: string) => {
    setPassLoading(id); setError("");
    const result = await getCheckInPassAction(id);
    if (result.success) {
      setPass(result.data);
    } else {
      if (isAuthenticationError(result.error)) {
        setIsRedirecting(true);
        router.replace(`/login?redirect=${encodeURIComponent("/profile/appointments")}`);
        return;
      }
      setError(result.error);
    }
    setPassLoading("");
  };

  if (isRedirecting) {
    return (
      <div className="mx-auto max-w-6xl py-24 text-center">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-emerald-600 border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]" />
        <p className="mt-4 text-sm font-medium text-slate-600">Phiên đăng nhập hết hạn hoặc chưa đăng nhập. Đang chuyển hướng...</p>
      </div>
    );
  }

  return <div className="mx-auto max-w-6xl px-1 sm:px-0">
    <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <Link href="/profile" className="text-xs sm:text-sm font-semibold text-emerald-700 hover:underline">← Hồ sơ cá nhân</Link>
        <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-slate-950">Quản lý lịch khám</h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-500">Theo dõi lịch hẹn, phiếu khám điện tử và mã QR check-in.</p>
      </div>

    </div>
    <div className="mb-6 flex w-full sm:w-fit rounded-lg border border-slate-200 bg-white overflow-hidden shadow-2xs">
      {([['all', 'Tất cả'], ['upcoming', 'Sắp tới'], ['history', 'Lịch sử']] as const).map(([key, label]) => (
        <button
          key={key}
          onClick={() => setFilter(key)}
          className={`flex-1 sm:flex-initial border-r border-slate-200 px-4 sm:px-5 py-2 text-xs sm:text-sm font-semibold last:border-r-0 transition cursor-pointer ${filter === key ? "bg-emerald-50 text-emerald-800 font-bold" : "text-slate-600 hover:bg-slate-50"
            }`}
        >
          {label}
        </button>
      ))}
    </div>
    {error && !isAuthenticationError(error) && <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-xs sm:text-sm text-red-700">{error}</div>}
    {loading ? <div className="space-y-4">{[1, 2, 3].map(i => <div key={i} className="h-44 rounded-xl animate-pulse bg-slate-100" />)}</div> : visible.length === 0 ? <div className="rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center"><p className="font-semibold text-slate-700">Chưa có lịch khám phù hợp</p></div> : <div className="space-y-4">{visible.map(item => {
      const status = statusInfo[item.status] ?? { label: item.status, style: "bg-slate-100 text-slate-600" };
      const bookingMethodCode = item.bookingMethod?.code;
      const eligibility = getAppointmentEligibility(item, now);
      const canViewPass = ["CONFIRMED", "CHECKED_IN", "COMPLETED", "NO_SHOW"].includes(item.status);
      const telehealth = isTelehealthAppointment(item);
      const entry = telehealth ? getTelehealthEntry(item, now) : null;
      const followupHref = `/dat-lich?flow=followup&doctor=${item.doctor ? getDoctorSlug(item.doctor) : item.doctorId || ""}&branch=${item.branch ? getBranchSlug(item.branch) : item.branchId || ""}&profileId=${item.patient?.id || ""}&appointmentId=${item.id}&lastVisit=${item.appointmentDate ? item.appointmentDate.slice(0, 10).split("-").reverse().join("-") : ""}`;
      const actions: AppointmentCardAction[] = [];
      if (canViewPass && entry?.canJoin) actions.push({ label: 'Xem phiếu khám', onSelect: () => void showQr(item.id) });
      if (!telehealth && bookingMethodCode !== 'HEALTH_PACKAGE' && item.status === 'CHECKED_IN') {
        actions.push({ label: 'Xem hàng đợi', onSelect: () => setQueueModalItem(item) });
      }
      if (['CHECKED_IN', 'COMPLETED'].includes(item.status)) actions.push({ label: 'Đặt lịch tái khám', href: followupHref });
      if (eligibility.canReschedule) actions.push({ label: 'Đổi lịch khám', onSelect: () => setRescheduleModalItem(item) });
      if (eligibility.canCancel) actions.push({ label: 'Hủy lịch hẹn', destructive: true, onSelect: () => setCancelModalItem(item) });
      const title = bookingMethodCode === "ONLINE_CONSULTATION"
        ? `Tư vấn online${item.doctor ? ` với ${item.doctor.fullName}` : ""}`
        : bookingMethodCode === "CONSULTATION" || bookingMethodCode === "DOCTOR"
          ? (item.doctor ? `Khám với ${item.doctor.fullName}` : "Khám với bác sĩ")
          : bookingMethodCode === "HEALTH_PACKAGE"
            ? item.healthPackage?.name || item.service?.name || "Gói khám sức khỏe"
            : item.service?.name
            || item.healthPackage?.name
            || (item.specialty ? `Khám chuyên khoa ${item.specialty}` : (item.doctor ? `Khám với ${item.doctor.fullName}` : "Lịch khám"));
      return (
        <article key={item.id} className="rounded-xl border border-slate-200 bg-[#28a745]/[0.06] shadow-2xs transition hover:border-slate-300 overflow-hidden">
          <div className="grid items-start gap-4 p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_292px]">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                  {item.bookingMethod?.name || (item.healthPackage ? "Gói khám sức khỏe" : item.doctor && !item.service ? "Khám với bác sĩ" : "Khám chuyên khoa")}
                </span>
                {item.groupType === "FAMILY" && (
                  <span className="rounded bg-teal-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-teal-700 border border-teal-200">
                    Đặt khám gia đình
                  </span>
                )}
                <span className="text-slate-300">·</span>
                <span className="font-mono text-xs text-slate-400">#{item.bookingCode || item.id}</span>
                {item.queueNumber != null && (
                  <span className="rounded bg-emerald-100 px-2 py-0.5 text-[11px] font-black text-emerald-800">
                    STT: {String(item.queueNumber).padStart(2, "0")}
                  </span>
                )}
                <span className={`px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold rounded ${status.style}`}>
                  {status.label}
                </span>
              </div>

              <h2 className="mt-1.5 text-base sm:text-lg font-bold text-slate-900">{title}</h2>

              {/* Thông tin ca khám */}
              <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-600">
                <div>
                  <span className="text-slate-400">Thời gian: </span>
                  <span className="font-medium text-slate-900">
                    {item.startTime ? `${item.startTime}–${item.endTime}, ` : ""}
                    {dateLabel(item.appointmentDate)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400">Cơ sở: </span>
                  <span>
                    <strong className="font-semibold text-slate-800">{item.branch?.name || "VitaCare"}</strong>
                    {item.room?.name ? ` · ${item.room.code} (${item.room.name})` : ""}
                  </span>
                </div>
                {item.doctor && (
                  <div>
                    <span className="text-slate-400">Bác sĩ: </span>
                    <span className="font-semibold text-slate-800">{item.doctor.fullName}</span>
                  </div>
                )}
              </div>

              {item.branch?.address && (
                <p className="mt-1.5 text-[11px] text-slate-400">Địa chỉ: {item.branch.address}</p>
              )}
              {canViewPass && entry && !entry.canJoin && (
                <p className="mt-2 flex items-start gap-1.5 text-xs leading-5 text-slate-600">
                  <Video aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{entry.label}{entry.label === 'Chưa đến giờ tư vấn' ? ' · Phòng mở trước giờ hẹn 15 phút.' : ''}</span>
                </p>
              )}
            </div>

            <aside className="flex flex-col gap-3 border-t border-slate-200 pt-4 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
              <div className="flex items-center justify-between lg:flex-col lg:items-end lg:text-right">
                <p className="text-xs font-medium text-slate-500">Tổng thanh toán</p>
                <p className="text-lg font-semibold tabular-nums text-slate-900">{money(item.totalAmount)}</p>
              </div>
              <div className="flex flex-col gap-2 sm:w-fit sm:min-w-[176px] lg:ml-auto">
                {canViewPass && entry?.canJoin ? (
                  <Link href={`/tu-van-truc-tuyen/${item.id}`} className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg bg-[#28a745] px-3.5 text-xs font-medium text-white transition hover:brightness-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#28a745]">
                    <Video aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />Vào phòng tư vấn
                  </Link>
                ) : canViewPass ? (
                  <button type="button" disabled={passLoading === item.id} onClick={() => void showQr(item.id)} className="inline-flex h-8 w-full cursor-pointer items-center justify-center whitespace-nowrap rounded-lg bg-[#28a745] px-3.5 text-xs font-medium text-white transition hover:brightness-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#28a745] disabled:cursor-not-allowed disabled:opacity-50">
                    {passLoading === item.id ? "Đang tải..." : "Xem phiếu khám"}
                  </button>
                ) : item.status === 'HOLD' ? (
                  <button
                    type="button"
                    disabled={payingId === item.id}
                    onClick={() => void handleContinuePayment(item)}
                    className="inline-flex h-8 w-full cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#28a745] px-3.5 text-xs font-medium text-white transition hover:brightness-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#28a745] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {payingId === item.id && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    {payingId === item.id ? "Đang chuyển..." : "Tiếp tục thanh toán"}
                  </button>
                ) : ['CANCELLED', 'EXPIRED'].includes(item.status) ? (
                  <button type="button" onClick={() => router.push(buildRebookUrl(item))} className="inline-flex h-8 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-blue-100 px-3.5 text-xs font-medium text-blue-800 transition-colors hover:bg-blue-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">
                    <RotateCcw aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />Đặt lại lịch
                  </button>
                ) : null}
                {actions.length > 0 && (
                  <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1 pt-0.5 text-xs font-medium">
                    {actions.map((action, actionIdx) => (
                      <span key={action.label} className="inline-flex items-center gap-3">
                        {actionIdx > 0 && <span aria-hidden="true" className="text-slate-300">·</span>}
                        {action.href ? (
                          <Link
                            href={action.href}
                            className={action.destructive ? "text-rose-600 hover:text-rose-700 hover:underline" : "text-slate-600 hover:text-emerald-700 hover:underline"}
                          >
                            {action.label}
                          </Link>
                        ) : (
                          <button
                            type="button"
                            onClick={action.onSelect}
                            className={`cursor-pointer ${action.destructive ? "text-rose-600 hover:text-rose-700 hover:underline" : "text-slate-600 hover:text-emerald-700 hover:underline"}`}
                          >
                            {action.label}
                          </button>
                        )}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </aside>
          </div>
        </article>
      );
    })}</div>}
    {pass && <QrModal pass={pass} onClose={() => setPass(null)} />}
    {cancelModalItem && (
      <CancelAppointmentModal
        item={cancelModalItem}
        onClose={() => setCancelModalItem(null)}
        onSuccess={(msg) => {
          setCancelModalItem(null);
          toast.success(msg || "Hủy lịch khám thành công.");
          refreshList();
        }}
      />
    )}
    {rescheduleModalItem && (
      <RescheduleModal
        item={rescheduleModalItem}
        onClose={() => setRescheduleModalItem(null)}
        onSuccess={(msg) => {
          setRescheduleModalItem(null);
          toast.success(msg || "Đổi lịch khám thành công.");
          refreshList();
        }}
      />
    )}
    {queueModalItem && (
      <DoctorQueueRealtimeModal
        appointmentId={queueModalItem.id}
        onClose={() => setQueueModalItem(null)}
      />
    )}
  </div>;
}




function TelehealthEntryButton({ appointment, appointmentId, now }: {
  appointment: Pick<MyAppointment, 'appointmentDate' | 'startTime' | 'endTime' | 'status'>;
  appointmentId: string;
  now: number;
}) {
  const entry = getTelehealthEntry(appointment, now);
  const content = <><Video aria-hidden="true" className="h-4 w-4 shrink-0" /><span>{entry.label}</span></>;
  const buttonClass = "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors";
  return entry.canJoin ? (
    <Link href={`/tu-van-truc-tuyen/${appointmentId}`} className={`${buttonClass} border-emerald-200 bg-emerald-50 text-emerald-800 hover:border-emerald-300 hover:bg-emerald-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600`}>
      {content}
    </Link>
  ) : (
    <div>
      <button type="button" disabled className={`${buttonClass} cursor-not-allowed border-slate-200 bg-slate-50 text-slate-500`}>{content}</button>
      {entry.label === 'Chưa đến giờ tư vấn' && <p className="mt-1.5 text-center text-xs text-slate-500">Phòng mở trước giờ hẹn 15 phút.</p>}
    </div>
  );
}

function QrModal({ pass, onClose }: { pass: CheckInPass; onClose: () => void }) {
  const now = useAppointmentClock();
  const historical = ['COMPLETED', 'NO_SHOW'].includes(pass.status);
  const matrix = new QRCodeWriter().encode(pass.qrPayload, BarcodeFormat.QR_CODE, 33, 33, new Map());
  const quietZone = 4;
  const cells: React.ReactNode[] = [];
  for (let y = 0; y < matrix.getHeight(); y += 1) for (let x = 0; x < matrix.getWidth(); x += 1) if (matrix.get(x, y)) cells.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />);


  const doctorTitle = pass.doctor
    ? `${pass.doctor.academicRank ? pass.doctor.academicRank + " " : ""}${pass.doctor.fullName}`
    : pass.healthPackage?.name || "Bác sĩ chuyên khoa";

  const queueDisplay = pass.queueNumber != null
    ? String(pass.queueNumber).padStart(2, "0")
    : pass.estimatedQueueNumber != null
      ? String(pass.estimatedQueueNumber).padStart(2, "0")
      : "—";

  return (
    <div className="fixed inset-0 z-[10000] grid place-items-center overflow-y-auto bg-slate-950/60 p-3 sm:p-4" onClick={onClose}>
      <section
        className="relative my-auto w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 text-center shadow-2xl max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Đóng"
          className="absolute right-3 top-3 px-2.5 py-1 text-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 rounded"
        >
          ×
        </button>

        {/* Header */}
        <div className="border-b border-slate-200 pb-3">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
            {pass.branch?.name || "Hệ Thống Phòng Khám Đa Khoa VitaCare"}
          </p>
          <h2 className="mt-0.5 text-xl font-black text-slate-900">{isTelehealthAppointment(pass) ? 'Phiếu tư vấn trực tuyến' : 'Phiếu khám bệnh điện tử'}</h2>
          {historical && <p className="mt-1 text-xs font-medium text-slate-600">{statusInfo[pass.status]?.label} · Phiếu lưu trữ</p>}
          {pass.branch?.address && (
            <p className="mt-0.5 text-[11px] text-slate-500">{pass.branch.address}</p>
          )}
        </div>

        {/* Phía trên: QR Code & Số thứ tự */}
        <div className="mt-4 flex items-center justify-between gap-4 bg-slate-50/80 p-3.5 rounded-lg">
          <div className="flex items-center gap-3.5 min-w-0 flex-1">
            <div className="w-20 h-20 shrink-0 bg-white rounded-lg p-1 shadow-2xs flex items-center justify-center">
              <svg
                viewBox={`${-quietZone} ${-quietZone} ${matrix.getWidth() + quietZone * 2} ${matrix.getHeight() + quietZone * 2}`}
                className="aspect-square w-full bg-white text-slate-950"
                shapeRendering="crispEdges"
              >
                <rect x={-quietZone} y={-quietZone} width={matrix.getWidth() + quietZone * 2} height={matrix.getHeight() + quietZone * 2} fill="white" />
                <g fill="currentColor">{cells}</g>
              </svg>
            </div>
            <div className="text-left min-w-0 flex-1">
              <p className="font-mono text-xs text-slate-400">
                Mã hẹn: <span className="font-bold text-slate-800">#{pass.bookingCode}</span>
              </p>
              <p className="text-sm font-bold text-slate-900 mt-0.5 truncate">{pass.patient?.fullName || "—"}</p>
              <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                {[pass.patient?.nationalId ? `CCCD: ${pass.patient.nationalId}` : null, pass.patient?.phoneNumber ? `SĐT: ${pass.patient.phoneNumber}` : null].filter(Boolean).join(" · ") || "—"}
              </p>
            </div>
          </div>
          {pass.bookingMethod?.code !== 'HEALTH_PACKAGE' && <div className="shrink-0 text-right pl-3">
            <span className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400 block">
              STT khám
            </span>
            <span className="text-3xl sm:text-4xl font-black text-slate-900 block leading-tight">
              {queueDisplay}
            </span>
          </div>}
        </div>

        {/* Phía dưới: Thông tin chi tiết - Dạng key-value thoáng đãng, không đóng khung */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3 text-xs text-left bg-white/70 rounded-lg p-3.5 border border-slate-100">
          <div>
            <span className="text-[10.5px] uppercase font-semibold text-slate-400 block">Chuyên khoa</span>
            <span className="font-semibold text-slate-800 text-[12.5px] mt-0.5 block">
              {pass.specialty || "Khám chuyên khoa"}
            </span>
          </div>

          <div>
            <span className="text-[10.5px] uppercase font-semibold text-slate-400 block">Dịch vụ / Gói khám</span>
            <span className="font-semibold text-slate-900 text-[12.5px] mt-0.5 block truncate">
              {isTelehealthAppointment(pass) ? 'Tư vấn trực tuyến' : pass.healthPackage?.name || (pass as any).packageName || (pass as any).serviceName || "Khám chuyên khoa tiêu chuẩn"}
            </span>
          </div>

          {pass.bookingMethod?.code !== 'HEALTH_PACKAGE' && <div>
            <span className="text-[10.5px] uppercase font-semibold text-slate-400 block">Bác sĩ phụ trách</span>
            <span className="font-semibold text-slate-900 text-[12.5px] mt-0.5 block truncate">
              {doctorTitle}
            </span>
          </div>}

          {pass.bookingMethod?.code !== 'HEALTH_PACKAGE' && <div>
            <span className="text-[10.5px] uppercase font-semibold text-slate-400 block">Phòng khám</span>
            <span className="font-medium text-slate-800 text-[12.5px] mt-0.5 block truncate">
              {isTelehealthAppointment(pass) ? 'Phòng tư vấn trực tuyến' : pass.room ? `${pass.room.code} · ${pass.room.name}` : "Phòng tiếp nhận"}
            </span>
          </div>}

          <div>
            <span className="text-[10.5px] uppercase font-semibold text-slate-400 block">Thời gian khám</span>
            <span className="font-bold text-slate-900 text-[12.5px] mt-0.5 block">
              {pass.startTime}–{pass.endTime}, {pass.appointmentDate}
            </span>
          </div>

          <div>
            <span className="text-[10.5px] uppercase font-semibold text-slate-400 block">Tiền khám (Đã thanh toán)</span>
            <span className="text-sm font-black text-slate-900 mt-0.5 block">
              {money(pass.totalAmount || 0)}
            </span>
          </div>
        </div>

        {/* Footer Note */}
        <p className="mt-3.5 rounded-lg bg-amber-50/80 p-2.5 text-left text-[11px] leading-relaxed text-amber-900">
          <strong className="font-semibold">Lưu ý:</strong> {historical ? 'Phiếu dùng để xem lại thông tin lịch hẹn. Mã QR đã hết hiệu lực, không dùng để check-in hoặc vào phòng tư vấn.' : isTelehealthAppointment(pass) ? 'Quý khách vui lòng lưu mã QR xác nhận lịch hẹn và vào phòng tư vấn trực tuyến đúng giờ. Chuẩn bị camera, micro và kết nối Internet ổn định.' : 'Quý khách vui lòng đến trước 10–15 phút và xuất trình mã QR này tại quầy tiếp đón.'}
        </p>

        {/* Telehealth Consultation Button */}
        {isTelehealthAppointment(pass) && !historical && (
          <div className="mt-3.5">
            <TelehealthEntryButton appointment={pass} appointmentId={pass.appointmentId} now={now} />
          </div>
        )}

        {/* Calendar Sync Buttons */}
        <div className="mt-2.5 flex flex-col sm:flex-row gap-2">
          <button
            type="button"
            onClick={async () => {
              const res = await getGoogleCalendarUrlAction(pass.appointmentId);
              if (res.success && res.data?.url) window.open(res.data.url, "_blank");
            }}
            className="flex-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold py-2 px-3 flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <CalendarPlus className="w-3.5 h-3.5 text-emerald-600" />
            <span>Thêm Google Calendar</span>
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
            className="flex-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold py-2 px-3 flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-600" />
            <span>Tải file .ics</span>
          </button>
        </div>
      </section>
    </div>
  );
}

export function CancelAppointmentModal({
  item,
  onClose,
  onSuccess,
  embedded = false,
}: {
  item: MyAppointment;
  onClose: () => void;
  onSuccess: (msg: string) => void;
  embedded?: boolean;
}) {
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState("");
  const confirmBusy = useRef(false);
  const [quote, setQuote] = useState<CancellationQuote | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(true);
  const [quoteError, setQuoteError] = useState("");
  const [quoteRefresh, setQuoteRefresh] = useState(0);

  useEffect(() => {
    let mounted = true;
    setQuote(null);
    setQuoteLoading(true);
    setQuoteError("");
    getCancellationQuoteAction(item.id).then(res => {
      if (!mounted) return;
      if (res.success) setQuote(res.data);
      else setQuoteError(res.error || "Không tải được khoản hoàn. Vui lòng thử lại.");
    }).catch(() => {
      if (mounted) setQuoteError("Không tải được khoản hoàn. Vui lòng thử lại.");
    }).finally(() => {
      if (mounted) setQuoteLoading(false);
    });
    return () => { mounted = false; };
  }, [item.id, quoteRefresh]);

  const isPaid = quote?.isPaid ?? (
    (item.paymentStatus || "").toUpperCase() === "SUCCESS" ||
    (item.paymentStatus || "").toUpperCase() === "PAID" ||
    (item.invoiceStatus || "").toUpperCase() === "PAID");
  const needsRefundBank = isPaid && !!quote && quote.refundAmount !== 0;

  const [banks, setBanks] = useState<any[]>([]);
  const [selectedBank, setSelectedBank] = useState<any | null>(null);
  const [accountNumber, setAccountNumber] = useState("");
  const [accountName, setAccountName] = useState("");
  const [verifiedKey, setVerifiedKey] = useState("");
  const [verifyingAccount, setVerifyingAccount] = useState(false);
  const [lookupError, setLookupError] = useState("");

  useEffect(() => {
    if (!needsRefundBank || !selectedBank?.bin || accountNumber.length < 6) {
      setAccountName("");
      setVerifiedKey("");
      setVerifyingAccount(false);
      return;
    }
    const targetBin = String(selectedBank.bin);
    const targetAcc = accountNumber;
    const key = `${targetBin}:${targetAcc}`;
    let active = true;
    const timer = setTimeout(async () => {
      setVerifyingAccount(true);
      setLookupError("");
      try {
        const lookup = await lookupBankAccountAction(targetBin, targetAcc);
        if (!active) return;
        const lookupName = lookup.success ? lookup.data?.accountName?.trim().toUpperCase() || "" : "";
        if (!lookupName) {
          setAccountName("");
          setVerifiedKey("");
          setLookupError(lookup.success ? lookup.data?.message || "Không tìm thấy tài khoản tại ngân hàng đã chọn." : lookup.error || "Chưa xác thực được tài khoản ngân hàng.");
        } else {
          setAccountName(lookupName);
          setVerifiedKey(key);
        }
      } catch {
        if (!active) return;
        setAccountName("");
        setVerifiedKey("");
      } finally {
        if (active) setVerifyingAccount(false);
      }
    }, 500);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [needsRefundBank, selectedBank?.bin, accountNumber]);

  useEffect(() => {
    if (!needsRefundBank) return;
    let mounted = true;
    getBanksAction().then((res) => {
      if (mounted && res.success && Array.isArray(res.data) && res.data.length > 0) {
        setBanks(res.data);
        const defaultBank = res.data.find((b: any) => b.code === "MB" || b.shortName === "MBBank") || res.data[0];
        if (defaultBank) setSelectedBank(defaultBank);
      }
    });
    return () => {
      mounted = false;
    };
  }, [needsRefundBank]);

  const handleConfirmCancel = async () => {
    if (confirmBusy.current || !quote || quoteLoading) return;
    if (!quote.cancellationReasons?.includes(reason)) {
      setModalError("Vui lòng chọn lý do hủy lịch.");
      return;
    }
    const cleanAcc = accountNumber.replace(/\D/g, "");
    if (needsRefundBank) {
      if (!selectedBank?.bin) {
        setModalError("Vui lòng chọn ngân hàng nhận hoàn tiền.");
        return;
      }
      if (cleanAcc.length < 6) {
        setModalError("Vui lòng nhập số tài khoản từ 6 chữ số trở lên để nhận hoàn tiền.");
        return;
      }
    }

    confirmBusy.current = true;
    setSubmitting(true);
    setModalError("");
    setLookupError("");
    let cancellationStarted = false;
    try {
      let verifiedName = "";
      if (needsRefundBank) {
        const key = `${selectedBank.bin}:${cleanAcc}`;
        if (verifiedKey === key && accountName) {
          verifiedName = accountName;
        } else {
          setVerifyingAccount(true);
          const lookup = await lookupBankAccountAction(selectedBank.bin, cleanAcc);
          setVerifyingAccount(false);
          verifiedName = lookup.success ? lookup.data?.accountName?.trim().toUpperCase() || "" : "";
          if (!verifiedName) {
            setLookupError(lookup.success ? lookup.data?.message || "Không tìm thấy tài khoản tại ngân hàng đã chọn." : lookup.error || "Chưa xác thực được tài khoản ngân hàng. Vui lòng thử lại.");
            return;
          }
          setAccountName(verifiedName);
          setVerifiedKey(key);
        }
      }
      const refundBank = needsRefundBank ? {
        bankCode: selectedBank?.code,
        bankName: selectedBank?.shortName || selectedBank?.name,
        bankBin: selectedBank?.bin,
        accountNumber: cleanAcc,
        accountName: verifiedName,
      } : undefined;

      cancellationStarted = true;
      const res = await cancelMyAppointmentAction(item.id, reason, refundBank, quote.quoteKey);
      if (res.success) {
        onSuccess(res.data?.message || "Hủy lịch khám thành công.");
      } else {
        if (isAuthenticationError(res.error)) {
          window.location.href = `/login?redirect=${encodeURIComponent("/profile/appointments")}`;
          return;
        }
        setModalError(res.error || "Không thể hủy lịch khám. Vui lòng thử lại.");
      }
    } catch {
      setModalError(cancellationStarted
        ? "Chưa xác nhận được kết quả hủy lịch. Vui lòng tải lại danh sách trước khi thử lại."
        : "Không thể kết nối hệ thống kiểm tra ngân hàng. Lịch chưa được hủy; vui lòng thử lại.");
    } finally {
      setVerifyingAccount(false);
      confirmBusy.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div className={embedded ? '' : "fixed inset-0 z-[10000] grid place-items-center overflow-y-auto bg-slate-950/60 p-3 sm:p-4"} onClick={embedded || submitting ? undefined : onClose}>
      <section className={embedded ? "relative" : "relative my-auto w-full max-w-md rounded-2xl bg-white p-5 sm:p-6 shadow-2xl border border-slate-200 max-h-[92vh] overflow-y-auto"} onClick={(e) => e.stopPropagation()}>
        <button type="button" disabled={submitting} onClick={onClose} aria-label="Đóng" className="absolute right-3.5 top-3.5 p-1 text-slate-400 hover:text-slate-700 rounded-lg">
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 text-rose-600 mb-4 pr-6">
          <div className="shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-base sm:text-lg">Xác nhận hủy lịch khám</h3>
            <p className="text-xs text-slate-500 font-mono">#{item.bookingCode || item.id}</p>
          </div>
        </div>

        <div className="my-4 space-y-2 border-b border-slate-200 pb-4 text-xs leading-5 text-slate-600">
          <p><strong>Dịch vụ:</strong> {item.healthPackage?.name || item.service?.name || "Khám chuyên khoa"}</p>
          {item.doctor && <p><strong>Bác sĩ:</strong> {item.doctor.fullName}</p>}
          <p><strong>Thời gian:</strong> {item.startTime ? `${item.startTime}–${item.endTime}, ` : ""}{dateLabel(item.appointmentDate)}</p>
          <p><strong>Cơ sở:</strong> {item.branch?.name || "VitaCare"}</p>
        </div>

        <div className="my-4 space-y-2 text-xs leading-5 text-slate-600">
          <p className="font-semibold text-slate-900">Chính sách hủy lịch & Hoàn tiền:</p>
          <ul className="list-disc pl-4 space-y-1">
            <li>Trước giờ khám từ 24 giờ: tự duyệt hoàn 95% khoản thực trả.</li>
            <li>Từ 2 đến dưới 24 giờ: tự duyệt hoàn 80% khoản thực trả.</li>
            <li>Dưới 2 giờ hoặc thiếu dữ liệu tính tiền: không hoàn tiền, không xét duyệt thủ công.</li>
          </ul>
          <p>Khoản hoàn tính sau giảm giá, chỉ áp dụng cho lịch đang hủy. Các khoản đủ điều kiện sẽ được Quản lý cơ sở xét duyệt trước khi nhân viên tiếp nhận thực hiện chuyển tiền.</p>
        </div>

        <div className="my-4 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-700" aria-live="polite" aria-busy={quoteLoading}>
          {quoteLoading ? <p>Đang tính khoản hoàn…</p> : quoteError ? (
            <><p role="alert">{quoteError}</p><button type="button" onClick={() => setQuoteRefresh(value => value + 1)} className="mt-2 rounded-lg px-2 py-1 font-semibold text-emerald-800 underline focus-visible:outline focus-visible:outline-2">Tải lại khoản hoàn</button></>
          ) : quote && (!quote.isPaid ? <p>Lịch chưa thanh toán, không phát sinh khoản hoàn.</p> : (
            <dl className="space-y-1 tabular-nums">
              <div className="flex justify-between gap-3"><dt>Thực trả cho lịch này</dt><dd>{quote.paidAmount === null ? "Không xác định" : `${quote.paidAmount.toLocaleString("vi-VN")} đ`}</dd></div>
              {quote.refundAmount === 0 ? <>
                <div className="flex justify-between gap-3"><dt>Số tiền hoàn</dt><dd>0 đ</dd></div>
                <div><dt className="font-semibold text-slate-900">Không hoàn tiền</dt><dd>Lịch bị hủy dưới 2 giờ trước giờ khám hoặc thiếu dữ liệu tính tiền. Yêu cầu không chuyển quản lý xét duyệt.</dd></div>
              </> : <>
                <div className="flex justify-between gap-3"><dt>Khoản giữ lại ({100 - quote.refundRate!}%)</dt><dd>{quote.retainedAmount == null ? "Chưa xác định" : `${quote.retainedAmount.toLocaleString("vi-VN")} đ`}</dd></div>
                <div className="flex justify-between gap-3 font-semibold text-emerald-800"><dt>Sẽ được hoàn ({quote.refundRate}%)</dt><dd>{quote.refundAmount!.toLocaleString("vi-VN")} đ</dd></div>
              </>}
            </dl>
          ))}
        </div>

        {/* PHẦN NHẬP THÔNG TIN TÀI KHOẢN NHẬN TIỀN HOÀN KHI ĐÃ THANH TOÁN */}
        {needsRefundBank && (
          <div className="my-4 space-y-3 border-t border-slate-200 pt-4">
            <div className="flex items-center gap-1.5 text-[var(--color-brand-dark)] font-bold text-xs">
              <CreditCard className="w-4 h-4 text-[var(--color-brand-dark)]" />
              <span>Thông tin nhận hoàn tiền</span>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Ngân hàng thụ hưởng:
              </label>
              <select
                disabled={submitting}
                value={selectedBank?.bin || ""}
                onChange={(e) => {
                  const b = banks.find((item) => String(item.bin) === e.target.value);
                  setSelectedBank(b || null);
                  setLookupError("");
                }}
                className="w-full rounded-lg border border-slate-300 p-2 text-xs bg-white focus:border-brand focus:outline-none"
              >
                {banks.map((b) => (
                  <option key={b.bin} value={b.bin}>
                    {b.shortName || b.code} - {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Số tài khoản ngân hàng:
              </label>
              <input
                disabled={submitting}
                type="text"
                inputMode="numeric"
                autoComplete="off"
                aria-busy={verifyingAccount}
                value={accountNumber}
                onChange={(e) => {
                  setAccountNumber(e.target.value.replace(/\D/g, '').slice(0, 34));
                  setLookupError("");
                }}
                placeholder="Nhập số tài khoản..."
                className="w-full rounded-lg border border-slate-300 p-2 text-xs font-medium focus:border-brand focus:outline-none bg-white"
              />
              {verifyingAccount && <p role="status" className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500"><Loader2 aria-hidden="true" className="h-3.5 w-3.5 animate-spin" />Đang tra cứu tên chủ tài khoản…</p>}
            </div>

            {!verifyingAccount && accountName && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs">
                <span className="text-[11px] font-medium text-emerald-800 block">Chủ tài khoản thụ hưởng:</span>
                <span className="font-bold text-slate-900 text-sm">{accountName}</span>
              </div>
            )}

            {lookupError && (
              <p className="text-[11px] text-red-600 font-medium bg-red-50 p-2 rounded border border-red-200">
                {lookupError}
              </p>
            )}
          </div>
        )}

        {modalError && (
          <div className="mb-3 rounded-lg border border-red-200 bg-red-50 p-2 text-xs text-red-700">
            {modalError}
          </div>
        )}

        <div className="mt-3">
          <label htmlFor="appointment-cancellation-reason" className="block text-xs font-semibold text-slate-700 mb-1">Lý do hủy lịch:</label>
          <select
            id="appointment-cancellation-reason"
            required
            disabled={submitting || quoteLoading}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs focus:border-brand focus:outline-none"
          >
            <option value="">Chọn lý do hủy lịch</option>
            {quote?.cancellationReasons?.map(option => <option key={option} value={option}>{option}</option>)}
          </select>
        </div>

        <div className="mt-5 flex gap-2 justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
          >
            Đóng
          </button>
          <button
            type="button"
            onClick={handleConfirmCancel}
            disabled={submitting || quoteLoading || !quote || !reason || (needsRefundBank && (!selectedBank?.bin || accountNumber.length < 6 || verifyingAccount))}
            className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
          >
            {submitting ? verifyingAccount ? "Đang kiểm tra tài khoản…" : "Đang hủy lịch…" : "Xác nhận hủy lịch"}
          </button>
        </div>
      </section>
    </div>
  );
}
