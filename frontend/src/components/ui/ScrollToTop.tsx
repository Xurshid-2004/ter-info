import { ArrowUp } from 'lucide-react';
import { useScrolledPast } from '../../hooks/useScrollPosition';
import { ui } from '../../data/ui';
import { useT } from '../../lib/i18n';
import { cn } from '../../lib/cn';

/** Sahifa pastiga tushilganda paydo bo'ladigan "yuqoriga" tugmasi. */
const ScrollToTop = () => {
  const t = useT();
  const visible = useScrolledPast(600);

  const scrollUp = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <button
      type="button"
      onClick={scrollUp}
      aria-label={t(ui.common.backToTop)}
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      className={cn(
        'fixed bottom-6 right-6 z-40 flex h-12 w-12 items-center justify-center rounded-full',
        'bg-primary text-white shadow-lifted transition-all duration-300',
        'hover:-translate-y-1 hover:bg-primary-dark',
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0',
      )}
    >
      <ArrowUp className="h-5 w-5" aria-hidden="true" />
    </button>
  );
};

export default ScrollToTop;
