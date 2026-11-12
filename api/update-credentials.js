const SUPABASE_URL = process.env.SUPABASE_URL || 'https://oygjuqdudgruljzprvji.supabase.co';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'sb_publishable_WKM4r-D3BH6EpyFA04nhXg_ujq9xQar';
const CRM_API_KEY = process.env.CRM_API_KEY || process.env.NEXUS_API_SECRET || 'nn_live_4d69079b5c5052915af349b294e6d16f627c84be7aa0a79c';

module.exports = async (req, res) => {
  // 1. Set CORS headers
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
    // 2. Validate Bearer Token
    const authHeader = req.headers.authorization || req.headers['authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'This endpoint requires a valid Bearer token'
      });
    }

    const token = authHeader.substring(7).trim();
    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'This endpoint requires a valid Bearer token'
      });
    }

    // 3. Extract credentials to update
    const { email, password } = req.body || {};
    if (!email && !password) {
      return res.status(400).json({
        success: false,
        error: 'Email or password is required'
      });
    }

    const cleanEmail = email ? String(email).trim().toLowerCase() : null;
    const cleanPassword = (password && String(password).trim() !== '********') ? String(password).trim() : null;

    // 4. Authenticate caller (verify JWT or admin key)
    let authenticatedUserId = null;
    let isValidToken = false;

    // Check if token is a Supabase JWT (3 parts separated by dots)
    if (token.split('.').length === 3) {
      try {
        const verifyRes = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
          headers: {
            'apikey': SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY,
            'Authorization': `Bearer ${token}`
          }
        });
        if (verifyRes.ok) {
          const userObj = await verifyRes.json();
          if (userObj && userObj.id) {
            authenticatedUserId = userObj.id;
            isValidToken = true;
          }
        }
      } catch (jwtErr) {
        console.warn('[update-credentials] JWT verification warning:', jwtErr.message);
      }
    }

    // Check if token matches Service Role Key, CRM API Key, or Anon Key
    if (!isValidToken) {
      if (
        (SUPABASE_SERVICE_ROLE_KEY && token === SUPABASE_SERVICE_ROLE_KEY) ||
        token === CRM_API_KEY ||
        token === SUPABASE_ANON_KEY
      ) {
        isValidToken = true;
      }
    }

    if (!isValidToken) {
      return res.status(401).json({
        success: false,
        error: 'This endpoint requires a valid Bearer token'
      });
    }

    // 5. Update user credentials in Supabase
    const keyToUse = SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY;

    if (SUPABASE_SERVICE_ROLE_KEY) {
      // Find the user ID if not already resolved from JWT
      let targetUserId = authenticatedUserId;
      if (!targetUserId) {
        try {
          const listRes = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
            headers: {
              'apikey': SUPABASE_SERVICE_ROLE_KEY,
              'Authorization': `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`
            }
          });
          if (listRes.ok) {
            const listData = await listRes.json();
            const users = listData.users || listData;
            if (Array.isArray(users)) {
              const matched = users.find(u => (u.email || '').toLowerCase() === cleanEmail) ||
                              users.find(u => (u.email || '').toLowerCase() === 'belscaledigital@gmail.com') ||
                              users.find(u => (u.email || '').toLowerCase() === 'novaraenexus@gmail.com') ||
                              users[0];
              if (matched) {
                targetUserId = matched.id;
              }
            }
          }
        } catch (findErr) {
          console.warn('[update-credentials] Find user error:', findErr.message);
        }
      }

      let updatedUser = null;
      if (targetUserId) {
        // Update existing user via Admin API
        const updatePayload = {
          email_confirm: true,
          user_metadata: { is_email_verified: true, full_name: 'BelScale Digital' }
        };
        if (cleanEmail) updatePayload.email = cleanEmail;
        if (cleanPassword) updatePayload.password = cleanPassword;

        const updateRes = await fetch(`${SUPABASE_URL}/auth/v1/admin/users/${targetUserId}`, {
          method: 'PUT',
          headers: {
            'apikey': SUPABASE_SERVICE_ROLE_KEY,
            'Authorization': `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(updatePayload)
        });

        if (!updateRes.ok) {
          const errData = await updateRes.json().catch(() => ({}));
          throw new Error(errData.message || errData.msg || errData.error_description || 'Failed to update user in Supabase Auth');
        }
        updatedUser = await updateRes.json();
      } else {
        // Create user if not found in auth.users
        const createPayload = {
          email: cleanEmail || 'belscaledigital@gmail.com',
          password: cleanPassword || 'password123',
          email_confirm: true,
          user_metadata: { is_email_verified: true, full_name: 'BelScale Digital' }
        };
        const createRes = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
          method: 'POST',
          headers: {
            'apikey': SUPABASE_SERVICE_ROLE_KEY,
            'Authorization': `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(createPayload)
        });
        if (!createRes.ok) {
          const errData = await createRes.json().catch(() => ({}));
          throw new Error(errData.message || errData.msg || errData.error_description || 'Failed to create user in Supabase Auth');
        }
        updatedUser = await createRes.json();
        targetUserId = updatedUser.id;
      }

      // Update public.profiles if targetUserId is available
      if (cleanEmail && targetUserId) {
        await fetch(`${SUPABASE_URL}/rest/v1/profiles?id=eq.${encodeURIComponent(targetUserId)}`, {
          method: 'PATCH',
          headers: {
            'apikey': SUPABASE_SERVICE_ROLE_KEY,
            'Authorization': `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ email: cleanEmail, updated_at: new Date().toISOString() })
        }).catch(() => {});

        // Update public.settings company_email
        await fetch(`${SUPABASE_URL}/rest/v1/settings?user_id=eq.${encodeURIComponent(targetUserId)}`, {
          method: 'PATCH',
          headers: {
            'apikey': SUPABASE_SERVICE_ROLE_KEY,
            'Authorization': `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ company_email: cleanEmail, updated_at: new Date().toISOString() })
        }).catch(() => {});
      }

      return res.status(200).json({
        success: true,
        message: 'Admin credentials updated and synced successfully!',
        user: updatedUser || { id: targetUserId, email: cleanEmail }
      });
    } else {
      // Fallback: direct GoTrue call with user token
      const updateBody = {};
      if (cleanEmail) updateBody.email = cleanEmail;
      if (cleanPassword) updateBody.password = cleanPassword;

      const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
        method: 'PUT',
        headers: {
          'apikey': keyToUse,
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updateBody)
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.msg || errData.message || errData.error_description || 'Failed to update credentials in Supabase Auth.');
      }

      const updatedUser = await response.json();
      return res.status(200).json({
        success: true,
        message: 'Admin credentials updated and synced successfully!',
        user: updatedUser
      });
    }

  } catch (error) {
    console.error('[update-credentials error]:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Internal server error while updating credentials'
    });
  }
};
