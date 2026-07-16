const dotenv = require('dotenv');
dotenv.config({ path: '.env.production' });

async function check() {
  const url = process.env.SUPABASE_URL + '/rest/v1/?apikey=' + process.env.SUPABASE_SERVICE_ROLE_KEY;
  const res = await fetch(url);
  const data = await res.json();
  console.log(Object.keys(data.paths).filter(p => p.includes('lead') || p.includes('crm') || p.includes('client')));
}

check().catch(console.error);
