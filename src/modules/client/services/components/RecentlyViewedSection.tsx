"use client";

import { useBehaviorTracker } from "@/common/hooks/useBehaviorTracker";
import { toSlug } from "@/common/utils/slug";
import ServicePackageCard from "@/modules/client/home/components/ServicePackageCard";
import HorizontalCardList from "@/modules/client/home/components/HorizontalCardList";

export default function RecentlyViewedSection() {
  const { recentlyViewed } = useBehaviorTracker();

  if (!recentlyViewed || recentlyViewed.length === 0) {
    return null;
  }

  return (
    <section className="bg-slate-50/70 py-7 sm:py-10 lg:py-14 border-t border-slate-200/80 animate-in fade-in duration-300">
      <div className="container-luxury">
        <div className="mb-4 sm:mb-8">
          <p className="text-xs font-bold uppercase tracking-wider text-brand">
            Gói khám đã xem
          </p>
          <h2 className="mt-1 text-xl sm:text-2xl font-bold text-teal-900 tracking-wide">
            Gói khám bạn đang quan tâm
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Các gói khám bạn đã xem gần đây trên thiết bị, giúp bạn dễ dàng theo dõi và lựa chọn dịch vụ phù hợp.
          </p>
        </div>

        {/* Danh sách gói khám vừa xem đồng bộ 2 card/row trên mobile & 4 card/row trên desktop */}
        <HorizontalCardList label="Gói khám bạn đang quan tâm">
          {recentlyViewed.slice(0, 8).map((pkg) => {
            const packageSlug = pkg.code ? toSlug(pkg.code) : toSlug(pkg.name);
            const detailHref = `/dich-vu/${packageSlug}`;

            return (
              <ServicePackageCard
                key={pkg.id}
                category={pkg.specialtyName || "Khám chuyên khoa"}
                title={pkg.name}
                description={pkg.description || "Gói khám và tư vấn chuyên khoa toàn diện tại hệ thống VitaCare Clinic."}
                price={pkg.price}
                href={detailHref}
                detailHref={detailHref}
                image={pkg.image}
                actionLabel="Xem lịch khám"
                buttonVariant="primary"
              />
            );
          })}
        </HorizontalCardList>
      </div>
    </section>
  );
}
