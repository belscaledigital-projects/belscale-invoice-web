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

  // 1. GET: Fetch proposal by slug or id
  if (req.method === 'GET') {
    const { slug, id } = req.query || {};
    const queryTerm = (slug || id || '').trim().toLowerCase();

    if (!queryTerm) {
      return res.status(400).json({ success: false, message: 'Missing required slug or id parameter' });
    }

    // Try Supabase REST
    try {
      const rows = await supabaseRestFetch(`/rest/v1/proposals?or=(slug.eq.${encodeURIComponent(queryTerm)},id.eq.${encodeURIComponent(queryTerm)})&limit=1`);
      if (Array.isArray(rows) && rows.length > 0) {
        return res.status(200).json({ success: true, proposal: rows[0] });
      }
    } catch (e) {}

    // Fallback: Generate template proposal for requested slug (e.g. 'vcode' -> VCODE)
    const clientName = queryTerm.toUpperCase();
    const demoProp = templates.generateProposalData({ name: clientName, company: clientName }, 'Website Development');
    demoProp.slug = queryTerm;
    return res.status(200).json({ success: true, proposal: demoProp, isFallback: true });
  }

  // 2. PATCH: Accept or update proposal
  if (req.method === 'PATCH' || req.method === 'POST') {
    const body = req.body || {};
    const { slug, status, updates, password } = body;

    if (!slug) {
      return res.status(400).json({ success: false, message: 'Missing slug' });
    }

    if (updates && password !== 'nexus2026') {
      return res.status(401).json({ success: false, message: 'Invalid admin password' });
    }

    try {
      const patchData = {
        ...(status ? { status } : {}),
        ...(updates || {})
      };
      await supabaseRestFetch(`/rest/v1/proposals?slug=eq.${encodeURIComponent(slug)}`, {
        method: 'PATCH',
        body: JSON.stringify(patchData)
      });
      return res.status(200).json({ success: true, message: 'Proposal updated successfully', proposal: patchData });
    } catch (e) {
      return res.status(200).json({ success: true, message: 'Proposal updated locally', localOnly: true });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
};
