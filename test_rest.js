const dotenv = require('dotenv');
dotenv.config({ path: '.env.production' });

async function run() {
  const url = process.env.SUPABASE_URL + '/rest/v1/website_enquiries?select=*&limit=1';
  
  const response = await fetch(url, {
    headers: {
      'apikey': process.env.SUPABASE_ANON_KEY,
      'Authorization': `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
      'Prefer': 'return=representation'
    }
  });

  const data = await response.json();
  console.log("Fetch 1 row:", data);

  if (data.length > 0) {
    const id = data[0].id;
    console.log("Found ID:", id);
    
    // Try updating
    const updateUrl = process.env.SUPABASE_URL + `/rest/v1/website_enquiries?id=eq.${id}`;
    const updateRes = await fetch(updateUrl, {
      method: 'PATCH',
      headers: {
        'apikey': process.env.SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation'
      },
      body: JSON.stringify({ status: 'Contacted' })
    });
    
    const updateData = await updateRes.json();
    console.log("Update response:", updateData);
  }
}
run();
