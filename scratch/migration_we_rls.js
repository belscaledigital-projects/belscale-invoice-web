const { Client } = require('pg');
const dotenv = require('dotenv');
dotenv.config({ path: '.env.production' });

async function run() {
  const client = new Client({
    host: process.env.SUPABASE_DB_HOST,
    database: process.env.SUPABASE_DB_NAME,
    password: process.env.SUPABASE_DB_PASSWORD,
    port: process.env.SUPABASE_DB_PORT,
    user: process.env.SUPABASE_DB_USER,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('Connected to Supabase DB.');

    // 1. Drop existing insecure policies
    console.log('Dropping insecure policies...');
    await client.query(`
      DROP POLICY IF EXISTS "Allow all to select" ON public.website_enquiries;
      DROP POLICY IF EXISTS "Allow admin to update" ON public.website_enquiries;
      DROP POLICY IF EXISTS "Allow individual read/write website_enquiries" ON public.website_enquiries;
    `);

    // 2. Create the strict tenant policy
    console.log('Applying strict tenant RLS policy...');
    await client.query(`
      CREATE POLICY "Allow individual read/write website_enquiries" ON public.website_enquiries 
      FOR ALL TO authenticated 
      USING (auth.uid() = user_id) 
      WITH CHECK (auth.uid() = user_id);
    `);

    // 3. Ensure RLS is enabled
    await client.query(`ALTER TABLE public.website_enquiries ENABLE ROW LEVEL SECURITY;`);
    
    // 4. Force schema reload for PostgREST
    await client.query(`NOTIFY pgrst, reload_schema;`);

    console.log('Successfully secured website_enquiries RLS policies!');
    await client.end();
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
}

run();
