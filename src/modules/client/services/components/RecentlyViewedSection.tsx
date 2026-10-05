"use client";

import React from "react";
import { Trash2 } from "lucide-react";
import { useBehaviorTracker } from "@/common/hooks/useBehaviorTracker";
import { toSlug } from "@/common/utils/slug";
import ServicePackageCard from "@/modules/client/home/components/ServicePackageCard";

export default function RecentlyViewedSection({ selectedBranchId }: { selectedBranchId?: string }) {
  const { recentlyViewed, clearRecentlyViewed } = useBehaviorTracker();

  if (!recentlyViewed || recentlyViewed.length === 0) {
    return null;
  }

  return (
    <section className="bg-slate-50/70 py-14 border-t border-slate-200/80 animate-in fade-in duration-300">
      <div className="container-luxury">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Gói khám đã xem
            </p>
            <h2 className="mt-1 text-xl sm:text-2xl font-bold uppercase text-teal-900 tracking-wide">
              Gói khám bạn đang quan tâm
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Các gói khám bạn đã xem gần đây trên thiết bị, giúp bạn dễ dàng theo dõi và lựa chọn dịch vụ phù hợp.
            </p>
          </div>

          <button
            type="button"
            onClick={clearRecentlyViewed}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-rose-600 transition cursor-pointer self-start sm:self-end px-3 py-1.5 rounded hover:bg-white border border-slate-200 shadow-2xs"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Xóa lịch sử xem</span>
          </button>
        </div>

        {/* Danh sách gói khám vừa xem với card chung chuẩn VitaCare */}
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
                description={pkg.description || "Gói khám và tư vấn chuyên khoa toàn diện tại hệ thống VitaCare Clinic."}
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
      </div>
    </section>
  );
}
