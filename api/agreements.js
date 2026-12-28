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
  // Prevent all caching across Vercel serverless / edge / browser
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.setHeader('Surrogate-Control', 'no-store');
  res.setHeader('CDN-Cache-Control', 'no-store');
  res.setHeader('Vercel-CDN-Cache-Control', 'no-store');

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

  function normalizeApiAgreement(agr) {
    if (!agr) return agr;
    const cv = (agr.custom_variables && typeof agr.custom_variables === 'object') ? agr.custom_variables : {};
    agr.provider_name = agr.provider_name || cv.provider_name || 'BelScale Digital';
    agr.provider_signed_name = agr.provider_signed_name || cv.provider_signed_name || '';
    agr.provider_designation = agr.provider_designation || cv.provider_designation || 'Authorized Signatory';
    agr.provider_signature_data = agr.provider_signature_data || cv.provider_signature_data || '';
    agr.provider_signed_at = agr.provider_signed_at || cv.provider_signed_at || agr.start_date || agr.created_at || '';
    agr.staff_signature_id = agr.staff_signature_id || cv.staff_signature_id || '';
    agr.subtotal_amount = Number(agr.subtotal_amount ?? cv.subtotal_amount ?? agr.total_amount ?? 0);
    agr.discount_type = agr.discount_type || cv.discount_type || 'fixed';
    agr.discount_value = Number(agr.discount_value ?? cv.discount_value ?? 0);
    agr.discount_total = Number(agr.discount_total ?? cv.discount_total ?? 0);
    if (agr.clients && typeof agr.clients === 'object') {
      agr.client_name = agr.client_name || agr.clients.name || '';
      agr.company_name = agr.company_name || agr.clients.company || '';
      agr.client_email = agr.client_email || agr.clients.email || '';
    }
    const joinedClientLogo = (agr.clients && typeof agr.clients === 'object')
      ? (agr.clients.logo_url || agr.clients.client_logo || agr.clients.logoUrl || '')
      : '';
    agr.client_logo = String(agr.client_logo || agr.clientLogo || cv.client_logo || cv.clientLogo || joinedClientLogo || '').trim();
    agr.clientLogo = agr.client_logo;
    let cleanTitle = String(agr.title || '').trim();
    cleanTitle = cleanTitle.replace(/^agreement\s+for\s+proposal\s+[\w\-#]+/i, '')
                           .replace(/^agreement\s+for\s+proposal/i, '')
                           .replace(/^agreement\s+for\s+[\w\-#]+/i, '')
                           .trim();
    cleanTitle = cleanTitle.replace(/^[-:–—|•]\s*/, '').trim();
    agr.title = cleanTitle || 'Master Services Agreement';
    return agr;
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

    // 1. Try Supabase REST API (prioritize exact id, then signing_token, then number)
    try {
      const encoded = encodeURIComponent(cleanId);
      const query = `/rest/v1/agreements?or=(id.eq.${encoded},signing_token.eq.${encoded},id.ilike.${encoded},number.eq.${encoded},number.ilike.${encoded})&select=*,clients(*)&limit=1`;
      const rows = await supabaseRestFetch(query);
      if (Array.isArray(rows) && rows.length > 0) {
        const agr = normalizeApiAgreement(rows[0]);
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
          WHERE id = $1 OR signing_token = $1 OR LOWER(number) = LOWER($1) 
          LIMIT 1;
        `;
        const result = await pgClient.query(sql, [cleanId]);
        await pgClient.end();
        if (result.rows.length > 0) {
          const agr = normalizeApiAgreement(result.rows[0]);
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
  // 2. POST / PATCH: Submit client signature or decline agreement
  // =========================================================================
  if (req.method === 'POST' || req.method === 'PATCH') {
    let body = req.body;
    if (typeof body === 'string') {
      try { body = JSON.parse(body); } catch (e) {}
    }
    const {
      id,
      action,
      decline_reason,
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
    if (!cleanId) {
      return res.status(400).json({ success: false, message: 'Agreement ID is required.' });
    }

    const timestamp = client_signed_at || signed_at || new Date().toISOString();

    // 1. Handle Decline Action
    if (action === 'decline' || status === 'Declined') {
      try {
        const encoded = encodeURIComponent(cleanId);
        const updatePath = `/rest/v1/agreements?or=(id.eq.${encoded},signing_token.eq.${encoded},id.ilike.${encoded},number.eq.${encoded})`;
        const updated = await supabaseRestFetch(updatePath, {
          method: 'PATCH',
          headers: { 'Prefer': 'return=representation' },
          body: JSON.stringify({ status: 'Declined' })
        });
        return res.status(200).json({
          success: true,
          message: 'Agreement has been declined.',
          agreement: Array.isArray(updated) && updated.length > 0 ? updated[0] : null
        });
      } catch (decErr) {
        console.warn('[api/agreements] Decline REST update failed:', decErr.message);
      }
    }

    // 2. Handle Signing Action
    const sigData = client_signature_data || client_signature || signature_data;
    const signer = (client_signed_name || signer_name || '').trim();
    const newStatus = status || 'Signed';

    if (!sigData || (!String(sigData).startsWith('data:image/') && !String(sigData).startsWith('data:application/'))) {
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
      const updatePath = `/rest/v1/agreements?or=(id.eq.${encoded},signing_token.eq.${encoded},id.ilike.${encoded},number.eq.${encoded})`;
      let updated = null;
      try {
        updated = await supabaseRestFetch(updatePath, {
          method: 'PATCH',
          headers: { 'Prefer': 'return=representation' },
          body: JSON.stringify(patchPayload)
        });
      } catch (colErr) {
        if (colErr.message && (colErr.message.includes('client_signature') || colErr.message.includes('PGRST204'))) {
          // Fallback: use core table columns (signature_data, signer_name, signed_at)
          try {
            const fallbackPayload = {
              status: newStatus,
              signature_data: sigData,
              signer_name: signer,
              signed_at: timestamp
            };
            updated = await supabaseRestFetch(updatePath, {
              method: 'PATCH',
              headers: { 'Prefer': 'return=representation' },
              body: JSON.stringify(fallbackPayload)
            });
          } catch (colErr2) {
            console.warn('[api/agreements] Core column update also failed:', colErr2.message);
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
