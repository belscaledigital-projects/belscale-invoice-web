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
    
    const sql = fs.readFileSync('scratch/migration_leads.sql', 'utf8');
    console.log('Executing migration_leads.sql...');
    
    await client.query(sql);
    console.log('Migration executed successfully.');
    
    // Explicitly run the reload schema command just in case
    await client.query('NOTIFY pgrst, reload_schema;');
    console.log('Schema cache reloaded successfully.');

    await client.end();
  } catch (err) {
    console.error('Error executing migration:', err);
    process.exit(1);
  }
}

run();
