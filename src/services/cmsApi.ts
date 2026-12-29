import {
  AnalyticsOverview,
  OngoingActivity,
  OpinionArticle,
  PublicationItem,
} from '../types/portfolio';

const TOKEN_KEY = 'ade-heryana-admin-token';
const LOCAL_CMS_KEY = 'ade-heryana-local-cms-v1';

export interface AdminSession {
  token: string;
  email: string;
  d1Connected: boolean;
  r2Connected: boolean;
}

export interface CmsContentPayload {
  source: 'd1' | 'fallback';
  publications: PublicationItem[];
  opinions: OpinionArticle[];
  activities: OngoingActivity[];
}

export function getStoredToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token);
    else window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore
  }
}

export function getLocalCmsOverrides(): {
  publications: PublicationItem[];
  opinions: OpinionArticle[];
  activities: OngoingActivity[];
} {
  try {
    const raw = window.localStorage.getItem(LOCAL_CMS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        publications: Array.isArray(parsed.publications) ? parsed.publications : [],
        opinions: Array.isArray(parsed.opinions) ? parsed.opinions : [],
        activities: Array.isArray(parsed.activities) ? parsed.activities : [],
      };
    }
  } catch {
    // ignore
  }
  return { publications: [], opinions: [], activities: [] };
}

export function saveLocalCmsOverrides(data: {
  publications: PublicationItem[];
  opinions: OpinionArticle[];
  activities: OngoingActivity[];
}): void {
  try {
    window.localStorage.setItem(LOCAL_CMS_KEY, JSON.stringify(data));
  } catch {
    // ignore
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
    // Silent fail on static local dev
  }
}

export async function fetchLiveContent(): Promise<CmsContentPayload | null> {
  try {
    const res = await fetch('/api/content', { headers: { Accept: 'application/json' } });
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) return null;
    return (await res.json()) as CmsContentPayload;
  } catch {
    return null;
  }
}

export async function adminLogin(email: string, password: string): Promise<AdminSession> {
  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const data = (await res.json()) as {
        token?: string;
        user?: { email: string };
        d1Connected?: boolean;
        r2Connected?: boolean;
        error?: string;
      };
      if (!res.ok || !data.token) {
        throw new Error(data.error || 'Login gagal.');
      }
      setStoredToken(data.token);
      return {
        token: data.token,
        email: data.user?.email || email,
        d1Connected: Boolean(data.d1Connected),
        r2Connected: Boolean(data.r2Connected),
      };
    }
  } catch (err) {
    if (err instanceof Error && err.message.includes('Email atau password')) {
      throw err;
    }
  }

  // Graceful local dev fallback (when running `vite dev` without wrangler)
  if (
    email.trim().toLowerCase() === 'heryana@esaunggul.ac.id' &&
    password === 'AdeHeryana2026!'
  ) {
    const demoToken = 'local-preview-token';
    setStoredToken(demoToken);
    return {
      token: demoToken,
      email: 'heryana@esaunggul.ac.id',
      d1Connected: false,
      r2Connected: false,
    };
  }

  throw new Error('Email atau password tidak sesuai.');
}

export async function verifyAdminSession(): Promise<AdminSession | null> {
  const token = getStoredToken();
  if (!token) return null;

  if (token === 'local-preview-token') {
    return {
      token,
      email: 'heryana@esaunggul.ac.id',
      d1Connected: false,
      r2Connected: false,
    };
  }

  try {
    const res = await fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      setStoredToken(null);
      return null;
    }
    const data = (await res.json()) as {
      user: { email: string };
      d1Connected: boolean;
      r2Connected: boolean;
    };
    return {
      token,
      email: data.user.email,
      d1Connected: Boolean(data.d1Connected),
      r2Connected: Boolean(data.r2Connected),
    };
  } catch {
    return null;
  }
}

export function buildDemoAnalytics(days: number): AnalyticsOverview {
  const dailyTrend: { day: string; views: number; downloads: number }[] = [];
  const now = new Date();
  let totalViews = 0;
  let totalDownloads = 0;
  let viewsLast7Days = 0;

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const label = d.toISOString().slice(5, 10);
    const views = 28 + ((i * 13) % 34) + (i < 5 ? 14 : 0);
    const downloads = 4 + ((i * 7) % 11);
    totalViews += views;
    totalDownloads += downloads;
    if (i < 7) viewsLast7Days += views;
    dailyTrend.push({ day: label, views, downloads });
  }

  return {
    source: 'demo',
    days,
    summary: {
      totalViews,
      viewsLast7Days,
      totalDownloads,
      avgDailyViews: Math.round((totalViews / days) * 10) / 10,
    },
    dailyTrend,
    topPages: [
      { path: '/ (Beranda)', views: Math.round(totalViews * 0.42) },
      { path: '/karya (Publikasi)', views: Math.round(totalViews * 0.29) },
      { path: '/profil (Profil & CV)', views: Math.round(totalViews * 0.19) },
      { path: '/kontak (Kegiatan)', views: Math.round(totalViews * 0.1) },
    ],
    devices: [
      { device: 'Desktop', count: Math.round(totalViews * 0.56) },
      { device: 'Mobile', count: Math.round(totalViews * 0.38) },
      { device: 'Tablet', count: Math.round(totalViews * 0.06) },
    ],
    topDownloads: [
      { title: 'Metodologi Penelitian Kesehatan Masyarakat (e-Book)', downloads: 42 },
      { title: 'Future Jakarta: AI and Innovative Policy (3rd Ed)', downloads: 29 },
      { title: 'BPA Free: Perisai Keluarga dari Bahan Kimia Berbahaya', downloads: 21 },
      { title: 'Kebijakan Penanggulangan Wabah PMK & Rabies', downloads: 16 },
    ],
  };
}

export async function fetchAdminAnalytics(days = 14): Promise<AnalyticsOverview> {
  const token = getStoredToken();
  if (!token || token === 'local-preview-token') {
    return buildDemoAnalytics(days);
  }
  try {
    const res = await fetch(`/api/admin/analytics?days=${days}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return buildDemoAnalytics(days);
    const data = (await res.json()) as AnalyticsOverview & { needsBinding?: boolean };
    if (data.source === 'demo' || data.needsBinding || !data.summary) {
      return buildDemoAnalytics(days);
    }
    return data;
  } catch {
    return buildDemoAnalytics(days);
  }
}

async function compressImageForD1(file: File): Promise<File> {
  if (!file.type.startsWith('image/') || file.size <= 350 * 1024) return file;
  try {
    const imgUrl = URL.createObjectURL(file);
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Image load error'));
      el.src = imgUrl;
    });
    URL.revokeObjectURL(imgUrl);

    const maxDim = 1400;
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    ctx.drawImage(img, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.82)
    );
    if (!blob) return file;
    const newName = file.name.replace(/\.[^.]+$/, '.jpg');
    return new File([blob], newName, { type: 'image/jpeg' });
  } catch {
    return file;
  }
}

export async function uploadMediaFile(
  rawFile: File,
  folder: 'pdfs' | 'activities'
): Promise<{
  url: string;
  filename: string;
  fileSize: string;
  storage?: 'd1' | 'r2';
  isLocalPreview?: boolean;
}> {
  const file = rawFile.type.startsWith('image/') ? await compressImageForD1(rawFile) : rawFile;
  const token = getStoredToken();

  if (token && token !== 'local-preview-token') {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);

    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });

    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      const data = (await res.json()) as {
        url: string;
        filename: string;
        fileSize: string;
        storage?: 'd1' | 'r2';
      };
      return data;
    }

    if (contentType.includes('application/json')) {
      const errData = (await res.json()) as { error?: string };
      if (res.status === 400 && errData.error) {
        throw new Error(errData.error);
      }
    }
  }

  // Graceful local preview (Data URL for images, Object URL for PDFs) when D1 isn't bound yet
  const sizeLabel =
    file.size < 1024 * 1024
      ? `${Math.max(1, Math.round(file.size / 1024))} KB`
      : `${(file.size / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;

  if (file.type.startsWith('image/')) {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Gagal membaca gambar'));
      reader.readAsDataURL(file);
    });
    return { url: dataUrl, filename: file.name, fileSize: sizeLabel, isLocalPreview: true };
  }

  return {
    url: URL.createObjectURL(file),
    filename: file.name,
    fileSize: sizeLabel,
    isLocalPreview: true,
  };
}

export async function apiSaveItem(
  resource: 'publications' | 'opinions' | 'activities',
  payload: unknown
): Promise<boolean> {
  const token = getStoredToken();
  if (!token || token === 'local-preview-token') return false;
  try {
    const res = await fetch(`/api/admin/${resource}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function apiDeleteItem(
  resource: 'publications' | 'opinions' | 'activities',
  id: string
): Promise<boolean> {
  const token = getStoredToken();
  if (!token || token === 'local-preview-token') return false;
  try {
    const res = await fetch(`/api/admin/${resource}/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.ok;
  } catch {
    return false;
  }
}
