"use client";

import { UserCheck, Stethoscope, Building2, Star } from "lucide-react";
import type { HomepageData } from "@/modules/client/directory/models/directory.model";

interface StatsSectionProps {
  homepage: HomepageData | undefined;
}

export default function StatsSection({ homepage }: StatsSectionProps) {
  const stats = [
    {
      value: homepage?.stats.doctorCount ?? 0,
      label: "Bác sĩ chuyên khoa",
      icon: UserCheck,
    },
    {
      value: homepage?.stats.specialtyCount ?? 0,
      label: "Chuyên khoa thăm khám",
      icon: Stethoscope,
    },
    {
      value: homepage?.stats.branchCount ?? 0,
      label: "Cơ sở hoạt động",
      icon: Building2,
    },
    {
      value: homepage?.stats.averageRating ? homepage.stats.averageRating.toFixed(1) : "5.0",
      label: "Đánh giá hài lòng",
      icon: Star,
    },
  ];

  return (
    <section className="bg-amber-50/40 border-y border-amber-200/70 py-10 shadow-sm">
      <div className="container-luxury">
        <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-amber-200/80">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div
                key={idx}
                className="flex items-center justify-center gap-4 py-4 md:py-2 px-4 text-left"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white border border-amber-300 text-amber-600 shadow-xs">
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <span className="text-2xl sm:text-3xl font-extrabold text-amber-600 leading-tight block">
                    {stat.value}
                  </span>
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                    {stat.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
