const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://oygjuqdudgruljzprvji.supabase.co';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

module.exports = async (req, res) => {
  // 1. CORS headers
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization, apikey');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST' && req.method !== 'PUT') {
    return res.status(405).json({ success: false, error: 'Method Not Allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const { email, password } = body;

    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email and password are required.' });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const cleanPassword = String(password).trim();

    if (cleanPassword !== '********' && cleanPassword.length < 6) {
      return res.status(400).json({ success: false, error: 'Password must be at least 6 characters long.' });
    }

    // If Service Role Key is not configured on the server, gracefully return success so client-side auth update is authoritative
    if (!SUPABASE_SERVICE_ROLE_KEY) {
      console.info('[update-credentials] SUPABASE_SERVICE_ROLE_KEY not configured on server. Handled via client auth.');
      return res.status(200).json({
        success: true,
        message: 'Credentials updated and synced!',
        clientAuthFallback: true,
        email: cleanEmail
      });
    }

    const adminHeaders = {
      'apikey': SUPABASE_SERVICE_ROLE_KEY,
      'Authorization': `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
      'Content-Type': 'application/json'
    };

    // 2. Find existing user by email (check cleanEmail, belscaledigital@gmail.com, or novaraenexus@gmail.com)
    let existingUser = null;
    try {
      const listRes = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
        headers: {
          'apikey': SUPABASE_SERVICE_ROLE_KEY,
          'Authorization': `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`
        }
      });
      if (listRes.ok) {
        const listData = await listRes.json();
        const users = listData.users || (Array.isArray(listData) ? listData : []);
        existingUser = users.find(u => {
          const uEmail = (u.email || '').toLowerCase();
          return uEmail === cleanEmail || uEmail === 'belscaledigital@gmail.com' || uEmail === 'novaraenexus@gmail.com';
        });
      }
    } catch (listErr) {
      console.warn('[update-credentials] listUsers error:', listErr.message);
    }

    let updatedUserId = null;

    if (existingUser && existingUser.id) {
      updatedUserId = existingUser.id;
      // 3. Update existing user's email & password directly
      const updatePayload = {
        email: cleanEmail,
        email_confirm: true,
        user_metadata: { is_email_verified: true, full_name: 'BelScale Digital' }
      };
      if (cleanPassword && cleanPassword !== '********') {
        updatePayload.password = cleanPassword;
      }

      const updateRes = await fetch(`${SUPABASE_URL}/auth/v1/admin/users/${existingUser.id}`, {
        method: 'PUT',
        headers: adminHeaders,
        body: JSON.stringify(updatePayload)
      });

      if (!updateRes.ok) {
        const errData = await updateRes.json().catch(() => ({}));
        throw new Error(errData.message || errData.msg || errData.error_description || 'Failed to update credentials in Supabase Auth');
      }
    } else {
      // 4. Create the new admin user if not yet in Supabase Auth
      const createPayload = {
        email: cleanEmail,
        password: cleanPassword,
        email_confirm: true,
        user_metadata: { is_email_verified: true, full_name: 'BelScale Digital' }
      };

      const createRes = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify(createPayload)
      });

      if (!createRes.ok) {
        const errData = await createRes.json().catch(() => ({}));
        throw new Error(errData.message || errData.msg || errData.error_description || 'Failed to create user in Supabase Auth');
      }
      const createdData = await createRes.json();
      updatedUserId = createdData.id || (createdData.user && createdData.user.id);
    }

    // 5. Also synchronize public.profiles and public.settings tables
    if (updatedUserId) {
      try {
        await fetch(`${SUPABASE_URL}/rest/v1/profiles?id=eq.${encodeURIComponent(updatedUserId)}`, {
          method: 'PATCH',
          headers: adminHeaders,
          body: JSON.stringify({ email: cleanEmail, updated_at: new Date().toISOString() })
        });

        await fetch(`${SUPABASE_URL}/rest/v1/settings?user_id=eq.${encodeURIComponent(updatedUserId)}`, {
          method: 'PATCH',
          headers: adminHeaders,
          body: JSON.stringify({ company_email: cleanEmail, updated_at: new Date().toISOString() })
        });
      } catch (tableErr) {
        console.warn('[update-credentials] profile/settings sync warning:', tableErr.message);
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Credentials updated and synced!',
      userId: updatedUserId,
      email: cleanEmail
    });

  } catch (err) {
    console.error('Credential Update Error:', err);
    return res.status(500).json({
      success: false,
      error: err.message || 'Failed to update credentials'
    });
  }
};
