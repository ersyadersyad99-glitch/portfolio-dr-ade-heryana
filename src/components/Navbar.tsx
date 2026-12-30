import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { PROFILE_META } from '../data/profile';
import { UI_TRANSLATIONS } from '../data/translations';
import { Language } from '../types/portfolio';
import { BaseRouteKey, getBaseRoute } from '../utils/i18nRoutes';
import { LUXURY_EASE, SPRING_SNAPPY } from './MotionPrimitives';

const NAV_ROUTES: { path: BaseRouteKey; label: typeof UI_TRANSLATIONS.nav.home }[] = [
  { path: '/', label: UI_TRANSLATIONS.nav.home },
  { path: '/profil', label: UI_TRANSLATIONS.nav.profile },
  { path: '/karya', label: UI_TRANSLATIONS.nav.publications },
  { path: '/kontak', label: UI_TRANSLATIONS.nav.contact },
];

const LANGUAGES: { code: Language; label: string }[] = [
  { code: 'en', label: 'EN' },
  { code: 'id', label: 'ID' },
];

export const Navbar: React.FC = () => {
  const { lang, setLang, t, toPath } = useLanguage();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const currentBaseRoute = getBaseRoute(location.pathname);
  const isRouteActive = (path: BaseRouteKey) => currentBaseRoute === path;

  return (
    <header
      className={`sticky top-0 z-40 border-b border-[#E7E2D8] bg-[#FBF9F5]/85 backdrop-blur-md transition-shadow duration-300 ${
        scrolled ? 'shadow-[0_6px_24px_-14px_rgba(11,31,42,0.14)]' : ''
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5 sm:px-8">
        {/* Brand Wordmark */}
        <Link
          to={toPath('/')}
          className="group flex shrink-0 flex-col focus:outline-none"
          aria-label={PROFILE_META.name}
        >
          <span className="font-editorial text-base leading-tight font-semibold tracking-tight whitespace-nowrap text-[#0B1F2A] transition-colors group-hover:text-[#B89552] sm:text-xl">
            {PROFILE_META.name}
          </span>
          <span className="mt-0.5 text-[10px] font-medium tracking-wide whitespace-nowrap text-[#57534E] sm:text-[11px]">
            {t(PROFILE_META.navSubtitle)}
          </span>
        </Link>

        {/* Desktop Nav + Language Toggle */}
        <div className="hidden items-center gap-4 lg:gap-6 md:flex">
          <nav
            className="flex items-center gap-0.5 lg:gap-1"
            aria-label={t(UI_TRANSLATIONS.nav.mainNavLabel)}
          >
            {NAV_ROUTES.map((item) => {
              const active = isRouteActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={toPath(item.path)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative whitespace-nowrap px-2.5 py-2 text-xs font-medium transition-colors duration-200 lg:px-3.5 lg:text-sm ${
                    active
                      ? 'text-[#0B1F2A]'
                      : 'text-[#57534E] hover:text-[#141413]'
                  }`}
                >
                  {t(item.label)}
                  {active && (
                    <motion.span
                      layoutId="activeLuxuryNav"
                      transition={SPRING_SNAPPY}
                      className="absolute right-2.5 bottom-0 left-2.5 h-[2px] rounded-full bg-[#B89552] lg:right-3.5 lg:left-3.5"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Hairline Vertical Divider */}
          <span aria-hidden="true" className="h-5 w-px bg-[#E7E2D8]" />

          {/* ID | EN Segmented Pill Toggle */}
          <div
            role="group"
            aria-label={t(UI_TRANSLATIONS.nav.languageLabel)}
            className="inline-flex items-center rounded-full border border-[#E7E2D8] bg-white p-0.5 shadow-2xs"
          >
            {LANGUAGES.map((item) => {
              const selected = lang === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLang(item.code)}
                  aria-pressed={selected}
                  className={`relative rounded-full px-3 py-1 text-[11px] font-semibold tracking-wider transition-colors ${
                    selected ? 'text-[#FBF9F5]' : 'text-[#57534E] hover:text-[#141413]'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="desktopLangPill"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-full bg-[#0B1F2A]"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mobile Menu Toggle */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg border border-[#E7E2D8] bg-white p-2 text-[#141413] transition-colors hover:border-[#B89552] md:hidden"
          aria-expanded={mobileMenuOpen}
          aria-label={
            mobileMenuOpen
              ? t(UI_TRANSLATIONS.nav.closeMenu)
              : t(UI_TRANSLATIONS.nav.openMenu)
          }
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </motion.button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: LUXURY_EASE }}
            className="overflow-hidden border-t border-[#E7E2D8] bg-[#FBF9F5] md:hidden"
            aria-label={t(UI_TRANSLATIONS.nav.mainNavLabel)}
          >
            <div className="space-y-1 px-5 py-4">
              {NAV_ROUTES.map((item, idx) => {
                const active = isRouteActive(item.path);
                return (
                  <motion.div
                    key={item.path}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.04, duration: 0.2 }}
                  >
                    <Link
                      to={toPath(item.path)}
                      aria-current={active ? 'page' : undefined}
                      className={`flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                        active
                          ? 'bg-white text-[#0B1F2A] ring-1 ring-[#E7E2D8]'
                          : 'text-[#57534E] hover:bg-white/70 hover:text-[#141413]'
                      }`}
                    >
                      <span>{t(item.label)}</span>
                      {active && <span className="h-1.5 w-1.5 rounded-full bg-[#B89552]" />}
                    </Link>
                  </motion.div>
                );
              })}

              {/* Mobile Language Switcher */}
              <div className="mt-3 flex items-center justify-between border-t border-[#E7E2D8] pt-3.5">
                <span className="text-xs font-medium text-[#57534E]">
                  {t(UI_TRANSLATIONS.nav.languageLabel)}
                </span>
                <div
                  role="group"
                  aria-label={t(UI_TRANSLATIONS.nav.languageLabel)}
                  className="inline-flex items-center rounded-full border border-[#E7E2D8] bg-white p-0.5"
                >
                  {LANGUAGES.map((item) => {
                    const selected = lang === item.code;
                    return (
                      <button
                        key={item.code}
                        type="button"
                        onClick={() => setLang(item.code)}
                        aria-pressed={selected}
                        className={`relative rounded-full px-3.5 py-1 text-xs font-semibold tracking-wider transition-colors ${
                          selected ? 'text-[#FBF9F5]' : 'text-[#57534E]'
                        }`}
                      >
                        {selected && (
                          <motion.span
                            layoutId="mobileLangPill"
                            transition={SPRING_SNAPPY}
                            className="absolute inset-0 rounded-full bg-[#0B1F2A]"
                          />
                        )}
                        <span className="relative z-10">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};
