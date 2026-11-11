-- ========================================================
-- MIGRATION 002: Client Portals, Web Proposals & Clients Sync
-- ========================================================

-- 1. Ensure extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Update clients table
ALTER TABLE public.clients ADD COLUMN IF NOT EXISTS client_name TEXT;
ALTER TABLE public.clients ADD COLUMN IF NOT EXISTS service_type TEXT DEFAULT 'Website Development';

-- Populate client_name from name if client_name is null
UPDATE public.clients SET client_name = name WHERE client_name IS NULL OR client_name = '';

-- 3. Update proposals table to support rich Web Proposals
ALTER TABLE public.proposals ADD COLUMN IF NOT EXISTS slug TEXT;
ALTER TABLE public.proposals ADD COLUMN IF NOT EXISTS hero_headline TEXT DEFAULT 'Turn browsers into enquiries.';
ALTER TABLE public.proposals ADD COLUMN IF NOT EXISTS hero_subheading TEXT DEFAULT '';
ALTER TABLE public.proposals ADD COLUMN IF NOT EXISTS project_objective TEXT DEFAULT '';
ALTER TABLE public.proposals ADD COLUMN IF NOT EXISTS scope_of_work JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.proposals ADD COLUMN IF NOT EXISTS why_work_with_us JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.proposals ADD COLUMN IF NOT EXISTS timeline_phases JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.proposals ADD COLUMN IF NOT EXISTS investment_breakdown JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.proposals ADD COLUMN IF NOT EXISTS total_fee NUMERIC DEFAULT 0;
ALTER TABLE public.proposals ADD COLUMN IF NOT EXISTS payment_terms JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.proposals ADD COLUMN IF NOT EXISTS deliverables JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.proposals ADD COLUMN IF NOT EXISTS next_steps JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.proposals ADD COLUMN IF NOT EXISTS contact_email TEXT DEFAULT 'belscaledigital@gmail.com';
ALTER TABLE public.proposals ADD COLUMN IF NOT EXISTS contact_phone TEXT DEFAULT '+971 54 271 3775';

-- Create unique index on slug for fast public lookup
CREATE UNIQUE INDEX IF NOT EXISTS idx_proposals_slug ON public.proposals(slug) WHERE slug IS NOT NULL;

-- 4. Create client_portals table
CREATE TABLE IF NOT EXISTS public.client_portals (
    id TEXT PRIMARY KEY,
    client_id TEXT REFERENCES public.clients(id) ON DELETE SET NULL,
    slug TEXT UNIQUE NOT NULL,
    project_title TEXT NOT NULL,
    subtitle TEXT DEFAULT '',
    admin_password_hash TEXT DEFAULT 'nexus2026',
    overall_status TEXT DEFAULT 'Not Started',
    current_stage TEXT DEFAULT 'Onboarding & Discovery',
    day_progress TEXT DEFAULT 'Day 0 of 21 Business Days',
    kickoff_date TIMESTAMP WITH TIME ZONE,
    deliverables_list JSONB DEFAULT '[]'::jsonb NOT NULL,
    timeline_steps JSONB DEFAULT '[]'::jsonb NOT NULL,
    payments JSONB DEFAULT '[]'::jsonb NOT NULL,
    files_and_links JSONB DEFAULT '[]'::jsonb NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.client_portals ADD COLUMN IF NOT EXISTS kickoff_date TIMESTAMP WITH TIME ZONE;
ALTER TABLE public.client_portals 
ADD COLUMN IF NOT EXISTS completed_deliv_override INTEGER DEFAULT NULL,
ADD COLUMN IF NOT EXISTS total_deliv_override INTEGER DEFAULT NULL,
ADD COLUMN IF NOT EXISTS completion_pct_override INTEGER DEFAULT NULL;
ALTER TABLE public.client_portals 
ADD COLUMN IF NOT EXISTS contact_phone TEXT DEFAULT '+971 54 271 3775',
ADD COLUMN IF NOT EXISTS contact_email TEXT DEFAULT 'belscaledigital@gmail.com';

CREATE INDEX IF NOT EXISTS idx_client_portals_client_id ON public.client_portals(client_id);
CREATE INDEX IF NOT EXISTS idx_client_portals_slug ON public.client_portals(slug);

-- Enable RLS
ALTER TABLE public.client_portals ENABLE ROW LEVEL SECURITY;

-- Allow public read access to client_portals (for client dashboard)
DROP POLICY IF EXISTS "Allow public read access to client_portals" ON public.client_portals;
CREATE POLICY "Allow public read access to client_portals"
ON public.client_portals FOR SELECT
USING (true);

-- Allow authenticated users / admins full access
DROP POLICY IF EXISTS "Allow full access for authenticated users on client_portals" ON public.client_portals;
CREATE POLICY "Allow full access for authenticated users on client_portals"
ON public.client_portals FOR ALL
USING (true)
WITH CHECK (true);

-- Ensure public read on proposals for web proposals
DROP POLICY IF EXISTS "Allow public read access to proposals" ON public.proposals;
CREATE POLICY "Allow public read access to proposals"
ON public.proposals FOR SELECT
USING (true);

-- Reload PostgREST schema cache
NOTIFY pgrst, 'reload schema';
