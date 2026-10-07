"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useBehaviorTracker } from "@/common/hooks/useBehaviorTracker";
import { getBranchSlug, getServicePackageSlug, toSlug } from "@/common/utils/slug";
import type { HomepageData } from "@/modules/client/directory/types/directory.types";
import ServicePackageCard from "./ServicePackageCard";
import { ShieldCheck, Clock, Trash2 } from "lucide-react";

interface ExploreHealthPackagesSectionProps {
  homepage?: HomepageData | null;
  loadingHomepage?: boolean;
  selectedBranchId?: string;
}

export default function ExploreHealthPackagesSection({
  homepage,
  loadingHomepage,
  selectedBranchId,
}: ExploreHealthPackagesSectionProps) {
  const [activeTab, setActiveTab] = useState<"general" | "recent">("general");
  const { recentlyViewed, clearRecentlyViewed } = useBehaviorTracker();

  const generalPackages = (homepage?.healthPackages ?? []).slice(0, 4);

  return (
    <section className="bg-white py-14 border-t border-slate-200/80">
      <div className="container-luxury">
        {/* Header Khối 3 */}
        <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold uppercase text-teal-900 tracking-wide">
              Gói khám nổi bật
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Các gói khám tổng quát định kỳ và các gói khám bạn quan tâm gần đây tại hệ thống VitaCare Clinic.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {activeTab === "recent" && recentlyViewed && recentlyViewed.length > 0 && (
              <button
                type="button"
                onClick={clearRecentlyViewed}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-rose-600 transition cursor-pointer px-2.5 py-1.5 rounded hover:bg-slate-50 border border-slate-200 shadow-2xs"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Xóa lịch sử</span>
              </button>
            )}

            <Link
              href="/dich-vu"
              className="text-xs font-bold text-slate-900 hover:text-black hover:underline"
            >
              Xem tất cả gói →
            </Link>
          </div>
        </div>

        {/* Tabs chuyển đổi: "Tổng quát" | "Xem gần đây" */}
        <div className="flex items-center gap-2 mb-6">
          <button
            type="button"
            onClick={() => setActiveTab("general")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer border ${
              activeTab === "general"
                ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <ShieldCheck className={`w-3.5 h-3.5 ${activeTab === "general" ? "text-slate-300" : "text-slate-400"}`} />
            <span>Tổng quát</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("recent")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer border ${
              activeTab === "recent"
                ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <Clock className={`w-3.5 h-3.5 ${activeTab === "recent" ? "text-slate-300" : "text-slate-400"}`} />
            <span>
              Xem gần đây {recentlyViewed?.length ? `(${recentlyViewed.length})` : ""}
            </span>
          </button>
        </div>

        {/* Tab 1: Tổng quát */}
        {activeTab === "general" && (
          <div>
            {loadingHomepage ? (
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
                {[1, 2, 3, 4].map((item) => (
                  <div
                    key={item}
                    className="h-80 animate-pulse rounded-lg bg-slate-100 border border-slate-300"
                  />
                ))}
              </div>
            ) : generalPackages.length ? (
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
                {generalPackages.map((pkg) => {
                  const branch = (homepage?.branches ?? []).find((b) => b.id === pkg.branchId);
                  const branchSlug =
                    pkg.branchSlug || (branch ? getBranchSlug(branch) : pkg.branchId);
                  const packageSlug = getServicePackageSlug(pkg);
                  return (
                    <ServicePackageCard
                      key={pkg.id}
                      category="Gói khám sức khỏe"
                      title={pkg.name}
                      description={
                        pkg.description ||
                        (Array.isArray(pkg.items) && pkg.items.length > 0
                          ? pkg.items
                              .slice(0, 3)
                              .map((item) => item.medicalService.name)
                              .join(" · ")
                          : "Gói khám sức khỏe toàn diện")
                      }
                      price={pkg.price}
                      href={`/dat-lich?type=health-package&branch=${branchSlug}&package=${packageSlug}`}
                      detailHref={`/dich-vu/${packageSlug}`}
                    />
                  );
                })}
              </div>
            ) : (
              <p className="rounded-lg border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">
                Chưa có gói khám sức khỏe tổng quát.
              </p>
            )}
          </div>
        )}

        {/* Tab 2: Xem gần đây */}
        {activeTab === "recent" && (
          <div>
            {!recentlyViewed || recentlyViewed.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50/50 p-10 text-center text-xs text-slate-500">
                Bạn chưa xem gói khám nào gần đây. Hãy khám phá các gói khám trên hệ thống để theo dõi tại đây!
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
                {recentlyViewed.slice(0, 4).map((pkg) => {
                  const packageSlug = pkg.code ? toSlug(pkg.code) : toSlug(pkg.name);
                  const bookingHref = `/dat-lich?type=health-package&package=${packageSlug}${
                    selectedBranchId ? `&branch=${selectedBranchId}` : ""
                  }`;
                  const detailHref = `/dich-vu/${packageSlug}`;

                  return (
                    <ServicePackageCard
                      key={pkg.id}
                      category={pkg.specialtyName || "Khám chuyên khoa"}
                      title={pkg.name}
                      description={
                        pkg.description ||
                        "Gói khám và tư vấn chuyên khoa toàn diện tại hệ thống VitaCare Clinic."
                      }
                      price={pkg.price}
                      href={bookingHref}
                      detailHref={detailHref}
                      image={pkg.image}
                      actionLabel="Đặt khám ngay"
                      buttonVariant="soft-emerald"
                    />
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
