const { Client } = require('pg');

const client = new Client({
  host: '2406:da18:167b:f900:f711:cf85:1b29:c84d',
  port: 5432,
  user: 'postgres',
  password: 'Omf academy@097',
  database: 'postgres'
});

async function run() {
  try {
    await client.connect();
    console.log('Connected to DB!');
    const res = await client.query(`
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
    `);
    console.log('Table leads created/verified:', res);
  } catch (err) {
    console.error('Migration failed:', err);
  } finally {
    await client.end();
  }
}

run();
