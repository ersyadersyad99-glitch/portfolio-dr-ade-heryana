# SECURITY DEPLOYMENT CHECKLIST — Cloudflare Workers + D1

Use this checklist **before** deploying the hardened build to staging or production.

---

## 1. Database Backup & Migration (Cloudflare D1)
- [ ] Verify **D1 Time Travel** is enabled on `ade-heryana-db` (Cloudflare Dashboard → D1 → `ade-heryana-db` → Time Travel) or export a SQL backup first.
- [ ] Run the non-destructive migration `migrations/0002_security_hardening.sql` on `ade-heryana-db` (creates `media_files`, `admin_sessions`, `rate_limits`, `security_audit_logs` + indexes without touching existing rows).
- [ ] Confirm all 8 tables exist in D1 **Explore Data** (`publications`, `opinions`, `activities`, `analytics_events`, `media_files`, `admin_sessions`, `rate_limits`, `security_audit_logs`).

## 2. Required Cloudflare Worker Secrets
In **Cloudflare Dashboard → Workers & Pages → `portfolio-dr-ade-heryana` → Settings → Variables and Secrets**, configure the following as **Secret** (encrypted):
- [ ] `ADMIN_EMAIL` — e.g. `heryana@esaunggul.ac.id`
- [ ] `ADMIN_PASSWORD_HASH` — generated locally via `npm run hash-password -- "<StrongPassword16+Chars>"`
- [ ] `ADMIN_JWT_SECRET` — cryptographically random string ≥ 32 characters (e.g. 48 random bytes base64)
- [ ] *(After verifying login with `ADMIN_PASSWORD_HASH`)* Delete any legacy plaintext `ADMIN_PASSWORD` secret.

## 3. Bindings & Transport Security
- [ ] Confirm D1 binding `DB` → `ade-heryana-db` is attached under **Settings → Bindings**.
- [ ] Confirm Cloudflare SSL/TLS encryption mode is **Full (strict)** with **Always Use HTTPS** enabled.
- [ ] Verify security headers on the live domain (`Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Content-Security-Policy`).

## 4. Post-Deploy Smoke Verification
- [ ] `GET /api/health` returns strictly `{"ok":true}`.
- [ ] `GET /api/admin/analytics` without cookie returns `401 Unauthorized`.
- [ ] `/admin` login succeeds with new `ADMIN_PASSWORD_HASH`, sets `HttpOnly; Secure; SameSite=Strict` cookie, and logout revokes the session immediately.
- [ ] Uploading a `.jpg`/`.png`/`.pdf` works and serves with `X-Content-Type-Options: nosniff` + sandboxed CSP.

## 5. Final Production Domain Launch (When Ready)
- [ ] Remove `<meta name="robots" content="noindex, nofollow" />` from `index.html`.
- [ ] Change `Disallow: /` to `Allow: /` in `public/robots.txt`.
- [ ] Update canonical URL, JSON-LD, and `public/sitemap.xml` to the final production domain.
