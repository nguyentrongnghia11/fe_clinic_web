"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { BarcodeFormat, QRCodeWriter } from "@zxing/library";
import { CalendarPlus, Download, AlertTriangle, X, RotateCcw, CreditCard, CheckCircle2, Loader2, Search, Video } from "lucide-react";
import { getCheckInPassAction, getMyAppointmentsAction, getMyClinicalOrderPassAction, getGoogleCalendarUrlAction, downloadIcsAction, cancelMyAppointmentAction, getBanksAction, lookupBankAccountAction } from "@/modules/client/booking/actions/booking.actions";
import type { CheckInPass, ClinicalOrderPass, MyAppointment } from "@/modules/client/booking/services/bookingService";
import { getDoctorSlug, getBranchSlug } from "@/common/utils/slug";
import { isAuthenticationError } from "@/modules/client/booking/utils/bookingHelpers";
import { RescheduleModal } from "./RescheduleModal";

const statusInfo: Record<string, { label: string; style: string }> = {
  HOLD: { label: "Chờ thanh toán", style: "bg-amber-50 text-amber-700" },
  CONFIRMED: { label: "Đã xác nhận", style: "bg-emerald-50 text-emerald-700" },
  CHECKED_IN: { label: "Đã check-in", style: "bg-blue-50 text-blue-700" },
  COMPLETED: { label: "Hoàn thành", style: "bg-slate-100 text-slate-700" },
  CANCELLED: { label: "Đã hủy", style: "bg-red-50 text-red-700" },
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
  const [items, setItems] = useState<MyAppointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<"all" | "upcoming" | "history">("all");
  const [pass, setPass] = useState<CheckInPass | null>(null);
  const [passLoading, setPassLoading] = useState("");
  const [clinicalPass, setClinicalPass] = useState<ClinicalOrderPass | null>(null);
  const [clinicalLoading, setClinicalLoading] = useState("");
  const [cancelModalItem, setCancelModalItem] = useState<MyAppointment | null>(null);
  const [rescheduleModalItem, setRescheduleModalItem] = useState<MyAppointment | null>(null);
  const [successToast, setSuccessToast] = useState("");
  const [isRedirecting, setIsRedirecting] = useState(false);
  const router = useRouter();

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
    if (filter === "upcoming") return ["HOLD", "CONFIRMED", "CHECKED_IN"].includes(item.status);
    if (filter === "history") return ["COMPLETED", "CANCELLED", "NO_SHOW"].includes(item.status);
    return true;
  }), [filter, items]);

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
  const showClinicalPass = async (id: string) => {
    setClinicalLoading(id); setError("");
    const result = await getMyClinicalOrderPassAction(id);
    if (result.success) {
      setClinicalPass(result.data);
    } else {
      if (isAuthenticationError(result.error)) {
        setIsRedirecting(true);
        router.replace(`/login?redirect=${encodeURIComponent("/profile/appointments")}`);
        return;
      }
      setError(result.error);
    }
    setClinicalLoading("");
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
      <Link href="/dat-lich" className="w-full sm:w-auto rounded-lg bg-[#28a745] px-5 py-2.5 text-center text-xs sm:text-sm font-semibold text-white hover:bg-[#218838] transition shadow-xs">
        Đặt lịch mới
      </Link>
    </div>
    <div className="mb-6 flex w-full sm:w-fit rounded-lg border border-slate-200 bg-white overflow-hidden shadow-2xs">
      {([['all', 'Tất cả'], ['upcoming', 'Sắp tới'], ['history', 'Lịch sử']] as const).map(([key, label]) => (
        <button
          key={key}
          onClick={() => setFilter(key)}
          className={`flex-1 sm:flex-initial border-r border-slate-200 px-4 sm:px-5 py-2 text-xs sm:text-sm font-semibold last:border-r-0 transition cursor-pointer ${
            filter === key ? "bg-emerald-50 text-emerald-800 font-bold" : "text-slate-600 hover:bg-slate-50"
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
      const title = bookingMethodCode === "ONLINE_CONSULTATION"
        ? `Tư vấn online${item.doctor ? ` với ${item.doctor.fullName}` : ""}`
        : item.healthPackage?.name
          || item.service?.name
          || (item.specialty ? `Khám chuyên khoa ${item.specialty}` : (item.doctor ? `Khám với ${item.doctor.fullName}` : "Lịch khám"));
      return (
        <article key={item.id} className="rounded-xl border border-slate-200 bg-white shadow-2xs transition hover:border-slate-300 overflow-hidden">
          <div className="grid gap-4 p-4 sm:p-5 md:grid-cols-[1fr_220px] md:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                  {item.bookingMethod?.name || (item.healthPackage ? "Gói khám sức khỏe" : "Khám chuyên khoa")}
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
            </div>

            {/* Cột phải: Tiền & Thao tác */}
            <aside className="flex flex-col gap-3 border-t border-slate-100 pt-3 md:border-l md:border-t-0 md:pl-5 md:pt-0 md:justify-center">
              <div className="flex items-center justify-between md:flex-col md:items-end md:text-right">
                <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Tổng thanh toán</p>
                <p className="text-base font-bold text-emerald-700">{money(item.totalAmount)}</p>
              </div>
              <div className="flex flex-col gap-1.5 w-full">
                {["CONFIRMED", "CHECKED_IN"].includes(item.status) && isTelehealthAppointment(item) && (
                  <Link
                    href={`/tu-van-truc-tuyen/${item.id}`}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white px-3.5 py-2 text-xs font-bold transition shadow-xs cursor-pointer"
                  >
                    <Video className="w-3.5 h-3.5 shrink-0" />
                    <span>Vào phòng tư vấn</span>
                  </Link>
                )}
                {["CONFIRMED", "CHECKED_IN"].includes(item.status) && (
                  <button
                    disabled={passLoading === item.id}
                    onClick={() => void showQr(item.id)}
                    className="w-full rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50 cursor-pointer shadow-2xs"
                  >
                    {passLoading === item.id ? "Đang tải..." : "Xem phiếu khám điện tử"}
                  </button>
                )}
                {["CHECKED_IN", "COMPLETED"].includes(item.status) && (
                  <Link
                    href={`/dat-lich?flow=followup&doctor=${item.doctor ? getDoctorSlug(item.doctor) : item.doctorId || ""}&branch=${item.branch ? getBranchSlug(item.branch) : item.branchId || ""}&profileId=${item.patient?.id || ""}&appointmentId=${item.id}&lastVisit=${item.appointmentDate ? item.appointmentDate.slice(0, 10).split("-").reverse().join("-") : ""}`}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-emerald-700 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-50 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-emerald-700" />
                    Tái khám
                  </Link>
                )}
                {item.status === "HOLD" && (
                  <Link
                    href={`/thanh-toan/ket-qua?appointmentId=${item.id}`}
                    className="block w-full rounded-lg border border-amber-400 bg-amber-50/50 px-3.5 py-2 text-center text-xs font-semibold text-amber-700 hover:bg-amber-100 transition"
                  >
                    Kiểm tra thanh toán
                  </Link>
                )}
                {item.status === "CONFIRMED" && (item.rescheduleCount ?? 0) < 2 && (
                  <button
                    type="button"
                    onClick={() => setRescheduleModalItem(item)}
                    className="w-full rounded-lg border border-emerald-600 bg-emerald-50/50 px-3.5 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 hover:border-emerald-700 cursor-pointer"
                  >
                    Đổi lịch khám {(item.rescheduleCount ?? 0) > 0 ? `(${item.rescheduleCount}/2)` : ""}
                  </button>
                )}
                {["CONFIRMED", "HOLD"].includes(item.status) && (
                  <button
                    type="button"
                    onClick={() => setCancelModalItem(item)}
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50 hover:border-red-200 cursor-pointer"
                  >
                    Hủy lịch hẹn
                  </button>
                )}
                {["CANCELLED", "EXPIRED"].includes(item.status) && (
                  <button
                    type="button"
                    onClick={() => router.push(buildRebookUrl(item))}
                    className="w-full rounded-lg flex items-center justify-center gap-1.5 border border-emerald-600 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 hover:border-emerald-700 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Đặt lại lịch
                  </button>
                )}
              </div>
            </aside>
          </div>
        </article>
      );
    })}</div>}
    {pass && <QrModal pass={pass} onClose={() => setPass(null)} />}
    {clinicalPass && <ClinicalPassModal pass={clinicalPass} onClose={() => setClinicalPass(null)} />}
    {cancelModalItem && (
      <CancelAppointmentModal
        item={cancelModalItem}
        onClose={() => setCancelModalItem(null)}
        onSuccess={(msg) => {
          setCancelModalItem(null);
          setSuccessToast(msg);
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
          setSuccessToast(msg);
          refreshList();
        }}
      />
    )}
  </div>;
}


function ClinicalPassModal({ pass, onClose }: { pass: ClinicalOrderPass; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[10000] grid place-items-center overflow-y-auto bg-slate-950/60 p-3 sm:p-4" onClick={onClose}>
      <section className="relative my-auto w-full max-w-2xl rounded-2xl bg-white p-5 sm:p-7 shadow-2xl max-h-[92vh] overflow-y-auto border border-slate-100" onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="absolute right-3.5 top-3.5 p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 rounded-lg text-xl leading-none">×</button>
        <div className="grid gap-6 sm:grid-cols-[210px_1fr]">
          <div>
            <img src={pass.qrImageDataUrl} alt="QR phiếu cận lâm sàng" className="w-full rounded-lg border border-slate-200" />
            <p className="mt-2 text-center text-xs text-slate-500">Đưa QR cho nhân viên tại phòng thực hiện</p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">Phiếu cận lâm sàng</p>
            <h2 className="mt-1 text-lg sm:text-xl font-black text-slate-900">Các dịch vụ được chỉ định</h2>
            <div className="mt-4 space-y-3">
              {pass.orders.map(order => (
                <article key={order.id} className="rounded-lg border border-slate-200 p-3.5 sm:p-4">
                  <div className="flex justify-between items-start gap-2">
                    <b className="text-xs sm:text-sm text-slate-900">{order.serviceName}</b>
                    <span className="text-[11px] font-bold text-emerald-700 shrink-0">
                      {order.status === 'COMPLETED' ? 'Đã có kết quả' : order.status === 'IN_PROGRESS' ? 'Đã tiếp nhận' : 'Chờ tiếp nhận'}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-500">Phòng: {order.room ? `${order.room.code} · ${order.room.name}` : 'Chưa phân phòng'}</p>
                  {order.queueNumber != null && <p className="mt-1.5 text-xs font-bold text-emerald-800">Số thứ tự: {order.queueNumber} · {order.queueDate}</p>}
                  {order.result?.conclusion && <p className="mt-2.5 rounded-lg border-l-2 border-emerald-500 bg-emerald-50 p-2.5 text-xs text-slate-700">Kết luận: {String(order.result.conclusion)}</p>}
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) { return <div className="border-b border-r border-slate-200 p-3"><dt className="text-[11px] uppercase tracking-wide text-slate-400">{label}</dt><dd className="mt-1 font-medium text-slate-700">{value}</dd></div> }

function QrModal({ pass, onClose }: { pass: CheckInPass; onClose: () => void }) {
  const matrix = new QRCodeWriter().encode(pass.qrPayload, BarcodeFormat.QR_CODE, 33, 33, new Map());
  const quietZone = 4;
  const cells: React.ReactNode[] = [];
  for (let y = 0; y < matrix.getHeight(); y += 1) for (let x = 0; x < matrix.getWidth(); x += 1) if (matrix.get(x, y)) cells.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />);

  const birthYear = pass.patient?.dateOfBirth ? pass.patient.dateOfBirth.slice(0, 4) : "";
  const genderLabel = pass.patient?.gender === "MALE" ? "Nam" : pass.patient?.gender === "FEMALE" ? "Nữ" : "";
  const patientSubInfo = [birthYear, genderLabel].filter(Boolean).join(" – ");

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
          <h2 className="mt-0.5 text-xl font-black text-slate-900">Phiếu khám bệnh điện tử</h2>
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
          <div className="shrink-0 text-right pl-3">
            <span className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400 block">
              STT khám
            </span>
            <span className="text-3xl sm:text-4xl font-black text-slate-900 block leading-tight">
              {queueDisplay}
            </span>
          </div>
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
              {pass.healthPackage?.name || (pass as any).packageName || (pass as any).serviceName || "Khám chuyên khoa tiêu chuẩn"}
            </span>
          </div>

          <div>
            <span className="text-[10.5px] uppercase font-semibold text-slate-400 block">Bác sĩ phụ trách</span>
            <span className="font-semibold text-slate-900 text-[12.5px] mt-0.5 block truncate">
              {doctorTitle}
            </span>
          </div>

          <div>
            <span className="text-[10.5px] uppercase font-semibold text-slate-400 block">Phòng khám</span>
            <span className="font-medium text-slate-800 text-[12.5px] mt-0.5 block truncate">
              {pass.room ? `${pass.room.code} · ${pass.room.name}` : "Phòng tiếp nhận"}
            </span>
          </div>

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
          <strong className="font-semibold">Lưu ý:</strong> Quý khách vui lòng đến trước 10–15 phút và xuất trình mã QR này tại quầy tiếp đón.
        </p>

        {/* Telehealth Consultation Button */}
        {isTelehealthAppointment(pass) && (
          <div className="mt-3.5">
            <Link
              href={`/tu-van-truc-tuyen/${pass.appointmentId}`}
              className="w-full rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold py-2.5 px-3 flex items-center justify-center gap-1.5 transition cursor-pointer shadow-xs"
            >
              <Video className="w-4 h-4" />
              <span>Vào phòng tư vấn trực tuyến ngay</span>
            </Link>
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

function CancelAppointmentModal({
  item,
  onClose,
  onSuccess,
}: {
  item: MyAppointment;
  onClose: () => void;
  onSuccess: (msg: string) => void;
}) {
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState("");

  const isPaid =
    (item.paymentStatus || "").toUpperCase() === "SUCCESS" ||
    (item.paymentStatus || "").toUpperCase() === "PAID" ||
    (item.invoiceStatus || "").toUpperCase() === "PAID" ||
    item.status === "CONFIRMED";

  const [banks, setBanks] = useState<any[]>([]);
  const [selectedBank, setSelectedBank] = useState<any | null>(null);
  const [accountNumber, setAccountNumber] = useState("");
  const [accountName, setAccountName] = useState("");
  const [verifyingAccount, setVerifyingAccount] = useState(false);
  const [verified, setVerified] = useState(false);
  const [lookupError, setLookupError] = useState("");

  useEffect(() => {
    if (!isPaid) return;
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
  }, [isPaid]);

  const handleVerifyAccount = async () => {
    if (!selectedBank?.bin) {
      setLookupError("Vui lòng chọn ngân hàng thụ hưởng.");
      return;
    }
    const cleanAcc = accountNumber.trim().replace(/[^0-9]/g, "");
    if (!cleanAcc || cleanAcc.length < 6) {
      setLookupError("Số tài khoản phải từ 6 chữ số trở lên.");
      return;
    }
    setVerifyingAccount(true);
    setLookupError("");
    setVerified(false);
    setAccountName("");

    try {
      const res = await lookupBankAccountAction(selectedBank.bin, cleanAcc);
      if (res.success) {
        if (res.data?.accountName) {
          setAccountName(res.data.accountName);
          setVerified(true);
        } else {
          setLookupError(res.data?.message || "Không tìm thấy số tài khoản này tại ngân hàng đã chọn.");
        }
      } else {
        setLookupError(res.error || "Không tìm thấy số tài khoản này tại ngân hàng đã chọn.");
      }
    } catch {
      setLookupError("Không thể kết nối đến hệ thống kiểm tra ngân hàng.");
    } finally {
      setVerifyingAccount(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (isPaid) {
      if (!accountNumber.trim()) {
        setModalError("Vui lòng nhập Số tài khoản ngân hàng để phòng khám hoàn tiền.");
        return;
      }
      if (!verified || !accountName) {
        setModalError("Vui lòng nhấn nút 'Kiểm tra' để xác thực Tên chủ tài khoản trước khi tiếp tục.");
        return;
      }
    }

    setSubmitting(true);
    setModalError("");
    try {
      const refundBank = isPaid && verified ? {
        bankCode: selectedBank?.code,
        bankName: selectedBank?.shortName || selectedBank?.name,
        bankBin: selectedBank?.bin,
        accountNumber: accountNumber.trim(),
        accountName: accountName.trim().toUpperCase(),
      } : undefined;

      const res = await cancelMyAppointmentAction(item.id, reason, refundBank);
      if (res.success) {
        onSuccess(res.data?.message || "Hủy lịch khám thành công.");
      } else {
        if (isAuthenticationError(res.error)) {
          window.location.href = `/login?redirect=${encodeURIComponent("/profile/appointments")}`;
          return;
        }
        setModalError(res.error || "Không thể hủy lịch khám. Vui lòng thử lại.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[10000] grid place-items-center overflow-y-auto bg-slate-950/60 p-3 sm:p-4" onClick={onClose}>
      <section className="relative my-auto w-full max-w-md rounded-2xl bg-white p-5 sm:p-6 shadow-2xl border border-slate-200 max-h-[92vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} aria-label="Đóng" className="absolute right-3.5 top-3.5 p-1 text-slate-400 hover:text-slate-700 rounded-lg">
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 text-red-600 mb-3 pr-6">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-red-50 border border-red-200 shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-base sm:text-lg">Xác nhận hủy lịch khám</h3>
            <p className="text-xs text-slate-500 font-mono">#{item.bookingCode || item.id}</p>
          </div>
        </div>

        <div className="my-3 rounded-lg bg-slate-50 p-3 text-xs text-slate-600 border border-slate-200 space-y-1">
          <p><strong>Dịch vụ:</strong> {item.healthPackage?.name || item.service?.name || "Khám chuyên khoa"}</p>
          {item.doctor && <p><strong>Bác sĩ:</strong> {item.doctor.fullName}</p>}
          <p><strong>Thời gian:</strong> {item.startTime ? `${item.startTime}–${item.endTime}, ` : ""}{dateLabel(item.appointmentDate)}</p>
          <p><strong>Cơ sở:</strong> {item.branch?.name || "VitaCare"}</p>
        </div>

        <div className="my-3 text-xs text-slate-500 bg-amber-50 p-2.5 rounded-lg border-l-2 border-amber-500">
          <p className="font-semibold text-amber-900 mb-1">Chính sách hủy lịch & Hoàn tiền:</p>
          <ul className="list-disc list-inside space-y-0.5 text-[11px] text-amber-800">
            <li>Hủy trước 24 giờ: Tự động hoàn 100% phí khám.</li>
            <li>Hủy sát giờ (dưới 24h): Lệnh hoàn tiền sẽ được chuyển Quản lý phòng khám xét duyệt.</li>
          </ul>
        </div>

        {/* PHẦN NHẬP THÔNG TIN TÀI KHOẢN NHẬN TIỀN HOÀN KHI ĐÃ THANH TOÁN */}
        {isPaid && (
          <div className="my-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 space-y-2.5">
            <div className="flex items-center gap-1.5 text-emerald-900 font-bold text-xs">
              <CreditCard className="w-4 h-4 text-emerald-700" />
              <span>Tài khoản nhận tiền hoàn (Napas 247)</span>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Ngân hàng thụ hưởng:
              </label>
              <select
                value={selectedBank?.bin || ""}
                onChange={(e) => {
                  const b = banks.find((item) => String(item.bin) === e.target.value);
                  setSelectedBank(b || null);
                  setVerified(false);
                  setAccountName("");
                  setLookupError("");
                }}
                className="w-full rounded-lg border border-slate-300 p-2 text-xs bg-white focus:border-emerald-600 focus:outline-none"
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
              <div className="flex gap-2">
                <input
                  type="text"
                  value={accountNumber}
                  onChange={(e) => {
                    setAccountNumber(e.target.value);
                    setVerified(false);
                    setAccountName("");
                    setLookupError("");
                  }}
                  onBlur={() => {
                    if (accountNumber.trim().length >= 6 && !verified && !verifyingAccount) {
                      void handleVerifyAccount();
                    }
                  }}
                  placeholder="Nhập số tài khoản..."
                  className="flex-1 rounded-lg border border-slate-300 p-2 text-xs font-mono font-medium focus:border-emerald-600 focus:outline-none bg-white"
                />
                <button
                  type="button"
                  onClick={handleVerifyAccount}
                  disabled={verifyingAccount || !accountNumber.trim()}
                  className="px-3 py-2 bg-[#28a745] text-white rounded-lg text-xs font-semibold hover:bg-[#218838] disabled:opacity-50 flex items-center gap-1 shrink-0 cursor-pointer shadow-xs"
                >
                  {verifyingAccount ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
                  <span>Kiểm tra</span>
                </button>
              </div>
            </div>

            {/* KẾT QUẢ TRA CỨU TÊN CHỦ TÀI KHOẢN */}
            {verified && accountName && (
              <div className="rounded-lg bg-white border border-emerald-300 p-2.5 flex items-start gap-2 shadow-2xs animate-in fade-in duration-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <span className="text-[10px] uppercase font-bold text-emerald-700 tracking-wider block">
                    Chủ tài khoản (Đã xác thực Napas):
                  </span>
                  <span className="font-extrabold text-slate-900 text-sm">{accountName}</span>
                  {item.patient?.fullName && (
                    <span className="block text-[10px] text-slate-500 mt-0.5">
                      Bệnh nhân: <strong className="text-slate-700">{item.patient.fullName}</strong>
                    </span>
                  )}
                </div>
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
          <label className="block text-xs font-semibold text-slate-700 mb-1">Lý do hủy (không bắt buộc):</label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={2}
            placeholder="Ví dụ: Có việc đột xuất, đổi kế hoạch..."
            className="w-full rounded-lg border border-slate-300 p-2.5 text-xs focus:border-emerald-600 focus:outline-none"
          />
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
            disabled={submitting || (isPaid && (!verified || !accountName))}
            className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50 cursor-pointer"
          >
            {submitting ? "Đang xử lý..." : "Xác nhận hủy lịch"}
          </button>
        </div>
      </section>
    </div>
  );
}
