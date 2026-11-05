import { useMemo, type CSSProperties } from 'react';
import Section from '../ui/Section';
import Container from '../ui/Container';
import SectionHeading from '../ui/SectionHeading';
import { divisionsFor } from '../../data/content';
import { ui } from '../../data/ui';
import { useLanguage, useT } from '../../lib/i18n';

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

      <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {divisions.map((division, index) => {
          const Icon = division.icon;
          return (
            <article
              key={division.id}
              id={division.id}
              className="card card-hover reveal group scroll-mt-28 p-7"
              style={{ '--reveal-delay': `${(index % 3) * 90}ms` } as CSSProperties}
            >
              <span
                className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-white"
                aria-hidden="true"
              >
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 text-lg font-bold text-slate-900">{division.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{division.description}</p>
            </article>
          );
        })}
      </div>
    </Container>
  </Section>
  );
};

export default Divisions;
