import { apiClient, unwrapNestResponse } from '@/lib/api-client';
import { getOrGenerateGuestSessionId } from '@/common/utils/analyticsSession';
import type {
  RecommendationPriority,
  RecommendedPackageItem,
  ProfileRecommendationResponse,
  HomeRecommendationResponse,
  TrackBehaviorPayload,
} from '../models/recommendation.model';

export type {
  RecommendationPriority,
  RecommendedPackageItem,
  ProfileRecommendationResponse,
  HomeRecommendationResponse,
  TrackBehaviorPayload,
};

export const recommendationService = {
  async getHomeRecommendations(params?: {
    profileId?: string;
    sessionId?: string;
  }): Promise<HomeRecommendationResponse> {
    const activeSessionId = params?.sessionId || (typeof window !== 'undefined' ? getOrGenerateGuestSessionId() : undefined);
    const { data } = await apiClient.get('/recommendations/home', {
      params: {
        ...(params?.profileId ? { profileId: params.profileId } : {}),
        ...(activeSessionId ? { sessionId: activeSessionId } : {}),
      },
    });
    return unwrapNestResponse<HomeRecommendationResponse>(data);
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
      {}
    );
    return unwrapNestResponse<ProfileRecommendationResponse>(data);
  },

};

export default recommendationService;
