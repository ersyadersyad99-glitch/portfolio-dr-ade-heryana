export interface Env {
  ASSETS: Fetcher;
  DB?: D1Database;
  MEDIA_BUCKET?: R2Bucket;
  ADMIN_EMAIL?: string;
  ADMIN_PASSWORD?: string;
  ADMIN_JWT_SECRET?: string;
}

const DEFAULT_ADMIN_EMAIL = 'heryana@esaunggul.ac.id';
const DEFAULT_ADMIN_PASSWORD = 'AdeHeryana2026!';
const DEFAULT_JWT_SECRET = 'ade-heryana-portfolio-dev-secret-change-in-cloudflare-env';

const OFFICIAL_SOCIAL_LINKS = [
  {
    platform: 'linkedin',
    label: 'LinkedIn',
    handle: 'linkedin.com/in/adeheryana',
    url: 'https://www.linkedin.com/in/adeheryana/',
  },
  {
    platform: 'instagram',
    label: 'Instagram',
    handle: '@ade.heryana',
    url: 'https://www.instagram.com/ade.heryana/',
  },
  {
    platform: 'facebook',
    label: 'Facebook',
    handle: 'facebook.com/ade.heryana',
    url: 'https://www.facebook.com/ade.heryana/',
  },
];

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function base64UrlEncode(input: Uint8Array | string): string {
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : input;
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecode(str: string): string {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

async function signToken(payload: { email: string; exp: number }, secret: string): Promise<string> {
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = base64UrlEncode(JSON.stringify(payload));
  const data = `${header}.${body}`;

  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data));
  return `${data}.${base64UrlEncode(new Uint8Array(sig))}`;
}

async function verifyToken(token: string, secret: string): Promise<{ email: string } | null> {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;
  const data = `${header}.${body}`;

  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const expectedSig = base64UrlEncode(
    new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data)))
  );
  if (expectedSig !== sig) return null;

  try {
    const parsed = JSON.parse(base64UrlDecode(body)) as { email?: string; exp?: number };
    if (!parsed.email || !parsed.exp || Date.now() > parsed.exp) return null;
    return { email: parsed.email };
  } catch {
    return null;
  }
}

async function requireAdmin(request: Request, env: Env): Promise<{ email: string } | null> {
  const auth = request.headers.get('Authorization') || '';
  if (!auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  const secret = env.ADMIN_JWT_SECRET || DEFAULT_JWT_SECRET;
  return verifyToken(token, secret);
}

function safeParseArray(raw: unknown): string[] {
  if (typeof raw !== 'string') return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function ensureMediaTable(db: D1Database): Promise<void> {
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS media_files (
        id TEXT PRIMARY KEY,
        folder TEXT NOT NULL DEFAULT 'uploads',
        filename TEXT NOT NULL,
        content_type TEXT NOT NULL,
        size_bytes INTEGER NOT NULL DEFAULT 0,
        data_base64 TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`
    )
    .run();
}

function mapPublicationRow(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    title: { id: String(row.title_id), en: String(row.title_en) },
    categoryKey: String(row.category_key || 'journal'),
    year: Number(row.year || new Date().getFullYear()),
    publisher: { id: String(row.publisher_id), en: String(row.publisher_en) },
    authors: String(row.authors || 'Dr. Ade Heryana, S.St, M.KM'),
    doiOrIsbn: String(row.doi_or_isbn || ''),
    abstract: { id: String(row.abstract_id || ''), en: String(row.abstract_en || '') },
    keywords: {
      id: safeParseArray(row.keywords_id_json),
      en: safeParseArray(row.keywords_en_json),
    },
    pages: { id: String(row.pages_id || ''), en: String(row.pages_en || '') },
    fileSize: String(row.file_size || 'PDF'),
    pdfPath: String(row.pdf_path || ''),
    pdfFilename: String(row.pdf_filename || ''),
    externalUrl: row.external_url ? String(row.external_url) : undefined,
    featured: Boolean(row.featured),
    source: 'curated',
  };
}

function mapOpinionRow(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    title: { id: String(row.title_id), en: String(row.title_en) },
    subtitle: { id: String(row.subtitle_id || ''), en: String(row.subtitle_en || '') },
    category: { id: String(row.category_id || ''), en: String(row.category_en || '') },
    date: { id: String(row.date_id || ''), en: String(row.date_en || '') },
    readingTime: {
      id: String(row.reading_time_id || '5 menit baca'),
      en: String(row.reading_time_en || '5 min read'),
    },
    excerpt: { id: String(row.excerpt_id || ''), en: String(row.excerpt_en || '') },
    paragraphs: {
      id: safeParseArray(row.paragraphs_id_json),
      en: safeParseArray(row.paragraphs_en_json),
    },
    keyTakeaways: {
      id: safeParseArray(row.takeaways_id_json),
      en: safeParseArray(row.takeaways_en_json),
    },
  };
}

function mapActivityRow(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    title: { id: String(row.title_id), en: String(row.title_en) },
    category: { id: String(row.category_id || ''), en: String(row.category_en || '') },
    period: { id: String(row.period_id || ''), en: String(row.period_en || '') },
    partner: { id: String(row.partner_id || ''), en: String(row.partner_en || '') },
    description: { id: String(row.description_id || ''), en: String(row.description_en || '') },
    statusNote: { id: String(row.status_note_id || ''), en: String(row.status_note_en || '') },
    photoUrl: row.photo_url ? String(row.photo_url) : undefined,
    featured: Boolean(row.featured),
  };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;

    if (!pathname.startsWith('/api/')) {
      return env.ASSETS.fetch(request);
    }

    // 1. Health check
    if (pathname === '/api/health' && request.method === 'GET') {
      return jsonResponse({
        ok: true,
        d1Connected: Boolean(env.DB),
        r2Connected: Boolean(env.MEDIA_BUCKET),
        timestamp: new Date().toISOString(),
      });
    }

    // 2. Serve uploaded media (PDFs & activity photos) from D1 or R2
    if (pathname.startsWith('/api/media/') && request.method === 'GET') {
      if (pathname.startsWith('/api/media/d1/')) {
        if (!env.DB) return jsonResponse({ error: 'D1 database is not configured' }, 503);
        const id = decodeURIComponent(pathname.replace('/api/media/d1/', ''));
        try {
          await ensureMediaTable(env.DB);
          const row = await env.DB.prepare(
            'SELECT filename, content_type, data_base64 FROM media_files WHERE id = ?'
          )
            .bind(id)
            .first();
          if (!row || typeof row.data_base64 !== 'string') {
            return jsonResponse({ error: 'File not found' }, 404);
          }
          const bytes = base64ToBytes(row.data_base64);
          return new Response(bytes, {
            headers: {
              'Content-Type': String(row.content_type || 'application/octet-stream'),
              'Content-Disposition': `inline; filename="${String(row.filename || 'file')}"`,
              'Cache-Control': 'public, max-age=31536000, immutable',
            },
          });
        } catch {
          return jsonResponse({ error: 'Failed to load media from D1' }, 500);
        }
      }

      if (!env.MEDIA_BUCKET) {
        return jsonResponse({ error: 'R2 storage is not configured yet' }, 503);
      }
      const key = decodeURIComponent(pathname.replace('/api/media/', ''));
      const object = await env.MEDIA_BUCKET.get(key);
      if (!object) {
        return jsonResponse({ error: 'File not found' }, 404);
      }
      const headers = new Headers();
      object.writeHttpMetadata(headers);
      headers.set('etag', object.httpEtag);
      headers.set('Cache-Control', 'public, max-age=31536000, immutable');
      return new Response(object.body, { headers });
    }

    // 3. Auth login
    if (pathname === '/api/auth/login' && request.method === 'POST') {
      try {
        const body = (await request.json()) as { email?: string; password?: string };
        const expectedEmail = (env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL).toLowerCase();
        const expectedPass = env.ADMIN_PASSWORD || DEFAULT_ADMIN_PASSWORD;

        if (
          (body.email || '').trim().toLowerCase() !== expectedEmail ||
          (body.password || '') !== expectedPass
        ) {
          return jsonResponse({ error: 'Email atau password tidak sesuai.' }, 401);
        }

        const secret = env.ADMIN_JWT_SECRET || DEFAULT_JWT_SECRET;
        const exp = Date.now() + 7 * 24 * 60 * 60 * 1000;
        const token = await signToken({ email: expectedEmail, exp }, secret);

        return jsonResponse({
          token,
          user: { email: expectedEmail, role: 'admin' },
          d1Connected: Boolean(env.DB),
          r2Connected: Boolean(env.MEDIA_BUCKET),
        });
      } catch {
        return jsonResponse({ error: 'Invalid JSON payload' }, 400);
      }
    }

    if (pathname === '/api/auth/me' && request.method === 'GET') {
      const admin = await requireAdmin(request, env);
      if (!admin) return jsonResponse({ error: 'Unauthorized' }, 401);
      return jsonResponse({
        user: { email: admin.email, role: 'admin' },
        d1Connected: Boolean(env.DB),
        r2Connected: Boolean(env.MEDIA_BUCKET),
      });
    }

    // 4. Public content endpoint for main website
    if (pathname === '/api/content' && request.method === 'GET') {
      if (!env.DB) {
        return jsonResponse({
          source: 'fallback',
          publications: [],
          opinions: [],
          activities: [],
          socialLinks: OFFICIAL_SOCIAL_LINKS,
        });
      }
      try {
        const [pubs, ops, acts] = await Promise.all([
          env.DB.prepare('SELECT * FROM publications ORDER BY year DESC, created_at DESC').all(),
          env.DB.prepare('SELECT * FROM opinions ORDER BY created_at DESC').all(),
          env.DB.prepare('SELECT * FROM activities ORDER BY created_at DESC').all(),
        ]);

        return jsonResponse({
          source: 'd1',
          publications: (pubs.results || []).map((r) =>
            mapPublicationRow(r as Record<string, unknown>)
          ),
          opinions: (ops.results || []).map((r) => mapOpinionRow(r as Record<string, unknown>)),
          activities: (acts.results || []).map((r) =>
            mapActivityRow(r as Record<string, unknown>)
          ),
          socialLinks: OFFICIAL_SOCIAL_LINKS,
        });
      } catch {
        return jsonResponse({
          source: 'fallback',
          publications: [],
          opinions: [],
          activities: [],
          socialLinks: OFFICIAL_SOCIAL_LINKS,
        });
      }
    }

    // 5. Public visitor & PDF download tracking beacon
    if (pathname === '/api/analytics/track' && request.method === 'POST') {
      if (!env.DB) return jsonResponse({ ok: true, persisted: false });
      try {
        const body = (await request.json()) as {
          eventType?: string;
          path?: string;
          targetLabel?: string;
          deviceType?: string;
          referrer?: string;
        };
        const country =
          ((request as Request & { cf?: { country?: string } }).cf?.country as string) || 'ID';
        await env.DB.prepare(
          'INSERT INTO analytics_events (event_type, path, target_label, device_type, referrer, country) VALUES (?, ?, ?, ?, ?, ?)'
        )
          .bind(
            body.eventType || 'page_view',
            (body.path || '/').slice(0, 120),
            (body.targetLabel || '').slice(0, 180),
            body.deviceType || 'desktop',
            (body.referrer || '').slice(0, 180),
            country
          )
          .run();
        return jsonResponse({ ok: true, persisted: true });
      } catch {
        return jsonResponse({ ok: true, persisted: false });
      }
    }

    // === PROTECTED ADMIN ROUTES ===
    if (pathname.startsWith('/api/admin/')) {
      const admin = await requireAdmin(request, env);
      if (!admin) return jsonResponse({ error: 'Unauthorized' }, 401);

      // Admin Analytics Overview
      if (pathname === '/api/admin/analytics' && request.method === 'GET') {
        const daysParam = Number(url.searchParams.get('days') || '14');
        const days = Math.min(90, Math.max(7, Number.isFinite(daysParam) ? daysParam : 14));

        if (!env.DB) {
          return jsonResponse({ source: 'demo', days, needsBinding: true });
        }

        try {
          const sinceExpr = `-${days} days`;
          const [summaryRes, dailyRes, pagesRes, devicesRes, downloadsRes] = await Promise.all([
            env.DB.prepare(
              `SELECT
                SUM(CASE WHEN event_type = 'page_view' THEN 1 ELSE 0 END) as total_views,
                SUM(CASE WHEN event_type = 'pdf_download' THEN 1 ELSE 0 END) as total_downloads,
                SUM(CASE WHEN event_type = 'page_view' AND created_at >= datetime('now', '-7 days') THEN 1 ELSE 0 END) as views_7d
               FROM analytics_events
               WHERE created_at >= datetime('now', ?)`
            )
              .bind(sinceExpr)
              .first(),
            env.DB.prepare(
              `SELECT substr(created_at, 1, 10) as day,
                SUM(CASE WHEN event_type = 'page_view' THEN 1 ELSE 0 END) as views,
                SUM(CASE WHEN event_type = 'pdf_download' THEN 1 ELSE 0 END) as downloads
               FROM analytics_events
               WHERE created_at >= datetime('now', ?)
               GROUP BY day ORDER BY day ASC`
            )
              .bind(sinceExpr)
              .all(),
            env.DB.prepare(
              `SELECT path, COUNT(*) as views
               FROM analytics_events
               WHERE event_type = 'page_view' AND created_at >= datetime('now', ?)
               GROUP BY path ORDER BY views DESC LIMIT 6`
            )
              .bind(sinceExpr)
              .all(),
            env.DB.prepare(
              `SELECT device_type as device, COUNT(*) as count
               FROM analytics_events
               WHERE event_type = 'page_view' AND created_at >= datetime('now', ?)
               GROUP BY device_type ORDER BY count DESC`
            )
              .bind(sinceExpr)
              .all(),
            env.DB.prepare(
              `SELECT target_label as title, COUNT(*) as downloads
               FROM analytics_events
               WHERE event_type = 'pdf_download' AND target_label != ''
               GROUP BY target_label ORDER BY downloads DESC LIMIT 6`
            ).all(),
          ]);

          const totalViews = Number(summaryRes?.total_views || 0);
          return jsonResponse({
            source: 'd1',
            days,
            summary: {
              totalViews,
              viewsLast7Days: Number(summaryRes?.views_7d || 0),
              totalDownloads: Number(summaryRes?.total_downloads || 0),
              avgDailyViews: Math.round((totalViews / days) * 10) / 10,
            },
            dailyTrend: dailyRes.results || [],
            topPages: pagesRes.results || [],
            devices: devicesRes.results || [],
            topDownloads: downloadsRes.results || [],
          });
        } catch {
          return jsonResponse({ source: 'demo', days, needsMigration: true });
        }
      }

      // Upload PDF or Activity Photo (uses R2 if bound, otherwise stores directly in D1!)
      if (pathname === '/api/admin/upload' && request.method === 'POST') {
        if (!env.MEDIA_BUCKET && !env.DB) {
          return jsonResponse(
            { error: 'Cloudflare D1 (DB) belum di-bind di Worker Settings.' },
            503
          );
        }

        const formData = await request.formData();
        const file = formData.get('file');
        const folder = String(formData.get('folder') || 'uploads').replace(/[^a-z0-9_-]/gi, '');

        if (!(file instanceof File)) {
          return jsonResponse({ error: 'File tidak ditemukan.' }, 400);
        }

        const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
        const isImage = file.type.startsWith('image/');
        if (!isPdf && !isImage) {
          return jsonResponse(
            { error: 'Hanya file PDF atau gambar (JPG/PNG/WebP) yang diizinkan.' },
            400
          );
        }

        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        const contentType = file.type || (isPdf ? 'application/pdf' : 'image/jpeg');

        if (env.MEDIA_BUCKET) {
          const maxBytes = isPdf ? 25 * 1024 * 1024 : 8 * 1024 * 1024;
          if (file.size > maxBytes) {
            return jsonResponse({ error: 'Ukuran file melebihi batas maksimum.' }, 400);
          }
          const key = `${folder}/${Date.now()}_${safeName}`;
          await env.MEDIA_BUCKET.put(key, await file.arrayBuffer(), {
            httpMetadata: { contentType },
          });
          return jsonResponse({
            ok: true,
            key,
            url: `/api/media/${key}`,
            filename: safeName,
            fileSize: formatFileSize(file.size),
            storage: 'r2',
          });
        }

        // D1-only storage path (100% free, no credit card / R2 needed)
        const maxD1Bytes = 1400 * 1024; // ~1.4 MB raw -> safely under D1 2MB row limit
        if (file.size > maxD1Bytes) {
          return jsonResponse(
            {
              error:
                'Untuk mode D1 gratis, ukuran file maksimal 1,4 MB. Kompres PDF atau tempel link Google Drive / ResearchGate.',
            },
            400
          );
        }

        const db = env.DB!;
        await ensureMediaTable(db);
        const id = `${folder}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        const bytes = new Uint8Array(await file.arrayBuffer());
        const base64 = bytesToBase64(bytes);

        await db
          .prepare(
            'INSERT INTO media_files (id, folder, filename, content_type, size_bytes, data_base64) VALUES (?, ?, ?, ?, ?, ?)'
          )
          .bind(id, folder, safeName, contentType, file.size, base64)
          .run();

        return jsonResponse({
          ok: true,
          key: id,
          url: `/api/media/d1/${id}`,
          filename: safeName,
          fileSize: formatFileSize(file.size),
          storage: 'd1',
        });
      }

      // CRUD: Publications
      if (pathname === '/api/admin/publications' && request.method === 'POST') {
        if (!env.DB) return jsonResponse({ error: 'D1 DB not configured' }, 503);
        const p = (await request.json()) as Record<string, unknown>;
        const id = String(p.id || `pub-${Date.now()}`);
        const title = p.title as { id: string; en: string };
        const publisher = p.publisher as { id: string; en: string };
        const abstract = p.abstract as { id: string; en: string };
        const keywords = p.keywords as { id: string[]; en: string[] };
        const pages = p.pages as { id: string; en: string };

        await env.DB.prepare(
          `INSERT OR REPLACE INTO publications (
            id, title_id, title_en, category_key, year, publisher_id, publisher_en,
            authors, doi_or_isbn, abstract_id, abstract_en, keywords_id_json, keywords_en_json,
            pages_id, pages_en, file_size, pdf_path, pdf_filename, external_url, featured
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
          .bind(
            id,
            title.id,
            title.en || title.id,
            String(p.categoryKey || 'journal'),
            Number(p.year || new Date().getFullYear()),
            publisher.id,
            publisher.en || publisher.id,
            String(p.authors || 'Dr. Ade Heryana, S.St, M.KM'),
            String(p.doiOrIsbn || ''),
            abstract.id || '',
            abstract.en || abstract.id || '',
            JSON.stringify(keywords?.id || []),
            JSON.stringify(keywords?.en || keywords?.id || []),
            pages?.id || '',
            pages?.en || pages?.id || '',
            String(p.fileSize || 'PDF'),
            String(p.pdfPath || ''),
            String(p.pdfFilename || `${id}.pdf`),
            String(p.externalUrl || ''),
            p.featured ? 1 : 0
          )
          .run();

        return jsonResponse({ ok: true, id });
      }

      if (pathname.startsWith('/api/admin/publications/') && request.method === 'DELETE') {
        if (!env.DB) return jsonResponse({ error: 'D1 DB not configured' }, 503);
        const id = decodeURIComponent(pathname.replace('/api/admin/publications/', ''));
        await env.DB.prepare('DELETE FROM publications WHERE id = ?').bind(id).run();
        return jsonResponse({ ok: true, id });
      }

      // CRUD: Opinions
      if (pathname === '/api/admin/opinions' && request.method === 'POST') {
        if (!env.DB) return jsonResponse({ error: 'D1 DB not configured' }, 503);
        const o = (await request.json()) as Record<string, unknown>;
        const id = String(o.id || `op-${Date.now()}`);
        const title = o.title as { id: string; en: string };
        const subtitle = o.subtitle as { id: string; en: string };
        const category = o.category as { id: string; en: string };
        const date = o.date as { id: string; en: string };
        const readingTime = o.readingTime as { id: string; en: string };
        const excerpt = o.excerpt as { id: string; en: string };
        const paragraphs = o.paragraphs as { id: string[]; en: string[] };
        const keyTakeaways = o.keyTakeaways as { id: string[]; en: string[] };

        await env.DB.prepare(
          `INSERT OR REPLACE INTO opinions (
            id, title_id, title_en, subtitle_id, subtitle_en, category_id, category_en,
            date_id, date_en, reading_time_id, reading_time_en, excerpt_id, excerpt_en,
            paragraphs_id_json, paragraphs_en_json, takeaways_id_json, takeaways_en_json
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
          .bind(
            id,
            title.id,
            title.en || title.id,
            subtitle?.id || '',
            subtitle?.en || subtitle?.id || '',
            category?.id || 'Kebijakan Kesehatan',
            category?.en || category?.id || 'Health Policy',
            date?.id || '',
            date?.en || date?.id || '',
            readingTime?.id || '5 menit baca',
            readingTime?.en || '5 min read',
            excerpt?.id || '',
            excerpt?.en || excerpt?.id || '',
            JSON.stringify(paragraphs?.id || []),
            JSON.stringify(paragraphs?.en || paragraphs?.id || []),
            JSON.stringify(keyTakeaways?.id || []),
            JSON.stringify(keyTakeaways?.en || keyTakeaways?.id || [])
          )
          .run();

        return jsonResponse({ ok: true, id });
      }

      if (pathname.startsWith('/api/admin/opinions/') && request.method === 'DELETE') {
        if (!env.DB) return jsonResponse({ error: 'D1 DB not configured' }, 503);
        const id = decodeURIComponent(pathname.replace('/api/admin/opinions/', ''));
        await env.DB.prepare('DELETE FROM opinions WHERE id = ?').bind(id).run();
        return jsonResponse({ ok: true, id });
      }

      // CRUD: Activities
      if (pathname === '/api/admin/activities' && request.method === 'POST') {
        if (!env.DB) return jsonResponse({ error: 'D1 DB not configured' }, 503);
        const a = (await request.json()) as Record<string, unknown>;
        const id = String(a.id || `act-${Date.now()}`);
        const title = a.title as { id: string; en: string };
        const category = a.category as { id: string; en: string };
        const period = a.period as { id: string; en: string };
        const partner = a.partner as { id: string; en: string };
        const description = a.description as { id: string; en: string };
        const statusNote = a.statusNote as { id: string; en: string };

        await env.DB.prepare(
          `INSERT OR REPLACE INTO activities (
            id, title_id, title_en, category_id, category_en, period_id, period_en,
            partner_id, partner_en, description_id, description_en,
            status_note_id, status_note_en, photo_url, featured
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
          .bind(
            id,
            title.id,
            title.en || title.id,
            category?.id || 'Penelitian',
            category?.en || category?.id || 'Research',
            period?.id || '2026',
            period?.en || period?.id || '2026',
            partner?.id || '',
            partner?.en || partner?.id || '',
            description?.id || '',
            description?.en || description?.id || '',
            statusNote?.id || 'Aktif',
            statusNote?.en || statusNote?.id || 'Active',
            String(a.photoUrl || ''),
            a.featured ? 1 : 0
          )
          .run();

        return jsonResponse({ ok: true, id });
      }

      if (pathname.startsWith('/api/admin/activities/') && request.method === 'DELETE') {
        if (!env.DB) return jsonResponse({ error: 'D1 DB not configured' }, 503);
        const id = decodeURIComponent(pathname.replace('/api/admin/activities/', ''));
        await env.DB.prepare('DELETE FROM activities WHERE id = ?').bind(id).run();
        return jsonResponse({ ok: true, id });
      }

      return jsonResponse({ error: 'Not Found' }, 404);
    }

    return jsonResponse({ error: 'Not Found' }, 404);
  },
};
