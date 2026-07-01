const expectedSecret = process.env.NEXUS_API_SECRET || 'nexus_enquiry_sec_key_2026_xyz';
const SUPABASE_URL = process.env.SUPABASE_URL || 'https://oygjuqdudgruljzprvji.supabase.co';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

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

module.exports = async (req, res) => {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization, X-Api-Key'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method Not Allowed. Use POST.' });
  }

  try {
    // 1. Authenticate Request
    const authHeader = req.headers.authorization;
    const apiKeyHeader = req.headers['x-api-key'];
    
    let token = null;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    } else if (apiKeyHeader) {
      token = apiKeyHeader;
    }

    if (!token) {
      return res.status(401).json({ success: false, message: 'Unauthorized: Missing API secret key.' });
    }

    let resolvedUserId = null;
    
    try {
      // Check dynamic api_keys table first
      const apiKeysCheck = await supabaseFetch(`/rest/v1/api_keys?api_key=eq.${token}&status=eq.active&select=id,user_id,api_key&limit=1`);
      
      if (apiKeysCheck && apiKeysCheck.length > 0) {
        const matchedKey = apiKeysCheck[0];
        resolvedUserId = matchedKey.user_id;
        
        // Fire-and-forget update last_used_at
        supabaseFetch(`/rest/v1/api_keys?id=eq.${matchedKey.id}`, {
          method: 'PATCH',
          body: JSON.stringify({ last_used_at: new Date().toISOString() })
        }).catch(e => console.error('Failed to update API key last_used_at:', e.message));
        
      } else if (token !== expectedSecret) {
        console.error('Unauthorized API request received (invalid key).');
        return res.status(401).json({ success: false, message: 'Unauthorized: Invalid API secret key.' });
      }
    } catch (e) {
      console.warn('Dynamic api_keys table check failed (table may not exist). Falling back to master secret key check.');
      if (token !== expectedSecret) {
        console.error('Unauthorized API request received (invalid master secret key).');
        return res.status(401).json({ success: false, message: 'Unauthorized: Invalid API secret key.' });
      }
    }

    // 2. Parse and Validate Input Fields
    console.log("Incoming Enquiry Payload:", req.body);
    const {
      name,
      company,
      email,
      phone,
      whatsapp,
      businessType,
      serviceInterested,
      budget,
      preferredContact,
      message,
      source
    } = req.body || {};

    if (!name) {
      return res.status(400).json({ success: false, message: 'Missing required field: name.' });
    }

    if (!email && !phone) {
      return res.status(400).json({ success: false, message: 'At least one contact method (email or phone) is required.' });
    }

    // Resolve Admin User ID dynamically from profiles table if not configured in env
    let userId = resolvedUserId || process.env.ADMIN_USER_ID;
    if (!userId) {
      const profiles = await supabaseFetch('/rest/v1/profiles?select=id&order=created_at.asc&limit=1');
      if (profiles && profiles.length > 0) {
        userId = profiles[0].id;
      }
    }
    
    if (!userId) {
      throw new Error('No administrator user profile found in database.');
    }

    // 3. Create Website Enquiry
    const enquiryId = 'we-' + Math.random().toString(36).substr(2, 9);
    const enquiryNumber = 'WE-' + Math.floor(1000 + Math.random() * 9000);
    const currentTime = new Date().toISOString();

    try {
      await supabaseFetch('/rest/v1/website_enquiries', {
        method: 'POST',
        headers: {
          'Prefer': 'resolution=merge-duplicates'
        },
        body: JSON.stringify({
          id: enquiryId,
          user_id: userId,
          enquiry_number: enquiryNumber,
          full_name: name,
          company_name: company || '',
          email: email || '',
          phone: phone || '',
          whatsapp: whatsapp || '',
          business_type: businessType || '',
          service_interested: serviceInterested || '',
          budget: budget || '',
          preferred_contact_method: preferredContact || '',
          message: message || '',
          source: source || 'Official Website',
          status: 'New',
          assigned_to: null,
          notes: '',
          submitted_at: currentTime,
          created_at: currentTime,
          updated_at: currentTime
        })
      });
    } catch (insertError) {
      console.error('Database Insert Failed for website_enquiries:', insertError.message);
      throw new Error(`Database Insert Failed: ${insertError.message}`);
    }

    // 4. Add details to activities history
    const activityId = 'act-' + Date.now() + Math.random().toString(36).substr(2, 4);
    const activityText = `New Website Enquiry received from ${name} (${company || 'No Company'}): Interested in ${serviceInterested || 'N/A'}`;
    
    await supabaseFetch('/rest/v1/activities', {
      method: 'POST',
      body: JSON.stringify({
        id: activityId,
        user_id: userId,
        type: 'lead',
        text: activityText,
        time: currentTime.replace('T', ' ').substring(0, 16)
      })
    });
    
    return res.status(200).json({ 
      success: true, 
      message: 'Website enquiry saved successfully.'
    });

  } catch (err) {
    console.error('API integration operation error:', err);
    return res.status(500).json({ success: false, message: `Internal Server Error: ${err.message}` });
  }
};
