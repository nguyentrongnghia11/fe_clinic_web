import { apiClient, unwrapNestResponse } from '@/lib/api-client';
import { getOrGenerateGuestSessionId } from '@/common/utils/analyticsSession';
import type {
  RecommendationPriority,
  RecommendedPackageItem,
  ProfileRecommendationResponse,
  TrackBehaviorPayload,
  RecommendationSectionResponse,
  ProfileRecommendationSectionResponse,
} from '../models/recommendation.model';

export type {
  RecommendationPriority,
  RecommendedPackageItem,
  ProfileRecommendationResponse,
  TrackBehaviorPayload,
};

export const recommendationService = {
  async getProfileRecommendations(profileId: string): Promise<ProfileRecommendationSectionResponse> {
    const { data } = await apiClient.get(`/recommendations/patient-profile/${encodeURIComponent(profileId)}`, {
      params: { sessionId: getOrGenerateGuestSessionId() },
    });
    return unwrapNestResponse<ProfileRecommendationSectionResponse>(data);
  },

  async getBehaviorRecommendations(): Promise<RecommendationSectionResponse> {
    const { data } = await apiClient.get('/recommendations/behavior', {
      params: { sessionId: getOrGenerateGuestSessionId() },
    });
    return unwrapNestResponse<RecommendationSectionResponse>(data);
  },

  async trackBehavior(payload: TrackBehaviorPayload): Promise<{ success: boolean }> {
    try {
      const { data } = await apiClient.post('/recommendations/track', payload);
      return unwrapNestResponse<{ success: boolean }>(data);
    } catch {
      // Non-blocking failure for telemetry
      return { success: false };
    }
  },

  async refreshProfileRecommendations(
    profileId: string
  ): Promise<ProfileRecommendationResponse> {
    const { data } = await apiClient.post(
      `/recommendations/patient-profile/${profileId}/refresh`,
      {},
      { timeout: 65_000 }
    );
    return unwrapNestResponse<ProfileRecommendationResponse>(data);
  },

};

export default recommendationService;
