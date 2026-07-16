const dotenv = require('dotenv');
dotenv.config({ path: '.env.production' });

async function check() {
  const url = process.env.SUPABASE_URL + '/rest/v1/leads?select=id&limit=1';
  const res = await fetch(url, {
    headers: {
      'apikey': process.env.SUPABASE_SERVICE_ROLE_KEY || '', // wait, we don't have this key locally!
      'Authorization': 'Bearer ' + (process.env.SUPABASE_SERVICE_ROLE_KEY || '')
    }
  });
  console.log('Status:', res.status);
  console.log('Text:', await res.text());
}
check();
