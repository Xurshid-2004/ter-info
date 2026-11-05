import { useEffect, useRef } from 'react';
import Layout from './components/layout/Layout';
import HomePage from './pages/HomePage';
import OrgChartPage from './pages/OrgChartPage';
import NotFoundPage from './pages/NotFoundPage';
import AdminPage from './pages/AdminPage';
import { findBranch } from './data/org';
import { site } from './data/site';
import { ui } from './data/ui';
import { tr, useLanguage, type Lang } from './lib/i18n';
import { useLocation } from './lib/router';
import { useReveal } from './hooks/useReveal';

/** Joriy manzilga mos sahifa va uning sarlavhasini qaytaradi. */
function resolvePage(segments: string[], lang: Lang) {
  const [first, second] = segments;
  const siteName = tr(site.name, lang);

  if (segments.length === 0) {
    return { element: <HomePage />, title: `${siteName} — ${tr(ui.common.officialSite, lang)}` };
  }

  if (first === 'admin' && !second) {
    return { element: <AdminPage />, title: `${tr(ui.auth.adminPanel, lang)} — ${siteName}` };
  }

  if (first === 'tarkibiy') {
    // Ikkinchi segment noto'g'ri bo'lsa — 404
    if (second && !findBranch(second)) {
      return { element: <NotFoundPage />, title: `${tr(ui.common.pageNotFound, lang)} — ${siteName}` };
    }
    const branch = findBranch(second);
    return {
      element: <OrgChartPage branchId={second} />,
      title: branch
        ? `${branch.name} — ${siteName}`
        : `${tr(ui.common.orgStructures, lang)} — ${siteName}`,
    };
  }

  return { element: <NotFoundPage />, title: `${tr(ui.common.pageNotFound, lang)} — ${siteName}` };
}

function App() {
  const { route, anchor, segments } = useLocation();
  const { lang } = useLanguage();
  const { element, title } = resolvePage(segments, lang);

  // Har bir sahifa uchun tegishli hujjat sarlavhasi
  useEffect(() => {
    document.title = title;
  }, [title]);

  useScrollBehaviour(route, anchor);

  // Sahifa almashganda `.reveal` elementlarini qayta kuzatish
  useReveal(route);

  return <Layout>{element}</Layout>;
}

/**
 * Skroll boshqaruvi:
 *  - `#bo'lim` ko'rsatilgan bo'lsa — o'sha elementga o'tadi
 *    (element React render qilgandan keyin mavjud bo'ladi, shu bois rAF ichida);
 *  - sahifa almashganda — yuqoriga qaytadi;
 *  - birinchi yuklanishda brauzer skroll tiklashiga aralashmaydi.
 */
function useScrollBehaviour(route: string, anchor: string) {
  const previousRoute = useRef<string | null>(null);

  useEffect(() => {
    const routeChanged = previousRoute.current !== null && previousRoute.current !== route;
    previousRoute.current = route;

    if (anchor) {
      const frame = requestAnimationFrame(() => {
        document.getElementById(anchor)?.scrollIntoView({ block: 'start' });
      });
      return () => cancelAnimationFrame(frame);
    }

    if (routeChanged) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [route, anchor]);
}

export default App;
