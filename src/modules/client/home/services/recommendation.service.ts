import { apiClient, unwrapNestResponse } from '@/lib/api-client';

export type RecommendationPriority = 'HIGH' | 'MEDIUM' | 'LOW';

export interface RecommendedPackageItem {
  packageId: string;
  code: string;
  name: string;
  price: number;
  durationMin?: number;
  specialtyId?: number | null;
  specialtyName: string;
  priority: RecommendationPriority;
  badge: string;
  clinicalReason: string;
}

export interface ProfileRecommendationResponse {
  profileId: string;
  profileName?: string;
  updatedAt: string;
  source: 'AI_GEMINI' | 'RULE_FALLBACK' | 'REDIS_CACHE';
  packages: RecommendedPackageItem[];
}

export interface SemanticSearchResultItem {
  id: string;
  code: string;
  name: string;
  price: number;
  durationMin?: number;
  specialtyName: string;
  similarityScore: number;
  description: string;
}

export interface SearchDoctorItem {
  id: string;
  fullName: string;
  academicRank: string;
  specialties: string[];
  experienceYears: number;
  avatarUrl?: string | null;
  ratingAverage: number;
}

export interface SearchBranchItem {
  id: string;
  code: string;
  name: string;
  address: string;
  phoneNumber?: string;
}

export interface SemanticSearchResponse {
  query: string;
  total: number;
  packages: SemanticSearchResultItem[];
  doctors?: SearchDoctorItem[];
  branches?: SearchBranchItem[];
}

export const recommendationService = {
  async getProfileRecommendations(
    profileId: string,
    branchId?: string
  ): Promise<ProfileRecommendationResponse> {
    const { data } = await apiClient.get(`/recommendations/patient-profile/${profileId}`, {
      params: branchId ? { branchId } : undefined,
    });
    return unwrapNestResponse<ProfileRecommendationResponse>(data);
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
