"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Stethoscope,
  HeartPulse,
  Video,
  Clock,
  Building2,
  ShieldCheck,
  Sparkles,
  Search,
  ArrowRight,
  CheckCircle2,
  MapPin,
  Users,
  ChevronRight,
  Headset,
  Brain,
  Briefcase,
  Calendar,
  CalendarCheck,
  X,
  Layers,
  HeartHandshake,
  SlidersHorizontal,
  ArrowUpDown,
  RotateCcw,
  ChevronDown,
  Filter,
  Loader2,
  Bot,
} from "lucide-react";
import { useHomepageQuery } from "@/modules/client/directory/hooks/useDirectory";
import { useDirectoryStore } from "@/modules/client/directory/stores/directory.store";
import { getBranchSlug, getSpecialtySlug, getServicePackageSlug } from "@/common/utils/slug";
import ServicePackageCard from "@/modules/client/home/components/ServicePackageCard";
import HeroSection from "@/modules/client/home/components/HeroSection";
import AiSearchBar from "./components/AiSearchBar";
import { recommendationService, type SemanticSearchResultItem } from "@/modules/client/home/services/recommendation.service";

const formatVND = (price: number) => Number(price).toLocaleString("vi-VN") + " đ";

type ServiceSectionTab = "all" | "health-packages" | "specialties" | "booking-methods" | "extended" | "standards";
type PriceRangeFilter = "all" | "under-1m" | "1m-3m" | "above-3m";
type SortOption = "default" | "price-asc" | "price-desc";

const SECTION_TABS: Array<{
  id: ServiceSectionTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "all", label: "Tất cả dịch vụ", icon: Layers },
  { id: "health-packages", label: "Gói khám sức khỏe", icon: HeartPulse },
  { id: "specialties", label: "Khám chuyên khoa", icon: Stethoscope },
  { id: "booking-methods", label: "Hình thức khám", icon: CalendarCheck },
  { id: "extended", label: "Tư vấn từ xa", icon: Video },
  { id: "standards", label: "Quy trình & Cam kết", icon: ShieldCheck },
];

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

const METHOD_STYLE_MAP: Record<
  string,
  {
    icon: React.ComponentType<{ className?: string }>;
    badge: string;
    bgBadge: string;
    borderAccent: string;
    iconBg: string;
    iconColor: string;
    defaultHref: string;
  }
> = {
  SPECIALTY_EXAM: {
    icon: Stethoscope,
    badge: "Chuyên sâu",
    bgBadge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    borderAccent: "group-hover:border-emerald-500",
    iconBg: "bg-emerald-50",
    iconColor: "text-emerald-700",
    defaultHref: "/dat-lich?type=specialty",
  },
  HEALTH_PACKAGE: {
    icon: HeartPulse,
    badge: "Toàn diện",
    bgBadge: "bg-teal-50 text-teal-700 border-teal-200",
    borderAccent: "group-hover:border-teal-500",
    iconBg: "bg-teal-50",
    iconColor: "text-teal-700",
    defaultHref: "/dich-vu#health-packages",
  },
  CONSULTATION: {
    icon: Video,
    badge: "Trực tuyến 1:1",
    bgBadge: "bg-sky-50 text-sky-700 border-sky-200",
    borderAccent: "group-hover:border-sky-500",
    iconBg: "bg-sky-50",
    iconColor: "text-sky-700",
    defaultHref: "/dat-lich?type=consultation",
  },
  AFTER_HOURS: {
    icon: Clock,
    badge: "17:30 - 20:30",
    bgBadge: "bg-amber-50 text-amber-700 border-amber-200",
    borderAccent: "group-hover:border-amber-500",
    iconBg: "bg-amber-50",
    iconColor: "text-amber-700",
    defaultHref: "/dat-lich?type=after-hours",
  },
};

const DEFAULT_METHOD_STYLE = {
  icon: Building2,
  badge: "Phòng khám",
  bgBadge: "bg-slate-100 text-slate-700 border-slate-200",
  borderAccent: "group-hover:border-emerald-500",
  iconBg: "bg-slate-100",
  iconColor: "text-slate-700",
  defaultHref: "/dat-lich",
};

const ServicesClient = () => {
  const selectedBranchId = useDirectoryStore((state) => state.selectedBranchId);
  const setSelectedBranchId = useDirectoryStore((state) => state.setSelectedBranchId);
  const { data: homepage, isLoading: loadingHomepage, isError } = useHomepageQuery(selectedBranchId);

  const searchParams = useSearchParams();
  const urlAiQuery = searchParams.get("ai_q") || searchParams.get("q") || "";

  const [activeSection, setActiveSection] = useState<ServiceSectionTab>("all");
  const [selectedSpecialtyId, setSelectedSpecialtyId] = useState<number | null>(null);
  const [isSpecialtiesExpanded, setIsSpecialtiesExpanded] = useState<boolean>(true);
  const [searchMode, setSearchMode] = useState<"ai" | "basic">("ai");
  const [aiQuery, setAiQuery] = useState<string>(urlAiQuery);
  const [aiResults, setAiResults] = useState<SemanticSearchResultItem[]>([]);
  const [loadingAi, setLoadingAi] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [priceRange, setPriceRange] = useState<PriceRangeFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("default");
  const [showMobileFilter, setShowMobileFilter] = useState(false);

  // Trigger AI search if urlAiQuery is present
  useEffect(() => {
    if (urlAiQuery.trim()) {
      setSearchMode("ai");
      setAiQuery(urlAiQuery);
      setLoadingAi(true);
      recommendationService
        .semanticSearch(urlAiQuery, selectedBranchId || undefined)
        .then((res) => {
          setAiResults(res?.packages || []);
        })
        .catch((err) => {
          console.error("AI initial search error:", err);
        })
        .finally(() => {
          setLoadingAi(false);
        });
    }
  }, [urlAiQuery, selectedBranchId]);

  useEffect(() => {
    if (!selectedBranchId && homepage?.selectedBranch?.id) {
      setSelectedBranchId(homepage.selectedBranch.id);
    }
  }, [homepage?.selectedBranch?.id, selectedBranchId, setSelectedBranchId]);

  // Handle URL hash navigation (e.g. #health-packages)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const hash = window.location.hash.replace("#", "");
      if (hash === "health-packages") {
        setActiveSection("health-packages");
      } else if (hash === "specialties") {
        setActiveSection("specialties");
      } else if (hash === "booking-methods" || hash === "services-list") {
        setActiveSection("booking-methods");
      }
    }
  }, []);

  const healthPackages = homepage?.healthPackages ?? [];
  const specialtyPackages = homepage?.specialtyPackages ?? [];
  const specialties = homepage?.specialties ?? [];
  const branches = homepage?.branches ?? [];

  // Booking methods
  const visibleBookingTypes = useMemo(() => {
    const rawMethods = homepage?.bookingMethods ?? [];
    if (!rawMethods.length) {
      return [
        {
          type: "SPECIALTY_EXAM",
          displayName: "Đặt khám chuyên khoa",
          description: "Khám trực tiếp cùng bác sĩ chuyên khoa đầu ngành với hệ thống máy móc tân tiến.",
          route: "/dat-lich?type=specialty",
        },
        {
          type: "HEALTH_PACKAGE",
          displayName: "Gói khám sức khỏe",
          description: "Gói khám tổng quát đa dạng, tối ưu chi phí, phù hợp mọi độ tuổi.",
          route: "/dich-vu#health-packages",
        },
        {
          type: "CONSULTATION",
          displayName: "Tư vấn y tế từ xa",
          description: "Kết nối bác sĩ qua video call chuẩn bảo mật y tế, nhận phác đồ kịp thời.",
          route: "/dat-lich?type=consultation",
        },
        {
          type: "AFTER_HOURS",
          displayName: "Khám bệnh ngoài giờ",
          description: "Khung giờ tiện lợi 17:30 - 20:30 các ngày trong tuần và cuối tuần.",
          route: "/dat-lich?type=after-hours",
        },
      ];
    }
    return rawMethods.map((configured) => ({
      type: configured.type,
      displayName: configured.displayName,
      description: configured.description || "",
      route: configured.route || METHOD_STYLE_MAP[configured.type]?.defaultHref || "/dat-lich",
    }));
  }, [homepage?.bookingMethods]);

  // Filtered & sorted health packages
  const filteredHealthPackages = useMemo(() => {
    let list = [...healthPackages];

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (pkg) =>
          pkg.name.toLowerCase().includes(q) ||
          (pkg.description && pkg.description.toLowerCase().includes(q)) ||
          (Array.isArray(pkg.items) && pkg.items.some((i) => i.medicalService?.name?.toLowerCase().includes(q)))
      );
    }

    // Price filter
    if (priceRange === "under-1m") {
      list = list.filter((pkg) => Number(pkg.price) < 1000000);
    } else if (priceRange === "1m-3m") {
      list = list.filter((pkg) => Number(pkg.price) >= 1000000 && Number(pkg.price) <= 3000000);
    } else if (priceRange === "above-3m") {
      list = list.filter((pkg) => Number(pkg.price) > 3000000);
    }

    // Sorting
    if (sortBy === "price-asc") {
      list.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === "price-desc") {
      list.sort((a, b) => Number(b.price) - Number(a.price));
    }

    return list;
  }, [healthPackages, searchQuery, priceRange, sortBy]);

  // Filtered & sorted specialty packages
  const filteredSpecialtyPackages = useMemo(() => {
    let list = [...specialtyPackages];

    // Specialty filter
    if (selectedSpecialtyId !== null) {
      list = list.filter(
        (pkg) => pkg.specialtyId === selectedSpecialtyId || pkg.specialty?.id === selectedSpecialtyId
      );
    }

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (pkg) =>
          pkg.name.toLowerCase().includes(q) ||
          (pkg.description && pkg.description.toLowerCase().includes(q)) ||
          (pkg.specialty?.name && pkg.specialty.name.toLowerCase().includes(q))
      );
    }

    // Price filter
    if (priceRange === "under-1m") {
      list = list.filter((pkg) => Number(pkg.price) < 1000000);
    } else if (priceRange === "1m-3m") {
      list = list.filter((pkg) => Number(pkg.price) >= 1000000 && Number(pkg.price) <= 3000000);
    } else if (priceRange === "above-3m") {
      list = list.filter((pkg) => Number(pkg.price) > 3000000);
    }

    // Sorting
    if (sortBy === "price-asc") {
      list.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === "price-desc") {
      list.sort((a, b) => Number(b.price) - Number(a.price));
    }

    return list;
  }, [specialtyPackages, selectedSpecialtyId, searchQuery, priceRange, sortBy]);

  const hasActiveFilters = Boolean(
    searchQuery.trim() ||
    aiQuery.trim() ||
    priceRange !== "all" ||
    sortBy !== "default" ||
    selectedBranchId ||
    selectedSpecialtyId !== null
  );

  const handleResetFilters = () => {
    setSearchQuery("");
    setAiQuery("");
    setAiResults([]);
    setPriceRange("all");
    setSortBy("default");
    setSelectedBranchId("");
    setSelectedSpecialtyId(null);
    setIsSpecialtiesExpanded(true);
  };

  const totalCount =
    activeSection === "health-packages"
      ? filteredHealthPackages.length
      : activeSection === "specialties"
      ? filteredSpecialtyPackages.length
      : activeSection === "booking-methods"
      ? visibleBookingTypes.length
      : filteredHealthPackages.length + filteredSpecialtyPackages.length;

  return (
    <div className="w-full bg-slate-50/50 min-h-screen">
      {/* 1. HERO SECTION - TÁI SỬ DỤNG TỪ HOMEPAGE, ẨN THANH SEARCH */}
      <HeroSection
        homepage={homepage}
        loadingHomepage={loadingHomepage}
        selectedBranchId={selectedBranchId}
        setSelectedBranchId={setSelectedBranchId}
        hideSearchBar={true}
        badgeText="Hệ thống y tế đạt chuẩn quốc tế"
        title={
          <h1 className="mt-4 sm:mt-5 text-3xl sm:text-4xl md:text-5xl lg:text-[3.15rem] font-bold text-slate-900 leading-[1.18] tracking-tight">
            Dịch vụ y tế &amp; gói<br />
            khám chuyên sâu,<br />
            chuẩn quốc tế.
          </h1>
        }
        description="VitaCare cung cấp các gói khám tầm soát toàn diện, chuyên khoa sâu và tư vấn từ xa cùng đội ngũ chuyên gia đầu ngành."
      />

      {/* 2. MAIN LAYOUT: CHIA CỘT DỌC (SIDEBAR FILTER DỌC BÊN TRÁI, NỘI DUNG BÊN PHẢI) */}
      {/* 2. MAIN LAYOUT: CHIA CỘT DỌC (SIDEBAR DỌC RỘNG RÃI BÊN TRÁI, NỘI DUNG BÊN PHẢI) */}
      <div className="container-luxury py-8 lg:py-12">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* CỘT TRÁI: BỘ LỌC DỌC (RỘNG RÃI, DỄ ĐỌC) */}
          <aside className="w-full lg:w-72 xl:w-80 shrink-0">
            {/* Mobile Toggle Button */}
            <div className="lg:hidden mb-4">
              <button
                type="button"
                onClick={() => setShowMobileFilter(!showMobileFilter)}
                className="w-full flex items-center justify-between px-4 py-2.5 rounded-lg bg-emerald-50/60 border border-emerald-100 text-xs font-semibold text-slate-800 shadow-2xs"
              >
                <span className="flex items-center gap-2">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Bộ lọc ({totalCount})</span>
                </span>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-500 transition-transform ${showMobileFilter ? "rotate-180" : ""}`} />
              </button>
            </div>

            {/* Clean Sidebar Content with Soft Light Green Background */}
            <div
              className={`${
                showMobileFilter ? "block" : "hidden lg:block"
              } bg-emerald-50/50 rounded-2xl border border-emerald-100/80 p-5 sm:p-6 space-y-6 shadow-xs`}
            >
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-emerald-100/90">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-900/80">Bộ lọc dịch vụ</span>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="text-xs text-slate-500 hover:text-emerald-900 transition font-medium cursor-pointer"
                  >
                    Đặt lại
                  </button>
                )}
              </div>

              {/* Chế độ tìm kiếm: AI Semantic vs Tìm kiếm tên cơ bản */}
              <div className="space-y-3">
                <div className="flex rounded-lg bg-white/90 p-1 border border-emerald-200/80 text-xs font-semibold shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setSearchMode("ai")}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg transition cursor-pointer ${
                      searchMode === "ai"
                        ? "bg-emerald-800 text-white font-bold shadow-xs"
                        : "text-slate-600 hover:text-emerald-950"
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
                    <span>Tìm thông minh</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSearchMode("basic")}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg transition cursor-pointer ${
                      searchMode === "basic"
                        ? "bg-emerald-800 text-white font-bold shadow-xs"
                        : "text-slate-600 hover:text-emerald-950"
                    }`}
                  >
                    <Search className="w-3.5 h-3.5 text-slate-400" />
                    <span>Tìm thường</span>
                  </button>
                </div>

                {searchMode === "ai" ? (
                  <AiSearchBar
                    initialQuery={aiQuery}
                    selectedBranchId={selectedBranchId}
                    onSearch={(q, res) => {
                      setAiQuery(q);
                      setAiResults(res);
                    }}
                    onClear={() => {
                      setAiQuery("");
                      setAiResults([]);
                    }}
                    placeholder="Mô tả triệu chứng của bạn..."
                  />
                ) : (
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Tìm gói khám, chuyên khoa..."
                      className="w-full h-10 pl-10 pr-8 rounded-lg bg-white border border-emerald-200/80 focus:border-emerald-600 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 outline-none transition shadow-2xs"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery("")}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Danh mục */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider text-slate-500">Danh mục</h4>
                <div className="space-y-1">
                  {SECTION_TABS.map((tab) => {
                    const isActive = activeSection === tab.id;
                    let count: number | null = null;
                    if (tab.id === "health-packages") count = filteredHealthPackages.length;
                    if (tab.id === "specialties") count = filteredSpecialtyPackages.length;
                    if (tab.id === "booking-methods") count = visibleBookingTypes.length;

                    const isSpecialtiesTab = tab.id === "specialties";
                    const isExpanded = isSpecialtiesTab && isSpecialtiesExpanded && (activeSection === "specialties" || Boolean(selectedSpecialtyId));

                    return (
                      <div key={tab.id} className="space-y-1">
                        <button
                          type="button"
                          onClick={() => {
                            if (isSpecialtiesTab) {
                              if (activeSection === "specialties") {
                                setIsSpecialtiesExpanded((prev) => !prev);
                              } else {
                                setActiveSection("specialties");
                                setIsSpecialtiesExpanded(true);
                              }
                            } else {
                              setActiveSection(tab.id);
                              setSelectedSpecialtyId(null);
                            }
                            setShowMobileFilter(false);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs sm:text-sm transition text-left cursor-pointer ${
                            isActive
                              ? "bg-emerald-900 text-white font-semibold shadow-xs"
                              : "text-slate-700 hover:bg-white/80 hover:text-slate-900"
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="truncate">{tab.label}</span>
                            {isSpecialtiesTab && (
                              <ChevronDown
                                className={`w-3.5 h-3.5 transition-transform duration-200 shrink-0 ${
                                  isExpanded ? "rotate-180" : "rotate-0"
                                } ${isActive ? "text-emerald-200" : "text-slate-400"}`}
                              />
                            )}
                          </div>
                          {count !== null && count > 0 && (
                            <span
                              className={`text-[11px] px-1.5 py-0.5 rounded-full ${
                                isActive ? "bg-white/20 text-white font-medium" : "text-slate-400 bg-slate-100"
                              }`}
                            >
                              {count}
                            </span>
                          )}
                        </button>

                        {/* Sub-filters con cho chuyên khoa */}
                        {isExpanded && specialties.length > 0 && (
                          <div className="ml-3 pl-3 border-l-2 border-emerald-200/80 my-1.5 space-y-0.5 animate-in fade-in duration-150">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedSpecialtyId(null);
                                setActiveSection("specialties");
                              }}
                              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition cursor-pointer text-left ${
                                selectedSpecialtyId === null
                                  ? "font-bold text-emerald-950 bg-white shadow-2xs"
                                  : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
                              }`}
                            >
                              <span>Tất cả chuyên khoa</span>
                            </button>
                            {specialties.map((spec) => {
                              const isSelected = selectedSpecialtyId === spec.id;
                              const specPkgCount = specialtyPackages.filter(
                                (p) => p.specialtyId === spec.id || p.specialty?.id === spec.id
                              ).length;

                              return (
                                <button
                                  key={spec.id}
                                  type="button"
                                  onClick={() => {
                                    if (selectedSpecialtyId === spec.id) {
                                      setSelectedSpecialtyId(null);
                                    } else {
                                      setSelectedSpecialtyId(spec.id);
                                    }
                                    setActiveSection("specialties");
                                  }}
                                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition cursor-pointer text-left ${
                                    isSelected
                                      ? "font-bold text-emerald-950 bg-white shadow-2xs"
                                      : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
                                  }`}
                                >
                                  <span className="truncate">{spec.name}</span>
                                  {specPkgCount > 0 && (
                                    <span
                                      className={`text-[10px] shrink-0 ${
                                        isSelected ? "text-emerald-700 font-bold" : "text-slate-400"
                                      }`}
                                    >
                                      {specPkgCount}
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Cơ sở áp dụng */}
              {branches.length > 0 && (
                <div className="space-y-2 pt-4 border-t border-emerald-100/90">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider text-slate-500">Cơ sở</h4>
                  <div className="space-y-1">
                    <button
                      type="button"
                      onClick={() => setSelectedBranchId("")}
                      className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs sm:text-sm transition cursor-pointer text-left text-slate-700 hover:bg-white/80"
                    >
                      <span
                        className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition ${
                          !selectedBranchId ? "border-emerald-800 bg-emerald-800" : "border-emerald-300 bg-white"
                        }`}
                      >
                        {!selectedBranchId && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </span>
                      <span className={!selectedBranchId ? "font-semibold text-emerald-950" : "text-slate-600"}>
                        Tất cả cơ sở
                      </span>
                    </button>
                    {branches.map((b) => {
                      const isSelected = selectedBranchId === b.id;
                      return (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => setSelectedBranchId(b.id)}
                          className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs sm:text-sm transition cursor-pointer text-left text-slate-700 hover:bg-white/80"
                        >
                          <span
                            className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition ${
                              isSelected ? "border-emerald-800 bg-emerald-800" : "border-emerald-300 bg-white"
                            }`}
                          >
                            {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                          </span>
                          <span className={`truncate ${isSelected ? "font-semibold text-emerald-950" : "text-slate-600"}`}>
                            {b.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Mức giá */}
              <div className="space-y-2 pt-4 border-t border-emerald-100/90">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider text-slate-500">Mức giá</h4>
                <div className="space-y-1">
                  {PRICE_OPTIONS.map((opt) => {
                    const isSelected = priceRange === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPriceRange(opt.id)}
                        className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs sm:text-sm transition cursor-pointer text-left text-slate-700 hover:bg-white/80"
                      >
                        <span
                          className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition ${
                            isSelected ? "border-emerald-800 bg-emerald-800" : "border-emerald-300 bg-white"
                          }`}
                        >
                          {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </span>
                        <span className={isSelected ? "font-semibold text-emerald-950" : "text-slate-600"}>
                          {opt.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </aside>

          {/* CỘT PHẢI: NỘI DUNG DỊCH VỤ / GÓI KHÁM (CATALOG CONTENT) */}
          <main className="flex-1 min-w-0 space-y-8">
            {/* Quick Section Tabs on Mobile/Tablet */}
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide pb-1 -mx-1 px-1 lg:hidden">
              {SECTION_TABS.map((tab) => {
                const isActive = activeSection === tab.id;
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveSection(tab.id);
                      setSelectedSpecialtyId(null);
                    }}
                    className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                      isActive
                        ? "bg-emerald-800 text-white shadow-2xs"
                        : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Header thanh kết quả gọn gàng, không thừa thãi */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/80">
              <div className="space-y-1.5">
                <div className="flex items-center gap-3">
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                    {activeSection === "all"
                      ? "Tất cả dịch vụ y tế"
                      : activeSection === "health-packages"
                      ? "Gói khám sức khỏe toàn diện"
                      : activeSection === "specialties"
                      ? selectedSpecialtyId !== null
                        ? `Chuyên khoa: ${specialties.find((s) => s.id === selectedSpecialtyId)?.name || ""}`
                        : "Khám theo chuyên khoa"
                      : activeSection === "booking-methods"
                      ? "Danh mục hình thức đặt khám"
                      : activeSection === "extended"
                      ? "Tư vấn từ xa & Tiện ích mở rộng"
                      : "Quy trình chuẩn y khoa"}
                  </h2>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                    {totalCount} dịch vụ
                  </span>
                </div>

                {/* Thẻ lọc đang áp dụng (gọn gàng ngay dưới tiêu đề, không chiếm khoảng trống thừa) */}
                {hasActiveFilters && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-xs">
                    {selectedSpecialtyId !== null && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-900 border border-emerald-200 text-xs font-medium shadow-2xs">
                        Chuyên khoa: {specialties.find((s) => s.id === selectedSpecialtyId)?.name || "Chuyên khoa"}
                        <button onClick={() => setSelectedSpecialtyId(null)} className="hover:text-emerald-950 p-0.5 cursor-pointer">
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    )}
                    {aiQuery && searchMode === "ai" && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs font-semibold shadow-2xs">
                        <Sparkles className="w-3 h-3 text-emerald-700" />
                        AI: &quot;{aiQuery}&quot;
                        <button
                          onClick={() => {
                            setAiQuery("");
                            setAiResults([]);
                          }}
                          className="hover:text-emerald-950 p-0.5 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    )}
                    {searchQuery && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700 text-xs shadow-2xs">
                        &quot;{searchQuery}&quot;
                        <button onClick={() => setSearchQuery("")} className="hover:text-slate-900 p-0.5 cursor-pointer">
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    )}
                    {selectedBranchId && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700 text-xs shadow-2xs">
                        {branches.find((b) => b.id === selectedBranchId)?.name || "Chi nhánh"}
                        <button onClick={() => setSelectedBranchId("")} className="hover:text-slate-900 p-0.5 cursor-pointer">
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    )}
                    {priceRange !== "all" && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700 text-xs shadow-2xs">
                        {PRICE_OPTIONS.find((o) => o.id === priceRange)?.label}
                        <button onClick={() => setPriceRange("all")} className="hover:text-slate-900 p-0.5 cursor-pointer">
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    )}
                    {sortBy !== "default" && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700 text-xs shadow-2xs">
                        {SORT_OPTIONS.find((o) => o.id === sortBy)?.label}
                        <button onClick={() => setSortBy("default")} className="hover:text-slate-900 p-0.5 cursor-pointer">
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

              {/* Sắp xếp dropdown tinh tế */}
              <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
                <span className="text-xs text-slate-400">Sắp xếp:</span>
                <div className="relative">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="appearance-none h-8.5 pl-3 pr-8 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-700 hover:border-slate-300 focus:outline-none focus:border-slate-400 transition cursor-pointer shadow-2xs"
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

            {/* KHỐI KẾT QUẢ TÌM KIẾM BẰNG AI (SEMANTIC SEARCH RESULTS) */}
            {searchMode === "ai" && (aiQuery.trim() || loadingAi) && (
              <section className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/80 via-[#f3faf6] to-white p-5 sm:p-6 shadow-xs space-y-4 animate-in fade-in duration-200">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-emerald-200/80">
                  <div className="flex items-start gap-3">
                    <span className="p-2 rounded-lg bg-emerald-700 text-white shadow-xs shrink-0 mt-0.5">
                      <Sparkles className="w-5 h-5 animate-pulse" />
                    </span>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-base sm:text-lg font-bold text-slate-900">
                          Kết quả gợi ý y khoa từ Gemini AI
                        </h3>
                        {aiQuery && (
                          <span className="text-xs bg-emerald-100 text-emerald-900 px-2.5 py-0.5 rounded-full font-bold">
                            &quot;{aiQuery}&quot;
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Mô hình phân tích triệu chứng tự động và xếp hạng theo mức độ tương thích y khoa.
                      </p>
                    </div>
                  </div>

                  {aiQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setAiQuery("");
                        setAiResults([]);
                      }}
                      className="text-xs font-semibold text-slate-500 hover:text-rose-700 transition underline self-start sm:self-center cursor-pointer"
                    >
                      Xóa kết quả AI
                    </button>
                  )}
                </div>

                {loadingAi ? (
                  <div className="py-12 text-center space-y-3">
                    <Loader2 className="w-7 h-7 text-emerald-700 animate-spin mx-auto" />
                    <p className="text-xs font-semibold text-emerald-900">
                      Mô hình y khoa đang đối soát triệu chứng với danh mục gói khám...
                    </p>
                  </div>
                ) : aiResults.length > 0 ? (
                  <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {aiResults.map((pkg) => {
                      const scorePct = Math.round(pkg.similarityScore * 100);
                      const branch = branches.find((b) => b.id === (pkg as any).branchId);
                      const branchSlug = branch ? getBranchSlug(branch) : (selectedBranchId || "all");
                      const pkgSlug = getServicePackageSlug(pkg as any);
                      return (
                        <div
                          key={pkg.id}
                          className="relative rounded-2xl bg-white border border-emerald-200 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
                        >
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                                {pkg.specialtyName}
                              </span>
                              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-800 bg-emerald-100/90 border border-emerald-300 px-2.5 py-0.5 rounded-full shadow-2xs">
                                <Sparkles className="w-3 h-3 text-emerald-700" />
                                <span>{scorePct}% phù hợp</span>
                              </span>
                            </div>

                            <h4 className="font-bold text-base text-slate-900 group-hover:text-emerald-800 transition line-clamp-2">
                              {pkg.name}
                            </h4>

                            {pkg.description && (
                              <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                                {pkg.description}
                              </p>
                            )}
                          </div>

                          <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between">
                            <div>
                              <p className="text-[10px] uppercase font-bold text-slate-400">Chi phí gói</p>
                              <p className="text-base font-extrabold text-emerald-800">
                                {pkg.price > 0 ? formatVND(pkg.price) : "Liên hệ"}
                              </p>
                            </div>

                            <Link
                              href={`/dat-lich?type=specialty&branch=${branchSlug}&package=${pkgSlug}`}
                              className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-3.5 py-2 rounded-lg transition shadow-xs flex items-center gap-1 cursor-pointer"
                            >
                              <span>Đặt lịch ngay</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-8 text-center text-xs text-slate-500 bg-white/70 rounded-lg border border-dashed border-emerald-200">
                    Không tìm thấy gói khám có mức tương đồng cao với triệu chứng này. Hãy thử diễn đạt triệu chứng cụ thể hơn hoặc chọn gợi ý nhanh bên dưới.
                  </div>
                )}
              </section>
            )}

            {/* SECTION A: HÌNH THỨC ĐẶT KHÁM */}
            {(activeSection === "all" || activeSection === "booking-methods") && (
              <section id="booking-methods" className="scroll-mt-28">
                {activeSection === "all" && (
                  <div className="mb-4">
                    <h3 className="text-lg font-bold text-slate-900">
                      Hình thức thăm khám &amp; Đặt lịch
                    </h3>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  {visibleBookingTypes.map((method, index) => {
                    const style = METHOD_STYLE_MAP[method.type] || DEFAULT_METHOD_STYLE;
                    const IconComponent = style.icon;
                    return (
                      <Link href={method.route} key={method.type || index} className="group flex">
                        <motion.div
                          whileHover={{ y: -3 }}
                          transition={{ duration: 0.2 }}
                          className={`w-full flex flex-col justify-between p-5 rounded-2xl border border-slate-200/80 bg-white shadow-2xs hover:shadow-md transition-all ${style.borderAccent}`}
                        >
                          <div>
                            <div className="flex items-center justify-between mb-3">
                              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${style.iconBg} ${style.iconColor}`}>
                                <IconComponent className="w-5 h-5" />
                              </div>
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${style.bgBadge}`}>
                                {style.badge}
                              </span>
                            </div>
                            <h4 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                              {method.displayName}
                            </h4>
                            <p className="mt-1.5 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                              {method.description}
                            </p>
                          </div>

                          <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-emerald-700">
                            <span>Đặt lịch ngay</span>
                            <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                          </div>
                        </motion.div>
                      </Link>
                    );
                  })}
                </div>
              </section>
            )}

            {/* SECTION B: GÓI KHÁM SỨC KHỎE - TÁI SỬ DỤNG SERVICEPACKAGE_CARD */}
            {(activeSection === "all" || activeSection === "health-packages") && (
              <section id="health-packages" className="scroll-mt-28">
                {activeSection === "all" && (
                  <div className="mb-4">
                    <h3 className="text-lg font-bold text-slate-900">
                      Gói khám sức khỏe toàn diện
                    </h3>
                  </div>
                )}

                {loadingHomepage ? (
                  <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {[1, 2, 3].map((item) => (
                      <div key={item} className="h-80 animate-pulse rounded-lg bg-slate-100 border border-slate-300" />
                    ))}
                  </div>
                ) : filteredHealthPackages.length > 0 ? (
                  <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {filteredHealthPackages.map((pkg) => {
                      const branch = branches.find((b) => b.id === pkg.branchId);
                      const branchSlug = pkg.branchSlug || (branch ? getBranchSlug(branch) : pkg.branchId);
                      const packageSlug = getServicePackageSlug(pkg);
                      return (
                        <ServicePackageCard
                          key={pkg.id}
                          category="Gói khám sức khỏe"
                          title={pkg.name}
                          description={
                            pkg.description ||
                            (Array.isArray(pkg.items) && pkg.items.length > 0
                              ? pkg.items.slice(0, 3).map((item) => item.medicalService.name).join(" · ")
                              : "Gói khám sức khỏe toàn diện")
                          }
                          price={pkg.price}
                          href={`/dat-lich?type=health-package&branch=${branchSlug}&package=${packageSlug}`}
                          actionLabel="Đăng ký gói ngay"
                        />
                      );
                    })}
                  </div>
                ) : (
                  <div className="rounded-lg border border-dashed border-slate-300 p-8 text-center bg-white">
                    <p className="text-sm text-slate-500">
                      {hasActiveFilters
                        ? "Không tìm thấy gói khám sức khỏe phù hợp với tiêu chí lọc."
                        : isError
                        ? "Không tải được dữ liệu gói khám. Vui lòng thử lại sau."
                        : "Cơ sở hiện chưa cấu hình gói khám sức khỏe."}
                    </p>
                    {hasActiveFilters && (
                      <button
                        type="button"
                        onClick={handleResetFilters}
                        className="mt-3 text-xs font-bold text-emerald-700 hover:text-emerald-800 hover:underline cursor-pointer"
                      >
                        Xóa tất cả bộ lọc
                      </button>
                    )}
                  </div>
                )}
              </section>
            )}

            {/* SECTION C: KHÁM CHUYÊN KHOA & GÓI CHUYÊN KHOA - TÁI SỬ DỤNG SERVICEPACKAGE_CARD */}
            {(activeSection === "all" || activeSection === "specialties") && (
              <section id="specialties" className="scroll-mt-28 space-y-6">
                {activeSection === "all" && (
                  <div className="mb-4">
                    <h3 className="text-lg font-bold text-slate-900">
                      Gói khám theo chuyên khoa
                    </h3>
                  </div>
                )}

                {/* Specialty Packages rendered using shared ServicePackageCard */}
                {filteredSpecialtyPackages.length > 0 ? (
                  <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {filteredSpecialtyPackages.map((pkg) => {
                      const branch = branches.find((b) => b.id === pkg.branchId);
                      const branchSlug = pkg.branchSlug || (branch ? getBranchSlug(branch) : pkg.branchId);
                      const specialtySlug = getSpecialtySlug(pkg.specialty || { id: pkg.specialtyId });
                      const serviceSlug = getServicePackageSlug(pkg);
                      return (
                        <ServicePackageCard
                          key={pkg.id}
                          category={pkg.specialty?.name || "Chuyên khoa"}
                          title={pkg.name}
                          description={pkg.description || "Gói khám và tư vấn chuyên khoa toàn diện"}
                          price={pkg.price}
                          href={`/dat-lich?type=specialty&branch=${branchSlug}&specialty=${specialtySlug}&service=${serviceSlug}`}
                          actionLabel="Đặt khám ngay"
                        />
                      );
                    })}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center">
                    <p className="text-sm font-medium text-slate-600">
                      Không tìm thấy gói khám chuyên khoa phù hợp với tiêu chí lọc.
                    </p>
                    {hasActiveFilters && (
                      <button
                        type="button"
                        onClick={handleResetFilters}
                        className="mt-3 text-xs font-bold text-emerald-700 hover:text-emerald-800 hover:underline cursor-pointer"
                      >
                        Xóa tất cả bộ lọc
                      </button>
                    )}
                  </div>
                )}
              </section>
            )}

            {/* SECTION D: TƯ VẤN TỪ XA & DỊCH VỤ MỞ RỘNG */}
            {(activeSection === "all" || activeSection === "extended") && (
              <section id="extended" className="scroll-mt-28">
                {activeSection === "all" && (
                  <div className="mb-4">
                    <h3 className="text-lg font-bold text-slate-900">
                      Tư vấn từ xa &amp; Tiện ích mở rộng
                    </h3>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {/* Card 1: Telehealth */}
                  <div className="flex flex-col justify-between rounded-2xl border border-sky-200 bg-gradient-to-b from-sky-50/50 to-white p-5 shadow-xs">
                    <div>
                      <div className="w-10 h-10 rounded-lg bg-sky-100 text-sky-700 flex items-center justify-center mb-3">
                        <Video className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-100 text-sky-700 border border-sky-200 inline-block mb-2">
                        Telehealth 1:1
                      </span>
                      <h4 className="text-base font-bold text-slate-900 mb-1.5">
                        Tư Vấn Y Tế Trực Tuyến
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed mb-3">
                        Gặp bác sĩ chuyên khoa qua video call chất lượng cao, nhận hướng dẫn xử trí ban đầu và đơn thuốc điện tử.
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-sky-100">
                      <Link
                        href="/dat-lich?type=consultation"
                        className="w-full inline-flex items-center justify-center gap-1.5 bg-sky-700 hover:bg-sky-800 text-white py-2 rounded-lg text-xs font-bold transition shadow-xs"
                      >
                        <span>Đặt lịch tư vấn</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>

                  {/* Card 2: After Hours */}
                  <div className="flex flex-col justify-between rounded-2xl border border-amber-200 bg-gradient-to-b from-amber-50/50 to-white p-5 shadow-xs">
                    <div>
                      <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center mb-3">
                        <Clock className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200 inline-block mb-2">
                        17:30 - 20:30 &amp; T7, CN
                      </span>
                      <h4 className="text-base font-bold text-slate-900 mb-1.5">
                        Khám Bệnh Ngoài Giờ
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed mb-3">
                        Khung giờ ngoài giờ hành chính thuận tiện cho người bận rộn. Đầy đủ xét nghiệm, chẩn đoán hình ảnh.
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-amber-100">
                      <Link
                        href="/dat-lich?type=after-hours"
                        className="w-full inline-flex items-center justify-center gap-1.5 bg-amber-700 hover:bg-amber-800 text-white py-2 rounded-lg text-xs font-bold transition shadow-xs"
                      >
                        <span>Đặt khám ngoài giờ</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>

                  {/* Card 3: Enterprise & Family */}
                  <div className="flex flex-col justify-between rounded-2xl border border-emerald-200 bg-gradient-to-b from-emerald-50/50 to-white p-5 shadow-xs">
                    <div>
                      <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center mb-3">
                        <Briefcase className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 inline-block mb-2">
                        Khám Đoàn Thể
                      </span>
                      <h4 className="text-base font-bold text-slate-900 mb-1.5">
                        Khám Doanh Nghiệp
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed mb-3">
                        Gói khám sức khỏe định kỳ theo Thông tư BYT cho cơ quan, đoàn thể với chi phí ưu đãi.
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-emerald-100">
                      <Link
                        href="/contact"
                        className="w-full inline-flex items-center justify-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white py-2 rounded-lg text-xs font-bold transition shadow-xs"
                      >
                        <span>Liên hệ gói đoàn</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* SECTION E: QUY TRÌNH & CAM KẾT CHẤT LƯỢNG */}
            {(activeSection === "all" || activeSection === "standards") && (
              <section id="standards" className="scroll-mt-28 space-y-8">
                {/* 4-Step Patient Care Journey */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
                  <div className="text-center max-w-xl mx-auto mb-8">
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 block mb-1">
                      Quy trình chuẩn y khoa
                    </p>
                    <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                      Hành trình chăm sóc sức khỏe tại VitaCare
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
                    <div className="flex flex-col items-center text-center">
                      <div className="w-12 h-12 rounded-lg bg-emerald-50 border-2 border-emerald-600 text-emerald-700 flex items-center justify-center mb-3">
                        <Calendar className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 mb-1">Bước 1</span>
                      <h5 className="text-xs font-bold text-slate-900 mb-1">Đặt hẹn trực tuyến</h5>
                      <p className="text-[11px] text-slate-500 leading-relaxed">Chủ động chọn cơ sở, bác sĩ và giờ khám nhanh chóng.</p>
                    </div>

                    <div className="flex flex-col items-center text-center">
                      <div className="w-12 h-12 rounded-lg bg-emerald-50 border-2 border-emerald-600 text-emerald-700 flex items-center justify-center mb-3">
                        <Stethoscope className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 mb-1">Bước 2</span>
                      <h5 className="text-xs font-bold text-slate-900 mb-1">Thăm khám chu đáo</h5>
                      <p className="text-[11px] text-slate-500 leading-relaxed">Tiếp đón đúng giờ hẹn, cận lâm sàng hiện đại.</p>
                    </div>

                    <div className="flex flex-col items-center text-center">
                      <div className="w-12 h-12 rounded-lg bg-emerald-50 border-2 border-emerald-600 text-emerald-700 flex items-center justify-center mb-3">
                        <Brain className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 mb-1">Bước 3</span>
                      <h5 className="text-xs font-bold text-slate-900 mb-1">Phác đồ chuẩn hóa</h5>
                      <p className="text-[11px] text-slate-500 leading-relaxed">Hội đồng bác sĩ kết hợp AI y khoa tối ưu liệu trình.</p>
                    </div>

                    <div className="flex flex-col items-center text-center">
                      <div className="w-12 h-12 rounded-lg bg-emerald-50 border-2 border-emerald-600 text-emerald-700 flex items-center justify-center mb-3">
                        <HeartHandshake className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 mb-1">Bước 4</span>
                      <h5 className="text-xs font-bold text-slate-900 mb-1">Theo dõi số hóa</h5>
                      <p className="text-[11px] text-slate-500 leading-relaxed">Hồ sơ bệnh án điện tử, nhắc hẹn tái khám thông minh.</p>
                    </div>
                  </div>
                </div>

                {/* Why Choose VitaCare */}
                <div className="rounded-2xl border border-slate-200 bg-slate-900 text-white p-6 sm:p-8 shadow-xs">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="flex gap-3">
                      <div className="w-10 h-10 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
                        <Brain className="w-5 h-5" />
                      </div>
                      <div>
                        <h5 className="text-xs sm:text-sm font-bold text-white mb-1">Hỗ trợ bởi AI y khoa</h5>
                        <p className="text-[11px] text-slate-300 leading-relaxed">Phân tích kết quả cận lâm sàng nhanh chóng, chuẩn xác.</p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <div className="w-10 h-10 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
                        <Users className="w-5 h-5" />
                      </div>
                      <div>
                        <h5 className="text-xs sm:text-sm font-bold text-white mb-1">Chuyên gia trên 20 năm</h5>
                        <p className="text-[11px] text-slate-300 leading-relaxed">Bác sĩ từ các bệnh viện tuyến đầu trực tiếp phụ trách.</p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <div className="w-10 h-10 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
                        <ShieldCheck className="w-5 h-5" />
                      </div>
                      <div>
                        <h5 className="text-xs sm:text-sm font-bold text-white mb-1">Vô trùng chuẩn JCI</h5>
                        <p className="text-[11px] text-slate-300 leading-relaxed">Quy trình kiểm soát nhiễm khuẩn đạt chuẩn quốc tế.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            )}
          </main>
        </div>
      </div>

      {/* 3. BOTTOM CTA BANNER */}
      <section className="border-t border-slate-200 bg-white py-12 lg:py-16">
        <div className="container-luxury">
          <div className="rounded-3xl bg-gradient-to-r from-emerald-800 via-teal-900 to-slate-900 p-8 sm:p-12 text-white text-center relative overflow-hidden shadow-lg">
            <div className="relative z-10 max-w-2xl mx-auto">
              <span className="inline-flex items-center gap-1.5 bg-emerald-500/20 text-emerald-300 px-3 py-1 rounded-full text-xs font-semibold mb-3 border border-emerald-500/30">
                <Sparkles className="w-3.5 h-3.5" />
                Đồng hành cùng sức khỏe gia đình bạn
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold mb-3">
                Sẵn sàng đặt lịch kiểm tra sức khỏe?
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mb-8 leading-relaxed">
                Đăng ký dễ dàng trong 30 giây để được tiếp đón ưu tiên tại phòng khám và tư vấn chi tiết từ chuyên gia.
              </p>
              <div className="flex flex-col sm:flex-row gap-3.5 justify-center">
                <Link
                  href="/dat-lich"
                  className="inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-7 py-3 rounded-lg font-bold text-sm shadow-md transition-all hover:shadow-lg"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Đặt lịch hẹn trực tuyến</span>
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white px-7 py-3 rounded-lg font-semibold text-sm transition-all"
                >
                  <Headset className="w-4 h-4" />
                  <span>Tổng đài tư vấn 24/7</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ServicesClient;
