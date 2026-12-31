import { Language } from '../types/portfolio';

export type ProfileSortMode = 'newest' | 'oldest' | 'az' | 'za';

/**
 * Extracts a sortable year key from period/year strings such as
 * "2025 – Sekarang", "2024 – Present", "1989–1992", or "2024".
 */
export function extractSortYear(periodStr: string): number {
  const lower = (periodStr || '').toLowerCase();
  if (lower.includes('sekarang') || lower.includes('present') || lower.includes('now')) {
    const startMatch = periodStr.match(/(19|20)\d{2}/);
    return 9000 + (startMatch ? Number(startMatch[0]) : 2026);
  }
  const matches = periodStr.match(/(19|20)\d{2}/g);
  if (!matches || matches.length === 0) return 0;
  return Math.max(...matches.map(Number));
}

export function sortProfileItems<T>(
  items: T[],
  mode: ProfileSortMode,
  getYearText: (item: T) => string,
  getTitleText: (item: T) => string,
  lang: Language = 'id'
): T[] {
  const copy = [...items];
  const locale = lang === 'en' ? 'en' : 'id';

  copy.sort((a, b) => {
    if (mode === 'newest') {
      const diff = extractSortYear(getYearText(b)) - extractSortYear(getYearText(a));
      if (diff !== 0) return diff;
      return getTitleText(a).localeCompare(getTitleText(b), locale);
    }
    if (mode === 'oldest') {
      const diff = extractSortYear(getYearText(a)) - extractSortYear(getYearText(b));
      if (diff !== 0) return diff;
      return getTitleText(a).localeCompare(getTitleText(b), locale);
    }
    if (mode === 'az') {
      return getTitleText(a).localeCompare(getTitleText(b), locale);
    }
    return getTitleText(b).localeCompare(getTitleText(a), locale);
  });

  return copy;
}
