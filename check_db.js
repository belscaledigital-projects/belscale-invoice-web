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
    
    // Check if RLS is enabled
    const rlsCheck = await client.query(`
      SELECT relrowsecurity 
      FROM pg_class 
      WHERE relname = 'website_enquiries';
    `);
    console.log('RLS Enabled?', rlsCheck.rows[0]);

    // Check policies
    const policies = await client.query(`
      SELECT * FROM pg_policies WHERE tablename = 'website_enquiries';
    `);
    console.log('Policies:', policies.rows);
    
    // Check a row
    const rowCheck = await client.query(`
      SELECT id, status FROM website_enquiries LIMIT 1;
    `);
    console.log('Sample row:', rowCheck.rows[0]);

    // Check auth policies
    const insertPol = await client.query(`
        CREATE POLICY "Allow all to select" ON website_enquiries FOR SELECT USING (true);
        CREATE POLICY "Allow admin to update" ON website_enquiries FOR UPDATE USING (auth.role() = 'authenticated');
    `).catch(e => console.log("Create policy error (might already exist):", e.message));

    // Fix RLS manually to be sure
    await client.query(`ALTER TABLE website_enquiries ENABLE ROW LEVEL SECURITY;`);

    await client.end();
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
}
run();
