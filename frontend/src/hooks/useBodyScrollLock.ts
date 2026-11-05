import { useEffect } from 'react';

/**
 * Modal ochiq bo'lganda orqa fon skrollini to'xtatadi.
 *
 * Skrollbar yo'qolganda sahifa eni kengayib "sakramasligi" uchun uning
 * kengligi `padding-right` sifatida qaytariladi. Oldingi qiymatlar
 * saqlanadi — boshqa kod `body` stilini o'zgartirgan bo'lsa buzilmaydi.
 */
export function useBodyScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;

    const { body } = document;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    const previous = { overflow: body.style.overflow, paddingRight: body.style.paddingRight };

    body.style.overflow = 'hidden';
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;

    return () => {
      body.style.overflow = previous.overflow;
      body.style.paddingRight = previous.paddingRight;
    };
  }, [locked]);
}
