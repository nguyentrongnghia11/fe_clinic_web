"use client";

import React, { useEffect, useState, useMemo, useRef } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { getPatientProfilesAction } from "@/modules/client/booking/actions/booking.actions";
import type { PatientProfile } from "@/modules/client/booking/services/bookingService";
import {
  recommendationService,
  type RecommendedPackageItem,
} from "../services/recommendation.service";
import type { HomepageData } from "@/modules/client/directory/types/directory.types";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  User,
  Check,
  Stethoscope,
} from "lucide-react";
import { Button } from "@/modules/client/common/components/ui";
import { getBranchSlug, getSpecialtySlug, toSlug } from "@/common/utils/slug";

interface ClinicalRecommendationsSectionProps {
  homepage?: HomepageData | null;
  selectedBranchId?: string;
  loadingHomepage?: boolean;
}

const formatClinicalReason = (reason?: string): string => {
  if (!reason || !reason.trim()) {
    return "Nhu cầu tầm soát và đánh giá sức khỏe chuyên khoa định kỳ.";
  }

  let text = reason.trim();
  // Loại bỏ các nhãn khuôn mẫu thừa kiểu prompt AI hoặc tiền tố chỉ định cũ
  text = text.replace(/^(?:căn cứ y khoa|căn cứ|tiền sử|lý do|chỉ định|khuyến nghị|mục tiêu|phù hợp với):\s*/i, "");
  text = text.replace(/\s*·\s*(?:mục tiêu|khuyến nghị|chỉ định):\s*/gi, ". ");
  text = text.replace(/\s*·\s*/g, ". ");
  text = text.replace(/;\s*/g, ". ");

  text = text.trim();
  if (text && !text.endsWith(".")) {
    text += ".";
  }
  return text.charAt(0).toUpperCase() + text.slice(1);
};

const PACKAGE_IMAGES_BY_SPECIALTY: Record<string, string> = {
  tim_mach: "https://images.unsplash.com/photo-1628348068343-c6a848d2b6dd?w=500&auto=format&fit=crop&q=80",
  tieu_hoa: "https://images.unsplash.com/photo-1579154204601-01588f351e67?w=500&auto=format&fit=crop&q=80",
  co_xuong_khop: "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=500&auto=format&fit=crop&q=80",
  tong_quat: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=500&auto=format&fit=crop&q=80",
  nhi_khoa: "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=500&auto=format&fit=crop&q=80",
  da_lieu: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=500&auto=format&fit=crop&q=80",
};

const DEFAULT_RECOMMENDATION_IMAGES = [
  "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=500&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1579154204601-01588f351e67?w=500&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=500&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1628348068343-c6a848d2b6dd?w=500&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=500&auto=format&fit=crop&q=80",
];

const getRecommendationImage = (name: string, specialtyName?: string): string => {
  const combined = (name + " " + (specialtyName || "")).toLowerCase();
  if (combined.includes("tim") || combined.includes("mạch") || combined.includes("huyết áp")) {
    return PACKAGE_IMAGES_BY_SPECIALTY.tim_mach;
  }
  if (combined.includes("tiêu hóa") || combined.includes("gan") || combined.includes("mật") || combined.includes("dạ dày")) {
    return PACKAGE_IMAGES_BY_SPECIALTY.tieu_hoa;
  }
  if (combined.includes("ngoại") || combined.includes("chấn thương") || combined.includes("khớp") || combined.includes("xương")) {
    return PACKAGE_IMAGES_BY_SPECIALTY.co_xuong_khop;
  }
  if (combined.includes("nhi")) {
    return PACKAGE_IMAGES_BY_SPECIALTY.nhi_khoa;
  }
  if (combined.includes("da") || combined.includes("liễu")) {
    return PACKAGE_IMAGES_BY_SPECIALTY.da_lieu;
  }
  if (combined.includes("tổng quát") || combined.includes("cơ bản") || combined.includes("đa khoa")) {
    return PACKAGE_IMAGES_BY_SPECIALTY.tong_quat;
  }
  const hash = combined.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return DEFAULT_RECOMMENDATION_IMAGES[hash % DEFAULT_RECOMMENDATION_IMAGES.length];
};

export default function ClinicalRecommendationsSection({
  homepage,
  selectedBranchId,
  loadingHomepage,
}: ClinicalRecommendationsSectionProps) {
  const { isAuthenticated } = useAuth();
  const [profiles, setProfiles] = useState<PatientProfile[]>([]);
  const [activeProfileId, setActiveProfileId] = useState<string>("");
  const [recommendedPackages, setRecommendedPackages] = useState<RecommendedPackageItem[]>([]);
  const [recommendationSource, setRecommendationSource] = useState<string>("FALLBACK");
  const [loadingRecs, setLoadingRecs] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [activeReasonId, setActiveReasonId] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Đóng dropdown khi click ngoài
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowProfileDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // 1. Tải danh sách hồ sơ khi đã đăng nhập
  useEffect(() => {
    if (!isAuthenticated) return;

    let isMounted = true;
    getPatientProfilesAction().then((res) => {
      if (!isMounted) return;
      if (res.success && Array.isArray(res.data) && res.data.length > 0) {
        setProfiles(res.data);
        const main =
          res.data.find((p) => p.isMainProfile || p.relationshipToAccount === "SELF") ||
          res.data[0];
        setActiveProfileId(main.id);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated]);

  // 2. Tải gói khám đề xuất chuyên sâu theo Hồ sơ y tế (100% Profile-based)
  useEffect(() => {
    let isMounted = true;
    setLoadingRecs(true);

    recommendationService
      .getHomeRecommendations({
        profileId: isAuthenticated && activeProfileId ? activeProfileId : undefined,
        branchId: selectedBranchId,
      })
      .then((res) => {
        if (!isMounted) return;
        if (res && Array.isArray(res.packages) && res.packages.length > 0) {
          setRecommendedPackages(res.packages);
          setRecommendationSource(res.source || "AI_PROFILE");
          const isFromCache = Boolean(res.isCached || res.fromCache || res.dataOrigin === 'CACHE');
          const cacheLabel = isFromCache ? '⚡ CACHE' : '✨ MỚI (LIVE)';
          const cacheStyle = isFromCache
            ? 'color: #059669; font-weight: bold; background: #ecfdf5; padding: 2px 6px; border-radius: 4px;'
            : 'color: #7c3aed; font-weight: bold; background: #f5f3ff; padding: 2px 6px; border-radius: 4px;';

          const activeEvent = res.event || res.triggerEvent || (res.source === 'HYBRID' ? 'CREATE_PROFILE + BEHAVIOR_SCORE' : res.source === 'AI_PROFILE' ? 'CREATE_PROFILE' : res.source === 'BEHAVIOR' ? 'BEHAVIOR_SCORE' : 'DEFAULT_PACKAGES');
          console.log(
            `%c🤖 [VitaCare AI Recommendations] %c${cacheLabel}%c | Nguồn: %c${res.source}%c | Sự kiện: %c${activeEvent}%c | %c${res.packages.length} gói khám`,
            "color: #047857; font-weight: bold;",
            cacheStyle,
            "color: #64748b; font-weight: bold;",
            "color: #0284c7; font-weight: bold; background: #e0f2fe; padding: 2px 6px; border-radius: 4px;",
            "color: #64748b; font-weight: bold;",
            "color: #b45309; font-weight: bold; background: #fef3c7; padding: 2px 6px; border-radius: 4px;",
            "color: #64748b; font-weight: bold;",
            "color: #d97706; font-weight: bold;",
            {
              event: activeEvent,
              triggerEvent: activeEvent,
              triggerReason: res.triggerReason || 'Gợi ý cá nhân hóa thông minh',
              src: isFromCache ? "cache" : "new",
              dataOrigin: isFromCache ? "CACHE" : "NEW",
              isCached: isFromCache,
              source: res.source,
              profileName: res.profileName,
              totalPackages: res.packages.length,
              packages: res.packages.map((p) => ({
                name: p.name,
                sourceType: p.sourceType,
                badge: p.badge,
                priority: p.priority,
                reason: p.clinicalReason,
              })),
            }
          );
        } else {
          setRecommendedPackages([]);
        }
      })
      .catch((err) => {
        console.warn("Failed to load clinical recommendations:", err);
        if (isMounted) setRecommendedPackages([]);
      })
      .finally(() => {
        if (isMounted) setLoadingRecs(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, activeProfileId, selectedBranchId]);

  // 3. Làm mới gợi ý bằng AI
  const handleRefresh = async () => {
    if (!activeProfileId || isRefreshing) return;
    try {
      setIsRefreshing(true);
      const res = await recommendationService.refreshProfileRecommendations(activeProfileId, selectedBranchId);
      if (res && Array.isArray(res.packages) && res.packages.length > 0) {
        setRecommendedPackages(res.packages);
      }
    } catch (err) {
      console.error("Failed to refresh recommendations:", err);
    } finally {
      setIsRefreshing(false);
    }
  };

  const activeProfile = useMemo(() => {
    if (!profiles.length) return null;
    return profiles.find((p) => p.id === activeProfileId) || profiles[0];
  }, [profiles, activeProfileId]);

  // 4. Danh sách hiển thị: Ưu tiên gói gợi ý tổng hợp, nếu không có thì lấy gói tiêu biểu từ homepage
  const displayPackages = useMemo(() => {
    if (recommendedPackages.length > 0) {
      return recommendedPackages;
    }

    // Fallback sạch sẽ từ homepage.specialtyPackages hoặc healthPackages
    const fallbackSpecialty = (homepage?.specialtyPackages ?? []).slice(0, 4).map((p, idx) => ({
      packageId: p.id,
      code: p.code || `SP-${p.id}`,
      name: p.name,
      price: p.price,
      durationMin: p.durationMin || 30,
      specialtyId: p.specialtyId,
      specialtyName: p.specialty?.name || "Chuyên khoa mũi nhọn",
      priority: "HIGH" as const,
      badge: idx === 0 ? "Khuyên dùng" : "Tầm soát định kỳ",
      clinicalReason:
        p.description || "Nhu cầu kiểm tra và chăm sóc sức khỏe chuyên khoa định kỳ.",
      sourceType: "POPULAR" as const,
    }));

    return fallbackSpecialty;
  }, [recommendedPackages, homepage]);

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const checkScrollability = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
      const nextLeft = scrollLeft > 10;
      const nextRight = scrollLeft < scrollWidth - clientWidth - 10;
      setCanScrollLeft((prev) => (prev !== nextLeft ? nextLeft : prev));
      setCanScrollRight((prev) => (prev !== nextRight ? nextRight : prev));
    }
  };

  useEffect(() => {
    checkScrollability();
    const el = scrollContainerRef.current;
    if (el) {
      let ticking = false;
      const onScroll = () => {
        if (!ticking) {
          window.requestAnimationFrame(() => {
            checkScrollability();
            ticking = false;
          });
          ticking = true;
        }
      };
      el.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll, { passive: true });
      return () => {
        el.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
      };
    }
  }, [displayPackages]);

  const handleScroll = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const cardWidth = 320;
      const scrollAmount = direction === "left" ? -cardWidth * 1.5 : cardWidth * 1.5;
      scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  return (
    <section className="bg-white py-14">
      <div className="container-luxury">
        {/* Header khu vực Gợi ý */}
        <div className="mb-8 flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Gợi ý chuyên khoa
            </p>
            <h2 className="mt-1 text-xl sm:text-2xl font-bold uppercase text-teal-900 tracking-wide">
              Gợi ý cho bạn
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {isAuthenticated && activeProfile
                ? `Đề xuất chuẩn y khoa dựa trên độ tuổi, tiền sử bệnh của ${activeProfile.fullName} và hành vi quan tâm gần đây.`
                : "Gợi ý các gói khám kết hợp từ hồ sơ sức khỏe và nhu cầu tìm kiếm gần đây của bạn."}
            </p>
          </div>

          {/* Right Action: Selector hồ sơ, Mũi tên điều hướng và Xem tất cả */}
          <div className="flex items-center gap-2.5 self-start md:self-end">
            {isAuthenticated && profiles.length > 0 ? (
              <div className="flex items-center gap-2">
                {/* Profile Picker Dropdown */}
                {profiles.length > 1 && (
                  <div className="relative" ref={dropdownRef}>
                    <button
                      type="button"
                      onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-white text-xs font-semibold text-slate-800 transition cursor-pointer"
                    >
                      <User className="w-3.5 h-3.5 text-emerald-700" />
                      <span className="max-w-[130px] truncate">
                        {activeProfile?.fullName}
                      </span>
                      <ChevronDown className="w-3 h-3 text-slate-400" />
                    </button>

                    {showProfileDropdown && (
                      <div className="absolute right-0 mt-1 w-56 rounded-lg border border-slate-200 bg-white p-1.5 shadow-lg z-30 space-y-0.5 animate-in fade-in">
                        <span className="px-2.5 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                          Chọn hồ sơ thành viên
                        </span>
                        {profiles.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              setActiveProfileId(p.id);
                              setShowProfileDropdown(false);
                            }}
                            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs text-left transition ${activeProfileId === p.id
                              ? "bg-emerald-50 text-emerald-900 font-bold"
                              : "text-slate-700 hover:bg-slate-50"
                              }`}
                          >
                            <span className="truncate">{p.fullName}</span>
                            {activeProfileId === p.id && (
                              <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Nút Làm mới gợi ý AI */}
                <button
                  type="button"
                  onClick={handleRefresh}
                  disabled={isRefreshing || loadingRecs}
                  title="Phân tích lại gợi ý"
                  className="p-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-white text-slate-600 hover:text-emerald-700 transition cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-emerald-700" : ""}`}
                  />
                </button>
              </div>
            ) : null}

            {/* Nút điều hướng lướt ngang (Prev / Next) */}
            {displayPackages.length > 3 && (
              <div className="hidden sm:flex items-center gap-1.5 ml-1">
                <button
                  type="button"
                  onClick={() => handleScroll("left")}
                  disabled={!canScrollLeft}
                  className="p-1.5 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition text-slate-700 cursor-pointer"
                  title="Xem trước"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleScroll("right")}
                  disabled={!canScrollRight}
                  className="p-1.5 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition text-slate-700 cursor-pointer"
                  title="Xem tiếp"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            <Link
              href="/dich-vu"
              className="font-bold text-xs text-emerald-700 hover:underline flex items-center gap-1 transition-colors ml-1"
            >
              Xem tất cả gói →
            </Link>
          </div>
        </div>

        {/* Danh sách Thẻ Gợi ý dạng lướt ngang - Chuẩn phong cách VitaCare */}
        {loadingRecs || loadingHomepage ? (
          <div className="flex gap-5 overflow-hidden">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-80 w-[280px] sm:w-[300px] shrink-0 animate-pulse rounded-lg bg-slate-100 border border-slate-200"
              />
            ))}
          </div>
        ) : displayPackages.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">
            Hiện chưa có gói khám đề xuất phù hợp tại cơ sở này. Vui lòng chọn cơ sở khác hoặc xem toàn bộ danh mục gói khám.
          </div>
        ) : (
          <div
            ref={scrollContainerRef}
            className="flex gap-5 overflow-x-auto pb-3 pt-1 snap-x snap-proximity [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          >
            {displayPackages.map((item, idx) => {
              const branch = (homepage?.branches ?? []).find((b) => b.id === selectedBranchId);
              const branchSlug = branch ? getBranchSlug(branch) : selectedBranchId;
              const specialty = (homepage?.specialties ?? []).find((s) => s.id === item.specialtyId);
              const specialtySlug = specialty ? getSpecialtySlug(specialty) : (item.specialtyId ? String(item.specialtyId) : "");
              const serviceSlug = (item as any).slug || toSlug(item.name) || item.packageId;
              const bookingUrl = `/dat-lich?type=specialty&specialty=${specialtySlug}&service=${serviceSlug}${branchSlug ? `&branch=${branchSlug}` : ""
                }`;
              const clinicalText = formatClinicalReason(item.clinicalReason);

              // Render nhãn theo nguồn gợi ý (Hồ sơ AI / Khuyến nghị lâm sàng)
              const renderBadge = () => {
                if (item.sourceType === "PROFILE_AI" || idx === 0) {
                  return (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[10.5px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200/90 shadow-2xs">
                      {item.badge || "Khuyến nghị cá nhân"}
                    </span>
                  );
                }
                if (item.badge) {
                  return (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10.5px] font-medium bg-white/95 text-slate-700 shadow-2xs border border-slate-200/80">
                      {item.badge}
                    </span>
                  );
                }
                return (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10.5px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-100">
                    Đề xuất y khoa
                  </span>
                );
              };

              const renderSourceHint = () => {
                if (item.sourceType === "PROFILE_AI") return "Dựa trên hồ sơ bệnh án cá nhân (AI)";
                if (item.sourceType === "SEARCH_INTENT") return "Phù hợp với triệu chứng tìm kiếm gần đây";
                if (item.sourceType === "DROP_OFF") return "Gói khám bạn từng quan tâm đặt lịch";
                if (item.sourceType === "RECENT_VIEW") return "Dựa trên chuyên khoa bạn vừa xem nhiều";
                return "Dựa trên khuyến nghị hội đồng y khoa VitaCare";
              };

              const detailUrl = `/dich-vu/${serviceSlug}`;

              return (
                <article
                  key={item.packageId}
                  className="w-[280px] sm:w-[305px] md:w-[315px] shrink-0 snap-start flex flex-col rounded-lg border border-slate-200/90 bg-white overflow-hidden shadow-2xs transition-shadow transition-colors duration-200 hover:border-slate-300 hover:shadow-md group"
                >
                  {/* Top Image: Chiếm tỉ lệ 4/10 card & dẫn tới trang chi tiết */}
                  <Link
                    href={detailUrl}
                    className="h-36 sm:h-38 w-full overflow-hidden bg-slate-100 relative block cursor-pointer"
                  >
                    <img
                      src={getRecommendationImage(item.name, item.specialtyName)}
                      alt={item.name}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />

                    {/* 1 Nhãn phân loại duy nhất ở góc trên bên phải */}
                    <div className="absolute top-2.5 right-2.5 pointer-events-none z-10 transition-opacity duration-200 group-hover:opacity-0">
                      {renderBadge()}
                    </div>

                    {/* HOVER OVERLAY: Hiển thị lý do phù hợp khi hover chuột hoặc chạm trên mobile */}
                    <div
                      className={`absolute inset-0 z-20 bg-slate-900/95 p-3.5 flex flex-col justify-between text-white transition-opacity duration-200 ${activeReasonId === item.packageId
                        ? "opacity-100 pointer-events-auto"
                        : "opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto"
                        }`}
                    >
                      <div className="overflow-y-auto pr-1">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200 mb-1.5">
                          <Stethoscope className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>Chỉ định phù hợp:</span>
                        </div>
                        <p className="text-xs text-slate-200 leading-relaxed font-normal select-none">
                          {clinicalText}
                        </p>
                      </div>
                      <div className="text-[10.5px] text-slate-400 font-medium flex items-center gap-1 pt-1.5 border-t border-slate-800 shrink-0">
                        <span>{renderSourceHint()}</span>
                      </div>
                    </div>
                  </Link>

                  {/* Nội dung thông tin gói */}
                  <div className="flex flex-1 flex-col p-3.5 sm:p-4 justify-between">
                    <div>
                      <span className="text-[10.5px] font-bold uppercase tracking-wider text-emerald-700">
                        {item.specialtyName}
                      </span>
                      <Link href={detailUrl} className="block cursor-pointer">
                        <h3 className="mt-0.5 text-sm sm:text-[15px] font-bold text-slate-900 line-clamp-2 leading-snug hover:text-emerald-700 transition">
                          {item.name}
                        </h3>
                      </Link>
                      <p className="mt-1.5 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                        Gói khám chuyên sâu được hệ thống đề xuất dựa trên tiền sử sức khỏe và chỉ định y khoa.
                      </p>
                    </div>

                    {/* Footer: Giá & 2 Nút (Lý do chọn -> Trang chi tiết & Đặt khám ngay) */}
                    <div className="mt-3 pt-2.5 border-t border-slate-100">
                      <div className="flex items-baseline justify-between mb-2">
                        <span className="text-[11px] font-medium text-slate-400">Chi phí trọn gói</span>
                        <span className="text-base font-extrabold text-slate-900 tracking-tight">
                          {Number(item.price).toLocaleString("vi-VN")} đ
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Link
                          href={detailUrl}
                          className="flex-1 py-2 text-center text-xs font-semibold rounded bg-slate-100 text-slate-700 hover:bg-slate-200 transition cursor-pointer"
                        >
                          Lý do chọn
                        </Link>
                        <Button
                          href={bookingUrl}
                          size="sm"
                          variant="primary"
                          className="flex-1 py-2 text-xs font-bold rounded"
                        >
                          Đặt khám ngay
                        </Button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
