import { useEffect, useState } from 'react';

/**
 * Ekranda ko'rinib turgan bo'limni aniqlaydi, shunda navbar
 * qaysi bo'limda turganimizni ko'rsata oladi.
 *
 * @param ids   kuzatiladigan element id'lari
 * @param active kuzatuvni yoqish (masalan faqat bosh sahifada)
 */
export function useActiveSection(ids: string[], active = true): string {
  const [current, setCurrent] = useState('');
  const key = ids.join('|');

  useEffect(() => {
    if (!active || typeof IntersectionObserver === 'undefined') {
      setCurrent('');
      return;
    }

    const elements = key
      .split('|')
      .filter(Boolean)
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    /*
      Sticky header ostida qolgan qism "ko'rinayotgan" deb sanalmasligi kerak.
      Balandlik Navbar yozadigan `--header-h` dan olinadi — qo'lda yozilgan
      qiymat header dizayni o'zgarganda darrov eskirardi.
    */
    const headerHeight =
      Number.parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue('--header-h'),
      ) || 96;

    const visible = new Map<string, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visible.set(entry.target.id, entry.intersectionRatio);
          } else {
            visible.delete(entry.target.id);
          }
        }

        let best = '';
        let bestRatio = 0;
        for (const [id, ratio] of visible) {
          if (ratio > bestRatio) {
            best = id;
            bestRatio = ratio;
          }
        }
        setCurrent(best);
      },
      {
        rootMargin: `-${Math.round(headerHeight)}px 0px -55% 0px`,
        threshold: [0.1, 0.3, 0.6],
      },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [key, active]);

  return current;
}
