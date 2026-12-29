import { ApiError } from './cmsApi';

export interface AcademicMetrics {
  scholar: {
    citations: number;
    hIndex: number;
    i10Index: number;
    autoSync: boolean;
    live: boolean;
    url: string;
  };
  sinta: {
    overall: string;
    threeYear: string;
    autoSync: boolean;
    live: boolean;
    url: string;
  };
  researchGate: {
    score: string;
    citations: number;
    hIndex: number;
    publicationsLabel: string;
    live: boolean;
    url: string;
  };
  updatedAt: string;
}

export interface AdminAcademicMetricsPayload {
  scholar: {
    citations: number;
    hIndex: number;
    i10Index: number;
    autoSync: boolean;
  };
  sinta: {
    overall: string;
    threeYear: string;
    autoSync: boolean;
  };
  researchGate: {
    score: string;
    citations: number;
    hIndex: number;
    publicationsLabel: string;
  };
}

export const DEFAULT_ACADEMIC_METRICS: AcademicMetrics = {
  scholar: {
    citations: 2416,
    hIndex: 19,
    i10Index: 45,
    autoSync: true,
    live: false,
    url: 'https://scholar.google.co.id/citations?user=hZlegOEAAAAJ&hl=en',
  },
  sinta: {
    overall: '1.090',
    threeYear: '308',
    autoSync: true,
    live: false,
    url: 'https://sinta.kemdiktisaintek.go.id/authors/profile/6007426',
  },
  researchGate: {
    score: '5.294',
    citations: 794,
    hIndex: 13,
    publicationsLabel: '230+',
    live: false,
    url: 'https://www.researchgate.net/profile/Ade-Heryana',
  },
  updatedAt: new Date().toISOString(),
};

const CACHE_KEY = 'ah_academic_metrics_v2';
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 min client session cache

export function clearAcademicMetricsCache(): void {
  try {
    sessionStorage.removeItem(CACHE_KEY);
  } catch {
    // ignore
  }
}

export function formatIndonesianNumber(num: number): string {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function formatEnglishNumber(num: number): string {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export async function fetchAcademicMetrics(forceFresh = false): Promise<AcademicMetrics> {
  if (!forceFresh) {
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
  }

  try {
    const res = await fetch('/api/metrics/academic', {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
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

export async function fetchAdminMetrics(): Promise<AdminAcademicMetricsPayload> {
  const res = await fetch('/api/admin/metrics', {
    credentials: 'same-origin',
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  });
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new ApiError(res.status || 503, 'API metrik admin tidak tersedia.');
  }
  const data = (await res.json()) as AdminAcademicMetricsPayload & { error?: string };
  if (!res.ok) {
    throw new ApiError(
      res.status,
      res.status === 401
        ? 'Sesi admin berakhir (401). Silakan login ulang.'
        : data.error || 'Gagal memuat pengaturan metrik akademik.'
    );
  }
  return data;
}

export async function updateAdminMetrics(
  payload: AdminAcademicMetricsPayload
): Promise<{ ok: true }> {
  const res = await fetch('/api/admin/metrics', {
    method: 'PUT',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? ((await res.json()) as { ok?: boolean; error?: string })
    : {};
  if (!res.ok) {
    if (res.status === 401) {
      throw new ApiError(401, 'Sesi admin berakhir (401). Silakan login ulang.');
    }
    throw new ApiError(res.status, data.error || `Gagal menyimpan metrik (HTTP ${res.status}).`);
  }
  clearAcademicMetricsCache();
  return { ok: true };
}
