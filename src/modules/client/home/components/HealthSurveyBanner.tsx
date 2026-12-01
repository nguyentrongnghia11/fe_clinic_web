"use client";

import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Check,
  CheckSquare,
  Clock,
  Heart,
  HeartPulse,
  Plus,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const SURVEY_HIGHLIGHTS = [
  { label: "Chỉ số cơ thể", icon: CheckSquare },
  { label: "Tiền sử bệnh", icon: ShieldCheck },
  { label: "Thói quen sinh hoạt", icon: HeartPulse },
];

export default function HealthSurveyBanner() {
  const { isAuthenticated } = useAuth();
  const href = isAuthenticated ? "/khao-sat-suc-khoe" : "/login?redirect=/khao-sat-suc-khoe";

  return (
    <section aria-label="Khảo sát sức khỏe" className="bg-white py-5 sm:py-7">
      <div className="container-luxury">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[var(--color-brand-dark)] via-[#23933d] to-[var(--color-brand)] px-6 py-6 shadow-md shadow-emerald-950/10 sm:px-9 sm:py-8">
          {/* Hoa văn nền chấm bi + vòng tròn ánh sáng nhẹ */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.18)_1px,transparent_1px)] [background-size:18px_18px] [mask-image:radial-gradient(ellipse_at_85%_50%,black_25%,transparent_75%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full border border-white/15 bg-white/5"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 right-24 h-64 w-64 rounded-full border border-white/10 bg-white/5"
          />
          <Plus
            aria-hidden="true"
            className="pointer-events-none absolute left-[46%] top-6 h-5 w-5 text-white/20"
            strokeWidth={2.5}
          />
          <Plus
            aria-hidden="true"
            className="pointer-events-none absolute bottom-6 left-[58%] h-4 w-4 text-white/15"
            strokeWidth={2.5}
          />

          <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            {/* Nội dung bên trái */}
            <div className="max-w-xl space-y-3.5">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white ring-1 ring-white/20">
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
                Gợi ý sức khỏe cá nhân hóa
              </span>

              <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                Bạn chưa biết nên chọn gói khám nào?
              </h2>

              <p className="text-sm leading-relaxed text-white/90">
                Khảo sát nhanh tình trạng sức khỏe để nhận gợi ý gói khám phù hợp với nhu cầu của bạn.
              </p>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-0.5 text-xs font-medium text-white/95">
                {SURVEY_HIGHLIGHTS.map(({ label, icon: Icon }) => (
                  <span key={label} className="inline-flex items-center gap-1.5">
                    <Icon className="h-3.5 w-3.5 text-white/85" strokeWidth={2} />
                    {label}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href={href}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-[var(--color-brand-dark)] shadow-xs transition hover:bg-white/95"
                >
                  Bắt đầu khảo sát
                  <ArrowRight className="h-4 w-4" strokeWidth={2} />
                </Link>
                <span className="inline-flex items-center gap-1.5 text-xs text-white/85">
                  <Clock className="h-3.5 w-3.5" strokeWidth={2} />
                  Chỉ mất khoảng 1 phút
                </span>
              </div>
            </div>

            {/* Minh họa bảng khảo sát bên phải */}
            <div aria-hidden="true" className="relative hidden shrink-0 items-center justify-center pr-4 md:flex">
              <div className="relative flex h-44 w-44 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/20">
                <div className="h-32 w-32 rounded-full bg-white/15" />

                <Plus className="absolute -right-2 top-3 h-6 w-6 text-white/85" strokeWidth={2.5} />
                <span className="absolute -left-2 bottom-10 h-2.5 w-2.5 rounded-full bg-white/55" />

                <div className="absolute flex h-36 w-28 -rotate-6 flex-col items-center rounded-2xl bg-white px-3 pt-4 pb-3 shadow-lg">
                  <div className="absolute -top-2.5 h-4 w-11 rounded-md bg-[var(--color-brand-dark)]" />

                  <div className="mt-1 flex h-9 w-full items-center justify-center rounded-lg bg-[#28a745]/10">
                    <Activity className="h-5 w-5 text-[var(--color-brand-dark)]" strokeWidth={2.2} />
                  </div>

                  <div className="mt-3 w-full space-y-2">
                    {[0, 1, 2].map((item) => (
                      <div key={item} className="flex items-center gap-1.5">
                        <span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-sm bg-[#28a745]/15 text-[var(--color-brand-dark)]">
                          <Check className="h-2.5 w-2.5" strokeWidth={3} />
                        </span>
                        <span
                          className={`h-1.5 rounded-full bg-slate-200 ${
                            item === 1 ? "w-14" : item === 2 ? "w-10" : "w-12"
                          }`}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="absolute bottom-2 right-0 flex h-12 w-12 items-center justify-center rounded-full border-2 border-white/80 bg-white shadow-md">
                  <Heart className="h-5 w-5 fill-[var(--color-brand-dark)] text-[var(--color-brand-dark)]" strokeWidth={2} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
