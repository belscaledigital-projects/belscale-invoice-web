-- Migration: Create CRM Leads Table and Refresh Schema Cache

-- 1. Create the leads table
CREATE TABLE IF NOT EXISTS public.leads (
    id TEXT PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    client_id TEXT REFERENCES public.clients(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    company TEXT DEFAULT '',
    email TEXT DEFAULT '',
    phone TEXT DEFAULT '',
    whatsapp TEXT DEFAULT '',
    business_type TEXT DEFAULT '',
    service_interested TEXT DEFAULT '',
    budget TEXT DEFAULT '',
    preferred_contact TEXT DEFAULT '',
    message TEXT DEFAULT '',
    source TEXT DEFAULT 'Official Website',
    status TEXT DEFAULT 'New Website Lead',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Enable Row Level Security
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- 3. Create RLS Policy for authenticated users (or service role)
DROP POLICY IF EXISTS "Allow individual read/write leads" ON public.leads;
CREATE POLICY "Allow individual read/write leads" ON public.leads 
FOR ALL TO authenticated 
USING (auth.uid() = user_id) 
WITH CHECK (auth.uid() = user_id);

-- 4. Create Indexes for performance
CREATE INDEX IF NOT EXISTS idx_leads_user_id ON public.leads(user_id);
CREATE INDEX IF NOT EXISTS idx_leads_client_id ON public.leads(client_id);
CREATE INDEX IF NOT EXISTS idx_leads_status ON public.leads(status);

-- 5. Force Supabase PostgREST to refresh its schema cache
NOTIFY pgrst, reload_schema;
