"use client";

import React from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";

interface DoctorFilterSidebarProps {
  showMobileFilters: boolean;
  clearFilters: () => void;
  search: string;
  onSearchChange: (val: string) => void;
  branchId: string;
  handleBranchChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  navigation?: {
    branches: Array<{ id: string; name: string; [key: string]: any }>;
    specialties?: Array<{ id: number; name: string; [key: string]: any }>;
    departments?: Array<{ id: number; name: string; [key: string]: any }>;
  };
  experience: string;
  setExperience: (val: string) => void;
  priceRange: string;
  setPriceRange: (val: string) => void;
  isOnlineConsultation: boolean;
  querySpecialtyId: number | null;
  activeBranchSlug: string;
}

export const DoctorFilterSidebar: React.FC<DoctorFilterSidebarProps> = ({
  showMobileFilters,
  clearFilters,
  search,
  onSearchChange,
  branchId,
  handleBranchChange,
  navigation,
  experience,
  setExperience,
  priceRange,
  setPriceRange,
  isOnlineConsultation,
  querySpecialtyId,
  activeBranchSlug,
}) => {
  return (
    <aside
      className={`h-fit border border-slate-300 bg-white p-5 rounded-lg lg:sticky lg:top-24 shadow-sm ${
        showMobileFilters ? "block" : "hidden lg:block"
      }`}
    >
      <div className="flex items-center justify-between">
        <h2 className="font-bold text-slate-900 text-sm">Bộ lọc</h2>
        <button onClick={clearFilters} className="text-xs font-bold text-brand hover:underline cursor-pointer">
          Xóa tất cả
        </button>
      </div>
      <div className="mt-4 space-y-1.5">
        <label className="text-xs font-bold uppercase text-slate-500">Tên bác sĩ</label>
        <div className="relative">
          <input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Nhập tên bác sĩ..."
            className="w-full border border-slate-300 pl-9 pr-8 py-2 text-sm outline-none rounded focus:border-emerald-700 bg-white"
          />
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          {search ? (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              title="Xóa tìm kiếm"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : null}
        </div>
      </div>
      <label className="mt-4 block text-xs font-bold uppercase text-slate-500">
        Cơ sở
        <select
          value={branchId || ""}
          onChange={handleBranchChange}
          className="mt-1.5 h-10 w-full border border-slate-300 bg-white px-3 text-sm font-normal rounded outline-none text-slate-800 cursor-pointer"
        >
          <option value="">Tất cả cơ sở</option>
          {navigation?.branches?.map((branch) => (
            <option key={branch.id} value={branch.id}>
              {branch.name}
            </option>
          ))}
        </select>
      </label>
      <label className="mt-4 block text-xs font-bold uppercase text-slate-500">
        Kinh nghiệm
        <select
          value={experience}
          onChange={(event) => setExperience(event.target.value)}
          className="mt-1.5 h-10 w-full border border-slate-300 bg-white px-3 text-sm font-normal rounded outline-none text-slate-800 cursor-pointer"
        >
          <option value="all">Tất cả kinh nghiệm</option>
          <option value="under5">Dưới 5 năm</option>
          <option value="5to10">5–10 năm</option>
          <option value="over10">Trên 10 năm</option>
        </select>
      </label>
      <label className="mt-4 block text-xs font-bold uppercase text-slate-500">
        {isOnlineConsultation ? "Phí tư vấn (VNĐ)" : "Phí khám (VNĐ)"}
        <select
          value={priceRange}
          onChange={(event) => setPriceRange(event.target.value)}
          className="mt-1.5 h-10 w-full rounded border border-slate-300 bg-white px-3 text-sm font-normal text-slate-800 outline-none cursor-pointer"
        >
          <option value="all">Tất cả mức giá</option>
          <option value="0-200000">Dưới 200.000đ</option>
          <option value="200000-300000">200.000đ đến dưới 300.000đ</option>
          <option value="300000-500000">300.000đ đến dưới 500.000đ</option>
          <option value="500000-">Từ 500.000đ</option>
        </select>
      </label>
      <div className="mt-5 border-t border-slate-200 pt-4">
        <p className="mb-2 text-xs font-bold uppercase text-slate-500">Chuyên khoa</p>
        <div className="max-h-72 space-y-1 overflow-y-auto">
          {(navigation?.specialties ?? navigation?.departments ?? []).map((specialty) => (
            <Link
              key={specialty.id}
              href={`/bac-si?${activeBranchSlug ? `branch=${activeBranchSlug}&` : ""}specialtyId=${specialty.id}`}
              className={`block rounded px-2.5 py-1.5 text-sm ${
                querySpecialtyId === specialty.id
                  ? "bg-emerald-50 font-bold text-brand"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              {specialty.name}
            </Link>
          ))}
        </div>
      </div>
    </aside>
  );
};
