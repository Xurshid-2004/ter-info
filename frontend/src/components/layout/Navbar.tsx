import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CircleUserRound, Search, X } from 'lucide-react';
import Logo from '../ui/Logo';
import NavDropdown from '../ui/NavDropdown';
import Container from '../ui/Container';
import SeasonalEffect from '../ui/SeasonalEffect';
import MobileDrawer from './MobileDrawer';
import LanguageSwitcher from '../ui/LanguageSwitcher';
import LoginModal from '../ui/LoginModal';
import { HOME_SECTION_IDS, navEntriesFor, ROUTES } from '../../data/navigation';
import { ui } from '../../data/ui';
import { useAuth } from '../../lib/auth';
import { useLanguage, useT } from '../../lib/i18n';
import { useScrolledPast, useScrollProgress } from '../../hooks/useScrollPosition';
import { useActiveSection } from '../../hooks/useActiveSection';
import { useIsDesktop } from '../../hooks/useMediaQuery';
import { isRouteActive, useLocation } from '../../lib/router';
import { cn } from '../../lib/cn';

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { user, isAnyAdmin, openLogin } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const headerRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const scrolled = useScrolledPast(24);
  const progress = useScrollProgress();
  const isDesktop = useIsDesktop();
  const { route, anchor } = useLocation();
  const { lang, setLang } = useLanguage();
  const t = useT();

  // Menyu bandlari tanlangan tilda quriladi — til almashsa menyu ham almashadi
  const entries = useMemo(() => navEntriesFor(lang), [lang]);

  const isHome = route === '/';
  const activeSection = useActiveSection(HOME_SECTION_IDS, isHome);

  const closeMobile = useCallback(() => setMobileOpen(false), []);

  // Sahifa almashganda mobil menyu ochiq qolmasin
  useEffect(() => {
    closeMobile();
    setSearchOpen(false);
  }, [route, anchor, closeMobile]);

  // Ekran kengayib desktop navigatsiyaga o'tilsa, mobil oyna yopilsin —
  // aks holda ko'rinmas oyna sahifa skrollini qulflab qo'yardi
  useEffect(() => {
    if (isDesktop) closeMobile();
  }, [isDesktop, closeMobile]);

  // Esc bosilganda qidiruvni yopish
  useEffect(() => {
    if (!searchOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSearchOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [searchOpen]);

  // Qidiruv ochilganda fokus berish
  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 100);
    }
  }, [searchOpen]);

  /*
    Header balandligi CSS o'zgaruvchisiga yoziladi. Balandlik skrollda va
    ekran o'lchamiga qarab o'zgaradi, shuning uchun uni CSS'da qo'lda
    takrorlash (`scroll-padding-top: 6.5rem` kabi) ertami-kechmi xato beradi:
    bo'limga o'tilganda sarlavha navbar ostida qolib ketardi.
  */
  useEffect(() => {
    const element = headerRef.current;
    if (!element) return;

    const write = () => {
      const { height } = element.getBoundingClientRect();
      document.documentElement.style.setProperty('--header-h', `${Math.round(height)}px`);
    };

    write();

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', write);
      return () => window.removeEventListener('resize', write);
    }

    const observer = new ResizeObserver(write);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  /** Havola joriy holatga mos keladimi: `#/route` yoki bosh sahifadagi `#bo'lim`. */
  const isEntryActive = useCallback(
    (href: string) => {
      if (href.startsWith('#/')) return isRouteActive(route, href);
      if (!isHome) return false;
      const id = href.replace(/^#/, '');
      return anchor === id || activeSection === id;
    },
    [route, isHome, anchor, activeSection],
  );

  const isMenuActive = useCallback(
    (hrefs: string[]) => hrefs.some(isEntryActive),
    [isEntryActive],
  );

  return (
    <>
      <header
        ref={headerRef}
        className={cn(
          'fixed inset-x-0 top-0 z-[100] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
          scrolled ? 'pt-4' : 'pt-0'
        )}
      >
        <div className="flex justify-center w-full">
          <nav
            aria-label={t(ui.common.mainNav)}
            className={cn(
              'relative transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
              scrolled 
                ? 'w-[95%] max-w-7xl rounded-2xl bg-white/95 backdrop-blur-xl border border-slate-200 shadow-[0_20px_40px_-10px_rgba(0,0,0,0.1)]' 
                : 'w-full bg-white/95 backdrop-blur-lg border-b border-slate-200 shadow-md pb-1'
            )}
          >
        {/* Fasliy animatsiya — 20 soniyadan keyin o'zi yo'qoladi */}
        <SeasonalEffect />

        {/* Nozik rels naqshi — brend tafsiloti, kontentga xalaqit bermaydi */}
        <div className="bg-rails pointer-events-none absolute inset-0 opacity-[0.07]" aria-hidden="true" />

        <Container className="relative z-10">
          <div
            className={cn(
              'flex w-full items-center justify-between px-4 transition-all duration-300 md:px-6',
              scrolled ? 'h-14' : 'h-16',
            )}
          >
            <a href="#/" className="shrink-0 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4">
              <Logo size={scrolled ? 'sm' : 'md'} showTitle titleVariant="short" variant="light" />
            </a>

            {/* Desktop navigatsiya va vositalar */}
            <div className="hidden lg:flex flex-1 items-center justify-end gap-6">
              <div className="flex items-center gap-1">
                {entries.map((entry) =>
                  entry.kind === 'link' ? (
                    <a
                      key={entry.href}
                      href={entry.href}
                      className={cn('nav-link', isEntryActive(entry.href) && 'nav-link-active')}
                      aria-current={isEntryActive(entry.href) ? 'page' : undefined}
                    >
                      {entry.label}
                    </a>
                  ) : (
                    <NavDropdown
                      key={entry.id}
                      label={entry.label}
                      items={entry.items}
                      layout={entry.layout}
                      footer={entry.footer}
                      isActive={isMenuActive(entry.items.map((item) => item.href))}
                      isItemActive={isEntryActive}
                    />
                  ),
                )}
              </div>

              <div className="flex items-center gap-4 pl-4 border-l border-slate-200">
                {/* Qidiruv */}
                <div className="relative flex items-center">
                  <div
                    className={cn(
                      'overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] flex items-center',
                      searchOpen ? 'w-48 opacity-100 mr-2' : 'w-0 opacity-0'
                    )}
                  >
                    <input
                      ref={searchInputRef}
                      type="text"
                      placeholder={t(ui.common.searchPlaceholder)}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-slate-100 text-slate-800 placeholder-slate-400 border border-slate-200 rounded-full px-4 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary backdrop-blur-sm"
                    />
                  </div>
                  <button
                    type="button"
                    aria-label={searchOpen ? t(ui.common.closeSearch) : t(ui.common.openSearch)}
                    onClick={() => setSearchOpen(!searchOpen)}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary ring-1 ring-primary-100 transition-all duration-200 hover:bg-primary-100 hover:text-primary-dark"
                  >
                    {searchOpen ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
                  </button>
                </div>

                <LanguageSwitcher value={lang} onChange={setLang} variant="light" size="sm" />

                {/* Foydalanuvchi: admin kirgan bo'lsa — admin sahifa, aks holda — kirish oynasi */}
                {isAnyAdmin ? (
                  <a
                    href={`#${ROUTES.admin}`}
                    aria-label={`${t(ui.auth.adminPanel)} — ${user?.username}`}
                    title={`${t(ui.auth.adminPanel)} — ${user?.username}`}
                    className="relative flex h-9 w-9 items-center justify-center rounded-full bg-primary text-white shadow-[0_4px_12px_-2px_rgba(0,91,172,0.5)] transition-all duration-200 hover:bg-primary-dark hover:-translate-y-0.5"
                  >
                    <CircleUserRound className="w-5 h-5" aria-hidden="true" />
                    {/* Yashil nuqta — tizimga kirilgan */}
                    <span
                      className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white"
                      aria-hidden="true"
                    />
                  </a>
                ) : (
                  <button
                    type="button"
                    aria-label={t(ui.common.login)}
                    title={t(ui.common.login)}
                    aria-haspopup="dialog"
                    onClick={() => openLogin({ redirectTo: `#${ROUTES.admin}` })}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-white shadow-[0_4px_12px_-2px_rgba(0,91,172,0.5)] transition-all duration-200 hover:bg-primary-dark hover:-translate-y-0.5"
                  >
                    <CircleUserRound className="w-5 h-5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            {/* Mobil tugma */}
            <button
              type="button"
              onClick={() => setMobileOpen((previous) => !previous)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
              aria-label={mobileOpen ? t(ui.common.closeMenu) : t(ui.common.openMenu)}
              className="burger lg:hidden ml-auto"
              data-open={mobileOpen}
            >
              <span className="burger-line" aria-hidden="true" />
              <span className="burger-line" aria-hidden="true" />
              <span className="burger-line" aria-hidden="true" />
            </button>
          </div>
        </Container>

        {/* Pastki chegara: oltin nur + o'qilgan qism ko'rsatkichi */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-accent/50 to-transparent"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-gradient-to-r from-accent-400 to-accent"
          style={{ transform: `scaleX(${progress})` }}
          aria-hidden="true"
        />
      </nav>
        </div>
      </header>
      <LoginModal />
      <MobileDrawer
        open={mobileOpen}
        onClose={closeMobile}
        entries={entries}
        isEntryActive={isEntryActive}
        isMenuActive={isMenuActive}
        lang={lang}
        onLangChange={setLang}
      />
    </>
  );
};

export default Navbar;
