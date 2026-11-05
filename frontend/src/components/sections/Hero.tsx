import { useCallback, useState, useEffect } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import Container from '../ui/Container';
import { ROUTES } from '../../data/navigation';
import { heroImage, heroVideo } from '../../data/heroImage';
import { orgStats } from '../../data/org';
import { site } from '../../data/site';
import { ui } from '../../data/ui';
import { useT } from '../../lib/i18n';
import { cn } from '../../lib/cn';

const highlights = [
  { value: orgStats.branchCount, label: ui.hero.statBranches },
  { value: orgStats.unitCount, label: ui.hero.statUnits },
  { value: orgStats.regionCount, label: ui.hero.statRegions },
];

const Hero = () => {
  const t = useT();
  const [loaded, setLoaded] = useState(false);
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(true); // Default to true for SSR/initial safety, then check

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  // Rasm keshdan kelsa `onLoad` ishlamay qolishi mumkin — ref orqali tekshiriladi
  const imgRef = useCallback((node: HTMLImageElement | null) => {
    if (node?.complete) setLoaded(true);
  }, []);

  return (
    <section
      id="hero"
      className="relative flex min-h-[520px] items-center overflow-hidden bg-primary-950 md:min-h-[68vh] lg:min-h-[640px]"
      aria-labelledby="hero-heading"
    >
      {/* Fon rasmi */}
      <div className="absolute inset-0 z-0">
        {/* Yuklanguncha — xira nusxa, shunda bo'sh qora ekran ko'rinmaydi */}
        <div
          className="absolute inset-0 scale-110 bg-cover bg-center blur-2xl"
          style={{ backgroundImage: `url("${heroImage.lqip}")` }}
          aria-hidden="true"
        />

        {/* Video Background — `heroVideo.enabled` orqali yoqiladi/o'chiriladi */}
        {heroVideo.enabled && !prefersReducedMotion && (
          <video
            autoPlay
            loop
            muted
            playsInline
            onCanPlay={() => setVideoLoaded(true)}
            className={cn(
              'absolute inset-0 h-full w-full object-cover object-[60%_center] transition-opacity duration-1000 md:object-center',
              videoLoaded ? 'opacity-100' : 'opacity-0',
            )}
            aria-hidden="true"
          >
            <source src={heroVideo.src} type="video/mp4" />
          </video>
        )}

        {/* Fallback Image / Reduced Motion Image */}
        <picture>
          <source type="image/avif" srcSet={heroImage.srcSet.avif} sizes="100vw" />
          <source type="image/webp" srcSet={heroImage.srcSet.webp} sizes="100vw" />
          <img
            ref={imgRef}
            src={heroImage.src}
            srcSet={heroImage.srcSet.jpeg}
            sizes="100vw"
            width={heroImage.width}
            height={heroImage.height}
            alt=""
            aria-hidden="true"
            onLoad={() => setLoaded(true)}
            fetchPriority="high"
            decoding="async"
            className={cn(
              'absolute inset-0 h-full w-full object-cover object-[60%_center] transition-opacity duration-700 md:object-center',
              loaded && !videoLoaded ? 'opacity-100' : 'opacity-0',
            )}
          />
        </picture>

        {/*
          Matn o'qilishi uchun qatlamlar — ataylab yengil, video ko'rinib turishi kerak.
          Faqat matn turgan chap qism biroz qoraytiriladi (o'ng tomon to'liq ochiq),
          pastda esa statistika uchun ingichka soya.
        */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-primary-950/65 via-primary-950/20 to-transparent md:from-primary-950/55 md:via-transparent md:via-55%"
          aria-hidden="true"
        />
        <div
          className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-primary-950/50 to-transparent"
          aria-hidden="true"
        />
        <div className="bg-rails absolute inset-x-0 bottom-0 h-24 opacity-20" aria-hidden="true" />
      </div>

      {/* Mobilda kontent balandligi oshgani uchun pt kattaroq — badge navbar ostida qolmasin */}
      <Container className="relative z-10 pb-14 pt-24 md:py-16">
        {/* Kompaniya va boshqarma nomlari desktopda bir qatorga sig'ishi uchun 4xl */}
        <div className="max-w-4xl">
          <div className="badge badge-dark animate-fade-in-up">
            <span className="flex h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
            {t(ui.common.officialSite)}
          </div>

          <h1
            id="hero-heading"
            className="animate-fade-in-up mt-5 flex flex-col"
            style={{ animationDelay: '80ms' }}
          >
            {/* Rasmiy nom tartibi: kompaniya → tashkiliy shakl → boshqarma */}
            <span className="text-2xl font-extrabold uppercase leading-[1.15] tracking-tight text-white drop-shadow-[0_4px_24px_rgba(4,30,59,0.55)] sm:text-3xl md:text-4xl lg:text-5xl">
              «{t(site.name)}»
            </span>

            {/* Tashkiliy shakl — kichik oltin yorliq */}
            <span className="mt-3 flex items-center gap-3 text-sm font-bold uppercase tracking-[0.3em] text-accent drop-shadow-[0_2px_12px_rgba(4,30,59,0.85)] sm:text-base md:text-lg">
              <span className="h-0.5 w-10 rounded-full bg-accent shadow-[0_0_8px_rgba(255,212,0,0.6)]" aria-hidden="true" />
              {t(site.orgType)}
            </span>

            {/* Boshqarma nomi — oltin gradient */}
            <span className="mt-4 bg-gradient-to-r from-accent-200 via-accent to-accent-500 bg-clip-text text-xl font-extrabold uppercase leading-[1.25] tracking-tight text-transparent drop-shadow-[0_2px_12px_rgba(255,212,0,0.25)] sm:text-2xl md:text-3xl lg:text-4xl">
              {t(site.unit)}
            </span>

            {/* Ostki oltin chiziq */}
            <span
              className="mt-5 h-1 w-24 rounded-full bg-gradient-to-r from-accent via-accent-300 to-transparent"
              aria-hidden="true"
            />
          </h1>

          <div
            className="animate-fade-in-up mt-7 flex flex-col gap-3 sm:flex-row"
            style={{ animationDelay: '240ms' }}
          >
            <a href={`#${ROUTES.org}`} className="btn-accent group">
              {t(ui.common.orgStructures)}
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </a>
            <a href="#about" className="btn-on-dark">
              {t(ui.common.more)}
            </a>
          </div>

          {/* Tuzilmadan hisoblangan ko'rsatkichlar */}
          <dl
            className="animate-fade-in-up mt-9 grid max-w-md grid-cols-3 gap-5 border-t border-white/15 pt-6"
            style={{ animationDelay: '320ms' }}
          >
            {highlights.map((item) => (
              <div key={item.label.uz}>
                <dt className="sr-only">{t(item.label)}</dt>
                <dd>
                  <span className="block text-2xl font-extrabold text-white md:text-3xl">
                    {item.value}
                  </span>
                  <span className="mt-0.5 block text-[0.7rem] uppercase tracking-wider text-slate-300">
                    {t(item.label)}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </Container>

      <a
        href="#about"
        aria-label={t(ui.hero.scrollDown)}
        className="absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 rounded-full p-2 text-white/50 transition-colors hover:text-white md:block"
      >
        <ChevronDown className="animate-float h-6 w-6" aria-hidden="true" />
      </a>
    </section>
  );
};

export default Hero;
