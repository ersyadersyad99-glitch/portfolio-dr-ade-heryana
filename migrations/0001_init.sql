-- Cloudflare D1 Schema for Dr. Ade Heryana Portfolio CMS & Analytics
-- Run locally: npx wrangler d1 execute ade-heryana-db --local --file=./migrations/0001_init.sql
-- Run remote:  npx wrangler d1 execute ade-heryana-db --remote --file=./migrations/0001_init.sql

CREATE TABLE IF NOT EXISTS publications (
  id TEXT PRIMARY KEY,
  title_id TEXT NOT NULL,
  title_en TEXT NOT NULL,
  category_key TEXT NOT NULL DEFAULT 'journal',
  year INTEGER NOT NULL,
  publisher_id TEXT NOT NULL,
  publisher_en TEXT NOT NULL,
  authors TEXT NOT NULL,
  doi_or_isbn TEXT NOT NULL DEFAULT '',
  abstract_id TEXT NOT NULL DEFAULT '',
  abstract_en TEXT NOT NULL DEFAULT '',
  keywords_id_json TEXT NOT NULL DEFAULT '[]',
  keywords_en_json TEXT NOT NULL DEFAULT '[]',
  pages_id TEXT NOT NULL DEFAULT '',
  pages_en TEXT NOT NULL DEFAULT '',
  file_size TEXT NOT NULL DEFAULT 'PDF',
  pdf_path TEXT NOT NULL DEFAULT '',
  pdf_filename TEXT NOT NULL DEFAULT '',
  external_url TEXT DEFAULT '',
  featured INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS opinions (
  id TEXT PRIMARY KEY,
  title_id TEXT NOT NULL,
  title_en TEXT NOT NULL,
  subtitle_id TEXT NOT NULL DEFAULT '',
  subtitle_en TEXT NOT NULL DEFAULT '',
  category_id TEXT NOT NULL DEFAULT 'Kebijakan Kesehatan',
  category_en TEXT NOT NULL DEFAULT 'Health Policy',
  date_id TEXT NOT NULL,
  date_en TEXT NOT NULL,
  reading_time_id TEXT NOT NULL DEFAULT '5 menit baca',
  reading_time_en TEXT NOT NULL DEFAULT '5 min read',
  excerpt_id TEXT NOT NULL DEFAULT '',
  excerpt_en TEXT NOT NULL DEFAULT '',
  paragraphs_id_json TEXT NOT NULL DEFAULT '[]',
  paragraphs_en_json TEXT NOT NULL DEFAULT '[]',
  takeaways_id_json TEXT NOT NULL DEFAULT '[]',
  takeaways_en_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS activities (
  id TEXT PRIMARY KEY,
  title_id TEXT NOT NULL,
  title_en TEXT NOT NULL,
  category_id TEXT NOT NULL DEFAULT 'Penelitian',
  category_en TEXT NOT NULL DEFAULT 'Research',
  period_id TEXT NOT NULL DEFAULT '2026',
  period_en TEXT NOT NULL DEFAULT '2026',
  partner_id TEXT NOT NULL DEFAULT '',
  partner_en TEXT NOT NULL DEFAULT '',
  description_id TEXT NOT NULL DEFAULT '',
  description_en TEXT NOT NULL DEFAULT '',
  status_note_id TEXT NOT NULL DEFAULT 'Aktif',
  status_note_en TEXT NOT NULL DEFAULT 'Active',
  photo_url TEXT DEFAULT '',
  featured INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS analytics_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_type TEXT NOT NULL DEFAULT 'page_view',
  path TEXT NOT NULL DEFAULT '/',
  target_label TEXT DEFAULT '',
  device_type TEXT NOT NULL DEFAULT 'desktop',
  referrer TEXT DEFAULT '',
  country TEXT DEFAULT 'ID',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS media_files (
  id TEXT PRIMARY KEY,
  folder TEXT NOT NULL DEFAULT 'uploads',
  filename TEXT NOT NULL,
  content_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL DEFAULT 0,
  data_base64 TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_analytics_created_at ON analytics_events(created_at);
CREATE INDEX IF NOT EXISTS idx_analytics_event_type ON analytics_events(event_type);
CREATE INDEX IF NOT EXISTS idx_analytics_path ON analytics_events(path);
