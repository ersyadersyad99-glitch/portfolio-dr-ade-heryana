# DATABASE MIGRATION REVIEW — Cloudflare D1 (`ade-heryana-db`)

**Date:** 2026-12-29  
**Engine Tested:** SQLite `3.49.1` (matching Cloudflare D1 SQLite semantics)  
**Target Database:** `ade-heryana-db` (Cloudflare D1 ONLY — No R2, No PostgreSQL, No Supabase)  
**Remote Execution:** **NOT EXECUTED** (local validation only).

---

## 1. Migration Ordering & Compatibility Audit

| Order | File | Purpose | Destructive Ops (`DROP`/`DELETE`/`TRUNCATE`) | Idempotency | Status |
| :---: | :--- | :--- | :---: | :--- | :---: |
| `0001` | `migrations/0001_init.sql` | Initial CMS & analytics tables (`publications`, `opinions`, `activities`, `analytics_events`, `media_files`) + analytics indexes | None | `CREATE TABLE IF NOT EXISTS` / `CREATE INDEX IF NOT EXISTS` | **SAFE** |
| `0002` | `migrations/0002_security_hardening.sql` | Phase 2 security tables (`media_files`, `admin_sessions`, `rate_limits`, `security_audit_logs`) + 4 security indexes | None | `CREATE TABLE IF NOT EXISTS` / `CREATE INDEX IF NOT EXISTS` | **SAFE** |
| `0003` | `migrations/0003_cms_sync.sql` | Additive lifecycle columns (`status`, `media_id`, `updated_at`), 4 status/media indexes, `INSERT OR IGNORE` baseline seed (`pub-1..6`, `op-1..3`, `act-1..6`), and `updated_at` backfill | None | `ALTER TABLE ADD COLUMN` runs once; indexes & `INSERT OR IGNORE` seeds & `WHERE updated_at = ''` backfill are idempotent | **SAFE (after Phase 4 fix)** |

---

## 2. Critical Issue Discovered & Fixed During Phase 4 Validation

- **Bug Found:** When executing `0003_cms_sync.sql` against a **populated** SQLite 3.49.1 database (simulating existing production records in `ade-heryana-db`), SQLite threw:
  > `OperationalError: Cannot add a column with non-constant default`
  on `ALTER TABLE publications ADD COLUMN updated_at TEXT NOT NULL DEFAULT (datetime('now'));` (and the same for `opinions` and `activities`).
- **Fix Applied:** Changed `updated_at` column additions to constant `DEFAULT ''` and placed non-destructive backfill statements at the end of `migrations/0003_cms_sync.sql`:
  ```sql
  UPDATE publications SET updated_at = COALESCE(NULLIF(created_at, ''), datetime('now')) WHERE updated_at = '';
  UPDATE opinions SET updated_at = COALESCE(NULLIF(created_at, ''), datetime('now')) WHERE updated_at = '';
  UPDATE activities SET updated_at = COALESCE(NULLIF(created_at, ''), datetime('now')) WHERE updated_at = '';
  ```
- **Verification Output (SQLite 3.49.1 on populated tables):**
  - Pre-existing rows (`existing-pub`, `existing-op`, `existing-act`) preserved 100% with `status = 'published'` and backfilled `updated_at`.
  - Seeded rows (`pub-1..6`, `op-1..3`, `act-1..6`) inserted cleanly (`7`, `4`, `7` total rows respectively).
  - Re-running the `INSERT OR IGNORE` seed block produced **0 duplicate rows**.

---

## 3. Duplicate Column & Schema Integrity Checks

- **Duplicate Column Risk:** SQLite does not support `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`. Before running `0003_cms_sync.sql` on `ade-heryana-db`, the owner should inspect `PRAGMA table_info(publications);` (and `opinions`, `activities`). If `status`, `media_id`, or `updated_at` do not exist yet (standard for `0001`-only databases), `0003_cms_sync.sql` will execute in one clean pass.
- **Foreign Keys & `media_files` Integrity:** `publications.media_id` and `activities.media_id` are soft references (`TEXT NOT NULL DEFAULT ''`) to `media_files.id`. Application-level reference counting in `worker/index.ts` (`cleanupOrphanedMedia`) verifies `COUNT(*) == 0` across both `publications` and `activities` before deleting any orphaned `media_files` record.
- **Cloudflare D1 Web Console Caveat:** If executing SQL via the Cloudflare Dashboard D1 Console instead of Wrangler CLI, strip leading `--` comment lines before pasting, as the web console flattens newlines and can comment out the entire pasted block. Using `npx wrangler d1 execute ade-heryana-db --remote --file=...` is strongly preferred.

---

## 4. Verdict

**Migrations `0002_security_hardening.sql` and `0003_cms_sync.sql` are SAFE for execution after taking a full D1 backup.**
