import { useMemo, type CSSProperties } from 'react';
import { ArrowRight } from 'lucide-react';
import Section from '../ui/Section';
import Container from '../ui/Container';
import SectionHeading from '../ui/SectionHeading';
import { featuresFor } from '../../data/content';
import { ui } from '../../data/ui';
import { useLanguage, useT } from '../../lib/i18n';

const Features = () => {
  const t = useT();
  const { lang } = useLanguage();
  const features = useMemo(() => featuresFor(lang), [lang]);

  return (
  <Section tone="muted" aria-labelledby="features-heading">
    <Container>
      <SectionHeading
        id="features-heading"
        eyebrow={t(ui.features.eyebrow)}
        title={t(ui.features.title)}
        description={t(ui.features.description)}
      />

      <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
        {features.map((feature, index) => {
          const Icon = feature.icon;
          return (
            <a
              key={feature.id}
              href={feature.href}
              className="card card-hover reveal group flex flex-col p-8"
              style={{ '--reveal-delay': `${index * 90}ms` } as CSSProperties}
            >
              <span
                className={`mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${feature.accent} text-white shadow-md transition-transform duration-300 group-hover:scale-110`}
                aria-hidden="true"
              >
                <Icon className="h-6 w-6" />
              </span>

              <h3 className="text-xl font-bold text-slate-900 transition-colors duration-300 group-hover:text-primary">
                {feature.title}
              </h3>

              <p className="mt-3 flex-1 leading-relaxed text-slate-600">{feature.description}</p>

              {/* Havola har doim ko'rinadi — sensorli ekranlarda hover holati yo'q */}
              <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-primary">
                {feature.cta}
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </span>
            </a>
          );
        })}
      </div>
    </Container>
  </Section>
  );
};

export default Features;
