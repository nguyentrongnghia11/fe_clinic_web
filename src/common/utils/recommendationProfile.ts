const prefix = 'vitacare_recommendation_profile:';

export function getRecommendationProfile(userId?: string): string | undefined {
  if (!userId || typeof window === 'undefined') return undefined;
  try { return localStorage.getItem(prefix + userId) || undefined; } catch { return undefined; }
}

export function setRecommendationProfile(userId: string, profileId: string): void {
  if (!userId || typeof window === 'undefined') return;
  try { localStorage.setItem(prefix + userId, profileId); } catch { /* Storage may be unavailable. */ }
}
