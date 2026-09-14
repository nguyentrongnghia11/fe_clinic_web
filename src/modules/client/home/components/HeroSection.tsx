"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { CheckCircle2, UserCheck, MapPin, Search, Calendar, ChevronDown, Sparkles, ArrowRight, Loader2 } from "lucide-react";
import type { HomepageData } from "@/modules/client/directory/types/directory.types";
import { recommendationService, SemanticSearchResultItem } from "@/modules/client/home/services/recommendation.service";

export type HeroSectionProps = {
  homepage: HomepageData | undefined;
  loadingHomepage: boolean;
  selectedBranchId: string;
  searchQuery?: string;
  setSearchQuery?: React.Dispatch<React.SetStateAction<string>>;
  handleSearchSubmit?: React.FormEventHandler<HTMLFormElement>;
  setSelectedBranchId: (branchId: string) => void;
  badgeText?: string;
  title?: React.ReactNode;
  description?: string;
  searchLabel?: string;
  searchPlaceholder?: string;
  popularKeywords?: string[];
  hideSearchBar?: boolean;
  customActions?: React.ReactNode;
};

export default function HeroSection({
  searchQuery = "",
  setSearchQuery,
  handleSearchSubmit,
  selectedBranchId,
  setSelectedBranchId,
  homepage,
  loadingHomepage,
  badgeText = "Hệ thống y tế đạt chuẩn quốc tế",
  title,
  description = "VitaCare giúp bạn tiếp cận dễ dàng với đội ngũ bác sĩ giỏi nhất, trang thiết bị hiện đại và dịch vụ y tế chuẩn 5 sao ngay tại Việt Nam.",
  searchLabel = "Dịch vụ / Gói khám / Bác sĩ",
  searchPlaceholder = "Nhập triệu chứng (vd: tức ngực, khó tiêu...), bác sĩ, gói khám...",
  popularKeywords = ["Tức ngực, khó thở", "Khám tổng quát", "Đau dạ dày, ợ chua", "Đau mỏi vai gáy", "Nhi khoa", "Da liễu"],
  hideSearchBar = false,
  customActions,
}: HeroSectionProps) {
  const [semanticResults, setSemanticResults] = useState<SemanticSearchResultItem[]>([]);
  const [isSearchingSemantic, setIsSearchingSemantic] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Lắng nghe click ra ngoài để ẩn popover gợi ý
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Debounced semantic search khi người dùng gõ triệu chứng dài >= 3 ký tự
  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 3) {
      setSemanticResults([]);
      setShowSuggestions(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearchingSemantic(true);
      try {
        const res = await recommendationService.semanticSearch(q, selectedBranchId);
        if (res?.packages && res.packages.length > 0) {
          setSemanticResults(res.packages);
          setShowSuggestions(true);
        } else {
          setSemanticResults([]);
        }
      } catch (err) {
        // Im lặng nếu API gặp lỗi, không ảnh hưởng gõ phím
        setSemanticResults([]);
      } finally {
        setIsSearchingSemantic(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [searchQuery, selectedBranchId]);
  return (
    <section className="relative w-full min-h-[85vh] md:min-h-screen -mt-16 md:-mt-18 flex flex-col justify-center overflow-hidden bg-white">
      {/* Background Image: Không gian phòng khám kính lớn hiện đại nhìn ra cây xanh */}
      <div className="absolute inset-0 z-0">
        <img
          src="/imgs/home/hero-hospital-bg.jpg"
          alt="Không gian phòng khám hiện đại chuẩn quốc tế"
          className="w-full h-full object-cover object-right md:object-center"
        />
        {/* Dải gradient che mờ bên trái: Trắng đục phía chữ, trong suốt dần sang bên phải để lộ khung cảnh kính xanh */}
        <div className="absolute inset-0 bg-gradient-to-r from-white via-white/95 to-transparent w-full md:w-[72%] lg:w-[62%]" />
        <div className="absolute inset-0 bg-white/40 md:bg-transparent" />
      </div>

      <div className="relative z-10 w-full container-luxury flex-1 flex flex-col justify-center pt-24 sm:pt-28 pb-14 sm:pb-18 text-left">
        {/* Khối nội dung chính phía trên - Căn lề trái hoàn toàn */}
        <div className="max-w-3xl text-left">
          {/* Top Pill Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EBF7F2] text-[#0d6849] border border-emerald-200/80 text-[11px] sm:text-xs font-bold uppercase tracking-wider shadow-2xs">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#0d6849]" />
            <span>{badgeText}</span>
          </div>

          {/* Tiêu đề chính */}
          {title ? (
            title
          ) : (
            <h1 className="mt-4 sm:mt-5 text-3xl sm:text-4xl md:text-5xl lg:text-[3.15rem] font-bold text-slate-900 leading-[1.18] tracking-tight">
              Chăm sóc sức khỏe tận<br />
              tâm, kết nối chuyên gia<br />
              đầu ngành.
            </h1>
          )}

          {/* Đoạn mô tả y tế */}
          <p className="mt-3 sm:mt-4 text-sm sm:text-base text-slate-600 max-w-xl leading-relaxed font-normal">
            {description}
          </p>

          {!hideSearchBar ? (
            <>
              {/* Cụm thanh tìm kiếm cao cấp */}
              <div
                ref={searchContainerRef}
                className="relative mt-7 sm:mt-8 w-full max-w-2xl sm:max-w-3xl bg-white/95 backdrop-blur-md rounded-xl sm:rounded-2xl p-2 sm:p-2.5 shadow-[0_16px_40px_-6px_rgba(0,0,0,0.12),0_4px_16px_rgba(0,0,0,0.06)] border border-slate-200/90 hover:border-emerald-500/40 focus-within:border-emerald-600 focus-within:shadow-[0_20px_45px_-8px_rgba(16,185,129,0.18)] transition-all"
              >
                <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-1.5">
                  {/* Cột 1: Ô tìm kiếm Dịch vụ / Gói khám / Bác sĩ */}
                  <div className="flex-1 flex items-center gap-3 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-lg hover:bg-slate-50/80 transition-colors group">
                    <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100/80 group-hover:scale-105 transition-transform">
                      <UserCheck className="w-4 h-4 text-emerald-600" />
                    </div>
                    <div className="flex-1 min-w-0 text-left">
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 leading-none">
                        {searchLabel}
                      </label>
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery?.(e.target.value)}
                        onFocus={() => {
                          if (semanticResults.length > 0) setShowSuggestions(true);
                        }}
                        placeholder={searchPlaceholder}
                        className="w-full bg-transparent border-none p-0 text-xs sm:text-sm font-semibold text-slate-900 placeholder:text-slate-400 placeholder:font-normal outline-none mt-0.5 focus:ring-0"
                      />
                    </div>
                  </div>

                  {/* Vách ngăn dọc mỏng giữa 2 ô (chỉ hiển thị trên desktop) */}
                  <div className="hidden sm:block w-px h-9 bg-slate-200 shrink-0 mx-0.5" />

                  {/* Cột 2: Chọn Cơ sở / Chi nhánh */}
                  <div className="sm:w-56 md:w-64 flex items-center gap-3 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-lg hover:bg-slate-50/80 transition-colors group">
                    <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100/80 group-hover:scale-105 transition-transform">
                      <MapPin className="w-4 h-4 text-emerald-600" />
                    </div>
                    <div className="flex-1 min-w-0 text-left">
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 leading-none">
                        Khu vực / Chi nhánh
                      </label>
                      <select
                        value={selectedBranchId || ""}
                        onChange={(e) => setSelectedBranchId(e.target.value)}
                        className="w-full bg-transparent border-none p-0 text-xs sm:text-sm font-semibold text-slate-900 outline-none mt-0.5 cursor-pointer focus:ring-0 truncate"
                      >
                        <option value="">Tất cả chi nhánh</option>
                        {(homepage?.branches ?? []).map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Nút Tìm Kiếm nổi bật */}
                  <button
                    type="submit"
                    className="bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white px-6 sm:px-7 py-3 sm:py-3.5 rounded-lg sm:rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shrink-0 cursor-pointer shadow-md hover:shadow-lg shadow-emerald-700/20 active:scale-[0.98] transition-all"
                  >
                    <Search className="w-4 h-4" />
                    <span>Tìm Kiếm</span>
                  </button>
                </form>

                {/* Dropdown Gợi ý Gói khám Ngữ nghĩa Theo Triệu chứng (Semantic Natural Language Search) */}
                {showSuggestions && semanticResults.length > 0 && (
                  <div className="absolute top-[calc(100%+8px)] left-0 right-0 bg-white/98 backdrop-blur-md rounded-2xl shadow-2xl border border-emerald-100/90 p-3 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="flex items-center justify-between px-2 pb-2 mb-2 border-b border-slate-100">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                        <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Gói khám phù hợp theo triệu chứng (Semantic Search)</span>
                      </div>
                      {isSearchingSemantic && (
                        <div className="flex items-center gap-1 text-[11px] text-slate-400">
                          <Loader2 className="w-3 h-3 animate-spin text-emerald-600" />
                          <span>Đang phân tích...</span>
                        </div>
                      )}
                    </div>
                    <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
                      {semanticResults.map((pkg) => {
                        const scorePercent = Math.min(99, Math.max(50, Math.round(pkg.similarityScore * 100)));
                        return (
                          <Link
                            key={pkg.id}
                            href={`/dat-lich?package=${pkg.id}${selectedBranchId ? `&branch=${selectedBranchId}` : ''}`}
                            onClick={() => setShowSuggestions(false)}
                            className="flex items-center justify-between p-2.5 rounded-xl hover:bg-emerald-50/70 border border-transparent hover:border-emerald-200/70 transition group"
                          >
                            <div className="flex-1 min-w-0 pr-3 text-left">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-xs sm:text-sm text-slate-900 group-hover:text-emerald-700 truncate">
                                  {pkg.name}
                                </span>
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100/80 text-emerald-800 shrink-0">
                                  {scorePercent}% phù hợp
                                </span>
                              </div>
                              <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-500 truncate">
                                <span className="text-emerald-600 font-semibold">{pkg.specialtyName}</span>
                                {pkg.description && (
                                  <>
                                    <span>·</span>
                                    <span className="truncate max-w-[280px]">{pkg.description}</span>
                                  </>
                                )}
                              </div>
                            </div>
                            <div className="text-right shrink-0 flex items-center gap-2">
                              <div>
                                <span className="block text-xs sm:text-sm font-extrabold text-emerald-700">
                                  {Number(pkg.price).toLocaleString('vi-VN')} đ
                                </span>
                              </div>
                              <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-500 group-hover:bg-emerald-600 group-hover:text-white flex items-center justify-center transition">
                                <ArrowRight className="w-3.5 h-3.5" />
                              </div>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Từ khóa tìm kiếm phổ biến */}
              <div className="flex items-center gap-1.5 sm:gap-2 mt-3.5 text-xs text-slate-500 flex-wrap justify-start">
                <span className="text-slate-400 text-[11px] sm:text-xs">Tìm kiếm phổ biến:</span>
                {popularKeywords.map((kw) => (
                  <button
                    key={kw}
                    type="button"
                    onClick={() => setSearchQuery?.(kw)}
                    className="px-2.5 py-1 rounded-full bg-white/90 hover:bg-white border border-slate-200/80 hover:border-emerald-500 text-slate-600 hover:text-[#0d6849] text-[11px] font-medium transition-colors cursor-pointer shadow-2xs"
                  >
                    {kw}
                  </button>
                ))}
              </div>
            </>
          ) : (
            customActions || (
              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/dat-lich"
                  className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white px-6 py-3 rounded-xl font-bold text-sm shadow-md hover:shadow-lg shadow-emerald-700/20 transition-all cursor-pointer"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Đặt lịch khám ngay</span>
                </Link>
                {(homepage?.branches ?? []).length > 0 && (
                  <div className="relative inline-flex items-center bg-white/95 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 shadow-2xs hover:border-emerald-500/40 transition">
                    <MapPin className="w-4 h-4 text-emerald-600 mr-2 shrink-0" />
                    <span className="text-xs text-slate-400 mr-1.5 hidden sm:inline">Cơ sở:</span>
                    <select
                      value={selectedBranchId || ""}
                      onChange={(e) => setSelectedBranchId(e.target.value)}
                      className="bg-transparent text-slate-900 text-xs sm:text-sm font-semibold outline-none cursor-pointer pr-4 appearance-none"
                    >
                      <option value="">Tất cả chi nhánh</option>
                      {homepage?.branches?.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400 pointer-events-none absolute right-2.5" />
                  </div>
                )}
              </div>
            )
          )}
        </div>
      </div>
    </section>
  );
}
