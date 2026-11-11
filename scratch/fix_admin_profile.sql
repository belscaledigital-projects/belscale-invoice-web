-- This script fixes the missing administrator profile and settings in Supabase.
-- It inserts a profile and settings for the existing authenticated user.

DO $$
DECLARE
    admin_id uuid;
    admin_email text;
BEGIN
    -- Get the ID of the administrator user created earlier
    SELECT id, email INTO admin_id, admin_email FROM auth.users WHERE email = 'belscaledigital@gmail.com' LIMIT 1;
    
    IF admin_id IS NULL THEN
        RAISE NOTICE 'Administrator user not found in auth.users. Please sign up the admin user first.';
    ELSE
        -- Insert into public.profiles if it doesn't exist
        INSERT INTO public.profiles (id, email, full_name, created_at, updated_at)
        VALUES (admin_id, admin_email, 'Administrator', NOW(), NOW())
        ON CONFLICT (id) DO NOTHING;
        
        RAISE NOTICE 'Profile created/verified for administrator.';

        -- Insert into public.settings if it doesn't exist
        INSERT INTO public.settings (user_id, company_name, company_email, created_at, updated_at)
        VALUES (admin_id, 'Novarae Nexus', admin_email, NOW(), NOW())
        ON CONFLICT (user_id) DO NOTHING;

        RAISE NOTICE 'Settings created/verified for administrator.';
    END IF;
END
$$;
