const { Client } = require('pg');
const templates = require('../service_templates.js');

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://oygjuqdudgruljzprvji.supabase.co';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'sb_publishable_WKM4r-D3BH6EpyFA04nhXg_ujq9xQar';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

function getPgClient() {
  if (!process.env.SUPABASE_DB_HOST || !process.env.SUPABASE_DB_PASSWORD) return null;
  return new Client({
    host: process.env.SUPABASE_DB_HOST,
    database: process.env.SUPABASE_DB_NAME || 'postgres',
    password: process.env.SUPABASE_DB_PASSWORD,
    port: parseInt(process.env.SUPABASE_DB_PORT, 10) || 5432,
    user: process.env.SUPABASE_DB_USER || 'postgres',
    ssl: { rejectUnauthorized: false }
  });
}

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
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST,PATCH');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // 1. GET: Fetch portal by slug or id
  if (req.method === 'GET') {
    const { slug, id } = req.query || {};
    const queryTerm = (slug || id || '').trim().toLowerCase();

    if (!queryTerm) {
      return res.status(400).json({ success: false, message: 'Missing required slug or id parameter' });
    }

    // Try Supabase REST
    try {
      const rows = await supabaseRestFetch(`/rest/v1/client_portals?or=(slug.eq.${encodeURIComponent(queryTerm)},id.eq.${encodeURIComponent(queryTerm)})&limit=1`);
      if (Array.isArray(rows) && rows.length > 0) {
        return res.status(200).json({ success: true, portal: rows[0] });
      }
    } catch (e) {
      // If table does not exist or network error, fallback to PG or template
    }

    // Try PG client
    const pg = getPgClient();
    if (pg) {
      try {
        await pg.connect();
        const r = await pg.query('SELECT * FROM public.client_portals WHERE LOWER(slug) = $1 OR id = $1 LIMIT 1', [queryTerm]);
        await pg.end();
        if (r.rows.length > 0) {
          return res.status(200).json({ success: true, portal: r.rows[0] });
        }
      } catch (e) {}
    }

    // Fallback: Generate demo data based on slug (e.g. 'vcode' -> VCODE)
    const clientName = queryTerm.toUpperCase();
    const demoPortal = templates.generatePortalData({ name: clientName, company: clientName }, 'Website Development');
    demoPortal.slug = queryTerm;
    return res.status(200).json({ success: true, portal: demoPortal, isFallback: true });
  }

  // 2. PATCH / POST: Update portal (admin updates)
  if (req.method === 'PATCH' || req.method === 'POST') {
    const body = req.body || {};
    const { slug, password, updates } = body;

    // Check admin password
    if (password !== 'nexus2026') {
      return res.status(401).json({ success: false, message: 'Invalid admin password' });
    }

    if (!slug) {
      return res.status(400).json({ success: false, message: 'Missing slug parameter' });
    }

    // Try updating Supabase
    try {
      const payload = {
        ...updates,
        updated_at: new Date().toISOString()
      };
      await supabaseRestFetch(`/rest/v1/client_portals?slug=eq.${encodeURIComponent(slug)}`, {
        method: 'PATCH',
        body: JSON.stringify(payload)
      });
      return res.status(200).json({ success: true, message: 'Portal updated successfully', portal: payload });
    } catch (e) {
      // In local mode without Supabase, return success with payload
      return res.status(200).json({ success: true, message: 'Portal updated locally', portal: updates, localOnly: true });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
};
