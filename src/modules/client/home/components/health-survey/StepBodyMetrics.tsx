"use client";

import Link from "next/link";
import { CheckCircle2, Loader2, UserPlus } from "lucide-react";
import type { PatientProfile } from "@/modules/client/booking/models/booking.model";

const BLOOD_GROUPS = ["A", "B", "AB", "O", "Chưa rõ"];

export interface StepBodyMetricsProps {
  profiles: PatientProfile[];
  loadingProfiles: boolean;
  selectedProfileId: string;
  onSelectProfile: (id: string) => void;
  height: string;
  onChangeHeight: (val: string) => void;
  weight: string;
  onChangeWeight: (val: string) => void;
  bmiValue: string | null;
  bloodGroup: string;
  onSelectBloodGroup: (bg: string) => void;
}

export default function StepBodyMetrics({
  profiles,
  loadingProfiles,
  selectedProfileId,
  onSelectProfile,
  height,
  onChangeHeight,
  weight,
  onChangeWeight,
  bmiValue,
  bloodGroup,
  onSelectBloodGroup,
}: StepBodyMetricsProps) {
  return (
    <div className="space-y-4">
      <div>
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Chọn hồ sơ khám bệnh</h2>
          <Link
            href="/profile/records"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-brand-dark)] hover:underline"
          >
            <UserPlus className="h-3.5 w-3.5" />
            Quản lý hồ sơ
          </Link>
        </div>

        {loadingProfiles ? (
          <div className="flex items-center gap-2 py-4 text-xs text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin text-[var(--color-brand)]" />
            Đang tải danh sách hồ sơ...
          </div>
        ) : profiles.length === 0 ? (
          <Link
            href="/profile/records"
            className="flex flex-col items-center justify-center rounded-xl border border-dashed border-emerald-300 bg-emerald-50/60 px-4 py-6 text-center transition hover:bg-emerald-50"
          >
            <UserPlus className="mb-2 h-5 w-5 text-[var(--color-brand-dark)]" />
            <span className="text-sm font-semibold text-[var(--color-brand-dark)]">
              Chưa có hồ sơ nào. Nhấn để tạo hồ sơ đầu tiên
            </span>
          </Link>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {profiles.map((p) => {
              const active = p.id === selectedProfileId;
              return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onSelectProfile(p.id)}
                    className={`flex cursor-pointer items-center justify-between rounded-lg border p-3.5 text-left transition ${
                      active
                        ? "border-slate-400 bg-slate-50"
                        : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50"
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {p.fullName}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {p.gender === "FEMALE" ? "Nữ" : p.gender === "MALE" ? "Nam" : "Khác"}
                        {p.dateOfBirth ? ` • ${p.dateOfBirth.slice(0, 10)}` : ""}
                      </p>
                    </div>
                    <CheckCircle2
                      className={`h-5 w-5 shrink-0 ${
                        active ? "text-[var(--color-brand-dark)]" : "text-slate-300"
                      }`}
                    />
                  </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="space-y-3 border-t border-slate-100 pt-4">
        <h2 className="text-sm font-bold text-slate-900">Chỉ số cơ thể</h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">
              Chiều cao (cm)
            </label>
            <input
              type="number"
              min={30}
              max={250}
              value={height}
              onChange={(e) => onChangeHeight(e.target.value)}
              placeholder="VD: 168"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none transition focus:border-slate-400"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">
              Cân nặng (kg)
            </label>
            <input
              type="number"
              min={2}
              max={300}
              value={weight}
              onChange={(e) => onChangeWeight(e.target.value)}
              placeholder="VD: 60"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none transition focus:border-slate-400"
            />
          </div>
        </div>

        {bmiValue && (
          <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50/70 px-4 py-2.5">
            <span className="text-xs font-medium text-slate-600">Chỉ số BMI ước tính</span>
            <span className="text-sm font-bold text-slate-900 tabular-nums">{bmiValue}</span>
          </div>
        )}

        <div>
          <label className="mb-2 block text-xs font-semibold text-slate-600">Nhóm máu</label>
          <div className="flex flex-wrap gap-2">
            {BLOOD_GROUPS.map((bg) => {
              const active = bloodGroup === bg;
              return (
                <button
                  key={bg}
                  type="button"
                  onClick={() => onSelectBloodGroup(active ? "" : bg)}
                  className={`cursor-pointer rounded-lg border px-4 py-2 text-xs font-semibold transition ${
                    active
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  {bg}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
