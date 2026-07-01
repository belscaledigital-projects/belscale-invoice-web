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
    console.log('Connected to DB');
    const res = await client.query('SELECT id, email FROM auth.users');
    console.log('Users:', res.rows);
    
    // Check profiles
    const prof = await client.query('SELECT * FROM public.profiles');
    console.log('Profiles:', prof.rows);

    await client.end();
  } catch (err) {
    console.error('Error:', err);
  }
}

run();
