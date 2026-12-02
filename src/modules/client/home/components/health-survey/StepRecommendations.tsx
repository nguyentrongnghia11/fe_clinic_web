"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp, Info } from "lucide-react";
import type { RecommendedPackageItem } from "../../models/recommendation.model";
import ServicePackageCard from "../ServicePackageCard";

const INITIAL_VISIBLE = 3;

export interface StepRecommendationsProps {
  profileName?: string;
  packages: RecommendedPackageItem[];
}

export default function StepRecommendations({
  profileName,
  packages,
}: StepRecommendationsProps) {
  const [showAll, setShowAll] = useState(false);
  const visiblePackages = showAll ? packages : packages.slice(0, INITIAL_VISIBLE);
  const remainingCount = Math.max(0, packages.length - INITIAL_VISIBLE);

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs leading-relaxed text-slate-600">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
        <p>
          Gợi ý cho hồ sơ <span className="font-semibold text-slate-900">{profileName}</span>. Nhấn{" "}
          <span className="font-semibold text-slate-900">“Cập nhật khảo sát”</span> bên dưới nếu bạn muốn thay đổi thông tin và phân tích lại.
        </p>
      </div>

      {packages.length === 0 ? (
        <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-6 text-center">
          <p className="text-sm text-slate-600">
            Hệ thống đã lưu thông tin sức khỏe. Bạn có thể xem thêm danh sách gói khám tại trang Dịch vụ.
          </p>
          <Link
            href="/dich-vu"
            className="mt-4 inline-flex h-10 items-center justify-center rounded-lg bg-[#28a745] px-5 text-xs font-bold text-white shadow-sm transition hover:bg-[#218838]"
          >
            Xem tất cả gói khám
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visiblePackages.map((pkg) => {
              const slugOrId = encodeURIComponent(pkg.slug || pkg.packageId);
              return (
                <ServicePackageCard
                  key={pkg.packageId}
                  category={pkg.specialtyName || "Gói khám"}
                  title={pkg.name}
                  description={pkg.clinicalReason || ""}
                  price={pkg.price}
                  href={`/dat-lich?type=health-package&package=${slugOrId}`}
                  detailHref={`/dich-vu/${slugOrId}`}
                  actionLabel="Đặt khám"
                  expandDescription
                />
              );
            })}
          </div>

          {remainingCount > 0 && (
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                {showAll ? (
                  <>
                    Thu gọn
                    <ChevronUp className="h-3.5 w-3.5" />
                  </>
                ) : (
                  <>
                    Xem thêm {remainingCount} gói gợi ý
                    <ChevronDown className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
