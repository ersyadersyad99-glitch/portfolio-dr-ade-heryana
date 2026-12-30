-- Phase 7 Additive Migration: Activity Progress / Last Status (ongoing | pending | finished)
-- Strictly Non-Destructive (ALTER TABLE ADD COLUMN with constant default)
-- Preserves existing visibility `status` (published | draft | archived) completely.

ALTER TABLE activities ADD COLUMN progress_status TEXT NOT NULL DEFAULT 'ongoing';

CREATE INDEX IF NOT EXISTS idx_activities_progress_status ON activities(progress_status);
