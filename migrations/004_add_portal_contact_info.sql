-- ========================================================
-- MIGRATION 004: Add Client Portal Contact Info
-- ========================================================

ALTER TABLE public.client_portals 
ADD COLUMN IF NOT EXISTS contact_phone TEXT DEFAULT '+971 54 271 3775',
ADD COLUMN IF NOT EXISTS contact_email TEXT DEFAULT 'belscaledigital@gmail.com';

-- Reload PostgREST schema cache to ensure columns are recognized immediately
NOTIFY pgrst, 'reload schema';
