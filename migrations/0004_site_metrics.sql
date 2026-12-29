-- Phase 6 Additive Migration: Site Settings table for Admin-editable Academic Metrics
-- Strictly Non-Destructive (CREATE TABLE IF NOT EXISTS + INSERT OR IGNORE)
-- Target: Cloudflare D1 (ade-heryana-db-staging / ade-heryana-db)

CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value_json TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO site_settings (key, value_json, updated_at)
VALUES (
  'academic_metrics',
  '{"scholar":{"citations":2416,"hIndex":19,"i10Index":45,"autoSync":true},"sinta":{"overall":"1.090","threeYear":"308","autoSync":true},"researchGate":{"score":"5.294","citations":794,"hIndex":13,"publicationsLabel":"230+"}}',
  datetime('now')
);
