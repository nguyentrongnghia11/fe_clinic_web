"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { isAuthenticationError } from "@/modules/client/booking/utils/bookingHelpers";
import { getPatientProfilesAction, getMedicalRecordAction, deletePatientProfileAction } from "@/modules/client/booking/actions/booking.actions";
import type { PatientProfile } from "@/modules/client/booking/models/booking.model";
import { HEALTH_OPTIONS } from "@/modules/client/booking/models/profile-health.model";
import { usePatientProfiles } from "@/modules/client/booking/hooks/usePatientProfiles";
import Step3NewProfileForm from "@/modules/client/booking/components/steps/step3/Step3NewProfileForm";
import {
  User,
  FileText,
  Stethoscope,
  AlertCircle,
  Activity,
  Trash2,
  Loader2,
  Plus,
  X,
} from "lucide-react";

interface MedicalRecord {
  id: string;
  recordCode: string;
  allergies?: string | null;
  medicalHistory?: string | null;
  bloodGroup?: string | null;
  height?: number | null;
  weight?: number | null;
  familyHistory?: string | null;
  notes?: string | null;
  profile?: PatientProfile;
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
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [error, setError] = useState("");

  const {
    creatingProfile,
    profiles: createdProfiles,
    newProfile,
    setNewProfile,
    provincesList,
    wardsList,
    handleProvinceChange,
    handleWardChange,
    handleScannedDocument,
    resetProfileForm,
    createProfile,
  } = usePatientProfiles({
    isAuthenticated: false,
    setError,
    handleActionError: (msg) => {
      if (isAuthenticationError(msg)) {
        router.replace(`/login?redirect=${encodeURIComponent("/profile/records")}`);
      } else {
        setError(msg);
      }
    },
  });

  useEffect(() => {
    const newest = createdProfiles[0];
    if (!newest) return;
    setProfiles((prev) => (prev.some((p) => p.id === newest.id) ? prev : [newest, ...prev]));
    setSelectedProfileId(newest.id);
    setMedicalRecord(null);
    setShowCreateModal(false);
  }, [createdProfiles]);

  const profilesFetchedRef = useRef(false);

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
    if (!selectedProfileId) return;
    let active = true;

    async function loadRecord() {
      try {
        setError("");
        const res = await getMedicalRecordAction(selectedProfileId);
        if (!active) return;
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
        if (!active) return;
        console.error("Error loading medical record:", err);
        setMedicalRecord(null);
      }
    }
    void loadRecord();
    return () => { active = false; };
  }, [selectedProfileId, router]);

  const handleSelectProfile = (id: string) => {
    if (id === selectedProfileId) return;
    setMedicalRecord(null);
    setSelectedProfileId(id);
  };

  const handleDeleteProfile = async (profile: PatientProfile) => {
    if (profile.isMainProfile || deletingId) return;
    if (!window.confirm(`Bạn có chắc muốn xóa hồ sơ "${profile.fullName}"?`)) return;
    setDeletingId(profile.id);
    setError("");
    try {
      const result = await deletePatientProfileAction(profile.id);
      if (!result.success) {
        setError(result.error || "Không thể xóa hồ sơ khám bệnh.");
        return;
      }
      const nextProfiles = profiles.filter((p) => p.id !== profile.id);
      setProfiles(nextProfiles);
      setMedicalRecord(null);
      const nextMain = nextProfiles.find((p) => p.isMainProfile) || nextProfiles[0];
      setSelectedProfileId(nextMain?.id || "");
    } catch {
      setError("Không thể xóa hồ sơ khám bệnh.");
    } finally {
      setDeletingId(null);
    }
  };

  const activeProfile = profiles.find((p) => p.id === selectedProfileId);
  const currentProfile = medicalRecord?.profile || activeProfile;
  const relationshipLabels: Record<string, string> = { SELF: 'Bản thân', SPOUSE: 'Vợ / Chồng', CHILD: 'Con', PARENT: 'Cha / Mẹ', OTHER: 'Người thân' };
  const guardianLabels: Record<string, string> = { FATHER: 'Cha (Bố)', MOTHER: 'Mẹ', GRANDPARENT: 'Ông / Bà', SIBLING: 'Anh / Chị / Em', OTHER: 'Khác' };
  const healthLabel = (field: keyof typeof HEALTH_OPTIONS) => {
    const value = currentProfile?.[field];
    return value ? (HEALTH_OPTIONS[field] as Record<string, string>)[value] || 'Chưa rõ' : 'Chưa cập nhật';
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      {/* Navigation & Header */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-950 flex items-center gap-2.5">
              <FileText className="w-7 h-7 text-brand shrink-0" />
              Hồ sơ khám bệnh cá nhân
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Xem thông tin cá nhân, thể trạng và tiền sử sức khỏe của từng thành viên.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              resetProfileForm();
              setShowCreateModal(true);
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 transition cursor-pointer shrink-0 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            Thêm hồ sơ
          </button>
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
            Vui lòng tạo hồ sơ bệnh nhân hoặc hoàn tất buổi khám đầu tiên để hệ thống khởi tạo hồ sơ khám bệnh.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                resetProfileForm();
                setShowCreateModal(true);
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Thêm hồ sơ ngay
            </button>
            <Link
              href="/dat-lich"
              className="inline-block rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Đặt lịch khám ngay
            </Link>
          </div>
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
                    <span>{currentProfile?.address || currentProfile?.streetAddress}</span>
                  </p>
                )}
              </div>
              <div className="text-left sm:text-right text-emerald-100 text-xs space-y-1">
                <p>
                  Mối quan hệ:{" "}
                  <strong className="text-white">
                    {relationshipLabels[currentProfile?.relationshipToAccount || ''] || 'Người thân'}
                  </strong>
                </p>
                <p>
                  Ngày sinh: <strong className="text-white">{formatDate(currentProfile?.dateOfBirth)}</strong>
                </p>
                <p>
                  Giới tính: <strong className="text-white">{genderLabel(currentProfile?.gender)}</strong>
                </p>
                {currentProfile && !currentProfile.isMainProfile && (
                  <div className="pt-2">
                    <button
                      type="button"
                      disabled={deletingId === currentProfile.id}
                      onClick={() => void handleDeleteProfile(currentProfile)}
                      className="inline-flex items-center gap-1.5 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 px-3 py-1.5 text-xs font-semibold transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {deletingId === currentProfile.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                      <span>Xóa hồ sơ</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 divide-x divide-y sm:divide-y-0 divide-slate-100 p-4 text-xs">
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

            </div>
            <dl className="grid gap-4 border-t border-slate-100 px-6 py-4 text-sm sm:grid-cols-3">
              <div><dt className="text-xs text-slate-500">Dân tộc</dt><dd className="mt-1 font-medium text-slate-800">{currentProfile?.ethnicity || 'Chưa cập nhật'}</dd></div>
              <div><dt className="text-xs text-slate-500">Quốc tịch</dt><dd className="mt-1 font-medium text-slate-800">{currentProfile?.nationality || 'Chưa cập nhật'}</dd></div>
              <div><dt className="text-xs text-slate-500">Nghề nghiệp</dt><dd className="mt-1 font-medium text-slate-800">{currentProfile?.occupation || 'Chưa cập nhật'}</dd></div>
            </dl>
            {(currentProfile?.guardianName || currentProfile?.guardianPhone) && <div className="border-t border-slate-100 px-6 py-4">
              <h3 className="text-sm font-semibold text-slate-900">Người giám hộ</h3>
              <dl className="mt-3 grid gap-4 text-sm sm:grid-cols-3">
                <div><dt className="text-xs text-slate-500">Họ và tên</dt><dd className="mt-1 text-slate-800">{currentProfile.guardianName || 'Chưa cập nhật'}</dd></div>
                <div><dt className="text-xs text-slate-500">Số điện thoại</dt><dd className="mt-1 text-slate-800">{currentProfile.guardianPhone || 'Chưa cập nhật'}</dd></div>
                <div><dt className="text-xs text-slate-500">Quan hệ với bệnh nhân</dt><dd className="mt-1 text-slate-800">{guardianLabels[currentProfile.guardianRelationship || ''] || 'Chưa cập nhật'}</dd></div>
              </dl>
            </div>}
          </section>

          {/* Medical Background Section */}
          <section className="border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-6 py-4 flex items-center justify-between">
              <h3 className="font-bold text-slate-950 flex items-center gap-2">
                <Stethoscope className="w-5 h-5 text-brand" />
                Tiền sử y tế & Dị ứng
              </h3>
            </div>

            <div className="grid gap-x-8 gap-y-5 p-6 sm:grid-cols-2">
              <div className="min-w-0">
                <h4 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600" />
                  Dị ứng thuốc & Thực phẩm
                </h4>
                <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                  {medicalRecord?.allergies || currentProfile?.allergies || "Chưa ghi nhận dị ứng nào."}
                </p>
              </div>

              <div className="min-w-0 border-t border-slate-100 pt-5 sm:border-t-0 sm:pt-0">
                <h4 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
                  <Activity className="w-4 h-4 text-brand" />
                  Tiền sử bệnh bản thân
                </h4>
                <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                  {medicalRecord?.medicalHistory || currentProfile?.medicalHistory || "Chưa ghi nhận tiền sử bệnh mạn tính."}
                </p>
              </div>

              <div className="min-w-0 border-t border-slate-100 pt-5">
                <h4 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
                  <User className="w-4 h-4 text-slate-600" />
                  Tiền sử gia đình
                </h4>
                <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                  {medicalRecord?.familyHistory || currentProfile?.familyHistory || "Chưa cập nhật tiền sử gia đình."}
                </p>
              </div>
              <div className="min-w-0 border-t border-slate-100 pt-5 sm:col-span-2">
                <h4 className="text-sm font-semibold text-slate-900">Lối sống & thói quen sinh hoạt</h4>
                <dl className="mt-3 grid gap-4 text-sm sm:grid-cols-3">
                  {(['smokingStatus', 'alcoholUse', 'activityLevel'] as const).map((field, index) => <div key={field}>
                    <dt className="text-xs text-slate-500">{['Hút thuốc lá', 'Sử dụng rượu bia', 'Mức độ vận động'][index]}</dt>
                    <dd className="mt-1 text-slate-700">{healthLabel(field)}</dd>
                  </div>)}
                </dl>
              </div>
              {currentProfile?.gender === 'FEMALE' && (currentProfile.pregnancyStatus || currentProfile.isBreastfeeding != null) && <div className="min-w-0 border-t border-slate-100 pt-5 sm:col-span-2">
                <h4 className="text-sm font-semibold text-slate-900">Thai kỳ & cho con bú</h4>
                <dl className="mt-3 grid gap-4 text-sm sm:grid-cols-2">
                  <div><dt className="text-xs text-slate-500">Tình trạng thai kỳ</dt><dd className="mt-1 text-slate-700">{healthLabel('pregnancyStatus')}</dd></div>
                  <div><dt className="text-xs text-slate-500">Đang cho con bú</dt><dd className="mt-1 text-slate-700">{currentProfile.isBreastfeeding == null ? 'Chưa cập nhật' : currentProfile.isBreastfeeding ? 'Có' : 'Không'}</dd></div>
                </dl>
              </div>}
              {medicalRecord?.notes && <div className="min-w-0 border-t border-slate-100 pt-5 sm:col-span-2">
                <h4 className="text-sm font-semibold text-slate-900">Ghi chú sức khỏe</h4>
                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700">{medicalRecord.notes}</p>
              </div>}
            </div>
          </section>

        </>
      )}

      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowCreateModal(false)}
        >
          <div
            className="bg-slate-50 rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-slate-200">
              <div>
                <h2 className="text-base font-bold text-slate-900">Thêm hồ sơ khám bệnh mới</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Điền thông tin cá nhân, địa chỉ và khảo sát sức khỏe cho thành viên.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Đóng"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-y-auto p-5">
              <Step3NewProfileForm
                newProfile={newProfile}
                setNewProfile={setNewProfile}
                createProfile={createProfile}
                onCancel={() => setShowCreateModal(false)}
                pending={creatingProfile}
                handleScannedDocument={handleScannedDocument}
                provincesList={provincesList}
                wardsList={wardsList}
                handleProvinceChange={handleProvinceChange}
                handleWardChange={handleWardChange}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
