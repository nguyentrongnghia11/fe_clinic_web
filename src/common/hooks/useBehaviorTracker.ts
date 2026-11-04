"use client";

import { useEffect, useState, useCallback } from 'react';
import { recommendationService } from '@/modules/client/home/services/recommendation.service';
import { useAuth } from '@/context/AuthContext';

import { getOrGenerateGuestSessionId } from '../utils/analyticsSession';

export interface RecentlyViewedPackage {
  id: string;
  name: string;
  code?: string;
  price: number;
  durationMin?: number;
  specialtyId?: number | null;
  specialtyName?: string;
  description?: string;
  image?: string;
  viewedAt: number;
}

const RECENTLY_VIEWED_KEY = 'vitacare_recently_viewed_packages';
const recentlyTracked = new Map<string, number>();

export function getRecentlyViewedPackagesFromStorage(): RecentlyViewedPackage[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(RECENTLY_VIEWED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveRecentlyViewedToStorage(pkg: {
  id: string;
  name: string;
  code?: string;
  price: number;
  durationMin?: number;
  specialtyId?: number | null;
  specialtyName?: string;
  description?: string;
  image?: string;
}): RecentlyViewedPackage[] {
  if (typeof window === 'undefined' || !pkg?.id) return [];
  try {
    const current = getRecentlyViewedPackagesFromStorage();
    const filtered = current.filter((item) => item.id !== pkg.id);
    const updated: RecentlyViewedPackage[] = [
      {
        ...pkg,
        viewedAt: Date.now(),
      },
      ...filtered,
    ].slice(0, 10); // Giữ tối đa 10 gói gần nhất

    localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event('vitacare_recent_packages_updated'));
    return updated;
  } catch {
    return [];
  }
}

export function clearRecentlyViewedFromStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(RECENTLY_VIEWED_KEY);
    window.dispatchEvent(new Event('vitacare_recent_packages_updated'));
  } catch { }
}

export function useBehaviorTracker() {
  const { user, isInitializing } = useAuth();
  const [sessionId, setSessionId] = useState<string>('');
  const [recentlyViewed, setRecentlyViewed] = useState<RecentlyViewedPackage[]>([]);

  useEffect(() => {
    const id = getOrGenerateGuestSessionId();
    setSessionId(id);
    setRecentlyViewed(getRecentlyViewedPackagesFromStorage());

    const handleStorageUpdate = () => {
      setRecentlyViewed(getRecentlyViewedPackagesFromStorage());
    };

    window.addEventListener('vitacare_recent_packages_updated', handleStorageUpdate);
    window.addEventListener('storage', handleStorageUpdate);

    return () => {
      window.removeEventListener('vitacare_recent_packages_updated', handleStorageUpdate);
      window.removeEventListener('storage', handleStorageUpdate);
    };
  }, []);

  const trackViewPackage = useCallback(
    (
      packageId: string,
      specialtyId?: number,
      packageDetails?: {
        name?: string;
        code?: string;
        price?: number;
        durationMin?: number;
        specialtyName?: string;
        description?: string;
        image?: string;
      }
    ) => {
      if (!packageId || isInitializing) return;
      const sid = sessionId || getOrGenerateGuestSessionId();
      console.log(
        '👁️ VIEW_PACKAGE (+2 pts)',
        'color: #059669; font-weight: bold;',
        { packageId, specialtyId, sessionId: sid }
      );

      // Lưu vào danh sách đã xem gần đây
      if (packageDetails?.name) {
        saveRecentlyViewedToStorage({
          id: packageId,
          name: packageDetails.name,
          code: packageDetails.code,
          price: packageDetails.price ?? 0,
          durationMin: packageDetails.durationMin,
          specialtyId: specialtyId ?? null,
          specialtyName: packageDetails.specialtyName,
          description: packageDetails.description,
          image: packageDetails.image,
        });
      }

      const dedupKey = `${user?.id || sid}:${packageId}`;
      const now = Date.now();
      if (now - (recentlyTracked.get(dedupKey) || 0) < 3000) return;
      if (recentlyTracked.size >= 200) recentlyTracked.delete(recentlyTracked.keys().next().value!);
      recentlyTracked.set(dedupKey, now);
      void recommendationService.trackBehavior({
        sessionId: sid,
        actionType: 'VIEW_PACKAGE',
        targetPackageId: packageId,
        targetSpecialtyId: specialtyId,
      });
    },
    [sessionId, isInitializing, user?.id]
  );

  const clearRecentlyViewed = useCallback(() => {
    clearRecentlyViewedFromStorage();
    setRecentlyViewed([]);
  }, []);

  return {
    sessionId,
    recentlyViewed,
    trackViewPackage,
    clearRecentlyViewed,
  };
}
