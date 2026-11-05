import { useId } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import type { NavLeaf } from '../../data/navigation';
import { cn } from '../../lib/cn';

interface MobileNavGroupProps {
  label: string;
  items: NavLeaf[];
  footer?: NavLeaf;
  /** Guruh ichida joriy sahifa bormi */
  isActive?: boolean;
  isItemActive?: (href: string) => boolean;
  isOpen: boolean;
  onToggle: () => void;
  onNavigate: () => void;
}

/**
 * Mobil menyudagi yig'iladigan bo'lim.
 *
 * Yig'ilgan holatda ichki havolalar `inert` bo'ladi: ular ko'rinmasa ham
 * DOM'da qoladi, shu bois aks holda Tab bosgan foydalanuvchi ko'rinmas
 * havolalarga tushib qolardi.
 */
const MobileNavGroup = ({
  label,
  items,
  footer,
  isActive = false,
  isItemActive,
  isOpen,
  onToggle,
  onNavigate,
}: MobileNavGroupProps) => {
  const panelId = useId();

  return (
    <div>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={onToggle}
        className={cn('mobile-nav-link w-full justify-between', isActive && 'mobile-nav-link-active')}
      >
        {label}
        <ChevronDown
          className={cn(
            'h-4 w-4 shrink-0 text-slate-400 transition-transform duration-300',
            isOpen && 'rotate-180 text-primary',
          )}
          aria-hidden="true"
        />
      </button>

      <div
        id={panelId}
        inert={!isOpen}
        className={cn(
          'grid transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
          isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
        )}
      >
        <div className="overflow-hidden">
          <ul className="ml-4 space-y-0.5 border-l border-slate-200 py-1 pl-2">
            {items.map((item) => {
              const current = isItemActive?.(item.href) ?? false;
              return (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={current ? 'page' : undefined}
                    className={cn('mobile-sub-link', current && 'mobile-sub-link-active')}
                  >
                    <span className="block font-medium">{item.label}</span>
                    {item.meta && (
                      <span className="mt-0.5 block text-[0.6875rem] text-slate-400">
                        {item.meta}
                      </span>
                    )}
                  </a>
                </li>
              );
            })}

            {footer && (
              <li>
                <a
                  href={footer.href}
                  onClick={onNavigate}
                  className="mobile-sub-link flex items-center justify-between gap-2 font-semibold text-primary"
                >
                  {footer.label}
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default MobileNavGroup;
