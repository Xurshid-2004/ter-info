import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { Flower, Flower2, Leaf, LeafyGreen, Snowflake, Sun, type LucideIcon } from 'lucide-react';
import { cn } from '../../lib/cn';

export type Season = 'winter' | 'spring' | 'summer' | 'autumn';

/** Effekt navbarda shuncha davom etadi, so'ng butunlay yo'qoladi. */
const DURATION_MS = 20_000;
/** Oxirida shuncha vaqt davomida asta-sekin so'nadi. */
const FADE_MS = 2_500;

interface SeasonConfig {
  /** Bir necha ikonka — zarrachalar bir xil ko'rinmasligi uchun */
  icons: LucideIcon[];
  count: number;
  /** Navbar oq fonida ko'rinadigan ranglar */
  colors: string[];
  size: [number, number];
  /** Bitta zarracha tushish vaqti, soniyada — katta qiymat = sekinroq */
  speed: [number, number];
  opacity: [number, number];
  /** Yon tomonga tebranish kengligi, px */
  sway: [number, number];
  /** Aylanish burchagi, gradus */
  spin: [number, number];
  /** Ikonka ichi bo'yalsinmi (barg/gul/quyosh — ha, qor — yo'q) */
  filled: boolean;
}

const SEASONS: Record<Season, SeasonConfig> = {
  // Kuz — sarg'aygan barglar aylanib tushadi
  autumn: {
    icons: [Leaf, LeafyGreen],
    count: 13,
    colors: ['text-amber-500', 'text-orange-500', 'text-red-400', 'text-yellow-600'],
    size: [18, 30],
    speed: [11, 18],
    opacity: [0.55, 0.95],
    sway: [10, 26],
    spin: [30, 90],
    filled: true,
  },
  // Qish — qor parchalari, deyarli tebranmaydi
  winter: {
    icons: [Snowflake],
    count: 18,
    colors: ['text-sky-300', 'text-sky-400', 'text-blue-200', 'text-cyan-300'],
    size: [13, 24],
    speed: [12, 20],
    opacity: [0.55, 1],
    sway: [6, 18],
    spin: [20, 70],
    filled: false,
  },
  // Bahor — gul barglari
  spring: {
    icons: [Flower2, Flower],
    count: 13,
    colors: ['text-pink-300', 'text-rose-400', 'text-fuchsia-300', 'text-pink-400'],
    size: [16, 28],
    speed: [11, 18],
    opacity: [0.55, 0.95],
    sway: [10, 24],
    spin: [30, 100],
    filled: true,
  },
  // Yoz — quyosh parchalari (yulduzcha emas, faqat quyosh)
  summer: {
    icons: [Sun],
    count: 20,
    colors: ['text-amber-400', 'text-amber-500', 'text-orange-400', 'text-yellow-500'],
    size: [16, 28],
    speed: [10, 17],
    opacity: [0.65, 1],
    sway: [8, 20],
    spin: [15, 60],
    filled: true,
  },
};

/**
 * Joriy fasl. Sinab ko'rish uchun manzilga `?season=winter` qo'shiladi
 * (masalan `localhost:5173/?season=autumn`).
 */
function currentSeason(): Season {
  const override = new URLSearchParams(window.location.search).get('season');
  if (override && override in SEASONS) return override as Season;

  const month = new Date().getMonth();
  if (month === 11 || month <= 1) return 'winter'; // 12, 1, 2
  if (month <= 4) return 'spring'; // 3, 4, 5
  if (month <= 7) return 'summer'; // 6, 7, 8
  return 'autumn'; // 9, 10, 11
}

const between = (min: number, max: number) => min + Math.random() * (max - min);

/** Fisher–Yates — nusxa qaytaradi, asl massiv o'zgarmaydi. */
function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function buildParticles(config: SeasonConfig) {
  /*
    Sof tasodifiy `left` bilan zarrachalar bir tomonga to'planib qolardi.
    Shu sababli navbar kengligi teng ustunlarga bo'linadi va har bir zarracha
    o'z ustuni ichida tasodifiy joy oladi — butun kenglik bir tekis qoplanadi.
  */
  const column = 100 / config.count;
  const spawnWindow = (DURATION_MS - FADE_MS) / 1000;

  // Kechikishlar ham tekis taqsimlanadi, so'ng aralashtiriladi —
  // aks holda zarrachalar chapdan o'ngga to'lqin bo'lib tushardi.
  const delays = shuffle(
    Array.from({ length: config.count }, (_, index) => (index * spawnWindow) / config.count),
  );

  return Array.from({ length: config.count }, (_, index) => {
    /*
      Chuqurlik: 0 — uzoqda (mayda, xira, biroz bulutli), 1 — yaqinda.
      Shu bitta qiymat o'lcham, shaffoflik va blurni bog'laydi, natijada
      zarrachalar bir tekislikda emas, qatlamlarda tushayotgandek ko'rinadi.
    */
    const depth = between(0.45, 1);
    const [minSize, maxSize] = config.size;
    const [minOpacity, maxOpacity] = config.opacity;

    return {
      id: index,
      icon: config.icons[index % config.icons.length],
      left: index * column + between(column * 0.05, column * 0.75),
      size: minSize + (maxSize - minSize) * depth,
      opacity: minOpacity + (maxOpacity - minOpacity) * depth,
      blur: (1 - depth) * 0.7,
      // Uzoqdagilar sekinroq tushadi
      duration: between(...config.speed) * (1.35 - depth * 0.35),
      delay: delays[index],
      sway: between(...config.sway),
      swayDuration: between(2.4, 4.6),
      spin: between(...config.spin) * (Math.random() > 0.5 ? 1 : -1),
      color: config.colors[index % config.colors.length],
    };
  });
}

/**
 * Navbardagi fasliy animatsiya: kuzda barg, qishda qor, bahorda gul,
 * yozda quyosh parchalari sekin tushadi.
 *
 * Har bir zarracha ikki qatlamdan iborat: tashqi element vertikal tushadi,
 * ichkarisi yon tomonga tebranib aylanadi — shu sababli harakat tabiiy
 * ko'rinadi. {DURATION_MS} dan keyin butun blok so'nib DOM'dan chiqadi.
 */
const SeasonalEffect = () => {
  const [done, setDone] = useState(false);
  const [fading, setFading] = useState(false);

  const season = useMemo(currentSeason, []);
  const config = SEASONS[season];
  const particles = useMemo(() => buildParticles(config), [config]);

  // Harakatni kamaytirish yoqilgan bo'lsa — animatsiya umuman ko'rsatilmaydi
  const reduced = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);

  useEffect(() => {
    if (reduced) return;
    const fadeTimer = setTimeout(() => setFading(true), DURATION_MS - FADE_MS);
    const endTimer = setTimeout(() => setDone(true), DURATION_MS);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(endTimer);
    };
  }, [reduced]);

  if (done || reduced) return null;

  return (
    <div
      className={cn(
        'pointer-events-none absolute inset-0 z-0 overflow-hidden',
        'transition-opacity ease-out',
        fading ? 'opacity-0' : 'opacity-100',
      )}
      style={{ transitionDuration: `${FADE_MS}ms` }}
      aria-hidden="true"
    >
      {particles.map((particle) => {
        const Icon = particle.icon;
        return (
          <span
            key={particle.id}
            className="season-particle absolute"
            style={
              {
                left: `${particle.left}%`,
                animationDelay: `${particle.delay}s`,
                animationDuration: `${particle.duration}s`,
                '--p-opacity': particle.opacity,
              } as CSSProperties
            }
          >
            <Icon
              className={cn('season-particle-sway', particle.color)}
              strokeWidth={1.5}
              fill={config.filled ? 'currentColor' : 'none'}
              style={
                {
                  width: `${particle.size}px`,
                  height: `${particle.size}px`,
                  filter: particle.blur > 0.15 ? `blur(${particle.blur.toFixed(2)}px)` : undefined,
                  animationDuration: `${particle.swayDuration}s`,
                  '--p-sway': `${particle.sway}px`,
                  '--p-spin': `${particle.spin}deg`,
                } as CSSProperties
              }
            />
          </span>
        );
      })}
    </div>
  );
};

export default SeasonalEffect;
