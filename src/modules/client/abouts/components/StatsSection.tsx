"use client";

import { Building2, Award, Users, Stethoscope } from "lucide-react";

const STATS = [
  { value: "100.000+", label: "Lượt bệnh nhân tin chọn", icon: Users },
  { value: "50+", label: "Bác sĩ & Chuyên gia", icon: Stethoscope },
  { value: "4", label: "Cơ sở phòng khám hiện đại", icon: Building2 },
  { value: "99%", label: "Tỷ lệ hài lòng dịch vụ", icon: Award },
];

export const StatsSection = () => (
  <section className="relative z-20 -mt-8 sm:-mt-12 pb-10">
    <div className="container-luxury">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm">
        {STATS.map(({ value, label, icon: Icon }, index) => (
          <div
            key={label}
            className={`flex items-center gap-3 p-2 sm:p-3 ${
              index < 2 ? "border-b lg:border-b-0 pb-3" : ""
            } ${index % 2 === 0 ? "border-r sm:border-r-0 lg:border-r" : ""}`}
          >
            <span className="flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100">
              <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
            </span>
            <div className="min-w-0">
              <p className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-tight">{value}</p>
              <p className="mt-0.5 text-[11px] sm:text-xs text-slate-500 leading-snug">{label}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);
