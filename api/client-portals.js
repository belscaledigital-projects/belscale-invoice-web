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

  function isPortalLinkDeactivated(portal) {
    if (!portal || typeof portal !== 'object') return false;
    if (portal.is_active === false || String(portal.portal_status || portal.portalStatus || '').toLowerCase() === 'deactivated') {
      return true;
    }
    const files = Array.isArray(portal.files_and_links)
      ? portal.files_and_links
      : (Array.isArray(portal.filesAndLinks) ? portal.filesAndLinks : []);
    const meta = files.find(f => f && f.file_type === '_portal_meta');
    if (meta && (meta.is_active === false || String(meta.status || '').toLowerCase() === 'deactivated')) {
      return true;
    }
    return false;
  }

  function stripInternalPortalMetaFiles(files) {
    return Array.isArray(files) ? files.filter(f => f && f.file_type !== '_portal_meta') : files;
  }

  function extractClientLogoFromPortalMeta(files) {
    if (!Array.isArray(files)) return '';
    const meta = files.find(f => f && f.file_type === '_portal_meta');
    return (meta && meta.client_logo) ? String(meta.client_logo).trim() : '';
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
        if (isPortalLinkDeactivated(portal)) {
          return res.status(200).json({
            success: true,
            inactive: true,
            is_active: false,
            status: 'deactivated',
            slug: portal.slug || queryTerm,
            companyName: portal.company_name || portal.companyName || 'BelScale Digital',
            companyLogo: portal.company_logo || portal.companyLogo || null
          });
        }
        portal.is_active = true;
        portal.overallStatus = portal.overall_status || portal.overallStatus;
        portal.currentStage = portal.current_stage || portal.currentStage;
        portal.dayProgress = portal.day_progress || portal.dayProgress;
        portal.deliverablesList = portal.deliverables_list || portal.deliverablesList;
        portal.tasksChecklist = portal.tasks_checklist || portal.tasksChecklist || [];
        portal.timelineSteps = portal.timeline_steps || portal.timelineSteps;
        const metaClientLogo = extractClientLogoFromPortalMeta(portal.files_and_links || portal.filesAndLinks);
        portal.filesAndLinks = stripInternalPortalMetaFiles(portal.files_and_links || portal.filesAndLinks);
        portal.files_and_links = portal.filesAndLinks;
        portal.clientLogo = String(portal.client_logo || portal.clientLogo || metaClientLogo || '').trim();
        if (!portal.clientLogo && portal.client_id) {
          try {
            const clRows = await supabaseRestFetch(`/rest/v1/clients?id=eq.${encodeURIComponent(portal.client_id)}&select=logo_url&limit=1`);
            if (Array.isArray(clRows) && clRows[0] && clRows[0].logo_url) {
              portal.clientLogo = String(clRows[0].logo_url).trim();
            }
          } catch (clErr) {}
        }
        portal.client_logo = portal.clientLogo;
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
          if (isPortalLinkDeactivated(portal)) {
            return res.status(200).json({
              success: true,
              inactive: true,
              is_active: false,
              status: 'deactivated',
              slug: portal.slug || queryTerm,
              companyName: portal.company_name || portal.companyName || 'BelScale Digital',
              companyLogo: portal.company_logo || portal.companyLogo || null
            });
          }
          portal.is_active = true;
          portal.overallStatus = portal.overall_status || portal.overallStatus;
          portal.currentStage = portal.current_stage || portal.currentStage;
          portal.dayProgress = portal.day_progress || portal.dayProgress;
          portal.deliverablesList = portal.deliverables_list || portal.deliverablesList;
          portal.tasksChecklist = portal.tasks_checklist || portal.tasksChecklist || [];
          portal.timelineSteps = portal.timeline_steps || portal.timelineSteps;
          const pgMetaClientLogo = extractClientLogoFromPortalMeta(portal.files_and_links || portal.filesAndLinks);
          portal.filesAndLinks = stripInternalPortalMetaFiles(portal.files_and_links || portal.filesAndLinks);
          portal.files_and_links = portal.filesAndLinks;
          portal.clientLogo = String(portal.client_logo || portal.clientLogo || pgMetaClientLogo || '').trim();
          portal.client_logo = portal.clientLogo;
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

      // Contact info (only set if supplied, or on full edits; preserve existing values on pause/resume toggles)
      if (updates.contactPhone !== undefined || updates.contact_phone !== undefined) {
        const phone = String(updates.contactPhone || updates.contact_phone || '').trim();
        payload.contact_phone = phone || '+971 54 271 3775';
      }
      if (updates.contactEmail !== undefined || updates.contact_email !== undefined) {
        const email = String(updates.contactEmail || updates.contact_email || '').trim();
        payload.contact_email = email || 'belscaledigital@gmail.com';
      }

      const hasActiveUpdate = updates.is_active !== undefined || updates.portalStatus !== undefined;
      const hasClientLogoUpdate = updates.client_logo !== undefined || updates.clientLogo !== undefined;
      if (hasActiveUpdate || hasClientLogoUpdate) {
        let baseFiles = Array.isArray(payload.files_and_links) ? [...payload.files_and_links] : null;
        if (!baseFiles) {
          try {
            const existingRows = await supabaseRestFetch(`/rest/v1/client_portals?slug=eq.${encodeURIComponent(slug)}&select=files_and_links&limit=1`);
            baseFiles = (Array.isArray(existingRows) && existingRows[0] && Array.isArray(existingRows[0].files_and_links))
              ? [...existingRows[0].files_and_links]
              : [];
          } catch (err) {
            baseFiles = [];
          }
        }
        const prevMeta = baseFiles.find(f => f && f.file_type === '_portal_meta') || {};
        const nextActive = hasActiveUpdate
          ? (updates.is_active !== undefined ? Boolean(updates.is_active) : String(updates.portalStatus || '').toLowerCase() !== 'deactivated')
          : (prevMeta.is_active !== false);
        const nextClientLogo = hasClientLogoUpdate
          ? String(updates.client_logo ?? updates.clientLogo ?? '').trim()
          : String(prevMeta.client_logo || '').trim();
        if (hasActiveUpdate) payload.is_active = nextActive;

        const cleaned = baseFiles.filter(f => f && f.file_type !== '_portal_meta');
        cleaned.push({
          file_type: '_portal_meta',
          is_active: nextActive,
          status: nextActive ? 'live' : 'deactivated',
          client_logo: nextClientLogo,
          updated_at: new Date().toISOString()
        });
        payload.files_and_links = cleaned;
      } else if (Array.isArray(payload.files_and_links) && !payload.files_and_links.some(f => f && f.file_type === '_portal_meta')) {
        // Preserve existing _portal_meta entry if portal admin updates files_and_links directly
        try {
          const existingRows = await supabaseRestFetch(`/rest/v1/client_portals?slug=eq.${encodeURIComponent(slug)}&select=files_and_links&limit=1`);
          const existingMeta = (Array.isArray(existingRows) && existingRows[0] && Array.isArray(existingRows[0].files_and_links))
            ? existingRows[0].files_and_links.find(f => f && f.file_type === '_portal_meta')
            : null;
          if (existingMeta) {
            payload.files_and_links = [...payload.files_and_links, existingMeta];
          }
        } catch (err) {}
      }

      // Kickoff date (support DB column name)
      const kickoffVal = updates.kickoffDate || updates.kickoff_date || updates.kick_off_date;
      if (kickoffVal) {
        payload.kick_off_date = kickoffVal;
      }

      for (let attempt = 0; attempt < 4; attempt++) {
        try {
          await supabaseRestFetch(`/rest/v1/client_portals?slug=eq.${encodeURIComponent(slug)}`, {
            method: 'PATCH',
            body: JSON.stringify(payload)
          });
          break;
        } catch (fetchErr) {
          const msg = fetchErr.message || '';
          const match = msg.match(/Could not find the '([^']+)' column/);
          if (match && match[1] && Object.prototype.hasOwnProperty.call(payload, match[1])) {
            delete payload[match[1]];
          } else {
            throw fetchErr;
          }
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
