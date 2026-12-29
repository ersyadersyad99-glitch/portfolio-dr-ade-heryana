import { PublicationItem } from '../types/portfolio';

interface CrossrefAuthor {
  given?: string;
  family?: string;
  name?: string;
}

interface CrossrefWork {
  DOI?: string;
  title?: string[];
  author?: CrossrefAuthor[];
  'container-title'?: string[];
  publisher?: string;
  issued?: { 'date-parts'?: number[][] };
  published?: { 'date-parts'?: number[][] };
  URL?: string;
  abstract?: string;
  'is-referenced-by-count'?: number;
  type?: string;
}

interface CrossrefResponse {
  message?: {
    items?: CrossrefWork[];
  };
}

const CACHE_KEY = 'ade-heryana-crossref-works-v2';
const CACHE_TTL_MS = 30 * 60 * 1000;

function matchesAdeHeryana(authors?: CrossrefAuthor[]): boolean {
  if (!authors || authors.length === 0) return false;
  return authors.some((a) => {
    const full = `${a.given ?? ''} ${a.family ?? ''} ${a.name ?? ''}`
      .toLowerCase()
      .replace(/[^a-z\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return full.includes('ade') && full.includes('heryana');
  });
}

function cleanXmlText(raw?: string): string {
  if (!raw) return '';
  return raw
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatAuthors(authors?: CrossrefAuthor[]): string {
  if (!authors || authors.length === 0) return 'Dr. Ade Heryana, S.St, M.KM';
  const names = authors
    .map((a) => {
      if (a.name) return a.name.trim();
      return `${a.given ?? ''} ${a.family ?? ''}`.trim();
    })
    .filter(Boolean);
  if (names.length <= 4) return names.join(', ');
  return `${names.slice(0, 3).join(', ')}, et al.`;
}

function mapCategory(type?: string): 'journal' | 'book' | 'module' {
  if (!type) return 'journal';
  const t = type.toLowerCase();
  if (t.includes('book') || t.includes('monograph')) return 'book';
  return 'journal';
}

function makeSlugFilename(title: string, year: number): string {
  const slug = title
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .trim()
    .split(/\s+/)
    .slice(0, 6)
    .join('_');
  return `Heryana_${year}_${slug || 'Publication'}.pdf`;
}

export async function fetchCrossrefPublications(): Promise<PublicationItem[]> {
  try {
    const cachedRaw = window.sessionStorage.getItem(CACHE_KEY);
    if (cachedRaw) {
      const cached = JSON.parse(cachedRaw) as {
        timestamp: number;
        items: PublicationItem[];
      };
      if (Date.now() - cached.timestamp < CACHE_TTL_MS && Array.isArray(cached.items)) {
        return cached.items;
      }
    }
  } catch {
    // Ignore sessionStorage errors
  }

  // Important: omit sort=published on Crossref query.author so Crossref ranks by author relevance first
  // (otherwise Crossref returns unrelated 2026 papers matching only "Ade" or only "Heryana").
  const endpoint =
    'https://api.crossref.org/works?query.author=Ade+Heryana&rows=100&select=DOI,title,author,container-title,publisher,published,issued,URL,abstract,is-referenced-by-count,type';

  const response = await fetch(endpoint, {
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`Crossref API responded with ${response.status}`);
  }

  const payload = (await response.json()) as CrossrefResponse;
  const rawItems = payload.message?.items ?? [];

  const seenDois = new Set<string>();
  const mapped: PublicationItem[] = [];

  for (const item of rawItems) {
    if (!matchesAdeHeryana(item.author)) continue;
    const rawTitle = (item.title?.[0] ?? '').trim();
    if (!rawTitle) continue;

    const doi = (item.DOI ?? '').trim();
    const dedupeKey = (doi || rawTitle).toLowerCase();
    if (seenDois.has(dedupeKey)) continue;
    seenDois.add(dedupeKey);

    const year =
      item.published?.['date-parts']?.[0]?.[0] ??
      item.issued?.['date-parts']?.[0]?.[0] ??
      new Date().getFullYear();

    const journal =
      item['container-title']?.[0]?.trim() ||
      item.publisher?.trim() ||
      'Jurnal Ilmiah Terindeks DOI';

    const cleanedAbstract = cleanXmlText(item.abstract);
    const citationCount = item['is-referenced-by-count'] ?? 0;
    const doiUrl = doi ? `https://doi.org/${doi}` : item.URL;

    mapped.push({
      id: `crossref-${doi || mapped.length}`,
      title: { id: rawTitle, en: rawTitle },
      categoryKey: mapCategory(item.type),
      year,
      publisher: { id: journal, en: journal },
      authors: formatAuthors(item.author),
      doiOrIsbn: doi ? `DOI: ${doi}` : 'Crossref Indexed',
      abstract: {
        id:
          cleanedAbstract ||
          `Artikel ilmiah terindeks Crossref yang diterbitkan di ${journal} (${year}). Klik tombol Buka DOI untuk membaca naskah lengkap pada portal penerbit resmi.`,
        en:
          cleanedAbstract ||
          `Crossref-indexed scholarly work published in ${journal} (${year}). Click Open DOI to access the full publication on the official publisher portal.`,
      },
      keywords: {
        id: ['Crossref DOI', 'Kesehatan Masyarakat', String(year)],
        en: ['Crossref DOI', 'Public Health', String(year)],
      },
      pages: {
        id: citationCount > 0 ? `${citationCount} sitasi` : 'Artikel Jurnal',
        en: citationCount > 0 ? `${citationCount} citations` : 'Journal Article',
      },
      fileSize: 'Ringkasan PDF',
      pdfPath: '',
      pdfFilename: makeSlugFilename(rawTitle, year),
      externalUrl: doiUrl,
      source: 'crossref',
      citationCount,
    });
  }

  mapped.sort((a, b) => b.year - a.year || (b.citationCount ?? 0) - (a.citationCount ?? 0));

  try {
    window.sessionStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ timestamp: Date.now(), items: mapped })
    );
  } catch {
    // Ignore storage write errors
  }

  return mapped;
}
