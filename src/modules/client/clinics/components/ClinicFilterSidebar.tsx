"use client";

import React from "react";
import { Search, Star } from "lucide-react";

export const SPECIALTIES_LIST = ["Đa khoa", "Nhi khoa", "Tim mạch", "Sản phụ khoa", "Ung bướu"];

interface ClinicFilterSidebarProps {
  showMobileFilters: boolean;
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  selectedCity: string;
  setSelectedCity: (val: string) => void;
  selectedSpecialties: string[];
  handleSpecialtyChange: (spec: string) => void;
  minRating: number;
  setMinRating: (val: number | ((prev: number) => number)) => void;
  handleResetFilters: () => void;
}

export const ClinicFilterSidebar: React.FC<ClinicFilterSidebarProps> = ({
  showMobileFilters,
  searchQuery,
  setSearchQuery,
  selectedCity,
  setSelectedCity,
  selectedSpecialties,
  handleSpecialtyChange,
  minRating,
  setMinRating,
  handleResetFilters,
}) => {
  return (
    <aside className={`w-full lg:w-72 shrink-0 ${showMobileFilters ? "block" : "hidden lg:block"}`}>
      <div className="bg-white border border-neutral-200 rounded-2xl p-6 shadow-soft space-y-6 sticky top-24">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-charcoal-900">Bộ lọc tìm kiếm</h2>
          <button onClick={handleResetFilters} className="text-brand font-bold text-xs hover:underline cursor-pointer">
            Đặt lại
          </button>
        </div>

        {/* Keyword Search */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">Từ khóa</label>
          <div className="flex items-center bg-neutral-50 px-3 py-2.5 rounded-lg border border-neutral-200">
            <Search className="w-4 h-4 text-neutral-400 mr-2 shrink-0" />
            <input
              type="text"
              className="bg-transparent border-none p-0 focus:ring-0 text-sm text-charcoal-800 outline-none w-full"
              placeholder="Tên bệnh viện, địa chỉ..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Location Filter */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">Khu vực</label>
          <select
            className="w-full bg-neutral-50 border border-neutral-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-brand outline-none text-sm text-charcoal-800 appearance-none cursor-pointer"
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
          >
            <option value="Tất cả thành phố">Tất cả khu vực</option>
            <option value="Hà Nội">Hà Nội</option>
            <option value="TP. Hồ Chí Minh">TP. Hồ Chí Minh</option>
            <option value="Đà Nẵng">Đà Nẵng</option>
          </select>
        </div>

        {/* Specialty Filter */}
        <div className="space-y-3">
          <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">Chuyên khoa</label>
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {SPECIALTIES_LIST.map((spec) => (
              <label key={spec} className="flex items-center gap-3 cursor-pointer group">
                <input
                  className="w-5 h-5 rounded border-neutral-300 text-brand focus:ring-brand"
                  type="checkbox"
                  checked={selectedSpecialties.includes(spec)}
                  onChange={() => handleSpecialtyChange(spec)}
                />
                <span
                  className={`text-sm transition-colors ${
                    selectedSpecialties.includes(spec) ? "text-brand font-bold" : "text-neutral-600 group-hover:text-brand"
                  }`}
                >
                  {spec}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Rating Filter */}
        <div className="space-y-3">
          <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">Đánh giá khách hàng</label>
          <div className="space-y-2">
            {[4.8, 4.5, 4.0].map((rating) => (
              <button
                key={rating}
                type="button"
                onClick={() => setMinRating((prev) => (prev === rating ? 0 : rating))}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left border text-xs font-bold transition-all cursor-pointer ${
                  minRating === rating
                    ? "bg-brand/10 border-brand text-brand"
                    : "bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-50"
                }`}
              >
                <div className="flex text-amber-400">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-3.5 h-3.5 ${star <= Math.floor(rating) ? "fill-amber-400 text-amber-500" : "text-neutral-200"}`}
                    />
                  ))}
                </div>
                <span>{rating} trở lên</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
};
