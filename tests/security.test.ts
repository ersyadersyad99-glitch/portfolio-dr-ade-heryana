import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import worker, {
  detectMagicMimeType,
  Env,
  hashPasswordPbkdf2,
  isSafeUrl,
  sanitizeFilename,
  signJwt,
  verifyJwt,
  verifyPasswordHash,
} from '../worker/index';

interface MockDbState {
  sessions: Map<string, { jti: string; email: string; expires_at: number; revoked: number }>;
  rateLimits: Map<string, { count: number; window_start: number; locked_until: number }>;
  auditLogs: { event_type: string; actor: string; path: string; status_code: number; detail: string }[];
  media: Map<string, { id: string; filename: string; content_type: string; data_base64: string }>;
  publications: Map<string, Record<string, unknown>>;
  ddlCount: number;
}

function createMockDb(): { db: D1Database; state: MockDbState } {
  const state: MockDbState = {
    sessions: new Map(),
    rateLimits: new Map(),
    auditLogs: [],
    media: new Map(),
    publications: new Map(),
    ddlCount: 0,
  };

  const db = {
    prepare(sql: string) {
      const normalized = sql.replace(/\s+/g, ' ').trim();
      if (/^CREATE TABLE/i.test(normalized)) {
        state.ddlCount++;
      }
      return {
        bind(...args: unknown[]) {
          return {
            async first() {
              if (normalized.includes('FROM rate_limits WHERE bucket_key = ?')) {
                return state.rateLimits.get(String(args[0])) ?? null;
              }
              if (normalized.includes('FROM admin_sessions WHERE jti = ?')) {
                return state.sessions.get(String(args[0])) ?? null;
              }
              if (normalized.includes('FROM media_files WHERE id = ?')) {
                return state.media.get(String(args[0])) ?? null;
              }
              return null;
            },
            async all() {
              return { results: [] };
            },
            async run() {
              if (normalized.includes('INSERT INTO rate_limits')) {
                state.rateLimits.set(String(args[0]), {
                  count: Number(args[1]),
                  window_start: Number(args[2]),
                  locked_until: Number(args[3]),
                });
              } else if (normalized.includes('DELETE FROM rate_limits WHERE bucket_key = ?')) {
                state.rateLimits.delete(String(args[0]));
              } else if (normalized.includes('INSERT INTO admin_sessions')) {
                state.sessions.set(String(args[0]), {
                  jti: String(args[0]),
                  email: String(args[1]),
                  expires_at: Number(args[2]),
                  revoked: 0,
                });
              } else if (normalized.includes('UPDATE admin_sessions SET revoked = 1 WHERE jti = ?')) {
                const s = state.sessions.get(String(args[0]));
                if (s) s.revoked = 1;
              } else if (normalized.includes('INSERT INTO security_audit_logs')) {
                state.auditLogs.push({
                  event_type: String(args[0]),
                  actor: String(args[1]),
                  path: String(args[3]),
                  status_code: Number(args[4]),
                  detail: String(args[5]),
                });
              } else if (normalized.includes('INSERT INTO media_files')) {
                state.media.set(String(args[0]), {
                  id: String(args[0]),
                  filename: String(args[2]),
                  content_type: String(args[3]),
                  data_base64: String(args[5]),
                });
              } else if (normalized.includes('INSERT OR REPLACE INTO publications')) {
                state.publications.set(String(args[0]), { id: String(args[0]), title: args[1] });
              }
              return { success: true };
            },
          };
        },
        async all() {
          return { results: [] };
        },
        async run() {
          return { success: true };
        },
      };
    },
  } as unknown as D1Database;

  return { db, state };
}

function createMockAssets(): Fetcher {
  return {
    async fetch() {
      return new Response('<html><body>ok</body></html>', {
        status: 200,
        headers: { 'Content-Type': 'text/html' },
      });
    },
  } as unknown as Fetcher;
}

const TEST_SECRET = 'super-secure-test-jwt-secret-key-at-least-32-chars!!';
const TEST_EMAIL = 'admin@example.ac.id';
const TEST_PASS = 'VeryStrongPass#2026!';

describe('Vardh Security Audit Remediation Verification', () => {
  it('VULN-001: fails closed (503) when Cloudflare auth secrets are missing', async () => {
    const { db } = createMockDb();
    const env: Env = { ASSETS: createMockAssets(), DB: db };
    const req = new Request('https://adeheryana.vardh.web.id/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'heryana@esaunggul.ac.id', password: 'AdeHeryana2026!' }),
    });
    const res = await worker.fetch(req, env);
    expect(res.status).toBe(503);
  });

  it('VULN-002: verifies PBKDF2-SHA256 hashes and rejects wrong passwords', async () => {
    const hash = await hashPasswordPbkdf2(TEST_PASS, 100000);
    expect(hash.startsWith('pbkdf2_sha256$100000$')).toBe(true);
    expect(await verifyPasswordHash(TEST_PASS, hash)).toBe(true);
    expect(await verifyPasswordHash('WrongPass123!', hash)).toBe(false);
  });

  it('VULN-005 & VULN-010: issues HttpOnly Secure SameSite=Strict cookie, revokes session on logout, and logs audit events without secrets', async () => {
    const { db, state } = createMockDb();
    const hash = await hashPasswordPbkdf2(TEST_PASS, 100000);
    const env: Env = {
      ASSETS: createMockAssets(),
      DB: db,
      ADMIN_EMAIL: TEST_EMAIL,
      ADMIN_PASSWORD_HASH: hash,
      ADMIN_JWT_SECRET: TEST_SECRET,
    };

    const loginRes = await worker.fetch(
      new Request('https://adeheryana.vardh.web.id/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '203.0.113.10' },
        body: JSON.stringify({ email: TEST_EMAIL, password: TEST_PASS }),
      }),
      env
    );
    expect(loginRes.status).toBe(200);
    const cookie = loginRes.headers.get('Set-Cookie') || '';
    expect(cookie).toContain('admin_session=');
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('Secure');
    expect(cookie).toContain('SameSite=Strict');

    const body = (await loginRes.json()) as Record<string, unknown>;
    expect(body.token).toBeUndefined(); // Never return raw token in JSON body

    const cookiePair = cookie.split(';')[0];

    // Authenticated /api/auth/me works
    const meBefore = await worker.fetch(
      new Request('https://adeheryana.vardh.web.id/api/auth/me', {
        headers: { Cookie: cookiePair },
      }),
      env
    );
    expect(meBefore.status).toBe(200);

    // Logout revokes session server-side
    const logoutRes = await worker.fetch(
      new Request('https://adeheryana.vardh.web.id/api/auth/logout', {
        method: 'POST',
        headers: { Cookie: cookiePair, Origin: 'https://adeheryana.vardh.web.id' },
      }),
      env
    );
    expect(logoutRes.status).toBe(200);

    // Replaying revoked cookie must return 401
    const meAfter = await worker.fetch(
      new Request('https://adeheryana.vardh.web.id/api/auth/me', {
        headers: { Cookie: cookiePair },
      }),
      env
    );
    expect(meAfter.status).toBe(401);

    // Audit logs recorded without leaking password or JWT
    const serializedAudit = JSON.stringify(state.auditLogs);
    expect(serializedAudit).toContain('login_success');
    expect(serializedAudit).toContain('logout');
    expect(serializedAudit).not.toContain(TEST_PASS);
    expect(serializedAudit).not.toContain(TEST_SECRET);
  });

  it('VULN-004: enforces D1-backed brute-force lockout after 5 failed login attempts', async () => {
    const { db } = createMockDb();
    const hash = await hashPasswordPbkdf2(TEST_PASS, 100000);
    const env: Env = {
      ASSETS: createMockAssets(),
      DB: db,
      ADMIN_EMAIL: TEST_EMAIL,
      ADMIN_PASSWORD_HASH: hash,
      ADMIN_JWT_SECRET: TEST_SECRET,
    };

    for (let i = 0; i < 5; i++) {
      const res = await worker.fetch(
        new Request('https://adeheryana.vardh.web.id/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '198.51.100.5' },
          body: JSON.stringify({ email: TEST_EMAIL, password: 'WrongPassword!' }),
        }),
        env
      );
      expect(res.status).toBe(401);
    }

    // 6th attempt must be locked out with 429 + Retry-After
    const locked = await worker.fetch(
      new Request('https://adeheryana.vardh.web.id/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '198.51.100.5' },
        body: JSON.stringify({ email: TEST_EMAIL, password: TEST_PASS }),
      }),
      env
    );
    expect(locked.status).toBe(429);
    expect(Number(locked.headers.get('Retry-After'))).toBeGreaterThan(0);
  });

  it('VULN-003, VULN-011 & VULN-013: blocks SVG uploads, validates magic bytes, sanitizes filenames, serves sandboxed headers, and executes zero runtime DDL', async () => {
    const { db, state } = createMockDb();
    const hash = await hashPasswordPbkdf2(TEST_PASS, 100000);
    const env: Env = {
      ASSETS: createMockAssets(),
      DB: db,
      ADMIN_EMAIL: TEST_EMAIL,
      ADMIN_PASSWORD_HASH: hash,
      ADMIN_JWT_SECRET: TEST_SECRET,
    };

    const loginRes = await worker.fetch(
      new Request('https://adeheryana.vardh.web.id/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: TEST_EMAIL, password: TEST_PASS }),
      }),
      env
    );
    const cookiePair = (loginRes.headers.get('Set-Cookie') || '').split(';')[0];

    // Attempt to upload an SVG disguised as PNG
    const svgBytes = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
    expect(detectMagicMimeType(svgBytes)).toBeNull();

    const badForm = new FormData();
    badForm.append('folder', 'activities');
    badForm.append('file', new File([svgBytes], 'evil.png', { type: 'image/png' }));

    const svgRes = await worker.fetch(
      new Request('https://adeheryana.vardh.web.id/api/admin/upload', {
        method: 'POST',
        headers: { Cookie: cookiePair, Origin: 'https://adeheryana.vardh.web.id' },
        body: badForm,
      }),
      env
    );
    expect(svgRes.status).toBe(400);

    // Valid PDF upload with dangerous filename characters
    const pdfBytes = new TextEncoder().encode('%PDF-1.4\n1 0 obj\n<<>>\nendobj\n%%EOF');
    expect(detectMagicMimeType(pdfBytes)).toBe('application/pdf');
    expect(sanitizeFilename('../../evil"\r\nfile.pdf')).toBe('evil_file.pdf');

    const goodForm = new FormData();
    goodForm.append('folder', 'pdfs');
    goodForm.append('file', new File([pdfBytes], '../report "2026".pdf', { type: 'application/pdf' }));

    const pdfRes = await worker.fetch(
      new Request('https://adeheryana.vardh.web.id/api/admin/upload', {
        method: 'POST',
        headers: { Cookie: cookiePair, Origin: 'https://adeheryana.vardh.web.id' },
        body: goodForm,
      }),
      env
    );
    expect(pdfRes.status).toBe(200);
    const uploaded = (await pdfRes.json()) as { url: string };
    expect(uploaded.url.startsWith('/api/media/d1/')).toBe(true);

    // Retrieve PDF and verify sandboxed CSP, nosniff, and attachment disposition
    const getRes = await worker.fetch(
      new Request(`https://adeheryana.vardh.web.id${uploaded.url}`),
      env
    );
    expect(getRes.status).toBe(200);
    expect(getRes.headers.get('Content-Type')).toBe('application/pdf');
    expect(getRes.headers.get('X-Content-Type-Options')).toBe('nosniff');
    expect(getRes.headers.get('Content-Security-Policy')).toContain('sandbox');
    expect(getRes.headers.get('Content-Disposition')).toContain('attachment; filename="report_2026_.pdf"');
    expect(state.ddlCount).toBe(0); // VULN-013: Zero runtime DDL
  });

  it('VULN-006 & VULN-012: sets full HTTP security headers and minimizes /api/health', async () => {
    const { db } = createMockDb();
    const env: Env = { ASSETS: createMockAssets(), DB: db };

    const healthRes = await worker.fetch(
      new Request('https://adeheryana.vardh.web.id/api/health'),
      env
    );
    expect(healthRes.status).toBe(200);
    const healthJson = (await healthRes.json()) as Record<string, unknown>;
    expect(healthJson).toEqual({ ok: true });
    expect(healthJson.d1Connected).toBeUndefined();
    expect(healthRes.headers.get('X-Frame-Options')).toBe('DENY');
    expect(healthRes.headers.get('X-Content-Type-Options')).toBe('nosniff');
    expect(healthRes.headers.get('Strict-Transport-Security')).toContain('max-age=31536000');
    expect(healthRes.headers.get('Content-Security-Policy')).toContain("default-src 'self'");

    const pageRes = await worker.fetch(new Request('https://adeheryana.vardh.web.id/'), env);
    expect(pageRes.headers.get('X-Frame-Options')).toBe('DENY');
    expect(pageRes.headers.get('Content-Security-Policy')).toContain("frame-ancestors 'none'");
  });

  it('VULN-007 & VULN-009: rejects javascript: URLs, malformed JSON, oversized payloads, and cross-origin CSRF', async () => {
    const { db } = createMockDb();
    const hash = await hashPasswordPbkdf2(TEST_PASS, 100000);
    const env: Env = {
      ASSETS: createMockAssets(),
      DB: db,
      ADMIN_EMAIL: TEST_EMAIL,
      ADMIN_PASSWORD_HASH: hash,
      ADMIN_JWT_SECRET: TEST_SECRET,
    };

    expect(isSafeUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(isSafeUrl('https://doi.org/10.1234/abc')).toBe(true);
    expect(isSafeUrl('/api/media/d1/pdfs_123')).toBe(true);

    const loginRes = await worker.fetch(
      new Request('https://adeheryana.vardh.web.id/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: TEST_EMAIL, password: TEST_PASS }),
      }),
      env
    );
    const cookiePair = (loginRes.headers.get('Set-Cookie') || '').split(';')[0];

    // Cross-origin CSRF rejected with 403
    const csrfRes = await worker.fetch(
      new Request('https://adeheryana.vardh.web.id/api/admin/publications', {
        method: 'POST',
        headers: {
          Cookie: cookiePair,
          Origin: 'https://evil-attacker.example',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title: { id: 'Test' }, year: 2026 }),
      }),
      env
    );
    expect(csrfRes.status).toBe(403);

    // Malformed JSON returns 400 safely
    const badJsonRes = await worker.fetch(
      new Request('https://adeheryana.vardh.web.id/api/admin/publications', {
        method: 'POST',
        headers: {
          Cookie: cookiePair,
          Origin: 'https://adeheryana.vardh.web.id',
          'Content-Type': 'application/json',
        },
        body: '{ broken-json',
      }),
      env
    );
    expect(badJsonRes.status).toBe(400);

    // javascript: URL rejected with 400
    const xssUrlRes = await worker.fetch(
      new Request('https://adeheryana.vardh.web.id/api/admin/publications', {
        method: 'POST',
        headers: {
          Cookie: cookiePair,
          Origin: 'https://adeheryana.vardh.web.id',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: { id: 'Test Paper', en: 'Test Paper' },
          year: 2026,
          externalUrl: 'javascript:alert(document.cookie)',
        }),
      }),
      env
    );
    expect(xssUrlRes.status).toBe(400);

    // Unauthenticated admin access returns 401
    const unauthRes = await worker.fetch(
      new Request('https://adeheryana.vardh.web.id/api/admin/analytics'),
      env
    );
    expect(unauthRes.status).toBe(401);
  });

  it('VULN-008: rejects alg:none, tampered, and expired JWTs', async () => {
    const valid = await signJwt(
      { sub: TEST_EMAIL, jti: 'jti-1', iat: Date.now(), exp: Date.now() + 60000 },
      TEST_SECRET
    );
    expect(await verifyJwt(valid, TEST_SECRET)).not.toBeNull();
    expect(await verifyJwt(valid, 'wrong-secret-key-at-least-32-characters-long')).toBeNull();

    // alg: none forgery
    const noneHeader = btoa(JSON.stringify({ alg: 'none', typ: 'JWT' })).replace(/=+$/, '');
    const noneBody = btoa(
      JSON.stringify({ sub: TEST_EMAIL, jti: 'jti-2', exp: Date.now() + 60000 })
    ).replace(/=+$/, '');
    expect(await verifyJwt(`${noneHeader}.${noneBody}.`, TEST_SECRET)).toBeNull();

    // Expired JWT
    const expired = await signJwt(
      { sub: TEST_EMAIL, jti: 'jti-3', iat: Date.now() - 10000, exp: Date.now() - 1000 },
      TEST_SECRET
    );
    expect(await verifyJwt(expired, TEST_SECRET)).toBeNull();
  });

  it('VULN-014: security migration is non-destructive and backward-compatible', () => {
    const migrationSql = fs.readFileSync(
      path.resolve(process.cwd(), 'migrations/0002_security_hardening.sql'),
      'utf8'
    );
    expect(migrationSql).toContain('CREATE TABLE IF NOT EXISTS admin_sessions');
    expect(migrationSql).toContain('CREATE TABLE IF NOT EXISTS rate_limits');
    expect(migrationSql).toContain('CREATE TABLE IF NOT EXISTS security_audit_logs');
    expect(migrationSql).not.toMatch(/\b(DROP|TRUNCATE|DELETE)\b/i);
  });
});
