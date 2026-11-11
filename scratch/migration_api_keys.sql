-- Migration: Create api_keys Table and reload schema
CREATE TABLE IF NOT EXISTS public.api_keys (
    id TEXT PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    name TEXT DEFAULT 'Novarae Nexus Official Website',
    api_key TEXT UNIQUE NOT NULL,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'disabled')) NOT NULL,
    last_used_at TIMESTAMP WITH TIME ZONE DEFAULT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.api_keys ENABLE ROW LEVEL SECURITY;

-- Create policy allowing users to manage their own keys
DROP POLICY IF EXISTS "Allow individual read/write api_keys" ON public.api_keys;
CREATE POLICY "Allow individual read/write api_keys" ON public.api_keys 
FOR ALL TO authenticated 
USING (auth.uid() = user_id) 
WITH CHECK (auth.uid() = user_id);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_api_keys_user_id ON public.api_keys(user_id);
CREATE INDEX IF NOT EXISTS idx_api_keys_key ON public.api_keys(api_key);

-- Insert the default API key for the admin user belscaledigital@gmail.com if they exist
DO $$
DECLARE
    admin_id uuid;
BEGIN
    SELECT id INTO admin_id FROM auth.users WHERE email = 'belscaledigital@gmail.com' LIMIT 1;
    
    IF admin_id IS NOT NULL THEN
        INSERT INTO public.api_keys (id, user_id, name, api_key, status, created_at)
        VALUES ('apk-default', admin_id, 'Novarae Nexus Official Website', 'nexus_enquiry_sec_key_2026_xyz', 'active', NOW())
        ON CONFLICT (api_key) DO NOTHING;
    END IF;
END
$$;

-- Force reload schema cache
NOTIFY pgrst, reload_schema;
