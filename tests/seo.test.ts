import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import worker, { Env } from '../worker/index';

const INDEX_HTML = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
const ROBOTS_TXT = fs.readFileSync(path.resolve(process.cwd(), 'public/robots.txt'), 'utf8');
const SITEMAP_XML = fs.readFileSync(path.resolve(process.cwd(), 'public/sitemap.xml'), 'utf8');

function createHtmlEnv(): Env {
  return {
    ASSETS: {
      async fetch() {
        return new Response(INDEX_HTML, {
          status: 200,
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        });
      },
    } as unknown as Fetcher,
  };
}

describe('International SEO & Structured Data Validation', () => {
  it('validates index.html Schema.org @graph JSON-LD (WebSite, ProfilePage, Person) without errors', () => {
    const match = INDEX_HTML.match(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/
    );
    expect(match).not.toBeNull();
    const parsed = JSON.parse(match![1]) as { '@context': string; '@graph': { '@type': string }[] };
    expect(parsed['@context']).toBe('https://schema.org');
    const types = parsed['@graph'].map((n) => n['@type']);
    expect(types).toContain('WebSite');
    expect(types).toContain('ProfilePage');
    expect(types).toContain('Person');
  });

  it('validates robots.txt and multilingual sitemap.xml with reciprocal hreflang alternates', () => {
    expect(ROBOTS_TXT).toContain('Allow: /');
    expect(ROBOTS_TXT).toContain('Disallow: /admin');
    expect(ROBOTS_TXT).toContain('Sitemap: https://www.adeheryana-doktor.com/sitemap.xml');

    const expectedLocs = [
      'https://www.adeheryana-doktor.com/',
      'https://www.adeheryana-doktor.com/profil',
      'https://www.adeheryana-doktor.com/karya',
      'https://www.adeheryana-doktor.com/kontak',
      'https://www.adeheryana-doktor.com/id',
      'https://www.adeheryana-doktor.com/id/profil',
      'https://www.adeheryana-doktor.com/id/karya',
      'https://www.adeheryana-doktor.com/id/kontak',
    ];
    for (const loc of expectedLocs) {
      expect(SITEMAP_XML).toContain(`<loc>${loc}</loc>`);
    }
    expect(SITEMAP_XML).toContain('hreflang="en"');
    expect(SITEMAP_XML).toContain('hreflang="id"');
    expect(SITEMAP_XML).toContain('hreflang="x-default"');
  });

  it('injects route-specific EN/ID <html lang>, title, canonical, hreflang, and admin noindex at the Worker edge', async () => {
    const env = createHtmlEnv();

    const enHome = await (
      await worker.fetch(new Request('https://www.adeheryana-doktor.com/'), env)
    ).text();
    expect(enHome).toContain('<html lang="en">');
    expect(enHome).toContain(
      '<title>Dr. Ade Heryana | Public Health Academic, Researcher &amp; Consultant</title>'
    );
    expect(enHome).toContain('<link rel="canonical" href="https://www.adeheryana-doktor.com/" />');
    expect(enHome).toContain(
      '<link rel="alternate" hreflang="id" href="https://www.adeheryana-doktor.com/id" />'
    );

    const idWorks = await (
      await worker.fetch(new Request('https://www.adeheryana-doktor.com/id/karya'), env)
    ).text();
    expect(idWorks).toContain('<html lang="id">');
    expect(idWorks).toContain(
      '<link rel="canonical" href="https://www.adeheryana-doktor.com/id/karya" />'
    );
    expect(idWorks).toContain(
      '<link rel="alternate" hreflang="en" href="https://www.adeheryana-doktor.com/karya" />'
    );
    expect(idWorks).toContain(
      '<link rel="alternate" hreflang="x-default" href="https://www.adeheryana-doktor.com/karya" />'
    );

    const adminPage = await (
      await worker.fetch(new Request('https://www.adeheryana-doktor.com/admin'), env)
    ).text();
    expect(adminPage).toContain('<meta name="robots" content="noindex, nofollow" />');
  });
});
