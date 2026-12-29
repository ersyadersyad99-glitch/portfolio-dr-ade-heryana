# CONTENT DATABASE SCHEMA — Cloudflare D1 (`ade-heryana-db`)

**Engine:** Cloudflare D1 (SQLite) ONLY — Zero R2, Zero PostgreSQL, Zero external DBs.  
**Migration Strategy:** Strictly additive and non-destructive (`ALTER TABLE ... ADD COLUMN` / `CREATE TABLE IF NOT EXISTS` / `INSERT OR IGNORE`). Existing records and Phase 2 security tables (`admin_sessions`, `rate_limits`, `security_audit_logs`) are preserved untouched.

---

## 1. Existing Tables (Preserved)

| Table | Purpose | Phase |
| :--- | :--- | :---: |
| `publications` | Academic journals, books, book chapters, modules & PDF metadata | 0001 |
| `opinions` | Editorial essays & policy articles | 0001 |
| `activities` | Ongoing research, teaching, consulting & activity photos | 0001 |
| `analytics_events` | Visitor page views & PDF download telemetry | 0001 |
| `media_files` | D1-stored compressed photos (JPG/PNG/WebP) & PDFs (≤1.4 MB) | 0001 / 0002 |
| `admin_sessions` | Server-side JWT `jti` session store & revocation | 0002 (Security) |
| `rate_limits` | Distributed D1 brute-force & API rate limiting | 0002 (Security) |
| `security_audit_logs` | Immutable secret-free security audit trail | 0002 (Security) |

---

## 2. Implemented Additive Schema Enhancements (`migrations/0003_cms_sync.sql`)

### A. Publication Lifecycle, Media Reference & Timestamps (Additive Columns)
Added `status` (`'published' | 'draft' | 'archived'`), `media_id` (on `publications` and `activities`), and `updated_at` via non-destructive `ALTER TABLE ... ADD COLUMN`:

```sql
-- publications
ALTER TABLE publications ADD COLUMN status TEXT NOT NULL DEFAULT 'published';
ALTER TABLE publications ADD COLUMN media_id TEXT DEFAULT '';
ALTER TABLE publications ADD COLUMN updated_at TEXT DEFAULT '';

-- opinions
ALTER TABLE opinions ADD COLUMN status TEXT NOT NULL DEFAULT 'published';
ALTER TABLE opinions ADD COLUMN updated_at TEXT DEFAULT '';

-- activities
ALTER TABLE activities ADD COLUMN status TEXT NOT NULL DEFAULT 'published';
ALTER TABLE activities ADD COLUMN media_id TEXT DEFAULT '';
ALTER TABLE activities ADD COLUMN updated_at TEXT DEFAULT '';
```

### B. Indexes for Fast Public & Admin Queries
```sql
CREATE INDEX IF NOT EXISTS idx_publications_status_year ON publications(status, year DESC);
CREATE INDEX IF NOT EXISTS idx_opinions_status_created ON opinions(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activities_status_featured ON activities(status, featured DESC, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_media_files_folder ON media_files(folder);
```

### C. Idempotent Baseline Seeding (`INSERT OR IGNORE`)
`migrations/0003_cms_sync.sql` seeds the initial curated portfolio entries into D1 using `INSERT OR IGNORE` (preserving canonical IDs `pub-1`..`pub-6`, `op-1`..`op-3`, and `act-1`..`act-6`) without overwriting or duplicating any existing production records. Once applied, D1 is the sole authoritative CMS source of truth.

---

## 3. Canonical Data Flow (Single Source of Truth)

```mermaid
flowchart LR
  Admin["Admin Portal (/admin)"] -->|"POST / PUT / DELETE + HttpOnly Cookie"| Worker["Cloudflare Worker API"]
  Worker -->|"Validated SQL (Parameterized)"| D1[("Cloudflare D1\nade-heryana-db")]
  Worker -->|"Verified Magic-Byte Media"| Media[("D1 Table: media_files")]
  Public["Public Website\n(/, /profil, /karya, /kontak)"] -->|"GET /api/content (status='published')"| Worker
  Public -->|"GET /api/media/d1/:id"| Worker
  Public -->|"POST /api/analytics/track"| Worker
```

### Query Contracts
- **Public (`GET /api/content`):** Queries `WHERE status = 'published'` ONLY, with `Cache-Control: no-store` so newly published items appear immediately on refresh.
- **Admin (`GET /api/admin/content`):** Requires valid `requireAdmin()` session; returns **all** statuses (`draft`, `published`, `archived`) so the admin can manage the full lifecycle.
- **Media Cleanup:** When deleting a `publication` or `activity` with a `media_id`, the Worker deletes the corresponding row from `media_files` in the same request (only if no other record references that `media_id`).
