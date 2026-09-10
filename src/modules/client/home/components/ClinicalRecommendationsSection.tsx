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
  ChevronUp,
  Clock,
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
  const [showAll, setShowAll] = useState(false);
  const [recommendedPackages, setRecommendedPackages] = useState<RecommendedPackageItem[]>([]);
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
  // Trả về TOÀN BỘ danh sách - giao diện sẽ tự cắt 4 card đầu và cho phép expand
  const displayPackages = useMemo(() => {
    if (recommendedPackages.length > 0) {
      return recommendedPackages; // Không slice - trả toàn bộ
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
          <>
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
{(showAll ? displayPackages : displayPackages.slice(0, 4)).map((item, idx) => {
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
                    className="flex min-h-[380px] flex-col rounded-xl border border-slate-200/90 bg-white overflow-hidden shadow-2xs transition-all duration-200 group hover:border-slate-300 hover:shadow-md"
                  >
                    {/* Ảnh đầu thẻ & Lớp phủ hiển thị lý do phù hợp khi hover */}
                    <div
                      className="h-40 w-full overflow-hidden bg-slate-100 relative cursor-pointer"
                      onClick={() =>
                        setActiveReasonId((prev) => (prev === item.packageId ? null : item.packageId))
                      }
                    >
                      <img
                        src={getRecommendationImage(item.name, item.specialtyName)}
                        alt={item.name}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />

                      {/* 1 Nhãn phân loại duy nhất ở góc trên bên phải */}
                      <div className="absolute top-2.5 right-2.5 pointer-events-none z-10 transition-opacity duration-200 group-hover:opacity-0">
                        {isHeroCard ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200/80 shadow-2xs">
                            Ưu tiên khám sớm
                          </span>
                        ) : item.badge ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-medium bg-white/95 text-slate-700 backdrop-blur-xs shadow-2xs border border-slate-200/80">
                            {item.badge}
                          </span>
                        ) : null}
                      </div>

                      {/* HOVER OVERLAY: Hiển thị lý do phù hợp khi hover chuột hoặc chạm trên mobile */}
                      <div
                        className={`absolute inset-0 z-20 bg-slate-900/90 backdrop-blur-[2px] p-3.5 flex flex-col justify-between text-white transition-all duration-300 ${
                          activeReasonId === item.packageId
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
                          <span>💡 Dựa trên hồ sơ bệnh án cá nhân</span>
                        </div>
                      </div>
                    </div>

                    {/* Dải thông tin Meta Ribbon đồng bộ với ServicePackageCard */}
                    <div className="border-b border-slate-200 bg-slate-50 px-4 py-2 text-xs flex justify-between items-center text-slate-500 font-medium">
                      <span className="text-slate-600 font-medium flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        {item.durationMin || 30} phút
                      </span>
                      <span className="font-bold text-slate-900">
                        {Number(item.price).toLocaleString("vi-VN")} đ
                      </span>
                    </div>

                    {/* Nội dung thông tin gói */}
                    <div className="flex flex-1 flex-col p-4 justify-between">
                      <div>
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                          {item.specialtyName}
                        </span>
                        <h3 className="mt-1 text-sm sm:text-base font-bold text-slate-900 line-clamp-2 leading-snug group-hover:text-emerald-700 transition-colors min-h-[44px]">
                          {item.name}
                        </h3>
                        <p className="mt-2 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                          Gói khám chuyên sâu được hệ thống đề xuất dựa trên tiền sử sức khỏe và chỉ định y khoa.
                        </p>
                      </div>

                      {/* Nút Đặt khám ngay */}
                      <div className="mt-4 pt-3 border-t border-slate-100">
                        <Button href={bookingUrl} fullWidth variant="soft-emerald">
                          Đặt khám ngay
                        </Button>
                      </div>
                    </div>
                  </article>
                  );
                })}
            </div>

            {/* Nút Xem đầy đủ / Thu gọn — chỉ hiện khi có > 4 gói */}
            {displayPackages.length > 4 && (
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAll((prev) => !prev)}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-emerald-200 bg-emerald-50 text-emerald-800 text-sm font-semibold hover:bg-emerald-100 hover:border-emerald-300 transition-all duration-200 cursor-pointer shadow-xs"
                >
                  {showAll ? (
                    <>
                      <ChevronUp className="w-4 h-4" />
                      Thu gọn
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-4 h-4" />
                      Xem đầy đủ ({displayPackages.length} gói khám)
                    </>
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
