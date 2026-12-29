# SECURITY REMEDIATION PLAN — Dr. Ade Heryana Portfolio & Admin Portal

**Prepared:** 2026-12-29  
**Baseline:** `SECURITY_AUDIT_REPORT.md` (14 findings: 3 Critical, 4 High, 4 Medium, 2 Low, 1 Informational)  
**Policy:** Audit First, Fix Second. No production code or infrastructure changes will be executed until this plan is approved.

---

## Phased Remediation Roadmap

### Phase A — Critical Authentication & Secret Hardening (Fixes VULN-001, VULN-002, VULN-005, VULN-008)
1. **Remove all hardcoded credentials and fallback JWT secrets** from `worker/index.ts`, `src/services/cmsApi.ts`, and `src/components/admin/AdminPortal.tsx`.
2. **Enforce fail-closed startup/auth:** Return `503` if `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, or `ADMIN_JWT_SECRET` are missing in production.
3. **PBKDF2-SHA256 Password Hashing (Web Crypto API):**
   - Add a small CLI helper script (`scripts/hash-password.mjs`) so the operator can generate a salted `PBKDF2-SHA256` hash (310,000 iterations) to store in `ADMIN_PASSWORD_HASH`.
   - Verify password hashes using constant-time byte comparison.
4. **Hardened Session Architecture:**
   - Issue admin sessions via `HttpOnly; Secure; SameSite=Strict; Path=/` cookies (removing `localStorage` token storage).
   - Shorten session TTL to **12 hours** and store session `jti` in a new D1 `admin_sessions` table.
   - Implement `POST /api/auth/logout` to revoke sessions server-side immediately.
   - Use `crypto.subtle.verify` and validate JWT header `{ alg: 'HS256', typ: 'JWT' }`.
   - Enforce `Origin` / `Referer` validation on all state-changing `/api/admin/*` and `/api/auth/*` endpoints for CSRF protection.

### Phase B — File Upload & Media Serving Security (Fixes VULN-003, VULN-011, VULN-013)
1. **Strict Allowlist + Magic-Byte Validation:**
   - Allow ONLY `application/pdf`, `image/jpeg`, `image/png`, `image/webp` (explicitly block `image/svg+xml` and all HTML/script types).
   - Inspect binary magic bytes server-side before writing to D1/R2.
2. **Safe Media Response Headers:**
   - Serve `/api/media/*` with `X-Content-Type-Options: nosniff`, `Content-Security-Policy: default-src 'none'; sandbox`, and sanitized `Content-Disposition` filenames (`attachment` for PDFs, `inline` only for verified raster images).
3. **Schema Migration:**
   - Remove runtime `ensureMediaTable()` DDL calls and provide a clean `migrations/0002_security_hardening.sql` covering `media_files`, `admin_sessions`, `rate_limits`, and `security_audit_logs`.

### Phase C — API Validation, Rate Limiting & Security Headers (Fixes VULN-004, VULN-006, VULN-007, VULN-009, VULN-010, VULN-012)
1. **Brute-Force & Rate Limiting (D1-backed):**
   - `/api/auth/login`: Max 5 failed attempts per IP/email within 15 minutes → 15-minute lockout (`HTTP 429` + `Retry-After`).
   - `/api/analytics/track`: Max 60 events/minute per IP.
2. **Strict Schema & URL Validation:**
   - Validate all payloads for `/api/admin/publications`, `/api/admin/opinions`, `/api/admin/activities`, and `/api/analytics/track` (field types, max lengths, allowed enums, and `https://` or safe relative `/api/media/` & `/pdfs/` URL checks — blocking `javascript:` and `data:` URIs).
   - Enforce 256 KB max body size on JSON routes and global `try/catch` safe error handling.
3. **Global Security Headers Middleware (`withSecurityHeaders`):**
   - Apply `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, and `Content-Security-Policy` to all Worker responses.
4. **Security Monitoring & Health Hardening:**
   - Log failed logins, lockouts, successful logins, logouts, unauthorized admin attempts, uploads, and deletions to `security_audit_logs` (zero secrets/PII logged).
   - Strip `d1Connected`/`r2Connected` from unauthenticated `/api/health`.

### Phase D — Automated Security Tests & Remaining Deliverables
1. Add automated Vitest security test suite (`tests/security.test.ts`) covering unauthenticated access, JWT tampering/expiry, brute-force lockout, SQLi/XSS/URL-injection resistance, SVG upload rejection, CSRF origin checks, and rate limiting.
2. Produce final documentation:
   - `SECURITY_IMPLEMENTATION_LOG.md`
   - `SECURITY_TEST_REPORT.md`
   - `INCIDENT_RESPONSE_PLAN.md`
   - `SECURITY_DEPLOYMENT_CHECKLIST.md`
3. Run full regression + `npm run build` verification.

---

## Decision Needed Before Execution

Please confirm:
1. **Target Platform:** Should we apply this hardening to the **current Cloudflare Workers + D1** backend, OR migrate simultaneously to **Vercel + Supabase (PostgreSQL with RLS)**?
2. **Approval to Proceed:** Confirm if you approve executing **Phases A–D** above on the codebase.
