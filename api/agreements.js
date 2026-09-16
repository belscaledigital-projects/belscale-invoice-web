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
        const agr = rows[0];
        agr.provider_name = agr.provider_name || 'Novarae Nexus';
        agr.provider_signed_name = agr.provider_signed_name || 'Dhamin Mudassir';
        agr.provider_designation = agr.provider_designation || 'Authorized Signatory';
        agr.provider_signature_data = agr.provider_signature_data || '';
        agr.provider_signed_at = agr.provider_signed_at || agr.start_date || agr.created_at || '';
        return res.status(200).json({ success: true, agreement: agr });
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
          const agr = result.rows[0];
          agr.provider_name = agr.provider_name || 'Novarae Nexus';
          agr.provider_signed_name = agr.provider_signed_name || 'Dhamin Mudassir';
          agr.provider_designation = agr.provider_designation || 'Authorized Signatory';
          agr.provider_signature_data = agr.provider_signature_data || '';
          agr.provider_signed_at = agr.provider_signed_at || agr.start_date || agr.created_at || '';
          return res.status(200).json({ success: true, agreement: agr });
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
      client_signature_data,
      client_signature,
      signature_data,
      client_signed_name,
      signer_name,
      client_signed_at,
      signed_at,
      status
    } = body || {};

    const cleanId = id ? String(id).trim() : '';
    const sigData = client_signature_data || client_signature || signature_data;
    const signer = (client_signed_name || signer_name || '').trim();
    const timestamp = client_signed_at || signed_at || new Date().toISOString();
    const newStatus = status || 'Signed';

    if (!cleanId) {
      return res.status(400).json({ success: false, message: 'Agreement ID is required.' });
    }

    if (!sigData || !String(sigData).startsWith('data:image/')) {
      return res.status(400).json({ success: false, message: 'Valid electronic signature image is required.' });
    }

    if (!signer) {
      return res.status(400).json({ success: false, message: 'Signer full legal name is required.' });
    }

    const patchPayload = {
      status: newStatus,
      client_signature_data: sigData,
      client_signature: sigData,
      client_signed_name: signer,
      client_signed_at: timestamp,
      signature_data: sigData,
      signer_name: signer,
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
          // Fallback 1: try without client_signature_data
          try {
            const fallbackPayload1 = {
              status: newStatus,
              client_signature: sigData,
              client_signed_name: signer,
              client_signed_at: timestamp,
              signature_data: sigData,
              signer_name: signer,
              signed_at: timestamp
            };
            updated = await supabaseRestFetch(updatePath, {
              method: 'PATCH',
              headers: { 'Prefer': 'return=representation' },
              body: JSON.stringify(fallbackPayload1)
            });
          } catch (colErr2) {
            // Fallback 2: use core table columns (signature_data, signer_name, signed_at)
            const fallbackPayload2 = {
              status: newStatus,
              signature_data: sigData,
              signer_name: signer,
              signed_at: timestamp
            };
            updated = await supabaseRestFetch(updatePath, {
              method: 'PATCH',
              headers: { 'Prefer': 'return=representation' },
              body: JSON.stringify(fallbackPayload2)
            });
          }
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
        let result = null;
        try {
          const sql = `
            UPDATE public.agreements
            SET 
              status = $1,
              client_signature_data = $2,
              client_signature = $2,
              client_signed_name = $3,
              client_signed_at = $4,
              signature_data = $2,
              signer_name = $3,
              signed_at = $4
            WHERE id = $5 OR LOWER(number) = LOWER($5) OR signing_token = $5
            RETURNING *;
          `;
          result = await pgClient.query(sql, [
            newStatus,
            sigData,
            signer,
            timestamp,
            cleanId
          ]);
        } catch (pgColErr) {
          const fallbackSql = `
            UPDATE public.agreements
            SET 
              status = $1,
              signature_data = $2,
              signer_name = $3,
              signed_at = $4
            WHERE id = $5 OR LOWER(number) = LOWER($5) OR signing_token = $5
            RETURNING *;
          `;
          result = await pgClient.query(fallbackSql, [
            newStatus,
            sigData,
            signer,
            timestamp,
            cleanId
          ]);
        }
        await pgClient.end();

        if (result && result.rows.length > 0) {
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
