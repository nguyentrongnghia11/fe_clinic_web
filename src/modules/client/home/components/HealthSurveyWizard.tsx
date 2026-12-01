"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Check,
  ClipboardList,
  HeartPulse,
  Loader2,
  RotateCcw,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  getPatientProfilesAction,
  updatePatientProfileAction,
} from "@/modules/client/booking/actions/booking.actions";
import type { PatientProfile } from "@/modules/client/booking/models/booking.model";
import { recommendationService } from "../services/recommendation.service";
import type { RecommendedPackageItem } from "../models/recommendation.model";
import StepBodyMetrics from "./health-survey/StepBodyMetrics";
import StepMedicalHistory from "./health-survey/StepMedicalHistory";
import StepLifestyle from "./health-survey/StepLifestyle";
import StepRecommendations from "./health-survey/StepRecommendations";

const STEPS = [
  {
    id: 1,
    label: "Hồ sơ & Chỉ số cơ thể",
    shortLabel: "Chỉ số",
    description: "Chọn hồ sơ khám và cập nhật các chỉ số cơ bản để hệ thống tính BMI và đánh giá thể trạng.",
    icon: Activity,
    imageSrc: "/imgs/health-wizard/wizard-step1-body.jpg",
  },
  {
    id: 2,
    label: "Tiền sử bệnh & Dị ứng",
    shortLabel: "Tiền sử",
    description: "Thông tin bệnh nền và dị ứng giúp đề xuất đúng gói tầm soát an toàn và sát nhu cầu.",
    icon: ShieldCheck,
    imageSrc: "/imgs/health-wizard/wizard-step2-history.jpg",
  },
  {
    id: 3,
    label: "Thói quen sinh hoạt",
    shortLabel: "Lối sống",
    description: "Mức độ vận động và thói quen sinh hoạt giúp đánh giá các yếu tố nguy cơ chuyển hóa.",
    icon: HeartPulse,
    imageSrc: "/imgs/health-wizard/wizard-step3-lifestyle.jpg",
  },
  {
    id: 4,
    label: "Gói khám gợi ý",
    shortLabel: "Kết quả",
    description: "Các gói khám được chọn lọc dựa trên thông tin sức khỏe hiện tại trong hồ sơ của bạn.",
    icon: ClipboardList,
    imageSrc: "/imgs/health-wizard/wizard-step4-success.jpg",
  },
];

export default function HealthSurveyWizard() {
  const queryClient = useQueryClient();
  const { user, isAuthenticated, isInitializing } = useAuth();
  const reducedMotion = useReducedMotion();

  const [step, setStep] = useState(1);
  const [selectedProfileId, setSelectedProfileId] = useState("");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [medicalHistory, setMedicalHistory] = useState("");
  const [allergies, setAllergies] = useState("");
  const [familyHistory, setFamilyHistory] = useState("");
  const [smokingStatus, setSmokingStatus] = useState("NEVER");
  const [alcoholUse, setAlcoholUse] = useState("NEVER");
  const [activityLevel, setActivityLevel] = useState("MODERATE");
  const [pregnancyStatus, setPregnancyStatus] = useState("NOT_PREGNANT");
  const [isBreastfeeding, setIsBreastfeeding] = useState(false);

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [analyzeProgress, setAnalyzeProgress] = useState(0);
  const [recommended, setRecommended] = useState<RecommendedPackageItem[]>([]);
  const [checkingExisting, setCheckingExisting] = useState(true);
  const smartEntryCheckedRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const profilesQuery = useQuery({
    queryKey: ["health-survey-profiles", user?.id],
    queryFn: async () => {
      const res = await getPatientProfilesAction();
      if (!res.success || !Array.isArray(res.data)) return [] as PatientProfile[];
      return res.data;
    },
    enabled: isAuthenticated && !isInitializing,
    staleTime: 60_000,
  });

  const profiles = profilesQuery.data || [];
  const loadingProfiles = profilesQuery.isLoading;

  useEffect(() => {
    if (isInitializing) return;
    if (!isAuthenticated) {
      setCheckingExisting(false);
      return;
    }
    if (loadingProfiles) return;
    if (!profiles.length) {
      setCheckingExisting(false);
      return;
    }

    const target =
      profiles.find((p) => p.isMainProfile || p.relationshipToAccount === "SELF") || profiles[0];
    setSelectedProfileId((prev) => prev || target.id);

    if (smartEntryCheckedRef.current) return;
    smartEntryCheckedRef.current = true;

    const hasHealthInfo = Boolean(
      target.height ||
        target.weight ||
        target.bloodGroup ||
        target.medicalHistory?.trim() ||
        target.allergies?.trim() ||
        target.familyHistory?.trim(),
    );
    if (!hasHealthInfo) {
      setCheckingExisting(false);
      return;
    }

    void recommendationService
      .getProfileRecommendations(target.id)
      .then((res) => {
        if (!mountedRef.current) return;
        if (res?.packages?.length) {
          setRecommended(res.packages);
          setStep(4);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (mountedRef.current) setCheckingExisting(false);
      });
  }, [isInitializing, isAuthenticated, profiles, loadingProfiles]);

  const selectedProfile = useMemo(
    () => profiles.find((p) => p.id === selectedProfileId),
    [profiles, selectedProfileId],
  );

  useEffect(() => {
    if (!selectedProfile) return;
    setHeight(selectedProfile.height != null ? String(selectedProfile.height) : "");
    setWeight(selectedProfile.weight != null ? String(selectedProfile.weight) : "");
    setBloodGroup(selectedProfile.bloodGroup || "");
    setMedicalHistory(selectedProfile.medicalHistory || "");
    setAllergies(selectedProfile.allergies || "");
    setFamilyHistory(selectedProfile.familyHistory || "");
    setSmokingStatus(selectedProfile.smokingStatus || "NEVER");
    setAlcoholUse(selectedProfile.alcoholUse || "NEVER");
    setActivityLevel(selectedProfile.activityLevel || "MODERATE");
    setPregnancyStatus(selectedProfile.pregnancyStatus || "NOT_PREGNANT");
    setIsBreastfeeding(Boolean(selectedProfile.isBreastfeeding));
  }, [selectedProfile?.id]);

  const bmiValue = useMemo(() => {
    const h = Number(height);
    const w = Number(weight);
    if (!Number.isFinite(h) || !Number.isFinite(w) || h <= 0 || w <= 0) return null;
    const m = h / 100;
    return (w / (m * m)).toFixed(1);
  }, [height, weight]);

  const handleNextFromStep1 = () => {
    setError("");
    if (!selectedProfile) {
      setError("Vui lòng tạo hoặc chọn một hồ sơ bệnh nhân trước.");
      return;
    }
    if (height.trim() && (!Number.isFinite(Number(height)) || Number(height) < 30 || Number(height) > 250)) {
      setError("Chiều cao chưa hợp lệ. Vui lòng nhập từ 30 đến 250 cm.");
      return;
    }
    if (weight.trim() && (!Number.isFinite(Number(weight)) || Number(weight) < 2 || Number(weight) > 300)) {
      setError("Cân nặng chưa hợp lệ. Vui lòng nhập từ 2 đến 300 kg.");
      return;
    }
    setStep(2);
  };

  const handleSaveAndRecommend = async () => {
    if (!selectedProfile || saving) return;
    setError("");
    setSaving(true);
    setAnalyzeProgress(10);
    const timer = setInterval(() => {
      setAnalyzeProgress((prev) => {
        if (prev >= 92) return prev;
        const increment = prev < 40 ? 7 : prev < 75 ? 4 : 1.5;
        return Math.min(92, prev + increment);
      });
    }, 180);

    try {
      const updateResult = await updatePatientProfileAction(selectedProfile.id, {
        ...(height.trim() ? { height: Number(height) } : {}),
        ...(weight.trim() ? { weight: Number(weight) } : {}),
        ...(bloodGroup && bloodGroup !== "Chưa rõ" ? { bloodGroup } : {}),
        medicalHistory: medicalHistory.trim() || undefined,
        allergies: allergies.trim() || undefined,
        familyHistory: familyHistory.trim() || undefined,
        smokingStatus,
        alcoholUse,
        activityLevel,
        ...(selectedProfile.gender === "FEMALE" ? { pregnancyStatus, isBreastfeeding } : {}),
      });

      if (!updateResult.success) {
        throw new Error(updateResult.error || "Không thể lưu hồ sơ sức khỏe.");
      }

      await queryClient.invalidateQueries({ queryKey: ["health-survey-profiles"] });
      await queryClient.invalidateQueries({ queryKey: ["recommendation-profiles"] });
      await queryClient.invalidateQueries({ queryKey: ["recommendations", "profile"] });

      let packages: RecommendedPackageItem[] = [];
      try {
        const refreshed = await recommendationService.refreshProfileRecommendations(selectedProfile.id);
        packages = refreshed?.packages || [];
      } catch {
        const section = await recommendationService
          .getProfileRecommendations(selectedProfile.id)
          .catch(() => null);
        packages = section?.packages || [];
      }

      clearInterval(timer);
      setAnalyzeProgress(100);
      await new Promise((resolve) => setTimeout(resolve, 250));
      setRecommended(packages);
      setStep(4);
    } catch (err: any) {
      clearInterval(timer);
      setError(err?.message || "Không thể lưu thông tin khảo sát. Vui lòng thử lại.");
    } finally {
      clearInterval(timer);
      setSaving(false);
    }
  };

  const currentStepMeta = STEPS[step - 1] || STEPS[0];

  if (!isInitializing && !isAuthenticated) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#28a745]/10 text-[var(--color-brand-dark)]">
          <ClipboardList className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-bold text-slate-900">Khảo sát sức khỏe cá nhân hóa</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Vui lòng đăng nhập để lưu thông tin sức khỏe vào hồ sơ và nhận gợi ý gói khám phù hợp với thể trạng của bạn.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/login?redirect=/khao-sat-suc-khoe"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#28a745] px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-[#218838]"
          >
            Đăng nhập để bắt đầu
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/"
            className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 px-5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Về trang chủ
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl overflow-hidden rounded-2xl border border-slate-200/75 bg-white shadow-2xs">
      {/* Thanh Stepper ngang ở trên */}
      <header className="border-b border-slate-100 bg-white px-5 py-5 sm:px-8 sm:py-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-brand-dark)]">
              Khảo sát sức khỏe VitaCare
            </p>
            <h1 className="mt-0.5 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Gợi ý gói khám cá nhân hóa
            </h1>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Trang chủ
          </Link>
        </div>

        {/* 4 bước nối liền theo hàng ngang */}
        <nav aria-label="Các bước khảo sát" className="relative mt-6">
          <div
            aria-hidden="true"
            className="absolute left-[12.5%] right-[12.5%] top-4 hidden h-0.5 bg-slate-200/80 sm:block"
          >
            <div
              className="h-full bg-[var(--color-brand)] transition-all duration-300"
              style={{ width: `${((step - 1) / (STEPS.length - 1)) * 100}%` }}
            />
          </div>

          <div className="relative grid grid-cols-4 gap-2">
            {STEPS.map((item) => {
              const Icon = item.icon;
              const active = item.id === step;
              const done = item.id < step;
              const clickable = item.id < step && step < 4 && !saving;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={!clickable}
                  onClick={() => clickable && setStep(item.id)}
                  className={`flex flex-col items-center text-center ${
                    clickable ? "cursor-pointer" : "cursor-default"
                  }`}
                >
                  <span
                    className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold transition ${
                      done
                        ? "border-[var(--color-brand)] bg-[var(--color-brand)] text-white"
                        : active
                          ? "border-[var(--color-brand)] bg-white text-[var(--color-brand-dark)] ring-4 ring-[#28a745]/15"
                          : "border-slate-200 bg-white text-slate-400"
                    }`}
                  >
                    {done ? <Check className="h-4 w-4" strokeWidth={3} /> : <Icon className="h-4 w-4" />}
                  </span>
                  <span
                    className={`mt-2 text-[11px] leading-tight sm:text-xs ${
                      active
                        ? "font-bold text-slate-900"
                        : done
                          ? "font-semibold text-[var(--color-brand-dark)]"
                          : "text-slate-400"
                    }`}
                  >
                    <span className="sm:hidden">{item.shortLabel}</span>
                    <span className="hidden sm:inline">{item.label}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Nội dung bên dưới */}
      <div className="p-5 sm:p-8">
        {checkingExisting || isInitializing ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Loader2 className="h-7 w-7 animate-spin text-[var(--color-brand)]" />
            <p className="mt-3 text-sm text-slate-500">Đang kiểm tra hồ sơ sức khỏe...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            {/* Cột minh họa & tóm tắt bước (trên desktop) */}
            {!saving && (
              <div className="space-y-5 lg:col-span-4">
                <div className="bg-white px-2 text-center">
                  <div className="flex h-40 w-full items-center justify-center overflow-hidden sm:h-44">
                    <motion.img
                      key={currentStepMeta.imageSrc}
                      src={currentStepMeta.imageSrc}
                      alt={currentStepMeta.label}
                      initial={reducedMotion ? undefined : { opacity: 0.7, y: 4 }}
                      animate={
                        reducedMotion
                          ? undefined
                          : {
                              opacity: 1,
                              y: [0, -6, 0],
                              scale: [1, 1.02, 1],
                            }
                      }
                      transition={
                        reducedMotion
                          ? undefined
                          : {
                              opacity: { duration: 0.25 },
                              y: { duration: 3.4, repeat: Infinity, ease: "easeInOut" },
                              scale: { duration: 3.4, repeat: Infinity, ease: "easeInOut" },
                            }
                      }
                      className="h-full w-auto max-w-full object-contain"
                    />
                  </div>
                  <span className="mt-3 inline-block text-xs font-semibold text-[var(--color-brand-dark)]">
                    Bước {step} / {STEPS.length}
                  </span>
                  <h2 className="mt-0.5 text-base font-bold text-slate-900">
                    {currentStepMeta.label}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    {currentStepMeta.description}
                  </p>
                </div>

                {selectedProfile && (
                  <div className="rounded-xl bg-slate-50/80 p-4">
                    <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      <UserCheck className="h-3.5 w-3.5 text-[var(--color-brand-dark)]" />
                      Hồ sơ đang khảo sát
                    </p>
                    <p className="mt-1 text-sm font-bold text-slate-900">{selectedProfile.fullName}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {selectedProfile.gender === "FEMALE" ? "Nữ" : selectedProfile.gender === "MALE" ? "Nam" : "Khác"}
                      {selectedProfile.dateOfBirth ? ` • ${selectedProfile.dateOfBirth.slice(0, 10)}` : ""}
                      {bmiValue ? ` • BMI ${bmiValue}` : ""}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Cột form nhập liệu / kết quả */}
            <div className={saving ? "lg:col-span-12" : "lg:col-span-8 lg:border-l lg:border-slate-100 lg:pl-8"}>
              {step === 1 && (
                <StepBodyMetrics
                  profiles={profiles}
                  loadingProfiles={loadingProfiles}
                  selectedProfileId={selectedProfileId}
                  onSelectProfile={setSelectedProfileId}
                  height={height}
                  onChangeHeight={setHeight}
                  weight={weight}
                  onChangeWeight={setWeight}
                  bmiValue={bmiValue}
                  bloodGroup={bloodGroup}
                  onSelectBloodGroup={setBloodGroup}
                />
              )}

              {step === 2 && (
                <StepMedicalHistory
                  medicalHistory={medicalHistory}
                  onChangeMedicalHistory={setMedicalHistory}
                  allergies={allergies}
                  onChangeAllergies={setAllergies}
                  familyHistory={familyHistory}
                  onChangeFamilyHistory={setFamilyHistory}
                />
              )}

              {step === 3 && (
                <StepLifestyle
                  isFemale={selectedProfile?.gender === "FEMALE"}
                  saving={saving}
                  analyzeProgress={analyzeProgress}
                  smokingStatus={smokingStatus}
                  onChangeSmokingStatus={setSmokingStatus}
                  alcoholUse={alcoholUse}
                  onChangeAlcoholUse={setAlcoholUse}
                  activityLevel={activityLevel}
                  onChangeActivityLevel={setActivityLevel}
                  pregnancyStatus={pregnancyStatus}
                  onChangePregnancyStatus={setPregnancyStatus}
                  isBreastfeeding={isBreastfeeding}
                  onToggleBreastfeeding={() => setIsBreastfeeding((prev) => !prev)}
                />
              )}

              {step === 4 && (
                <StepRecommendations
                  profileName={selectedProfile?.fullName}
                  packages={recommended}
                />
              )}

              {error && (
                <p className="mt-4 rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                  {error}
                </p>
              )}

              {!saving && (
                <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                  {step > 1 && step < 4 ? (
                    <button
                      type="button"
                      onClick={() => setStep((s) => s - 1)}
                      className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-4 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      Quay lại
                    </button>
                  ) : step === 4 ? (
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-4 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Cập nhật khảo sát
                    </button>
                  ) : (
                    <div />
                  )}

                  {step === 1 && (
                    <button
                      type="button"
                      onClick={handleNextFromStep1}
                      disabled={!selectedProfile}
                      className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-[#28a745] px-6 text-xs font-bold text-white shadow-sm transition hover:bg-[#218838] active:bg-[#1e7e34] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Tiếp tục
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  )}

                  {step === 2 && (
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-[#28a745] px-6 text-xs font-bold text-white shadow-sm transition hover:bg-[#218838] active:bg-[#1e7e34]"
                    >
                      Tiếp tục
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  )}

                  {step === 3 && (
                    <button
                      type="button"
                      onClick={() => void handleSaveAndRecommend()}
                      className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-[#28a745] px-6 text-xs font-bold text-white shadow-sm transition hover:bg-[#218838] active:bg-[#1e7e34]"
                    >
                      Hoàn tất &amp; Xem gợi ý
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  )}

                  {step === 4 && (
                    <Link
                      href="/dich-vu"
                      className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#28a745] px-5 text-xs font-bold text-white shadow-sm transition hover:bg-[#218838] active:bg-[#1e7e34]"
                    >
                      Xem tất cả gói khám
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
