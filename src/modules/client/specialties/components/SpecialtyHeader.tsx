"use client";

import React from "react";
import { Sparkles, Search, Building2 } from "lucide-react";

interface SpecialtyHeaderProps {
  search: string;
  setSearch: (val: string) => void;
  branchId: string;
  setBranchId: (val: string) => void;
  navigationData?: {
    branches: Array<{ id: string; name: string; [key: string]: any }>;
    [key: string]: any;
  };
}

export const SpecialtyHeader: React.FC<SpecialtyHeaderProps> = ({
  search,
  setSearch,
  branchId,
  setBranchId,
  navigationData,
}) => {
  return (
    <>
      {/* Header banner */}
      <header className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-r from-emerald-700 via-teal-800 to-cyan-900 px-6 py-8 sm:py-12 text-white shadow-xl lg:px-14">
        <div className="relative z-10 max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-200 backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5" />
            Hệ thống Chuyên khoa
          </span>
          <h1 className="mt-3 sm:mt-4 text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight">
            Danh mục Chuyên khoa
          </h1>
          <p className="mt-2.5 sm:mt-4 text-sm sm:text-base leading-relaxed text-white/80">
            Chọn chuyên khoa phù hợp để tìm kiếm bác sĩ chuyên khoa giàu kinh nghiệm và đặt lịch khám nhanh chóng.
          </p>
        </div>
        <div className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-emerald-400/20 blur-3xl" />
      </header>

      {/* Filters */}
      <div className="mt-6 sm:mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-md w-full flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm kiếm chuyên khoa..."
            className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-800 placeholder-slate-400 shadow-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Building2 className="h-4 w-4 text-slate-400 shrink-0" />
          <select
            value={branchId}
            onChange={(event) => setBranchId(event.target.value)}
            className="h-11 w-full sm:w-auto rounded-lg border border-slate-200 bg-white px-4 text-sm text-slate-700 shadow-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 cursor-pointer"
          >
            <option value="">Tất cả cơ sở phòng khám</option>
            {navigationData?.branches?.map((branch) => (
              <option key={branch.id} value={branch.id}>
                {branch.name}
              </option>
            ))}
          </select>
        </div>
      </div>
    </>
  );
};
