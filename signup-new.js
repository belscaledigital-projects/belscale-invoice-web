const SUPABASE_URL = 'https://oygjuqdudgruljzprvji.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_WKM4r-D3BH6EpyFA04nhXg_ujq9xQar';

async function run() {
  const url = `${SUPABASE_URL}/auth/v1/signup`;
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'admin3@gmail.com',
        password: 'Password123!',
        data: {
          full_name: 'Administrator 2'
        }
      })
    });
    const data = await response.json();
    console.log('Signup response:', data);

    if (response.ok && data.access_token) {
      console.log('Got access token. Attempting to insert profile...');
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
          full_name: 'Administrator 2'
        })
      });
      console.log('Profile insert status:', profRes.status, await profRes.text());
    }
  } catch (err) {
    console.error('Error:', err);
  }
}

run();
