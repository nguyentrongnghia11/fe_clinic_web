"use client";

import { useQueries, useQuery } from "@tanstack/react-query";
import { useAuth } from "@/context/AuthContext";
import { getPatientProfilesAction } from "@/modules/client/booking/actions/booking.actions";
import { recommendationService } from "../services/recommendation.service";
import RecommendationPackagesSection, { type RecommendationPackageCardItem } from "./RecommendationPackagesSection";

export default function ClinicalRecommendationsSection() {
  const { isAuthenticated, isInitializing, user } = useAuth();
  const signedIn = isAuthenticated && !isInitializing;
  const profilesQuery = useQuery({
    queryKey: ["recommendation-profiles", user?.id],
    queryFn: async () => {
      const result = await getPatientProfilesAction();
      if (!result.success || !Array.isArray(result.data)) throw new Error("Không thể tải hồ sơ sức khỏe.");
      return result.data;
    },
    enabled: signedIn,
    staleTime: 60_000,
    retry: 1,
  });
  const profiles = profilesQuery.data || [];
  const packages = useQueries({
    queries: profiles.map(profile => ({
      queryKey: ["recommendations", "profile", user?.id, profile.id],
      queryFn: () => recommendationService.getProfileRecommendations(profile.id),
      enabled: signedIn,
      staleTime: 60_000,
      retry: 1,
      refetchInterval: (query: { state: { data?: { status: string }; dataUpdateCount: number } }): number | false =>
        query.state.data?.status === "PENDING" && query.state.dataUpdateCount < 12 ? 10_000 : false,
    })),
    combine: results => {
      const byPackage = new Map<string, RecommendationPackageCardItem>();
      results.forEach((result, profileIndex) => {
        const profile = profiles[profileIndex];
        const data = result.data;
        if (!profile || !data || data.profileId !== profile.id) return;
        data.packages.forEach((item, index) => {
          const match = {
            profileId: profile.id,
            profileName: profile.isMainProfile || profile.relationshipToAccount === "SELF" ? "bạn" : profile.fullName,
            clinicalReason: item.clinicalReason,
            trackingToken: data.trackingToken,
            position: index + 1,
          };
          const existing = byPackage.get(item.packageId);
          if (existing) existing.profileMatches?.push(match);
          else byPackage.set(item.packageId, { ...item, profileMatches: [match] });
        });
      });
      return [...byPackage.values()].slice(0, 4);
    },
  });

  if (!signedIn || !packages.length) return null;

  return (
    <RecommendationPackagesSection
      key={user?.id}
      id="profile-recommendations"
      title="Gợi ý theo hồ sơ sức khỏe"
      description="Các gói khám phù hợp với thông tin sức khỏe của bạn và người thân. Mỗi gói ghi rõ hồ sơ được gợi ý."
      packages={packages}
      showHeaderControls={false}
      emptyState={null}
    />
  );
}
