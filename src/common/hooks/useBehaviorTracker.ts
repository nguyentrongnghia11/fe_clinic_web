"use client";

import { useEffect, useState, useCallback, useRef } from 'react';
import { recommendationService } from '@/modules/client/home/services/recommendation.service';

const GUEST_SESSION_COOKIE = 'vitacare_guest_session_id';

function getOrGenerateGuestSessionId(): string {
  if (typeof window === 'undefined') return '';

  // 1. Kiểm tra localStorage
  try {
    const localId = localStorage.getItem(GUEST_SESSION_COOKIE);
    if (localId && localId.length >= 16) {
      return localId;
    }
  } catch {}

  // 2. Kiểm tra Cookie
  const match = document.cookie.match(new RegExp(`(^| )${GUEST_SESSION_COOKIE}=([^;]+)`));
  if (match && match[2]) {
    return match[2];
  }

  // 3. Khởi tạo UUID v4 mới
  const newId = 'g_' + Math.random().toString(36).substring(2, 15) + '_' + Date.now().toString(36);
  try {
    localStorage.setItem(GUEST_SESSION_COOKIE, newId);
    document.cookie = `${GUEST_SESSION_COOKIE}=${newId}; path=/; max-age=${30 * 24 * 60 * 60}; SameSite=Lax`;
  } catch {}

  return newId;
}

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
  } catch {}
}

export function useBehaviorTracker() {
  const [sessionId, setSessionId] = useState<string>('');
  const [recentlyViewed, setRecentlyViewed] = useState<RecentlyViewedPackage[]>([]);
  const lastTrackedQueryRef = useRef<string>('');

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

  const trackSearch = useCallback(
    (query: string, specialtyId?: number, profileId?: string) => {
      if (!query || query.trim().length < 2) return;
      const cleanQ = query.trim().toLowerCase();
      if (cleanQ === lastTrackedQueryRef.current) return;
      lastTrackedQueryRef.current = cleanQ;

      const sid = sessionId || getOrGenerateGuestSessionId();
      console.log(
        '%c[Telemetry] 🔍 SEARCH (+5 pts)',
        'color: #2563eb; font-weight: bold;',
        { query: cleanQ, specialtyId, profileId, sessionId: sid }
      );
      void recommendationService.trackBehavior({
        sessionId: sid,
        profileId,
        actionType: 'SEARCH',
        searchQuery: cleanQ,
        targetSpecialtyId: specialtyId,
      });
    },
    [sessionId]
  );

  const trackViewPackage = useCallback(
    (
      packageId: string,
      specialtyId?: number,
      profileId?: string,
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
      if (!packageId) return;
      const sid = sessionId || getOrGenerateGuestSessionId();
      console.log(
        '%c[Telemetry] 👁️ VIEW_PACKAGE (+3 pts)',
        'color: #059669; font-weight: bold;',
        { packageId, specialtyId, profileId, sessionId: sid }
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

      void recommendationService.trackBehavior({
        sessionId: sid,
        profileId,
        actionType: 'VIEW_PACKAGE',
        targetPackageId: packageId,
        targetSpecialtyId: specialtyId,
      });
    },
    [sessionId]
  );

  const trackDropOff = useCallback(
    (packageId: string, specialtyId?: number, profileId?: string) => {
      if (!packageId) return;
      const sid = sessionId || getOrGenerateGuestSessionId();
      console.log(
        '%c[Telemetry] 🎯 DROP_OFF (+8 pts & Bookmark)',
        'color: #dc2626; font-weight: bold;',
        { packageId, specialtyId, profileId, sessionId: sid }
      );
      void recommendationService.trackBehavior({
        sessionId: sid,
        profileId,
        actionType: 'DROP_OFF',
        targetPackageId: packageId,
        targetSpecialtyId: specialtyId,
      });
    },
    [sessionId]
  );

  const clearRecentlyViewed = useCallback(() => {
    clearRecentlyViewedFromStorage();
    setRecentlyViewed([]);
  }, []);

  return {
    sessionId,
    recentlyViewed,
    trackSearch,
    trackViewPackage,
    trackDropOff,
    clearRecentlyViewed,
  };
}
