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
  Clock,
  RefreshCw,
  User,
  Check,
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

export default function ClinicalRecommendationsSection({
  homepage,
  selectedBranchId,
  loadingHomepage,
}: ClinicalRecommendationsSectionProps) {
  const { isAuthenticated } = useAuth();
  const [profiles, setProfiles] = useState<PatientProfile[]>([]);
  const [activeProfileId, setActiveProfileId] = useState<string>("");
  const [recommendedPackages, setRecommendedPackages] = useState<RecommendedPackageItem[]>([]);
  const [loadingRecs, setLoadingRecs] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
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

  // 2. Tải gợi ý cá nhân hóa cho hồ sơ đang chọn
  useEffect(() => {
    if (!isAuthenticated || !activeProfileId) return;

    let isMounted = true;
    setLoadingRecs(true);

    recommendationService
      .getProfileRecommendations(activeProfileId, selectedBranchId)
      .then((res) => {
        if (!isMounted) return;
        if (res && Array.isArray(res.packages) && res.packages.length > 0) {
          setRecommendedPackages(res.packages);
        } else {
          setRecommendedPackages([]);
        }
      })
      .catch((err) => {
        console.warn("Failed to load recommendations:", err);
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

  // 4. Danh sách hiển thị: Ưu tiên gói AI gợi ý, nếu không có thì lấy gói tiêu biểu từ homepage
  const displayPackages = useMemo(() => {
    if (recommendedPackages.length > 0) {
      return recommendedPackages.slice(0, 4);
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
    }));

    return fallbackSpecialty;
  }, [recommendedPackages, homepage]);

  return (
    <section className="bg-white py-14">
      <div className="container-luxury">
        {/* Header khu vực Gợi ý */}
        <div className="mb-8 flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Chăm sóc cá nhân hóa
            </p>
            <h2 className="mt-1 text-xl sm:text-2xl font-bold uppercase text-teal-900 tracking-wide">
              Gói khám đề xuất dành cho bạn
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Phân tích theo hồ sơ y khoa, độ tuổi và nhu cầu chăm sóc sức khỏe chủ động.
            </p>
          </div>

          {/* Right Action: Selector hồ sơ hoặc Xem tất cả */}
          <div className="flex items-center gap-2.5 self-start md:self-end">
            {isAuthenticated && profiles.length > 0 ? (
              <div className="flex items-center gap-2">
                {/* Profile Picker Dropdown */}
                {profiles.length > 1 && (
                  <div className="relative" ref={dropdownRef}>
                    <button
                      type="button"
                      onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white text-xs font-semibold text-slate-800 transition cursor-pointer"
                    >
                      <User className="w-3.5 h-3.5 text-emerald-700" />
                      <span className="max-w-[130px] truncate">
                        {activeProfile?.fullName}
                      </span>
                      <ChevronDown className="w-3 h-3 text-slate-400" />
                    </button>

                    {showProfileDropdown && (
                      <div className="absolute right-0 mt-1 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg z-30 space-y-0.5 animate-in fade-in">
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
                  className="p-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white text-slate-600 hover:text-emerald-700 transition cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-emerald-700" : ""}`}
                  />
                </button>
              </div>
            ) : !isAuthenticated ? (
              <Link
                href="/login"
                className="text-xs font-semibold text-emerald-700 hover:underline inline-flex items-center gap-1"
              >
                Đăng nhập để cá nhân hóa →
              </Link>
            ) : null}

            <Link
              href="/dich-vu#health-packages"
              className="text-xs font-bold text-emerald-700 hover:underline flex items-center gap-1 transition-colors ml-1"
            >
              Xem tất cả gói →
            </Link>
          </div>
        </div>

        {/* Danh sách Thẻ Gợi ý - Chuẩn phong cách VitaCare */}
        {loadingRecs || loadingHomepage ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-80 animate-pulse rounded-xl bg-slate-100 border border-slate-300"
              />
            ))}
          </div>
        ) : displayPackages.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">
            Hiện chưa có gói khám đề xuất phù hợp tại cơ sở này. Vui lòng chọn cơ sở khác hoặc xem toàn bộ danh mục gói khám.
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {displayPackages.map((item, idx) => {
              const branch = (homepage?.branches ?? []).find((b) => b.id === selectedBranchId);
              const branchSlug = branch ? getBranchSlug(branch) : selectedBranchId;
              const specialty = (homepage?.specialties ?? []).find((s) => s.id === item.specialtyId);
              const specialtySlug = specialty ? getSpecialtySlug(specialty) : (item.specialtyId ? String(item.specialtyId) : "");
              const serviceSlug = (item as any).slug || toSlug(item.name) || item.packageId;
              const bookingUrl = `/dat-lich?type=specialty&specialty=${specialtySlug}&service=${serviceSlug}${
                branchSlug ? `&branch=${branchSlug}` : ""
              }`;
              const isHeroCard = idx === 0;
              const clinicalText = formatClinicalReason(item.clinicalReason);

              return (
                <article
                  key={item.packageId}
                  className={`flex min-h-[370px] flex-col justify-between rounded-xl p-5 shadow-xs hover:shadow-md transition-all duration-200 group ${
                    isHeroCard
                      ? "border border-emerald-300/90 bg-white hover:border-emerald-500"
                      : "border border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div>
                    {/* Header: Chuyên khoa & Nhãn phân loại lâm sàng */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 truncate max-w-[160px]">
                        {item.specialtyName}
                      </span>

                      {isHeroCard ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200/80 shrink-0">
                          Ưu tiên khám sớm
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-600 border border-slate-200/80 shrink-0">
                          {item.badge || "Theo dõi định kỳ"}
                        </span>
                      )}
                    </div>

                    {/* Tên dịch vụ / Gói khám */}
                    <h3 className="mt-2.5 text-sm sm:text-base font-bold text-slate-900 leading-snug line-clamp-2 min-h-[44px] group-hover:text-emerald-700 transition-colors">
                      {item.name}
                    </h3>

                    {/* Khối Phù hợp với gọn gàng, tự nhiên */}
                    <div className="bg-slate-50 border border-slate-100 rounded-lg p-3 my-3 text-xs text-slate-600 leading-relaxed">
                      <span className="font-semibold text-slate-800 mr-1.5">Phù hợp với:</span>
                      <span>{clinicalText}</span>
                    </div>
                  </div>

                  {/* Phần chân thẻ: Thời lượng, Giá tiền & Nút CTA */}
                  <div className="mt-auto pt-3 border-t border-slate-100">
                    <div className="flex items-baseline justify-between mb-3">
                      <div className="flex items-center gap-1 text-xs text-slate-500 font-medium">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>{item.durationMin || 30} phút</span>
                      </div>
                      <div className="text-base sm:text-lg font-bold text-slate-900">
                        {Number(item.price).toLocaleString("vi-VN")} đ
                      </div>
                    </div>

                    {isHeroCard ? (
                      <Button
                        href={bookingUrl}
                        fullWidth
                        className="bg-emerald-600 text-white font-medium hover:bg-emerald-700 shadow-xs"
                      >
                        Đặt khám ngay
                      </Button>
                    ) : (
                      <Button
                        href={bookingUrl}
                        variant="outline"
                        fullWidth
                        className="border-slate-200 text-slate-700 bg-transparent hover:border-emerald-600 hover:text-emerald-700 hover:bg-emerald-50/40 transition-colors font-medium"
                      >
                        Đặt khám ngay
                      </Button>
                    )}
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
