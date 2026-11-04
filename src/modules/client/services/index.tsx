"use client";

import { packageBookingHref } from "../booking/utils/bookingHelpers";

import { useEffect, useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  X,
  SlidersHorizontal,
  ChevronDown,
  Filter,
} from "lucide-react";
import { useHomepageQuery } from "@/modules/client/directory/hooks/useDirectory";
import { usePackagesPaginated } from "./hooks/useServicePackages";
import { useDirectoryStore } from "@/modules/client/directory/stores/directory.store";
import { getBranchSlug, getSpecialtySlug, getServicePackageSlug } from "@/common/utils/slug";
import ClinicalRecommendationsSection from "@/modules/client/home/components/ClinicalRecommendationsSection";
import RecentlyViewedSection from "./components/RecentlyViewedSection";
import { useBehaviorTracker } from "@/common/hooks/useBehaviorTracker";
import SearchBar from "./components/SearchBar";
import ServicePackageCard from "@/modules/client/home/components/ServicePackageCard";

type PriceRangeFilter = "all" | "under-1m" | "1m-3m" | "above-3m";
type SortOption = "default" | "price-asc" | "price-desc";

const PRICE_OPTIONS: Array<{ id: PriceRangeFilter; label: string }> = [
  { id: "all", label: "Tất cả mức giá" },
  { id: "under-1m", label: "Dưới 1.000.000đ" },
  { id: "1m-3m", label: "1.000.000đ - 3.000.000đ" },
  { id: "above-3m", label: "Trên 3.000.000đ" },
];

const SORT_OPTIONS: Array<{ id: SortOption; label: string }> = [
  { id: "default", label: "Phổ biến nhất" },
  { id: "price-asc", label: "Giá: Thấp đến cao" },
  { id: "price-desc", label: "Giá: Cao đến thấp" },
];

const ServicesClient = () => {
  const selectedBranchId = useDirectoryStore((state) => state.selectedBranchId);
  const setSelectedBranchId = useDirectoryStore((state) => state.setSelectedBranchId);
  const { data: homepage, isLoading: loadingHomepage, isError } = useHomepageQuery(selectedBranchId);

  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || searchParams.get("search") || searchParams.get("ai_q") || "";
  const specialtyParam = Number(searchParams.get("specialtyId"));
  const querySpecialtyId = Number.isSafeInteger(specialtyParam) && specialtyParam > 0 ? specialtyParam : null;

  const [selectedSpecialtyId, setSelectedSpecialtyId] = useState<number | null>(querySpecialtyId);
  const [searchQuery, setSearchQuery] = useState<string>(initialQuery);
  const [priceRange, setPriceRange] = useState<PriceRangeFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("default");
  const [showMobileFilter, setShowMobileFilter] = useState(false);
  const [currentPage, setCurrentPage] = useState<number>(1);

  useEffect(() => {
    setSelectedSpecialtyId(querySpecialtyId);
    setCurrentPage(1);
  }, [querySpecialtyId]);

  // Sync url search query on load
  useEffect(() => {
    if (initialQuery && initialQuery !== searchQuery) {
      setSearchQuery(initialQuery);
    }
  }, [initialQuery]);

  // Tự động chuyển về trang 1 mỗi khi đổi bộ lọc
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedSpecialtyId, searchQuery, priceRange, sortBy, selectedBranchId]);

  const minPrice = priceRange === "1m-3m" ? 1000000 : priceRange === "above-3m" ? 3000000 : undefined;
  const maxPrice = priceRange === "under-1m" ? 1000000 : priceRange === "1m-3m" ? 3000000 : undefined;

  // Lấy danh sách gói khám phân trang từ API có cache Page 1
  const { data: paginatedData, isLoading: loadingPackages } = usePackagesPaginated({
    page: currentPage,
    limit: 6,
    branchId: selectedBranchId || undefined,
    specialtyId: selectedSpecialtyId || undefined,
    search: searchQuery.trim() || undefined,
    minPrice,
    maxPrice,
    sortBy: sortBy !== "default" ? sortBy : undefined,
  });

  const displayedPackages = paginatedData?.data ?? [];
  const pagination = paginatedData?.pagination;
  const totalPages = pagination?.totalPages ?? 1;
  const totalCount = pagination?.total ?? 0;

  useEffect(() => {
    if (!selectedBranchId && homepage?.selectedBranch?.id) {
      setSelectedBranchId(homepage.selectedBranch.id);
    }
  }, [homepage?.selectedBranch?.id, selectedBranchId, setSelectedBranchId]);

  const { trackViewPackage } = useBehaviorTracker();

  const specialties = homepage?.specialties ?? [];
  const branches = homepage?.branches ?? [];
  const totalAllPackages = specialties.reduce((acc, s) => acc + (s.serviceCount || 0), 0) || totalCount;

  const hasActiveFilters = Boolean(
    searchQuery.trim() ||
      priceRange !== "all" ||
      sortBy !== "default" ||
      selectedBranchId ||
      selectedSpecialtyId !== null
  );

  const handleResetFilters = () => {
    setSearchQuery("");
    setPriceRange("all");
    setSortBy("default");
    setSelectedBranchId("");
    setSelectedSpecialtyId(null);
    setCurrentPage(1);
  };

  const selectedSpecialtyName = useMemo(() => {
    if (selectedSpecialtyId === null) return null;
    return specialties.find((s) => s.id === selectedSpecialtyId)?.name || null;
  }, [specialties, selectedSpecialtyId]);

  return (
    <div className="w-full bg-[#f5f8f5] min-h-screen">
      {/* 1. HERO BANNER CÓ THANH TÌM KIẾM DÙNG CHUNG NHƯ HOMEPAGE */}
      <section className="relative overflow-hidden bg-gradient-to-br from-white via-primary-50/60 to-primary-100/60 border-b border-primary-100/70 py-10 lg:py-14">
        <div className="container-luxury relative z-10">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-brand">
              Hệ Thống Dịch Vụ Y Tế VitaCare
            </p>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight">
              Danh Mục Dịch Vụ & Gói Khám Sức Khỏe
            </h1>
            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
              Khám phá toàn diện các gói khám sức khỏe tổng quát và chuyên khoa chuyên sâu được tối ưu bởi hội đồng chuyên gia y khoa tại VitaCare Clinic.
            </p>

            {/* Thanh tìm kiếm dùng chung hàm với Homepage */}
            <div className="pt-4 max-w-2xl">
              <SearchBar
                showDropdown={true}
                selectedBranchId={selectedBranchId}
                initialQuery={initialQuery}
                initialSearchRequestId={searchParams.get('searchRequestId') || undefined}
                placeholder="Mô tả triệu chứng, tìm gói khám, bác sĩ hoặc cơ sở..."
                onSearch={(q) => setSearchQuery(q)}
                onClear={() => setSearchQuery("")}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. MAIN CATALOG WITH STICKY SIDEBAR */}
      <div className="container-luxury py-8 lg:py-12">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* SIDEBAR BỘ LỌC */}
          <aside className="w-full lg:w-72 lg:shrink-0 lg:sticky lg:top-24 z-10">
            {/* Mobile Filter Toggle */}
            <div className="lg:hidden mb-4">
              <button
                type="button"
                onClick={() => setShowMobileFilter(!showMobileFilter)}
                className="w-full flex items-center justify-between p-3.5 rounded-lg bg-white border border-slate-200 text-slate-800 font-semibold shadow-2xs cursor-pointer"
              >
                <div className="flex items-center gap-2 text-sm">
                  <Filter className="w-4 h-4 text-brand" />
                  <span>Bộ lọc tìm kiếm</span>
                  {hasActiveFilters && (
                    <span className="w-2 h-2 rounded-full bg-brand animate-pulse" />
                  )}
                </div>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    showMobileFilter ? "rotate-180" : ""
                  }`}
                />
              </button>
            </div>

            {/* Sidebar Content */}
            <div
              className={`${
                showMobileFilter ? "block" : "hidden lg:block"
              } bg-white rounded-xl border border-slate-200/90 p-5 sm:p-6 space-y-6 shadow-xs`}
            >
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-brand" />
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base">Bộ lọc dịch vụ</h3>
                </div>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="text-xs text-brand hover:text-primary-800 font-semibold hover:underline cursor-pointer transition"
                  >
                    Thiết lập lại
                  </button>
                )}
              </div>

              {/* Ô tìm kiếm từ khóa trực tiếp */}
              <div className="space-y-1.5">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Lọc nhanh tên gói..."
                    className="w-full h-10 pl-10 pr-8 rounded-lg bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 focus:border-brand focus:ring-1 focus:ring-brand text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 outline-none transition shadow-2xs"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Xóa từ khóa lọc gói khám"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Bộ lọc Chuyên khoa */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Chuyên khoa
                </h4>
                <div className="space-y-1 max-h-72 overflow-y-auto pr-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSpecialtyId(null);
                      setShowMobileFilter(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs sm:text-sm transition text-left cursor-pointer ${
                      selectedSpecialtyId === null
                        ? "bg-primary-50 text-primary-800 font-bold border border-primary-200/90 shadow-2xs"
                        : "text-slate-700 hover:bg-primary-50/60 hover:text-primary-800 border border-transparent"
                    }`}
                  >
                    <span className="truncate">Tất cả gói khám</span>
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded-full ${
                        selectedSpecialtyId === null
                          ? "bg-primary-100/90 text-primary-800 font-bold"
                          : "text-slate-400 bg-slate-100 font-medium"
                      }`}
                    >
                      {totalAllPackages}
                    </span>
                  </button>

                  {specialties.map((spec) => {
                    const isSelected = selectedSpecialtyId === spec.id;
                    const specPkgCount = spec.serviceCount ?? 0;

                    return (
                      <button
                        key={spec.id}
                        type="button"
                        onClick={() => {
                          setSelectedSpecialtyId(isSelected ? null : spec.id);
                          setShowMobileFilter(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs sm:text-sm transition text-left cursor-pointer ${
                          isSelected
                            ? "bg-primary-50 text-primary-800 font-bold border border-primary-200/90 shadow-2xs"
                            : "text-slate-700 hover:bg-primary-50/60 hover:text-primary-800 border border-transparent"
                        }`}
                      >
                        <span className="truncate">{spec.name}</span>
                        {specPkgCount > 0 && (
                          <span
                            className={`text-[11px] px-2 py-0.5 rounded-full ${
                              isSelected
                                ? "bg-primary-100/90 text-primary-800 font-bold"
                                : "text-slate-400 bg-slate-100 font-medium"
                            }`}
                          >
                            {specPkgCount}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Cơ sở áp dụng */}
              {branches.length > 0 && (
                <div className="space-y-2 pt-4 border-t border-slate-100">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Cơ sở
                  </h4>
                  <div className="space-y-1">
                    <button
                      type="button"
                      onClick={() => setSelectedBranchId("")}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs sm:text-sm transition cursor-pointer text-left ${
                        !selectedBranchId
                          ? "bg-primary-50/80 text-primary-800 font-bold"
                          : "text-slate-600 hover:text-primary-800 hover:bg-slate-50"
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 transition ${
                          !selectedBranchId
                            ? "border-2 border-brand bg-white ring-2 ring-primary-100"
                            : "border border-slate-300 bg-white"
                        }`}
                      >
                        {!selectedBranchId && <span className="w-2 h-2 rounded-full bg-brand" />}
                      </span>
                      <span className="truncate">
                        Tất cả cơ sở
                      </span>
                    </button>
                    {branches.map((branch) => {
                      const isSelected = selectedBranchId === branch.id;
                      return (
                        <button
                          key={branch.id}
                          type="button"
                          onClick={() => setSelectedBranchId(branch.id)}
                          className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs sm:text-sm transition cursor-pointer text-left ${
                            isSelected
                              ? "bg-primary-50/80 text-primary-800 font-bold"
                              : "text-slate-600 hover:text-primary-800 hover:bg-slate-50"
                          }`}
                        >
                          <span
                            className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 transition ${
                              isSelected
                                ? "border-2 border-brand bg-white ring-2 ring-primary-100"
                                : "border border-slate-300 bg-white"
                            }`}
                          >
                            {isSelected && <span className="w-2 h-2 rounded-full bg-brand" />}
                          </span>
                          <span className="truncate">
                            {branch.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Bộ lọc Mức giá */}
              <div className="space-y-2 pt-4 border-t border-slate-100">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Khoảng giá
                </h4>
                <div className="space-y-1">
                  {PRICE_OPTIONS.map((opt) => {
                    const isSelected = priceRange === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPriceRange(opt.id)}
                        className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs sm:text-sm transition cursor-pointer text-left ${
                          isSelected
                            ? "bg-primary-50/80 text-primary-800 font-bold"
                            : "text-slate-600 hover:text-primary-800 hover:bg-slate-50"
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 transition ${
                            isSelected
                              ? "border-2 border-brand bg-white ring-2 ring-primary-100"
                              : "border border-slate-300 bg-white"
                          }`}
                        >
                          {isSelected && <span className="w-2 h-2 rounded-full bg-brand" />}
                        </span>
                        <span className="truncate">
                          {opt.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </aside>

          {/* CỘT PHẢI: NỘI DUNG DANH MỤC GÓI KHÁM */}
          <main className="flex-1 min-w-0 space-y-6">
            {/* Header thanh kết quả */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/80">
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                    {selectedSpecialtyName
                      ? `Chuyên khoa: ${selectedSpecialtyName}`
                      : "Tất cả gói khám y tế"}
                  </h2>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-primary-50 text-primary-800 border border-primary-200/80">
                    {totalCount} gói khám
                  </span>
                </div>

                {/* Thẻ lọc đang áp dụng */}
                {hasActiveFilters && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-xs">
                    {selectedSpecialtyId !== null && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-primary-50 text-primary-900 border border-primary-200 text-xs font-medium shadow-2xs">
                        Chuyên khoa: {selectedSpecialtyName}
                        <button
                          onClick={() => setSelectedSpecialtyId(null)}
                          aria-label="Bỏ lọc chuyên khoa"
                          className="hover:text-primary-950 p-0.5 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    )}
                    {searchQuery && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700 text-xs shadow-2xs">
                        &quot;{searchQuery}&quot;
                        <button
                          onClick={() => setSearchQuery("")}
                          aria-label="Bỏ lọc từ khóa"
                          className="hover:text-slate-900 p-0.5 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    )}
                    {selectedBranchId && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700 text-xs shadow-2xs">
                        {branches.find((b) => b.id === selectedBranchId)?.name || "Chi nhánh"}
                        <button
                          onClick={() => setSelectedBranchId("")}
                          aria-label="Bỏ lọc cơ sở"
                          className="hover:text-slate-900 p-0.5 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    )}
                    {priceRange !== "all" && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700 text-xs shadow-2xs">
                        {PRICE_OPTIONS.find((o) => o.id === priceRange)?.label}
                        <button
                          onClick={() => setPriceRange("all")}
                          aria-label="Bỏ lọc khoảng giá"
                          className="hover:text-slate-900 p-0.5 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    )}
                    {sortBy !== "default" && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700 text-xs shadow-2xs">
                        {SORT_OPTIONS.find((o) => o.id === sortBy)?.label}
                        <button
                          onClick={() => setSortBy("default")}
                          aria-label="Bỏ sắp xếp đã chọn"
                          className="hover:text-slate-900 p-0.5 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="text-xs text-slate-400 hover:text-slate-700 px-1 py-0.5 underline transition cursor-pointer"
                    >
                      Xóa lọc
                    </button>
                  </div>
                )}
              </div>

              {/* Sắp xếp dropdown */}
              <div className="flex w-full items-center gap-2 self-start sm:w-auto sm:self-center shrink-0">
                <label htmlFor="service-sort" className="shrink-0 whitespace-nowrap text-xs text-slate-400">Sắp xếp:</label>
                <div className="relative min-w-0 flex-1 sm:w-48 sm:flex-none">
                  <select
                    id="service-sort"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="block h-10 w-full appearance-none rounded-lg border border-slate-200 bg-white py-2 pl-3 pr-9 text-sm font-normal leading-5 text-slate-700 shadow-2xs transition hover:border-primary-300 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/10 cursor-pointer"
                  >
                    {SORT_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* DANH SÁCH TẤT CẢ GÓI KHÁM DUY NHẤT (GRID) */}
            <section id="catalog-main-list" className="scroll-mt-28 space-y-8">
              {loadingPackages || loadingHomepage ? (
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {[1, 2, 3, 4, 5, 6].map((item) => (
                    <div
                      key={item}
                      className="h-80 animate-pulse rounded-lg bg-slate-100 border border-slate-200"
                    />
                  ))}
                </div>
              ) : displayedPackages.length > 0 ? (
                <>
                  <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {displayedPackages.map((pkg) => {
                      const branch = branches.find((b) => b.id === pkg.branchId);
                      const branchSlug =
                        pkg.branchSlug || (branch ? getBranchSlug(branch) : pkg.branchId);
                      const packageSlug = getServicePackageSlug(pkg);
                      const specialtySlug = getSpecialtySlug(pkg.specialty || { id: pkg.specialtyId });
                      const bookingHref = packageBookingHref(pkg.bookingMethod?.code, packageSlug, branchSlug, specialtySlug);

                      return (
                        <ServicePackageCard
                          key={pkg.id}
                          category={pkg.specialty?.name || "Khám tổng quát"}
                          title={pkg.name}
                          description={
                            pkg.description ||
                            (Array.isArray(pkg.items) && pkg.items.length > 0
                              ? pkg.items
                                  .slice(0, 3)
                                  .map((item: any) => item.medicalService.name)
                                  .join(" · ")
                              : "Gói khám sức khỏe toàn diện")
                          }
                          price={pkg.price}
                          href={bookingHref}
                          detailHref={`/dich-vu/${packageSlug}`}
                          actionLabel="Đặt khám ngay"
                          onClick={() => {
                            trackViewPackage(pkg.id, pkg.specialtyId, {
                              name: pkg.name,
                              code: pkg.code,
                              price: Number(pkg.price),
                              durationMin: pkg.durationMin,
                              specialtyName: pkg.specialty?.name || "Khám tổng quát",
                              description: pkg.description || undefined,
                            });
                          }}
                        />
                      );
                    })}
                  </div>

                  {/* THANH ĐIỀU KHIỂN PHÂN TRANG (PAGINATION BAR) */}
                  {totalPages > 1 && (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-slate-200/80">
                      <p className="text-xs text-slate-500 order-2 sm:order-1">
                        Hiển thị{" "}
                        <span className="font-bold text-slate-900">
                          {(currentPage - 1) * 6 + 1} -{" "}
                          {Math.min(currentPage * 6, totalCount)}
                        </span>{" "}
                        trong tổng số{" "}
                        <span className="font-bold text-slate-900">{totalCount}</span>{" "}
                        gói khám
                      </p>

                      <div className="flex items-center gap-1.5 order-1 sm:order-2">
                        <button
                          type="button"
                          onClick={() => {
                            setCurrentPage((p) => Math.max(1, p - 1));
                            const el = document.getElementById("catalog-main-list");
                            if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
                          }}
                          disabled={currentPage === 1}
                          className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-600 flex items-center justify-center hover:border-primary-700 hover:text-brand disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer shadow-2xs"
                          aria-label="Trang trước"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>

                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => {
                          const isActive = pageNum === currentPage;
                          return (
                            <button
                              key={pageNum}
                              type="button"
                              onClick={() => {
                                setCurrentPage(pageNum);
                                const el = document.getElementById("catalog-main-list");
                                if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
                              }}
                              className={`w-8 h-8 rounded-lg text-xs font-bold transition cursor-pointer shadow-2xs flex items-center justify-center ${
                                isActive
                                  ? "bg-brand text-white border border-brand"
                                  : "bg-white border border-slate-200 text-slate-700 hover:border-primary-700 hover:text-brand"
                              }`}
                            >
                              {pageNum}
                            </button>
                          );
                        })}

                        <button
                          type="button"
                          onClick={() => {
                            setCurrentPage((p) => Math.min(totalPages, p + 1));
                            const el = document.getElementById("catalog-main-list");
                            if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
                          }}
                          disabled={currentPage === totalPages}
                          className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-600 flex items-center justify-center hover:border-primary-700 hover:text-brand disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer shadow-2xs"
                          aria-label="Trang sau"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="rounded-lg border border-dashed border-slate-300 p-12 text-center bg-white">
                  <p className="text-sm text-slate-500">
                    {hasActiveFilters
                      ? "Không tìm thấy gói khám phù hợp với tiêu chí lọc."
                      : isError
                      ? "Không tải được dữ liệu gói khám. Vui lòng thử lại sau."
                      : "Cơ sở hiện chưa cấu hình gói khám y tế."}
                  </p>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="mt-3 text-xs font-bold text-brand hover:text-primary-800 hover:underline cursor-pointer"
                    >
                      Xóa tất cả bộ lọc
                    </button>
                  )}
                </div>
              )}
            </section>
          </main>
        </div>
      </div>

      {/* 3. SECTION GỢI Ý CÁ NHÂN HÓA DỰA TRÊN HỒ SƠ & HÀNH VI (FULL-WIDTH BÊN DƯỚI) */}
      <ClinicalRecommendationsSection />

      {/* 4. SECTION GÓI KHÁM ĐÃ XEM GẦN ĐÂY (FULL-WIDTH BÊN DƯỚI) */}
      <RecentlyViewedSection />
    </div>
  );
};

export default ServicesClient;
