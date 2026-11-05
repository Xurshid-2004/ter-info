import { useEffect, type RefObject } from 'react';

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

/**
 * Modal oyna (mobil menyu) ichida fokusni ushlab turadi.
 *
 * Fokus tuzog'isiz Tab bosgan foydalanuvchi ochiq menyu ortidagi
 * ko'rinmas sahifa elementlariga o'tib ketadi — bu WCAG 2.4.3 buzilishi.
 * Yopilganda fokus menyuni ochgan tugmaga qaytariladi.
 */
export function useFocusTrap(ref: RefObject<HTMLElement | null>, active: boolean) {
  useEffect(() => {
    const node = ref.current;
    if (!active || !node) return;

    const restoreTo = document.activeElement as HTMLElement | null;

    /*
      `offsetParent` tekshiruvi bu yerda yaramaydi: u `position: fixed`
      elementlar uchun har doim `null` qaytaradi. `getClientRects()` esa
      elementning haqiqatan ham chizilganini ko'rsatadi.
    */
    const focusable = () =>
      Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.tabIndex !== -1 && el.getClientRects().length > 0,
      );

    // Panel ochilib bo'lgach — birinchi elementga fokus (animatsiya kadridan keyin)
    const frame = requestAnimationFrame(() => {
      const [first] = focusable();
      (first ?? node).focus({ preventScroll: true });
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;

      const items = focusable();
      if (items.length === 0) {
        event.preventDefault();
        return;
      }

      const first = items[0];
      const last = items[items.length - 1];
      const current = document.activeElement;

      if (event.shiftKey && (current === first || !node.contains(current))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && current === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);

    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('keydown', onKeyDown);
      restoreTo?.focus?.({ preventScroll: true });
    };
  }, [active, ref]);
}
