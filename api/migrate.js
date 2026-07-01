const { Client } = require('pg');

module.exports = async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const client = new Client({
    host: process.env.SUPABASE_DB_HOST || '2406:da18:167b:f900:f711:cf85:1b29:c84d',
    database: process.env.SUPABASE_DB_NAME || 'postgres',
    user: process.env.SUPABASE_DB_USER || 'postgres',
    password: process.env.SUPABASE_DB_PASSWORD || 'Omf academy@097',
    port: parseInt(process.env.SUPABASE_DB_PORT || '5432'),
  });

  try {
    await client.connect();

    const sql = `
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

      ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

      DROP POLICY IF EXISTS "Allow individual read/write leads" ON public.leads;
      CREATE POLICY "Allow individual read/write leads" ON public.leads 
      FOR ALL TO authenticated 
      USING (auth.uid() = user_id) 
      WITH CHECK (auth.uid() = user_id);

      CREATE INDEX IF NOT EXISTS idx_leads_user_id ON public.leads(user_id);
      CREATE INDEX IF NOT EXISTS idx_leads_client_id ON public.leads(client_id);
      CREATE INDEX IF NOT EXISTS idx_leads_status ON public.leads(status);

      NOTIFY pgrst, reload_schema;
    `;

    await client.query(sql);
    await client.end();
    
    return res.status(200).json({ success: true, message: 'Migration executed successfully.' });
  } catch (error) {
    console.error('Migration error:', error);
    try { await client.end(); } catch (e) {}
    return res.status(500).json({ success: false, error: error.message });
  }
};
