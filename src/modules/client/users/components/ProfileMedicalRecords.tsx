"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { isAuthenticationError } from "@/modules/client/booking/utils/bookingHelpers";
import { getPatientProfilesAction, getMedicalRecordAction } from "@/modules/client/booking/actions/booking.actions";
import {
  User,
  FileText,
  Stethoscope,
  Calendar,
  Building,
  Clock,
  CheckCircle2,
  AlertCircle,
  Activity,
  Plus,
  RotateCcw,
} from "lucide-react";
import { getDoctorSlug, getBranchSlug, toSlug } from "@/common/utils/slug";

interface PatientProfile {
  id: string;
  patientCode?: string;
  fullName: string;
  dateOfBirth?: string;
  gender?: string;
  phoneNumber?: string;
  nationalId?: string;
  healthInsuranceNumber?: string;
  relationshipToAccount?: string;
  isMainProfile?: boolean;
  address?: string;
  streetAddress?: string;
  guardianName?: string;
  guardianPhone?: string;
  medicalHistory?: string;
  allergies?: string;
  bloodGroup?: string;
  height?: number | string | null;
  weight?: number | string | null;
}

interface Visit {
  id: string;
  visitCode?: string;
  createdAt?: string;
  reasonForVisit?: string;
  preliminaryDiagnosis?: string;
  finalDiagnosis?: string;
  treatmentPlan?: string;
  notes?: string;
  status?: string;
  appointment?: {
    id?: string;
    appointmentDate?: string;
    startTime?: string;
    endTime?: string;
    status?: string;
    queueNumber?: number;
    doctor?: { id: string; fullName: string; academicRank?: string };
    branch?: { id: string; name: string; address?: string };
    servicePackage?: { id: string; name: string; code?: string; price?: number };
    scheduleSlot?: { schedule?: { room?: { code: string; name: string } } };
  };
}

interface MedicalRecord {
  id: string;
  recordCode: string;
  allergies?: string | null;
  medicalHistory?: string | null;
  bloodGroup?: string | null;
  height?: number | null;
  weight?: number | null;
  surgicalHistory?: string | null;
  familyHistory?: string | null;
  notes?: string | null;
  profile?: PatientProfile;
  visits?: Visit[];
}

const genderLabel = (val?: string) => {
  if (!val) return "Chưa cập nhật";
  const lower = val.toLowerCase();
  if (lower === "male" || lower === "nam") return "Nam";
  if (lower === "female" || lower === "nữ") return "Nữ";
  return "Khác";
};

const formatDate = (val?: string) => {
  if (!val) return "Chưa cập nhật";
  try {
    return new Date(val).toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  } catch {
    return val;
  }
};

export function ProfileMedicalRecords() {
  const router = useRouter();
  const [profiles, setProfiles] = useState<PatientProfile[]>([]);
  const [selectedProfileId, setSelectedProfileId] = useState<string>("");
  const [medicalRecord, setMedicalRecord] = useState<MedicalRecord | null>(null);
  const [loadingProfiles, setLoadingProfiles] = useState(true);
  const [loadingRecord, setLoadingRecord] = useState(false);
  const [error, setError] = useState("");

  const profilesFetchedRef = useRef(false);
  const loadedRecordIdRef = useRef<string | null>(null);

  // Load user's patient profiles once on mount
  useEffect(() => {
    if (profilesFetchedRef.current) return;
    profilesFetchedRef.current = true;

    async function loadProfiles() {
      try {
        setLoadingProfiles(true);
        const result = await getPatientProfilesAction();
        if (result.success) {
          const list = Array.isArray(result.data) ? result.data : [];
          setProfiles(list as PatientProfile[]);
          if (list.length > 0) {
            const main = list.find((p) => p.isMainProfile) || list[0];
            setSelectedProfileId(main.id);
          }
        } else {
          if (isAuthenticationError(result.error)) {
            router.replace(`/login?redirect=${encodeURIComponent("/profile/records")}`);
            return;
          }
          setError(result.error || "Không thể tải danh sách hồ sơ bệnh nhân.");
        }
      } catch (err: any) {
        console.error("Error loading patient profiles:", err);
        if (err?.response?.status === 401 || isAuthenticationError(err?.message) || isAuthenticationError(err?.response?.data?.message)) {
          router.replace(`/login?redirect=${encodeURIComponent("/profile/records")}`);
          return;
        }
        setError("Không thể tải danh sách hồ sơ bệnh nhân.");
      } finally {
        setLoadingProfiles(false);
      }
    }
    void loadProfiles();
  }, [router]);

  // Load medical record when selected profile changes
  useEffect(() => {
    if (!selectedProfileId || loadedRecordIdRef.current === selectedProfileId) return;
    loadedRecordIdRef.current = selectedProfileId;

    async function loadRecord() {
      try {
        setLoadingRecord(true);
        setError("");
        const res = await getMedicalRecordAction(selectedProfileId);
        if (res.success && res.data) {
          if (res.data.medicalRecord) {
            setMedicalRecord(res.data.medicalRecord);
          } else {
            setMedicalRecord(null);
          }
        } else {
          if (res && !res.success && isAuthenticationError(res.error)) {
            router.replace(`/login?redirect=${encodeURIComponent("/profile/records")}`);
            return;
          }
          setMedicalRecord(null);
        }
      } catch (err: any) {
        console.error("Error loading medical record:", err);
        setMedicalRecord(null);
      } finally {
        setLoadingRecord(false);
      }
    }
    void loadRecord();
  }, [selectedProfileId, router]);

  const handleSelectProfile = (id: string) => {
    if (id === selectedProfileId) return;
    loadedRecordIdRef.current = null;
    setSelectedProfileId(id);
  };

  const activeProfile = profiles.find((p) => p.id === selectedProfileId);
  const currentProfile = medicalRecord?.profile || activeProfile;

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      {/* Navigation & Header */}
      <div>
        <Link
          href="/profile"
          className="text-sm font-semibold text-brand hover:underline inline-flex items-center gap-1 mb-2"
        >
          ← Hồ sơ cá nhân
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-950 flex items-center gap-2.5">
              <FileText className="w-7 h-7 text-brand shrink-0" />
              Hồ sơ bệnh án cá nhân
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Theo dõi tiền sử sức khỏe, kết quả chẩn đoán và diễn tiến lịch sử khám.
            </p>
          </div>
        </div>
      </div>

      {/* Profile selector tabs if multiple profiles exist */}
      {profiles.length > 1 && (
        <div className="border border-slate-200 bg-white p-2 flex flex-wrap gap-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider self-center px-3">
            Chọn hồ sơ:
          </span>
          {profiles.map((p) => (
            <button
              key={p.id}
              onClick={() => handleSelectProfile(p.id)}
              className={`px-4 py-2 text-sm font-semibold border ${selectedProfileId === p.id
                ? "border-brand bg-emerald-50 text-brand font-bold"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
            >
              {p.fullName} {p.isMainProfile && "(Hồ sơ chính)"}
            </button>
          ))}
        </div>
      )}

      {error && (
        <div className="border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 flex items-center gap-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loadingProfiles ? (
        <div className="border border-slate-200 bg-white p-12 text-center text-slate-500">
          Đang tải danh sách hồ sơ...
        </div>
      ) : profiles.length === 0 ? (
        <div className="border border-slate-200 bg-white p-12 text-center text-slate-600">
          <User className="mx-auto w-12 h-12 text-slate-300 mb-3" />
          <h3 className="font-bold text-slate-900 text-lg">Chưa có hồ sơ bệnh nhân</h3>
          <p className="mt-1 text-sm text-slate-500">
            Vui lòng tạo hồ sơ bệnh nhân hoặc hoàn tất buổi khám đầu tiên để hệ thống khởi tạo hồ sơ bệnh án.
          </p>
          <Link
            href="/dat-lich"
            className="inline-block mt-4 bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Đặt lịch khám ngay
          </Link>
        </div>
      ) : (
        <>
          {/* Patient Overview Header - Brand Green Accent */}
          <section className="border border-slate-200 bg-white">
            <div className="border-b border-slate-200 bg-brand px-6 py-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 border border-white/30 bg-emerald-900/40 text-[11px] font-mono text-white">
                    Mã bệnh án: {medicalRecord?.recordCode || currentProfile?.patientCode || "MR-PENDING"}
                  </span>
                  {currentProfile?.isMainProfile && (
                    <span className="px-2 py-0.5 bg-amber-400 text-[11px] font-bold text-slate-950">
                      Chính
                    </span>
                  )}
                </div>
                <h2 className="mt-2 text-2xl font-bold">{currentProfile?.fullName}</h2>
                {(currentProfile?.phoneNumber || currentProfile?.streetAddress || currentProfile?.address) && (
                  <p className="mt-1 text-xs text-emerald-100">
                    {currentProfile?.phoneNumber && <span>SĐT: {currentProfile.phoneNumber}</span>}
                    {currentProfile?.phoneNumber && (currentProfile?.streetAddress || currentProfile?.address) && <span> · </span>}
                    <span>{currentProfile?.streetAddress || currentProfile?.address}</span>
                  </p>
                )}
              </div>
              <div className="text-left sm:text-right text-emerald-100 text-xs space-y-1">
                <p>
                  Mối quan hệ:{" "}
                  <strong className="text-white">
                    {currentProfile?.relationshipToAccount === "SELF"
                      ? "Bản thân"
                      : currentProfile?.relationshipToAccount || "Người thân"}
                  </strong>
                </p>
                <p>
                  Ngày sinh: <strong className="text-white">{formatDate(currentProfile?.dateOfBirth)}</strong>
                </p>
                <p>
                  Giới tính: <strong className="text-white">{genderLabel(currentProfile?.gender)}</strong>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-y sm:divide-y-0 divide-slate-100 p-4 text-xs">
              <div className="p-3">
                <p className="text-slate-400 uppercase tracking-wide font-medium">Số CCCD / Định danh</p>
                <p className="mt-1 font-bold text-slate-800 text-sm">
                  {currentProfile?.nationalId || "Chưa cập nhật"}
                </p>
              </div>
              <div className="p-3">
                <p className="text-slate-400 uppercase tracking-wide font-medium">Mã thẻ BHYT</p>
                <p className="mt-1 font-bold text-slate-800 text-sm">
                  {currentProfile?.healthInsuranceNumber || "Chưa cập nhật"}
                </p>
              </div>
              <div className="p-3">
                <p className="text-slate-400 uppercase tracking-wide font-medium">Nhóm máu & Thể trạng</p>
                <p className="mt-1 font-bold text-slate-800 text-sm">
                  {currentProfile?.bloodGroup || medicalRecord?.bloodGroup
                    ? `Nhóm ${currentProfile?.bloodGroup || medicalRecord?.bloodGroup}`
                    : "Chưa rõ"}
                  {(currentProfile?.height || medicalRecord?.height) &&
                    ` · ${currentProfile?.height || medicalRecord?.height}cm`}
                  {(currentProfile?.weight || medicalRecord?.weight) &&
                    ` · ${currentProfile?.weight || medicalRecord?.weight}kg`}
                </p>
              </div>
              <div className="p-3">
                <p className="text-slate-400 uppercase tracking-wide font-medium">Tổng lượt khám</p>
                <p className="mt-1 font-bold text-brand text-sm">
                  {medicalRecord?.visits?.length || 0} lượt
                </p>
              </div>
            </div>
          </section>

          {/* Medical Background Section */}
          <section className="border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-6 py-4 flex items-center justify-between">
              <h3 className="font-bold text-slate-950 flex items-center gap-2">
                <Stethoscope className="w-5 h-5 text-brand" />
                Tiền sử y tế & Dị ứng
              </h3>
              <span className="text-xs text-slate-400">Cập nhật bởi Bác sĩ</span>
            </div>

            <div className="p-6 grid gap-4 sm:grid-cols-2">
              <div className="border border-amber-200 bg-amber-50/50 p-4">
                <h4 className="font-semibold text-amber-900 text-sm flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600" />
                  Dị ứng thuốc & Thực phẩm
                </h4>
                <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                  {medicalRecord?.allergies || currentProfile?.allergies || "Chưa ghi nhận dị ứng nào."}
                </p>
              </div>

              <div className="border border-slate-200 bg-slate-50 p-4">
                <h4 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
                  <Activity className="w-4 h-4 text-brand" />
                  Tiền sử bệnh bản thân
                </h4>
                <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                  {medicalRecord?.medicalHistory || currentProfile?.medicalHistory || "Chưa ghi nhận tiền sử bệnh mạn tính."}
                </p>
              </div>

              <div className="border border-slate-200 bg-slate-50 p-4">
                <h4 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
                  <FileText className="w-4 h-4 text-slate-600" />
                  Tiền sử phẫu thuật
                </h4>
                <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                  {medicalRecord?.surgicalHistory || "Chưa có tiền sử phẫu thuật."}
                </p>
              </div>

              <div className="border border-slate-200 bg-slate-50 p-4">
                <h4 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
                  <User className="w-4 h-4 text-slate-600" />
                  Tiền sử gia đình
                </h4>
                <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                  {medicalRecord?.familyHistory || "Chưa ghi nhận yếu tố gia đình."}
                </p>
              </div>
            </div>
          </section>

          {/* Visits Timeline */}
          <section className="border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-6 py-4 flex items-center justify-between">
              <h3 className="font-bold text-slate-950 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-brand" />
                Lịch sử các lần khám ({medicalRecord?.visits?.length || 0})
              </h3>
            </div>

            {loadingRecord ? (
              <div className="p-8 text-center text-slate-500 animate-pulse">
                Đang tải dữ liệu ca khám...
              </div>
            ) : !medicalRecord?.visits || medicalRecord.visits.length === 0 ? (
              <div className="p-12 text-center text-slate-500">
                <FileText className="mx-auto w-10 h-10 text-slate-300 mb-3" />
                <p className="font-semibold text-slate-700">Chưa có dữ liệu lượt khám nào</p>
                <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">
                  Sau khi bạn hoàn thành buổi khám tại phòng khám, thông tin bệnh án và kết quả khám sẽ tự động lưu vết tại đây.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {medicalRecord.visits.map((visit, index) => {
                  const appt = visit.appointment;
                  const doctorName = appt?.doctor?.fullName || "Bác sĩ chuyên khoa";
                  const doctorRank = appt?.doctor?.academicRank || "";
                  const branchName = appt?.branch?.name || "VitaCare Clinic";
                  const roomName = appt?.scheduleSlot?.schedule?.room?.name;
                  const serviceName = appt?.servicePackage?.name || "Khám theo chuyên khoa";
                  const timeSlot =
                    appt?.startTime && appt?.endTime ? `${appt.startTime} - ${appt.endTime}` : "";
                  const rawDate = visit.createdAt || appt?.appointmentDate;
                  const visitDate = formatDate(rawDate);

                  return (
                    <article key={visit.id || index} className="p-6">
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                          <div className="flex items-center gap-2">
                            <span className="bg-emerald-50 text-brand text-xs font-bold border border-emerald-200 px-2.5 py-1">
                              Lần khám #{medicalRecord.visits!.length - index}
                            </span>
                            <span className="text-xs text-slate-400 font-mono">
                              Mã ca: {visit.visitCode || visit.id.slice(0, 8)}
                            </span>
                          </div>
                          <span className="text-xs font-medium text-slate-600 flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-brand" />
                            {visitDate} {timeSlot ? `(${timeSlot})` : ""}
                          </span>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2 mt-3 text-sm">
                          <div>
                            <dt className="text-xs text-slate-400 uppercase tracking-wide font-medium">
                              Bác sĩ phụ trách
                            </dt>
                            <dd className="font-semibold text-slate-900 mt-0.5">
                              {doctorRank ? `${doctorRank} ` : ""}
                              {doctorName}
                            </dd>
                          </div>

                          <div>
                            <dt className="text-xs text-slate-400 uppercase tracking-wide font-medium">
                              Cơ sở / Phòng
                            </dt>
                            <dd className="font-medium text-slate-800 mt-0.5">
                              {branchName} {roomName ? `(${roomName})` : ""}
                            </dd>
                          </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2 mt-2 text-sm">
                          <div>
                            <dt className="text-xs text-slate-400 uppercase tracking-wide font-medium">
                              Dịch vụ khám
                            </dt>
                            <dd className="font-medium text-slate-800 mt-0.5">{serviceName}</dd>
                          </div>
                          {visit.reasonForVisit && (
                            <div>
                              <dt className="text-xs text-slate-400 uppercase tracking-wide font-medium">
                                Lý do khám
                              </dt>
                              <dd className="text-sm font-medium text-slate-800 mt-0.5">
                                {visit.reasonForVisit}
                              </dd>
                            </div>
                          )}
                        </div>

                        {(visit.preliminaryDiagnosis || visit.finalDiagnosis) && (
                          <div className="mt-2 border-l-2 border-brand bg-emerald-50/60 p-3">
                            <p className="text-xs font-bold text-brand uppercase tracking-wide">
                              Chẩn đoán y khoa
                            </p>
                            {visit.preliminaryDiagnosis && (
                              <p className="text-sm text-slate-700 mt-1">
                                <strong>Sơ bộ:</strong> {visit.preliminaryDiagnosis}
                              </p>
                            )}
                            {visit.finalDiagnosis && (
                              <p className="text-sm font-bold text-slate-900 mt-1">
                                <strong>Xác định:</strong> {visit.finalDiagnosis}
                              </p>
                            )}
                          </div>
                        )}

                        {visit.treatmentPlan && (
                          <div className="mt-2 text-sm text-slate-700">
                            <strong className="text-slate-900">Hướng điều trị / Kê đơn:</strong>{" "}
                            {visit.treatmentPlan}
                          </div>
                        )}

                        {visit.notes && (
                          <p className="text-xs text-slate-500 italic mt-1">
                            Ghi chú của bác sĩ: {visit.notes}
                          </p>
                        )}

                        {appt?.doctor?.id && (
                          <div className="mt-3 flex justify-end pt-2 border-t border-slate-100">
                            {(() => {
                              const docSlug = getDoctorSlug(appt.doctor);
                              const brSlug = appt.branch ? getBranchSlug(appt.branch) : "";
                              const cleanSpec = appt?.servicePackage?.name?.replace(/\([^)]*\)/g, "").replace(/trong giờ|ngoài giờ/gi, "").replace(/^Khám\s+/i, "").trim() || "";
                              const specSlug = cleanSpec ? toSlug(cleanSpec) : "";
                              const diag = visit.finalDiagnosis || visit.preliminaryDiagnosis || (cleanSpec ? `Theo dõi ${cleanSpec}` : "Tái khám theo phác đồ");
                              const dObj = rawDate ? new Date(rawDate) : null;
                              const visitDateParam = dObj && !Number.isNaN(dObj.getTime())
                                ? `${String(dObj.getDate()).padStart(2, "0")}-${String(dObj.getMonth() + 1).padStart(2, "0")}-${dObj.getFullYear()}`
                                : "";

                              const params = new URLSearchParams();
                              params.set("flow", "followup");
                              if (docSlug) params.set("doctor", docSlug);
                              if (brSlug) params.set("branch", brSlug);
                              if (specSlug) params.set("specialty", specSlug);
                              if (selectedProfileId) params.set("profileId", selectedProfileId);
                              if (appt.id) params.set("appointmentId", appt.id);
                              if (visitDateParam) params.set("lastVisit", visitDateParam);
                              if (diag) params.set("diagnosis", diag);

                              return (
                                <Link
                                  href={`/dat-lich?${params.toString()}`}
                                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/80 px-3 py-1.5 rounded transition"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                  Đặt tái khám ca này
                                </Link>
                              );
                            })()}
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
