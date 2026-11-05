import { useEffect, useRef, useState } from 'react';

/**
 * Sahifa berilgan chegaradan pastga surilganini kuzatadi.
 * Scroll hodisasi `requestAnimationFrame` bilan siqiladi, shuning uchun
 * har bir piksel uchun qayta render bo'lmaydi.
 *
 * @param threshold  chegara, px
 * @param hysteresis chegara atrofidagi "o'lik zona", px — bu bo'lmasa
 *                   aynan chegarada turgan sahifa har mikro-skrollda
 *                   navbar balandligini o'zgartirib titrab turadi.
 */
export function useScrolledPast(threshold = 20, hysteresis = 8): boolean {
  const [passed, setPassed] = useState(false);

  useEffect(() => {
    let frame = 0;

    const measure = () => {
      frame = 0;
      setPassed((previous) =>
        previous ? window.scrollY > threshold - hysteresis : window.scrollY > threshold,
      );
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [threshold, hysteresis]);

  return passed;
}

/**
 * Sahifa qay darajada o'qilganini 0..1 oralig'ida qaytaradi —
 * navbar ostidagi ingichka progress chizig'i uchun.
 *
 * Qiymat 0.5% dan kichik o'zgarishlarda yangilanmaydi: bitta skroll uchun
 * yuzlab render o'rniga bir nechtasi bo'ladi, chiziq esa baribir silliq
 * ko'rinadi (u CSS `transform` bilan chiziladi).
 */
export function useScrollProgress(): number {
  const [progress, setProgress] = useState(0);
  const latest = useRef(0);

  useEffect(() => {
    let frame = 0;

    const measure = () => {
      frame = 0;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const next = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;

      if (Math.abs(next - latest.current) < 0.005 && next !== 0 && next !== 1) return;
      latest.current = next;
      setProgress(next);
    };

    const schedule = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    // Kontent balandligi o'zgarsa (rasm yuklandi, bo'lim ochildi) — qayta hisob
    const observer =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
    observer?.observe(document.documentElement);

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      observer?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return progress;
}
