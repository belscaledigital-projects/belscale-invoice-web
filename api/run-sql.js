const { Client } = require('pg');

module.exports = async (req, res) => {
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
    const profileRes = await client.query("SELECT id, email FROM public.profiles WHERE email = 'novaraenexus@gmail.com'");
    const adminProfiles = profileRes.rows;

    // 2. Allow anonymous inserts into website_enquiries
    await client.query(`
      DROP POLICY IF EXISTS "Allow anonymous inserts" ON public.website_enquiries;
      CREATE POLICY "Allow anonymous inserts" ON public.website_enquiries
      FOR INSERT TO anon
      WITH CHECK (true);
    `);

    // Notify pgrst
    await client.query(`NOTIFY pgrst, reload_schema;`);

    await client.end();
    return res.status(200).json({ success: true, adminProfiles });
  } catch (err) {
    console.error('Error:', err);
    return res.status(500).json({ error: err.message });
  }
};
