export interface AcademicMetrics {
  scholar: {
    citations: number;
    hIndex: number;
    i10Index: number;
    live: boolean;
    url: string;
  };
  sinta: {
    overall: string;
    threeYear: string;
    live: boolean;
    url: string;
  };
  researchGate: {
    score: string;
    live: boolean;
    url: string;
  };
  updatedAt: string;
}

export const DEFAULT_ACADEMIC_METRICS: AcademicMetrics = {
  scholar: {
    citations: 2416,
    hIndex: 19,
    i10Index: 45,
    live: false,
    url: 'https://scholar.google.co.id/citations?user=hZlegOEAAAAJ&hl=en',
  },
  sinta: {
    overall: '1.090',
    threeYear: '308',
    live: false,
    url: 'https://sinta.kemdiktisaintek.go.id/authors/profile/6007426',
  },
  researchGate: {
    score: '5.294',
    live: false,
    url: 'https://www.researchgate.net/profile/Ade-Heryana',
  },
  updatedAt: new Date().toISOString(),
};

const CACHE_KEY = 'ah_academic_metrics_v1';
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour client session cache

export function formatIndonesianNumber(num: number): string {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function formatEnglishNumber(num: number): string {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export async function fetchAcademicMetrics(): Promise<AcademicMetrics> {
  try {
    const cachedRaw = sessionStorage.getItem(CACHE_KEY);
    if (cachedRaw) {
      const parsed = JSON.parse(cachedRaw) as { ts: number; data: AcademicMetrics };
      if (Date.now() - parsed.ts < CACHE_TTL_MS && parsed.data?.scholar?.citations) {
        return parsed.data;
      }
    }
  } catch {
    // ignore storage errors
  }

  try {
    const res = await fetch('/api/metrics/academic', {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return DEFAULT_ACADEMIC_METRICS;
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) return DEFAULT_ACADEMIC_METRICS;
    const data = (await res.json()) as AcademicMetrics;
    if (!data?.scholar?.citations) return DEFAULT_ACADEMIC_METRICS;
    try {
      sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data }));
    } catch {
      // ignore storage errors
    }
    return data;
  } catch {
    return DEFAULT_ACADEMIC_METRICS;
  }
}
