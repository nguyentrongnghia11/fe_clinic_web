"use client";

import React from "react";
import { Search, Building2, X } from "lucide-react";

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
    <section className="relative overflow-hidden border-b border-primary-100/70 bg-gradient-to-br from-white via-primary-50/60 to-primary-100/60 py-10 lg:py-14">
      <div className="container-luxury relative z-10">
        <div className="max-w-3xl space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-brand">
            Hệ Thống Chuyên Khoa VitaCare
          </p>
          <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
            Danh Mục Chuyên Khoa
          </h1>
          <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
            Chọn chuyên khoa phù hợp để tìm kiếm bác sĩ chuyên khoa giàu kinh nghiệm và đặt lịch khám nhanh chóng tại VitaCare Clinic.
          </p>

          {/* Thanh tìm kiếm & lọc cơ sở */}
          <div className="flex max-w-2xl flex-col gap-3 pt-4 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm kiếm chuyên khoa..."
                className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-9 text-sm text-slate-800 placeholder-slate-400 shadow-xs outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/10"
              />
              {search ? (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Xóa tìm kiếm"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>

            <div className="relative flex items-center sm:w-56">
              <Building2 className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
              <select
                value={branchId}
                onChange={(event) => setBranchId(event.target.value)}
                aria-label="Chọn cơ sở phòng khám"
                className="h-11 w-full cursor-pointer rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-800 shadow-xs outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/10"
              >
                <option value="">Tất cả cơ sở</option>
                {navigationData?.branches?.map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {branch.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
