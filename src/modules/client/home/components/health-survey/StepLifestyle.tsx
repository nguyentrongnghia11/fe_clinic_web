"use client";

import { Flag } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

const SMOKING_OPTIONS = [
  { value: "NEVER", label: "Không hút" },
  { value: "FORMER", label: "Đã bỏ" },
  { value: "OCCASIONAL", label: "Thỉnh thoảng" },
  { value: "DAILY", label: "Hàng ngày" },
];

const ALCOHOL_OPTIONS = [
  { value: "NEVER", label: "Không uống" },
  { value: "OCCASIONAL", label: "Thỉnh thoảng" },
  { value: "FREQUENT", label: "Thường xuyên" },
];

const ACTIVITY_OPTIONS = [
  { value: "LOW", label: "Ít vận động" },
  { value: "MODERATE", label: "Trung bình" },
  { value: "HIGH", label: "Thường xuyên" },
];

const PREGNANCY_OPTIONS = [
  { value: "NOT_PREGNANT", label: "Không mang thai" },
  { value: "PLANNING", label: "Đang dự định" },
  { value: "PREGNANT", label: "Đang mang thai" },
];

export interface StepLifestyleProps {
  isFemale: boolean;
  saving: boolean;
  analyzeProgress: number;
  smokingStatus: string;
  onChangeSmokingStatus: (val: string) => void;
  alcoholUse: string;
  onChangeAlcoholUse: (val: string) => void;
  activityLevel: string;
  onChangeActivityLevel: (val: string) => void;
  pregnancyStatus: string;
  onChangePregnancyStatus: (val: string) => void;
  isBreastfeeding: boolean;
  onToggleBreastfeeding: () => void;
}

const getStatusMessage = (progress: number): string => {
  if (progress < 35) return "Đang lưu thông tin hồ sơ sức khỏe...";
  if (progress < 70) return "Đang phân tích chỉ số & tiền sử bệnh...";
  if (progress < 100) return "Đang chọn lọc các gói khám phù hợp nhất...";
  return "Hoàn tất phân tích!";
};

export default function StepLifestyle({
  isFemale,
  saving,
  analyzeProgress,
  smokingStatus,
  onChangeSmokingStatus,
  alcoholUse,
  onChangeAlcoholUse,
  activityLevel,
  onChangeActivityLevel,
  pregnancyStatus,
  onChangePregnancyStatus,
  isBreastfeeding,
  onToggleBreastfeeding,
}: StepLifestyleProps) {
  const reducedMotion = useReducedMotion();
  const clampedProgress = Math.max(0, Math.min(100, Math.round(analyzeProgress)));

  if (saving) {
    return (
      <div className="flex flex-col items-center justify-center py-14 text-center">
        <h2 className="text-base font-bold text-slate-900 sm:text-lg">
          Đang phân tích hồ sơ của bạn
        </h2>
        <p className="mt-1.5 text-xs text-slate-500 sm:text-sm">
          {getStatusMessage(clampedProgress)}
        </p>

        {/* Đường chạy bộ hoạt ảnh động */}
        <div className="mt-10 w-full max-w-md px-2">
          <div className="relative h-14">
            {/* Nhân vật hoạt hình chạy bộ di chuyển theo tiến độ */}
            <motion.div
              className="absolute bottom-0.5 -translate-x-1/2"
              animate={{ left: `${Math.min(93, Math.max(7, clampedProgress))}%` }}
              transition={{ duration: 0.22, ease: "easeOut" }}
            >
              <motion.img
                src="/imgs/health-wizard/runner-mascot.jpg"
                alt="Đang phân tích hồ sơ"
                animate={
                  reducedMotion || clampedProgress >= 100
                    ? undefined
                    : {
                        y: [0, -5, 0],
                        rotate: [-3, 3, -3],
                      }
                }
                transition={
                  reducedMotion
                    ? undefined
                    : {
                        duration: 0.38,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }
                }
                className="h-12 w-12 object-contain mix-blend-multiply"
              />
            </motion.div>

            {/* Cờ đích bên phải */}
            <div className="absolute bottom-1.5 right-0 flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-500">
              <Flag className="h-3.5 w-3.5" strokeWidth={2.2} />
            </div>
          </div>

          {/* Thanh đường chạy */}
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-[#28a745] transition-all duration-200 ease-out"
              style={{ width: `${clampedProgress}%` }}
            />
          </div>

          <div className="mt-2.5 flex items-center justify-between text-xs">
            <span className="font-medium text-slate-400">Tiến độ xử lý</span>
            <span className="font-bold text-[#218838] tabular-nums">{clampedProgress}%</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {[
        {
          title: "Thói quen hút thuốc",
          options: SMOKING_OPTIONS,
          selected: smokingStatus,
          onSelect: onChangeSmokingStatus,
        },
        {
          title: "Sử dụng rượu bia",
          options: ALCOHOL_OPTIONS,
          selected: alcoholUse,
          onSelect: onChangeAlcoholUse,
        },
        {
          title: "Mức độ vận động",
          options: ACTIVITY_OPTIONS,
          selected: activityLevel,
          onSelect: onChangeActivityLevel,
        },
      ].map((group) => (
        <div key={group.title}>
          <h2 className="mb-2.5 text-sm font-bold text-slate-900">{group.title}</h2>
          <div className="flex flex-wrap gap-2">
            {group.options.map((opt) => {
              const active = group.selected === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => group.onSelect(opt.value)}
                  className={`cursor-pointer rounded-lg border px-4 py-2 text-xs font-semibold transition ${
                    active
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      ))}

      {isFemale && (
        <div className="space-y-4 border-t border-slate-100 pt-5">
          <div>
            <h2 className="mb-2.5 text-sm font-bold text-slate-900">Thông tin thai sản</h2>
            <div className="flex flex-wrap gap-2">
              {PREGNANCY_OPTIONS.map((opt) => {
                const active = pregnancyStatus === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onChangePregnancyStatus(opt.value)}
                    className={`cursor-pointer rounded-lg border px-4 py-2 text-xs font-semibold transition ${
                      active
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={isBreastfeeding}
              onChange={onToggleBreastfeeding}
              className="h-4 w-4 rounded border-slate-300 text-[var(--color-brand)] focus:ring-[var(--color-brand)]"
            />
            Hiện đang cho con bú
          </label>
        </div>
      )}
    </div>
  );
}
