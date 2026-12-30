import { Language } from '../types/portfolio';

export const CANONICAL_ORIGIN = 'https://www.adeheryana-doktor.com';

export type BaseRouteKey = '/' | '/profil' | '/karya' | '/kontak';

/**
 * Strips leading `/id` prefix to get the canonical base route key.
 */
export function getBaseRoute(pathname: string): BaseRouteKey {
  const cleaned = pathname.replace(/\/+$/, '') || '/';
  const withoutId = cleaned === '/id' ? '/' : cleaned.startsWith('/id/') ? cleaned.slice(3) : cleaned;
  if (withoutId === '/profil' || withoutId === '/karya' || withoutId === '/kontak') {
    return withoutId;
  }
  return '/';
}

/**
 * Derives active language strictly from URL path (no IP-based crawler redirects).
 * `/id` and `/id/*` -> 'id'; default international root `/` and `/*` -> 'en'.
 */
export function getLangFromPathname(pathname: string): Language {
  const cleaned = pathname.replace(/\/+$/, '') || '/';
  if (cleaned === '/id' || cleaned.startsWith('/id/')) {
    return 'id';
  }
  return 'en';
}

/**
 * Builds the localized route path for a given base route and language.
 */
export function localizePath(basePath: BaseRouteKey, lang: Language): string {
  if (lang === 'id') {
    return basePath === '/' ? '/id' : `/id${basePath}`;
  }
  return basePath;
}

/**
 * Returns self-referencing canonical and reciprocal hreflang URLs for a route.
 */
export function getAlternateUrls(basePath: BaseRouteKey) {
  const enPath = localizePath(basePath, 'en');
  const idPath = localizePath(basePath, 'id');
  return {
    en: `${CANONICAL_ORIGIN}${enPath}`,
    id: `${CANONICAL_ORIGIN}${idPath}`,
    xDefault: `${CANONICAL_ORIGIN}${enPath}`,
  };
}
