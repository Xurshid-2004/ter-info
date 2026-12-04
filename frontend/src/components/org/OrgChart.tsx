import type { CSSProperties } from 'react';
import { ArrowRight, Building2, Network } from 'lucide-react';
import { orgBranches, orgRootLabel, type OrgBranch } from '../../data/org';
import { ROUTES } from '../../data/navigation';
import { site } from '../../data/site';
import { ui } from '../../data/ui';
import { fmt, useT } from '../../lib/i18n';
import { cn } from '../../lib/cn';

/**
 * Tashkiliy sxema.
 *
 * Ulanish chiziqlari har bir tugunning o'z elementlari orqali chiziladi —
 * matn uzunligi yoki ekran o'lchami o'zgarsa ham sxema buzilmaydi.
 * Ustunlar soni bo'limlar soniga teng (`--cols`) — bo'lim qo'shilsa yoki
 * olib tashlansa ham daraxt markazda qoladi. Mobil ekranda vertikal ustun.
 */
const OrgChart = () => {
  const t = useT();

  return (
    <div className="w-full">
      {/* Ildiz tugun */}
      <div className="flex flex-col items-center">
        <div className="relative z-10 w-full max-w-xl overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-primary to-sky-600 px-8 py-6 text-center shadow-lifted">
          <span aria-hidden="true" className="absolute -top-14 -left-10 h-36 w-36 rounded-full bg-white/10" />
          <span aria-hidden="true" className="absolute -right-10 -bottom-16 h-36 w-36 rounded-full bg-white/[0.07]" />
          <span className="relative mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-white ring-1 ring-white/25">
            <Network className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="relative block text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-sky-100/90">
            {t(site.name)}
          </span>
          <p className="relative mt-1.5 text-lg font-extrabold leading-snug text-white md:text-xl">
            {t(orgRootLabel)}
          </p>
        </div>

        {/* Ildizdan shoxlarga tushuvchi vertikal chiziq */}
        <div className="h-10 w-0.5 bg-primary/25 lg:h-12" aria-hidden="true" />
      </div>

      <div
        className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-[repeat(var(--cols),minmax(0,1fr))] lg:gap-6"
        style={{ '--cols': orgBranches.length } as CSSProperties}
      >
        {orgBranches.map((branch, index) => (
          <BranchColumn
            key={branch.id}
            branch={branch}
            index={index}
            isFirst={index === 0}
            isLast={index === orgBranches.length - 1}
          />
        ))}
      </div>
    </div>
  );
};

interface BranchColumnProps {
  branch: OrgBranch;
  index: number;
  isFirst: boolean;
  isLast: boolean;
}

const BranchColumn = ({ branch, index, isFirst, isLast }: BranchColumnProps) => {
  const t = useT();
  const conserved = branch.units.filter((u) => u.status === 'conservation').length;
  const active = branch.units.length - conserved;

  return (
    <section
      id={branch.id}
      aria-labelledby={`${branch.id}-title`}
      className="reveal relative flex scroll-mt-32 flex-col items-center"
      style={{ '--reveal-delay': `${index * 80}ms` } as CSSProperties}
    >
      {/*
        Gorizontal bog'lovchi chiziq — faqat lg ekranlarda. Ustunlar orasidagi
        `gap-6` (1.5rem) uzilib qolmasligi uchun har bo'lak yarim gap (0.75rem) ga cho'ziladi.
      */}
      <span
        aria-hidden="true"
        className={cn(
          'absolute top-0 hidden h-0.5 bg-primary/25 lg:block',
          isFirst ? 'left-1/2 -right-3' : isLast ? '-left-3 right-1/2' : '-inset-x-3',
        )}
      />
      {/* Chiziqdan kartaga tushuvchi bo'g'in va tugun nuqtasi */}
      <span aria-hidden="true" className="hidden h-6 w-0.5 bg-primary/25 lg:block" />
      <span
        aria-hidden="true"
        className="relative z-10 -mt-1 mb-[-5px] hidden h-2.5 w-2.5 rounded-full border-2 border-white bg-primary shadow lg:block"
      />

      {/* Bo'lim kartasi — bosilganda o'sha bo'limning alohida sahifasi ochiladi */}
      <a
        href={`#${ROUTES.orgBranch(branch.id)}`}
        className="group/branch relative block w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lifted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary to-sky-400"
        />

        {/*
          Barcha kartalar bir xil balandlikda bo'lsin (ostidagi ro'yxatlar bir
          chiziqdan boshlansin): nom bitta qator, hududlar aniq ikki qator,
          ko'rsatkich esa matnli belgilar o'rniga bitta chiziq.
        */}
        <div className="flex items-center justify-between gap-2">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary ring-1 ring-primary/10 transition-colors duration-300 group-hover/branch:bg-primary group-hover/branch:text-white"
          >
            <Building2 className="h-5 w-5" />
          </span>
          {conserved > 0 && (
            <span
              className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[0.65rem] font-semibold text-slate-500"
              title={t(ui.branch.statConserved)}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-slate-400" aria-hidden="true" />
              {conserved}
              <span className="sr-only">{t(ui.branch.statConserved)}</span>
            </span>
          )}
        </div>

        <h3
          id={`${branch.id}-title`}
          className="mt-3 truncate text-base font-extrabold tracking-tight text-slate-900 transition-colors group-hover/branch:text-primary"
          title={branch.name}
        >
          {branch.name}
        </h3>
        <p
          className="mt-0.5 line-clamp-2 min-h-[2.0625rem] text-xs leading-snug text-slate-500"
          title={t(branch.region)}
        >
          {t(branch.region)}
        </p>

        {/* Faollik ko'rsatkichi */}
        <div className="mt-3">
          <div className="flex items-center justify-between text-[0.7rem] font-semibold">
            <span className="flex items-center gap-1.5 text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
              {t(ui.branch.statActive)}
            </span>
            <span className="tabular-nums text-slate-500">
              {active} / {branch.units.length}
            </span>
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-500"
              style={{ width: `${(active / Math.max(branch.units.length, 1)) * 100}%` }}
            />
          </div>
        </div>

        <span className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-primary">
          {fmt(t(ui.orgPage.unitsShort), { n: branch.units.length })}
          <span className="inline-flex items-center gap-1">
            {t(ui.orgPage.viewBranch)}
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover/branch:translate-x-1"
              aria-hidden="true"
            />
          </span>
        </span>
      </a>

      {/*
        Bo'ysunuvchi birliklar. Vertikal "umurtqa" ro'yxatning o'zida (uzluksiz
        chiziq), gorizontal "tirnoqcha" esa har bir elementda.
      */}
      <ul className="relative mt-5 w-full space-y-2 pl-6 before:absolute before:-top-5 before:bottom-[1.15rem] before:left-2 before:w-0.5 before:rounded-full before:bg-primary/15">
        {branch.units.map((unit) => {
          const isConserved = unit.status === 'conservation';
          return (
            <li
              key={unit.id}
              className={cn(
                'relative flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-[0.8125rem] font-medium transition-all duration-200',
                'after:absolute after:top-1/2 after:-left-4 after:h-0.5 after:w-4 after:bg-primary/15',
                isConserved
                  ? 'border-dashed border-slate-300 bg-slate-50/80 text-slate-400'
                  : 'border-slate-200 bg-white text-slate-700 hover:translate-x-0.5 hover:border-primary/30 hover:bg-primary-50/60 hover:text-primary',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'h-2 w-2 shrink-0 rounded-full',
                  isConserved ? 'bg-slate-300' : 'bg-emerald-500 ring-4 ring-emerald-500/15',
                )}
              />
              <span className="min-w-0 flex-1 truncate">{unit.name}</span>
              {isConserved && (
                <span className="shrink-0 rounded-md bg-slate-200/70 px-1.5 py-0.5 text-[0.625rem] font-semibold uppercase tracking-wide text-slate-500">
                  {t(ui.branch.conserved)}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default OrgChart;
