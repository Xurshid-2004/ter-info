import { useCallback, useSyncExternalStore } from 'react';

/**
 * Reaktiv `matchMedia`.
 *
 * `useMemo(() => matchMedia(...).matches, [])` faqat bir marta o'qiydi va
 * keyin hech qachon yangilanmaydi — foydalanuvchi oynani kichraytirsa yoki
 * planshetni klaviaturaga ulasa natija noto'g'ri qolib ketardi. Bu yerda
 * o'zgarishga obuna bo'linadi, shu bois qiymat doim haqiqiy holatni beradi.
 *
 * SSR/prerender uchun server tomonda `false` qaytariladi.
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => list.removeEventListener('change', onChange);
    },
    [query],
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/**
 * Haqiqiy kursorli qurilma. Sensorli ekranda hover bilan menyu ochish
 * yaramaydi: birinchi teginish menyuni ochib, o'sha teginishning o'zi
 * darrov yopib yuboradi.
 */
export const useHoverCapable = () => useMediaQuery('(hover: hover) and (pointer: fine)');

/** Foydalanuvchi harakatni kamaytirishni tanlaganmi. */
export const usePrefersReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)');

/** Tailwind `lg` chegarasi — desktop navigatsiya shu yerdan boshlanadi. */
export const useIsDesktop = () => useMediaQuery('(min-width: 1024px)');
