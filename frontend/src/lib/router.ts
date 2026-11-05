import { useCallback, useMemo, useSyncExternalStore } from 'react';

/**
 * Yengil hash-router.
 *
 * Kelishuv:
 *   "#/tarkibiy"          -> route: "/tarkibiy"   (alohida sahifa)
 *   "#/tarkibiy/buxoro"   -> route: "/tarkibiy/buxoro"
 *   "#aloqa"              -> route: "/", anchor: "aloqa"  (bosh sahifadagi bo'lim)
 *   ""                    -> route: "/"
 *
 * Shu sababli bosh sahifa bo'limlariga oddiy `<a href="#aloqa">` ishlaydi:
 * boshqa sahifada turgan bo'lsak ham avtomatik bosh sahifaga qaytadi.
 */

export interface Location {
  route: string;
  anchor: string;
  /** Route segmentlari, masalan "/tarkibiy/buxoro" -> ["tarkibiy", "buxoro"] */
  segments: string[];
}

function normalizeRoute(path: string): string {
  const trimmed = path.replace(/\/+$/, '');
  return trimmed === '' ? '/' : trimmed;
}

export function parseHash(hash: string): Location {
  const raw = decodeURIComponent(hash.replace(/^#/, ''));

  if (!raw.startsWith('/')) {
    return { route: '/', anchor: raw, segments: [] };
  }

  const route = normalizeRoute(raw);
  const segments = route.split('/').filter(Boolean);
  return { route, anchor: '', segments };
}

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

function getSnapshot() {
  return window.location.hash;
}

function getServerSnapshot() {
  return '';
}

export function useLocation(): Location {
  const hash = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return useMemo(() => parseHash(hash), [hash]);
}

export function navigate(to: string) {
  const next = to.startsWith('#') ? to : `#${to}`;
  if (window.location.hash === next) return;
  window.location.hash = next;
}

export function useNavigate() {
  return useCallback((to: string) => navigate(to), []);
}

/** `href` shu route (yoki uning ostki route'i) ekanligini tekshiradi. */
export function isRouteActive(current: string, href: string): boolean {
  const target = normalizeRoute(href.replace(/^#/, ''));
  if (target === '/') return current === '/';
  return current === target || current.startsWith(`${target}/`);
}
