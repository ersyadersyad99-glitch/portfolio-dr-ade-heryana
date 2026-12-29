# CONTENT SYNCHRONIZATION IMPLEMENTATION PLAN

**Date:** 2026-12-29  
**Architecture:** Cloudflare Workers + Cloudflare D1 (`ade-heryana-db`) ONLY  
**Constraint:** Preserve 100% of Phase 2 Security Hardening (`worker/index.ts`, `tests/security.test.ts`). No R2, no PostgreSQL, no Supabase, no production deployment without approval.

---

## Prioritized Repair Plan

### Priority 1 — Establish D1 as the True Single Source of Truth (Fixes SYNC-001, SYNC-002, SYNC-003, SYNC-008)
1. **Remove `localStorage` CMS Masking (`src/services/cmsApi.ts`, `src/context/ContentContext.tsx`):**
   - Stop silently writing admin CRUD changes to `localStorage`.
   - Surface real server error messages in `/admin` if D1 write/delete fails, instead of pretending the save succeeded locally.
   - When `GET /api/content` returns `source === 'd1'`, render **strictly D1 records** (no `mergeById` resurrection of deleted hardcoded items). Keep static `src/data/*.ts` ONLY as a read-only fallback when running `vite dev` without a Worker backend.
2. **Enforce Strict D1-Only Architecture (`worker/index.ts`, `wrangler.jsonc`):**
   - Remove residual `MEDIA_BUCKET` (R2) code paths and `r2Connected` flags from `worker/index.ts`, `cmsApi.ts`, and `AdminPortal.tsx` while keeping all Phase 2 magic-byte, CSP sandbox, and filename sanitization controls intact.
   - Document exact `d1_databases` binding block in `wrangler.jsonc` (ready for owner's `database_id` when approved).
3. **Create Non-Destructive Baseline Seed (`migrations/0003_cms_sync.sql` + `migrations/0004_seed_initial_content.sql`):**
   - Add `status`, `media_id`, and `updated_at` columns safely.
   - Seed the existing curated CV publications (6), opinions (3), and activities (6) into D1 using `INSERT OR IGNORE` so existing D1 rows are never overwritten and all items become fully editable/deletable in `/admin`.

### Priority 2 — Full Admin CRUD + Publish Lifecycle + Instant Cache/State Sync (Fixes SYNC-004, SYNC-005, SYNC-006)
1. **Add Missing Admin API Endpoints (`worker/index.ts`):**
   - `GET /api/admin/content` — returns all `publications`, `opinions`, and `activities` (including `draft` and `archived`) for the Admin Portal.
   - `PUT /api/admin/publications/:id`, `PUT /api/admin/opinions/:id`, `PUT /api/admin/activities/:id` — full server-validated edit endpoints (including `status` toggle: `draft` ↔ `published`).
   - Update `GET /api/content` to filter strictly `WHERE status = 'published'`.
2. **Upgrade Admin Portal UI (`src/components/admin/AdminPortal.tsx`):**
   - Add **Edit** button on every publication, opinion, and activity card to populate the form and save via `PUT`.
   - Add **Draft / Published** status selector and quick Publish/Unpublish toggle badge.
   - Add optional **English (`EN`) fields** (collapsible bilingual section) so admin can edit both Indonesian and English versions cleanly (Fixes SYNC-009).
3. **Guaranteed Post-Mutation Re-Sync (`src/context/ContentContext.tsx`):**
   - After every successful `POST`, `PUT`, or `DELETE`, call `await refreshContent()` to reload canonical D1 state (eliminating stale closures).
   - Re-sync automatically on window focus (`visibilitychange`) and when navigating from `/admin` back to public routes.

### Priority 3 — Media Cleanup & Honest Analytics Display (Fixes SYNC-009, SYNC-010)
1. **Orphaned D1 Media Cleanup (`worker/index.ts`):**
   - Track `media_id` on `publications` and `activities`; when an item is deleted, remove its unreferenced `media_files` row from D1 to preserve free-tier 5 GB quota.
2. **Accurate Live Analytics State (`src/services/cmsApi.ts`, `src/components/admin/AdminAnalyticsPanel.tsx`):**
   - When D1 is connected (`source === 'd1'`), always display true live D1 metrics (even if `0` on day 1) rather than silently substituting fabricated demo numbers.
3. **Automated Sync + Security Regression Suite (`tests/cms-sync.test.ts` + `tests/security.test.ts`):**
   - Add automated tests verifying: Create → Public visible (`published`), Draft → Hidden from public, Edit (`PUT`) → Public reflects updated fields, Delete → Permanently removed from public (no resurrection) + `media_files` cleanup, and all 9 existing Phase 2 security tests continue passing.

---

## Waiting for Owner Approval

No code or database changes have been executed in Phase 3. Please reply with your approval (e.g., **"Approve Phase 3 implementation"**) to proceed with implementing Priorities 1–3 locally and running the full test + build verification.
