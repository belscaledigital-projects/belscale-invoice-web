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
    
    // 1. Get the admin profile
    const res = await client.query("SELECT id, email FROM public.profiles WHERE email = 'belscaledigital@gmail.com'");
    console.log("Admin Profiles:", res.rows);
    
    // 2. Allow anonymous inserts into website_enquiries
    console.log("Adding RLS policy for anonymous inserts...");
    await client.query(`
      DROP POLICY IF EXISTS "Allow anonymous inserts" ON public.website_enquiries;
      CREATE POLICY "Allow anonymous inserts" ON public.website_enquiries
      FOR INSERT TO anon
      WITH CHECK (true);
    `);
    
    // Notify pgrst
    await client.query(`NOTIFY pgrst, reload_schema;`);
    console.log("Success! Anonymous inserts are now allowed.");

    await client.end();
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
}
run();
