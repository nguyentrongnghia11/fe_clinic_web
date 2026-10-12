export type RecommendationPriority = 'HIGH' | 'MEDIUM' | 'LOW';

export interface RecommendedPackageItem {
  packageId: string;
  code: string;
  slug?: string;
  name: string;
  price: number;
  durationMin?: number;
  specialtyId?: number | null;
  specialtyName: string;
  priority: RecommendationPriority;
  badge: string;
  clinicalReason: string;
  sourceType?: 'DROP_OFF' | 'SEARCH_INTENT' | 'RECENT_VIEW' | 'PROFILE_AI' | 'POPULAR';
}

export interface ProfileRecommendationResponse {
  profileId: string;
  profileName?: string;
  updatedAt: string;
  source: 'AI_GEMINI' | 'RULE_FALLBACK' | 'REDIS_CACHE';
  event?: string;
  triggerEvent?: string;
  triggerReason?: string;
  packages: RecommendedPackageItem[];
}

export interface HomeRecommendationResponse {
  profileId?: string;
  profileName?: string;
  updatedAt: string;
  source: 'HYBRID' | 'AI_PROFILE' | 'BEHAVIOR' | 'FALLBACK';
  event?: string;
  triggerEvent?: string;
  triggerReason?: string;
  dataOrigin?: 'CACHE' | 'NEW';
  isCached?: boolean;
  fromCache?: boolean;
  packages: RecommendedPackageItem[];
}

export interface TrackBehaviorPayload {
  sessionId: string;
  actionType: 'SEARCH' | 'VIEW_PACKAGE' | 'DROP_OFF';
  targetSpecialtyId?: number;
  targetPackageId?: string;
  searchQuery?: string;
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

export interface HybridSearchResponse {
  packages: SemanticSearchResultItem[];
  doctors: SearchDoctorItem[];
  branches: SearchBranchItem[];
}
