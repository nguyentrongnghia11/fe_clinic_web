"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import { Button } from "@/modules/client/common/components/ui";
import { toSlug } from "@/common/utils/slug";
import { packageBookingHref } from "@/modules/client/booking/utils/bookingHelpers";
import { searchAnalytics } from "@/common/utils/searchAnalytics";
import type { RecommendedPackageItem } from "../models/recommendation.model";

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

export interface RecommendationPackageCardItem extends RecommendedPackageItem {
  profileMatches?: Array<{
    profileId: string;
    profileName: string;
    clinicalReason: string;
    trackingToken?: string;
    position: number;
  }>;
}

const getTrackingReceipts = (item: RecommendationPackageCardItem, trackingToken: string | undefined, position: number) => {
  if (item.profileMatches?.length) {
    return item.profileMatches.flatMap(match => match.trackingToken
      ? [{ token: match.trackingToken, position: match.position }] : []);
  }
  return trackingToken ? [{ token: trackingToken, position }] : [];
};

interface RecommendationPackagesSectionProps {
  id: string;
  title: string;
  description: string;
  packages: RecommendationPackageCardItem[];
  trackingToken?: string;
  loading?: boolean;
  error?: boolean;
  onRetry?: () => void;
  showHeaderControls?: boolean;
  actions?: ReactNode;
  emptyState: ReactNode;
  tone?: "white" | "subtle";
}

export default function RecommendationPackagesSection({
  id, title, description, packages, trackingToken, loading = false, error = false, onRetry, actions, emptyState, tone = "white", showHeaderControls = true,
}: RecommendationPackagesSectionProps) {
  const carouselRef = useRef<HTMLDivElement>(null);
  const closeReasonRef = useRef<HTMLButtonElement>(null);
  const [openReasonId, setOpenReasonId] = useState<string | null>(null);
  const drag = useRef({ active: false, moved: false, x: 0, scrollLeft: 0 });
  const packageSignature = packages.map(item => item.packageId).join(',');

  useEffect(() => {
    setOpenReasonId(null);
    const carousel = carouselRef.current;
    if (!carousel) return;
    carousel.scrollLeft = 0;
  }, [packageSignature, loading, error]);

  useEffect(() => {
    const carousel = carouselRef.current;
    if (!carousel || loading || typeof IntersectionObserver === "undefined") return;
    const itemsById = new Map(packages.map(item => [item.packageId, item]));
    const seen = new Set<string>();
    const observer = new IntersectionObserver(entries => {
      if (document.visibilityState === "hidden") return;
      for (const entry of entries) {
        const card = entry.target as HTMLElement;
        const packageId = card.dataset.packageId;
        if (!entry.isIntersecting || entry.intersectionRatio < 0.5 || !packageId || seen.has(packageId)) continue;
        seen.add(packageId);
        const item = itemsById.get(packageId);
        if (!item) continue;
        for (const receipt of getTrackingReceipts(item, trackingToken, Number(card.dataset.position))) {
          void searchAnalytics.recommendation("RECOMMEND_IMPRESSION", receipt.token, packageId, receipt.position).catch(() => {});
        }
      }
    }, { threshold: [0.5] });
    const cards = carousel.querySelectorAll<HTMLElement>("[data-package-id]");
    cards.forEach(card => observer.observe(card));
    const onVisible = () => {
      if (document.visibilityState === "visible") cards.forEach(card => { observer.unobserve(card); observer.observe(card); });
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", onVisible); };
  }, [trackingToken, packages, loading]);

  const scroll = (direction: number) => {
    const carousel = carouselRef.current;
    const card = carousel?.querySelector<HTMLElement>("article");
    if (!carousel || !card) return;
    const distance = card.getBoundingClientRect().width + (parseFloat(getComputedStyle(carousel).columnGap) || 0);
    carousel.scrollBy({ left: direction * distance, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };
  const closeReason = (packageId: string) => {
    setOpenReasonId(null);
    requestAnimationFrame(() => document.getElementById(`${id}-${packageId}-trigger`)?.focus());
  };
  const focusStyle = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700";

  return (
    <section id={id} aria-labelledby={`${id}-title`} aria-busy={loading}
      className={`${tone === "subtle" ? "bg-slate-50" : "bg-white"} scroll-mt-24 py-12 sm:py-14`}>
      <div className="container-luxury">
        <div className="mb-7 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <h2 id={`${id}-title`} className="text-xl font-bold text-teal-900 sm:text-2xl">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {showHeaderControls && actions}
            {!loading && packages.length > 1 && <div className="flex gap-2" aria-label="Điều hướng gói gợi ý">
              <button type="button" aria-label="Xem gói trước" onClick={() => scroll(-1)} className={`grid h-10 w-10 place-items-center rounded-full border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 ${focusStyle}`}><ChevronLeft className="h-4 w-4" /></button>
              <button type="button" aria-label="Xem gói tiếp theo" onClick={() => scroll(1)} className={`grid h-10 w-10 place-items-center rounded-full border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 ${focusStyle}`}><ChevronRight className="h-4 w-4" /></button>
            </div>}
            <Link href="/dich-vu" className={`inline-flex min-h-10 items-center gap-2 rounded-lg text-xs font-bold text-slate-900 hover:underline ${focusStyle}`}>
              Xem tất cả gói <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
        {loading ? (
          <div role="status" className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <span className="sr-only">Đang tải {title.toLowerCase()}</span>
            {[0, 1, 2, 3].map(index => <div key={index} aria-hidden="true" className="h-80 rounded-xl bg-slate-200 motion-safe:animate-pulse" />)}
          </div>
        ) : error ? (
          <div role="alert" className="rounded-xl border border-slate-300 bg-white p-6 text-sm text-slate-600">
            <p>Chưa thể tải {title.toLowerCase()}. Vui lòng thử lại.</p>
            <button type="button" onClick={onRetry} className={`mt-3 min-h-10 cursor-pointer rounded-lg border border-emerald-300 px-4 font-semibold text-emerald-700 hover:bg-emerald-50 ${focusStyle}`}>Thử lại</button>
          </div>
        ) : !packages.length ? (
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm leading-6 text-slate-600">{emptyState}</div>
        ) : (
          <div ref={carouselRef} id={`${id}-packages`} tabIndex={0} aria-label={`Danh sách ${title.toLowerCase()}`}
            onPointerDown={event => {
              if (event.pointerType !== 'mouse' || event.button !== 0 || (event.target as HTMLElement).closest('button, input, select, textarea')) return;
              drag.current = { active: true, moved: false, x: event.clientX, scrollLeft: event.currentTarget.scrollLeft };
            }}
            onPointerMove={event => {
              if (!drag.current.active) return;
              const delta = event.clientX - drag.current.x;
              if (Math.abs(delta) > 6) {
                drag.current.moved = true;
                event.currentTarget.setPointerCapture(event.pointerId);
                event.currentTarget.scrollLeft = drag.current.scrollLeft - delta;
              }
            }}
            onPointerUp={() => { drag.current.active = false; }}
            onPointerCancel={() => { drag.current.active = false; drag.current.moved = false; }}
            onClickCapture={event => {
              if (drag.current.moved) { event.preventDefault(); event.stopPropagation(); drag.current.moved = false; }
            }}
            onDragStart={event => event.preventDefault()}
            onKeyDown={event => {
              if (event.target !== event.currentTarget) return;
              if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
                event.preventDefault();
                scroll(event.key === "ArrowLeft" ? -1 : 1);
              }
            }}
            className={`grid w-full min-w-0 max-w-full auto-cols-[85%] grid-flow-col gap-5 overflow-x-auto overscroll-x-contain pb-4 sm:auto-cols-[calc((100%_-_20px)/2)] lg:auto-cols-[calc((100%_-_60px)/4)] snap-x snap-proximity cursor-grab active:cursor-grabbing [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden ${focusStyle}`}>
            {packages.map((item, index) => {
              const packageIdentifier = item.slug || item.packageId;
              const detailUrl = `/dich-vu/${item.slug || toSlug(item.name) || item.packageId}`;
              const methodCode = !item.specialtyId
                ? "HEALTH_PACKAGE"
                : /ngoài giờ/i.test(item.name)
                  ? "AFTER_HOURS"
                  : "SPECIALTY_EXAM";
              const bookingUrl = packageBookingHref(
                methodCode,
                packageIdentifier,
                undefined,
                item.specialtyId != null ? String(item.specialtyId) : undefined,
              );
              const reasonOpen = openReasonId === item.packageId;
              const reasonId = `${id}-${item.packageId}`;
              const clinicalReason = item.profileMatches?.length
                ? item.profileMatches.map(match => `${match.profileName}: ${formatClinicalReason(match.clinicalReason)}`).join("\n\n")
                : formatClinicalReason(item.clinicalReason);
              return (
                <article key={item.packageId} data-package-id={item.packageId} data-position={index + 1}
                  onClickCapture={event => {
                    if (!(event.target as HTMLElement).closest("a")) return;
                    for (const receipt of getTrackingReceipts(item, trackingToken, index + 1)) {
                      void searchAnalytics.recommendation("RECOMMEND_CLICK", receipt.token, item.packageId, receipt.position).catch(() => {});
                    }
                  }}
                  onKeyDown={event => { if (reasonOpen && event.key === "Escape") { event.preventDefault(); closeReason(item.packageId); } }}
                  className="relative flex min-w-0 snap-start flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <div inert={reasonOpen} className="flex flex-1 flex-col">
                    <Link href={detailUrl} tabIndex={reasonOpen ? -1 : undefined} className={`relative block h-36 overflow-hidden bg-slate-100 ${focusStyle}`}>
                      <img src={getRecommendationImage(item.name, item.specialtyName)} alt={item.name} loading="lazy" className="h-full w-full object-cover" />
                      {item.profileMatches?.length ? (
                        <div className="absolute left-3 right-3 top-3 flex flex-col items-end gap-1" aria-label="Hồ sơ phù hợp">
                          {item.profileMatches.map(match => (
                            <span key={match.profileId} title={`Phù hợp với ${match.profileName}`} className="max-w-full truncate rounded-md bg-white px-2 py-1 text-xs font-medium text-emerald-800">
                              Phù hợp với {match.profileName}
                            </span>
                          ))}
                        </div>
                      ) : <span className="absolute right-3 top-3 rounded-md bg-white px-2 py-1 text-xs font-medium text-slate-700">{item.badge || "Theo hồ sơ"}</span>}
                    </Link>
                    <div className="flex flex-1 flex-col p-4">
                      <p className="text-xs font-semibold text-emerald-700">{item.specialtyName}</p>
                      <Link href={detailUrl} className={`mt-1 rounded-lg ${focusStyle}`}>
                        <h3 className="line-clamp-2 text-base font-bold leading-6 text-slate-900 hover:text-emerald-700">{item.name}</h3>
                      </Link>
                      <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-600">{clinicalReason}</p>
                      <div className="mt-auto pt-5">
                        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 border-t border-slate-100 pt-3">
                          <span className="text-xs text-slate-600">Chi phí trọn gói</span>
                          <span className="text-base font-bold tabular-nums text-slate-900">{Number(item.price).toLocaleString("vi-VN")} đ</span>
                        </div>
                        <div className="flex gap-2">
                          <button type="button" id={`${reasonId}-trigger`} aria-expanded={reasonOpen} aria-controls={`${reasonId}-reason`}
                            onClick={() => { setOpenReasonId(item.packageId); requestAnimationFrame(() => closeReasonRef.current?.focus()); }}
                            className={`min-h-10 flex-1 cursor-pointer rounded-lg bg-slate-100 px-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 ${focusStyle}`}>Lý do gợi ý</button>
                          <Button href={bookingUrl} size="sm" variant="primary" className="min-h-10 flex-1 rounded-lg text-xs font-bold">Đặt khám ngay</Button>
                        </div>
                      </div>
                    </div>
                  </div>
                  {reasonOpen && (
                    <div id={`${reasonId}-reason`} role="region" aria-labelledby={`${reasonId}-title`} className="absolute inset-0 z-10 flex flex-col bg-emerald-50 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <h3 id={`${reasonId}-title`} className="font-semibold text-emerald-900">Lý do gợi ý</h3>
                        <button type="button" ref={closeReasonRef} onClick={() => closeReason(item.packageId)} aria-label="Đóng lý do gợi ý"
                          className={`inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-emerald-800 hover:bg-emerald-100 ${focusStyle}`}><X className="h-4 w-4" /></button>
                      </div>
                      <p className="mt-3 min-h-0 flex-1 overflow-y-auto whitespace-pre-line break-words text-sm leading-6 text-emerald-950 [scrollbar-width:thin]">{clinicalReason}</p>
                      <Button href={bookingUrl} size="sm" variant="primary" className="mt-4 min-h-10 w-full rounded-lg text-xs font-bold">Đặt khám ngay</Button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
