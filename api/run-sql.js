const { Client } = require('pg');
const { isAuthorizedAdmin } = require('./_portal-auth.js');

module.exports = async (req, res) => {
  // Prevent all caching across Vercel serverless / edge / browser
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.setHeader('Surrogate-Control', 'no-store');
  res.setHeader('CDN-Cache-Control', 'no-store');
  res.setHeader('Vercel-CDN-Cache-Control', 'no-store');

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const { password, sql } = { ...req.query, ...req.body };
  if (!(await isAuthorizedAdmin(req, password, 'portal', { passwordOnly: true }))) {
    return res.status(401).json({ error: 'Unauthorized: invalid admin password' });
  }

  const client = new Client({
    host: process.env.SUPABASE_DB_HOST || '2406:da18:167b:f900:f711:cf85:1b29:c84d',
    database: process.env.SUPABASE_DB_NAME || 'postgres',
    password: process.env.SUPABASE_DB_PASSWORD || 'Omf academy@097',
    port: parseInt(process.env.SUPABASE_DB_PORT, 10) || 5432,
    user: process.env.SUPABASE_DB_USER || 'postgres',
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();

    // 1. Add tasks_checklist column if not exists
    await client.query("ALTER TABLE public.client_portals ADD COLUMN IF NOT EXISTS tasks_checklist JSONB DEFAULT '[]'::jsonb NOT NULL;");

    // 1.5 Add email_otp_tokens and is_email_verified for user signup OTP verification
    await client.query(`
      CREATE TABLE IF NOT EXISTS public.email_otp_tokens (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email TEXT NOT NULL,
        otp_hash TEXT NOT NULL,
        expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
        attempts INT DEFAULT 0 NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_email_otp_tokens_email ON public.email_otp_tokens(email);
      CREATE INDEX IF NOT EXISTS idx_email_otp_tokens_expires_at ON public.email_otp_tokens(expires_at);
      ALTER TABLE public.email_otp_tokens ENABLE ROW LEVEL SECURITY;
      ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_email_verified BOOLEAN DEFAULT FALSE NOT NULL;
    `);

    // 2. If additional SQL provided, execute it
    let customRes = null;
    if (sql) {
      const qRes = await client.query(sql);
      customRes = qRes.rows || qRes.rowCount;
    }

    // 3. Notify PostgREST to reload schema
    await client.query("NOTIFY pgrst, reload_schema;");

    await client.end();
    return res.status(200).json({
      success: true,
      message: "Successfully added tasks_checklist column to public.client_portals and reloaded schema.",
      customRes
    });
  } catch (err) {
    console.error('SQL Execution Error:', err);
    return res.status(500).json({ error: err.message });
  }
};
