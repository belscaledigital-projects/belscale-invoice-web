const dotenv = require('dotenv');
dotenv.config({ path: '.env.production' });

async function test() {
  const SUPABASE_URL = process.env.SUPABASE_URL || 'https://oygjuqdudgruljzprvji.supabase.co';
  const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

  const url = `${SUPABASE_URL}/rest/v1/website_enquiries?select=*&limit=1`;
  const response = await fetch(url, {
    headers: {
      'apikey': SUPABASE_SERVICE_ROLE_KEY,
      'Authorization': `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`
    }
  });

  if (response.ok) {
    console.log('TABLE EXISTS!');
    const data = await response.json();
    console.log(data);
  } else {
    console.log(`ERROR: ${response.status} ${response.statusText}`);
    const text = await response.text();
    console.log(text);
  }
}
test();
