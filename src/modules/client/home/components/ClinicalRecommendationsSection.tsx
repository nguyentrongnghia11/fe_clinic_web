"use client";

import { useEffect, useState, useMemo, useRef } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { getPatientProfilesAction } from "@/modules/client/booking/actions/booking.actions";
import type { PatientProfile } from "@/modules/client/booking/models/booking.model";
import {
  recommendationService,
  type RecommendedPackageItem,
} from "../services/recommendation.service";
import { searchAnalytics } from "@/common/utils/searchAnalytics";
import { getRecommendationProfile, setRecommendationProfile } from '@/common/utils/recommendationProfile';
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
import { toSlug } from "@/common/utils/slug";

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

export default function ClinicalRecommendationsSection() {
  const { isAuthenticated, user } = useAuth();
  const [profiles, setProfiles] = useState<PatientProfile[]>([]);
  const [activeProfileId, setActiveProfileId] = useState<string>("");
  const [recommendedPackages, setRecommendedPackages] = useState<RecommendedPackageItem[]>([]);
  const [isFallback, setIsFallback] = useState(false);
  const [recommendationsError, setRecommendationsError] = useState(false);
  const [trackingToken, setTrackingToken] = useState<string>();
  const [loadingRecs, setLoadingRecs] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [reload, setReload] = useState(0);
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
    if (!isAuthenticated) { setProfiles([]); setActiveProfileId(""); return; }
    setProfiles([]);
    setActiveProfileId("");

    let isMounted = true;
    getPatientProfilesAction().then((res) => {
      if (!isMounted) return;
      if (res.success && Array.isArray(res.data) && res.data.length > 0) {
        setProfiles(res.data);
        const main =
          res.data.find((p) => p.isMainProfile || p.relationshipToAccount === "SELF") ||
          res.data[0];
        const saved = getRecommendationProfile(user?.id);
        const selected = res.data.find(p => p.id === saved) || main;
        if (user?.id) setRecommendationProfile(user.id, selected.id);
        setActiveProfileId(selected.id);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, user?.id]);

  // 2. Tải danh sách đã được backend gộp từ hai nguồn độc lập.
  useEffect(() => {
    let isMounted = true;
    setLoadingRecs(true);
    setIsFallback(false);
    setRecommendationsError(false);
    setRecommendedPackages([]);
    setTrackingToken(undefined);

    recommendationService
      .getHomeRecommendations({
        profileId: isAuthenticated && activeProfileId ? activeProfileId : undefined,
      })
      .then((res) => {
        if (!isMounted) return;
        setTrackingToken(res?.trackingToken);
        setIsFallback(res?.source === 'FALLBACK');
        if (res && Array.isArray(res.packages) && res.packages.length > 0) {
          setRecommendedPackages(res.packages);
        } else {
          setRecommendedPackages([]);
        }
      })
      .catch((err) => {
        console.warn("Failed to load clinical recommendations:", err);
        if (isMounted) {
          setRecommendedPackages([]);
          setRecommendationsError(true);
        }
      })
      .finally(() => {
        if (isMounted) setLoadingRecs(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, user?.id, activeProfileId, reload]);

  // 3. Làm mới gợi ý bằng AI
  const handleRefresh = async () => {
    if (!activeProfileId || isRefreshing) return;
    try {
      setIsRefreshing(true);
      await recommendationService.refreshProfileRecommendations(activeProfileId);
      setReload(value => value + 1);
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

  // Keep the personal ranking's actual size; never pad from the public catalog.
  const displayPackages = recommendedPackages;

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!trackingToken || loadingRecs || !scrollContainerRef.current || typeof IntersectionObserver === 'undefined') return;
    const seen = new Set<string>();
    const record = (element: HTMLElement) => {
      const packageId = element.dataset.packageId;
      if (!packageId || seen.has(packageId)) return;
      seen.add(packageId);
      void searchAnalytics.recommendation('RECOMMEND_IMPRESSION', trackingToken, packageId, Number(element.dataset.position)).catch(() => {});
    };
    const observer = new IntersectionObserver(entries => {
      if (document.visibilityState === 'hidden') return;
      for (const entry of entries) if (entry.isIntersecting && entry.intersectionRatio >= 0.5) record(entry.target as HTMLElement);
    }, { threshold: [0.5] });
    const cards = scrollContainerRef.current.querySelectorAll<HTMLElement>('[data-package-id]');
    cards.forEach(card => observer.observe(card));
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        cards.forEach(card => { observer.unobserve(card); observer.observe(card); });
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', onVisible); };
  }, [trackingToken, loadingRecs, displayPackages]);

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
      const container = scrollContainerRef.current;
      const card = container.querySelector<HTMLElement>("[data-package-id]");
      if (!card) return;
      const gap = parseFloat(window.getComputedStyle(container).columnGap) || 0;
      const cardWidth = card.getBoundingClientRect().width + gap;
      const scrollAmount = direction === "left" ? -cardWidth : cardWidth;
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
              {isAuthenticated ? "Gợi ý chuyên khoa" : "Khám phá dịch vụ"}
            </p>
            <h2 className="mt-1 text-xl sm:text-2xl font-bold uppercase text-teal-900 tracking-wide">
              {isAuthenticated ? "Gợi ý cho bạn" : "Gói khám nổi bật"}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {isAuthenticated && isFallback && displayPackages.length === 0
                ? "Chưa có gợi ý phù hợp với hồ sơ hoặc quan tâm gần đây của bạn."
                : !isAuthenticated || isFallback
                ? "Khám phá các gói khám nổi bật và được khám nhiều tại VitaCare Clinic."
                : isAuthenticated && activeProfile
                ? `Gợi ý theo hồ sơ sức khỏe của ${activeProfile.fullName} và quan tâm gần đây của tài khoản. Nhãn trên mỗi gói cho biết nguồn gợi ý.`
                : "Khám phá các gói khám phù hợp với nhu cầu của bạn."}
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
                              if (user?.id) setRecommendationProfile(user.id, p.id);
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
        {loadingRecs ? (
          <div className="grid auto-cols-[100%] sm:auto-cols-[calc((100%-20px)/2)] lg:auto-cols-[calc((100%-60px)/4)] grid-flow-col gap-5 overflow-hidden">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-80 min-w-0 animate-pulse rounded-lg bg-slate-100 border border-slate-200"
              />
            ))}
          </div>
        ) : recommendationsError ? (
          <div className="rounded-lg border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">
            <p>Không thể tải gợi ý lúc này.</p>
            <button type="button" onClick={() => setReload(value => value + 1)} className="mt-3 rounded-lg border border-emerald-200 px-4 py-2 font-semibold text-emerald-700 cursor-pointer">
              Thử lại
            </button>
          </div>
        ) : displayPackages.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">
            Hiện chưa có gói khám gợi ý phù hợp. Bạn có thể xem toàn bộ danh mục gói khám.
          </div>
        ) : (
          <div
            ref={scrollContainerRef}
            className="grid auto-cols-[100%] sm:auto-cols-[calc((100%-20px)/2)] lg:auto-cols-[calc((100%-60px)/4)] grid-flow-col gap-5 overflow-x-auto pb-3 pt-1 snap-x snap-proximity [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          >
            {displayPackages.map((item, index) => {
              const serviceSlug = item.slug || toSlug(item.name) || item.packageId;
              const bookingUrl = `/dich-vu/${serviceSlug}`;
              const clinicalText = formatClinicalReason(item.clinicalReason);

              // Render nhãn theo nguồn gợi ý (Hồ sơ AI / Khuyến nghị lâm sàng)
              const renderBadge = () => {
                if (item.sourceType === "PROFILE_AI" || item.sourceType === "BOTH") {
                  return (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[10.5px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200/90 shadow-2xs">
                      {item.sourceType === "BOTH" ? "Theo hồ sơ + quan tâm tài khoản" : "Theo hồ sơ sức khỏe"}
                    </span>
                  );
                }
                if (item.badge) {
                  return (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10.5px] font-medium bg-white/95 text-slate-700 shadow-2xs border border-slate-200/80">
                      {item.sourceType === "POPULAR" ? item.badge : "Từ quan tâm của tài khoản"}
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
                if (item.sourceType === "BOTH") return "Theo hồ sơ sức khỏe và quan tâm gần đây của tài khoản";
                if (item.sourceType === "PROFILE_AI") return "Dựa trên hồ sơ sức khỏe";
                if (item.sourceType === "SEARCH_INTENT") return "Liên quan đến tìm kiếm gần đây của tài khoản";
                if (item.sourceType === "DROP_OFF") return "Tài khoản từng bắt đầu đặt gói khám này";
                if (item.sourceType === "RECENT_VIEW") return "Tài khoản đã xem gói khám này gần đây";
                if (item.sourceType === "SPECIALTY_INTEREST") return "Gói khác thuộc chuyên khoa tài khoản quan tâm";
                if (item.sourceType === "POPULAR" && item.badge === "Gói khám nổi bật") return "Gói khám nổi bật được VitaCare Clinic lựa chọn";
                if (item.sourceType === "POPULAR" && item.badge === "Được khám nhiều") return "Được khám nhiều trong 90 ngày gần nhất";
                return "Gói khám đang được cung cấp";
              };

              const detailUrl = `/dich-vu/${serviceSlug}`;

              return (
                <article
                  key={item.packageId}
                  data-package-id={item.packageId}
                  data-position={index + 1}
                  onClickCapture={(event) => {
                    if (!trackingToken || !(event.target as HTMLElement).closest('a')) return;
                    void searchAnalytics.recommendation('RECOMMEND_CLICK', trackingToken, item.packageId, index + 1).catch(() => {});
                  }}
                  className="min-w-0 snap-start flex flex-col rounded-lg border border-slate-200/90 bg-white overflow-hidden shadow-2xs transition-shadow transition-colors duration-200 hover:border-slate-300 hover:shadow-md group"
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
                      className="absolute inset-0 z-20 bg-slate-900/95 p-3.5 flex flex-col justify-between text-white transition-opacity duration-200 opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto"
                    >
                      <div className="overflow-y-auto pr-1">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200 mb-1.5">
                          <Stethoscope className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>Lý do gợi ý:</span>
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
                        {renderSourceHint()}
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
