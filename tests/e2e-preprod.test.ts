import { describe, expect, it } from 'vitest';
import worker, { Env, hashPasswordPbkdf2 } from '../worker/index';

type Row = Record<string, unknown>;

function createE2eMockDb() {
  const sessions = new Map<string, { jti: string; email: string; expires_at: number; revoked: number }>();
  const rateLimits = new Map<string, { count: number; window_start: number; locked_until: number }>();
  const publications = new Map<string, Row>();
  const opinions = new Map<string, Row>();
  const activities = new Map<string, Row>();
  const analytics: Row[] = [];

  function runFirst(sql: string, args: unknown[]): Row | null {
    if (sql.includes('FROM rate_limits WHERE bucket_key = ?')) {
      return rateLimits.get(String(args[0])) ?? null;
    }
    if (sql.includes('FROM admin_sessions WHERE jti = ?')) {
      return sessions.get(String(args[0])) ?? null;
    }
    if (sql.includes('SELECT media_id, pdf_path FROM publications WHERE id = ?')) {
      const r = publications.get(String(args[0]));
      return r ? { media_id: r.media_id ?? '', pdf_path: r.pdf_path ?? '' } : null;
    }
    if (sql.includes('SELECT media_id, photo_url FROM activities WHERE id = ?')) {
      const r = activities.get(String(args[0]));
      return r ? { media_id: r.media_id ?? '', photo_url: r.photo_url ?? '' } : null;
    }
    if (sql.includes('FROM analytics_events') && sql.includes('total_views')) {
      const views = analytics.filter((e) => e.event_type === 'page_view').length;
      const downloads = analytics.filter((e) => e.event_type === 'pdf_download').length;
      return { total_views: views, total_downloads: downloads, views_7d: views };
    }
    return null;
  }

  function runAll(sql: string): { results: Row[] } {
    if (sql.includes("FROM publications WHERE status = 'published'")) {
      return { results: Array.from(publications.values()).filter((r) => r.status === 'published') };
    }
    if (sql.includes('FROM publications ORDER BY')) {
      return { results: Array.from(publications.values()) };
    }
    if (sql.includes("FROM opinions WHERE status = 'published'")) {
      return { results: Array.from(opinions.values()).filter((r) => r.status === 'published') };
    }
    if (sql.includes('FROM opinions ORDER BY')) {
      return { results: Array.from(opinions.values()) };
    }
    if (sql.includes("FROM activities WHERE status = 'published'")) {
      return { results: Array.from(activities.values()).filter((r) => r.status === 'published') };
    }
    if (sql.includes('FROM activities ORDER BY')) {
      return { results: Array.from(activities.values()) };
    }
    return { results: [] };
  }

  function runExec(sql: string, args: unknown[]) {
    if (sql.includes('INSERT INTO rate_limits')) {
      rateLimits.set(String(args[0]), {
        count: Number(args[1]),
        window_start: Number(args[2]),
        locked_until: Number(args[3]),
      });
    } else if (sql.includes('DELETE FROM rate_limits')) {
      rateLimits.delete(String(args[0]));
    } else if (sql.includes('INSERT INTO admin_sessions')) {
      sessions.set(String(args[0]), {
        jti: String(args[0]),
        email: String(args[1]),
        expires_at: Number(args[2]),
        revoked: 0,
      });
    } else if (sql.includes('UPDATE admin_sessions SET revoked = 1')) {
      const s = sessions.get(String(args[0]));
      if (s) s.revoked = 1;
    } else if (sql.includes('INSERT INTO analytics_events')) {
      analytics.push({
        event_type: args[0],
        path: args[1],
        target_label: args[2],
        device_type: args[3],
        referrer: args[4],
        country: args[5],
      });
    } else if (sql.includes('INSERT INTO publications')) {
      publications.set(String(args[0]), {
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
        updated_at: new Date().toISOString(),
      });
    } else if (sql.includes('UPDATE publications SET')) {
      const id = String(args[21]);
      publications.set(id, {
        ...(publications.get(id) ?? { id }),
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
      publications.delete(String(args[0]));
    } else if (sql.includes('INSERT INTO opinions')) {
      opinions.set(String(args[0]), {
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
      opinions.set(id, {
        ...(opinions.get(id) ?? { id }),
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
      opinions.delete(String(args[0]));
    } else if (sql.includes('INSERT INTO activities')) {
      activities.set(String(args[0]), {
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
      activities.set(id, {
        ...(activities.get(id) ?? { id }),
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
      activities.delete(String(args[0]));
    }
    return { success: true };
  }

  return {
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
}

const ORIGIN = 'https://adeheryana.vardh.web.id';
const TEST_SECRET = 'phase4-preprod-e2e-jwt-signing-secret-at-least-32-chars!!';
const TEST_EMAIL = 'heryana@esaunggul.ac.id';
const TEST_PASS = 'Phase4PreProd#2026!';

describe('Phase 4 Pre-Production End-to-End CMS Validation', () => {
  it('validates Journal, Book, and Learning Module CRUD + Archive + Cache-Control no-store', async () => {
    const db = createE2eMockDb();
    const hash = await hashPasswordPbkdf2(TEST_PASS, 100000);
    const env: Env = {
      ASSETS: { fetch: async () => new Response('<html>ok</html>') } as unknown as Fetcher,
      DB: db,
      ADMIN_EMAIL: TEST_EMAIL,
      ADMIN_PASSWORD_HASH: hash,
      ADMIN_JWT_SECRET: TEST_SECRET,
    };

    // 1. Admin login & session verification
    const loginRes = await worker.fetch(
      new Request(`${ORIGIN}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: TEST_EMAIL, password: TEST_PASS }),
      }),
      env
    );
    expect(loginRes.status).toBe(200);
    const cookie = (loginRes.headers.get('Set-Cookie') || '').split(';')[0];

    const meRes = await worker.fetch(
      new Request(`${ORIGIN}/api/auth/me`, { headers: { Cookie: cookie } }),
      env
    );
    expect(meRes.status).toBe(200);

    // 2. Create Journal, Book, and Learning Module
    const items = [
      { id: 'pub-j1', title: { id: 'Jurnal Epidemiologi 2026', en: 'Epidemiology Journal 2026' }, categoryKey: 'journal', year: 2026, status: 'published' },
      { id: 'pub-b1', title: { id: 'Buku Kebijakan Kesehatan', en: 'Health Policy Book' }, categoryKey: 'book', year: 2025, status: 'published' },
      { id: 'pub-m1', title: { id: 'Modul Biostatistika Dasar', en: 'Basic Biostatistics Module' }, categoryKey: 'module', year: 2024, status: 'draft' },
    ];
    for (const item of items) {
      const res = await worker.fetch(
        new Request(`${ORIGIN}/api/admin/publications`, {
          method: 'POST',
          headers: { Cookie: cookie, Origin: ORIGIN, 'Content-Type': 'application/json' },
          body: JSON.stringify(item),
        }),
        env
      );
      expect(res.status).toBe(201);
    }

    // Verify public endpoint sets Cache-Control: no-store and excludes draft module
    const pubRes1 = await worker.fetch(new Request(`${ORIGIN}/api/content`), env);
    expect(pubRes1.status).toBe(200);
    expect(pubRes1.headers.get('Cache-Control')).toBe('no-store');
    const pubBody1 = (await pubRes1.json()) as { publications: { id: string; categoryKey: string; title: { id: string } }[] };
    expect(pubBody1.publications.map((p) => p.id)).toEqual(['pub-j1', 'pub-b1']);

    // 3. Publish module & Archive book via PUT
    await worker.fetch(
      new Request(`${ORIGIN}/api/admin/publications/pub-m1`, {
        method: 'PUT',
        headers: { Cookie: cookie, Origin: ORIGIN, 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...items[2], status: 'published' }),
      }),
      env
    );
    await worker.fetch(
      new Request(`${ORIGIN}/api/admin/publications/pub-b1`, {
        method: 'PUT',
        headers: { Cookie: cookie, Origin: ORIGIN, 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...items[1], status: 'archived' }),
      }),
      env
    );

    const pubBody2 = (await (await worker.fetch(new Request(`${ORIGIN}/api/content`), env)).json()) as {
      publications: { id: string; categoryKey: string }[];
    };
    expect(pubBody2.publications.map((p) => p.id)).toEqual(['pub-j1', 'pub-m1']);
    expect(pubBody2.publications.find((p) => p.id === 'pub-m1')?.categoryKey).toBe('module');

    // Admin view sees all 3 including archived
    const adminBody = (await (
      await worker.fetch(new Request(`${ORIGIN}/api/admin/content`, { headers: { Cookie: cookie } }), env)
    ).json()) as { publications: { id: string; status: string }[] };
    expect(adminBody.publications).toHaveLength(3);
    expect(adminBody.publications.find((p) => p.id === 'pub-b1')?.status).toBe('archived');

    // 4. Delete journal & verify removal
    const delRes = await worker.fetch(
      new Request(`${ORIGIN}/api/admin/publications/pub-j1`, {
        method: 'DELETE',
        headers: { Cookie: cookie, Origin: ORIGIN },
      }),
      env
    );
    expect(delRes.status).toBe(200);
    const pubBody3 = (await (await worker.fetch(new Request(`${ORIGIN}/api/content`), env)).json()) as {
      publications: { id: string }[];
    };
    expect(pubBody3.publications.map((p) => p.id)).toEqual(['pub-m1']);

    // 5. Track visitor event & verify real D1 analytics reporting
    const trackRes = await worker.fetch(
      new Request(`${ORIGIN}/api/analytics/track`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventType: 'page_view', path: '/karya', deviceType: 'mobile' }),
      }),
      env
    );
    expect(trackRes.status).toBe(200);
    const analyticsRes = await worker.fetch(
      new Request(`${ORIGIN}/api/admin/analytics?days=14`, { headers: { Cookie: cookie } }),
      env
    );
    expect(analyticsRes.status).toBe(200);
    const analyticsJson = (await analyticsRes.json()) as { source: string; summary: { totalViews: number } };
    expect(analyticsJson.source).toBe('d1');
    expect(analyticsJson.summary.totalViews).toBe(1);

    // 6. Activity progressStatus (ongoing / pending / finished) orthogonal to visibility (published / draft / archived)
    await worker.fetch(
      new Request(`${ORIGIN}/api/admin/activities`, {
        method: 'POST',
        headers: { Cookie: cookie, Origin: ORIGIN, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: 'act-fin',
          title: { id: 'Riset Selesai 2026' },
          status: 'published',
          progressStatus: 'finished',
        }),
      }),
      env
    );
    await worker.fetch(
      new Request(`${ORIGIN}/api/admin/activities`, {
        method: 'POST',
        headers: { Cookie: cookie, Origin: ORIGIN, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: 'act-pend-hidden',
          title: { id: 'Riset Pending Rahasia' },
          status: 'draft',
          progressStatus: 'pending',
        }),
      }),
      env
    );
    const pubActs = (await (await worker.fetch(new Request(`${ORIGIN}/api/content`), env)).json()) as {
      activities: { id: string; progressStatus: string }[];
    };
    expect(pubActs.activities.map((a) => a.id)).toEqual(['act-fin']);
    expect(pubActs.activities[0].progressStatus).toBe('finished');
  });
});
