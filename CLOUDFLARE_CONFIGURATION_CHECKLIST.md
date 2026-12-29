# CLOUDFLARE CONFIGURATION CHECKLIST — Dr. Ade Heryana Website

**Date:** 2026-12-29  
**Architecture:** Cloudflare Workers + Cloudflare D1 (`ade-heryana-db`) ONLY  
**Strict Exclusions:** No Cloudflare R2, No PostgreSQL, No Supabase.

---

## 1. Worker & Static Assets Configuration (`wrangler.jsonc`)

| Setting | Current Value | Verification Status |
| :--- | :--- | :---: |
| `name` | `portfolio-dr-ade-heryana` | **VERIFIED** (matches Cloudflare Workers project name) |
| `main` | `worker/index.ts` | **VERIFIED** |
| `compatibility_date` | `2026-12-17` | **VERIFIED** |
| `assets.directory` | `./dist` | **VERIFIED** (matches Vite build output) |
| `assets.binding` | `ASSETS` | **VERIFIED** (matches `Env.ASSETS` in `worker/index.ts`) |
| `assets.not_found_handling` | `single-page-application` | **VERIFIED** (prevents `404` on `/profil`, `/karya`, `/kontak`, `/admin`) |
| `assets.run_worker_first` | `["/api/*"]` | **VERIFIED** (routes all API traffic to Worker before static assets) |
| `r2_buckets` | Removed | **VERIFIED** (zero R2 dependencies) |

---

## 2. Cloudflare D1 Binding Checklist

| Item | Requirement | Current State | Owner Action Required |
| :--- | :--- | :---: | :--- |
| Binding Name | `DB` (matches `Env.DB` in `worker/index.ts`) | Documented in `wrangler.jsonc` | Confirm `DB` → `ade-heryana-db` is bound in Cloudflare Dashboard **Workers & Pages → portfolio-dr-ade-heryana → Settings → Bindings** OR uncomment `d1_databases` in `wrangler.jsonc` with the real `database_id`. |
| Database Name | `ade-heryana-db` | Verified | Do **not** create a second database. |
| `database_id` | Existing Cloudflare D1 UUID | Intentionally omitted from git (`<INSERT_EXISTING_ADE_HERYANA_DB_ID>`) | Retrieve exact UUID via `npx wrangler d1 list` or Cloudflare Dashboard if deploying via CLI. |

---

## 3. Required Cloudflare Workers Secrets (Fail-Closed Authentication)

Because Phase 2 removed all hardcoded credentials, the Worker **fails closed (`HTTP 503`)** on `/api/auth/login` if any of these secrets are missing:

| Secret Name | Format / Requirement | How to Generate / Set |
| :--- | :--- | :--- |
| `ADMIN_EMAIL` | Exact lowercase admin email (e.g., `heryana@esaunggul.ac.id`) | `npx wrangler secret put ADMIN_EMAIL` |
| `ADMIN_PASSWORD_HASH` | `pbkdf2_sha256$100000$<salt>$<hash>` | Generate locally with `npm run hash-password`, then `npx wrangler secret put ADMIN_PASSWORD_HASH` |
| `ADMIN_JWT_SECRET` | Random high-entropy string (**≥ 32 characters**) | Generate 48+ random bytes (`openssl rand -base64 48`), then `npx wrangler secret put ADMIN_JWT_SECRET` |

> **Note:** Remove any legacy plaintext `ADMIN_PASSWORD` secret once `ADMIN_PASSWORD_HASH` is verified working on staging.

---

## 4. Staging vs. Production Environment Separation

| Aspect | Staging (`adeheryana.vardh.web.id`) | Final Production (Custom Domain) |
| :--- | :--- | :--- |
| Search Engine Indexing | `<meta name="robots" content="noindex, nofollow" />` in `index.html` | **Remove** `noindex, nofollow` before final production launch |
| Canonical & JSON-LD URLs | `https://adeheryana.vardh.web.id` | Update `index.html` canonical & JSON-LD `url`/`image` to final domain |
| Contact Form (`VITE_WEB3FORMS_KEY`) | Optional (graceful demo toast if unset) | Set real Web3Forms key in Cloudflare build environment variables |
| D1 Database | `ade-heryana-db` (backup before any migration) | Same `ade-heryana-db` (or separate staging D1 if desired before prod) |
