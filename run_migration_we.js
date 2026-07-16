const { Client } = require('pg');
const fs = require('fs');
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
    console.log('Connected to Supabase Postgres DB');
    
    const sql = `CREATE TABLE IF NOT EXISTS website_enquiries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID,
    enquiry_number TEXT,
    full_name TEXT,
    company_name TEXT,
    email TEXT,
    phone TEXT,
    whatsapp TEXT,
    business_type TEXT,
    service_interested TEXT,
    budget TEXT,
    preferred_contact_method TEXT,
    message TEXT,
    source TEXT DEFAULT 'Official Website',
    status TEXT DEFAULT 'New',
    assigned_to TEXT,
    notes TEXT,
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

NOTIFY pgrst, 'reload schema';
`;
    console.log('Executing website_enquiries table creation...');
    
    await client.query(sql);
    console.log('Migration executed successfully.');

    await client.end();
  } catch (err) {
    console.error('Error executing migration:', err);
    process.exit(1);
  }
}

run();
