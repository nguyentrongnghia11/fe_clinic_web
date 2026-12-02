"use client";

import Link from "next/link";
import { getBranchSlug, getServicePackageSlug, getSpecialtySlug } from "@/common/utils/slug";
import type { HomepageData } from "@/modules/client/directory/models/directory.model";
import ServicePackageCard from "./ServicePackageCard";
import HorizontalCardList from "./HorizontalCardList";

interface ExploreHealthPackagesSectionProps {
  homepage?: HomepageData | null;
  loadingHomepage?: boolean;
  variant?: "featured" | "general";
}

export default function ExploreHealthPackagesSection({
  homepage,
  loadingHomepage,
  variant = "featured",
}: ExploreHealthPackagesSectionProps) {
  const healthPackages = (homepage?.healthPackages ?? []).map(pkg => ({ ...pkg, bookingType: "health-package" as const }));
  const featuredPackages = (homepage?.featuredPackages ?? []).map(pkg => ({ ...pkg, bookingType: "featured" as const }));
  const packages = (variant === "general"
    ? healthPackages
    : featuredPackages).slice(0, 12);
  const title = variant === "general" ? "Gói khám tổng quát" : "Gói khám nổi bật";

  return (
    <section id={`${variant}-packages`} aria-labelledby={`${variant}-packages-title`} className="bg-white py-7 sm:py-10 lg:py-14 border-t border-slate-200/80">
      <div className="container-luxury">
        <div className="mb-4 sm:mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h2 id={`${variant}-packages-title`} className="text-xl sm:text-2xl font-bold text-teal-900 tracking-wide">
              {title}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {variant === "general"
                ? "Các gói khám tổng quát giúp kiểm tra sức khỏe và chăm sóc định kỳ cho bạn và gia đình."
                : "Các gói khám có lượt xem cao nhất tại VitaCare Clinic."}
            </p>
          </div>
          <Link href="/dich-vu" className="hidden md:inline-block text-xs font-bold text-slate-900 hover:text-black hover:underline">
            Xem tất cả gói →
          </Link>
        </div>

        {loadingHomepage ? (
          <HorizontalCardList label={title}>
            {[1, 2, 3, 4].map(item => (
              <div key={item} className="h-80 motion-safe:animate-pulse rounded-xl bg-slate-100" />
            ))}
          </HorizontalCardList>
        ) : packages.length ? (
          <>
            <HorizontalCardList label={title}>
              {packages.map(pkg => {
                const branch = (homepage?.branches ?? []).find(item => item.id === pkg.branchId);
                const branchSlug = pkg.branchSlug || (branch ? getBranchSlug(branch) : pkg.branchId);
                const packageSlug = getServicePackageSlug(pkg);
                const bookingHref = pkg.bookingType === "health-package" || !pkg.specialty?.id
                  ? `/dat-lich?type=health-package&branch=${branchSlug}&package=${packageSlug}`
                  : `/dat-lich?type=specialty&branch=${branchSlug}&specialty=${getSpecialtySlug(pkg.specialty)}&service=${packageSlug}`;
                return (
                  <ServicePackageCard
                    key={pkg.id}
                    category={pkg.bookingType === "featured" ? pkg.specialty?.name || "Gói khám sức khỏe" : "Khám tổng quát"}
                    title={pkg.name}
                    description={
                      pkg.description ||
                      (pkg.bookingType === "health-package" && Array.isArray(pkg.items) && pkg.items.length > 0
                        ? pkg.items.slice(0, 3).map(item => item.medicalService.name).join(" · ")
                        : "Gói khám sức khỏe toàn diện")
                    }
                    price={pkg.price}
                    image={pkg.imageUrl || undefined}
                    href={bookingHref}
                    actionLabel="Đặt khám ngay"
                    detailHref={`/dich-vu/${packageSlug}`}
                  />
                );
              })}
            </HorizontalCardList>
            <div className="mt-4 flex justify-center md:hidden">
              <Link href="/dich-vu" className="inline-flex items-center gap-1 text-xs font-bold text-slate-900 hover:text-black hover:underline cursor-pointer">
                Xem tất cả gói →
              </Link>
            </div>
          </>
        ) : (
          <p className="rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">
            {variant === "general" ? "Chưa có gói khám sức khỏe tổng quát." : "Chưa có gói khám đang được cung cấp."}
          </p>
        )}
      </div>
    </section>
  );
}
