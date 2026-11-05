import { useEffect } from 'react';

/**
 * `.reveal` klassiga ega elementlar ekranga kirganda `.is-visible` qo'shadi.
 * Bir marta ishlaydi — element ko'ringach kuzatuvdan chiqariladi.
 *
 * @param deps sahifa almashganda qayta skanerlash uchun kalit
 */
export function useReveal(deps: unknown = null) {
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('.reveal'));
    if (nodes.length === 0) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || typeof IntersectionObserver === 'undefined') {
      nodes.forEach((node) => node.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.05 },
    );

    nodes.forEach((node) => {
      // Yuklanish paytida ekranda turgan elementlar darrov ko'rinsin
      if (node.getBoundingClientRect().top < window.innerHeight) {
        node.classList.add('is-visible');
      } else {
        observer.observe(node);
      }
    });

    return () => observer.disconnect();
  }, [deps]);
}
