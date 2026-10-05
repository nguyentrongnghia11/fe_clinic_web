"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useBookingModalStore } from "../../stores/bookingModal.store";
import {
  getMyAppointmentsAction,
  getPatientProfilesAction,
} from "../../actions/booking.actions";
import type { MyAppointment, PatientProfile } from "../../services/bookingService";
import { getDoctorSlug, getBranchSlug, toSlug } from "@/common/utils/slug";
import {
  RotateCcw,
  X,
  FileText,
  LogIn,
  Stethoscope,
  Calendar,
} from "lucide-react";

export default function FollowupSelectionModal() {
  const { isFollowupOpen, closeFollowupModal } = useBookingModalStore();
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [appointments, setAppointments] = useState<MyAppointment[]>([]);
  const [profiles, setProfiles] = useState<PatientProfile[]>([]);
  const [selectedProfileId, setSelectedProfileId] = useState<string>("ALL");

  useEffect(() => {
    setMounted(true);
  }, []);

  // Đóng khi nhấn phím Escape và khóa cuộn body khi mở modal
  useEffect(() => {
    if (!isFollowupOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeFollowupModal();
      }
    };

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [isFollowupOpen, closeFollowupModal]);

  // Tải dữ liệu các cuộc hẹn khi mở modal và người dùng đã đăng nhập
  useEffect(() => {
    if (!isFollowupOpen) return;
    if (!isAuthenticated) return;

    let isMounted = true;
    setLoading(true);

    Promise.all([getMyAppointmentsAction(), getPatientProfilesAction()])
      .then(([appRes, profRes]) => {
        if (!isMounted) return;
        if (appRes.success && Array.isArray(appRes.data)) {
          setAppointments(appRes.data);
        } else {
          setAppointments([]);
        }
        if (profRes.success && Array.isArray(profRes.data)) {
          setProfiles(profRes.data);
        } else {
          setProfiles([]);
        }
      })
      .catch((err) => {
        console.error("Failed to load completed appointments for followup:", err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isFollowupOpen, isAuthenticated]);

  // Lọc chỉ lấy các lượt khám đã hoàn tất (COMPLETED)
  const completedAppointments = useMemo(() => {
    return appointments
      .filter((a) => a.status === "COMPLETED")
      .sort((a, b) => {
        const dateA = a.appointmentDate ? new Date(a.appointmentDate).getTime() : 0;
        const dateB = b.appointmentDate ? new Date(b.appointmentDate).getTime() : 0;
        return dateB - dateA;
      });
  }, [appointments]);

  // Lọc theo hồ sơ người bệnh đang chọn
  const filteredAppointments = useMemo(() => {
    if (selectedProfileId === "ALL") return completedAppointments;
    return completedAppointments.filter((a) => a.patient?.id === selectedProfileId);
  }, [completedAppointments, selectedProfileId]);

  if (!mounted || !isFollowupOpen) return null;

  const handleSelectAppointment = (item: MyAppointment) => {
    const doctorSlug = item.doctor ? getDoctorSlug(item.doctor) : item.doctorId || "";
    const branchSlug = item.branch ? getBranchSlug(item.branch) : item.branchId || "";
    const profileId = item.patient?.id || "";
    const appointmentId = item.id;

    // Rút gọn tên chuyên khoa chuẩn, loại bỏ các cụm "(VitaCare...)" hoặc "trong giờ"
    let specialtyText = item.specialty || "";
    if (!specialtyText && item.service?.name) {
      specialtyText = item.service.name
        .replace(/\([^)]*\)/g, "")
        .replace(/trong giờ|ngoài giờ/gi, "")
        .replace(/^Khám\s+/i, "")
        .trim();
    }
    if (!specialtyText && item.healthPackage?.name) {
      specialtyText = item.healthPackage.name.replace(/\([^)]*\)/g, "").trim();
    }
    const specialtySlug = toSlug(specialtyText || "chuyen-khoa");

    let lastVisitParam = "";
    if (item.appointmentDate) {
      const d = new Date(item.appointmentDate);
      if (!Number.isNaN(d.getTime())) {
        const dd = String(d.getDate()).padStart(2, "0");
        const mm = String(d.getMonth() + 1).padStart(2, "0");
        const yyyy = d.getFullYear();
        lastVisitParam = `${dd}-${mm}-${yyyy}`;
      }
    }

    const params = new URLSearchParams();
    params.set("flow", "followup");
    if (doctorSlug) params.set("doctor", doctorSlug);
    if (branchSlug) params.set("branch", branchSlug);
    if (specialtySlug) params.set("specialty", specialtySlug);
    if (profileId) params.set("profileId", profileId);
    if (appointmentId) params.set("appointmentId", appointmentId);
    if (lastVisitParam) params.set("lastVisit", lastVisitParam);
    if (specialtyText) params.set("diagnosis", `Theo dõi ${specialtyText}`);

    closeFollowupModal();
    router.push(`/dat-lich?${params.toString()}`);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="followup-modal-title"
      className="fixed inset-0 z-[10003] grid place-items-center overflow-y-auto bg-slate-950/60 p-3 sm:p-4"
      onClick={closeFollowupModal}
    >
      {/* Modal Container: Gọn gàng, chuẩn form y tế, không bo tròn quá mức */}
      <div
        className="relative my-auto w-full max-w-lg rounded-lg border border-slate-200 bg-white p-5 sm:p-6 text-left shadow-2xl animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Nút đóng */}
        <button
          type="button"
          onClick={closeFollowupModal}
          className="absolute right-4 top-4 p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition cursor-pointer"
          aria-label="Đóng cửa sổ"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Tiêu đề Modal */}
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3.5 pr-8">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200/80 flex items-center justify-center shrink-0">
            <RotateCcw className="w-4 h-4 text-emerald-700" />
          </div>
          <div>
            <h3
              id="followup-modal-title"
              className="text-base font-bold text-slate-900 leading-tight"
            >
              Chọn ca khám để đặt tái khám
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Danh sách các lượt khám đã hoàn thành tại VitaCare
            </p>
          </div>
        </div>

        {/* Nội dung Modal */}
        <div className="mt-4">
          {/* Trường hợp 1: Chưa đăng nhập */}
          {!isAuthenticated ? (
            <div className="py-6 text-center">
              <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 mx-auto flex items-center justify-center mb-3 border border-emerald-200/60">
                <LogIn className="w-5 h-5 text-emerald-600" />
              </div>
              <h4 className="text-sm font-bold text-slate-900">
                Đăng nhập để xem lịch sử khám
              </h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 leading-relaxed">
                Vui lòng đăng nhập để hệ thống hiển thị danh sách các lượt khám và đơn thuốc đã hoàn thành của bạn.
              </p>
              <div className="mt-5 flex items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={closeFollowupModal}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-medium transition cursor-pointer"
                >
                  Đóng
                </button>
                <Link
                  href="/dang-nhap?redirect=/dat-lich?flow=followup"
                  onClick={closeFollowupModal}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
                >
                  Đăng nhập ngay
                </Link>
              </div>
            </div>
          ) : loading ? (
            /* Đang tải */
            <div className="py-10 flex flex-col items-center justify-center gap-2.5 text-slate-400">
              <div className="w-6 h-6 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
              <span className="text-xs">Đang tải lịch sử khám...</span>
            </div>
          ) : completedAppointments.length === 0 ? (
            /* Không có lượt khám nào hoàn tất */
            <div className="py-6 text-center">
              <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-500 mx-auto flex items-center justify-center mb-3">
                <FileText className="w-5 h-5 text-slate-400" />
              </div>
              <h4 className="text-sm font-bold text-slate-900">
                Chưa có lượt khám nào đã hoàn thành
              </h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 leading-relaxed">
                Tính năng đặt lịch tái khám áp dụng cho người bệnh đã từng khám xong tại VitaCare để bác sĩ tiếp tục theo dõi điều trị.
              </p>
              <div className="mt-5 flex items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={closeFollowupModal}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-medium transition cursor-pointer"
                >
                  Đóng
                </button>
                <Link
                  href="/dat-lich"
                  onClick={closeFollowupModal}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
                >
                  Đặt lịch khám mới
                </Link>
              </div>
            </div>
          ) : (
            /* Danh sách các ca đã khám xong */
            <div className="space-y-3">
              {/* Lọc theo hồ sơ bệnh nhân nếu có nhiều hơn 1 người */}
              {profiles.length > 1 && (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
                  <span className="text-slate-400 shrink-0 text-[11px]">Hồ sơ:</span>
                  <button
                    type="button"
                    onClick={() => setSelectedProfileId("ALL")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                      selectedProfileId === "ALL"
                        ? "bg-emerald-600 text-white shadow-xs font-semibold"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900"
                    }`}
                  >
                    Tất cả ({completedAppointments.length})
                  </button>
                  {profiles.map((p) => {
                    const count = completedAppointments.filter((a) => a.patient?.id === p.id).length;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedProfileId(p.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                          selectedProfileId === p.id
                            ? "bg-emerald-600 text-white shadow-xs font-semibold"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900"
                        }`}
                      >
                        {p.fullName} {p.isMainProfile && "(Tôi)"} ({count})
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Danh sách các ca khám gọn gàng */}
              <div className="space-y-2 max-h-[50vh] overflow-y-auto pr-0.5">
                {filteredAppointments.length === 0 ? (
                  <div className="p-4 text-center bg-slate-50 rounded-lg text-slate-500 text-xs">
                    Không có lượt khám hoàn thành nào thuộc hồ sơ đã chọn.
                  </div>
                ) : (
                  filteredAppointments.map((item) => {
                    const doctorName = item.doctor?.fullName
                      ? item.doctor.fullName.startsWith("BS")
                        ? item.doctor.fullName
                        : `BS. ${item.doctor.fullName}`
                      : "Bác sĩ phụ trách";
                    const packageName =
                      item.service?.name || item.healthPackage?.name || "Khám Chuyên Khoa";
                    const formattedDate = item.appointmentDate
                      ? new Date(item.appointmentDate).toLocaleDateString("vi-VN", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                        })
                      : "Gần đây";

                    return (
                      <div
                        key={item.id}
                        onClick={() => handleSelectAppointment(item)}
                        className="flex items-center justify-between gap-3 p-3.5 rounded-lg border border-slate-200 hover:border-emerald-400/80 hover:bg-emerald-50/15 bg-white transition cursor-pointer group"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs sm:text-sm font-semibold text-slate-900 group-hover:text-slate-950 transition truncate">
                              {packageName}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono shrink-0">
                              {formattedDate}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-2 flex-wrap">
                            <span className="text-slate-700 font-medium">{doctorName}</span>
                            {item.branch?.name && (
                              <>
                                <span className="text-slate-300">•</span>
                                <span className="truncate">{item.branch.name}</span>
                              </>
                            )}
                            {item.patient?.fullName && (
                              <>
                                <span className="text-slate-300">•</span>
                                <span className="text-slate-600">{item.patient.fullName}</span>
                              </>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          className="shrink-0 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs font-semibold flex items-center gap-1.5 transition shadow-2xs cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Tái khám</span>
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
