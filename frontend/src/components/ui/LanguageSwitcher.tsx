import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import type { Lang } from '../../hooks/useLanguage';
import { ui } from '../../data/ui';
import { tr } from '../../lib/i18n';
import { cn } from '../../lib/cn';

interface LanguageSwitcherProps {
  value: Lang;
  onChange: (lang: Lang) => void;
  /** `dark` — ko'k navbar ustida, `light` — oq fonda (mobil menyu) */
  variant?: 'dark' | 'light';
  /** `sm` — xizmat qatori uchun ixcham o'lcham */
  size?: 'sm' | 'md';
  className?: string;
}

const LANGS: { code: Lang; label: string; title: string }[] = [
  { code: 'uz', label: 'UZ', title: "O'zbekcha" },
  { code: 'ru', label: 'RU', title: 'Русский' },
  { code: 'en', label: 'ENG', title: 'English' },
];

/**
 * UZ / RU / ENG tanlagichi — select ko'rinishida.
 *
 * Tugma joriy tilni ko'rsatadi; bosilganda ostida tillar vertikal ro'yxat
 * (flex-col) bo'lib ochiladi. Tashqariga bosilganda yoki Esc bilan yopiladi.
 */
const LanguageSwitcher = ({
  value,
  onChange,
  variant = 'dark',
  size = 'md',
  className,
}: LanguageSwitcherProps) => {
  const isDark = variant === 'dark';
  const isSmall = size === 'sm';
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const current = LANGS.find((lang) => lang.code === value) ?? LANGS[0];

  // Tashqariga bosilganda / Esc bosilganda yopish
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const select = (lang: Lang) => {
    onChange(lang);
    setOpen(false);
  };

  return (
    <div ref={rootRef} className={cn('relative inline-block shrink-0', className)}>
      <button
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`${tr(ui.common.siteLang, value)}: ${current.title}`}
        title={current.title}
        className={cn(
          'inline-flex items-center gap-1 rounded-full font-bold uppercase tracking-wide transition-colors duration-200',
          isSmall ? 'px-2.5 py-1 text-[0.6875rem]' : 'px-3 py-1.5 text-xs',
          isDark
            ? 'bg-white/10 text-white ring-1 ring-white/15 hover:bg-white/20'
            : 'bg-primary-50 text-primary ring-1 ring-primary-100 hover:bg-primary-100 hover:text-primary-dark',
        )}
      >
        {current.label}
        <ChevronDown
          className={cn(
            'transition-transform duration-200',
            isSmall ? 'h-3 w-3' : 'h-3.5 w-3.5',
            open && 'rotate-180',
          )}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-label={tr(ui.common.siteLang, value)}
          className={cn(
            'absolute right-0 z-50 mt-1.5 flex min-w-[8.5rem] flex-col overflow-hidden rounded-xl p-1 shadow-lg animate-fade-in-up [animation-duration:200ms]',
            isDark
              ? 'bg-primary-900 ring-1 ring-white/15'
              : 'bg-white ring-1 ring-slate-200',
          )}
        >
          {LANGS.map((lang) => {
            const active = lang.code === value;
            return (
              <li key={lang.code} role="option" aria-selected={active}>
                <button
                  type="button"
                  onClick={() => select(lang.code)}
                  className={cn(
                    'flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors',
                    active
                      ? isDark
                        ? 'bg-white/15 text-white'
                        : 'bg-primary-50 text-primary'
                      : isDark
                        ? 'text-white/75 hover:bg-white/10 hover:text-white'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-primary',
                  )}
                >
                  <span className="flex items-center gap-2">
                    <span className="w-8 text-xs font-bold uppercase tracking-wide">{lang.label}</span>
                    <span className="font-medium">{lang.title}</span>
                  </span>
                  {active && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default LanguageSwitcher;
