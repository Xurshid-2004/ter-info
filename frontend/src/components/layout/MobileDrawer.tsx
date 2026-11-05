import { useEffect, useRef, useState } from 'react';
import { CircleUserRound, Mail, MapPin, Phone, X } from 'lucide-react';
import Logo from '../ui/Logo';
import MobileNavGroup from '../ui/MobileNavGroup';
import LanguageSwitcher from '../ui/LanguageSwitcher';
import { contacts } from '../../data/site';
import type { NavEntry } from '../../data/navigation';
import type { Lang } from '../../hooks/useLanguage';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { ROUTES } from '../../data/navigation';
import { ui } from '../../data/ui';
import { useAuth } from '../../lib/auth';
import { useT } from '../../lib/i18n';
import { cn } from '../../lib/cn';

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
  entries: NavEntry[];
  isEntryActive: (href: string) => boolean;
  isMenuActive: (hrefs: string[]) => boolean;
  lang: Lang;
  onLangChange: (lang: Lang) => void;
}

/** Bandlarning ketma-ket chiqishi — har biri oldingisidan shuncha ms keyin. */
const STAGGER_MS = 45;

/**
 * Mobil navigatsiya paneli.
 *
 * To'liq balandlikdagi chetdan chiqadigan oyna: bandlar soni ko'p bo'lsa ham
 * ro'yxat qulay skroll qilinadi va sahifa kontenti orqada xira qoladi.
 *
 * Yopiq holatda ham DOM'da turadi (animatsiya uchun), lekin `inert` bo'ladi —
 * ya'ni Tab tartibiga ham, skrinriderga ham tushmaydi. Ochilganda fokus panel
 * ichida qulflanadi va yopilganda uni ochgan tugmaga qaytariladi.
 */
const MobileDrawer = ({
  open,
  onClose,
  entries,
  isEntryActive,
  isMenuActive,
  lang,
  onLangChange,
}: MobileDrawerProps) => {
  const t = useT();
  const { isAnyAdmin, openLogin } = useAuth();
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useBodyScrollLock(open);
  useFocusTrap(panelRef, open);

  // Yopilgach akkordeonlar ham yig'ilsin — qayta ochilganda menyu toza boshlanadi
  useEffect(() => {
    if (open) return;
    const timer = window.setTimeout(() => setOpenGroup(null), 300);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  /** Bandning chiqish kechikishi — yopilayotganda kechikish bo'lmaydi. */
  const stagger = (index: number) => ({
    transitionDelay: open ? `${80 + index * STAGGER_MS}ms` : '0ms',
  });

  return (
    <div
      className={cn('fixed inset-0 z-[60] lg:hidden', !open && 'pointer-events-none')}
      inert={!open}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        onClick={onClose}
        className={cn(
          'absolute inset-0 h-full w-full cursor-default bg-slate-950/60 backdrop-blur-sm transition-opacity duration-300',
          open ? 'opacity-100' : 'opacity-0',
        )}
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={t(ui.common.mainMenu)}
        tabIndex={-1}
        className={cn(
          'absolute inset-y-0 right-0 flex h-[100dvh] w-[min(23rem,88vw)] flex-col bg-primary-950/95 backdrop-blur-xl shadow-[0_0_40px_rgba(0,0,0,0.5)] outline-none',
          'transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
          open ? 'translate-x-0' : 'translate-x-full',
        )}
      >
        {/* Sarlavha */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
          <a href="#/" onClick={onClose} className="rounded-lg" aria-label={t(ui.common.home)}>
            <Logo size="sm" showTitle titleVariant="short" variant="dark" />
          </a>

          <button
            type="button"
            onClick={onClose}
            aria-label={t(ui.common.closeMenu)}
            className="rounded-xl p-2 text-white/50 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Bandlar */}
        <nav aria-label={t(ui.common.mobileNav)} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-2">
          {entries.map((entry, index) => (
            <div
              key={entry.kind === 'link' ? entry.href : entry.id}
              style={stagger(index)}
              className={cn(
                'transition-all duration-300 ease-out',
                open ? 'translate-x-0 opacity-100' : 'translate-x-4 opacity-0',
              )}
            >
              {entry.kind === 'link' ? (
                <a
                  href={entry.href}
                  onClick={onClose}
                  aria-current={isEntryActive(entry.href) ? 'page' : undefined}
                  className={cn(
                    'mobile-nav-link',
                    isEntryActive(entry.href) && 'mobile-nav-link-active',
                  )}
                >
                  {entry.label}
                </a>
              ) : (
                <MobileNavGroup
                  label={entry.label}
                  items={entry.items}
                  footer={entry.footer}
                  isActive={isMenuActive(entry.items.map((item) => item.href))}
                  isItemActive={isEntryActive}
                  isOpen={openGroup === entry.id}
                  onToggle={() =>
                    setOpenGroup((previous) => (previous === entry.id ? null : entry.id))
                  }
                  onNavigate={onClose}
                />
              )}
            </div>
          ))}
        </nav>

        {/* Pastki qism — aloqa va til */}
        <div className="shrink-0 space-y-3 border-t border-white/10 px-4 py-4">
          {isAnyAdmin ? (
            <a href={`#${ROUTES.admin}`} onClick={onClose} className="btn-accent w-full">
              <CircleUserRound className="h-4 w-4" aria-hidden="true" />
              {t(ui.auth.adminPanel)}
            </a>
          ) : (
            <button
              type="button"
              onClick={() => {
                onClose();
                openLogin({ redirectTo: `#${ROUTES.admin}` });
              }}
              className="btn-on-dark w-full"
            >
              <CircleUserRound className="h-4 w-4" aria-hidden="true" />
              {t(ui.common.login)}
            </button>
          )}

          <a href={contacts.phone.href} className="btn-primary w-full">
            <Phone className="h-4 w-4" aria-hidden="true" />
            {contacts.phone.display}
          </a>

          <div className="space-y-1.5 text-xs text-white/60">
            <a href={contacts.email.href} className="flex items-center gap-2 hover:text-white transition-colors">
              <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {contacts.email.display}
            </a>
            <p className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {t(contacts.address.line1)} {t(contacts.address.line2)}
              </span>
            </p>
          </div>

          <div className="flex justify-center pt-1">
            <LanguageSwitcher value={lang} onChange={onLangChange} variant="dark" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MobileDrawer;
