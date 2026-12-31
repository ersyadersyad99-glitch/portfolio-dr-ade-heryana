import { afterEach, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import worker, { Env, hashPasswordPbkdf2 } from '../worker/index';
import { ApiError, apiCreateItem, apiDeleteItem, apiUpdateItem } from '../src/services/cmsApi';

type Row = Record<string, unknown>;

interface CmsMockState {
  sessions: Map<string, { jti: string; email: string; expires_at: number; revoked: number }>;
  rateLimits: Map<string, { count: number; window_start: number; locked_until: number }>;
  auditLogs: Row[];
  media: Map<string, { id: string; filename: string; content_type: string; data_base64: string }>;
  publications: Map<string, Row>;
  opinions: Map<string, Row>;
  activities: Map<string, Row>;
}

function createCmsMockDb(): { db: D1Database; state: CmsMockState } {
  const state: CmsMockState = {
    sessions: new Map(),
    rateLimits: new Map(),
    auditLogs: [],
    media: new Map(),
    publications: new Map(),
    opinions: new Map(),
    activities: new Map(),
  };

  function runFirst(sql: string, args: unknown[]): Row | null {
    if (sql.includes('FROM rate_limits WHERE bucket_key = ?')) {
      return state.rateLimits.get(String(args[0])) ?? null;
    }
    if (sql.includes('FROM admin_sessions WHERE jti = ?')) {
      return state.sessions.get(String(args[0])) ?? null;
    }
    if (sql.includes('FROM media_files WHERE id = ?')) {
      return state.media.get(String(args[0])) ?? null;
    }
    if (sql.includes('SELECT media_id, pdf_path') && sql.includes('FROM publications WHERE id = ?')) {
      const row = state.publications.get(String(args[0]));
      return row
        ? {
            media_id: row.media_id ?? '',
            pdf_path: row.pdf_path ?? '',
            title_id: row.title_id ?? '',
            title_en: row.title_en ?? '',
          }
        : null;
    }
    if (sql.includes('SELECT media_id, photo_url FROM activities WHERE id = ?')) {
      const row = state.activities.get(String(args[0]));
      return row ? { media_id: row.media_id ?? '', photo_url: row.photo_url ?? '' } : null;
    }
    if (sql.includes('SELECT COUNT(*) as cnt FROM publications WHERE media_id = ? OR pdf_path = ?')) {
      const [mid, url] = [String(args[0]), String(args[1])];
      let cnt = 0;
      for (const r of state.publications.values()) {
        if (r.media_id === mid || r.pdf_path === url) cnt++;
      }
      return { cnt };
    }
    if (sql.includes('SELECT COUNT(*) as cnt FROM activities WHERE media_id = ? OR photo_url = ?')) {
      const [mid, url] = [String(args[0]), String(args[1])];
      let cnt = 0;
      for (const r of state.activities.values()) {
        if (r.media_id === mid || r.photo_url === url) cnt++;
      }
      return { cnt };
    }
    return null;
  }

  function runAll(sql: string): { results: Row[] } {
    if (sql.includes("FROM publications WHERE status = 'published'")) {
      return {
        results: Array.from(state.publications.values()).filter((r) => r.status === 'published'),
      };
    }
    if (sql.includes('FROM publications ORDER BY')) {
      return { results: Array.from(state.publications.values()) };
    }
    if (sql.includes("FROM opinions WHERE status = 'published'")) {
      return {
        results: Array.from(state.opinions.values()).filter((r) => r.status === 'published'),
      };
    }
    if (sql.includes('FROM opinions ORDER BY')) {
      return { results: Array.from(state.opinions.values()) };
    }
    if (sql.includes("FROM activities WHERE status = 'published'")) {
      return {
        results: Array.from(state.activities.values()).filter((r) => r.status === 'published'),
      };
    }
    if (sql.includes('FROM activities ORDER BY')) {
      return { results: Array.from(state.activities.values()) };
    }
    return { results: [] };
  }

  function runExec(sql: string, args: unknown[]) {
    if (sql.includes('INSERT INTO rate_limits')) {
      state.rateLimits.set(String(args[0]), {
        count: Number(args[1]),
        window_start: Number(args[2]),
        locked_until: Number(args[3]),
      });
    } else if (sql.includes('DELETE FROM rate_limits WHERE bucket_key = ?')) {
      state.rateLimits.delete(String(args[0]));
    } else if (sql.includes('INSERT INTO admin_sessions')) {
      state.sessions.set(String(args[0]), {
        jti: String(args[0]),
        email: String(args[1]),
        expires_at: Number(args[2]),
        revoked: 0,
      });
    } else if (sql.includes('UPDATE admin_sessions SET revoked = 1 WHERE jti = ?')) {
      const s = state.sessions.get(String(args[0]));
      if (s) s.revoked = 1;
    } else if (sql.includes('INSERT INTO security_audit_logs')) {
      state.auditLogs.push({ event_type: args[0], actor: args[1], path: args[3], status: args[4] });
    } else if (sql.includes('INSERT INTO media_files')) {
      state.media.set(String(args[0]), {
        id: String(args[0]),
        filename: String(args[2]),
        content_type: String(args[3]),
        data_base64: String(args[5]),
      });
    } else if (sql.includes('DELETE FROM media_files WHERE id = ?')) {
      state.media.delete(String(args[0]));
    } else if (sql.includes('INSERT INTO publications')) {
      const now = new Date().toISOString();
      state.publications.set(String(args[0]), {
        id: args[0],
        title_id: args[1],
        title_en: args[2],
        category_key: args[3],
        year: args[4],
        publisher_id: args[5],
        publisher_en: args[6],
        authors: args[7],
        doi_or_isbn: args[8],
        abstract_id: args[9],
        abstract_en: args[10],
        keywords_id_json: args[11],
        keywords_en_json: args[12],
        pages_id: args[13],
        pages_en: args[14],
        file_size: args[15],
        pdf_path: args[16],
        pdf_filename: args[17],
        external_url: args[18],
        featured: args[19],
        status: args[20],
        media_id: args[21],
        updated_at: now,
      });
    } else if (sql.includes('UPDATE publications SET')) {
      const id = String(args[21]);
      const existing = state.publications.get(id) ?? { id };
      state.publications.set(id, {
        ...existing,
        id,
        title_id: args[0],
        title_en: args[1],
        category_key: args[2],
        year: args[3],
        publisher_id: args[4],
        publisher_en: args[5],
        authors: args[6],
        doi_or_isbn: args[7],
        abstract_id: args[8],
        abstract_en: args[9],
        keywords_id_json: args[10],
        keywords_en_json: args[11],
        pages_id: args[12],
        pages_en: args[13],
        file_size: args[14],
        pdf_path: args[15],
        pdf_filename: args[16],
        external_url: args[17],
        featured: args[18],
        status: args[19],
        media_id: args[20],
        updated_at: new Date().toISOString(),
      });
    } else if (sql.includes('DELETE FROM publications WHERE id = ?')) {
      state.publications.delete(String(args[0]));
    } else if (sql.includes('INSERT INTO opinions')) {
      state.opinions.set(String(args[0]), {
        id: args[0],
        title_id: args[1],
        title_en: args[2],
        subtitle_id: args[3],
        subtitle_en: args[4],
        category_id: args[5],
        category_en: args[6],
        date_id: args[7],
        date_en: args[8],
        reading_time_id: args[9],
        reading_time_en: args[10],
        excerpt_id: args[11],
        excerpt_en: args[12],
        paragraphs_id_json: args[13],
        paragraphs_en_json: args[14],
        takeaways_id_json: args[15],
        takeaways_en_json: args[16],
        status: args[17],
        updated_at: new Date().toISOString(),
      });
    } else if (sql.includes('UPDATE opinions SET')) {
      const id = String(args[17]);
      const existing = state.opinions.get(id) ?? { id };
      state.opinions.set(id, {
        ...existing,
        id,
        title_id: args[0],
        title_en: args[1],
        subtitle_id: args[2],
        subtitle_en: args[3],
        category_id: args[4],
        category_en: args[5],
        date_id: args[6],
        date_en: args[7],
        reading_time_id: args[8],
        reading_time_en: args[9],
        excerpt_id: args[10],
        excerpt_en: args[11],
        paragraphs_id_json: args[12],
        paragraphs_en_json: args[13],
        takeaways_id_json: args[14],
        takeaways_en_json: args[15],
        status: args[16],
        updated_at: new Date().toISOString(),
      });
    } else if (sql.includes('DELETE FROM opinions WHERE id = ?')) {
      state.opinions.delete(String(args[0]));
    } else if (sql.includes('INSERT INTO activities')) {
      state.activities.set(String(args[0]), {
        id: args[0],
        title_id: args[1],
        title_en: args[2],
        category_id: args[3],
        category_en: args[4],
        period_id: args[5],
        period_en: args[6],
        partner_id: args[7],
        partner_en: args[8],
        description_id: args[9],
        description_en: args[10],
        status_note_id: args[11],
        status_note_en: args[12],
        photo_url: args[13],
        featured: args[14],
        status: args[15],
        media_id: args[16],
        progress_status: args[17],
        updated_at: new Date().toISOString(),
      });
    } else if (sql.includes('UPDATE activities SET')) {
      const id = String(args[17]);
      const existing = state.activities.get(id) ?? { id };
      state.activities.set(id, {
        ...existing,
        id,
        title_id: args[0],
        title_en: args[1],
        category_id: args[2],
        category_en: args[3],
        period_id: args[4],
        period_en: args[5],
        partner_id: args[6],
        partner_en: args[7],
        description_id: args[8],
        description_en: args[9],
        status_note_id: args[10],
        status_note_en: args[11],
        photo_url: args[12],
        featured: args[13],
        status: args[14],
        media_id: args[15],
        progress_status: args[16],
        updated_at: new Date().toISOString(),
      });
    } else if (sql.includes('DELETE FROM activities WHERE id = ?')) {
      state.activities.delete(String(args[0]));
    }
    return { success: true };
  }

  const db = {
    prepare(sql: string) {
      const normalized = sql.replace(/\s+/g, ' ').trim();
      return {
        bind(...args: unknown[]) {
          return {
            async first() {
              return runFirst(normalized, args);
            },
            async all() {
              return runAll(normalized);
            },
            async run() {
              return runExec(normalized, args);
            },
          };
        },
        async all() {
          return runAll(normalized);
        },
        async run() {
          return runExec(normalized, []);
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

const ORIGIN = 'https://adeheryana.vardh.web.id';
const TEST_SECRET = 'super-secure-cms-sync-test-secret-key-32-chars!!';
const TEST_EMAIL = 'admin@esaunggul.ac.id';
const TEST_PASS = 'SyncTestPass#2026!';

async function setupAuthedEnv() {
  const { db, state } = createCmsMockDb();
  const hash = await hashPasswordPbkdf2(TEST_PASS, 100000);
  const env: Env = {
    ASSETS: createMockAssets(),
    DB: db,
    ADMIN_EMAIL: TEST_EMAIL,
    ADMIN_PASSWORD_HASH: hash,
    ADMIN_JWT_SECRET: TEST_SECRET,
  };
  const loginRes = await worker.fetch(
    new Request(`${ORIGIN}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: TEST_EMAIL, password: TEST_PASS }),
    }),
    env
  );
  const cookie = (loginRes.headers.get('Set-Cookie') || '').split(';')[0];
  return { env, state, cookie };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Phase 3 CMS Synchronization Verification (D1-Only)', () => {
  it('Tests 1-6: Create, Edit, Draft, Publish, Unpublish, Delete & Orphan Media Cleanup', async () => {
    const { env, state, cookie } = await setupAuthedEnv();

    // 1. Create opinion article (published) and verify D1 persistence
    const createRes = await worker.fetch(
      new Request(`${ORIGIN}/api/admin/opinions`, {
        method: 'POST',
        headers: { Cookie: cookie, Origin: ORIGIN, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: 'op-sync-1',
          title: { id: 'Kebijakan Kesehatan Primer 2026', en: 'Primary Health Policy 2026' },
          category: { id: 'Kebijakan Kesehatan', en: 'Health Policy' },
          date: { id: 'Oktober 2026', en: 'October 2026' },
          excerpt: { id: 'Ringkasan awal.', en: 'Initial excerpt.' },
          paragraphs: { id: ['Paragraf 1'], en: ['Paragraph 1'] },
          status: 'published',
        }),
      }),
      env
    );
    expect(createRes.status).toBe(201);
    expect(state.opinions.has('op-sync-1')).toBe(true);

    // 2. Edit article via PUT and verify updated D1 content
    const editRes = await worker.fetch(
      new Request(`${ORIGIN}/api/admin/opinions/op-sync-1`, {
        method: 'PUT',
        headers: { Cookie: cookie, Origin: ORIGIN, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: { id: 'Kebijakan Kesehatan Primer (Revisi)', en: 'Primary Health Policy (Revised)' },
          category: { id: 'Kebijakan Kesehatan', en: 'Health Policy' },
          date: { id: 'Oktober 2026', en: 'October 2026' },
          excerpt: { id: 'Ringkasan revisi.', en: 'Revised excerpt.' },
          paragraphs: { id: ['Paragraf revisi'], en: ['Revised paragraph'] },
          status: 'published',
        }),
      }),
      env
    );
    expect(editRes.status).toBe(200);
    expect(state.opinions.get('op-sync-1')?.title_id).toBe('Kebijakan Kesehatan Primer (Revisi)');

    // 3. Save draft and verify public GET /api/content excludes it while /api/admin/content includes it
    const draftRes = await worker.fetch(
      new Request(`${ORIGIN}/api/admin/opinions`, {
        method: 'POST',
        headers: { Cookie: cookie, Origin: ORIGIN, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: 'op-draft-1',
          title: { id: 'Draf Internal Rahasia', en: 'Internal Draft' },
          status: 'draft',
        }),
      }),
      env
    );
    expect(draftRes.status).toBe(201);

    const pubContentDraft = (await (
      await worker.fetch(new Request(`${ORIGIN}/api/content`), env)
    ).json()) as { opinions: { id: string }[] };
    expect(pubContentDraft.opinions.map((o) => o.id)).toContain('op-sync-1');
    expect(pubContentDraft.opinions.map((o) => o.id)).not.toContain('op-draft-1');

    const adminContentDraft = (await (
      await worker.fetch(new Request(`${ORIGIN}/api/admin/content`, { headers: { Cookie: cookie } }), env)
    ).json()) as { opinions: { id: string; status: string }[] };
    expect(adminContentDraft.opinions.map((o) => o.id)).toContain('op-draft-1');

    // 4. Publish draft via PUT and verify public API includes it
    const publishRes = await worker.fetch(
      new Request(`${ORIGIN}/api/admin/opinions/op-draft-1`, {
        method: 'PUT',
        headers: { Cookie: cookie, Origin: ORIGIN, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: { id: 'Draf Internal Rahasia', en: 'Internal Draft' },
          status: 'published',
        }),
      }),
      env
    );
    expect(publishRes.status).toBe(200);
    const pubContentPublished = (await (
      await worker.fetch(new Request(`${ORIGIN}/api/content`), env)
    ).json()) as { opinions: { id: string }[] };
    expect(pubContentPublished.opinions.map((o) => o.id)).toContain('op-draft-1');

    // 5. Unpublish via PUT (back to draft) and verify it disappears from public API
    const unpublishRes = await worker.fetch(
      new Request(`${ORIGIN}/api/admin/opinions/op-draft-1`, {
        method: 'PUT',
        headers: { Cookie: cookie, Origin: ORIGIN, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: { id: 'Draf Internal Rahasia', en: 'Internal Draft' },
          status: 'draft',
        }),
      }),
      env
    );
    expect(unpublishRes.status).toBe(200);
    const pubContentUnpub = (await (
      await worker.fetch(new Request(`${ORIGIN}/api/content`), env)
    ).json()) as { opinions: { id: string }[] };
    expect(pubContentUnpub.opinions.map((o) => o.id)).not.toContain('op-draft-1');

    // 6. Delete and verify it cannot reappear + safe orphan media_files cleanup
    const delOpRes = await worker.fetch(
      new Request(`${ORIGIN}/api/admin/opinions/op-sync-1`, {
        method: 'DELETE',
        headers: { Cookie: cookie, Origin: ORIGIN },
      }),
      env
    );
    expect(delOpRes.status).toBe(200);
    const pubAfterDel = (await (
      await worker.fetch(new Request(`${ORIGIN}/api/content`), env)
    ).json()) as { opinions: { id: string }[] };
    expect(pubAfterDel.opinions.map((o) => o.id)).not.toContain('op-sync-1');

    // Verify referenced media is preserved and unreferenced media is cleaned up
    state.media.set('pdfs_shared_1', {
      id: 'pdfs_shared_1',
      filename: 'shared.pdf',
      content_type: 'application/pdf',
      data_base64: 'JVBERi0xLjQK',
    });
    for (const pubId of ['pub-m1', 'pub-m2']) {
      await worker.fetch(
        new Request(`${ORIGIN}/api/admin/publications`, {
          method: 'POST',
          headers: { Cookie: cookie, Origin: ORIGIN, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: pubId,
            title: { id: `Pub ${pubId}` },
            year: 2026,
            pdfPath: '/api/media/d1/pdfs_shared_1',
            mediaId: 'pdfs_shared_1',
            status: 'published',
          }),
        }),
        env
      );
    }
    // Delete first publication — media is still referenced by pub-m2, so MUST NOT be deleted
    await worker.fetch(
      new Request(`${ORIGIN}/api/admin/publications/pub-m1`, {
        method: 'DELETE',
        headers: { Cookie: cookie, Origin: ORIGIN },
      }),
      env
    );
    expect(state.media.has('pdfs_shared_1')).toBe(true);

    // Delete second publication — now 0 references, so media MUST be cleaned up
    await worker.fetch(
      new Request(`${ORIGIN}/api/admin/publications/pub-m2`, {
        method: 'DELETE',
        headers: { Cookie: cookie, Origin: ORIGIN },
      }),
      env
    );
    expect(state.media.has('pdfs_shared_1')).toBe(false);
  });

  it('Test 7: Simulates HTTP 401 and verifies cmsApi throws ApiError(401) with no fake save', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(JSON.stringify({ error: 'Unauthorized' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        })
      )
    );

    await expect(apiCreateItem('opinions', { title: { id: 'Test' } })).rejects.toMatchObject({
      status: 401,
    });
    await expect(apiUpdateItem('opinions', 'op-1', { title: { id: 'Test' } })).rejects.toBeInstanceOf(
      ApiError
    );
    await expect(apiDeleteItem('opinions', 'op-1')).rejects.toMatchObject({ status: 401 });
  });

  it('Test 8: Simulates HTTP 503 (missing D1) and verifies no fake save and no demo analytics', async () => {
    const hash = await hashPasswordPbkdf2(TEST_PASS, 100000);
    const noDbEnv: Env = {
      ASSETS: createMockAssets(),
      ADMIN_EMAIL: TEST_EMAIL,
      ADMIN_PASSWORD_HASH: hash,
      ADMIN_JWT_SECRET: TEST_SECRET,
    };

    const publicRes = await worker.fetch(new Request(`${ORIGIN}/api/content`), noDbEnv);
    expect(publicRes.status).toBe(503);

    // Login without DB (session check bypassed only when DB is absent; analytics must still 503)
    const loginRes = await worker.fetch(
      new Request(`${ORIGIN}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: TEST_EMAIL, password: TEST_PASS }),
      }),
      noDbEnv
    );
    const cookie = (loginRes.headers.get('Set-Cookie') || '').split(';')[0];

    const analyticsRes = await worker.fetch(
      new Request(`${ORIGIN}/api/admin/analytics`, { headers: { Cookie: cookie } }),
      noDbEnv
    );
    expect(analyticsRes.status).toBe(503);

    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(JSON.stringify({ error: 'Database D1 belum dikonfigurasi.' }), {
          status: 503,
          headers: { 'Content-Type': 'application/json' },
        })
      )
    );
    await expect(apiCreateItem('publications', { title: { id: 'Test' }, year: 2026 })).rejects.toMatchObject({
      status: 503,
    });
  });

  it('Test 9: Verifies static content is not resurrected and localStorage CMS fallback is removed', () => {
    const contextSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/context/ContentContext.tsx'),
      'utf8'
    );
    const apiSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/services/cmsApi.ts'),
      'utf8'
    );
    const analyticsSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/admin/AdminAnalyticsPanel.tsx'),
      'utf8'
    );

    expect(contextSrc).not.toContain('localStorage');
    expect(contextSrc).not.toContain('mergeById');
    expect(apiSrc).not.toContain('localStorage');
    expect(apiSrc).not.toContain('buildDemoAnalytics');
    expect(analyticsSrc).not.toContain('demo');
  });

  it('Test 10: Verifies all admin routes enforce authentication (401 when unauthenticated)', async () => {
    const { env } = await setupAuthedEnv();
    const routes: Array<{ method: string; path: string }> = [
      { method: 'GET', path: '/api/admin/content' },
      { method: 'GET', path: '/api/admin/analytics' },
      { method: 'POST', path: '/api/admin/upload' },
      { method: 'POST', path: '/api/admin/publications' },
      { method: 'PUT', path: '/api/admin/publications/pub-1' },
      { method: 'DELETE', path: '/api/admin/publications/pub-1' },
      { method: 'POST', path: '/api/admin/opinions' },
      { method: 'PUT', path: '/api/admin/opinions/op-1' },
      { method: 'DELETE', path: '/api/admin/opinions/op-1' },
      { method: 'POST', path: '/api/admin/activities' },
      { method: 'PUT', path: '/api/admin/activities/act-1' },
      { method: 'DELETE', path: '/api/admin/activities/act-1' },
    ];

    for (const r of routes) {
      const res = await worker.fetch(
        new Request(`${ORIGIN}${r.path}`, {
          method: r.method,
          headers: r.method !== 'GET' ? { Origin: ORIGIN, 'Content-Type': 'application/json' } : {},
          body: r.method === 'POST' || r.method === 'PUT' ? '{}' : undefined,
        }),
        env
      );
      expect(res.status, `${r.method} ${r.path} must return 401`).toBe(401);
    }
  });

  it('Test 11: Verifies public API cannot expose draft or archived items across all 3 content types', async () => {
    const { env, cookie } = await setupAuthedEnv();

    await worker.fetch(
      new Request(`${ORIGIN}/api/admin/publications`, {
        method: 'POST',
        headers: { Cookie: cookie, Origin: ORIGIN, 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: 'pub-arch', title: { id: 'Archived Pub' }, year: 2025, status: 'archived' }),
      }),
      env
    );
    await worker.fetch(
      new Request(`${ORIGIN}/api/admin/activities`, {
        method: 'POST',
        headers: { Cookie: cookie, Origin: ORIGIN, 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: 'act-draft', title: { id: 'Draft Activity' }, status: 'draft' }),
      }),
      env
    );

    const publicJson = (await (
      await worker.fetch(new Request(`${ORIGIN}/api/content`), env)
    ).json()) as {
      publications: { id: string }[];
      opinions: { id: string }[];
      activities: { id: string }[];
    };

    expect(publicJson.publications).toHaveLength(0);
    expect(publicJson.opinions).toHaveLength(0);
    expect(publicJson.activities).toHaveLength(0);
  });

  it('Test 12: Verifies zero Cloudflare R2 dependencies remain and migration 0003 is non-destructive', () => {
    const filesToCheck = [
      'worker/index.ts',
      'wrangler.jsonc',
      'src/services/cmsApi.ts',
      'src/components/admin/AdminPortal.tsx',
    ];
    for (const rel of filesToCheck) {
      const src = fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8');
      expect(src, `${rel} must not reference MEDIA_BUCKET`).not.toContain('MEDIA_BUCKET');
      expect(src, `${rel} must not reference r2_buckets`).not.toContain('r2_buckets');
      expect(src, `${rel} must not reference r2Connected`).not.toContain('r2Connected');
    }

    const migrationSql = fs.readFileSync(
      path.resolve(process.cwd(), 'migrations/0003_cms_sync.sql'),
      'utf8'
    );
    expect(migrationSql).toContain('ALTER TABLE publications ADD COLUMN status');
    expect(migrationSql).toContain('ALTER TABLE opinions ADD COLUMN status');
    expect(migrationSql).toContain('ALTER TABLE activities ADD COLUMN status');
    expect(migrationSql).toContain('INSERT OR IGNORE INTO publications');
    expect(migrationSql).toContain('INSERT OR IGNORE INTO opinions');
    expect(migrationSql).toContain('INSERT OR IGNORE INTO activities');
    const sqlWithoutComments = migrationSql.replace(/--[^\r\n]*/g, '');
    expect(sqlWithoutComments).not.toMatch(/\b(DROP|TRUNCATE|DELETE)\b/i);
  });
});
