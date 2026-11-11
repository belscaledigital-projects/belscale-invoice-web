const SUPABASE_URL = 'https://oygjuqdudgruljzprvji.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_WKM4r-D3BH6EpyFA04nhXg_ujq9xQar';

async function run() {
  const url = `${SUPABASE_URL}/auth/v1/token?grant_type=password`;
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'belscaledigital@gmail.com',
        password: 'Omf academy@097'
      })
    });
    const data = await response.json();
    if (response.ok) {
      console.log('Login successful! Access token length:', data.access_token.length);
      
      // Now try to insert the profile
      const profUrl = `${SUPABASE_URL}/rest/v1/profiles`;
      const profRes = await fetch(profUrl, {
        method: 'POST',
        headers: {
          'apikey': SUPABASE_ANON_KEY,
          'Authorization': `Bearer ${data.access_token}`,
          'Content-Type': 'application/json',
          'Prefer': 'return=representation'
        },
        body: JSON.stringify({
          id: data.user.id,
          email: data.user.email,
          full_name: 'Administrator'
        })
      });
      console.log('Profile insert status:', profRes.status, await profRes.text());
    } else {
      console.log('Login failed:', data);
    }
  } catch (err) {
    console.error('Error:', err);
  }
}

run();
