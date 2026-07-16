const SUPABASE_URL = process.env.SUPABASE_URL || 'https://oygjuqdudgruljzprvji.supabase.co';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

/**
 * Shared Supabase fetch wrapper using Service Role key to bypass RLS.
 */
async function supabaseFetch(path, options = {}) {
  if (!SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY is missing. This API requires the service role key to bypass RLS.');
  }

  const url = `${SUPABASE_URL}${path}`;
  const headers = {
    'apikey': SUPABASE_SERVICE_ROLE_KEY,
    'Authorization': `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
    'Content-Type': 'application/json',
    'Prefer': 'return=representation',
    ...options.headers
  };
  
  const response = await fetch(url, {
    ...options,
    headers
  });
  
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Supabase REST API returned ${response.status} ${response.statusText}: ${text}`);
  }
  
  if (response.status === 204) return null;
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

/**
 * Shared Authentication Middleware for API Endpoints.
 * Validates the Developer API Key against the `api_keys` table in Supabase.
 * Returns the resolved `user_id` if successful, or null if it sends an error response.
 */
async function authenticateRequest(req, res) {
  try {
    const authHeader = req.headers.authorization;
    const apiKeyHeader = req.headers['x-api-key'];
    
    let token = null;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    } else if (apiKeyHeader) {
      token = apiKeyHeader;
    }

    const configuredKey = process.env.CRM_API_KEY;

    if (!token) {
      console.log('Authentication failed: Authorization header or API key is missing.');
      res.status(401).json({ success: false, message: 'Unauthorized: Missing API key.' });
      return false;
    }

    // Check dynamic api_keys table first, wrapping in try/catch in case the table doesn't exist (PGRST205)
    console.log(`[Auth] Checking dynamic api_keys table for token...`);
    try {
      const apiKeysCheck = await supabaseFetch(`/rest/v1/api_keys?api_key=eq.${token}&status=eq.active&select=*&limit=1`);
      
      if (apiKeysCheck && apiKeysCheck.length > 0) {
        const matchedKey = apiKeysCheck[0];
        const accountId = matchedKey.account_id || matchedKey.user_id;
        console.log(`Authentication successful via dynamic API key for account/user: ${accountId}`);
        
        // Fire-and-forget update last_used_at
        supabaseFetch(`/rest/v1/api_keys?id=eq.${matchedKey.id}`, {
          method: 'PATCH',
          body: JSON.stringify({ last_used_at: new Date().toISOString() })
        }).catch(e => console.error('Failed to update API key last_used_at:', e.message));
        
        return accountId;
      }
    } catch (dbError) {
      console.warn(`[Auth] Dynamic API key check failed or table missing: ${dbError.message}. Proceeding to legacy fallback.`);
    }

    // Fallback to legacy environment variable if API key wasn't in DB
    if (!configuredKey) {
      console.error('Authentication failed: CRM_API_KEY environment variable is undefined and token not found in database.');
      res.status(401).json({ success: false, message: 'Unauthorized: Invalid API key.' });
      return false;
    }

    if (token !== configuredKey) {
      console.log('Authentication failed: Provided API key does not match CRM_API_KEY or dynamic keys.');
      res.status(401).json({ success: false, message: 'Unauthorized: Invalid API key.' });
      return false;
    }

    // Success with legacy fallback
    console.log('Authentication successful via legacy fallback key.');
    return true;
    
  } catch (e) {
    console.error(`[Auth] Error during API authentication: ${e.message}`);
    if (e.stack) {
      console.error(e.stack);
    }
    res.status(500).json({ success: false, message: `Internal Server Error during authentication: ${e.message}` });
    return false;
  }
}

module.exports = {
  supabaseFetch,
  authenticateRequest
};
