"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import type { RecommendedPackageItem } from "../models/recommendation.model";
import { recommendationService } from "../services/recommendation.service";
import RecommendationPackagesSection from "./RecommendationPackagesSection";

const EMPTY_PACKAGES: RecommendedPackageItem[] = [];

export default function BehaviorRecommendationsSection() {
  const { isAuthenticated, isInitializing, user } = useAuth();
  const recommendations = useQuery({
    queryKey: ["recommendations", "behavior", isAuthenticated ? user?.id : "guest"],
    queryFn: () => recommendationService.getBehaviorRecommendations(),
    enabled: !isInitializing,
    staleTime: 0,
    retry: 1,
  });

  return (
    <RecommendationPackagesSection
      key={`behavior-${isAuthenticated ? user?.id : "guest"}`}
      id="behavior-recommendations"
      title="Gợi ý theo quan tâm gần đây"
      description={isAuthenticated
        ? "Tiếp tục khám phá từ các gói đã xem, tìm kiếm và lượt đặt khám chưa hoàn tất của tài khoản."
        : "Khám phá tiếp từ các gói bạn đã xem và tìm kiếm trong phiên truy cập này."}
      tone="subtle"
      packages={isInitializing ? EMPTY_PACKAGES : recommendations.data?.packages || EMPTY_PACKAGES}
      trackingToken={isInitializing ? undefined : recommendations.data?.trackingToken}
      loading={isInitializing || recommendations.isPending}
      error={recommendations.isError}
      onRetry={() => { void recommendations.refetch(); }}
      actions={
        <button type="button" onClick={() => { void recommendations.refetch(); }} disabled={isInitializing || recommendations.isFetching}
          className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:cursor-wait disabled:opacity-50">
          <RefreshCw aria-hidden="true" className={`h-4 w-4 ${recommendations.isFetching ? "motion-safe:animate-spin" : ""}`} />
          Làm mới
        </button>
      }
      emptyState={
        <><p>Chưa có gợi ý từ hoạt động gần đây. Hãy tìm kiếm hoặc xem gói khám bạn quan tâm.</p>
          <Link href="/dich-vu" className="mt-3 inline-flex min-h-10 items-center rounded-lg font-semibold text-emerald-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700">Khám phá các gói khám</Link></>
      }
    />
  );
}
