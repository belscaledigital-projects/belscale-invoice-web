const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
dotenv.config({ path: '.env.production' });

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY || 'dummy'); // Wait, we only have anon key in frontend? No, we don't have anon key in .env.production! Let's check where it is.
