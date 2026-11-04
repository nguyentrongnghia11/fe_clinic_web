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
  sourceType?: 'DROP_OFF' | 'SEARCH_INTENT' | 'RECENT_VIEW' | 'SPECIALTY_INTEREST' | 'PROFILE_AI' | 'POPULAR' | 'BOTH';
}

export interface ProfileRecommendationResponse {
  profileId: string;
  profileName?: string;
  updatedAt: string;
  source: 'AI_OPENAI' | 'RULE_FALLBACK' | 'REDIS_CACHE';
  event?: string;
  triggerEvent?: string;
  triggerReason?: string;
  packages: RecommendedPackageItem[];
}

export interface HomeRecommendationResponse {
  profilePackages: RecommendedPackageItem[];
  behaviorPackages: RecommendedPackageItem[];
  trackingToken?: string;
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
  actionType: 'VIEW_PACKAGE';
  targetSpecialtyId?: number;
  targetPackageId?: string;
}
