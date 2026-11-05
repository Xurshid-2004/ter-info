import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import type { NavLeaf } from '../../data/navigation';
import { useHoverCapable } from '../../hooks/useMediaQuery';
import { cn } from '../../lib/cn';

interface NavDropdownProps {
  label: string;
  items: NavLeaf[];
  layout?: 'list' | 'mega';
  footer?: NavLeaf;
  /** Menyu ichidagi biror band joriy sahifaga mos kelsa */
  isActive?: boolean;
  /** Alohida bandni ajratib ko'rsatish uchun */
  isItemActive?: (href: string) => boolean;
}

/** Kursor tugmadan panelga o'tayotganda menyu yopilib qolmasligi uchun kechikish. */
const OPEN_DELAY_MS = 70;
const CLOSE_DELAY_MS = 180;

/**
 * Desktop navigatsiya menyusi (WAI-ARIA "disclosure navigation" namunasi).
 *
 * Holat React'da saqlanadi — shu sababli `aria-expanded` rost qiymat qaytaradi.
 * Yopiq panel `inert` bo'ladi: u DOM'da qolsa ham skrinrider va Tab tartibiga
 * tushmaydi (faqat `tabIndex={-1}` qo'yish bunga yetmaydi — matn baribir
 * o'qib eshittiriladi).
 *
 * Klaviatura: Enter/Bo'sh joy — ochish, ↓/↑ — bandlar bo'ylab, Home/End —
 * chekkalarga, Esc — yopib tugmaga qaytish. Tab bandlar bo'ylab o'tadi va
 * oxiridan chiqqanda menyu o'zi yopiladi.
 */
const NavDropdown = ({
  label,
  items,
  layout = 'list',
  footer,
  isActive = false,
  isItemActive,
}: NavDropdownProps) => {
  const [open, setOpen] = useState(false);
  const [align, setAlign] = useState<'left' | 'right'>('left');

  const containerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const timerRef = useRef(0);
  const pendingFocus = useRef<'first' | 'last' | null>(null);

  const menuId = useId();
  const hoverCapable = useHoverCapable();
  const isMega = layout === 'mega';

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = 0;
    }
  }, []);

  const scheduleOpen = useCallback(() => {
    clearTimer();
    timerRef.current = window.setTimeout(() => setOpen(true), OPEN_DELAY_MS);
  }, [clearTimer]);

  const scheduleClose = useCallback(() => {
    clearTimer();
    timerRef.current = window.setTimeout(() => setOpen(false), CLOSE_DELAY_MS);
  }, [clearTimer]);

  const close = useCallback(
    (returnFocus = false) => {
      clearTimer();
      setOpen(false);
      if (returnFocus) buttonRef.current?.focus();
    },
    [clearTimer],
  );

  useEffect(() => clearTimer, [clearTimer]);

  /** Panel ichidagi havolalar bo'ylab fokusni siljitadi. */
  const moveFocus = useCallback((to: 'next' | 'previous' | 'first' | 'last') => {
    const links = Array.from(panelRef.current?.querySelectorAll<HTMLAnchorElement>('a[href]') ?? []);
    if (links.length === 0) return;

    if (to === 'first') return links[0].focus();
    if (to === 'last') return links[links.length - 1].focus();

    const step = to === 'next' ? 1 : -1;
    const current = links.indexOf(document.activeElement as HTMLAnchorElement);
    const next =
      current === -1 ? (step === 1 ? 0 : links.length - 1) : (current + step + links.length) % links.length;

    links[next].focus();
  }, []);

  // Klaviatura bilan ochilganda fokus panel DOM'ga tushgandan keyin beriladi
  useEffect(() => {
    if (!open || !pendingFocus.current) return;
    const target = pendingFocus.current;
    pendingFocus.current = null;
    moveFocus(target);
  }, [open, moveFocus]);

  /*
    Panel qaysi chetga tekislanishi. O'ngdagi menyular `left-0` bo'lsa
    ekrandan chiqib ketib, sahifada gorizontal skroll paydo qiladi.
    Kenglik CSS'da qat'iy bo'lgani uchun uni ochilishdan oldin ham o'lchash
    mumkin — shu bois sakrash bo'lmaydi.
  */
  useLayoutEffect(() => {
    if (!open) return;
    const trigger = buttonRef.current;
    const panel = panelRef.current;
    if (!trigger || !panel) return;

    const { left } = trigger.getBoundingClientRect();
    setAlign(left + panel.offsetWidth > window.innerWidth - 16 ? 'right' : 'left');
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) close();
    };

    // Menyudan havola tanlangach hash o'zgaradi — menyu yopilsin
    const handleHashChange = () => close();

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('hashchange', handleHashChange);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, [open, close]);

  const handleKeyDown = (event: ReactKeyboardEvent) => {
    switch (event.key) {
      case 'Escape':
        if (!open) return;
        event.preventDefault();
        close(true);
        break;

      case 'ArrowDown':
        event.preventDefault();
        if (open) moveFocus('next');
        else {
          pendingFocus.current = 'first';
          clearTimer();
          setOpen(true);
        }
        break;

      case 'ArrowUp':
        event.preventDefault();
        if (open) moveFocus('previous');
        else {
          pendingFocus.current = 'last';
          clearTimer();
          setOpen(true);
        }
        break;

      case 'Home':
        if (!open) return;
        event.preventDefault();
        moveFocus('first');
        break;

      case 'End':
        if (!open) return;
        event.preventDefault();
        moveFocus('last');
        break;

      /*
        Tab maxsus ishlov talab qilmaydi: ochiq panel `inert` emas, shu bois
        fokus tabiiy tartibda bandlar bo'ylab yuradi, oxirgisidan chiqib
        ketganda esa quyidagi `onBlur` menyuni o'zi yopadi. Bu yerda majburan
        yopilsa, foydalanuvchi menyu ichiga Tab bilan umuman kira olmasdi.
      */
      default:
        break;
    }
  };

  const hoverProps = hoverCapable
    ? { onPointerEnter: scheduleOpen, onPointerLeave: scheduleClose }
    : {};

  return (
    <div
      ref={containerRef}
      className="relative"
      onKeyDown={handleKeyDown}
      {...hoverProps}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) close();
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => {
          clearTimer();
          setOpen((previous) => !previous);
        }}
        className={cn('nav-link', isActive && 'nav-link-active', open && 'nav-link-open')}
      >
        {label}
        <ChevronDown
          className={cn('h-4 w-4 opacity-70 transition-transform duration-300', open && 'rotate-180')}
          aria-hidden="true"
        />
      </button>

      {/* Tugma bilan panel orasidagi bo'shliq shu o'ramning ichida — kursor
          o'tayotganda `pointerleave` ishlamaydi va menyu yopilib qolmaydi. */}
      <div
        id={menuId}
        className={cn('dropdown-anchor', align === 'right' ? 'right-0' : 'left-0')}
        data-open={open}
        inert={!open}
      >
        <div ref={panelRef} className={cn('dropdown-panel', isMega ? 'w-[38rem]' : 'w-64')}>
          {isMega ? (
            <ul className="grid grid-cols-2 gap-1 p-2">
              {items.map((item) => {
                const current = isItemActive?.(item.href) ?? false;
                return (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      aria-current={current ? 'page' : undefined}
                      onClick={() => close()}
                      className={cn('mega-item group/mega', current && 'mega-item-active')}
                    >
                      <span className="mega-badge" aria-hidden="true">
                        {item.badge}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-white">
                          {item.label}
                        </span>
                        {item.description && (
                          <span className="mt-0.5 block truncate text-xs text-slate-300">
                            {item.description}
                          </span>
                        )}
                        {item.meta && (
                          <span className="mt-1.5 inline-flex items-center rounded-md bg-white/10 px-1.5 py-0.5 text-[0.6875rem] font-medium text-white/80 transition-colors group-hover/mega:bg-white/20 group-hover/mega:text-white">
                            {item.meta}
                          </span>
                        )}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          ) : (
            <ul className="p-2">
              {items.map((item) => {
                const current = isItemActive?.(item.href) ?? false;
                return (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      aria-current={current ? 'page' : undefined}
                      onClick={() => close()}
                      className={cn('dropdown-item group/item', current && 'dropdown-item-active')}
                    >
                      <span
                        className={cn(
                          'mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full transition-colors',
                          current ? 'bg-primary' : 'bg-primary-200 group-hover/item:bg-primary',
                        )}
                        aria-hidden="true"
                      />
                      <span className="flex min-w-0 flex-col">
                        <span
                          className={cn(
                            'font-semibold transition-colors',
                            current ? 'text-accent' : 'text-white group-hover/item:text-accent',
                          )}
                        >
                          {item.label}
                        </span>
                        {item.description && (
                          <span className="mt-0.5 text-xs text-slate-300">{item.description}</span>
                        )}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          )}

          {footer && (
            <a
              href={footer.href}
              onClick={() => close()}
              className="dropdown-footer group/footer"
            >
              <span className="flex flex-col">
                <span className="text-sm font-semibold text-white/90">{footer.label}</span>
                {footer.description && (
                  <span className="mt-0.5 text-xs text-slate-400">{footer.description}</span>
                )}
              </span>
              <ArrowRight
                className="h-4 w-4 shrink-0 text-accent transition-transform duration-300 group-hover/footer:translate-x-1"
                aria-hidden="true"
              />
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

export default NavDropdown;
