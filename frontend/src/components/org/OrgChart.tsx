import type { CSSProperties } from 'react';
import { Building2, PauseCircle } from 'lucide-react';
import { orgBranches, orgRootLabel, type OrgBranch } from '../../data/org';
import { ROUTES } from '../../data/navigation';
import { ui } from '../../data/ui';
import { useT } from '../../lib/i18n';
import { cn } from '../../lib/cn';

/**
 * Tashkiliy sxema.
 *
 * Ulanish chiziqlari absolyut joylashtirilgan `top-16`/`top-24` emas,
 * balki har bir tugunning o'z `::before`/`::after` elementlari orqali
 * chiziladi — shu sababli matn uzunligi yoki ekran o'lchami o'zgarsa ham
 * sxema buzilmaydi. Mobil ekranda daraxt vertikal ustunga aylanadi.
 */
const OrgChart = () => {
  const t = useT();

  return (
  <div className="w-full">
    {/* Ildiz tugun */}
    <div className="flex flex-col items-center">
      <div className="relative z-10 max-w-md rounded-2xl bg-primary px-8 py-5 text-center shadow-lifted">
        <span className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-primary-200">
          {t(ui.orgPage.department)}
        </span>
        <p className="mt-1 text-base font-bold leading-snug text-white md:text-lg">
          {t(orgRootLabel)}
        </p>
      </div>

      {/* Ildizdan shoxlarga tushuvchi vertikal chiziq */}
      <div className="h-10 w-px bg-slate-300 lg:h-12" aria-hidden="true" />
    </div>

    {/*
      Desktop: 5 ta ustun, ustki gorizontal chiziq bilan bog'langan.
      Mobil: ustma-ust joylashgan kartalar (gorizontal skroll yo'q).
    */}
    <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-5 lg:gap-5">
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

  return (
  <section
    id={branch.id}
    aria-labelledby={`${branch.id}-title`}
    className="reveal relative flex scroll-mt-32 flex-col items-center"
    style={{ '--reveal-delay': `${index * 80}ms` } as CSSProperties}
  >
    {/*
      Gorizontal bog'lovchi chiziq — faqat lg ekranlarda.
      Ustunlar orasidagi `gap-5` (1.25rem) tufayli chiziq uzilib qolmasligi uchun
      har bir bo'lak ikki tomonga yarim gap (0.625rem = 2.5) ga cho'ziladi.
    */}
    <span
      aria-hidden="true"
      className={cn(
        'absolute top-0 hidden h-px bg-slate-300 lg:block',
        isFirst ? 'left-1/2 -right-2.5' : isLast ? '-left-2.5 right-1/2' : '-inset-x-2.5',
      )}
    />
    {/* Chiziqdan kartaga tushuvchi vertikal bo'g'in */}
    <span aria-hidden="true" className="hidden h-6 w-px bg-slate-300 lg:block" />

    {/* Bo'lim sarlavhasi — bosilganda o'sha bo'limning alohida sahifasi ochiladi */}
    <a
      href={`#${ROUTES.orgBranch(branch.id)}`}
      className="group/branch block w-full rounded-xl border-2 border-slate-200 bg-white px-4 py-4 text-center shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-primary hover:shadow-lifted"
    >
      <Building2
        className="mx-auto mb-2 h-5 w-5 text-slate-400 transition-colors group-hover/branch:text-primary"
        aria-hidden="true"
      />
      <h3
        id={`${branch.id}-title`}
        className="text-sm font-bold uppercase tracking-wide text-slate-900 transition-colors group-hover/branch:text-primary"
      >
        {branch.name}
      </h3>
      <p className="mt-1 text-xs leading-snug text-slate-500">{t(branch.region)}</p>
    </a>

    {/*
      Bo'ysunuvchi birliklar.
      Vertikal "umurtqa" ro'yxatning o'zida (uzluksiz chiziq), gorizontal
      "tirnoqcha" esa har bir elementda — shunda elementlar orasidagi bo'shliq
      chiziqni uzmaydi.
    */}
    <ul className="relative mt-5 w-full space-y-2 pl-6 lg:pl-5 before:absolute before:-top-5 before:bottom-4 before:left-0 before:w-px before:bg-slate-200">
      {branch.units.map((unit) => (
        <li
          key={unit.id}
          className={cn(
            'relative rounded-lg border bg-white px-3 py-2 text-xs font-medium transition-colors duration-200',
            'after:absolute after:top-1/2 after:h-px after:bg-slate-200',
            'after:-left-6 after:w-6 lg:after:-left-5 lg:after:w-5',
            unit.status === 'conservation'
              ? 'border-dashed border-slate-200 bg-slate-50 text-slate-400'
              : 'border-slate-200 text-slate-700 hover:border-primary-200 hover:bg-primary-50 hover:text-primary',
          )}
        >
          <span className="flex items-center justify-between gap-2">
            {unit.name}
            {unit.status === 'conservation' && (
              <span
                className="inline-flex shrink-0 items-center gap-1 text-[0.65rem] uppercase tracking-wide"
                title={t(ui.branch.conserved)}
              >
                <PauseCircle className="h-3 w-3" aria-hidden="true" />
                <span className="sr-only">{t(ui.branch.conserved)}</span>
              </span>
            )}
          </span>
        </li>
      ))}
    </ul>
  </section>
  );
};

export default OrgChart;
