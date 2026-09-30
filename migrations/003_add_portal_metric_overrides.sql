-- ========================================================
-- MIGRATION 003: Add Client Portal Metric Overrides
-- ========================================================

ALTER TABLE public.client_portals 
ADD COLUMN IF NOT EXISTS completed_deliv_override INTEGER DEFAULT NULL,
ADD COLUMN IF NOT EXISTS total_deliv_override INTEGER DEFAULT NULL,
ADD COLUMN IF NOT EXISTS completion_pct_override INTEGER DEFAULT NULL;

-- Reload PostgREST schema cache to ensure columns are recognized immediately
NOTIFY pgrst, 'reload schema';
