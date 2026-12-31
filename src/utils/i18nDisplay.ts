import { Language } from '../types/portfolio';

const CATEGORY_ID_TO_EN: Record<string, string> = {
  penelitian: 'Research',
  konsultansi: 'Advisory',
  pengajaran: 'Teaching',
  pengabdian: 'Community Service',
  'penelitian & kebijakan': 'Policy Research',
  'penelitian & pengabdian': 'Research & Service',
  'pengajaran & tata kelola': 'Academia & Governance',
  'kebijakan kesehatan': 'Health Policy',
  akademik: 'Academic',
};

const CATEGORY_EN_TO_ID: Record<string, string> = {
  research: 'Penelitian',
  advisory: 'Konsultansi',
  teaching: 'Pengajaran',
  'community service': 'Pengabdian',
  'policy research': 'Penelitian & Kebijakan',
  'research & service': 'Penelitian & Pengabdian',
  'academia & governance': 'Pengajaran & Tata Kelola',
  'health policy': 'Kebijakan Kesehatan',
  academic: 'Akademik',
};

/**
 * Normalizes period strings like "2026 - sekarang" -> "2026 - Present" in English
 * and "2026 - Present" -> "2026 - Sekarang" in Indonesian.
 */
export function formatLocalizedPeriod(raw: string, lang: Language): string {
  if (!raw) return raw;
  if (lang === 'en') {
    return raw.replace(/\bsekarang\b/gi, 'Present');
  }
  return raw.replace(/\bpresent\b/gi, 'Sekarang');
}

/**
 * Normalizes common category/type labels when an admin saves only one language.
 */
export function formatLocalizedTerm(raw: string, lang: Language): string {
  if (!raw) return raw;
  const key = raw.trim().toLowerCase();
  if (lang === 'en') {
    return CATEGORY_ID_TO_EN[key] || raw;
  }
  return CATEGORY_EN_TO_ID[key] || raw;
}

export function formatLocalizedReadingTime(raw: string, lang: Language): string {
  if (!raw) return lang === 'en' ? '5 min read' : '5 menit baca';
  if (lang === 'en') {
    return raw.replace(/menit\s*baca/gi, 'min read');
  }
  return raw.replace(/min\s*read/gi, 'menit baca');
}

const INSTITUTION_ID_TO_EN_RULES: [RegExp, string][] = [
  [
    /Kementerian\s+Koordinasi\s+Pembangunan\s+Manusia\s+dan\s+Kesejahteraan/gi,
    'Coordinating Ministry for Human Development and Cultural Affairs',
  ],
  [
    /Kementerian\s+Koordinator\s+Bidang\s+Pembangunan\s+Manusia\s+dan\s+Kebudayaan/gi,
    'Coordinating Ministry for Human Development and Cultural Affairs',
  ],
  [/Fakultas\s+Kesehatan\s+Masyarakat/gi, 'Faculty of Public Health'],
  [/Kementerian\s+Kesehatan\s+RI/gi, 'Ministry of Health of the Republic of Indonesia'],
  [/Kementerian\s+Perindustrian\s+RI/gi, 'Ministry of Industry of the Republic of Indonesia'],
  [/Badan\s+Riset\s+dan\s+Inovasi\s+Nasional/gi, 'National Research and Innovation Agency'],
  [/Klinik\s+Asma\s*&\s*Alergi\s+Dr\.\s*Indrajana/gi, 'Dr. Indrajana Asthma & Allergy Clinic'],
];

/**
 * Normalizes common Indonesian institution names when viewed in English
 * if the saved EN value still contains the Indonesian phrase.
 */
export function formatLocalizedInstitution(raw: string, lang: Language): string {
  if (!raw || lang !== 'en') return raw;
  let result = raw;
  for (const [pattern, replacement] of INSTITUTION_ID_TO_EN_RULES) {
    result = result.replace(pattern, replacement);
  }
  return result;
}
