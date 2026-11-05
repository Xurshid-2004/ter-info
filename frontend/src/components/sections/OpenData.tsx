import { useMemo, type CSSProperties } from 'react';
import { ArrowUpRight } from 'lucide-react';
import Section from '../ui/Section';
import Container from '../ui/Container';
import SectionHeading from '../ui/SectionHeading';
import { openDataItemsFor } from '../../data/content';
import { ui } from '../../data/ui';
import { useLanguage, useT } from '../../lib/i18n';

const OpenData = () => {
  const t = useT();
  const { lang } = useLanguage();
  const openDataItems = useMemo(() => openDataItemsFor(lang), [lang]);

  return (
  <Section id="open-data" tone="dark" aria-labelledby="open-data-heading">
    <Container>
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-5">
          <SectionHeading
            id="open-data-heading"
            eyebrow={t(ui.openData.eyebrow)}
            title={t(ui.openData.title)}
            description={t(ui.openData.description)}
            align="left"
            tone="dark"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-7">
          {openDataItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <a
                key={item.title}
                href="#open-data"
                className="reveal group rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-accent/40 hover:bg-white/10"
                style={{ '--reveal-delay': `${index * 90}ms` } as CSSProperties}
              >
                <Icon className="h-7 w-7 text-accent" aria-hidden="true" />
                <h3 className="mt-4 flex items-center gap-1.5 font-bold text-white">
                  {item.title}
                  <ArrowUpRight
                    className="h-4 w-4 text-accent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    aria-hidden="true"
                  />
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{item.description}</p>
              </a>
            );
          })}
        </div>
      </div>
    </Container>
  </Section>
  );
};

export default OpenData;
