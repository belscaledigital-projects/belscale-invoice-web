const fs = require('fs');
const path = 'api/enquiry.js';
let code = fs.readFileSync(path, 'utf8');

const targetStr = `    // 1. Authenticate Request
    const authHeader = req.headers.authorization;
    const apiKeyHeader = req.headers['x-api-key'];
    
    let isAuthenticated = false;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      if (token === expectedSecret) isAuthenticated = true;
    }
    if (apiKeyHeader && apiKeyHeader === expectedSecret) {
      isAuthenticated = true;
    }

    if (!isAuthenticated) {
      console.error('Unauthorized API request received.');
      return res.status(401).json({ success: false, message: 'Unauthorized: Invalid API secret key.' });
    }`;

const newAuthCode = `    // 1. Authenticate Request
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
    
    // Check dynamic api_keys table first
    const apiKeysCheck = await supabaseFetch(\`/rest/v1/api_keys?api_key=eq.\${token}&status=eq.active&select=id,user_id,api_key&limit=1\`);
    
    if (apiKeysCheck && apiKeysCheck.length > 0) {
      const matchedKey = apiKeysCheck[0];
      resolvedUserId = matchedKey.user_id;
      
      // Fire-and-forget update last_used_at
      supabaseFetch(\`/rest/v1/api_keys?id=eq.\${matchedKey.id}\`, {
        method: 'PATCH',
        body: JSON.stringify({ last_used_at: new Date().toISOString() })
      }).catch(e => console.error('Failed to update API key last_used_at:', e.message));
      
    } else if (token !== expectedSecret) {
      console.error('Unauthorized API request received.');
      return res.status(401).json({ success: false, message: 'Unauthorized: Invalid API secret key.' });
    }`;

code = code.replace(targetStr, newAuthCode);

const userResolutionStr = `    // Resolve Admin User ID dynamically from profiles table if not configured in env
    let userId = process.env.ADMIN_USER_ID;`;

const newUserResolutionStr = `    // Resolve Admin User ID dynamically from profiles table if not configured in env
    let userId = resolvedUserId || process.env.ADMIN_USER_ID;`;

code = code.replace(userResolutionStr, newUserResolutionStr);

fs.writeFileSync(path, code);
console.log('Enquiry API backend patched successfully!');
