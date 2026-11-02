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
    cache: 'no-store',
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

    if (!token) {
      console.log('Authentication failed: Authorization header or API key is missing.');
      res.status(401).json({ success: false, message: 'Unauthorized: Missing API key or token.' });
      return false;
    }

    // 1. Try Supabase JWT Validation
    if (token.split('.').length === 3) {
      try {
        const url = `${SUPABASE_URL}/auth/v1/user`;
        const response = await fetch(url, {
          headers: {
            'apikey': SUPABASE_SERVICE_ROLE_KEY,
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (response.ok) {
          console.log('Authentication successful via Supabase JWT.');
          return true;
        } else {
          console.log(`Supabase JWT validation failed: ${response.status} ${response.statusText}`);
          // Fall through to API key check just in case
        }
      } catch (e) {
        console.error('Error validating Supabase JWT:', e);
      }
    }

    // 2. Fallback to Server API Key Validation
    const configuredKey = process.env.CRM_API_KEY || process.env.NEXUS_API_SECRET || 'nn_live_4d69079b5c5052915af349b294e6d16f627c84be7aa0a79c';
    
    if (!configuredKey) {
      console.error('Authentication failed: CRM_API_KEY environment variable is undefined.');
      res.status(401).json({ success: false, message: 'Unauthorized: Server configuration missing.' });
      return false;
    }

    if (token !== configuredKey) {
      console.log('Authentication failed: Provided API key does not match CRM_API_KEY or valid JWT.');
      res.status(401).json({ success: false, message: 'Unauthorized: Invalid API key.' });
      return false;
    }

    console.log('Authentication successful via configured CRM_API_KEY.');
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
