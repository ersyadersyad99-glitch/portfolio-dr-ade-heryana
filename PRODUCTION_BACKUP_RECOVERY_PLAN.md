# PRODUCTION BACKUP & RECOVERY PLAN — Cloudflare D1 (`ade-heryana-db`)

**Date:** 2026-12-29  
**Scope:** Safe backup, migration execution, rollback, and disaster recovery for `ade-heryana-db` and Worker `portfolio-dr-ade-heryana`.  
**Important:** **Do NOT execute any command in this document without explicit owner approval.**

---

## 1. Pre-Migration D1 Backup Procedure (Mandatory First Step)

Before running any remote SQL migration:

1. **Export Full SQL Snapshot via Wrangler CLI:**
   ```powershell
   npx wrangler d1 export ade-heryana-db --remote --output=./backups/ade-heryana-db-pre-phase3-$(Get-Date -Format 'yyyyMMdd-HHmmss').sql
   ```
   *(Store the backup file outside the public `dist/` folder and never commit it to Git.)*
2. **Record Cloudflare D1 Time Travel Bookmark:**
   ```powershell
   npx wrangler d1 time-travel info ade-heryana-db
   ```
   Save the returned **bookmark ID** and UTC timestamp in your deployment log. D1 Time Travel allows point-in-time recovery up to 30 days (paid) / 7 days (free).
3. **Verify Backup File Integrity:** Confirm the exported `.sql` file is non-empty and contains `CREATE TABLE` + `INSERT INTO` statements for all existing records.

---

## 2. Approved Deployment Sequence (Zero-Downtime Order)

Execute strictly in this order **only after owner approval**:

1. **Backup D1** (Section 1 above) and verify the `.sql` export + Time Travel bookmark.
2. **Verify/Set Cloudflare Secrets** (`ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, `ADMIN_JWT_SECRET` ≥ 32 chars) in Cloudflare Dashboard or via `npx wrangler secret put`.
3. **Verify Existing D1 Columns:**
   ```powershell
   npx wrangler d1 execute ade-heryana-db --remote --command="PRAGMA table_info(publications);"
   ```
4. **Apply Security Migration `0002` (idempotent):**
   ```powershell
   npx wrangler d1 execute ade-heryana-db --remote --file=./migrations/0002_security_hardening.sql
   ```
5. **Apply CMS Sync Migration `0003`:**
   ```powershell
   npx wrangler d1 execute ade-heryana-db --remote --file=./migrations/0003_cms_sync.sql
   ```
6. **Deploy Worker + Static Assets** (via Git push to connected Cloudflare CI/CD or `npx wrangler deploy`).
7. **Run Post-Deployment Verification** (Section 4 below).

---

## 3. Rollback & Recovery Procedures

### A. Worker Code Rollback (Immediate — < 1 minute)
If the new Worker build exhibits any error:
- In Cloudflare Dashboard → **Workers & Pages → portfolio-dr-ade-heryana → Deployments**, click **Rollback** on the previous healthy deployment version, OR run:
  ```powershell
  npx wrangler rollback
  ```
- Because `0002` and `0003` are strictly additive (no dropped columns or tables), rolling back the Worker code remains compatible with the database.

### B. Database Point-in-Time Recovery (D1 Time Travel)
If a migration or accidental write corrupts data:
```powershell
npx wrangler d1 time-travel restore ade-heryana-db --bookmark=<SAVED_BOOKMARK_ID>
```
*(Or restore from the exported `.sql` snapshot into a verified target if needed.)*

---

## 4. Post-Deployment Verification Checklist

1. `GET https://adeheryana.vardh.web.id/api/health` returns `200 OK` with `{"ok":true}` and full security headers (`X-Frame-Options: DENY`, `HSTS`, `CSP`, `nosniff`).
2. `GET https://adeheryana.vardh.web.id/api/content` returns `200 OK`, `Cache-Control: no-store`, `source: "d1"`, and only `status: "published"` entries.
3. `GET https://adeheryana.vardh.web.id/admin` loads **without** any hardcoded credential hint.
4. Admin login succeeds with `ADMIN_EMAIL` + PBKDF2 password, sets `HttpOnly; Secure; SameSite=Strict` cookie, and displays live D1 content + analytics.
5. Create a test draft → verify it is **not** visible on `/karya` → publish → verify it appears immediately on `/karya` → delete test item → verify it disappears permanently.
6. Logout → verify session cookie is revoked server-side (`GET /api/auth/me` returns `401`).
