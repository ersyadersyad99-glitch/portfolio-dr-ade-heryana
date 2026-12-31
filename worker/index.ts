export interface Env {
  ASSETS: Fetcher;
  DB?: D1Database;
  ADMIN_EMAIL?: string;
  ADMIN_PASSWORD_HASH?: string;
  /** @deprecated Transitional fallback secret; migrate to ADMIN_PASSWORD_HASH */
  ADMIN_PASSWORD?: string;
  ADMIN_JWT_SECRET?: string;
}

const SESSION_COOKIE_NAME = 'admin_session';
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const MAX_JSON_BODY_BYTES = 256 * 1024; // 256 KB
const MAX_D1_MEDIA_BYTES = 3 * 1024 * 1024; // 3 MB max upload (auto-chunked in D1 when > 1.35 MB)
const D1_CHUNK_B64_CHARS = 1_500_000; // ~1.5 MB base64 per row (safely under D1 2 MB row limit)
const LOGIN_MAX_FAILURES = 5;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_LOCKOUT_MS = 15 * 60 * 1000;
const TRACK_MAX_REQUESTS = 60;
const TRACK_WINDOW_MS = 60 * 1000;

const OFFICIAL_SOCIAL_LINKS = [
  {
    platform: 'linkedin',
    label: 'LinkedIn',
    handle: 'linkedin.com/in/adeheryana',
    url: 'https://www.linkedin.com/in/adeheryana',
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

const APP_CSP = [
  "default-src 'self'",
  "script-src 'self' https://static.cloudflareinsights.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob: https:",
  "connect-src 'self' https://api.crossref.org https://api.web3forms.com https://cloudflareinsights.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ');

export function withSecurityHeaders(response: Response, isMedia = false): Response {
  const headers = new Headers(response.headers);
  headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  headers.set('Content-Security-Policy', isMedia ? "default-src 'none'; sandbox" : APP_CSP);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function jsonResponse(
  data: unknown,
  status = 200,
  extraHeaders?: Record<string, string>
): Response {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders,
  };
  return withSecurityHeaders(new Response(JSON.stringify(data), { status, headers }));
}

export function sanitizeFilename(raw: string): string {
  const base = raw.split(/[/\\]/).pop() || 'file';
  const cleaned = base
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_+/g, '_')
    .replace(/\.{2,}/g, '.')
    .replace(/^[._-]+/, '');
  return (cleaned || 'file').slice(0, 120);
}

export function isSafeUrl(raw: unknown, allowEmpty = true): boolean {
  if (raw === undefined || raw === null || raw === '') return allowEmpty;
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed) return allowEmpty;
  if (trimmed.startsWith('/api/media/d1/') || trimmed.startsWith('/pdfs/')) {
    return !trimmed.includes('..') && !/[\r\n]/.test(trimmed);
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function detectMagicMimeType(
  bytes: Uint8Array
): 'application/pdf' | 'image/jpeg' | 'image/png' | 'image/webp' | null {
  if (bytes.length < 12) return null;
  if (
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  ) {
    return 'application/pdf';
  }
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg';
  }
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return 'image/png';
  }
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'image/webp';
  }
  return null;
}

function base64UrlEncode(input: Uint8Array | string): string {
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : input;
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecodeBytes(str: string): Uint8Array {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function base64UrlDecodeText(str: string): string {
  return new TextDecoder().decode(base64UrlDecodeBytes(str));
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

export function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

export async function hashPasswordPbkdf2(
  password: string,
  iterations = 100000
): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derived = new Uint8Array(
    await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
      keyMaterial,
      256
    )
  );
  return `pbkdf2_sha256$${iterations}$${bytesToBase64(salt)}$${bytesToBase64(derived)}`;
}

export async function verifyPasswordHash(password: string, storedHash: string): Promise<boolean> {
  const parts = storedHash.split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2_sha256') return false;
  const iterations = Number(parts[1]);
  if (!Number.isInteger(iterations) || iterations < 10000 || iterations > 100000) return false;
  try {
    const salt = base64ToBytes(parts[2]);
    const expected = base64ToBytes(parts[3]);
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(password),
      'PBKDF2',
      false,
      ['deriveBits']
    );
    const derived = new Uint8Array(
      await crypto.subtle.deriveBits(
        { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
        keyMaterial,
        expected.length * 8
      )
    );
    return constantTimeEqual(derived, expected);
  } catch {
    return false;
  }
}

async function constantTimeStringDigestEqual(a: string, b: string): Promise<boolean> {
  const enc = new TextEncoder();
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(a)),
    crypto.subtle.digest('SHA-256', enc.encode(b)),
  ]);
  return constantTimeEqual(new Uint8Array(hashA), new Uint8Array(hashB));
}

async function hashIp(ip: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`ip:${ip}`));
  return bytesToBase64(new Uint8Array(digest)).slice(0, 20);
}

export async function signJwt(
  payload: { sub: string; jti: string; iat: number; exp: number },
  secret: string
): Promise<string> {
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

export async function verifyJwt(
  token: string,
  secret: string
): Promise<{ sub: string; jti: string; exp: number } | null> {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [headerB64, bodyB64, sigB64] = parts;

  try {
    const header = JSON.parse(base64UrlDecodeText(headerB64)) as { alg?: string; typ?: string };
    if (header.alg !== 'HS256' || header.typ !== 'JWT') return null;

    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    );
    const sigBytes = base64UrlDecodeBytes(sigB64);
    const dataBytes = new TextEncoder().encode(`${headerB64}.${bodyB64}`);
    const valid = await crypto.subtle.verify('HMAC', key, sigBytes, dataBytes);
    if (!valid) return null;

    const payload = JSON.parse(base64UrlDecodeText(bodyB64)) as {
      sub?: string;
      jti?: string;
      exp?: number;
    };
    if (!payload.sub || !payload.jti || !payload.exp || Date.now() > payload.exp) return null;
    return { sub: payload.sub, jti: payload.jti, exp: payload.exp };
  } catch {
    return null;
  }
}

function extractToken(request: Request): string | null {
  const cookieHeader = request.headers.get('Cookie') || '';
  for (const part of cookieHeader.split(';')) {
    const [rawName, ...rest] = part.trim().split('=');
    if (rawName === SESSION_COOKIE_NAME && rest.length > 0) {
      return decodeURIComponent(rest.join('='));
    }
  }
  const auth = request.headers.get('Authorization') || '';
  if (auth.startsWith('Bearer ')) {
    return auth.slice(7).trim();
  }
  return null;
}

function buildSessionCookie(token: string, url: URL, maxAgeSeconds: number): string {
  const isHttps = url.protocol === 'https:';
  const attrs = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'SameSite=Strict',
    'Path=/',
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (isHttps) attrs.push('Secure');
  return attrs.join('; ');
}

function isValidOrigin(request: Request, url: URL): boolean {
  const origin = request.headers.get('Origin');
  if (origin) return origin === url.origin;
  const referer = request.headers.get('Referer');
  if (referer) {
    try {
      return new URL(referer).origin === url.origin;
    } catch {
      return false;
    }
  }
  const auth = request.headers.get('Authorization') || '';
  return auth.startsWith('Bearer ');
}

async function logSecurityEvent(
  env: Env,
  entry: {
    eventType: string;
    actor: string;
    ipHash: string;
    path: string;
    statusCode: number;
    detail?: string;
  }
): Promise<void> {
  console.info(
    JSON.stringify({
      level: 'SECURITY_AUDIT',
      timestamp: new Date().toISOString(),
      ...entry,
    })
  );
  if (!env.DB) return;
  try {
    await env.DB.prepare(
      'INSERT INTO security_audit_logs (event_type, actor, ip_hash, path, status_code, detail) VALUES (?, ?, ?, ?, ?, ?)'
    )
      .bind(
        entry.eventType,
        entry.actor.slice(0, 120),
        entry.ipHash.slice(0, 64),
        entry.path.slice(0, 120),
        entry.statusCode,
        (entry.detail || '').slice(0, 240)
      )
      .run();
  } catch {
    // Non-blocking audit write
  }
}

async function checkRateLimit(
  db: D1Database | undefined,
  bucketKey: string,
  maxRequests: number,
  windowMs: number,
  lockoutMs: number,
  increment = true
): Promise<{ allowed: boolean; retryAfterSec: number }> {
  if (!db) return { allowed: true, retryAfterSec: 0 };
  const now = Date.now();
  try {
    const row = await db
      .prepare('SELECT count, window_start, locked_until FROM rate_limits WHERE bucket_key = ?')
      .bind(bucketKey)
      .first();

    const lockedUntil = Number(row?.locked_until || 0);
    if (lockedUntil > now) {
      return { allowed: false, retryAfterSec: Math.ceil((lockedUntil - now) / 1000) };
    }

    const windowStart = Number(row?.window_start || 0);
    const inWindow = windowStart > 0 && now - windowStart < windowMs;
    const currentCount = inWindow ? Number(row?.count || 0) : 0;

    if (!increment) return { allowed: true, retryAfterSec: 0 };

    const nextCount = currentCount + 1;
    const nextWindowStart = inWindow ? windowStart : now;
    const nextLockedUntil = nextCount >= maxRequests ? now + lockoutMs : 0;

    await db
      .prepare(
        `INSERT INTO rate_limits (bucket_key, count, window_start, locked_until, updated_at)
         VALUES (?, ?, ?, ?, datetime('now'))
         ON CONFLICT(bucket_key) DO UPDATE SET
           count = excluded.count,
           window_start = excluded.window_start,
           locked_until = excluded.locked_until,
           updated_at = datetime('now')`
      )
      .bind(bucketKey, nextCount, nextWindowStart, nextLockedUntil)
      .run();

    if (nextCount > maxRequests) {
      return {
        allowed: false,
        retryAfterSec: Math.max(1, Math.ceil((nextLockedUntil - now) / 1000)),
      };
    }
    return { allowed: true, retryAfterSec: 0 };
  } catch {
    return { allowed: true, retryAfterSec: 0 };
  }
}

async function clearRateLimit(db: D1Database | undefined, bucketKey: string): Promise<void> {
  if (!db) return;
  try {
    await db.prepare('DELETE FROM rate_limits WHERE bucket_key = ?').bind(bucketKey).run();
  } catch {
    // ignore
  }
}

async function requireAdmin(
  request: Request,
  env: Env
): Promise<{ email: string; jti: string } | null> {
  const secret = env.ADMIN_JWT_SECRET;
  if (!secret || secret.length < 32) return null;
  const token = extractToken(request);
  if (!token) return null;
  const payload = await verifyJwt(token, secret);
  if (!payload) return null;

  if (env.DB) {
    try {
      const session = await env.DB.prepare(
        'SELECT revoked, expires_at FROM admin_sessions WHERE jti = ?'
      )
        .bind(payload.jti)
        .first();
      if (!session || Number(session.revoked) === 1 || Number(session.expires_at) <= Date.now()) {
        return null;
      }
    } catch {
      return null;
    }
  }

  return { email: payload.sub, jti: payload.jti };
}

async function readJsonBody(
  request: Request,
  maxBytes = MAX_JSON_BODY_BYTES
): Promise<
  { ok: true; data: Record<string, unknown> } | { ok: false; status: number; error: string }
> {
  const contentLength = Number(request.headers.get('Content-Length') || '0');
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    return { ok: false, status: 413, error: 'Payload melebihi batas ukuran maksimum.' };
  }
  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).length > maxBytes) {
      return { ok: false, status: 413, error: 'Payload melebihi batas ukuran maksimum.' };
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, status: 400, error: 'Format JSON tidak valid.' };
    }
    return { ok: true, data: parsed as Record<string, unknown> };
  } catch {
    return { ok: false, status: 400, error: 'Format JSON tidak valid.' };
  }
}

function strField(val: unknown, maxLen: number, fallback = ''): string {
  if (typeof val !== 'string') return fallback;
  return val.trim().slice(0, maxLen);
}

function localizedField(val: unknown, maxLen: number): { id: string; en: string } {
  if (val && typeof val === 'object' && !Array.isArray(val)) {
    const obj = val as Record<string, unknown>;
    const id = strField(obj.id, maxLen);
    const en = strField(obj.en, maxLen) || id;
    return { id, en };
  }
  const s = strField(val, maxLen);
  return { id: s, en: s };
}

function strArrayField(val: unknown, maxItems = 30, maxLen = 2000): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .filter((v): v is string => typeof v === 'string')
    .map((v) => v.trim().slice(0, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function normalizeStatus(val: unknown): 'draft' | 'published' | 'archived' {
  if (val === 'draft' || val === 'archived') return val;
  return 'published';
}

function normalizeProgressStatus(val: unknown): 'ongoing' | 'pending' | 'finished' {
  if (val === 'pending' || val === 'finished') return val;
  return 'ongoing';
}

function extractD1MediaId(urlOrId: string): string {
  if (!urlOrId) return '';
  if (urlOrId.startsWith('/api/media/d1/')) {
    return decodeURIComponent(urlOrId.replace('/api/media/d1/', '')).slice(0, 80);
  }
  return /^[a-zA-Z0-9_-]{4,80}$/.test(urlOrId) ? urlOrId : '';
}

async function cleanupOrphanedMedia(db: D1Database, mediaId: string): Promise<boolean> {
  if (!mediaId) return false;
  const mediaUrl = `/api/media/d1/${mediaId}`;
  try {
    const [pubRef, actRef] = await Promise.all([
      db
        .prepare('SELECT COUNT(*) as cnt FROM publications WHERE media_id = ? OR pdf_path = ?')
        .bind(mediaId, mediaUrl)
        .first(),
      db
        .prepare('SELECT COUNT(*) as cnt FROM activities WHERE media_id = ? OR photo_url = ?')
        .bind(mediaId, mediaUrl)
        .first(),
    ]);
    const totalRefs = Number(pubRef?.cnt || 0) + Number(actRef?.cnt || 0);
    if (totalRefs === 0) {
      await db.prepare('DELETE FROM media_files WHERE id = ?').bind(mediaId).run();
      await db
        .prepare('DELETE FROM media_files WHERE id LIKE ?')
        .bind(`${mediaId}_p%`)
        .run();
      return true;
    }
  } catch {
    // Non-destructive: skip cleanup if reference check fails
  }
  return false;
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
    pdfPath: isSafeUrl(row.pdf_path) ? String(row.pdf_path || '') : '',
    pdfFilename: sanitizeFilename(String(row.pdf_filename || 'document.pdf')),
    externalUrl:
      row.external_url && isSafeUrl(row.external_url, false)
        ? String(row.external_url)
        : undefined,
    mediaId: row.media_id ? String(row.media_id) : undefined,
    status: normalizeStatus(row.status),
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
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
    status: normalizeStatus(row.status),
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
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
    photoUrl: row.photo_url && isSafeUrl(row.photo_url, false) ? String(row.photo_url) : undefined,
    mediaId: row.media_id ? String(row.media_id) : undefined,
    status: normalizeStatus(row.status),
    progressStatus: normalizeProgressStatus(row.progress_status),
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
    featured: Boolean(row.featured),
  };
}

function validateAndBindPublication(
  p: Record<string, unknown>,
  explicitId?: string
):
  | { ok: false; error: string }
  | { ok: true; id: string; values: unknown[] } {
  const title = localizedField(p.title, 300);
  if (!title.id) return { ok: false, error: 'Judul publikasi wajib diisi.' };

  const rawCat = strField(p.categoryKey, 16, 'journal');
  const categoryKey = rawCat === 'book' || rawCat === 'module' ? rawCat : 'journal';
  const year = Number(p.year);
  if (!Number.isInteger(year) || year < 1950 || year > 2100) {
    return { ok: false, error: 'Tahun publikasi tidak valid.' };
  }

  if (!isSafeUrl(p.pdfPath, true) || !isSafeUrl(p.externalUrl, true)) {
    return {
      ok: false,
      error: 'URL tidak valid (hanya https://, http://, atau path media lokal).',
    };
  }

  const id = explicitId || strField(p.id, 80) || `pub-${Date.now()}`;
  const publisher = localizedField(p.publisher, 240);
  const abstract = localizedField(p.abstract, 4000);
  const pages = localizedField(p.pages, 80);
  const kwObj = (p.keywords && typeof p.keywords === 'object' ? p.keywords : {}) as Record<
    string,
    unknown
  >;
  const kwId = strArrayField(kwObj.id, 15, 60);
  const kwEn = strArrayField(kwObj.en, 15, 60);
  const pdfPath = strField(p.pdfPath, 400);
  const mediaId = strField(p.mediaId, 80) || extractD1MediaId(pdfPath);
  const status = normalizeStatus(p.status);

  return {
    ok: true,
    id,
    values: [
      id,
      title.id,
      title.en,
      categoryKey,
      year,
      publisher.id || 'Publikasi Ilmiah',
      publisher.en || publisher.id || 'Academic Publication',
      strField(p.authors, 200, 'Dr. Ade Heryana, S.St, M.KM'),
      strField(p.doiOrIsbn, 120),
      abstract.id,
      abstract.en,
      JSON.stringify(kwId),
      JSON.stringify(kwEn.length > 0 ? kwEn : kwId),
      pages.id,
      pages.en,
      strField(p.fileSize, 32, 'PDF'),
      pdfPath,
      sanitizeFilename(strField(p.pdfFilename, 140, `${id}.pdf`)),
      strField(p.externalUrl, 400),
      p.featured ? 1 : 0,
      status,
      mediaId,
    ],
  };
}

function validateAndBindOpinion(
  o: Record<string, unknown>,
  explicitId?: string
):
  | { ok: false; error: string }
  | { ok: true; id: string; values: unknown[] } {
  const title = localizedField(o.title, 300);
  if (!title.id) return { ok: false, error: 'Judul artikel wajib diisi.' };

  const id = explicitId || strField(o.id, 80) || `op-${Date.now()}`;
  const subtitle = localizedField(o.subtitle, 400);
  const category = localizedField(o.category, 80);
  const date = localizedField(o.date, 80);
  const readingTime = localizedField(o.readingTime, 40);
  const excerpt = localizedField(o.excerpt, 1000);
  const paraObj = (o.paragraphs && typeof o.paragraphs === 'object' ? o.paragraphs : {}) as Record<
    string,
    unknown
  >;
  const takeObj = (o.keyTakeaways && typeof o.keyTakeaways === 'object'
    ? o.keyTakeaways
    : {}) as Record<string, unknown>;
  const paraId = strArrayField(paraObj.id, 40, 4000);
  const paraEn = strArrayField(paraObj.en, 40, 4000);
  const takeId = strArrayField(takeObj.id, 15, 500);
  const takeEn = strArrayField(takeObj.en, 15, 500);
  const status = normalizeStatus(o.status);

  return {
    ok: true,
    id,
    values: [
      id,
      title.id,
      title.en,
      subtitle.id,
      subtitle.en,
      category.id || 'Kebijakan Kesehatan',
      category.en || category.id || 'Health Policy',
      date.id,
      date.en,
      readingTime.id || '5 menit baca',
      readingTime.en || '5 min read',
      excerpt.id,
      excerpt.en,
      JSON.stringify(paraId),
      JSON.stringify(paraEn.length > 0 ? paraEn : paraId),
      JSON.stringify(takeId),
      JSON.stringify(takeEn.length > 0 ? takeEn : takeId),
      status,
    ],
  };
}

function validateAndBindActivity(
  a: Record<string, unknown>,
  explicitId?: string
):
  | { ok: false; error: string }
  | { ok: true; id: string; values: unknown[] } {
  const title = localizedField(a.title, 300);
  if (!title.id) return { ok: false, error: 'Judul kegiatan wajib diisi.' };
  if (!isSafeUrl(a.photoUrl, true)) {
    return { ok: false, error: 'URL foto kegiatan tidak valid.' };
  }

  const id = explicitId || strField(a.id, 80) || `act-${Date.now()}`;
  const category = localizedField(a.category, 80);
  const period = localizedField(a.period, 80);
  const partner = localizedField(a.partner, 240);
  const description = localizedField(a.description, 2000);
  const statusNote = localizedField(a.statusNote, 160);
  const photoUrl = strField(a.photoUrl, 400);
  const mediaId = strField(a.mediaId, 80) || extractD1MediaId(photoUrl);
  const status = normalizeStatus(a.status);
  const progressStatus = normalizeProgressStatus(a.progressStatus);

  return {
    ok: true,
    id,
    values: [
      id,
      title.id,
      title.en,
      category.id || 'Penelitian',
      category.en || category.id || 'Research',
      period.id || '2026',
      period.en || period.id || '2026',
      partner.id,
      partner.en,
      description.id,
      description.en,
      statusNote.id || 'Aktif',
      statusNote.en || statusNote.id || 'Active',
      photoUrl,
      a.featured ? 1 : 0,
      status,
      mediaId,
      progressStatus,
    ],
  };
}

const SEO_ORIGIN = 'https://www.adeheryana-doktor.com';

const ROUTE_SEO_META: Record<
  string,
  { lang: 'en' | 'id'; base: string; title: string; description: string }
> = {
  '/': {
    lang: 'en',
    base: '/',
    title: 'Dr. Ade Heryana | Public Health Academic, Researcher & Consultant',
    description:
      'Dr. Ade Heryana is an academic professional in public health, specializing in health research and development, public health education, healthcare management, and consulting.',
  },
  '/profil': {
    lang: 'en',
    base: '/profil',
    title: 'Academic Profile & Achievements — Dr. Ade Heryana, Public Health Scholar',
    description:
      'Academic qualifications, career trajectory, professional certifications, and research honors of Dr. Ade Heryana, Public Health Academic and Health Sciences Scholar.',
  },
  '/karya': {
    lang: 'en',
    base: '/karya',
    title: 'Research Publications & Insights — Dr. Ade Heryana, Public Health Researcher',
    description:
      'Peer-reviewed public health journal articles, academic books, health research methodology modules, and healthcare policy essays by Dr. Ade Heryana.',
  },
  '/kontak': {
    lang: 'en',
    base: '/kontak',
    title: 'Public Health Consulting, Research Activities & Contact — Dr. Ade Heryana',
    description:
      'Ongoing health research and development initiatives, public health consulting, healthcare management advisory, and official academic contact for Dr. Ade Heryana.',
  },
  '/id': {
    lang: 'id',
    base: '/',
    title: 'Dr. Ade Heryana | Akademisi, Peneliti & Konsultan Kesehatan Masyarakat',
    description:
      'Dr. Ade Heryana, S.St, M.KM adalah akademisi kesehatan masyarakat, peneliti kesehatan, dan konsultan manajemen serta riset dan pengembangan kesehatan di Universitas Esa Unggul.',
  },
  '/id/profil': {
    lang: 'id',
    base: '/profil',
    title: 'Profil Akademik & Prestasi — Dr. Ade Heryana, Doktor Kesehatan Masyarakat',
    description:
      'Rekam jejak pendidikan doktoral, karier akademisi kesehatan masyarakat, sertifikasi profesional, dan penghargaan riset Dr. Ade Heryana, S.St, M.KM.',
  },
  '/id/karya': {
    lang: 'id',
    base: '/karya',
    title: 'Publikasi Ilmiah & Opini — Dr. Ade Heryana, Peneliti Kesehatan',
    description:
      'Arsip jurnal ilmiah, buku ajar, modul metodologi penelitian kesehatan, serta esai kebijakan dan riset kesehatan masyarakat karya Dr. Ade Heryana.',
  },
  '/id/kontak': {
    lang: 'id',
    base: '/kontak',
    title: 'Kegiatan Riset & Kontak Konsultansi — Dr. Ade Heryana',
    description:
      'Kegiatan penelitian aktif, konsultansi manajemen kesehatan, kolaborasi riset dan pengembangan kesehatan, serta kontak resmi Dr. Ade Heryana.',
  },
};

function escapeHtmlAttr(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

async function applyEdgeSeoHtml(response: Response, pathname: string): Promise<Response> {
  const ct = response.headers.get('content-type') || '';
  if (!ct.includes('text/html')) return response;

  const normalized = pathname.replace(/\/+$/, '') || '/';
  let html = await response.text();

  if (normalized.startsWith('/admin')) {
    html = html.replace(
      '<meta name="viewport"',
      '<meta name="robots" content="noindex, nofollow" />\n    <meta name="viewport"'
    );
    return new Response(html, {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
    });
  }

  const meta = ROUTE_SEO_META[normalized];
  if (!meta) {
    return new Response(html, {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
    });
  }

  const enUrl = `${SEO_ORIGIN}${meta.base}`;
  const idUrl = `${SEO_ORIGIN}${meta.base === '/' ? '/id' : `/id${meta.base}`}`;
  const canonicalUrl = meta.lang === 'id' ? idUrl : enUrl;
  const safeTitle = escapeHtmlAttr(meta.title);
  const safeDesc = escapeHtmlAttr(meta.description);

  html = html
    .replace(/<html lang="[^"]*">/, `<html lang="${meta.lang}">`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
      `<meta name="description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:url" content="${canonicalUrl}" />`
    )
    .replace(
      /<meta\s+property="og:locale"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:locale" content="${meta.lang === 'id' ? 'id_ID' : 'en_US'}" />`
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:description" content="${safeDesc}" />`
    )
    .replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
      `<link rel="canonical" href="${canonicalUrl}" />`
    )
    .replace(
      /<link\s+rel="alternate"\s+hreflang="en"\s+href="[^"]*"\s*\/>/,
      `<link rel="alternate" hreflang="en" href="${enUrl}" />`
    )
    .replace(
      /<link\s+rel="alternate"\s+hreflang="id"\s+href="[^"]*"\s*\/>/,
      `<link rel="alternate" hreflang="id" href="${idUrl}" />`
    )
    .replace(
      /<link\s+rel="alternate"\s+hreflang="x-default"\s+href="[^"]*"\s*\/>/,
      `<link rel="alternate" hreflang="x-default" href="${enUrl}" />`
    );

  return new Response(html, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;

    if (!pathname.startsWith('/api/')) {
      const assetResponse = await env.ASSETS.fetch(request);
      const seoResponse = await applyEdgeSeoHtml(assetResponse, pathname);
      return withSecurityHeaders(seoResponse, false);
    }

    const clientIp = request.headers.get('CF-Connecting-IP') || '127.0.0.1';
    const ipHash = await hashIp(clientIp);

    try {
      // 1. Minimal public health check
      if (pathname === '/api/health' && request.method === 'GET') {
        return jsonResponse({ ok: true });
      }

      // 1b. Live Academic Metrics (D1 site_settings + Google Scholar & SINTA auto-sync)
      if (pathname === '/api/metrics/academic' && request.method === 'GET') {
        const scholarUrl = 'https://scholar.google.co.id/citations?user=hZlegOEAAAAJ&hl=en';
        const sintaUrl = 'https://sinta.kemdiktisaintek.go.id/authors/profile/6007426';
        const researchGateUrl = 'https://www.researchgate.net/profile/Ade-Heryana';

        const scholar = {
          citations: 2416,
          hIndex: 19,
          i10Index: 45,
          autoSync: true,
          live: false,
          url: scholarUrl,
        };
        const sinta = {
          overall: '1.090',
          threeYear: '308',
          autoSync: true,
          live: false,
          url: sintaUrl,
        };
        const researchGate = {
          score: '5.294',
          citations: 794,
          hIndex: 13,
          publicationsLabel: '230+',
          live: false,
          url: researchGateUrl,
        };

        // Load saved admin overrides/settings from D1 site_settings if available
        if (env.DB) {
          try {
            const row = await env.DB.prepare(
              "SELECT value_json FROM site_settings WHERE key = 'academic_metrics'"
            ).first();
            if (row && typeof row.value_json === 'string') {
              const saved = JSON.parse(row.value_json) as Record<string, Record<string, unknown>>;
              if (saved.scholar) {
                if (Number.isInteger(Number(saved.scholar.citations)))
                  scholar.citations = Number(saved.scholar.citations);
                if (Number.isInteger(Number(saved.scholar.hIndex)))
                  scholar.hIndex = Number(saved.scholar.hIndex);
                if (Number.isInteger(Number(saved.scholar.i10Index)))
                  scholar.i10Index = Number(saved.scholar.i10Index);
                if (typeof saved.scholar.autoSync === 'boolean')
                  scholar.autoSync = saved.scholar.autoSync;
              }
              if (saved.sinta) {
                if (typeof saved.sinta.overall === 'string' && saved.sinta.overall.trim())
                  sinta.overall = saved.sinta.overall.trim();
                if (typeof saved.sinta.threeYear === 'string' && saved.sinta.threeYear.trim())
                  sinta.threeYear = saved.sinta.threeYear.trim();
                if (typeof saved.sinta.autoSync === 'boolean')
                  sinta.autoSync = saved.sinta.autoSync;
              }
              if (saved.researchGate) {
                if (typeof saved.researchGate.score === 'string' && saved.researchGate.score.trim())
                  researchGate.score = saved.researchGate.score.trim();
                if (Number.isInteger(Number(saved.researchGate.citations)))
                  researchGate.citations = Number(saved.researchGate.citations);
                if (Number.isInteger(Number(saved.researchGate.hIndex)))
                  researchGate.hIndex = Number(saved.researchGate.hIndex);
                if (
                  typeof saved.researchGate.publicationsLabel === 'string' &&
                  saved.researchGate.publicationsLabel.trim()
                ) {
                  researchGate.publicationsLabel = saved.researchGate.publicationsLabel.trim();
                }
              }
            }
          } catch {
            // Gracefully fall back if site_settings migration 0004 has not been applied yet
          }
        }

        const fetchHeaders = {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          'Accept-Language': 'en-US,en;q=0.9',
        };

        const fetchWithTimeout = async (targetUrl: string): Promise<string | null> => {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 5500);
          try {
            const res = await fetch(targetUrl, {
              headers: fetchHeaders,
              signal: controller.signal,
            });
            if (!res.ok) return null;
            return await res.text();
          } catch {
            return null;
          } finally {
            clearTimeout(timer);
          }
        };

        const [scholarHtml, sintaHtml] = await Promise.all([
          scholar.autoSync ? fetchWithTimeout(scholarUrl) : Promise.resolve(null),
          sinta.autoSync ? fetchWithTimeout(sintaUrl) : Promise.resolve(null),
        ]);

        if (scholarHtml) {
          const nums = Array.from(
            scholarHtml.matchAll(/class="gsc_rsb_std">(\d+)<\/td>/g),
            (m) => Number(m[1])
          );
          if (nums.length >= 5 && Number.isFinite(nums[0]) && nums[0] > 0) {
            scholar.citations = nums[0];
            scholar.hIndex = nums[2];
            scholar.i10Index = nums[4];
            scholar.live = true;
          }
        }

        if (sintaHtml) {
          const prNums = Array.from(
            sintaHtml.matchAll(/class="pr-num[^"]*">([^<]+)</g),
            (m) => m[1].trim()
          );
          if (prNums.length >= 2 && prNums[0]) {
            sinta.overall = prNums[0];
            sinta.threeYear = prNums[1];
            sinta.live = true;
          }
        }

        return jsonResponse({
          scholar,
          sinta,
          researchGate,
          updatedAt: new Date().toISOString(),
        });
      }

      // 1c. Public Profile & Achievements data (from D1 site_settings, falls back to default CV if unset)
      if (pathname === '/api/profile' && request.method === 'GET') {
        if (!env.DB) return jsonResponse({ source: 'default', data: null });
        try {
          const row = await env.DB.prepare(
            "SELECT value_json FROM site_settings WHERE key = 'profile_data'"
          ).first();
          if (row && typeof row.value_json === 'string') {
            return jsonResponse({ source: 'd1', data: JSON.parse(row.value_json) });
          }
        } catch {
          // Gracefully fall back if site_settings table is not initialized
        }
        return jsonResponse({ source: 'default', data: null });
      }

      // 2. Serve uploaded media strictly from Cloudflare D1 (NO R2)
      if (
        pathname.startsWith('/api/media/d1/') &&
        (request.method === 'GET' || request.method === 'HEAD')
      ) {
        if (!env.DB) return jsonResponse({ error: 'Database D1 belum dikonfigurasi.' }, 503);
        const id = decodeURIComponent(pathname.replace('/api/media/d1/', ''));
        if (!/^[a-zA-Z0-9_-]{4,80}$/.test(id)) {
          return jsonResponse({ error: 'Invalid media ID.' }, 400);
        }
        const row = await env.DB.prepare(
          'SELECT filename, content_type, data_base64 FROM media_files WHERE id = ?'
        )
          .bind(id)
          .first();
        if (!row || typeof row.data_base64 !== 'string') {
          return jsonResponse({ error: 'File tidak ditemukan.' }, 404);
        }
        let fullBase64 = row.data_base64;
        if (fullBase64.startsWith('CHUNKED:')) {
          const secondColon = fullBase64.indexOf(':', 8);
          const totalChunks = Number(fullBase64.slice(8, secondColon));
          const firstChunk = fullBase64.slice(secondColon + 1);
          const parts: string[] = [firstChunk];
          for (let i = 1; i < totalChunks; i++) {
            const partRow = await env.DB.prepare(
              'SELECT data_base64 FROM media_files WHERE id = ?'
            )
              .bind(`${id}_p${i}`)
              .first();
            if (!partRow || typeof partRow.data_base64 !== 'string') {
              return jsonResponse({ error: 'File tidak lengkap.' }, 404);
            }
            parts.push(partRow.data_base64);
          }
          fullBase64 = parts.join('');
        }
        const bytes = base64ToBytes(fullBase64);
        const verifiedMime = detectMagicMimeType(bytes);
        if (!verifiedMime) {
          return jsonResponse({ error: 'Format file tidak diizinkan.' }, 415);
        }
        const safeFile = sanitizeFilename(String(row.filename || 'file'));
        const disposition = verifiedMime === 'application/pdf' ? 'attachment' : 'inline';
        return withSecurityHeaders(
          new Response(request.method === 'HEAD' ? null : bytes, {
            headers: {
              'Content-Type': verifiedMime,
              'Content-Length': String(bytes.byteLength),
              'Content-Disposition': `${disposition}; filename="${safeFile}"`,
              'Cache-Control': 'public, max-age=31536000, immutable',
            },
          }),
          true
        );
      }

      // 3. Hardened Admin Authentication
      if (pathname === '/api/auth/login' && request.method === 'POST') {
        const expectedEmail = (env.ADMIN_EMAIL || '').trim().toLowerCase();
        const secret = env.ADMIN_JWT_SECRET || '';
        const hasPasswordSecret = Boolean(env.ADMIN_PASSWORD_HASH || env.ADMIN_PASSWORD);

        if (!expectedEmail || !hasPasswordSecret || secret.length < 32) {
          await logSecurityEvent(env, {
            eventType: 'auth_misconfigured',
            actor: 'system',
            ipHash,
            path: pathname,
            statusCode: 503,
            detail: 'Missing required Cloudflare auth secrets',
          });
          return jsonResponse(
            {
              error:
                'Autentikasi admin belum dikonfigurasi di Cloudflare Secrets (ADMIN_EMAIL, ADMIN_PASSWORD_HASH, ADMIN_JWT_SECRET).',
            },
            503
          );
        }

        const parsedBody = await readJsonBody(request, 8 * 1024);
        if (!parsedBody.ok) {
          return jsonResponse({ error: parsedBody.error }, parsedBody.status);
        }

        const email = strField(parsedBody.data.email, 160).toLowerCase();
        const password = typeof parsedBody.data.password === 'string' ? parsedBody.data.password : '';
        const bucketKey = `login:${ipHash}:${email || 'unknown'}`;

        const lockCheck = await checkRateLimit(
          env.DB,
          bucketKey,
          LOGIN_MAX_FAILURES,
          LOGIN_WINDOW_MS,
          LOGIN_LOCKOUT_MS,
          false
        );
        if (!lockCheck.allowed) {
          await logSecurityEvent(env, {
            eventType: 'login_locked_out',
            actor: email || 'unknown',
            ipHash,
            path: pathname,
            statusCode: 429,
          });
          return jsonResponse(
            { error: 'Terlalu banyak percobaan login. Coba lagi nanti.' },
            429,
            { 'Retry-After': String(lockCheck.retryAfterSec) }
          );
        }

        const emailMatches = await constantTimeStringDigestEqual(email, expectedEmail);
        let passwordMatches = false;
        if (env.ADMIN_PASSWORD_HASH) {
          passwordMatches = await verifyPasswordHash(password, env.ADMIN_PASSWORD_HASH);
        } else if (env.ADMIN_PASSWORD) {
          passwordMatches = await constantTimeStringDigestEqual(password, env.ADMIN_PASSWORD);
        }

        if (!emailMatches || !passwordMatches) {
          const failResult = await checkRateLimit(
            env.DB,
            bucketKey,
            LOGIN_MAX_FAILURES,
            LOGIN_WINDOW_MS,
            LOGIN_LOCKOUT_MS,
            true
          );
          await logSecurityEvent(env, {
            eventType: failResult.allowed ? 'login_failed' : 'login_lockout_triggered',
            actor: email || 'unknown',
            ipHash,
            path: pathname,
            statusCode: failResult.allowed ? 401 : 429,
          });
          if (!failResult.allowed) {
            return jsonResponse(
              { error: 'Terlalu banyak percobaan login gagal. Akun dikunci sementara.' },
              429,
              { 'Retry-After': String(failResult.retryAfterSec) }
            );
          }
          return jsonResponse({ error: 'Email atau password tidak sesuai.' }, 401);
        }

        await clearRateLimit(env.DB, bucketKey);

        const now = Date.now();
        const exp = now + SESSION_TTL_MS;
        const jti = crypto.randomUUID();
        const token = await signJwt({ sub: expectedEmail, jti, iat: now, exp }, secret);

        if (env.DB) {
          await env.DB.prepare(
            'INSERT INTO admin_sessions (jti, email, expires_at, revoked, ip_hash, user_agent) VALUES (?, ?, ?, 0, ?, ?)'
          )
            .bind(
              jti,
              expectedEmail,
              exp,
              ipHash,
              (request.headers.get('User-Agent') || '').slice(0, 180)
            )
            .run();
        }

        await logSecurityEvent(env, {
          eventType: 'login_success',
          actor: expectedEmail,
          ipHash,
          path: pathname,
          statusCode: 200,
          detail: env.ADMIN_PASSWORD_HASH ? 'pbkdf2' : 'legacy_env_secret_migrate_to_hash',
        });

        return jsonResponse(
          {
            user: { email: expectedEmail, role: 'admin' },
            d1Connected: Boolean(env.DB),
          },
          200,
          {
            'Set-Cookie': buildSessionCookie(token, url, Math.floor(SESSION_TTL_MS / 1000)),
          }
        );
      }

      if (pathname === '/api/auth/logout' && request.method === 'POST') {
        if (!isValidOrigin(request, url)) {
          return jsonResponse({ error: 'Invalid request origin.' }, 403);
        }
        const admin = await requireAdmin(request, env);
        if (admin && env.DB) {
          await env.DB.prepare('UPDATE admin_sessions SET revoked = 1 WHERE jti = ?')
            .bind(admin.jti)
            .run();
          await logSecurityEvent(env, {
            eventType: 'logout',
            actor: admin.email,
            ipHash,
            path: pathname,
            statusCode: 200,
          });
        }
        return jsonResponse({ ok: true }, 200, {
          'Set-Cookie': buildSessionCookie('', url, 0),
        });
      }

      if (pathname === '/api/auth/me' && request.method === 'GET') {
        const admin = await requireAdmin(request, env);
        if (!admin) return jsonResponse({ error: 'Unauthorized' }, 401);
        return jsonResponse({
          user: { email: admin.email, role: 'admin' },
          d1Connected: Boolean(env.DB),
        });
      }

      // 4. Public content endpoint — ONLY returns status = 'published' from D1
      if (pathname === '/api/content' && request.method === 'GET') {
        if (!env.DB) {
          return jsonResponse({ error: 'Database D1 belum dikonfigurasi.' }, 503);
        }
        const [pubs, ops, acts] = await Promise.all([
          env.DB.prepare(
            "SELECT * FROM publications WHERE status = 'published' ORDER BY year DESC, created_at DESC"
          ).all(),
          env.DB.prepare(
            "SELECT * FROM opinions WHERE status = 'published' ORDER BY created_at DESC"
          ).all(),
          env.DB.prepare(
            "SELECT * FROM activities WHERE status = 'published' ORDER BY featured DESC, created_at DESC"
          ).all(),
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
      }

      // 5. Public visitor & PDF download tracking beacon
      if (pathname === '/api/analytics/track' && request.method === 'POST') {
        if (!env.DB) return jsonResponse({ ok: false, error: 'D1 unavailable' }, 503);
        const limit = await checkRateLimit(
          env.DB,
          `track:${ipHash}`,
          TRACK_MAX_REQUESTS,
          TRACK_WINDOW_MS,
          TRACK_WINDOW_MS,
          true
        );
        if (!limit.allowed) {
          return jsonResponse({ error: 'Rate limit exceeded.' }, 429, {
            'Retry-After': String(limit.retryAfterSec),
          });
        }

        const parsedBody = await readJsonBody(request, 4 * 1024);
        if (!parsedBody.ok) return jsonResponse({ error: parsedBody.error }, parsedBody.status);

        const rawEvent = strField(parsedBody.data.eventType, 32, 'page_view');
        const eventType = rawEvent === 'pdf_download' ? 'pdf_download' : 'page_view';
        const rawDevice = strField(parsedBody.data.deviceType, 16, 'desktop');
        const deviceType =
          rawDevice === 'mobile' || rawDevice === 'tablet' ? rawDevice : 'desktop';
        const rawPath = strField(parsedBody.data.path, 120, '/');
        const safePath = rawPath.startsWith('/') ? rawPath : '/';
        const targetLabel = strField(parsedBody.data.targetLabel, 180);
        const referrer = strField(parsedBody.data.referrer, 180);
        const country =
          ((request as Request & { cf?: { country?: string } }).cf?.country as string) || 'ID';

        await env.DB.prepare(
          'INSERT INTO analytics_events (event_type, path, target_label, device_type, referrer, country) VALUES (?, ?, ?, ?, ?, ?)'
        )
          .bind(eventType, safePath, targetLabel, deviceType, referrer, country.slice(0, 8))
          .run();

        return jsonResponse({ ok: true, persisted: true });
      }

      // === PROTECTED ADMIN ROUTES ===
      if (pathname.startsWith('/api/admin/')) {
        if (request.method !== 'GET' && !isValidOrigin(request, url)) {
          await logSecurityEvent(env, {
            eventType: 'csrf_origin_rejected',
            actor: 'anonymous',
            ipHash,
            path: pathname,
            statusCode: 403,
          });
          return jsonResponse({ error: 'Invalid request origin.' }, 403);
        }

        const admin = await requireAdmin(request, env);
        if (!admin) {
          await logSecurityEvent(env, {
            eventType: 'unauthorized_admin_access',
            actor: 'anonymous',
            ipHash,
            path: pathname,
            statusCode: 401,
          });
          return jsonResponse({ error: 'Unauthorized' }, 401);
        }

        // Admin Full Content List (includes draft, published, archived)
        if (pathname === '/api/admin/content' && request.method === 'GET') {
          if (!env.DB) return jsonResponse({ error: 'Database D1 belum dikonfigurasi.' }, 503);
          const [pubs, ops, acts] = await Promise.all([
            env.DB.prepare('SELECT * FROM publications ORDER BY year DESC, created_at DESC').all(),
            env.DB.prepare('SELECT * FROM opinions ORDER BY created_at DESC').all(),
            env.DB.prepare('SELECT * FROM activities ORDER BY featured DESC, created_at DESC').all(),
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
          });
        }

        // Admin Academic Metrics Settings (GET & PUT stored in D1 site_settings)
        if (pathname === '/api/admin/metrics' && request.method === 'GET') {
          if (!env.DB) return jsonResponse({ error: 'Database D1 belum dikonfigurasi.' }, 503);
          const defaults = {
            scholar: { citations: 2416, hIndex: 19, i10Index: 45, autoSync: true },
            sinta: { overall: '1.090', threeYear: '308', autoSync: true },
            researchGate: {
              score: '5.294',
              citations: 794,
              hIndex: 13,
              publicationsLabel: '230+',
            },
          };
          try {
            const row = await env.DB.prepare(
              "SELECT value_json FROM site_settings WHERE key = 'academic_metrics'"
            ).first();
            if (row && typeof row.value_json === 'string') {
              const parsed = JSON.parse(row.value_json) as Record<string, unknown>;
              return jsonResponse({ ...defaults, ...parsed });
            }
          } catch {
            // Return defaults if migration 0004 not yet executed
          }
          return jsonResponse(defaults);
        }

        if (pathname === '/api/admin/metrics' && request.method === 'PUT') {
          if (!env.DB) return jsonResponse({ error: 'Database D1 belum dikonfigurasi.' }, 503);
          const parsedBody = await readJsonBody(request, 16 * 1024);
          if (!parsedBody.ok) return jsonResponse({ error: parsedBody.error }, parsedBody.status);

          const body = parsedBody.data as Record<string, Record<string, unknown>>;
          const sc = body.scholar || {};
          const si = body.sinta || {};
          const rg = body.researchGate || {};

          const scCitations = Number(sc.citations);
          const scH = Number(sc.hIndex);
          const scI10 = Number(sc.i10Index);
          const rgCitations = Number(rg.citations);
          const rgH = Number(rg.hIndex);

          if (
            !Number.isInteger(scCitations) ||
            scCitations < 0 ||
            scCitations > 1000000 ||
            !Number.isInteger(scH) ||
            scH < 0 ||
            scH > 1000 ||
            !Number.isInteger(scI10) ||
            scI10 < 0 ||
            scI10 > 10000 ||
            !Number.isInteger(rgCitations) ||
            rgCitations < 0 ||
            rgCitations > 1000000 ||
            !Number.isInteger(rgH) ||
            rgH < 0 ||
            rgH > 1000
          ) {
            return jsonResponse({ error: 'Angka metrik akademik tidak valid.' }, 400);
          }

          const sanitizedPayload = {
            scholar: {
              citations: scCitations,
              hIndex: scH,
              i10Index: scI10,
              autoSync: Boolean(sc.autoSync),
            },
            sinta: {
              overall: strField(si.overall, 20, '1.090'),
              threeYear: strField(si.threeYear, 20, '308'),
              autoSync: Boolean(si.autoSync),
            },
            researchGate: {
              score: strField(rg.score, 20, '5.294'),
              citations: rgCitations,
              hIndex: rgH,
              publicationsLabel: strField(rg.publicationsLabel, 20, '230+'),
            },
          };

          try {
            await env.DB.prepare(
              `INSERT INTO site_settings (key, value_json, updated_at)
               VALUES ('academic_metrics', ?, datetime('now'))
               ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = datetime('now')`
            )
              .bind(JSON.stringify(sanitizedPayload))
              .run();
          } catch {
            return jsonResponse(
              {
                error:
                  'Tabel site_settings belum tersedia. Jalankan migrasi 0004_site_metrics.sql terlebih dahulu.',
              },
              503
            );
          }

          await logSecurityEvent(env, {
            eventType: 'metrics_updated',
            actor: admin.email,
            ipHash,
            path: pathname,
            statusCode: 200,
          });
          return jsonResponse({ ok: true });
        }

        // Admin Profile & Achievements (GET & PUT stored in D1 site_settings key='profile_data')
        if (pathname === '/api/admin/profile' && request.method === 'GET') {
          if (!env.DB) return jsonResponse({ error: 'Database D1 belum dikonfigurasi.' }, 503);
          try {
            const row = await env.DB.prepare(
              "SELECT value_json FROM site_settings WHERE key = 'profile_data'"
            ).first();
            if (row && typeof row.value_json === 'string') {
              return jsonResponse({ source: 'd1', data: JSON.parse(row.value_json) });
            }
          } catch {
            // Return null so admin UI loads CV baseline
          }
          return jsonResponse({ source: 'default', data: null });
        }

        if (pathname === '/api/admin/profile' && request.method === 'PUT') {
          if (!env.DB) return jsonResponse({ error: 'Database D1 belum dikonfigurasi.' }, 503);
          const parsedBody = await readJsonBody(request, 256 * 1024);
          if (!parsedBody.ok) return jsonResponse({ error: parsedBody.error }, parsedBody.status);

          const body = parsedBody.data;
          if (
            !Array.isArray(body.education) ||
            !Array.isArray(body.experience) ||
            !Array.isArray(body.certifications) ||
            !Array.isArray(body.awards)
          ) {
            return jsonResponse({ error: 'Struktur data Profil & Prestasi tidak valid.' }, 400);
          }

          const sanitizeEdu = body.education.slice(0, 40).map((item: unknown, idx: number) => {
            const r = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
            const diss = localizedField(r.dissertation, 1000);
            const hon = localizedField(r.honors, 300);
            return {
              id: strField(r.id, 60, `edu-${idx + 1}`),
              degree: localizedField(r.degree, 240),
              field: localizedField(r.field, 240),
              institution: localizedField(r.institution, 240),
              period: strField(r.period, 60),
              ...(diss.id ? { dissertation: diss } : {}),
              ...(hon.id ? { honors: hon } : {}),
            };
          });

          const sanitizeExp = body.experience.slice(0, 50).map((item: unknown, idx: number) => {
            const r = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
            return {
              id: strField(r.id, 60, `exp-${idx + 1}`),
              role: localizedField(r.role, 240),
              institution: localizedField(r.institution, 240),
              period: localizedField(r.period, 80),
              type: localizedField(r.type, 80),
              description: localizedField(r.description, 1500),
            };
          });

          const sanitizeCert = body.certifications.slice(0, 60).map((item: unknown, idx: number) => {
            const r = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
            const code = strField(r.credentialCode, 100);
            return {
              id: strField(r.id, 60, `cert-${idx + 1}`),
              title: localizedField(r.title, 240),
              issuer: localizedField(r.issuer, 240),
              year: strField(r.year, 40),
              ...(code ? { credentialCode: code } : {}),
            };
          });

          const sanitizeAwd = body.awards.slice(0, 50).map((item: unknown, idx: number) => {
            const r = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
            return {
              id: strField(r.id, 60, `awd-${idx + 1}`),
              year: strField(r.year, 40),
              title: localizedField(r.title, 240),
              institution: localizedField(r.institution, 240),
              description: localizedField(r.description, 1500),
            };
          });

          const sanitizedPayload = {
            education: sanitizeEdu,
            experience: sanitizeExp,
            certifications: sanitizeCert,
            awards: sanitizeAwd,
          };

          try {
            await env.DB.prepare(
              `INSERT INTO site_settings (key, value_json, updated_at)
               VALUES ('profile_data', ?, datetime('now'))
               ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = datetime('now')`
            )
              .bind(JSON.stringify(sanitizedPayload))
              .run();
          } catch {
            return jsonResponse(
              {
                error:
                  'Tabel site_settings belum tersedia. Jalankan migrasi 0004_site_metrics.sql terlebih dahulu.',
              },
              503
            );
          }

          await logSecurityEvent(env, {
            eventType: 'profile_updated',
            actor: admin.email,
            ipHash,
            path: pathname,
            statusCode: 200,
          });
          return jsonResponse({ ok: true });
        }

        // Admin Analytics Overview (Strict D1-only — never fabricates demo metrics)
        if (pathname === '/api/admin/analytics' && request.method === 'GET') {
          if (!env.DB) {
            return jsonResponse({ error: 'Database D1 belum dikonfigurasi.' }, 503);
          }
          const daysParam = Number(url.searchParams.get('days') || '14');
          const days = Math.min(90, Math.max(7, Number.isFinite(daysParam) ? daysParam : 14));
          const sinceExpr = `-${days} days`;

          const [summaryRes, dailyRes, pagesRes, devicesRes, downloadsRes] = await Promise.all([
            env.DB.prepare(
              `SELECT
                SUM(CASE WHEN event_type = 'page_view' THEN 1 ELSE 0 END) as total_views,
                SUM(CASE WHEN event_type = 'pdf_download' AND EXISTS (
                  SELECT 1 FROM publications p
                  WHERE p.status = 'published'
                    AND (p.title_id = analytics_events.target_label OR p.title_en = analytics_events.target_label)
                ) THEN 1 ELSE 0 END) as total_downloads,
                SUM(CASE WHEN event_type = 'page_view' AND created_at >= datetime('now', '-7 days') THEN 1 ELSE 0 END) as views_7d
               FROM analytics_events
               WHERE created_at >= datetime('now', ?)`
            )
              .bind(sinceExpr)
              .first(),
            env.DB.prepare(
              `SELECT substr(created_at, 1, 10) as day,
                SUM(CASE WHEN event_type = 'page_view' THEN 1 ELSE 0 END) as views,
                SUM(CASE WHEN event_type = 'pdf_download' AND EXISTS (
                  SELECT 1 FROM publications p
                  WHERE p.status = 'published'
                    AND (p.title_id = analytics_events.target_label OR p.title_en = analytics_events.target_label)
                ) THEN 1 ELSE 0 END) as downloads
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
               WHERE event_type = 'pdf_download'
                 AND target_label != ''
                 AND created_at >= datetime('now', ?)
                 AND EXISTS (
                   SELECT 1 FROM publications p
                   WHERE p.status = 'published'
                     AND (p.title_id = analytics_events.target_label
                      OR p.title_en = analytics_events.target_label)
                 )
               GROUP BY target_label ORDER BY downloads DESC LIMIT 6`
            )
              .bind(sinceExpr)
              .all(),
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
        }

        // D1-ONLY Upload Endpoint with Strict Magic-Byte Validation (NO R2)
        if (pathname === '/api/admin/upload' && request.method === 'POST') {
          if (!env.DB) {
            return jsonResponse({ error: 'Database D1 belum dikonfigurasi.' }, 503);
          }

          let formData: FormData;
          try {
            formData = await request.formData();
          } catch {
            return jsonResponse({ error: 'Multipart form data tidak valid.' }, 400);
          }

          const file = formData.get('file');
          const rawFolder = String(formData.get('folder') || 'uploads');
          const folder = rawFolder === 'pdfs' || rawFolder === 'activities' ? rawFolder : 'uploads';

          if (!(file instanceof File)) {
            return jsonResponse({ error: 'File tidak ditemukan.' }, 400);
          }

          const bytes = new Uint8Array(await file.arrayBuffer());
          const verifiedMime = detectMagicMimeType(bytes);
          if (!verifiedMime) {
            await logSecurityEvent(env, {
              eventType: 'upload_rejected_invalid_type',
              actor: admin.email,
              ipHash,
              path: pathname,
              statusCode: 400,
              detail: `Rejected mime=${file.type || 'unknown'}`,
            });
            return jsonResponse(
              { error: 'Hanya file PDF, JPG, PNG, atau WebP asli yang diizinkan (SVG ditolak).' },
              400
            );
          }

          if (bytes.length > MAX_D1_MEDIA_BYTES) {
            return jsonResponse(
              {
                error:
                  'Ukuran file maksimal 3 MB. Kompres file atau tempel link Google Drive / ResearchGate.',
              },
              413
            );
          }

          const safeName = sanitizeFilename(file.name);
          const id = `${folder}_${Date.now()}_${crypto.randomUUID().slice(0, 8)}`;
          const base64 = bytesToBase64(bytes);

          if (base64.length <= D1_CHUNK_B64_CHARS) {
            await env.DB.prepare(
              'INSERT INTO media_files (id, folder, filename, content_type, size_bytes, data_base64) VALUES (?, ?, ?, ?, ?, ?)'
            )
              .bind(id, folder, safeName, verifiedMime, bytes.length, base64)
              .run();
          } else {
            const chunks: string[] = [];
            for (let offset = 0; offset < base64.length; offset += D1_CHUNK_B64_CHARS) {
              chunks.push(base64.slice(offset, offset + D1_CHUNK_B64_CHARS));
            }
            await env.DB.prepare(
              'INSERT INTO media_files (id, folder, filename, content_type, size_bytes, data_base64) VALUES (?, ?, ?, ?, ?, ?)'
            )
              .bind(
                id,
                folder,
                safeName,
                verifiedMime,
                bytes.length,
                `CHUNKED:${chunks.length}:${chunks[0]}`
              )
              .run();
            for (let i = 1; i < chunks.length; i++) {
              await env.DB.prepare(
                'INSERT INTO media_files (id, folder, filename, content_type, size_bytes, data_base64) VALUES (?, ?, ?, ?, ?, ?)'
              )
                .bind(`${id}_p${i}`, folder, safeName, verifiedMime, 0, chunks[i])
                .run();
            }
          }

          await logSecurityEvent(env, {
            eventType: 'media_uploaded',
            actor: admin.email,
            ipHash,
            path: pathname,
            statusCode: 200,
            detail: `d1:${folder}:${verifiedMime}`,
          });

          return jsonResponse({
            ok: true,
            key: id,
            mediaId: id,
            url: `/api/media/d1/${id}`,
            filename: safeName,
            fileSize: formatFileSize(bytes.length),
            storage: 'd1',
          });
        }

        // CRUD: Publications (POST create & PUT update & DELETE with orphan media cleanup)
        if (pathname === '/api/admin/publications' && request.method === 'POST') {
          if (!env.DB) return jsonResponse({ error: 'Database D1 belum dikonfigurasi.' }, 503);
          const parsedBody = await readJsonBody(request);
          if (!parsedBody.ok) return jsonResponse({ error: parsedBody.error }, parsedBody.status);

          const validated = validateAndBindPublication(parsedBody.data);
          if (!validated.ok) return jsonResponse({ error: validated.error }, 400);

          await env.DB.prepare(
            `INSERT INTO publications (
              id, title_id, title_en, category_key, year, publisher_id, publisher_en,
              authors, doi_or_isbn, abstract_id, abstract_en, keywords_id_json, keywords_en_json,
              pages_id, pages_en, file_size, pdf_path, pdf_filename, external_url, featured,
              status, media_id, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`
          )
            .bind(...validated.values)
            .run();

          await logSecurityEvent(env, {
            eventType: 'publication_created',
            actor: admin.email,
            ipHash,
            path: pathname,
            statusCode: 201,
            detail: validated.id,
          });
          return jsonResponse({ ok: true, id: validated.id }, 201);
        }

        if (pathname.startsWith('/api/admin/publications/') && request.method === 'PUT') {
          if (!env.DB) return jsonResponse({ error: 'Database D1 belum dikonfigurasi.' }, 503);
          const id = decodeURIComponent(pathname.replace('/api/admin/publications/', '')).slice(0, 80);
          const parsedBody = await readJsonBody(request);
          if (!parsedBody.ok) return jsonResponse({ error: parsedBody.error }, parsedBody.status);

          const existing = await env.DB.prepare(
            'SELECT media_id, pdf_path FROM publications WHERE id = ?'
          )
            .bind(id)
            .first();
          const oldMediaId =
            strField(existing?.media_id, 80) || extractD1MediaId(strField(existing?.pdf_path, 400));

          const validated = validateAndBindPublication(parsedBody.data, id);
          if (!validated.ok) return jsonResponse({ error: validated.error }, 400);

          const [, ...updateVals] = validated.values;
          await env.DB.prepare(
            `UPDATE publications SET
              title_id = ?, title_en = ?, category_key = ?, year = ?, publisher_id = ?, publisher_en = ?,
              authors = ?, doi_or_isbn = ?, abstract_id = ?, abstract_en = ?, keywords_id_json = ?, keywords_en_json = ?,
              pages_id = ?, pages_en = ?, file_size = ?, pdf_path = ?, pdf_filename = ?, external_url = ?, featured = ?,
              status = ?, media_id = ?, updated_at = datetime('now')
             WHERE id = ?`
          )
            .bind(...updateVals, id)
            .run();

          const newMediaId = String(validated.values[21] || '');
          if (oldMediaId && oldMediaId !== newMediaId) {
            await cleanupOrphanedMedia(env.DB, oldMediaId);
          }

          await logSecurityEvent(env, {
            eventType: 'publication_updated',
            actor: admin.email,
            ipHash,
            path: pathname,
            statusCode: 200,
            detail: id,
          });
          return jsonResponse({ ok: true, id });
        }

        if (pathname.startsWith('/api/admin/publications/') && request.method === 'DELETE') {
          if (!env.DB) return jsonResponse({ error: 'Database D1 belum dikonfigurasi.' }, 503);
          const id = decodeURIComponent(pathname.replace('/api/admin/publications/', '')).slice(0, 80);
          const existing = await env.DB.prepare(
            'SELECT media_id, pdf_path, title_id, title_en FROM publications WHERE id = ?'
          )
            .bind(id)
            .first();
          const oldMediaId =
            strField(existing?.media_id, 80) || extractD1MediaId(strField(existing?.pdf_path, 400));

          await env.DB.prepare('DELETE FROM publications WHERE id = ?').bind(id).run();
          if (existing?.title_id || existing?.title_en) {
            await env.DB.prepare(
              "DELETE FROM analytics_events WHERE event_type = 'pdf_download' AND (target_label = ? OR target_label = ?)"
            )
              .bind(String(existing.title_id || ''), String(existing.title_en || ''))
              .run();
          }
          if (oldMediaId) {
            await cleanupOrphanedMedia(env.DB, oldMediaId);
          }

          await logSecurityEvent(env, {
            eventType: 'publication_deleted',
            actor: admin.email,
            ipHash,
            path: pathname,
            statusCode: 200,
            detail: id,
          });
          return jsonResponse({ ok: true, id });
        }

        // CRUD: Opinions (POST create & PUT update & DELETE)
        if (pathname === '/api/admin/opinions' && request.method === 'POST') {
          if (!env.DB) return jsonResponse({ error: 'Database D1 belum dikonfigurasi.' }, 503);
          const parsedBody = await readJsonBody(request);
          if (!parsedBody.ok) return jsonResponse({ error: parsedBody.error }, parsedBody.status);

          const validated = validateAndBindOpinion(parsedBody.data);
          if (!validated.ok) return jsonResponse({ error: validated.error }, 400);

          await env.DB.prepare(
            `INSERT INTO opinions (
              id, title_id, title_en, subtitle_id, subtitle_en, category_id, category_en,
              date_id, date_en, reading_time_id, reading_time_en, excerpt_id, excerpt_en,
              paragraphs_id_json, paragraphs_en_json, takeaways_id_json, takeaways_en_json,
              status, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`
          )
            .bind(...validated.values)
            .run();

          await logSecurityEvent(env, {
            eventType: 'opinion_created',
            actor: admin.email,
            ipHash,
            path: pathname,
            statusCode: 201,
            detail: validated.id,
          });
          return jsonResponse({ ok: true, id: validated.id }, 201);
        }

        if (pathname.startsWith('/api/admin/opinions/') && request.method === 'PUT') {
          if (!env.DB) return jsonResponse({ error: 'Database D1 belum dikonfigurasi.' }, 503);
          const id = decodeURIComponent(pathname.replace('/api/admin/opinions/', '')).slice(0, 80);
          const parsedBody = await readJsonBody(request);
          if (!parsedBody.ok) return jsonResponse({ error: parsedBody.error }, parsedBody.status);

          const validated = validateAndBindOpinion(parsedBody.data, id);
          if (!validated.ok) return jsonResponse({ error: validated.error }, 400);

          const [, ...updateVals] = validated.values;
          await env.DB.prepare(
            `UPDATE opinions SET
              title_id = ?, title_en = ?, subtitle_id = ?, subtitle_en = ?, category_id = ?, category_en = ?,
              date_id = ?, date_en = ?, reading_time_id = ?, reading_time_en = ?, excerpt_id = ?, excerpt_en = ?,
              paragraphs_id_json = ?, paragraphs_en_json = ?, takeaways_id_json = ?, takeaways_en_json = ?,
              status = ?, updated_at = datetime('now')
             WHERE id = ?`
          )
            .bind(...updateVals, id)
            .run();

          await logSecurityEvent(env, {
            eventType: 'opinion_updated',
            actor: admin.email,
            ipHash,
            path: pathname,
            statusCode: 200,
            detail: id,
          });
          return jsonResponse({ ok: true, id });
        }

        if (pathname.startsWith('/api/admin/opinions/') && request.method === 'DELETE') {
          if (!env.DB) return jsonResponse({ error: 'Database D1 belum dikonfigurasi.' }, 503);
          const id = decodeURIComponent(pathname.replace('/api/admin/opinions/', '')).slice(0, 80);
          await env.DB.prepare('DELETE FROM opinions WHERE id = ?').bind(id).run();
          await logSecurityEvent(env, {
            eventType: 'opinion_deleted',
            actor: admin.email,
            ipHash,
            path: pathname,
            statusCode: 200,
            detail: id,
          });
          return jsonResponse({ ok: true, id });
        }

        // CRUD: Activities (POST create & PUT update & DELETE with orphan media cleanup)
        if (pathname === '/api/admin/activities' && request.method === 'POST') {
          if (!env.DB) return jsonResponse({ error: 'Database D1 belum dikonfigurasi.' }, 503);
          const parsedBody = await readJsonBody(request);
          if (!parsedBody.ok) return jsonResponse({ error: parsedBody.error }, parsedBody.status);

          const validated = validateAndBindActivity(parsedBody.data);
          if (!validated.ok) return jsonResponse({ error: validated.error }, 400);

          await env.DB.prepare(
            `INSERT INTO activities (
              id, title_id, title_en, category_id, category_en, period_id, period_en,
              partner_id, partner_en, description_id, description_en,
              status_note_id, status_note_en, photo_url, featured, status, media_id, progress_status, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`
          )
            .bind(...validated.values)
            .run();

          await logSecurityEvent(env, {
            eventType: 'activity_created',
            actor: admin.email,
            ipHash,
            path: pathname,
            statusCode: 201,
            detail: validated.id,
          });
          return jsonResponse({ ok: true, id: validated.id }, 201);
        }

        if (pathname.startsWith('/api/admin/activities/') && request.method === 'PUT') {
          if (!env.DB) return jsonResponse({ error: 'Database D1 belum dikonfigurasi.' }, 503);
          const id = decodeURIComponent(pathname.replace('/api/admin/activities/', '')).slice(0, 80);
          const parsedBody = await readJsonBody(request);
          if (!parsedBody.ok) return jsonResponse({ error: parsedBody.error }, parsedBody.status);

          const existing = await env.DB.prepare(
            'SELECT media_id, photo_url FROM activities WHERE id = ?'
          )
            .bind(id)
            .first();
          const oldMediaId =
            strField(existing?.media_id, 80) ||
            extractD1MediaId(strField(existing?.photo_url, 400));

          const validated = validateAndBindActivity(parsedBody.data, id);
          if (!validated.ok) return jsonResponse({ error: validated.error }, 400);

          const [, ...updateVals] = validated.values;
          await env.DB.prepare(
            `UPDATE activities SET
              title_id = ?, title_en = ?, category_id = ?, category_en = ?, period_id = ?, period_en = ?,
              partner_id = ?, partner_en = ?, description_id = ?, description_en = ?,
              status_note_id = ?, status_note_en = ?, photo_url = ?, featured = ?,
              status = ?, media_id = ?, progress_status = ?, updated_at = datetime('now')
             WHERE id = ?`
          )
            .bind(...updateVals, id)
            .run();

          const newMediaId = String(validated.values[16] || '');
          if (oldMediaId && oldMediaId !== newMediaId) {
            await cleanupOrphanedMedia(env.DB, oldMediaId);
          }

          await logSecurityEvent(env, {
            eventType: 'activity_updated',
            actor: admin.email,
            ipHash,
            path: pathname,
            statusCode: 200,
            detail: id,
          });
          return jsonResponse({ ok: true, id });
        }

        if (pathname.startsWith('/api/admin/activities/') && request.method === 'DELETE') {
          if (!env.DB) return jsonResponse({ error: 'Database D1 belum dikonfigurasi.' }, 503);
          const id = decodeURIComponent(pathname.replace('/api/admin/activities/', '')).slice(0, 80);
          const existing = await env.DB.prepare(
            'SELECT media_id, photo_url FROM activities WHERE id = ?'
          )
            .bind(id)
            .first();
          const oldMediaId =
            strField(existing?.media_id, 80) ||
            extractD1MediaId(strField(existing?.photo_url, 400));

          await env.DB.prepare('DELETE FROM activities WHERE id = ?').bind(id).run();
          if (oldMediaId) {
            await cleanupOrphanedMedia(env.DB, oldMediaId);
          }

          await logSecurityEvent(env, {
            eventType: 'activity_deleted',
            actor: admin.email,
            ipHash,
            path: pathname,
            statusCode: 200,
            detail: id,
          });
          return jsonResponse({ ok: true, id });
        }

        return jsonResponse({ error: 'Not Found' }, 404);
      }

      return jsonResponse({ error: 'Not Found' }, 404);
    } catch {
      await logSecurityEvent(env, {
        eventType: 'internal_error',
        actor: 'system',
        ipHash,
        path: pathname,
        statusCode: 500,
      });
      return jsonResponse({ error: 'Terjadi kesalahan internal pada server.' }, 500);
    }
  },
};
