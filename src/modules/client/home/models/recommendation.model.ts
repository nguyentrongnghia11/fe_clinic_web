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

export interface RecommendationSectionResponse {
  status: 'READY' | 'EMPTY' | 'PENDING';
  updatedAt: string;
  fromCache: boolean;
  packages: RecommendedPackageItem[];
  trackingToken?: string;
}

export interface ProfileRecommendationSectionResponse extends RecommendationSectionResponse {
  profileId: string;
  profileName?: string;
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

export interface TrackBehaviorPayload {
  sessionId: string;
  actionType: 'VIEW_PACKAGE';
  targetPackageId?: string;
}
