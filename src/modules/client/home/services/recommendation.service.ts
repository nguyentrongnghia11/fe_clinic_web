import { apiClient, unwrapNestResponse } from '@/lib/api-client';
import { getOrGenerateGuestSessionId } from '@/common/hooks/useBehaviorTracker';
import type {
  RecommendationPriority,
  RecommendedPackageItem,
  ProfileRecommendationResponse,
  HomeRecommendationResponse,
  TrackBehaviorPayload,
  SemanticSearchResultItem,
  SearchDoctorItem,
  SearchBranchItem,
  HybridSearchResponse,
} from '../models/recommendation.model';

export type {
  RecommendationPriority,
  RecommendedPackageItem,
  ProfileRecommendationResponse,
  HomeRecommendationResponse,
  TrackBehaviorPayload,
  SemanticSearchResultItem,
  SearchDoctorItem,
  SearchBranchItem,
  HybridSearchResponse,
};

export interface SemanticSearchResponse {
  query: string;
  total: number;
  packages: SemanticSearchResultItem[];
  doctors?: SearchDoctorItem[];
  branches?: SearchBranchItem[];
}

export const recommendationService = {
  async getHomeRecommendations(params?: {
    profileId?: string;
    sessionId?: string;
    branchId?: string;
  }): Promise<HomeRecommendationResponse> {
    const activeSessionId = params?.sessionId || (typeof window !== 'undefined' ? getOrGenerateGuestSessionId() : undefined);
    const { data } = await apiClient.get('/recommendations/home', {
      params: {
        ...(params?.profileId ? { profileId: params.profileId } : {}),
        ...(activeSessionId ? { sessionId: activeSessionId } : {}),
        ...(params?.branchId ? { branchId: params.branchId } : {}),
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
    profileId: string,
    branchId?: string
  ): Promise<ProfileRecommendationResponse> {
    const { data } = await apiClient.post(
      `/recommendations/patient-profile/${profileId}/refresh`,
      {},
      {
        params: branchId ? { branchId } : undefined,
      }
    );
    return unwrapNestResponse<ProfileRecommendationResponse>(data);
  },

  async semanticSearch(
    query: string,
    branchId?: string
  ): Promise<SemanticSearchResponse> {
    const { data } = await apiClient.get('/recommendations/semantic-search', {
      params: { q: query, ...(branchId ? { branchId } : {}) },
    });
    return unwrapNestResponse<SemanticSearchResponse>(data);
  },
};

export default recommendationService;
