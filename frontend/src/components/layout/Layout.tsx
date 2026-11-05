import type { MouseEvent, ReactNode } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import ScrollToTop from '../ui/ScrollToTop';
import { ui } from '../../data/ui';
import { useT } from '../../lib/i18n';

interface LayoutProps {
  children: ReactNode;
}

/** Barcha sahifalar uchun umumiy karkas. */
const Layout = ({ children }: LayoutProps) => {
  const t = useT();
  /*
   * Skip-link hash'ni o'zgartirmasligi kerak: router uchun `#main`
   * bosh sahifaga qaytishni bildirar edi. Shu bois fokusni qo'lda beramiz.
   */
  const focusMain = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const main = document.getElementById('main');
    if (!main) return;
    main.focus();
    main.scrollIntoView({ block: 'start' });
  };

  return (
    <div className="flex min-h-screen flex-col bg-surface-muted">
      <a href="#main" onClick={focusMain} className="skip-link">
        {t(ui.common.skipToContent)}
      </a>

      <Navbar />

      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>

      <Footer />
      <ScrollToTop />
    </div>
  );
};

export default Layout;
