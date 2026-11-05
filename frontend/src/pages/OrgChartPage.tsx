import type { ReactNode } from 'react';
import { ChevronRight, Home, Printer } from 'lucide-react';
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
        </Container>
      </section>

      {/* Bo'limlar bo'yicha tez o'tish */}
      {/* Navbar skroll holatida 4.5rem balandlikda — chiplar aynan uning ostiga yopishadi */}
      <div className="sticky top-[4.5rem] z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
        <Container size="wide">
          <nav className="flex gap-2 overflow-x-auto py-3" aria-label={t(ui.orgPage.filterAria)}>
            <FilterChip href={`#${ROUTES.org}`} active={!activeId}>
              {t(ui.common.all)}
            </FilterChip>
            {orgBranches.map((item) => (
              <FilterChip
                key={item.id}
                href={`#${ROUTES.orgBranch(item.id)}`}
                active={activeId === item.id}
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
          {branch ? (
            <BranchDetail branch={branch} />
          ) : (
            <>
              <OrgChart />

              <p className="mt-12 flex items-center justify-center gap-2 text-xs text-slate-500">
                <span
                  className="inline-block h-3 w-6 rounded border border-dashed border-slate-300 bg-slate-50"
                  aria-hidden="true"
                />
                {t(ui.orgPage.legend)}
              </p>
            </>
          )}
        </Container>
      </section>
    </>
  );
};

interface FilterChipProps {
  href: string;
  active: boolean;
  children: ReactNode;
}

const FilterChip = ({ href, active, children }: FilterChipProps) => (
  <a
    href={href}
    aria-current={active ? 'page' : undefined}
    className={cn(
      'shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold transition-colors duration-200',
      active
        ? 'bg-primary text-white'
        : 'bg-slate-100 text-slate-600 hover:bg-primary-50 hover:text-primary',
    )}
  >
    {children}
  </a>
);

export default OrgChartPage;
