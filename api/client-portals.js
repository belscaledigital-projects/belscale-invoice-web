const { Client } = require('pg');
const templates = require('../service_templates.js');
const { isAuthorizedAdmin } = require('./_portal-auth.js');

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
  const res = await fetch(url, { cache: 'no-store', ...options, headers });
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
        const portal = rows[0];
        portal.overallStatus = portal.overall_status || portal.overallStatus;
        portal.currentStage = portal.current_stage || portal.currentStage;
        portal.dayProgress = portal.day_progress || portal.dayProgress;
        portal.deliverablesList = portal.deliverables_list || portal.deliverablesList;
        portal.tasksChecklist = portal.tasks_checklist || portal.tasksChecklist || [];
        portal.timelineSteps = portal.timeline_steps || portal.timelineSteps;
        portal.filesAndLinks = portal.files_and_links || portal.filesAndLinks;
        portal.projectTitle = portal.project_title || portal.projectTitle;
        portal.kickoffDate = portal.kickoff_date || portal.kickoffDate || null;
        portal.kickoff_date = portal.kickoff_date || portal.kickoffDate || null;
        portal.ctaTitle = portal.cta_title || portal.ctaTitle;
        portal.ctaDesc = portal.cta_desc || portal.ctaDesc;
        portal.whatsappTemplate = portal.whatsapp_template || portal.whatsappTemplate;
        portal.contactPhone = (portal.contact_phone || portal.contactPhone || '').trim() || '+971 54 271 3775';
        portal.contactEmail = (portal.contact_email || portal.contactEmail || '').trim() || 'belscaledigital@gmail.com';
        portal.completionPctOverride = typeof portal.completion_pct_override === 'number' ? portal.completion_pct_override : null;
        portal.completedDelivOverride = typeof portal.completed_deliv_override === 'number' ? portal.completed_deliv_override : null;
        portal.totalDelivOverride = typeof portal.total_deliv_override === 'number' ? portal.total_deliv_override : null;
        delete portal.admin_password_hash;
        delete portal.adminPasswordHash;
        return res.status(200).json({ success: true, portal });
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
          const portal = r.rows[0];
          portal.overallStatus = portal.overall_status || portal.overallStatus;
          portal.currentStage = portal.current_stage || portal.currentStage;
          portal.dayProgress = portal.day_progress || portal.dayProgress;
          portal.deliverablesList = portal.deliverables_list || portal.deliverablesList;
          portal.tasksChecklist = portal.tasks_checklist || portal.tasksChecklist || [];
          portal.timelineSteps = portal.timeline_steps || portal.timelineSteps;
          portal.filesAndLinks = portal.files_and_links || portal.filesAndLinks;
          portal.projectTitle = portal.project_title || portal.projectTitle;
          portal.kickoffDate = portal.kickoff_date || portal.kickoffDate || null;
          portal.kickoff_date = portal.kickoff_date || portal.kickoffDate || null;
          delete portal.admin_password_hash;
          delete portal.adminPasswordHash;
          return res.status(200).json({ success: true, portal });
        }
      } catch (e) {}
    }

    // Fallback: Generate demo data based on slug (e.g. 'vcode' -> VCODE)
    const clientName = queryTerm.toUpperCase();
    const demoPortal = templates.generatePortalData({ name: clientName, company: clientName }, 'Website Development');
    demoPortal.slug = queryTerm;
    demoPortal.tasksChecklist = demoPortal.tasksChecklist || [];
    delete demoPortal.admin_password_hash;
    delete demoPortal.adminPasswordHash;
    return res.status(200).json({ success: true, portal: demoPortal, isFallback: true });
  }

  // 2. PATCH / POST: Verify admin password or update portal (admin updates)
  if (req.method === 'PATCH' || req.method === 'POST') {
    const body = req.body || {};
    const { action, slug, password, updates = {} } = body;

    if (action === 'verify_password') {
      const ok = await isAuthorizedAdmin(req, password, 'portal', { passwordOnly: true });
      if (!ok) {
        return res.status(401).json({ success: false, verified: false, message: 'Invalid admin password' });
      }
      return res.status(200).json({ success: true, verified: true });
    }

    // Check admin password or authenticated Dashboard JWT
    if (!(await isAuthorizedAdmin(req, password, 'portal'))) {
      return res.status(401).json({ success: false, message: 'Invalid admin password' });
    }

    if (!slug) {
      return res.status(400).json({ success: false, message: 'Missing slug parameter' });
    }

    // Try updating Supabase
    try {
      const payload = {
        updated_at: new Date().toISOString()
      };
      if (updates.overallStatus || updates.overall_status) payload.overall_status = updates.overallStatus || updates.overall_status;
      if (updates.currentStage || updates.current_stage) payload.current_stage = updates.currentStage || updates.current_stage;
      if (updates.dayProgress || updates.day_progress) payload.day_progress = updates.dayProgress || updates.day_progress;
      if (updates.kickoffDate !== undefined || updates.kickoff_date !== undefined) payload.kickoff_date = updates.kickoffDate || updates.kickoff_date || null;
      if (updates.deliverablesList || updates.deliverables_list) payload.deliverables_list = updates.deliverablesList || updates.deliverables_list;
      if (updates.tasksChecklist !== undefined || updates.tasks_checklist !== undefined) {
        payload.tasks_checklist = updates.tasksChecklist !== undefined ? updates.tasksChecklist : updates.tasks_checklist;
      }
      if (updates.timelineSteps || updates.timeline_steps) payload.timeline_steps = updates.timelineSteps || updates.timeline_steps;
      if (updates.payments) payload.payments = updates.payments;
      if (updates.filesAndLinks || updates.files_and_links) payload.files_and_links = updates.filesAndLinks || updates.files_and_links;
      if (updates.projectTitle || updates.project_title) payload.project_title = updates.projectTitle || updates.project_title;
      if (updates.subtitle) payload.subtitle = updates.subtitle;
      const compPct = updates.completionPctOverride !== undefined ? updates.completionPctOverride : updates.completion_pct_override;
      if (typeof compPct === 'number' && !isNaN(compPct)) {
        payload.completion_pct_override = compPct;
      }
      const compDeliv = updates.completedDelivOverride !== undefined ? updates.completedDelivOverride : updates.completed_deliv_override;
      if (typeof compDeliv === 'number' && !isNaN(compDeliv)) {
        payload.completed_deliv_override = compDeliv;
      }
      const totDeliv = updates.totalDelivOverride !== undefined ? updates.totalDelivOverride : updates.total_deliv_override;
      if (typeof totDeliv === 'number' && !isNaN(totDeliv)) {
        payload.total_deliv_override = totDeliv;
      }

      // Contact info with fallback defaults
      const phone = (updates.contactPhone || updates.contact_phone || '').trim();
      payload.contact_phone = phone || '+971 54 271 3775';

      const email = (updates.contactEmail || updates.contact_email || '').trim();
      payload.contact_email = email || 'belscaledigital@gmail.com';

      // Kickoff date (support DB column name)
      const kickoffVal = updates.kickoffDate || updates.kickoff_date || updates.kick_off_date;
      if (kickoffVal) {
        payload.kick_off_date = kickoffVal;
      }

      try {
        await supabaseRestFetch(`/rest/v1/client_portals?slug=eq.${encodeURIComponent(slug)}`, {
          method: 'PATCH',
          body: JSON.stringify(payload)
        });
      } catch (fetchErr) {
        const msg = fetchErr.message || '';
        const match = msg.match(/Could not find the '([^']+)' column/);
        if (match && match[1]) {
          delete payload[match[1]];
          await supabaseRestFetch(`/rest/v1/client_portals?slug=eq.${encodeURIComponent(slug)}`, {
            method: 'PATCH',
            body: JSON.stringify(payload)
          });
        } else {
          throw fetchErr;
        }
      }
      return res.status(200).json({ success: true, message: 'Portal updated successfully', portal: payload });
    } catch (e) {
      // In local mode without Supabase, return success with payload
      return res.status(200).json({ success: true, message: 'Portal updated locally', portal: updates, localOnly: true });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
};
