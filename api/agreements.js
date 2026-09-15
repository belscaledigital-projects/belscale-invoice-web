const { Client } = require('pg');

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://oygjuqdudgruljzprvji.supabase.co';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'sb_publishable_WKM4r-D3BH6EpyFA04nhXg_ujq9xQar';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

/**
 * Creates a PostgreSQL client configured with Supabase credentials
 */
function getPgClient() {
  if (!process.env.SUPABASE_DB_HOST || !process.env.SUPABASE_DB_PASSWORD) {
    return null;
  }
  return new Client({
    host: process.env.SUPABASE_DB_HOST,
    database: process.env.SUPABASE_DB_NAME || 'postgres',
    password: process.env.SUPABASE_DB_PASSWORD,
    port: parseInt(process.env.SUPABASE_DB_PORT, 10) || 5432,
    user: process.env.SUPABASE_DB_USER || 'postgres',
    ssl: { rejectUnauthorized: false }
  });
}

/**
 * Helper to fetch from Supabase REST API
 */
async function supabaseRestFetch(path, options = {}) {
  const key = SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY;
  const url = `${SUPABASE_URL}${path}`;
  const headers = {
    'apikey': key,
    'Authorization': `Bearer ${key}`,
    'Content-Type': 'application/json',
    ...options.headers
  };

  const res = await fetch(url, { ...options, headers });
  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Supabase REST error (${res.status}): ${errorText}`);
  }
  if (res.status === 204) return null;
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

module.exports = async (req, res) => {
  // CORS Headers for public portal access
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST,PATCH');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization'
  );

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // =========================================================================
  // 1. GET: Public read-only fetch of agreement by ID, number, or signing token
  // =========================================================================
  if (req.method === 'GET') {
    const { id } = req.query || {};
    if (!id || String(id).trim() === '') {
      return res.status(400).json({ success: false, message: 'Missing required query parameter: id' });
    }

    const cleanId = String(id).trim();

    // 1. Try Supabase REST API
    try {
      // Query by id, number, or signing_token (both case-insensitive and exact)
      const encoded = encodeURIComponent(cleanId);
      const query = `/rest/v1/agreements?or=(id.ilike.${encoded},number.ilike.${encoded},signing_token.ilike.${encoded},id.eq.${encoded})&select=*&limit=1`;
      const rows = await supabaseRestFetch(query);
      if (Array.isArray(rows) && rows.length > 0) {
        return res.status(200).json({ success: true, agreement: rows[0] });
      }
    } catch (restErr) {
      console.warn('[api/agreements] REST fetch failed, attempting PG fallback:', restErr.message);
    }

    // 2. Try PostgreSQL direct connection
    const pgClient = getPgClient();
    if (pgClient) {
      try {
        await pgClient.connect();
        const sql = `
          SELECT * FROM public.agreements 
          WHERE id = $1 OR LOWER(number) = LOWER($1) OR signing_token = $1 
          LIMIT 1;
        `;
        const result = await pgClient.query(sql, [cleanId]);
        await pgClient.end();
        if (result.rows.length > 0) {
          return res.status(200).json({ success: true, agreement: result.rows[0] });
        }
      } catch (pgErr) {
        console.error('[api/agreements] PG fallback error:', pgErr.message);
        try { await pgClient.end(); } catch (e) {}
      }
    }

    return res.status(404).json({ success: false, message: `Agreement not found for ID: ${cleanId}` });
  }

  // =========================================================================
  // 2. POST / PATCH: Submit client signature and legally execute agreement
  // =========================================================================
  if (req.method === 'POST' || req.method === 'PATCH') {
    let body = req.body;
    if (typeof body === 'string') {
      try { body = JSON.parse(body); } catch (e) {}
    }
    const {
      id,
      client_signature,
      client_signed_name,
      client_signed_at,
      status
    } = body || {};

    if (!id || String(id).trim() === '') {
      return res.status(400).json({ success: false, message: 'Agreement ID is required.' });
    }

    if (!client_signature || !String(client_signature).startsWith('data:image/')) {
      return res.status(400).json({ success: false, message: 'Valid electronic signature image is required.' });
    }

    if (!client_signed_name || String(client_signed_name).trim() === '') {
      return res.status(400).json({ success: false, message: 'Signer full legal name is required.' });
    }

    const timestamp = client_signed_at || new Date().toISOString();
    const newStatus = status || 'Signed';
    const cleanId = String(id).trim();

    const patchPayload = {
      status: newStatus,
      client_signature: client_signature,
      client_signed_name: client_signed_name.trim(),
      client_signed_at: timestamp,
      signature_data: client_signature,
      signer_name: client_signed_name.trim(),
      signed_at: timestamp
    };

    // 1. Try Supabase REST API
    try {
      const encoded = encodeURIComponent(cleanId);
      const updatePath = `/rest/v1/agreements?or=(id.ilike.${encoded},number.ilike.${encoded},signing_token.ilike.${encoded},id.eq.${encoded})`;
      let updated = null;
      try {
        updated = await supabaseRestFetch(updatePath, {
          method: 'PATCH',
          headers: { 'Prefer': 'return=representation' },
          body: JSON.stringify(patchPayload)
        });
      } catch (colErr) {
        if (colErr.message && (colErr.message.includes('client_signature') || colErr.message.includes('PGRST204'))) {
          // Fallback to existing columns in DB schema
          const fallbackPayload = {
            status: newStatus,
            signature_data: client_signature,
            signer_name: client_signed_name.trim(),
            signed_at: timestamp
          };
          updated = await supabaseRestFetch(updatePath, {
            method: 'PATCH',
            headers: { 'Prefer': 'return=representation' },
            body: JSON.stringify(fallbackPayload)
          });
        } else {
          throw colErr;
        }
      }

      if (Array.isArray(updated) && updated.length > 0) {
        return res.status(200).json({
          success: true,
          message: 'Agreement legally signed and executed successfully.',
          agreement: updated[0]
        });
      }
    } catch (restErr) {
      console.warn('[api/agreements] REST update failed, attempting PG fallback:', restErr.message);
    }

    // 2. Try PostgreSQL direct connection
    const pgClient = getPgClient();
    if (pgClient) {
      try {
        await pgClient.connect();
        const sql = `
          UPDATE public.agreements
          SET 
            status = $1,
            client_signature = $2,
            client_signed_name = $3,
            client_signed_at = $4,
            signature_data = $2,
            signer_name = $3,
            signed_at = $4
          WHERE id = $5 OR LOWER(number) = LOWER($5) OR signing_token = $5
          RETURNING *;
        `;
        const result = await pgClient.query(sql, [
          newStatus,
          client_signature,
          client_signed_name.trim(),
          timestamp,
          cleanId
        ]);
        await pgClient.end();

        if (result.rows.length > 0) {
          return res.status(200).json({
            success: true,
            message: 'Agreement legally signed and executed successfully.',
            agreement: result.rows[0]
          });
        }
      } catch (pgErr) {
        console.error('[api/agreements] PG update error:', pgErr.message);
        try { await pgClient.end(); } catch (e) {}
      }
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to update agreement signature in database.'
    });
  }

  return res.status(405).json({ success: false, message: 'Method Not Allowed. Use GET, POST, or PATCH.' });
};
