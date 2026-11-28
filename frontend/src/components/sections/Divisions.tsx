import { useMemo, type CSSProperties } from 'react';
import Section from '../ui/Section';
import Container from '../ui/Container';
import SectionHeading from '../ui/SectionHeading';
import { divisionsFor } from '../../data/content';
import { ui } from '../../data/ui';
import { useLanguage, useT } from '../../lib/i18n';

/*
 * Faoliyat yo'nalishlari kartalari.
 * Kartalar hech qayerga olib bormaydi (havola emas), shuning uchun hover'da
 * "bosiladigan" taassurot beruvchi kuchli ko'tarilish yo'q — faqat yengil
 * urg'u: yuqori chiziq, ikonka rangi va fon bezagi.
 */
const Divisions = () => {
  const t = useT();
  const { lang } = useLanguage();
  const divisions = useMemo(() => divisionsFor(lang), [lang]);

  return (
    <Section id="korxonalar" tone="surface" aria-labelledby="divisions-heading">
      <Container>
        <SectionHeading
          id="divisions-heading"
          eyebrow={t(ui.divisions.eyebrow)}
          title={t(ui.divisions.title)}
          description={t(ui.divisions.description)}
        />

        <ul className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {divisions.map((division, index) => {
            const Icon = division.icon;
            const num = String(index + 1).padStart(2, '0');
            return (
              <li
                key={division.id}
                id={division.id}
                className="reveal group relative flex scroll-mt-28 flex-col overflow-hidden rounded-2xl border border-slate-200/70 bg-white p-7 transition-[border-color,box-shadow] duration-300 hover:border-primary/30 hover:shadow-[0_18px_40px_-18px_rgba(0,91,172,0.35)]"
                style={{ '--reveal-delay': `${(index % 3) * 90}ms` } as CSSProperties}
              >
                {/* Yuqori urg'u chizig'i — doim ko'rinadi, hover'da biroz qalinlashadi */}
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary to-sky-400 transition-[height] duration-300 group-hover:h-1.5"
                />

                {/* Naqsh — hover'da o'ng pastki burchakdan nuqtali to'r paydo bo'ladi */}
                <span aria-hidden="true" className="card-dots pointer-events-none absolute inset-0" />

                {/* Fon bezagi — hover'da qalam bilan chizilgandek paydo bo'ladi */}
                <Icon
                  aria-hidden="true"
                  strokeWidth={1}
                  className="draw-icon pointer-events-none absolute -right-4 -bottom-4 h-36 w-36 text-primary/25"
                />

                <div className="flex items-start justify-between">
                  <span
                    aria-hidden="true"
                    className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-50 to-sky-50 text-primary ring-1 ring-primary/10 transition-all duration-300 group-hover:from-primary group-hover:to-sky-500 group-hover:text-white group-hover:ring-transparent group-hover:shadow-lg group-hover:shadow-primary/25"
                  >
                    <Icon className="h-6 w-6" strokeWidth={1.75} />
                  </span>
                  <span
                    aria-hidden="true"
                    className="font-mono text-sm font-semibold tracking-wider text-slate-300 transition-colors duration-300 group-hover:text-primary/60"
                  >
                    {num}
                  </span>
                </div>

                <h3 className="relative mt-6text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                  {division.title}
                </h3>
                <p className="relative mt-3 text-[0.9375rem] leading-relaxed text-slate-600">
                  {division.description}
                </p>
              </li>
            );
          })}
        </ul>
      </Container>
    </Section>
  );
};

export default Divisions;
