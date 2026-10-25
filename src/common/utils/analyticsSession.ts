const KEY = 'vitacare_guest_session_id';
let cached = '';
export function getOrGenerateGuestSessionId(): string {
  if (typeof window === 'undefined') return '';
  if (cached) return cached;
  try {
    const saved = localStorage.getItem(KEY) || document.cookie.match(new RegExp(`(?:^|; )${KEY}=([^;]+)`))?.[1];
    if (saved && saved.length >= 16) return cached = saved;
  } catch {}
  cached = `g_${Date.now().toString(36)}_${Math.random().toString(36).slice(2)}`;
  try {
    localStorage.setItem(KEY, cached);
    document.cookie = `${KEY}=${cached}; path=/; max-age=${30 * 86400}; SameSite=Lax`;
  } catch {}
  return cached;
}
