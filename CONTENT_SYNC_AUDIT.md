# CONTENT SYNCHRONIZATION AUDIT — Dr. Ade Heryana Portfolio & Admin Portal

**Audit Date:** 2026-12-29  
**Architecture Scope:** Cloudflare Workers + Cloudflare D1 (`ade-heryana-db`) ONLY (No R2, No PostgreSQL, No Supabase)  
**Audit Type:** Read-Only Forensic Synchronization Audit — **Zero existing source files or database records modified.**

---

## Executive Diagnosis: Why Admin Portal and Public Website Are Out of Sync

The public website (`https://adeheryana.vardh.web.id/`) and the Admin Portal (`https://adeheryana.vardh.web.id/admin`) currently operate on a **split-brain state model** rather than using Cloudflare D1 (`ade-heryana-db`) as the single source of truth:

1. **Silent `localStorage` Masking:** When `/admin` fails to save to D1 (e.g., missing binding, unapplied migration, or HTTP error), `ContentContext` silently saves the change into the admin's browser `localStorage` (`ade-heryana-local-cms-v1`). The admin sees the new item locally, while **all other public visitors never see it**.
2. **Hardcoded Static Resurrection (`mergeById`):** `ContentContext` merges D1 rows with hardcoded TypeScript arrays (`src/data/publications.ts`, `src/data/opinions.ts`, `src/data/activities.ts`). Deleting any static item in `/admin` fails to remove it from the public site because `mergeById` re-injects it on every reload.
3. **Commented-Out D1 Binding & Residual R2 Branches:** `wrangler.jsonc` has `d1_databases` commented out (risking binding drift on deploy), while `worker/index.ts` still contains `MEDIA_BUCKET` (R2) references.
4. **No Publication Status (`draft` / `published`) or Edit Flow:** Neither D1 tables nor `/admin` support draft/published status toggling or editing existing items.
5. **Disconnected Profile & Stats Pages:** `/profil` (`Profile.tsx`) and homepage stats (`Home.tsx`) read 100% from hardcoded `src/data/profile.ts` and cannot be synchronized from D1.

---

## Complete Audit Findings (10 Synchronization Issues)

| ID | Severity | Area | Affected Files & Locations | Exact Root Cause |
| :--- | :---: | :--- | :--- | :--- |
| **SYNC-001** | **CRITICAL** | Split-Brain State & `localStorage` Masking | `src/context/ContentContext.tsx:31-49, 83-156`; `src/services/cmsApi.ts:22-56` | `upsert*` and `remove*` mutate React state + `localStorage` even when `apiSaveItem` / `apiDeleteItem` returns `false`. Changes appear only in the admin's browser, never in D1 or for public visitors. |
| **SYNC-002** | **CRITICAL** | Hardcoded Static Data Resurrection | `src/context/ContentContext.tsx:31-35, 59-61`; `src/data/publications.ts`; `src/data/opinions.ts`; `src/data/activities.ts` | `mergeById(live, STATIC_LIST)` unconditionally re-adds all static items whose IDs are not in D1. Deleting a seeded/static item in `/admin` cannot remove it from the public website. |
| **SYNC-003** | **CRITICAL** | D1 Binding Drift & Residual R2 Code | `wrangler.jsonc:11-26`; `worker/index.ts:4, 487-505, 650-678` | `d1_databases` is commented out in `wrangler.jsonc`, so `wrangler deploy` does not declaratively guarantee `DB -> ade-heryana-db`. Residual `MEDIA_BUCKET` (R2) code violates the strict D1-only architecture. |
| **SYNC-004** | **HIGH** | Missing Publication Status (`draft` / `published`) | `migrations/0001_init.sql`; `worker/index.ts:588-615`; `src/components/admin/AdminPortal.tsx` | Tables lack `status` (`draft`, `published`, `archived`) and `updated_at`. Public `GET /api/content` cannot filter `WHERE status = 'published'`, and admin cannot stage drafts before publishing. |
| **SYNC-005** | **HIGH** | Missing Update/Edit Functionality (`PUT`) | `worker/index.ts:696-875`; `src/components/admin/AdminPortal.tsx`; `src/services/cmsApi.ts` | Only `POST` (create/replace) and `DELETE` exist. Admin UI has no "Edit" button or edit form to modify existing publications, opinions, or activities, and no `GET /api/admin/content` endpoint to view drafts + published items together. |
| **SYNC-006** | **HIGH** | Stale Client State & Missing Re-Sync | `src/context/ContentContext.tsx:68-70, 83-156` | `refreshContent()` runs only once on initial mount. Mutations rely on stale React closures instead of re-fetching canonical D1 state after `POST`/`PUT`/`DELETE` or when navigating from `/admin` to public pages. |
| **SYNC-007** | **HIGH** | Hardcoded Profile, CV & Stats | `src/data/profile.ts`; `src/components/Profile.tsx:5-11`; `src/components/Home.tsx:13` | `PROFILE_META`, `QUICK_STATS`, `EDUCATION_LIST`, `EXPERIENCE_LIST`, `CERTIFICATION_LIST`, and `AWARD_LIST` are 100% hardcoded and never read from D1. |
| **SYNC-008** | **MEDIUM** | D1 Tables Start Empty (No Baseline Seed) | `migrations/0001_init.sql`; `migrations/0002_security_hardening.sql` | No non-destructive `INSERT OR IGNORE` baseline seed exists for D1, forcing the public website to stay coupled to static TypeScript arrays. |
| **SYNC-009** | **MEDIUM** | Bilingual (`ID \| EN`) Desync in Admin Forms | `src/components/admin/AdminPortal.tsx:167-265` | Admin forms only accept Indonesian text and duplicate it identically into `*_en` columns, causing Indonesian text to appear on the English (`EN`) public view. |
| **SYNC-010** | **MEDIUM** | Orphaned D1 Media & Silent Demo Analytics | `worker/index.ts:747-755, 868-875`; `src/services/cmsApi.ts:207-269` | Deleting a publication/activity does not delete its unreferenced `media_files` row in D1. Additionally, `fetchAdminAnalytics()` silently renders fabricated demo numbers on API error instead of clearly distinguishing live empty D1 state from demo mode. |

---

## Verification of Shared Database Architecture
- **Same D1 Database?** Yes — both public `GET /api/content` and protected `/api/admin/*` in `worker/index.ts` read and write the same `env.DB` binding (`ade-heryana-db`).
- **Why Sync Still Fails:** Because `ContentContext` masks API failures with `localStorage`, merges static hardcoded arrays on top of D1, does not re-fetch after mutations, and lacks `status` filtering + baseline seeding in D1.

---

## Inventory of Hardcoded / Mock Content Remaining
1. `src/data/publications.ts` (6 curated publications — should be seeded into D1 `publications` via `INSERT OR IGNORE`, then D1 becomes sole source of truth).
2. `src/data/opinions.ts` (3 opinions — should be seeded into D1 `opinions`).
3. `src/data/activities.ts` (6 activities — should be seeded into D1 `activities`).
4. `src/data/profile.ts` (Bio, stats, education, career, certifications, awards — currently static; can remain static fallback or be migrated to `site_settings` / `profile_items` in D1).
5. `src/services/cmsApi.ts:buildDemoAnalytics()` (fabricated demo chart numbers — should be disabled when D1 is connected so real `0` counts are shown accurately).
