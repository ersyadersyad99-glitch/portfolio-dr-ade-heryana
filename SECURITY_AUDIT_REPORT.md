# SECURITY AUDIT REPORT — Dr. Ade Heryana Portfolio & Admin Portal

**Audit Date:** 2026-12-29  
**Audit Scope:** Full read-only security review of frontend (React + Vite + TypeScript), backend API (Cloudflare Workers `worker/index.ts`), database schema (`migrations/0001_init.sql`), file upload/media serving, deployment configuration (`wrangler.jsonc`, `index.html`), and npm dependencies.  
**Standards Referenced:** OWASP ASVS 5.0, OWASP Top 10 (2021), OWASP API Security Top 10 (2023).  
**Status:** Phase 2 Remediation Complete (13/13 actionable vulnerabilities fixed & verified locally; **no production deployment executed**).

---

## Executive Summary

| Severity | Count | Status |
| :--- | :---: | :--- |
| **CRITICAL** | 3 | **3 Fixed & Verified** |
| **HIGH** | 4 | **4 Fixed & Verified** |
| **MEDIUM** | 4 | **4 Fixed & Verified** |
| **LOW** | 2 | **2 Fixed & Verified** |
| **INFORMATIONAL** | 1 | Noted (Non-destructive D1 migration verified) |
| **Total Findings** | **14** | **13 Fixed / 1 Informational** |

### Positive Controls Verified
- **Parameterized SQL Queries:** All D1 queries in `worker/index.ts` use `.prepare(...).bind(...)`; no string-concatenated SQL injection vectors were found.
- **Dependency Hygiene:** `npm audit` and `npm audit --omit=dev` both reported **0 known vulnerabilities** across 132 packages.
- **React Escaping:** Frontend components do not use `dangerouslySetInnerHTML`, `eval()`, or `innerHTML`.
- **Staging Indexing Protection:** `<meta name="robots" content="noindex, nofollow" />` and `robots.txt` `Disallow: /` are active for staging.

---

## Detailed Findings

### CRITICAL Vulnerabilities

#### [VULN-001] Hardcoded Default Admin Credentials & Fallback JWT Secret Exposed in Source and Public Frontend Bundle
- **Severity:** CRITICAL (OWASP ASVS V2 / V6, CWE-798)
- **Affected Files & Locations:**
  - `worker/index.ts` (lines 10–12, 291–292, 301)
  - `src/services/cmsApi.ts` (lines 152–165)
  - `src/components/admin/AdminPortal.tsx` (lines 359–362)
- **Description:** The backend defines hardcoded fallback values for `DEFAULT_ADMIN_EMAIL`, `DEFAULT_ADMIN_PASSWORD` (`AdeHeryana2026!`), and `DEFAULT_JWT_SECRET`. The same plaintext credential check is duplicated in the client-side bundle (`cmsApi.ts`) and displayed on the public `/admin` login page (`AdminPortal.tsx`).
- **Risk & Impact:** If environment secrets are unset or misconfigured, any external attacker can log directly into `/admin`, modify/delete all publications and activities, upload malicious files, or forge valid HS256 admin tokens offline using the known fallback secret.
- **Safe Verification:** Inspect `dist/assets/AdminPortal-*.js` or visit `/admin` in a local environment; the fallback credentials are visible in plaintext.
- **Recommended Remediation:**
  1. Remove all hardcoded credentials and fallback JWT secrets from `worker/index.ts`, `cmsApi.ts`, and `AdminPortal.tsx`.
  2. Fail closed (`HTTP 503`) if `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, or `ADMIN_JWT_SECRET` (≥32 bytes) are not configured via environment secrets.
  3. Remove the client-side `local-preview-token` bypass in production builds.
- **Remediation Status:** Fixed & Verified (`tests/security.test.ts`)

---

#### [VULN-002] Plaintext Password Storage & Non-Constant-Time Comparison
- **Severity:** CRITICAL (OWASP ASVS V2.4, CWE-256 / CWE-208)
- **Affected Files & Locations:**
  - `worker/index.ts` (lines 291–299)
- **Description:** Admin authentication compares `body.password !== expectedPass` directly against a plaintext environment variable using standard string inequality (`!==`).
- **Risk & Impact:** Plaintext secrets increase blast radius if environment variables are leaked or audited, and standard string comparison leaks timing information.
- **Safe Verification:** Review lines 294–297 of `worker/index.ts`.
- **Recommended Remediation:** Store a salted password hash (`PBKDF2-SHA256` with ≥310,000 iterations using Web Crypto API for Cloudflare Workers, or `Argon2id` if migrating to a Node.js/PostgreSQL backend) and verify hashes using constant-time byte comparison.
- **Remediation Status:** Fixed & Verified (`tests/security.test.ts`)

---

#### [VULN-003] Stored XSS via Unvalidated Image MIME Type (`image/svg+xml`) & Same-Origin `inline` File Serving
- **Severity:** CRITICAL (OWASP ASVS V12.3, CWE-434 / CWE-79)
- **Affected Files & Locations:**
  - `worker/index.ts` (lines 260–266, 280–284, 495–505)
- **Description:** Upload validation accepts any file where `file.type.startsWith('image/')` without restricting MIME types or validating file magic bytes. This permits `image/svg+xml` uploads (which can contain executable JavaScript) and serves them on the same origin (`/api/media/d1/:id` or `/api/media/:key`) with `Content-Disposition: inline` and without `X-Content-Type-Options: nosniff` or a sandboxed CSP header.
- **Risk & Impact:** A compromised admin session or malicious upload can host active JavaScript on the application's own origin, enabling full account takeover and session theft.
- **Safe Verification:** Review `worker/index.ts:495-505` (`isImage = file.type.startsWith('image/')`) and `worker/index.ts:260-265` (missing `nosniff` and `CSP: sandbox`).
- **Recommended Remediation:**
  1. Strictly allowlist MIME types: `application/pdf`, `image/jpeg`, `image/png`, `image/webp` (explicitly reject `image/svg+xml`).
  2. Inspect binary magic bytes (`%PDF-`, JPEG `FF D8 FF`, PNG `89 50 4E 47`, WebP `RIFF....WEBP`) server-side before saving.
  3. Serve `/api/media/*` with `X-Content-Type-Options: nosniff`, `Content-Security-Policy: default-src 'none'; sandbox`, and `Content-Disposition: attachment` for PDFs.
- **Remediation Status:** Fixed & Verified (`tests/security.test.ts`)

---

### HIGH Vulnerabilities

#### [VULN-004] No Brute-Force Protection, Account Lockout, or API Rate Limiting
- **Severity:** HIGH (OWASP ASVS V2.2 / V13, CWE-307 / CWE-770)
- **Affected Files & Locations:**
  - `worker/index.ts` (lines 288–314 `/api/auth/login`, lines 367–395 `/api/analytics/track`)
- **Description:** Neither `/api/auth/login` nor `/api/analytics/track` enforces rate limiting or lockout windows.
- **Risk & Impact:** Attackers can run automated credential-stuffing/brute-force attacks against `/api/auth/login` or flood `/api/analytics/track` to poison visitor metrics and exhaust D1 storage/write quotas (DoS).
- **Safe Verification:** Inspect `worker/index.ts` — no IP/account attempt counter or rate-limit check exists.
- **Recommended Remediation:** Add a D1-backed `rate_limits` / `login_attempts` guard (e.g., max 5 failed login attempts per IP/email in 15 minutes → 15-minute lockout + HTTP `429`), and throttle `/api/analytics/track` (e.g., max 60 events/minute per IP).
- **Remediation Status:** Fixed & Verified (`tests/security.test.ts`)

---

#### [VULN-005] Admin Session Token Stored in `localStorage` with 7-Day TTL & No Server-Side Logout Revocation
- **Severity:** HIGH (OWASP ASVS V3.2 / V3.3 / V3.4, CWE-613 / CWE-922)
- **Affected Files & Locations:**
  - `src/services/cmsApi.ts` (lines 8, 25–40)
  - `worker/index.ts` (lines 302–310)
  - `src/components/admin/AdminPortal.tsx` (lines 114–117)
- **Description:** Admin JWTs are stored in `localStorage` (accessible to any script in the origin), expire after 7 days, and logout only clears client-side storage without revoking the token server-side.
- **Risk & Impact:** A stolen token remains valid for up to 7 days even after the admin clicks "Keluar" (Logout).
- **Safe Verification:** Inspect `AdminPortal.tsx:114-117` (`handleLogout` never calls the server) and `cmsApi.ts:35` (`localStorage.setItem`).
- **Recommended Remediation:**
  1. Issue session tokens via `Set-Cookie` with `HttpOnly; Secure; SameSite=Strict; Path=/`.
  2. Reduce session lifetime to 8–12 hours and include a unique `jti` stored in a server-side `admin_sessions` D1 table.
  3. Implement `POST /api/auth/logout` to revoke the session row immediately and validate `Origin`/`Referer` headers on state-changing requests for CSRF protection.
- **Remediation Status:** Fixed & Verified (`tests/security.test.ts`)

---

#### [VULN-006] Missing Security HTTP Headers (CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy)
- **Severity:** HIGH (OWASP ASVS V14.4, CWE-693)
- **Affected Files & Locations:**
  - `worker/index.ts` (lines 35–43, 230–232)
- **Description:** Responses from both `/api/*` and `env.ASSETS.fetch(request)` omit standard browser security headers.
- **Risk & Impact:** Increases exposure to clickjacking, MIME-sniffing attacks, protocol downgrade, and injected script execution.
- **Safe Verification:** Inspect `worker/index.ts:35-43` and `230-232`.
- **Recommended Remediation:** Apply a centralized `withSecurityHeaders()` middleware in `worker/index.ts` setting `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and a strict `Content-Security-Policy` allowing only self, Google Fonts, Crossref API, and Web3Forms.
- **Remediation Status:** Fixed & Verified (`tests/security.test.ts`)

---

#### [VULN-007] Missing Server-Side Input Schema Validation, Payload Size Limits, and URL Protocol Validation
- **Severity:** HIGH (OWASP ASVS V5.1 / V13.2, CWE-20 / CWE-79)
- **Affected Files & Locations:**
  - `worker/index.ts` (lines 370–391, 562–711)
- **Description:** Admin CRUD endpoints cast `request.json()` directly without schema validation, field length limits, or URL protocol checks (`externalUrl`, `pdfPath`, `photoUrl` could store `javascript:` or `data:` URLs). `POST /api/analytics/track` does not enforce enum values for `eventType` or `deviceType`, and no request body size cap is enforced before parsing JSON.
- **Risk & Impact:** Potential stored `javascript:` URI execution when rendered in `<a href={pub.externalUrl}>`, database bloat, or malformed payload crashes.
- **Safe Verification:** Review `worker/index.ts:564-601` and `Publications.tsx:314` (`href={pub.externalUrl}`).
- **Recommended Remediation:** Validate all API inputs with strict server-side schema validators (enforcing max lengths, allowed enums, and `https://` or safe relative `/api/media/` & `/pdfs/` URL prefixes) and reject JSON bodies > 256 KB.
- **Remediation Status:** Fixed & Verified (`tests/security.test.ts`)

---

### MEDIUM Vulnerabilities

#### [VULN-008] Non-Constant-Time JWT Signature Verification & Unchecked JWT `alg` Header
- **Severity:** MEDIUM (OWASP ASVS V3.5, CWE-347)
- **Affected Files & Locations:** `worker/index.ts` (lines 80–105)
- **Description:** `verifyToken` checks `expectedSig !== sig` with standard string comparison and does not validate that the JWT header specifies `alg: "HS256"` and `typ: "JWT"`.
- **Recommended Remediation:** Parse and assert header `{ alg: 'HS256', typ: 'JWT' }` and use `crypto.subtle.verify('HMAC', key, sigBytes, dataBytes)`.
- **Remediation Status:** Fixed & Verified (`tests/security.test.ts`)

#### [VULN-009] Unhandled Exceptions on Malformed Admin JSON Payloads
- **Severity:** MEDIUM (OWASP ASVS V7.4, CWE-755)
- **Affected Files & Locations:** `worker/index.ts` (lines 562–711)
- **Description:** CRUD handlers lack `try/catch` around `request.json()` and property access (`title.id`), causing unhandled exceptions (HTTP 500) on malformed requests.
- **Recommended Remediation:** Wrap API router in a global error boundary returning clean JSON `400`/`500` responses without internal stack traces.
- **Remediation Status:** Fixed & Verified (`tests/security.test.ts`)

#### [VULN-010] Absence of Security Event Audit Logging
- **Severity:** MEDIUM (OWASP ASVS V7.1 / V7.2, CWE-778)
- **Affected Files & Locations:** `worker/index.ts` (all auth and `/api/admin/*` handlers)
- **Description:** Failed login attempts, lockouts, successful logins, unauthorized admin access attempts, file uploads, and deletions are not persisted to an audit trail.
- **Recommended Remediation:** Create a `security_audit_logs` table (logging `event_type`, `actor`, `ip_hash`, `path`, `status`, `created_at` — never passwords, tokens, or secrets) and emit structured logs.
- **Remediation Status:** Fixed & Verified (`tests/security.test.ts`)

#### [VULN-011] Unsanitized `filename` Interpolation in `Content-Disposition` Header
- **Severity:** MEDIUM (OWASP ASVS V12.5, CWE-113)
- **Affected Files & Locations:** `worker/index.ts` (line 263)
- **Description:** `Content-Disposition: inline; filename="${String(row.filename || 'file')}"` does not re-sanitize quotes or control characters when constructing the response header.
- **Recommended Remediation:** Sanitize `filename` with `.replace(/[^a-zA-Z0-9._-]/g, '_')` before inserting into headers.
- **Remediation Status:** Fixed & Verified (`tests/security.test.ts`)

---

### LOW & INFORMATIONAL Findings

#### [VULN-012] Public `/api/health` Discloses Internal Binding Topology
- **Severity:** LOW (`worker/index.ts:235-242`)
- **Description:** Unauthenticated `GET /api/health` exposes `d1Connected` and `r2Connected`.
- **Recommended Remediation:** Return only `{ ok: true }` publicly; expose binding status only on authenticated `/api/auth/me`.

#### [VULN-013] Runtime DDL Execution (`CREATE TABLE IF NOT EXISTS`) on Media Requests
- **Severity:** LOW (`worker/index.ts:148-162, 250, 539`)
- **Description:** Executing DDL inside hot request paths violates least-privilege schema management and adds per-request latency.
- **Recommended Remediation:** Manage all tables solely via versioned SQL migrations (`migrations/`).

#### [VULN-014] Database Engine Note (Cloudflare D1 SQLite vs. PostgreSQL)
- **Severity:** INFORMATIONAL (`migrations/0001_init.sql`, `wrangler.jsonc`)
- **Description:** The current application uses **Cloudflare D1 (SQLite)** in a single-tenant architecture (no PostgreSQL or Docker currently present). If migrating to **Vercel + Supabase (PostgreSQL)**, PostgreSQL-specific hardening (RLS, least-privilege roles, TLS, connection pooling) will be incorporated directly into the Supabase migration.
