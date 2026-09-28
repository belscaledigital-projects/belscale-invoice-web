const { Client } = require('pg');
const fs = require('fs');
const dotenv = require('dotenv');
dotenv.config({ path: '.env.production' });

async function run() {
  if (!process.env.SUPABASE_DB_HOST || !process.env.SUPABASE_DB_PASSWORD) {
    console.log('Skipping PG direct migration: SUPABASE_DB_HOST or PASSWORD not set in environment.');
    return;
  }

  const client = new Client({
    host: process.env.SUPABASE_DB_HOST,
    database: process.env.SUPABASE_DB_NAME || 'postgres',
    password: process.env.SUPABASE_DB_PASSWORD,
    port: parseInt(process.env.SUPABASE_DB_PORT, 10) || 5432,
    user: process.env.SUPABASE_DB_USER || 'postgres',
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 5000
  });

  try {
    await client.connect();
    console.log('Connected to Supabase DB, executing migration...');
    const sql = fs.readFileSync('migrations/002_create_client_portals.sql', 'utf8');
    await client.query(sql);
    console.log('Migration 002 executed successfully.');
    await client.end();
  } catch (err) {
    console.warn('Note: Could not run PG migration directly (e.g. IPv6 unavailable):', err.message);
    console.log('Schema is also defined in migrations/002_create_client_portals.sql and supabase_schema.sql.');
  }
}

run();
