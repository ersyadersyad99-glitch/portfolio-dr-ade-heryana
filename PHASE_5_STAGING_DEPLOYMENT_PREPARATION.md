# PHASE 5 — CONTROLLED STAGING DEPLOYMENT PREPARATION

**Project:** Dr. Ade Heryana Portfolio Website & Admin Portal  
**Date:** 2026-12-29  
**Architecture:** Cloudflare Workers + Cloudflare D1 ONLY (Zero Cloudflare R2, Zero PostgreSQL, Zero Supabase)  
**Execution Mode:** Read-only local preparation — **No deployment, no remote migration, no DNS change, no secret rotation, no production modification, and no `git push` were executed.**

---

## 1. Environment Mapping & Isolation Audit

| Parameter | Local Configuration (`wrangler.jsonc`) | Live Observation | Isolation Status |
| :--- | :--- | :--- | :---: |
| **Worker Name** | `portfolio-dr-ade-heryana` | Serves `https://adeheryana.vardh.web.id/` & `/admin` | Single Worker only (`env.staging` / `env.production` **not defined**) |
| **Worker Entrypoint** | `worker/index.ts` | Pre-Phase-2 build currently live on staging | Ready locally (`WORKER_TSC=0`, 17/17 tests pass) |
| **Static Assets** | `./dist` (`binding: ASSETS`, `not_found_handling: single-page-application`, `run_worker_first: ["/api/*"]`) | `200 OK` on `/`, `/karya`, `/admin` | Verified locally (`BUILD=0`) |
| **Public Staging URL** | `https://adeheryana.vardh.web.id/` | `noindex, nofollow` active | Staging subdomain |
| **Admin Staging URL** | `https://adeheryana.vardh.web.id/admin` | **Live Drift:** still displays compromised pre-Phase-2 credential hint | Fixed locally; requires controlled deploy |
| **Final Production Domain** | Not yet configured in `wrangler.jsonc` / `index.html` | Not attached | Separate production environment not yet declared |

### AUDIT UPDATE — Environment & Database Separation RESOLVED
- Owner created dedicated staging D1 **`ade-heryana-db-staging`** (`afaebf9e-e003-48d0-9e49-ea268428f695`), keeping **`ade-heryana-db`** (`bab457a4-b5ed-490f-a1b6-fe29d77001cf`) strictly isolated for `env.production`.
- `wrangler.jsonc` now binds the default/staging target strictly to `ade-heryana-db-staging`, guaranteeing staging deployments **cannot** write to production D1 (`ade-heryana-db`).
- `backups/` has been added to `.gitignore` so local SQL exports are never committed to Git.

---

## 2. Database Mapping (D1 Only — No R2, No PostgreSQL)

| Binding Name | Environment | Target Database Name | `database_id` | Status |
| :--- | :--- | :--- | :--- | :---: |
| `DB` | Default / Staging (`adeheryana.vardh.web.id`) | `ade-heryana-db-staging` | `afaebf9e-e003-48d0-9e49-ea268428f695` | **VERIFIED & CONFIGURED** |
| `DB` | Production (`--env production`) | `ade-heryana-db` | `bab457a4-b5ed-490f-a1b6-fe29d77001cf` | **VERIFIED & ISOLATED** |
| `MEDIA_BUCKET` (R2) | All | **REMOVED** | N/A | **VERIFIED ABSENT** (`0` references) |

### Verification Command (Run by Owner ONLY After Approval)
```powershell
npx wrangler d1 list
```
Confirm the exact `uuid` (`database_id`) and confirm which Worker environment binds to it in **Cloudflare Dashboard → Workers & Pages → `portfolio-dr-ade-heryana` → Settings → Bindings**.

---

## 3. Backup Verification & Recovery Procedure

> **Current Backup Status:** **NOT YET CREATED** (remote Cloudflare actions are prohibited in Phase 5). Also note: `backups/` is not yet in `.gitignore` — store backup files outside the repository (e.g., `D:\backups\ade-heryana\`) or add `backups/` to `.gitignore` before exporting so database dumps are never committed to Git.

### A. Mandatory Pre-Migration Backup Procedure (Owner Execution)
1. **Create Local Backup Directory (outside Git tracking):**
   ```powershell
   New-Item -ItemType Directory -Force -Path "D:\backups\ade-heryana"
   ```
2. **Export Full Remote D1 Snapshot:**
   ```powershell
   $ts = Get-Date -Format "yyyyMMdd-HHmmss"
   $backupFile = "D:\backups\ade-heryana\ade-heryana-db-$ts.sql"
   npx wrangler d1 export ade-heryana-db --remote --output="$backupFile"
   ```
3. **Record Cloudflare D1 Time Travel Bookmark:**
   ```powershell
   npx wrangler d1 time-travel info ade-heryana-db
   ```
   Save the returned `bookmark` ID and UTC timestamp before proceeding.

### B. Backup Integrity Verification Checklist
Run all 3 checks before touching any migration:
1. **File Exists & Non-Empty:**
   ```powershell
   Get-Item $backupFile | Select-Object FullName, Length, LastWriteTime
   ```
   (`Length` MUST be `> 0` bytes.)
2. **SQL Structure Verification:**
   ```powershell
   Select-String -Path $backupFile -Pattern "CREATE TABLE|INSERT INTO" | Select-Object -First 15
   ```
   Confirm `publications`, `opinions`, `activities`, `analytics_events`, and `media_files` appear in the export.
3. **Dry-Run Restore Verification on Isolated Local SQLite:**
   Load `$backupFile` into a throwaway local SQLite `:memory:` check to confirm the exported SQL parses cleanly with zero syntax errors.

### C. Recovery Procedure
- **Point-in-Time Recovery (Preferred):**
  ```powershell
  npx wrangler d1 time-travel restore ade-heryana-db --bookmark="<SAVED_BOOKMARK_ID>"
  ```
- **SQL Snapshot Recovery (Fallback):** Restore `$backupFile` to a clean D1 database via `npx wrangler d1 execute <RECOVERY_DB> --remote --file="$backupFile"` and re-bind `DB`.

---

## 4. Secrets Readiness & Compromised Credential Handling

### Codebase Scan Verification (Local)
- Scanned `worker/*.ts` and `src/**/*.{ts,tsx}`: **0 occurrences** of hardcoded default passwords (`AdeHeryana2026!`), fallback JWT secrets, or R2 bindings.
- `worker/index.ts` enforces **fail-closed (`HTTP 503`)** if `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH` (or transitional `ADMIN_PASSWORD`), or `ADMIN_JWT_SECRET` (≥32 chars) are missing.

### COMPROMISED CREDENTIAL POLICY (CRITICAL)
- Because the previous staging deployment publicly displayed the default password hint on `/admin`, **that credential MUST be treated as permanently COMPROMISED and MUST NOT be reused anywhere.**

### Required Cloudflare Workers Secrets (Never Print or Commit Values)

| Secret | Requirement | Generation / Setup Command | Readiness |
| :--- | :--- | :--- | :---: |
| `ADMIN_EMAIL` | Lowercase authoritative admin email | `npx wrangler secret put ADMIN_EMAIL` | **Owner Action Required** |
| `ADMIN_PASSWORD_HASH` | Salted PBKDF2-SHA256 (`100,000` iter) of a **brand-new** ≥16-char password | `npm run hash-password -- "<NEW_STRONG_PASSWORD>"` → `npx wrangler secret put ADMIN_PASSWORD_HASH` | **Owner Action Required** |
| `ADMIN_JWT_SECRET` | Cryptographically random secret, **≥ 32 chars** (recommended 48+ random bytes) | Generate locally via CSPRNG → `npx wrangler secret put ADMIN_JWT_SECRET` | **Owner Action Required** |
| Legacy `ADMIN_PASSWORD` | **MUST BE REMOVED** once `ADMIN_PASSWORD_HASH` is active | `npx wrangler secret delete ADMIN_PASSWORD` | **Owner Action Required** |

---

## 5. Migration Execution Plan (`0002` & `0003`)

| Step | Migration File | Compatibility & Data Loss Risk | Idempotency |
| :---: | :--- | :--- | :--- |
| **Pre-check** | `PRAGMA table_info(publications);` (and `opinions`, `activities`) | Read-only inspection to confirm whether `status`, `media_id`, `updated_at` already exist. | Read-only |
| **1** | `migrations/0002_security_hardening.sql` | Creates `media_files`, `admin_sessions`, `rate_limits`, `security_audit_logs` + 4 indexes. **Zero destructive SQL** (`0` DROP/DELETE/TRUNCATE). Preserves 100% of existing data. | **Fully idempotent** (`IF NOT EXISTS`) |
| **2** | `migrations/0003_cms_sync.sql` | Adds `status`, `media_id`, `updated_at` (`DEFAULT ''`), creates 4 indexes, seeds baseline records via `INSERT OR IGNORE`, and backfills `updated_at` where empty. **Zero destructive SQL.** Validated on populated SQLite 3.49.1. | **Partially idempotent:** `ALTER TABLE ADD COLUMN` is **run-once** (fails with `duplicate column name` if already applied); indexes, `INSERT OR IGNORE` seeds, and `UPDATE ... WHERE updated_at = ''` are idempotent. |

### Commands (Staging D1 `ade-heryana-db-staging` — Run ONLY After Owner Approval)
Since `ade-heryana-db-staging` is a brand-new database, run all 3 migrations in exact order (`0001` → `0002` → `0003`):
```powershell
npx wrangler d1 execute ade-heryana-db-staging --remote --file=./migrations/0001_init.sql
npx wrangler d1 execute ade-heryana-db-staging --remote --file=./migrations/0002_security_hardening.sql
npx wrangler d1 execute ade-heryana-db-staging --remote --file=./migrations/0003_cms_sync.sql
```
> **Cloudflare D1 Web Console Warning:** Prefer Wrangler CLI above. If using the Cloudflare Dashboard D1 Console, strip all `--` comment lines first because the console collapses newlines.

---

## 6. Controlled Staging Deployment Procedure

Execute in exact order **only after all Blockers in Section 9 are cleared and Owner approves**:

1. Confirm clean local build & tests (`npm test`, `npm run build`, Worker `tsc --strict`).
2. Confirm D1 backup file exists, is non-empty, and Time Travel bookmark is recorded.
3. Confirm Cloudflare Secrets (`ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, `ADMIN_JWT_SECRET`) are set on the target staging Worker (and legacy `ADMIN_PASSWORD` is removed).
4. Confirm `DB` binding points to the intended staging D1 database (and **not** an unprotected production database).
5. Run `PRAGMA table_info(...)` pre-check, then apply `0002_security_hardening.sql` and `0003_cms_sync.sql`.
6. Deploy Worker + `./dist` assets (via approved `git push` to connected CI/CD or `npx wrangler deploy`).
7. Immediately execute Section 8 Post-Deployment Verification Checklist.

---

## 7. Rollback Procedure

### A. Worker Rollback (< 1 Minute)
- Via CLI: `npx wrangler rollback`
- Or via Cloudflare Dashboard: **Workers & Pages → `portfolio-dr-ade-heryana` → Deployments → Rollback** to the previous healthy version.
- Both `0002` and `0003` are strictly additive, so rolling back the Worker code does not break existing D1 queries.

### B. Database Rollback (If Migration Fails or Data Integrity Issue Occurs)
- Restore to pre-migration state using the saved Time Travel bookmark:
  ```powershell
  npx wrangler d1 time-travel restore ade-heryana-db --bookmark="<SAVED_BOOKMARK_ID>"
  ```

---

## 8. Post-Deployment Verification Checklist

- [ ] **Health & Headers:** `GET https://adeheryana.vardh.web.id/api/health` returns `200 OK` with `{"ok":true}` (no internal topology) + `HSTS`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, and `CSP`.
- [ ] **Public Content Sync:** `GET https://adeheryana.vardh.web.id/api/content` returns `200 OK`, `Cache-Control: no-store`, `source: "d1"`, and only `status: "published"` items.
- [ ] **Compromised Hint Removed:** `https://adeheryana.vardh.web.id/admin` renders login form **with zero default credential hints** and zero pre-filled password/email leaks.
- [ ] **Compromised Credential Rejected:** Attempting login with old compromised password returns `401 Unauthorized` (and locks out `429` after 5 attempts).
- [ ] **Hardened Login & Cookie:** Login with new `ADMIN_EMAIL` + PBKDF2 password returns `200 OK` with `Set-Cookie: admin_session=...; HttpOnly; Secure; SameSite=Strict` and no token in JSON body.
- [ ] **Draft Isolation:** Create a test Draft article in `/admin` → confirm it appears in `/admin` but **does NOT appear** on `/karya` or `/api/content`.
- [ ] **Publish / Edit / Archive / Delete Sync:** Publish test article → verify immediate appearance on `/karya` → Edit → verify update → Archive/Delete → verify permanent removal (no resurrection on reload).
- [ ] **D1 Media Upload (No R2):** Upload a small JPG/PDF → verify stored at `/api/media/d1/:id` with `nosniff` + sandboxed CSP; confirm SVG upload is rejected (`400`).
- [ ] **Real D1 Analytics:** Confirm `/admin` analytics panel shows live D1 data (no simulated demo stats).
- [ ] **Session Revocation:** Click Logout → verify `GET /api/auth/me` returns `401` when replaying the logged-out cookie.
- [ ] **Staging SEO Protection:** Confirm `<meta name="robots" content="noindex, nofollow" />` remains active on staging.

---

## 9. Daftar Blocker (Must Be Resolved Before Executing Cloudflare Actions)

| ID | Severity | Blocker | Resolution Required from Owner |
| :---: | :---: | :--- | :--- |
| **BLK-01** | **RESOLVED** | **Staging vs. Production D1 Separation:** Dedicated `ade-heryana-db-staging` (`afaebf9e-e003-48d0-9e49-ea268428f695`) created and bound in `wrangler.jsonc`; production `ade-heryana-db` (`bab457a4-b5ed-490f-a1b6-fe29d77001cf`) isolated under `env.production`. | Done. |
| **BLK-02** | **CRITICAL** | **Cloudflare Secrets Not Set Yet & Old Default Password Compromised:** Worker fails closed (`503`) without `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, and `ADMIN_JWT_SECRET` (≥32 chars). | Generate a brand-new strong password hash (`npm run hash-password`) and ≥32-char JWT secret, configure all 3 secrets in Cloudflare, and delete any legacy `ADMIN_PASSWORD`. |
| **BLK-03** | **HIGH** | **Remote D1 Backup Not Yet Taken:** Before touching production `ade-heryana-db` later (and before migrating staging if it has data), export `.sql` + record Time Travel bookmark. | Run `wrangler d1 export` + `wrangler d1 time-travel info`. |
| **BLK-04** | **RESOLVED** | **Declarative `database_id` in `wrangler.jsonc`:** Both verified UUIDs added cleanly to `wrangler.jsonc`. | Done. |

---

## Status

**PHASE 5 PREPARATION COMPLETE — STOPPED PENDING OWNER APPROVAL & BLOCKER RESOLUTION.**  
No Cloudflare, D1, DNS, secret, or Git remote actions have been executed.
