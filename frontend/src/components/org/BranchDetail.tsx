import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  Lock,
  LogIn,
  MapPin,
  Network,
  PauseCircle,
} from 'lucide-react';
import BranchSectionForm from './BranchSectionForm';
import SectionRecordsTable from './SectionRecordsTable';
import { useSectionRecords } from '../../hooks/useSectionRecords';
import { useAuth } from '../../lib/auth';
import { branchNeighbours, branchStats, orgBranches, orgRootLabel, type OrgBranch } from '../../data/org';
import { branchSectionsFor, type BranchSectionId } from '../../data/branchSections';
import { ROUTES } from '../../data/navigation';
import { ui } from '../../data/ui';
import { fmt, useLanguage, useT } from '../../lib/i18n';
import { cn } from '../../lib/cn';

/*
 * Har bir yo'nalishning o'z rangi — kartalarni bir qarashda ajratish uchun.
 * Tailwind klasslari to'liq yozilgan (dinamik yig'ilsa build ularni topmaydi).
 */
const SECTION_TONES: Record<string, { card: string; bar: string; icon: string; chevron: string; link: string; ring: string }> = {
  rahbariyat: {
    card: 'from-sky-50 to-white border-sky-100 hover:border-sky-300',
    bar: 'from-sky-500 to-blue-600',
    icon: 'from-sky-500 to-blue-600 shadow-sky-500/30',
    chevron: 'border-sky-200 text-sky-600',
    link: 'text-sky-700',
    ring: 'border-sky-400 ring-sky-400/25',
  },
  avtotransport: {
    card: 'from-emerald-50 to-white border-emerald-100 hover:border-emerald-300',
    bar: 'from-emerald-500 to-teal-600',
    icon: 'from-emerald-500 to-teal-600 shadow-emerald-500/30',
    chevron: 'border-emerald-200 text-emerald-600',
    link: 'text-emerald-700',
    ring: 'border-emerald-400 ring-emerald-400/25',
  },
  'maxsus-texnika': {
    card: 'from-amber-50 to-white border-amber-100 hover:border-amber-300',
    bar: 'from-amber-400 to-orange-500',
    icon: 'from-amber-400 to-orange-500 shadow-orange-500/30',
    chevron: 'border-amber-200 text-amber-600',
    link: 'text-amber-700',
    ring: 'border-amber-400 ring-amber-400/25',
  },
  'yoqilgi-rezervuar': {
    card: 'from-violet-50 to-white border-violet-100 hover:border-violet-300',
    bar: 'from-violet-500 to-purple-600',
    icon: 'from-violet-500 to-purple-600 shadow-violet-500/30',
    chevron: 'border-violet-200 text-violet-600',
    link: 'text-violet-700',
    ring: 'border-violet-400 ring-violet-400/25',
  },
};

interface BranchDetailProps {
  branch: OrgBranch;
}

/**
 * Bitta BYOX sahifasi.
 *
 * Umumiy sxemadan farqli — bu yerda faqat tanlangan bo'limning ma'lumoti
 * ko'rsatiladi: ko'rsatkichlar, qamrab olingan hududlar va tarkibiy
 * birliklar tartib raqami bilan.
 *
 * Yo'nalish kartalari (Rahbariyat, Avtotransportlar, ...) bosilganda ularning
 * ostida o'sha yo'nalishga mos kiritish formasi ochiladi.
 */
const BranchDetail = ({ branch }: BranchDetailProps) => {
  const t = useT();
  const { lang } = useLanguage();
  const stats = branchStats(branch, lang);
  const { previous, next } = branchNeighbours(branch.id);

  // Yo'nalishlar (forma maydonlari bilan) tanlangan tilda quriladi
  const sections = useMemo(() => branchSectionsFor(lang), [lang]);
  const [activeSectionId, setActiveSectionId] = useState<BranchSectionId | null>(null);
  const activeSection = sections.find((section) => section.id === activeSectionId);
  const activeIndex = activeSection ? sections.indexOf(activeSection) : -1;
  const formId = useId();
  const formRef = useRef<HTMLDivElement>(null);

  // Forma ochilganda yoki boshqa yo'nalishga almashganda uni ekranga olib kelamiz
  useEffect(() => {
    if (!activeSectionId) return;
    const frame = requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({ block: 'start' });
    });
    return () => cancelAnimationFrame(frame);
  }, [activeSectionId]);

  const toggleSection = (id: BranchSectionId) => {
    setActiveSectionId((current) => (current === id ? null : id));
  };

  // Tanlangan yo'nalishning backenddagi yozuvlari (sahifalab yuklanadi)
  const data = useSectionRecords(branch.id, activeSection);

  // Ma'lumot kiritish/o'chirish — bosh admin yoki shu BYOX admini
  const { user, canEditBranch, openLogin } = useAuth();
  const canEdit = canEditBranch(branch.id);
  const ownBranchName = orgBranches.find((item) => item.id === user?.branch)?.name;

  return (
    <div className="mx-auto w-full max-w-5xl">
      {/* Bo'lim kartasi */}
      <section className="card reveal p-6 md:p-8" aria-labelledby="branch-title">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary">
              <Building2 className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                {fmt(t(ui.branch.inStructure), { root: t(orgRootLabel) })}
              </p>
              <h2 id="branch-title" className="mt-1 text-2xl font-extrabold text-slate-900">
                {branch.name}
              </h2>
              <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-500">
                <MapPin className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                {t(branch.region)}
              </p>
            </div>
          </div>

          {/* Ustun emas, qatorlab o'raladi — aks holda 5 ta hudud kartada bo'sh joy qoldiradi */}
          <ul className="flex flex-wrap gap-2 md:max-w-sm md:justify-end">
            {stats.regions.map((region) => (
              <li key={region} className="badge badge-light">
                {region}
              </li>
            ))}
          </ul>
        </div>

        {/* Ko'rsatkichlar */}
        <dl className="mt-8 grid grid-cols-2 gap-4 border-t border-slate-100 pt-6 sm:grid-cols-4">
          <Stat icon={Network} label={t(ui.branch.statUnit)} value={stats.unitCount} />
          <Stat icon={CheckCircle2} label={t(ui.branch.statActive)} value={stats.activeCount} tone="active" />
          <Stat
            icon={PauseCircle}
            label={t(ui.branch.statConserved)}
            value={stats.conservationCount}
            tone="muted"
          />
          <Stat icon={MapPin} label={t(ui.branch.statCoverage)} value={stats.regions.length} />
        </dl>
      </section>

      {/* Bo'lim tarkibidagi yo'nalishlar — har biri o'z formasini ochadi */}
      {/*
        `.reveal` faqat `li` da turadi va uning class'i hech qachon o'zgarmaydi:
        aks holda React class'ni qayta yozib, kuzatuvchi qo'shgan `.is-visible`ni o'chirib yuborardi.
      */}
      <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4" aria-label={t(ui.branch.directions)}>
        {sections.map((section, index) => {
          const active = section.id === activeSectionId;
          const tone = SECTION_TONES[section.id] ?? SECTION_TONES.rahbariyat;
          return (
            <li
              key={section.id}
              className="reveal"
              style={{ '--reveal-delay': `${index * 60}ms` } as CSSProperties}
            >
              <button
                type="button"
                onClick={() => toggleSection(section.id)}
                aria-pressed={active}
                aria-expanded={active}
                aria-controls={formId}
                className={cn(
                  'group card card-hover relative flex h-full w-full cursor-pointer flex-col overflow-hidden bg-gradient-to-br p-4 text-left sm:p-5',
                  tone.card,
                  active && cn('ring-4', tone.ring),
                )}
              >
                {/* Rangli yuqori chiziq */}
                <span className={cn('absolute inset-x-0 top-0 h-1 bg-gradient-to-r', tone.bar)} aria-hidden="true" />

                {/* Hover'da ochiladigan nuqtali naqsh (pastki-o'ng burchak) */}
                <span className="card-dots pointer-events-none absolute inset-0" aria-hidden="true" />

                <div className="relative flex items-start justify-between gap-2">
                  <span
                    className={cn(
                      'flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-lg transition-transform duration-300 group-hover:scale-105 sm:h-12 sm:w-12',
                      tone.icon,
                    )}
                  >
                    <section.icon className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
                  </span>
                  <span
                    className={cn(
                      'flex h-7 w-7 items-center justify-center rounded-full border bg-white/70 transition-all duration-300',
                      tone.chevron,
                      active && 'rotate-180',
                    )}
                  >
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>

                <span className="relative mt-4 text-sm font-bold leading-snug text-slate-900 sm:text-base">
                  {section.label}
                </span>
                <span className="relative mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                  {section.description}
                </span>

                <span
                  className={cn(
                    'relative mt-auto flex items-center gap-1.5 pt-4 text-xs font-semibold',
                    tone.link,
                  )}
                >
                  {active ? t(ui.branch.sectionClose) : t(ui.branch.sectionOpen)}
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {/* Tanlangan yo'nalish formasi */}
      {/* Sticky navbar + filtr chiplari ostida qolmasligi uchun `scroll-mt` qo'shilgan */}
      <div ref={formRef} id={formId} className="scroll-mt-16">
        {activeSection && (
          <div className="mt-6">
            {canEdit ? (
              <BranchSectionForm
                // Boshqa yo'nalish yoki boshqa BYOX tanlanganda forma toza boshlanadi
                key={`${branch.id}:${activeSection.id}`}
                branch={branch}
                section={activeSection}
                position={activeIndex + 1}
                onClose={() => setActiveSectionId(null)}
                onSubmit={data.create}
              />
            ) : (
              <div className="card flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                <p className="flex items-start gap-3 text-sm text-slate-600">
                  <Lock className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                  {user && ownBranchName
                    ? fmt(t(ui.auth.otherBranch), { branch: ownBranchName })
                    : t(ui.auth.loginToEdit)}
                </p>
                {!user && (
                  <button type="button" onClick={() => openLogin()} className="btn-primary shrink-0">
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                    {t(ui.common.login)}
                  </button>
                )}
              </div>
            )}
            <SectionRecordsTable
              section={activeSection}
              records={data.records}
              total={data.count}
              hasMore={data.hasMore}
              loading={data.loading}
              error={data.error}
              onRefresh={data.reload}
              onLoadMore={data.loadMore}
              onDelete={canEdit ? data.remove : undefined}
            />
          </div>
        )}
      </div>

      {/* Tarkibiy birliklar */}
      <section className="mt-10" aria-labelledby="branch-units-title">
        <div className="flex items-baseline justify-between gap-4">
          <h3 id="branch-units-title" className="text-lg font-bold text-slate-900">
            {t(ui.branch.unitsTitle)}
          </h3>
          <span className="inline-flex items-center rounded-full bg-primary-50 px-3 py-1 text-xs font-bold text-primary tabular-nums">
            {fmt(t(ui.branch.countPieces), { n: stats.unitCount })}
          </span>
        </div>

        <ol className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {branch.units.map((unit, index) => {
            const conserved = unit.status === 'conservation';
            return (
              <li
                key={unit.id}
                className={cn(
                  'reveal group flex items-center gap-3 rounded-xl border bg-white px-3.5 py-3 transition-all duration-300',
                  conserved
                    ? 'border-dashed border-slate-200 bg-slate-50'
                    : 'border-slate-200 shadow-card hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-lifted',
                )}
                style={{ '--reveal-delay': `${index * 50}ms` } as CSSProperties}
              >
                <span
                  className={cn(
                    'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-bold transition-colors duration-300',
                    conserved
                      ? 'bg-slate-200 text-slate-400'
                      : 'bg-primary-50 text-primary group-hover:bg-primary group-hover:text-white',
                  )}
                  aria-hidden="true"
                >
                  {index + 1}
                </span>
                <span
                  className={cn(
                    'min-w-0 flex-1 truncate text-sm font-semibold',
                    conserved ? 'text-slate-400' : 'text-slate-800',
                  )}
                >
                  {unit.name}
                </span>
                <span
                  className={cn(
                    'inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',
                    conserved ? 'bg-slate-100 text-slate-500' : 'bg-emerald-50 text-emerald-700',
                  )}
                >
                  <span
                    className={cn(
                      'h-2 w-2 rounded-full',
                      conserved ? 'bg-slate-400' : 'bg-emerald-500',
                    )}
                    aria-hidden="true"
                  />
                  {conserved ? t(ui.branch.conserved) : t(ui.branch.active)}
                </span>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Qo'shni bo'limlarga o'tish */}
      <nav
        className="mt-12 flex flex-col gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:justify-between"
        aria-label={t(ui.branch.otherBranches)}
      >
        {previous ? (
          <a href={`#${ROUTES.orgBranch(previous.id)}`} className="btn-secondary">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {previous.name}
          </a>
        ) : (
          <span aria-hidden="true" />
        )}
        {next && (
          <a href={`#${ROUTES.orgBranch(next.id)}`} className="btn-secondary">
            {next.name}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        )}
      </nav>
    </div>
  );
};

interface StatProps {
  icon: typeof Network;
  label: string;
  value: number;
  tone?: 'default' | 'active' | 'muted';
}

const Stat = ({ icon: Icon, label, value, tone = 'default' }: StatProps) => (
  <div>
    <dt className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-slate-500">
      <Icon
        className={cn(
          'h-3.5 w-3.5',
          tone === 'active' ? 'text-emerald-500' : tone === 'muted' ? 'text-slate-400' : 'text-primary',
        )}
        aria-hidden="true"
      />
      {label}
    </dt>
    <dd className="mt-1 text-2xl font-extrabold text-slate-900">{value}</dd>
  </div>
);

export default BranchDetail;
