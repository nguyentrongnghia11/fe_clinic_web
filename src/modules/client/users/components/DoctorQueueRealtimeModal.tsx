"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import { Loader2, RefreshCw, X } from "lucide-react";
import { getAppointmentQueueStatusAction } from "@/modules/client/booking/actions/booking.actions";
import type { AppointmentQueueStatus } from "@/modules/client/booking/models/booking.model";

type Props = {
  appointmentId: string;
  onClose: () => void;
};

function formatQueueNum(num: number | null | undefined) {
  if (num == null) return "—";
  return String(num).padStart(2, "0");
}

function formatDoctorLabel(doctor: AppointmentQueueStatus["doctor"]) {
  if (!doctor) return "Bác sĩ phụ trách";
  const name = doctor.fullName?.trim() || "";
  if (!doctor.academicRank || /^(BS\.|ThS\.|TS\.|PGS\.|GS\.|Bác sĩ)/i.test(name)) {
    return name || "Bác sĩ phụ trách";
  }
  return `${doctor.academicRank} ${name}`;
}

export function DoctorQueueRealtimeModal({ appointmentId, onClose }: Props) {
  const [data, setData] = useState<AppointmentQueueStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [socketConnected, setSocketConnected] = useState(false);
  const doctorIdRef = useRef<string | null>(null);

  const fetchQueue = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    setError(null);
    const res = await getAppointmentQueueStatusAction(appointmentId);
    if (res.success) {
      setData(res.data);
      doctorIdRef.current = res.data.doctor?.id ?? null;
    } else {
      setError(res.error || "Không thể tải trạng thái hàng đợi.");
    }
    setLoading(false);
    setRefreshing(false);
  }, [appointmentId]);

  useEffect(() => {
    void fetchQueue(false);
    const interval = setInterval(() => void fetchQueue(true), 15000);
    return () => clearInterval(interval);
  }, [fetchQueue]);

  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8011";
    const socketBase = apiUrl.replace(/\/api\/v1\/?$/, "");
    const socket: Socket = io(socketBase, {
      transports: ["websocket", "polling"],
      withCredentials: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
    });

    socket.on("connect", () => {
      setSocketConnected(true);
      if (doctorIdRef.current) {
        socket.emit("join:room", `doctor:${doctorIdRef.current}`);
      }
    });
    socket.on("disconnect", () => setSocketConnected(false));
    socket.on("appointment:status_changed", (payload?: { doctorId?: string }) => {
      if (!payload?.doctorId || !doctorIdRef.current || payload.doctorId === doctorIdRef.current) {
        void fetchQueue(true);
      }
    });

    return () => {
      if (doctorIdRef.current) {
        socket.emit("leave:room", `doctor:${doctorIdRef.current}`);
      }
      socket.disconnect();
    };
  }, [fetchQueue]);

  useEffect(() => {
    doctorIdRef.current = data?.doctor?.id ?? null;
  }, [data?.doctor?.id]);

  const doctorLabel = formatDoctorLabel(data?.doctor ?? null);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 border border-slate-100 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5">
              <span className={`text-[11px] font-semibold ${socketConnected ? "text-blue-700" : "text-slate-500"}`}>
                {socketConnected ? "Cập nhật trực tiếp" : "Đang đồng bộ"}
              </span>
              {data?.bookingCode && (
                <span className="font-mono text-xs text-slate-400">#{data.bookingCode}</span>
              )}
            </div>
            <h3 className="mt-1.5 text-lg font-bold text-slate-900">Hàng đợi phòng khám</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {doctorLabel}
              {data?.room?.name ? ` · ${data.room.code || ""} (${data.room.name})` : ""}
            </p>
            {data?.startTime && (
              <p className="text-xs text-slate-500 mt-0.5">
                Khung giờ: {data.startTime}{data.endTime ? ` - ${data.endTime}` : ""} · {data.appointmentDate}
              </p>
            )}
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => void fetchQueue(true)}
              disabled={refreshing}
              title="Làm mới"
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-500">
            <Loader2 className="w-6 h-6 animate-spin text-[#28a745]" />
            <span className="text-xs">Đang tải hàng đợi của bác sĩ...</span>
          </div>
        ) : error ? (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700">
            {error}
          </div>
        ) : data ? (
          <div className="mt-4 space-y-4">
            <div className="border-t border-slate-100 pt-3 text-xs font-medium text-slate-700">
              {data.status === "CHECKED_IN"
                ? data.aheadCount === 0
                  ? "Đến lượt bạn hoặc sắp được gọi vào khám."
                  : `Hiện có ${data.aheadCount} người đã check-in đứng trước bạn.`
                : data.status === "COMPLETED"
                  ? "Ca khám của bạn đã hoàn tất."
                  : `Chưa check-in tại quầy · Hiện có ${data.totalWaiting} người đang chờ.`}
            </div>

            <div className="rounded-xl border border-slate-200 overflow-hidden">
              <div className="px-4 py-2.5 bg-slate-50/70 border-b border-slate-100 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700">
                  Thứ tự chờ khám ({data.totalWaiting})
                </span>
                {data.queueNumber != null && (
                  <span className="text-xs font-bold text-emerald-700">
                    STT của bạn: {formatQueueNum(data.queueNumber)}
                  </span>
                )}
              </div>

              {data.queue.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-500">
                  Hiện chưa có bệnh nhân nào check-in trong hàng đợi của bác sĩ.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
                  {data.queue.map((entry) => (
                    <div
                      key={`${entry.position}-${entry.queueNumber}`}
                      className={`flex items-center justify-between px-4 py-3 text-xs ${
                        entry.isMe ? "bg-[#28a745]/[0.07]" : "bg-white"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className={`text-sm font-bold tabular-nums ${entry.isMe ? "text-emerald-800" : "text-slate-900"}`}>
                          STT {formatQueueNum(entry.queueNumber)}
                        </span>
                        {entry.isMe && (
                          <span className="font-bold text-emerald-700">· Bạn</span>
                        )}
                        {entry.isLateCheckIn && (
                          <span className="font-semibold text-amber-700">· Đến trễ</span>
                        )}
                      </div>
                      <span className="text-slate-500">
                        {entry.startTime ? `Khung ${entry.startTime}` : ""}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
