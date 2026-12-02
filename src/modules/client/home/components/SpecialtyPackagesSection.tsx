"use client";

import Link from "next/link";
import type { HomepageData } from "@/modules/client/directory/models/directory.model";
import ServicePackageCard from "./ServicePackageCard";
import HorizontalCardList from "./HorizontalCardList";
import { getBranchSlug, getSpecialtySlug, getServicePackageSlug } from "@/common/utils/slug";

interface SpecialtyPackagesSectionProps {
  homepage: HomepageData | undefined;
  loadingHomepage: boolean;
}

export default function SpecialtyPackagesSection({
  homepage,
  loadingHomepage,
}: SpecialtyPackagesSectionProps) {
  const packages = (homepage?.specialtyPackages ?? []).slice(0, 12);

  return (
    <section className="bg-white py-7 sm:py-10 lg:py-14 border-t border-slate-200/80">
      <div className="container-luxury">
        <div className="mb-4 sm:mb-8 flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Đặt khám theo chuyên khoa
            </p>
            <h2 className="mt-1 text-xl sm:text-2xl font-bold text-teal-900 tracking-wide">
              Gói khám theo chuyên khoa
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Chọn gói có sẵn, hệ thống tự xác định chuyên khoa và phân công bác sĩ phù hợp.
            </p>
          </div>
          <Link
            href="/dich-vu"
            className="hidden md:inline-block text-xs font-bold text-slate-900 hover:text-black hover:underline"
          >
            Xem tất cả gói →
          </Link>
        </div>
        {loadingHomepage ? (
          <HorizontalCardList label="Gói khám theo chuyên khoa">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-64 sm:h-80 animate-pulse rounded-lg bg-slate-100 border border-slate-300"
              />
            ))}
          </HorizontalCardList>
        ) : packages.length ? (
          <>
            <HorizontalCardList label="Gói khám theo chuyên khoa">
              {packages.map((pkg) => {
                const branch = (homepage?.branches ?? []).find((b) => b.id === pkg.branchId);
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
                    image={pkg.imageUrl || undefined}
                    href={`/dat-lich?type=specialty&branch=${branchSlug}&specialty=${specialtySlug}&service=${serviceSlug}`}
                    detailHref={`/dich-vu/${serviceSlug}`}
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
          <p className="rounded-lg border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">
            Cơ sở chưa cấu hình gói khám theo chuyên khoa.
          </p>
        )}
      </div>
    </section>
  );
}
