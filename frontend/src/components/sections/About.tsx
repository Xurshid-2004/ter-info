import type { CSSProperties } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import Section from '../ui/Section';
import Container from '../ui/Container';
import SectionHeading from '../ui/SectionHeading';
import { ROUTES } from '../../data/navigation';
import { orgRootLabel, orgStats } from '../../data/org';
import { ui } from '../../data/ui';
import { useT } from '../../lib/i18n';

const About = () => {
  const t = useT();

  return (
    <Section id="about" tone="surface" aria-labelledby="about-heading">
      <Container>
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-2">
          <div>
            <SectionHeading
              id="about-heading"
              eyebrow={t(ui.about.eyebrow)}
              title={t(orgRootLabel)}
              description={t(ui.about.description)}
              align="left"
            />

            <ul className="mt-8 space-y-4">
              {ui.about.points.map((point, index) => (
                <li
                  key={point.uz}
                  className="reveal flex gap-3 text-slate-600"
                  style={{ '--reveal-delay': `${index * 80}ms` } as CSSProperties}
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                  <span className="leading-relaxed">{t(point)}</span>
                </li>
              ))}
            </ul>

            <a href={`#${ROUTES.org}`} className="btn-primary group mt-10">
              {t(ui.about.ctaOrg)}
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </a>
          </div>

          {/* Ko'rsatkichlar paneli */}
          <div className="reveal grid grid-cols-2 gap-4" style={{ '--reveal-delay': '120ms' } as CSSProperties}>
            <StatTile value={orgStats.branchCount} label={t(ui.about.statRegional)} highlight />
            <StatTile value={orgStats.unitCount} label={t(ui.about.statUnits)} />
            <StatTile value={orgStats.activeUnitCount} label={t(ui.about.statActive)} />
            <StatTile value={orgStats.regionCount} label={t(ui.about.statCoverage)} />
          </div>
        </div>
      </Container>
    </Section>
  );
};

interface StatTileProps {
  value: number;
  label: string;
  highlight?: boolean;
}

const StatTile = ({ value, label, highlight = false }: StatTileProps) => (
  <div
    className={`rounded-2xl border p-6 transition-transform duration-300 hover:-translate-y-1 ${
      highlight
        ? 'border-primary-700 bg-primary text-white shadow-lifted'
        : 'border-slate-100 bg-surface-muted text-slate-900 shadow-card'
    }`}
  >
    <span className="block text-4xl font-extrabold tracking-tight">{value}</span>
    <span
      className={`mt-2 block text-xs font-semibold uppercase tracking-wider ${
        highlight ? 'text-primary-100' : 'text-slate-500'
      }`}
    >
      {label}
    </span>
  </div>
);

export default About;
