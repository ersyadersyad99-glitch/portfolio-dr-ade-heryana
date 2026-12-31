import {
  AnalyticsOverview,
  OngoingActivity,
  OpinionArticle,
  PublicationItem,
} from '../types/portfolio';

export interface AdminSession {
  email: string;
  d1Connected: boolean;
}

export interface CmsContentPayload {
  source: 'd1';
  publications: PublicationItem[];
  opinions: OpinionArticle[];
  activities: OngoingActivity[];
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function detectDeviceType(): 'mobile' | 'tablet' | 'desktop' {
  const width = window.innerWidth;
  if (width < 640) return 'mobile';
  if (width < 1024) return 'tablet';
  return 'desktop';
}

export function trackVisitorEvent(
  eventType: 'page_view' | 'pdf_download',
  path: string,
  targetLabel = ''
): void {
  if (path.startsWith('/admin')) return;
  try {
    void fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventType,
        path,
        targetLabel,
        deviceType: detectDeviceType(),
        referrer: document.referrer || '',
      }),
      keepalive: true,
    });
  } catch {
    // Non-blocking visitor beacon
  }
}

export async function fetchPublicContent(): Promise<CmsContentPayload> {
  const res = await fetch('/api/content', {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  });
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new ApiError(res.status || 503, 'API konten tidak tersedia.');
  }
  const data = (await res.json()) as CmsContentPayload & { error?: string };
  if (!res.ok) {
    throw new ApiError(res.status, data.error || 'Gagal memuat konten dari D1.');
  }
  return data;
}

export async function fetchAdminContent(): Promise<CmsContentPayload> {
  const res = await fetch('/api/admin/content', {
    credentials: 'same-origin',
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  });
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new ApiError(res.status || 503, 'API admin tidak tersedia.');
  }
  const data = (await res.json()) as CmsContentPayload & { error?: string };
  if (!res.ok) {
    throw new ApiError(
      res.status,
      res.status === 401
        ? 'Sesi admin berakhir. Silakan login ulang.'
        : data.error || 'Gagal memuat data admin dari D1.'
    );
  }
  return data;
}

export async function adminLogin(email: string, password: string): Promise<AdminSession> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new ApiError(503, 'Server autentikasi tidak tersedia.');
  }

  const data = (await res.json()) as {
    user?: { email: string };
    d1Connected?: boolean;
    error?: string;
  };

  if (!res.ok || !data.user?.email) {
    throw new ApiError(res.status, data.error || 'Email atau password tidak sesuai.');
  }

  return {
    email: data.user.email,
    d1Connected: Boolean(data.d1Connected),
  };
}

export async function adminLogout(): Promise<void> {
  try {
    await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'same-origin',
    });
  } catch {
    // ignore network errors on logout
  }
}

export async function verifyAdminSession(): Promise<AdminSession | null> {
  try {
    const res = await fetch('/api/auth/me', {
      credentials: 'same-origin',
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) return null;
    const data = (await res.json()) as {
      user?: { email: string };
      d1Connected?: boolean;
    };
    if (!data.user?.email) return null;
    return {
      email: data.user.email,
      d1Connected: Boolean(data.d1Connected),
    };
  } catch {
    return null;
  }
}

export async function fetchAdminAnalytics(days = 14): Promise<AnalyticsOverview> {
  const res = await fetch(`/api/admin/analytics?days=${days}`, {
    credentials: 'same-origin',
    cache: 'no-store',
  });
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new ApiError(res.status || 503, 'Layanan analitik D1 tidak tersedia.');
  }
  const data = (await res.json()) as AnalyticsOverview & { error?: string };
  if (!res.ok) {
    throw new ApiError(
      res.status,
      res.status === 401
        ? 'Sesi admin berakhir. Silakan login ulang.'
        : data.error || 'Gagal memuat data analitik dari Cloudflare D1.'
    );
  }
  return data;
}

const MAX_UPLOAD_BYTES = 3 * 1024 * 1024; // 3 MB

async function compressImageForWeb(file: File): Promise<File> {
  if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') {
    return file;
  }
  try {
    const imgUrl = URL.createObjectURL(file);
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Image load error'));
      el.src = imgUrl;
    });
    URL.revokeObjectURL(imgUrl);

    // Resize to max 1280px & progressively compress for fast mobile/desktop loading (< 300 KB target)
    const maxDim = 1280;
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    ctx.drawImage(img, 0, 0, width, height);

    const qualities = [0.78, 0.65, 0.52];
    let bestBlob: Blob | null = null;
    for (const q of qualities) {
      const webpBlob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), 'image/webp', q)
      );
      const candidate =
        webpBlob && webpBlob.type === 'image/webp'
          ? webpBlob
          : await new Promise<Blob | null>((resolve) =>
              canvas.toBlob((b) => resolve(b), 'image/jpeg', q)
            );
      if (candidate) {
        bestBlob = candidate;
        if (candidate.size <= 300 * 1024) break;
      }
    }

    if (!bestBlob || bestBlob.size >= file.size) return file;
    const ext = bestBlob.type === 'image/webp' ? '.webp' : '.jpg';
    const newName = file.name.replace(/\.[^.]+$/, ext);
    return new File([bestBlob], newName, { type: bestBlob.type });
  } catch {
    return file;
  }
}

export async function uploadMediaFile(
  rawFile: File,
  folder: 'pdfs' | 'activities'
): Promise<{
  url: string;
  mediaId: string;
  filename: string;
  fileSize: string;
  storage: 'd1';
}> {
  if (rawFile.type === 'image/svg+xml' || rawFile.name.toLowerCase().endsWith('.svg')) {
    throw new ApiError(
      400,
      'File SVG tidak diizinkan demi keamanan. Gunakan JPG, PNG, WebP, atau PDF.'
    );
  }

  if (rawFile.size > MAX_UPLOAD_BYTES) {
    throw new ApiError(413, 'Ukuran file maksimal 3 MB. Silakan pilih file dengan ukuran ≤ 3 MB.');
  }

  const file = rawFile.type.startsWith('image/') ? await compressImageForWeb(rawFile) : rawFile;
  const formData = new FormData();
  formData.append('file', file);
  formData.append('folder', folder);

  const res = await fetch('/api/admin/upload', {
    method: 'POST',
    credentials: 'same-origin',
    body: formData,
  });

  const contentType = res.headers.get('content-type') || '';
  if (res.ok && contentType.includes('application/json')) {
    return (await res.json()) as {
      url: string;
      mediaId: string;
      filename: string;
      fileSize: string;
      storage: 'd1';
    };
  }

  if (contentType.includes('application/json')) {
    const errData = (await res.json()) as { error?: string };
    throw new ApiError(
      res.status,
      res.status === 401
        ? 'Sesi admin berakhir (401). Silakan login ulang.'
        : res.status === 503
          ? 'Database D1 belum tersedia (503). Upload dibatalkan.'
          : errData.error || 'Gagal mengunggah file ke D1.'
    );
  }

  throw new ApiError(res.status || 503, 'Endpoint upload D1 tidak tersedia.');
}

async function handleMutationResponse(res: Response): Promise<{ ok: true; id: string }> {
  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? ((await res.json()) as { ok?: boolean; id?: string; error?: string })
    : {};

  if (!res.ok) {
    if (res.status === 401) {
      throw new ApiError(401, 'Autentikasi gagal atau sesi berakhir (401). Silakan login ulang.');
    }
    if (res.status === 503) {
      throw new ApiError(503, 'Database D1 tidak tersedia (503). Perubahan tidak disimpan.');
    }
    throw new ApiError(res.status, data.error || `Gagal menyimpan ke D1 (HTTP ${res.status}).`);
  }
  return { ok: true, id: data.id || '' };
}

export async function apiCreateItem(
  resource: 'publications' | 'opinions' | 'activities',
  payload: unknown
): Promise<{ ok: true; id: string }> {
  const res = await fetch(`/api/admin/${resource}`, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleMutationResponse(res);
}

export async function apiUpdateItem(
  resource: 'publications' | 'opinions' | 'activities',
  id: string,
  payload: unknown
): Promise<{ ok: true; id: string }> {
  const res = await fetch(`/api/admin/${resource}/${encodeURIComponent(id)}`, {
    method: 'PUT',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleMutationResponse(res);
}

export async function apiDeleteItem(
  resource: 'publications' | 'opinions' | 'activities',
  id: string
): Promise<{ ok: true; id: string }> {
  const res = await fetch(`/api/admin/${resource}/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    credentials: 'same-origin',
  });
  return handleMutationResponse(res);
}
