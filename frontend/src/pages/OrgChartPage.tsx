import type { ReactNode } from 'react';
import { Building2, ChevronRight, Home, LayoutGrid, Printer, type LucideIcon } from 'lucide-react';
import Container from '../components/ui/Container';
import OrgChart from '../components/org/OrgChart';
import BranchDetail from '../components/org/BranchDetail';
import { ROUTES } from '../data/navigation';
import { branchStats, findBranch, orgBranches, orgRootLabel, orgStats } from '../data/org';
import { ui } from '../data/ui';
import { fmt, useLanguage, useT } from '../lib/i18n';
import { cn } from '../lib/cn';

interface OrgChartPageProps {
  /** URL'dagi ikkinchi segment: `#/tarkibiy/buxoro` -> "buxoro" */
  branchId?: string;
}

const OrgChartPage = ({ branchId }: OrgChartPageProps) => {
  const t = useT();
  const { lang } = useLanguage();
  const branch = findBranch(branchId);
  // Noto'g'ri segment berilsa ham sahifa to'liq sxemani ko'rsatadi
  const activeId = branch?.id;

  return (
    <>
      {/* Sarlavha bloki */}
      <section className="bg-primary-950 pb-14 pt-12" aria-labelledby="org-heading">
        <Container size="wide">
          <nav aria-label={t(ui.orgPage.breadcrumb)} className="mb-6">
            <ol className="flex flex-wrap items-center gap-1.5 text-sm text-slate-400">
              <li>
                <a
                  href="#/"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
                >
                  <Home className="h-3.5 w-3.5" aria-hidden="true" />
                  {t(ui.common.home)}
                </a>
              </li>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              <li>
                {branch ? (
                  <a href={`#${ROUTES.org}`} className="transition-colors hover:text-white">
                    {t(ui.common.orgStructures)}
                  </a>
                ) : (
                  <span className="font-medium text-white" aria-current="page">
                    {t(ui.common.orgStructures)}
                  </span>
                )}
              </li>
              {branch && (
                <>
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  <li className="font-medium text-white" aria-current="page">
                    {branch.name}
                  </li>
                </>
              )}
            </ol>
          </nav>

          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <span className="badge badge-dark">
                {branch ? t(ui.orgPage.regionalDept) : t(ui.orgPage.orgStructure)}
              </span>
              <h1
                id="org-heading"
                className="mt-4 text-3xl font-extrabold leading-tight text-white md:text-4xl"
              >
                {branch ? branch.name : t(orgRootLabel)}
              </h1>
              <p className="mt-3 max-w-2xl text-slate-400">
                {branch
                  ? fmt(t(ui.orgPage.unitCountLine), {
                      region: t(branch.region),
                      n: branchStats(branch, lang).unitCount,
                    })
                  : fmt(t(ui.orgPage.summaryLine), {
                      b: orgStats.branchCount,
                      u: orgStats.unitCount,
                    })}
              </p>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="btn-on-dark shrink-0 self-start md:self-auto"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              {t(ui.common.print)}
            </button>
          </div>

          {/* Umumiy ko'rsatkichlar — faqat to'liq sxemada (bo'lim sahifasida o'zining ko'rsatkichlari bor) */}
          {!branch && (
            <dl className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4">
              {[
                { label: t(ui.about.statRegional), value: orgStats.branchCount },
                { label: t(ui.branch.statUnit), value: orgStats.unitCount },
                { label: t(ui.branch.statActive), value: orgStats.activeUnitCount },
                { label: t(ui.branch.statCoverage), value: orgStats.regionCount },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4 backdrop-blur-sm"
                >
                  <dt className="text-xs font-medium text-slate-400">{stat.label}</dt>
                  <dd className="mt-1 text-2xl font-extrabold tabular-nums text-white md:text-3xl">{stat.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </Container>
      </section>

      {/* Bo'limlar bo'yicha tez o'tish */}
      {/* Navbar skroll holatida 4.5rem balandlikda — chiplar aynan uning ostiga yopishadi */}
      {/* Katta ekranda (xl+) bu chiplar o'rniga chapdagi yon panel ishlatiladi */}
      <div className="sticky top-[4.5rem] z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md xl:hidden">
        <Container size="wide">
          <nav className="flex gap-2 overflow-x-auto py-3" aria-label={t(ui.orgPage.filterAria)}>
            <FilterChip href={`#${ROUTES.org}`} active={!activeId} count={orgStats.unitCount}>
              {t(ui.common.all)}
            </FilterChip>
            {orgBranches.map((item) => (
              <FilterChip
                key={item.id}
                href={`#${ROUTES.orgBranch(item.id)}`}
                active={activeId === item.id}
                count={item.units.length}
              >
                {item.name}
              </FilterChip>
            ))}
          </nav>
        </Container>
      </div>

      {/* Bo'lim tanlangan bo'lsa — faqat o'sha bo'lim ma'lumoti, aks holda to'liq sxema */}
      <section className="bg-grid bg-surface-muted py-14 md:py-20">
        <Container size="wide">
          <div className="xl:grid xl:grid-cols-[17rem_minmax(0,1fr)] xl:items-start xl:gap-8">
          {/* Yon panel — faqat xl+ ekranlarda */}
          <aside className="sticky top-24 hidden xl:block">
            <nav
              aria-label={t(ui.orgPage.filterAria)}
              className="overflow-hidden rounded-3xl border border-white/60 bg-white/70 p-2 shadow-[0_20px_50px_-20px_rgba(15,23,42,0.25)] ring-1 ring-slate-900/5 backdrop-blur-xl"
            >
              {/* Umumiy ko'rsatkich bloki */}
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary via-primary to-sky-600 p-4 text-white">
                <span aria-hidden="true" className="absolute -top-10 -right-8 h-28 w-28 rounded-full bg-white/10" />
                <span aria-hidden="true" className="absolute -bottom-12 -left-6 h-24 w-24 rounded-full bg-white/[0.07]" />
                <p className="relative text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-sky-100/90">
                  {t(ui.orgPage.orgStructure)}
                </p>
                <p className="relative mt-1 flex items-baseline gap-1.5">
                  <span className="text-3xl font-extrabold tabular-nums">{orgStats.unitCount}</span>
                  <span className="text-xs text-white/75">{t(ui.branch.statUnit)}</span>
                </p>
                <div className="relative mt-3 h-1.5 overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full rounded-full bg-emerald-300"
                    style={{ width: `${(orgStats.activeUnitCount / Math.max(orgStats.unitCount, 1)) * 100}%` }}
                  />
                </div>
                <p className="relative mt-1.5 text-[0.7rem] text-white/80">
                  {t(ui.branch.statActive)}: {orgStats.activeUnitCount} / {orgStats.unitCount}
                </p>
              </div>

              <p className="px-3 pt-4 pb-2 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-slate-400">
                {t(ui.about.statRegional)}
              </p>
              <ul className="space-y-1">
                <li>
                  <SidebarLink
                    href={`#${ROUTES.org}`}
                    active={!activeId}
                    count={orgStats.unitCount}
                    activeCount={orgStats.activeUnitCount}
                    icon={LayoutGrid}
                    title={t(ui.common.all)}
                    subtitle={t(ui.orgPage.orgStructure)}
                  />
                </li>
                {orgBranches.map((item) => (
                  <li key={item.id}>
                    <SidebarLink
                      href={`#${ROUTES.orgBranch(item.id)}`}
                      active={activeId === item.id}
                      count={item.units.length}
                      activeCount={item.units.filter((u) => u.status !== 'conservation').length}
                      icon={Building2}
                      title={item.name}
                      subtitle={t(item.region)}
                    />
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          <div className="min-w-0">
          {branch ? (
            <BranchDetail branch={branch} />
          ) : (
            <>
              <OrgChart />

              <div className="mx-auto mt-14 flex w-fit flex-wrap items-center justify-center gap-x-6 gap-y-2 rounded-full border border-slate-200 bg-white/80 px-5 py-2.5 text-xs text-slate-500 shadow-card backdrop-blur">
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 ring-4 ring-emerald-500/15" aria-hidden="true" />
                  {t(ui.orgPage.legendActive)}
                </span>
                <span className="flex items-center gap-2">
                  <span
                    className="inline-block h-3 w-6 rounded border border-dashed border-slate-300 bg-slate-50"
                    aria-hidden="true"
                  />
                  {t(ui.orgPage.legend)}
                </span>
              </div>
            </>
          )}
          </div>
          </div>
        </Container>
      </section>
    </>
  );
};

interface SidebarLinkProps {
  href: string;
  active: boolean;
  count: number;
  activeCount: number;
  icon: LucideIcon;
  title: string;
  subtitle: string;
}

const SidebarLink = ({ href, active, count, activeCount, icon: Icon, title, subtitle }: SidebarLinkProps) => (
  <a
    href={href}
    aria-current={active ? 'page' : undefined}
    className={cn(
      'group relative flex items-center gap-3 rounded-2xl px-3 py-2.5 transition-all duration-300',
      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
      active
        ? 'bg-gradient-to-r from-primary-50 to-sky-50 text-primary ring-1 ring-primary/15'
        : 'text-slate-700 hover:translate-x-0.5 hover:bg-slate-50',
    )}
  >
    {/* Tanlangan bo'lim indikatori */}
    <span
      aria-hidden="true"
      className={cn(
        'absolute top-1/2 -left-2 h-7 w-1 -translate-y-1/2 rounded-r-full bg-gradient-to-b from-primary to-sky-400 transition-all duration-300',
        active ? 'opacity-100' : 'scale-y-0 opacity-0',
      )}
    />
    <span
      aria-hidden="true"
      className={cn(
        'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-all duration-300',
        active
          ? 'bg-gradient-to-br from-primary to-sky-500 text-white shadow-lg shadow-primary/30'
          : 'bg-slate-100 text-slate-500 group-hover:bg-white group-hover:text-primary group-hover:shadow-sm',
      )}
    >
      <Icon className="h-[18px] w-[18px]" />
    </span>
    <span className="min-w-0 flex-1">
      <span className="flex items-center justify-between gap-2">
        <span className={cn('truncate text-sm font-semibold', !active && 'group-hover:text-primary')}>{title}</span>
        <span
          className={cn(
            'shrink-0 rounded-full px-2 py-0.5 text-[0.7rem] font-bold tabular-nums',
            active ? 'bg-primary text-white' : 'bg-slate-100 text-slate-500',
          )}
        >
          {count}
        </span>
      </span>
      <span className="mt-0.5 block truncate text-xs text-slate-400">{subtitle}</span>
      {/* Faollik ulushi */}
      <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
        <span
          className="block h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-500 transition-all duration-500"
          style={{ width: `${(activeCount / Math.max(count, 1)) * 100}%` }}
        />
      </span>
    </span>
  </a>
);

interface FilterChipProps {
  href: string;
  active: boolean;
  count: number;
  children: ReactNode;
}

const FilterChip = ({ href, active, count, children }: FilterChipProps) => (
  <a
    href={href}
    aria-current={active ? 'page' : undefined}
    className={cn(
      'inline-flex shrink-0 items-center gap-2 rounded-full border py-1.5 pr-1.5 pl-4 text-sm font-semibold transition-all duration-200',
      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
      active
        ? 'border-primary bg-primary text-white shadow-md shadow-primary/25'
        : 'border-slate-200 bg-white text-slate-600 hover:border-primary/40 hover:bg-primary-50 hover:text-primary',
    )}
  >
    {children}
    <span
      className={cn(
        'min-w-[1.5rem] rounded-full px-1.5 py-0.5 text-center text-xs tabular-nums',
        active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500',
      )}
    >
      {count}
    </span>
  </a>
);

export default OrgChartPage;
