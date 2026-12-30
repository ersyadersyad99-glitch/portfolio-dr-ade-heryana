import React, { createContext, useCallback, useContext, useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Language, Localized } from '../types/portfolio';
import {
  BaseRouteKey,
  getBaseRoute,
  getLangFromPathname,
  localizePath,
} from '../utils/i18nRoutes';

const STORAGE_KEY = 'ade-heryana-portfolio-lang';

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: <T>(localized: Localized<T>) => T;
  toPath: (basePath: BaseRouteKey) => string;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();

  // Language is strictly URL-driven for international SEO crawlability (EN at /, ID at /id)
  const lang: Language = getLangFromPathname(location.pathname);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore storage write errors
    }
  }, [lang]);

  const setLang = useCallback(
    (nextLang: Language) => {
      if (nextLang === lang) return;
      if (location.pathname.startsWith('/admin')) return;
      const base = getBaseRoute(location.pathname);
      const target = localizePath(base, nextLang);
      navigate(target + location.search + location.hash);
    },
    [lang, location.hash, location.pathname, location.search, navigate]
  );

  const toPath = useCallback(
    (basePath: BaseRouteKey) => localizePath(basePath, lang),
    [lang]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      setLang,
      t: <T,>(localized: Localized<T>) => localized[lang],
      toPath,
    }),
    [lang, setLang, toPath]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
