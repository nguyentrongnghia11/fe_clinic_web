"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BarcodeFormat, QRCodeWriter } from "@zxing/library";
import { getCheckInPassAction, getMyAppointmentsAction, getMyClinicalOrderPassAction } from "@/modules/client/booking/actions/booking.actions";
import type { CheckInPass, ClinicalOrderPass, MyAppointment } from "@/modules/client/booking/services/bookingService";

const statusInfo: Record<string, { label: string; style: string }> = {
  PENDING_PAYMENT: { label: "Chờ thanh toán", style: "bg-amber-50 text-amber-700" },
  BOOKED: { label: "Đã xác nhận", style: "bg-emerald-50 text-emerald-700" },
  CHECKED_IN: { label: "Đã check-in", style: "bg-blue-50 text-blue-700" },
  IN_EXAMINATION: { label: "Đang khám", style: "bg-indigo-50 text-indigo-700" },
  COMPLETED: { label: "Hoàn thành", style: "bg-slate-100 text-slate-700" },
  CANCELLED: { label: "Đã hủy", style: "bg-red-50 text-red-700" },
  EXPIRED: { label: "Hết hạn", style: "bg-slate-100 text-slate-500" },
  REFUND_REQUIRED: { label: "Chờ hoàn tiền", style: "bg-orange-50 text-orange-700" },
};

const money = (value: number) => new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(value);
const dateLabel = (value: string | null) => value ? new Date(`${value}T00:00:00`).toLocaleDateString("vi-VN", { weekday: "long", day: "2-digit", month: "2-digit", year: "numeric" }) : "Chưa xác định";

export function ProfileAppointments() {
  const [items, setItems] = useState<MyAppointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<"all" | "upcoming" | "history">("all");
  const [pass, setPass] = useState<CheckInPass | null>(null);
  const [passLoading, setPassLoading] = useState("");
  const [clinicalPass, setClinicalPass] = useState<ClinicalOrderPass | null>(null);
  const [clinicalLoading, setClinicalLoading] = useState("");

  useEffect(() => {
    void getMyAppointmentsAction().then((result) => {
      if (result.success) setItems(Array.isArray(result.data) ? result.data : []);
      else setError(result.error);
    }).finally(() => setLoading(false));
  }, []);

  const visible = useMemo(() => (Array.isArray(items) ? items : []).filter((item) => {
    if (filter === "upcoming") return ["PENDING_PAYMENT", "BOOKED", "CHECKED_IN", "IN_EXAMINATION"].includes(item.status);
    if (filter === "history") return ["COMPLETED", "CANCELLED", "EXPIRED", "REFUND_REQUIRED"].includes(item.status);
    return true;
  }), [filter, items]);

  const showQr = async (id: string) => {
    setPassLoading(id); setError("");
    const result = await getCheckInPassAction(id);
    if (result.success) setPass(result.data); else setError(result.error);
    setPassLoading("");
  };
  const showClinicalPass = async (id: string) => {
    setClinicalLoading(id); setError("");
    const result = await getMyClinicalOrderPassAction(id);
    if (result.success) setClinicalPass(result.data); else setError(result.error);
    setClinicalLoading("");
  };

  return <div className="mx-auto max-w-6xl">
    <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div><Link href="/profile" className="text-sm font-semibold text-emerald-700">← Hồ sơ cá nhân</Link><h1 className="mt-3 text-3xl font-bold text-slate-950">Quản lý lịch khám</h1><p className="mt-1 text-sm text-slate-500">Theo dõi lịch, thanh toán và mã QR check-in của bạn.</p></div>
      <Link href="/dat-lich" className="bg-emerald-700 px-5 py-3 text-center text-sm font-semibold text-white hover:bg-emerald-800">Đặt lịch mới</Link>
    </div>
    <div className="mb-6 flex border border-slate-200 bg-white sm:w-fit">{([['all','Tất cả'],['upcoming','Sắp tới'],['history','Lịch sử']] as const).map(([key,label]) => <button key={key} onClick={() => setFilter(key)} className={`border-r border-slate-200 px-5 py-2.5 text-sm font-semibold last:border-r-0 ${filter === key ? "bg-emerald-50 text-emerald-800" : "text-slate-500"}`}>{label}</button>)}</div>
    {error && <div className="mb-5 border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
    {loading ? <div className="space-y-4">{[1,2,3].map(i => <div key={i} className="h-48 animate-pulse bg-slate-100" />)}</div> : visible.length === 0 ? <div className="border border-dashed border-slate-300 bg-white py-16 text-center"><p className="font-semibold text-slate-700">Chưa có lịch khám phù hợp</p></div> : <div className="space-y-4">{visible.map(item => {
      const status = statusInfo[item.status] ?? { label: item.status, style: "bg-slate-100 text-slate-600" };
      const title = item.healthPackage?.name || item.service?.name || "Lịch khám";
      return <article key={item.id} className="overflow-hidden border border-slate-200 bg-white"><div className="grid gap-5 p-5 md:grid-cols-[1fr_260px] md:p-6"><div><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">{item.healthPackage ? "Gói khám sức khỏe" : "Khám với bác sĩ"}</p><h2 className="mt-1 text-lg font-semibold text-slate-950">{title}</h2><p className="mt-1 font-mono text-xs text-slate-400">{item.bookingCode || item.id}</p></div><span className={`px-3 py-1 text-xs font-semibold ${status.style}`}>{status.label}</span></div><dl className="mt-5 grid border-l border-t border-slate-200 text-sm sm:grid-cols-2"><Detail label="Ngày khám" value={dateLabel(item.appointmentDate)} /><Detail label="Giờ khám" value={item.startTime ? `${item.startTime} – ${item.endTime}` : "Chưa xác định"} /><Detail label="Cơ sở / phòng" value={[item.branch?.name, item.room?.name].filter(Boolean).join(" · ") || "Chưa xác định"} /><Detail label={item.doctor ? "Bác sĩ" : "Người bệnh"} value={item.doctor?.fullName || item.patient.fullName} /></dl>{item.branch?.address && <p className="mt-4 text-xs text-slate-500">Địa chỉ: {item.branch.address}</p>}</div><aside className="flex flex-col justify-between border-t border-slate-200 pt-5 md:border-l md:border-t-0 md:pl-6 md:pt-0"><div><p className="text-xs uppercase tracking-wider text-slate-400">Tổng thanh toán</p><p className="mt-1 text-xl font-semibold text-emerald-700">{money(item.totalAmount)}</p><p className="mt-2 text-xs text-slate-500">Thanh toán: {item.paymentStatus || "Chưa có"}</p></div><div className="mt-5 space-y-2">{["BOOKED","CHECKED_IN"].includes(item.status) && <button disabled={passLoading === item.id} onClick={() => void showQr(item.id)} className="w-full bg-slate-900 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">{passLoading === item.id ? "Đang tải QR..." : "Xem mã QR check-in"}</button>}{["CHECKED_IN","IN_EXAMINATION","COMPLETED"].includes(item.status) && <button disabled={clinicalLoading === item.id} onClick={() => void showClinicalPass(item.id)} className="w-full border border-emerald-700 px-4 py-3 text-sm font-semibold text-emerald-800 disabled:opacity-50">{clinicalLoading === item.id ? "Đang tải phiếu..." : "Phiếu cận lâm sàng"}</button>}{item.status === "PENDING_PAYMENT" && <Link href={`/thanh-toan/momo-ket-qua?appointmentId=${item.id}`} className="block w-full border border-amber-400 px-4 py-3 text-center text-sm font-semibold text-amber-700">Kiểm tra thanh toán</Link>}</div></aside></div></article>;
    })}</div>}
    {pass && <QrModal pass={pass} onClose={() => setPass(null)} />}
    {clinicalPass && <ClinicalPassModal pass={clinicalPass} onClose={() => setClinicalPass(null)} />}
  </div>;
}

function ClinicalPassModal({ pass, onClose }: { pass: ClinicalOrderPass; onClose: () => void }) {
  return <div className="fixed inset-0 z-[10000] grid place-items-center overflow-y-auto bg-slate-950/60 p-4" onClick={onClose}><section className="relative my-6 w-full max-w-2xl bg-white p-7 shadow-xl" onClick={e => e.stopPropagation()}><button onClick={onClose} className="absolute right-3 top-2 px-3 py-2 text-2xl text-slate-500">×</button><div className="grid gap-6 sm:grid-cols-[210px_1fr]"><div><img src={pass.qrImageDataUrl} alt="QR phiếu cận lâm sàng" className="w-full border border-slate-200"/><p className="mt-2 text-center text-xs text-slate-500">Đưa QR cho nhân viên tại phòng thực hiện</p></div><div><p className="text-xs font-bold uppercase tracking-wide text-emerald-700">Phiếu cận lâm sàng</p><h2 className="mt-1 text-xl font-black">Các dịch vụ được chỉ định</h2><div className="mt-4 space-y-3">{pass.orders.map(order => <article key={order.id} className="border border-slate-200 p-4"><div className="flex justify-between gap-3"><b>{order.serviceName}</b><span className="text-xs font-bold text-emerald-700">{order.status === 'COMPLETED' ? 'Đã có kết quả' : order.status === 'IN_PROGRESS' ? 'Đã tiếp nhận' : 'Chờ tiếp nhận'}</span></div><p className="mt-2 text-sm text-slate-500">Phòng: {order.room ? `${order.room.code} · ${order.room.name}` : 'Chưa phân phòng'}</p>{order.queueNumber != null ? <p className="mt-2 font-bold text-emerald-800">Số thứ tự: {order.queueNumber} · {order.queueDate}</p> : null}{order.result?.conclusion ? <p className="mt-3 border-l-2 border-emerald-500 bg-emerald-50 p-3 text-sm">Kết luận: {String(order.result.conclusion)}</p> : null}</article>)}</div></div></div></section></div>
}

function Detail({ label, value }: { label: string; value: string }) { return <div className="border-b border-r border-slate-200 p-3"><dt className="text-[11px] uppercase tracking-wide text-slate-400">{label}</dt><dd className="mt-1 font-medium text-slate-700">{value}</dd></div> }

function QrModal({ pass, onClose }: { pass: CheckInPass; onClose: () => void }) {
  const matrix = new QRCodeWriter().encode(pass.qrPayload, BarcodeFormat.QR_CODE, 33, 33, new Map());
  const quietZone = 4;
  const cells: React.ReactNode[] = [];
  for (let y=0;y<matrix.getHeight();y+=1) for (let x=0;x<matrix.getWidth();x+=1) if (matrix.get(x,y)) cells.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1"/>);
  return <div className="fixed inset-0 z-[10000] grid place-items-center bg-slate-950/60 p-4" onClick={onClose}><section className="relative w-full max-w-md border border-slate-300 bg-white p-7 text-center shadow-xl" onClick={e => e.stopPropagation()}><button onClick={onClose} aria-label="Đóng" className="absolute right-3 top-2 px-3 py-2 text-2xl text-slate-500 hover:bg-slate-100">×</button><p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">Phiếu check-in điện tử</p><h2 className="mt-2 text-xl font-semibold">{pass.bookingCode}</h2><div className="mx-auto mt-5 w-64 border border-slate-200 p-3"><svg viewBox={`${-quietZone} ${-quietZone} ${matrix.getWidth() + quietZone * 2} ${matrix.getHeight() + quietZone * 2}`} className="aspect-square w-full bg-white text-slate-950" shapeRendering="crispEdges"><rect x={-quietZone} y={-quietZone} width={matrix.getWidth() + quietZone * 2} height={matrix.getHeight() + quietZone * 2} fill="white"/><g fill="currentColor">{cells}</g></svg></div><dl className="mt-5 border border-slate-200 text-left text-sm"><Detail label="Ngày và giờ khám" value={`${pass.appointmentDate} · ${pass.startTime}–${pass.endTime}`} /><Detail label="Phòng khám" value={pass.room ? `${pass.room.code} · ${pass.room.name}` : "Chưa phân phòng"} /></dl><p className="mt-4 border-l-2 border-amber-500 bg-amber-50 p-3 text-left text-xs leading-5 text-amber-800">Xuất trình mã này tại quầy hoặc máy check-in khi đến cơ sở. Không chia sẻ QR với người khác.</p></section></div>;
}
