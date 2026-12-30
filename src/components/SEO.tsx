import React, { useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import {
  BaseRouteKey,
  CANONICAL_ORIGIN,
  getAlternateUrls,
  localizePath,
} from '../utils/i18nRoutes';

interface SEOProps {
  title: string;
  description: string;
  path: BaseRouteKey;
  image?: string;
  breadcrumbName?: string;
  structuredData?: Record<string, unknown> | Record<string, unknown>[];
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string, hreflang?: string): void {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang])`;
  let link = document.head.querySelector<HTMLLinkElement>(selector);
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', rel);
    if (hreflang) link.setAttribute('hreflang', hreflang);
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function upsertRouteJsonLd(payload: Record<string, unknown>): void {
  const id = 'route-structured-data';
  let script = document.head.querySelector<HTMLScriptElement>(`script#${id}`);
  if (!script) {
    script = document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(payload);
}

export const SEO: React.FC<SEOProps> = ({
  title,
  description,
  path,
  image = '/portrait-ade-heryana.jpg',
  breadcrumbName,
  structuredData,
}) => {
  const { lang } = useLanguage();

  useEffect(() => {
    const localizedRoute = localizePath(path, lang);
    const canonicalUrl = `${CANONICAL_ORIGIN}${localizedRoute}`;
    const alternates = getAlternateUrls(path);
    const imageUrl = image.startsWith('http') ? image : `${CANONICAL_ORIGIN}${image}`;

    document.title = title;
    document.documentElement.lang = lang;

    upsertMeta('name', 'description', description);
    upsertLink('canonical', canonicalUrl);
    upsertLink('alternate', alternates.en, 'en');
    upsertLink('alternate', alternates.id, 'id');
    upsertLink('alternate', alternates.xDefault, 'x-default');

    // Open Graph
    upsertMeta('property', 'og:type', path === '/' ? 'profile' : 'website');
    upsertMeta('property', 'og:site_name', 'Dr. Ade Heryana — Public Health Academic & Researcher');
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', imageUrl);
    upsertMeta('property', 'og:locale', lang === 'id' ? 'id_ID' : 'en_US');
    upsertMeta('property', 'og:locale:alternate', lang === 'id' ? 'en_US' : 'id_ID');

    // Twitter Card
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', imageUrl);

    // Route-specific BreadcrumbList + optional Article/ScholarlyArticle JSON-LD
    const homeUrl = `${CANONICAL_ORIGIN}${localizePath('/', lang)}`;
    const breadcrumbItems: Record<string, unknown>[] = [
      {
        '@type': 'ListItem',
        position: 1,
        name: lang === 'id' ? 'Beranda' : 'Home',
        item: homeUrl,
      },
    ];
    if (path !== '/' && breadcrumbName) {
      breadcrumbItems.push({
        '@type': 'ListItem',
        position: 2,
        name: breadcrumbName,
        item: canonicalUrl,
      });
    }

    const graphNodes: Record<string, unknown>[] = [
      {
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbItems,
      },
    ];
    if (structuredData) {
      if (Array.isArray(structuredData)) {
        graphNodes.push(...structuredData);
      } else {
        graphNodes.push(structuredData);
      }
    }

    upsertRouteJsonLd({
      '@context': 'https://schema.org',
      '@graph': graphNodes,
    });
  }, [title, description, path, image, lang, breadcrumbName, structuredData]);

  return null;
};
