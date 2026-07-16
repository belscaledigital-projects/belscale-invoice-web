require('dotenv').config({ path: '.env.production' });
fetch('https://oygjuqdudgruljzprvji.supabase.co/rest/v1/leads?select=id&limit=1', {
  headers: {
    'apikey': process.env.SUPABASE_SERVICE_ROLE_KEY,
    'Authorization': 'Bearer ' + process.env.SUPABASE_SERVICE_ROLE_KEY
  }
})
.then(res => res.json().then(data => ({ status: res.status, data })))
.then(console.log)
.catch(console.error);
