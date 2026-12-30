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

  function extractPortalMetaObj(files) {
    if (!Array.isArray(files)) return {};
    const meta = files.find(f => f && f.file_type === '_portal_meta');
    return (meta && typeof meta === 'object') ? meta : {};
  }

  function extractClientLogoFromPortalMeta(files) {
    const meta = extractPortalMetaObj(files);
    return (meta && meta.client_logo) ? String(meta.client_logo).trim() : '';
  }

  function extractCompanyLogoFromSettingsRow(row) {
    if (!row || typeof row !== 'object') return '';
    const direct = row.company_logo || row.companyLogo || row.logo_url || row.logoUrl;
    if (direct && String(direct).trim()) return String(direct).trim();
    const rawReminder = String(row.email_template_reminder || '');
    const m = rawReminder.match(/<!--COMPLOGO:([A-Za-z0-9+/=]+)-->/);
    if (m && m[1]) {
      try {
        const decoded = Buffer.from(m[1], 'base64').toString('utf8');
        const cleaned = decodeURIComponent(decoded);
        if (cleaned && cleaned.trim()) return cleaned.trim();
      } catch (e) {}
    }
    return '';
  }

  function formatPortalClientDisplayName(rawVal, slugVal, titleVal) {
    const cand = String(rawVal || '').trim();
    const sVal = String(slugVal || '').trim();
    const norm = (x) => String(x || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const titlePrefix = String(titleVal || '').split(/\s*[—\-–]\s*/)[0].trim();
    if (cand && !(cand === cand.toUpperCase() && !cand.includes(' ') && norm(cand) === norm(sVal) && titlePrefix && titlePrefix.includes(' '))) {
      return cand;
    }
    if (titlePrefix && norm(titlePrefix) === norm(sVal || cand) && titlePrefix.includes(' ')) {
      return titlePrefix;
    }
    const key = norm(cand || sVal);
    if (key === 'cloudlineexpress') return 'Cloudline Express';
    if (cand) return cand;
    const src = sVal || 'Client';
    return /[_-]/.test(src)
      ? src.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/\b\w/g, (c) => c.toUpperCase())
      : src.replace(/^\w/, (c) => c.toUpperCase());
  }

  async function hydrateExtendedPortalFields(portal, queryTerm, includeDbExtras = true) {
    const rawFiles = Array.isArray(portal.files_and_links)
      ? portal.files_and_links
      : (Array.isArray(portal.filesAndLinks) ? portal.filesAndLinks : []);
    const meta = extractPortalMetaObj(rawFiles);
    portal.is_active = true;
    portal.overallStatus = portal.overall_status || portal.overallStatus || 'In Progress';
    portal.currentStage = portal.current_stage || portal.currentStage || 'Monthly Cycle';
    portal.dayProgress = portal.day_progress || portal.dayProgress || '';
    portal.deliverablesList = portal.deliverables_list || portal.deliverablesList || [];
    portal.tasksChecklist = portal.tasks_checklist || portal.tasksChecklist || [];
    portal.timelineSteps = portal.timeline_steps || portal.timelineSteps || [];
    portal.filesAndLinks = stripInternalPortalMetaFiles(rawFiles) || [];
    portal.files_and_links = portal.filesAndLinks;
    portal.clientLogo = String(portal.client_logo || portal.clientLogo || meta.client_logo || '').trim();
    portal.companyLogo = String(portal.company_logo || portal.companyLogo || meta.company_logo || '').trim();
    portal.companyName = String(portal.company_name || portal.companyName || meta.company_name || 'BelScale Digital').trim() || 'BelScale Digital';
    portal.projectTitle = portal.project_title || portal.projectTitle;
    portal.clientName = formatPortalClientDisplayName(
      portal.client_name || portal.clientName || meta.client_name || '',
      portal.slug || queryTerm,
      portal.projectTitle
    );
    portal.activeMonth = meta.activeMonth || portal.activeMonth || new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    portal.currency = meta.currency || portal.currency || 'AED';
    portal.services = Array.isArray(meta.services) ? meta.services : (Array.isArray(portal.services) ? portal.services : null);
    portal.servicesData = (meta.servicesData && typeof meta.servicesData === 'object') ? meta.servicesData : ((portal.servicesData && typeof portal.servicesData === 'object') ? portal.servicesData : null);
    portal.activeServiceId = meta.activeServiceId || portal.activeServiceId || '';
    portal.reviewItems = Array.isArray(meta.reviewItems) ? meta.reviewItems : (Array.isArray(portal.reviewItems) ? portal.reviewItems : null);
    portal.calendarTiles = Array.isArray(meta.calendarTiles) ? meta.calendarTiles : (Array.isArray(portal.calendarTiles) ? portal.calendarTiles : null);
    portal.adsReport = Array.isArray(meta.adsReport) ? meta.adsReport : (Array.isArray(portal.adsReport) ? portal.adsReport : []);
    const mergedGlobalReports = [];
    const seenRepKeys = new Set();
    const pushGlobalRep = (arr) => {
      if (!Array.isArray(arr)) return;
      arr.forEach((rep) => {
        if (!rep || typeof rep !== 'object') return;
        const key = String(rep.id || rep.title || JSON.stringify(rep)).toLowerCase();
        if (!seenRepKeys.has(key)) {
          seenRepKeys.add(key);
          mergedGlobalReports.push(rep);
        }
      });
    };
    pushGlobalRep(meta.reports);
    pushGlobalRep(portal.reports);
    if (portal.servicesData && typeof portal.servicesData === 'object') {
      Object.values(portal.servicesData).forEach((b) => {
        if (b && typeof b === 'object') pushGlobalRep(b.reports);
      });
    }
    portal.reports = mergedGlobalReports;
    const mergedGlobalInvoices = [];
    const seenInvKeys = new Set();
    const pushGlobalInv = (arr) => {
      if (!Array.isArray(arr)) return;
      arr.forEach((inv) => {
        if (!inv || typeof inv !== 'object') return;
        const key = String(inv.id || inv.number || JSON.stringify(inv)).toLowerCase();
        if (!seenInvKeys.has(key)) {
          seenInvKeys.add(key);
          mergedGlobalInvoices.push(inv);
        }
      });
    };
    pushGlobalInv(meta.portalInvoices);
    pushGlobalInv(meta.invoices);
    pushGlobalInv(portal.portalInvoices);
    pushGlobalInv(portal.invoices);
    if (portal.servicesData && typeof portal.servicesData === 'object') {
      Object.values(portal.servicesData).forEach((b) => {
        if (b && typeof b === 'object') {
          pushGlobalInv(b.portalInvoices);
          pushGlobalInv(b.invoices);
        }
      });
    }
    portal.portalInvoices = mergedGlobalInvoices;
    portal.invoices = mergedGlobalInvoices;
    portal.clientRequests = Array.isArray(meta.clientRequests) ? meta.clientRequests : (Array.isArray(portal.clientRequests) ? portal.clientRequests : []);
    portal.uploadedFiles = Array.isArray(meta.uploadedFiles) ? meta.uploadedFiles : (Array.isArray(portal.uploadedFiles) ? portal.uploadedFiles : []);

    if (includeDbExtras) {
      if ((!portal.clientLogo || !portal.clientName) && portal.client_id) {
        try {
          const clRows = await supabaseRestFetch(`/rest/v1/clients?id=eq.${encodeURIComponent(portal.client_id)}&select=name,company,logo_url&limit=1`);
          if (Array.isArray(clRows) && clRows[0]) {
            if (!portal.clientLogo && clRows[0].logo_url) portal.clientLogo = String(clRows[0].logo_url).trim();
            const cDisplay = (clRows[0].company || clRows[0].name || '').trim();
            if (cDisplay) portal.clientName = cDisplay;
          }
        } catch (clErr) {}
      }
      if (!portal.companyLogo) {
        try {
          const filter = portal.user_id ? `user_id=eq.${encodeURIComponent(portal.user_id)}&` : '';
          const stRows = await supabaseRestFetch(`/rest/v1/settings?${filter}select=company_name,company_logo,email_template_reminder&limit=1`);
          if (Array.isArray(stRows) && stRows[0]) {
            const stLogo = extractCompanyLogoFromSettingsRow(stRows[0]);
            if (stLogo) portal.companyLogo = stLogo;
            if (stRows[0].company_name && String(stRows[0].company_name).trim() && String(stRows[0].company_name).trim() !== 'Belscale Billing') {
              portal.companyName = String(stRows[0].company_name).trim();
            }
          }
        } catch (stErr) {}
      }
      if (portal.client_id) {
        try {
          const invRows = await supabaseRestFetch(`/rest/v1/invoices?client_id=eq.${encodeURIComponent(portal.client_id)}&select=id,number,date,due_date,currency,status,totals&order=date.desc&limit=20`);
          if (Array.isArray(invRows) && invRows.length > 0) {
            portal.linkedInvoices = invRows.map(inv => ({
              id: inv.id,
              number: inv.number,
              date: inv.date,
              dueDate: inv.due_date,
              currency: inv.currency || portal.currency || 'AED',
              amount: Number(inv.totals && inv.totals.total) || 0,
              status: inv.status || 'UNPAID',
              url: ''
            }));
          }
        } catch (invErr) {}
      }
    }

    portal.client_logo = portal.clientLogo;
    portal.company_logo = portal.companyLogo;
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
    return portal;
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
      const rows = await supabaseRestFetch(`/rest/v1/client_portals?or=(slug.ilike.${encodeURIComponent(queryTerm)},id.eq.${encodeURIComponent(queryTerm)})&limit=1`);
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
        await hydrateExtendedPortalFields(portal, queryTerm, true);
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
          await hydrateExtendedPortalFields(portal, queryTerm, false);
          return res.status(200).json({ success: true, portal });
        }
      } catch (e) {}
    }

    // Fallback: Generate demo data based on slug (e.g. 'vcode' -> VCODE)
    const clientName = formatPortalClientDisplayName('', queryTerm, '');
    const demoPortal = templates.generatePortalData({ name: clientName, company: clientName }, 'digital-marketing');
    demoPortal.slug = queryTerm;
    demoPortal.tasksChecklist = demoPortal.tasksChecklist || [];
    try {
      const stRows = await supabaseRestFetch(`/rest/v1/settings?select=company_name,company_logo,email_template_reminder&limit=1`);
      if (Array.isArray(stRows) && stRows[0]) {
        const stLogo = extractCompanyLogoFromSettingsRow(stRows[0]);
        if (stLogo) demoPortal.companyLogo = stLogo;
        if (stRows[0].company_name && String(stRows[0].company_name).trim() && String(stRows[0].company_name).trim() !== 'Belscale Billing') {
          demoPortal.companyName = String(stRows[0].company_name).trim();
        }
      }
    } catch (e) {}
    delete demoPortal.admin_password_hash;
    delete demoPortal.adminPasswordHash;
    return res.status(200).json({ success: true, portal: demoPortal, isFallback: true });
  }

  // 2. PATCH / POST: Verify admin password, handle client interactive actions, or update portal (admin updates)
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

    // Safe public client interactive actions (approve/comment on post or reel, send request, upload file)
    if (action === 'client_action') {
      if (!slug) {
        return res.status(400).json({ success: false, message: 'Missing slug parameter' });
      }
      const { subAction } = body;
      const allowedSubActions = new Set(['approve_review', 'comment_review', 'submit_request', 'upload_file']);
      if (!allowedSubActions.has(subAction)) {
        return res.status(400).json({ success: false, message: 'Invalid client action' });
      }

      try {
        const rows = await supabaseRestFetch(`/rest/v1/client_portals?slug=ilike.${encodeURIComponent(slug.trim())}&limit=1`);
        if (!Array.isArray(rows) || rows.length === 0) {
          return res.status(404).json({ success: false, message: 'Portal record not found in database yet', localOnly: true });
        }
        const existing = rows[0];
        if (isPortalLinkDeactivated(existing)) {
          return res.status(403).json({ success: false, message: 'This portal link is temporarily inactive.' });
        }

        const baseFiles = Array.isArray(existing.files_and_links) ? [...existing.files_and_links] : [];
        const prevMeta = { ...extractPortalMetaObj(baseFiles) };
        const cleanedFiles = baseFiles.filter(f => f && f.file_type !== '_portal_meta');
        const nowIso = new Date().toISOString();

        if (subAction === 'approve_review' || subAction === 'comment_review') {
          const itemId = String(body.itemId || '').trim();
          const serviceId = String(body.serviceId || '').trim();
          let updatedTarget = null;
          let activeServiceBucket = null;

          if (serviceId) {
            if (!prevMeta.servicesData || typeof prevMeta.servicesData !== 'object') prevMeta.servicesData = {};
            if (!prevMeta.servicesData[serviceId] || typeof prevMeta.servicesData[serviceId] !== 'object') {
              prevMeta.servicesData[serviceId] = {};
            }
            const svcBucket = { ...prevMeta.servicesData[serviceId] };
            const svcReviews = Array.isArray(svcBucket.reviewItems)
              ? [...svcBucket.reviewItems]
              : (Array.isArray(body.fallbackReviewItems) ? [...body.fallbackReviewItems] : []);
            const svcIdx = svcReviews.findIndex(it => it && String(it.id) === itemId);
            if (svcIdx >= 0) {
              const item = { ...svcReviews[svcIdx] };
              if (subAction === 'approve_review') {
                item.status = 'Approved';
                item.approvedAt = nowIso;
              } else {
                const commentText = String(body.comment || '').trim();
                if (!commentText) {
                  return res.status(400).json({ success: false, message: 'Comment text is required' });
                }
                const nextComments = Array.isArray(item.comments) ? [...item.comments] : [];
                nextComments.push({
                  id: 'cmt-' + Date.now(),
                  author: 'Client',
                  text: commentText.slice(0, 2000),
                  createdAt: nowIso
                });
                item.comments = nextComments;
                item.status = 'Changes requested';
              }
              svcReviews[svcIdx] = item;
              svcBucket.reviewItems = svcReviews;
              if (Array.isArray(svcBucket.calendarTiles) && item.code) {
                svcBucket.calendarTiles = svcBucket.calendarTiles.map(tl =>
                  (tl && String(tl.code).toUpperCase() === String(item.code).toUpperCase())
                    ? { ...tl, status: item.status === 'Approved' ? 'Approved' : 'In Review' }
                    : tl
                );
              }
              prevMeta.servicesData[serviceId] = svcBucket;
              activeServiceBucket = svcBucket;
              updatedTarget = item;
            }
          }

          const currentReview = Array.isArray(prevMeta.reviewItems)
            ? [...prevMeta.reviewItems]
            : (!serviceId && Array.isArray(body.fallbackReviewItems) ? [...body.fallbackReviewItems] : []);
          const idx = currentReview.findIndex(it => it && String(it.id) === itemId);
          if (idx >= 0) {
            const item = { ...currentReview[idx] };
            if (subAction === 'approve_review') {
              item.status = 'Approved';
              item.approvedAt = nowIso;
            } else {
              const commentText = String(body.comment || '').trim();
              if (!commentText) {
                return res.status(400).json({ success: false, message: 'Comment text is required' });
              }
              const nextComments = Array.isArray(item.comments) ? [...item.comments] : [];
              nextComments.push({
                id: 'cmt-' + Date.now(),
                author: 'Client',
                text: commentText.slice(0, 2000),
                createdAt: nowIso
              });
              item.comments = nextComments;
              item.status = 'Changes Requested';
            }
            currentReview[idx] = item;
            prevMeta.reviewItems = currentReview;
            if (Array.isArray(prevMeta.calendarTiles) && item.code) {
              prevMeta.calendarTiles = prevMeta.calendarTiles.map(tl =>
                (tl && String(tl.code).toUpperCase() === String(item.code).toUpperCase())
                  ? { ...tl, status: item.status === 'Approved' ? 'Approved' : 'In Review' }
                  : tl
              );
            }
            updatedTarget = updatedTarget || item;
          }

          if (!updatedTarget) {
            return res.status(400).json({ success: false, message: 'Review item not found' });
          }

          if (activeServiceBucket && (!prevMeta.activeServiceId || prevMeta.activeServiceId === serviceId)) {
            prevMeta.reviewItems = activeServiceBucket.reviewItems;
            if (Array.isArray(activeServiceBucket.calendarTiles)) prevMeta.calendarTiles = activeServiceBucket.calendarTiles;
          }
        } else if (subAction === 'submit_request') {
          const reqTitle = String(body.title || '').trim();
          const reqMsg = String(body.message || '').trim();
          const reqType = String(body.requestType || 'General').trim();
          if (!reqTitle || !reqMsg) {
            return res.status(400).json({ success: false, message: 'Request title and message are required' });
          }
          const prevReqs = Array.isArray(prevMeta.clientRequests) ? [...prevMeta.clientRequests] : [];
          prevReqs.unshift({
            id: 'req-' + Date.now(),
            requestType: reqType.slice(0, 80),
            title: reqTitle.slice(0, 200),
            message: reqMsg.slice(0, 3000),
            status: 'Open',
            createdAt: nowIso
          });
          prevMeta.clientRequests = prevReqs.slice(0, 100);
        } else if (subAction === 'upload_file') {
          const fObj = body.file && typeof body.file === 'object' ? body.file : null;
          if (!fObj || !fObj.name) {
            return res.status(400).json({ success: false, message: 'Invalid file metadata' });
          }
          const safeDataUrl = (fObj.dataUrl && String(fObj.dataUrl).length <= 2400000) ? String(fObj.dataUrl) : '';
          const prevUploads = Array.isArray(prevMeta.uploadedFiles) ? [...prevMeta.uploadedFiles] : [];
          prevUploads.unshift({
            id: String(fObj.id || ('uf-' + Date.now())),
            name: String(fObj.name).slice(0, 200),
            size: Math.max(0, Number(fObj.size) || 0),
            type: String(fObj.type || 'application/octet-stream').slice(0, 120),
            uploadedAt: fObj.uploadedAt || nowIso,
            dataUrl: safeDataUrl
          });
          prevMeta.uploadedFiles = prevUploads.slice(0, 60);
        }

        prevMeta.file_type = '_portal_meta';
        prevMeta.updated_at = nowIso;
        const nextFiles = [...cleanedFiles, prevMeta];

        await supabaseRestFetch(`/rest/v1/client_portals?slug=eq.${encodeURIComponent(existing.slug)}`, {
          method: 'PATCH',
          body: JSON.stringify({
            files_and_links: nextFiles,
            updated_at: nowIso
          })
        });

        return res.status(200).json({
          success: true,
          serviceId: body.serviceId || '',
          servicesData: prevMeta.servicesData || null,
          reviewItems: prevMeta.reviewItems || null,
          calendarTiles: prevMeta.calendarTiles || null,
          clientRequests: prevMeta.clientRequests || [],
          uploadedFiles: prevMeta.uploadedFiles || []
        });
      } catch (clientErr) {
        return res.status(200).json({ success: false, message: clientErr.message || 'Could not persist client action', localOnly: true });
      }
    }

    // Check admin password or authenticated Dashboard JWT
    if (!(await isAuthorizedAdmin(req, password, 'portal'))) {
      return res.status(401).json({ success: false, message: 'Invalid admin password' });
    }

    if (!slug) {
      return res.status(400).json({ success: false, message: 'Missing slug parameter' });
    }

    // Admin preview image or portal document upload to Supabase Storage
    if (action === 'upload_review_media' || action === 'upload_portal_document' || action === 'upload_portal_report') {
      try {
        const key = SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY;
        const bucketId = action === 'upload_portal_document'
          ? 'portal-documents'
          : (action === 'upload_portal_report' ? 'portal-reports' : 'portal-previews');
        const cleanSlug = String(slug).trim().toLowerCase().replace(/[^a-z0-9_-]/g, '') || 'portal';
        const cleanItemId = String(body.itemId || body.docId || 'item').trim().replace(/[^a-zA-Z0-9_-]/g, '') || 'item';
        const rawBase64 = String(body.base64Data || '').replace(/^data:[^;]+;base64,/i, '');
        if (!rawBase64) {
          return res.status(400).json({ success: false, message: 'Missing file data' });
        }
        const isDocLike = action === 'upload_portal_document' || action === 'upload_portal_report';
        const rawName = String(body.filename || (isDocLike ? 'document.pdf' : 'preview.webp')).trim();
        const extMatch = rawName.match(/\.([a-zA-Z0-9]+)$/);
        let contentType = String(body.contentType || '').trim();
        const ext = extMatch
          ? extMatch[1].toLowerCase()
          : (contentType.includes('pdf') ? 'pdf' : (contentType.includes('html') ? 'html' : (contentType.includes('png') ? 'png' : (contentType.includes('webp') ? 'webp' : 'jpg'))));
        if (!contentType) {
          contentType = ext === 'pdf' ? 'application/pdf' : (ext === 'html' ? 'text/html' : (ext === 'png' ? 'image/png' : (ext === 'webp' ? 'image/webp' : 'image/jpeg')));
        }
        const objectPath = `${cleanSlug}/${cleanItemId}-${Date.now()}.${ext}`;

        // Ensure public bucket exists (ignore 409 already exists)
        try {
          await fetch(`${SUPABASE_URL}/storage/v1/bucket`, {
            method: 'POST',
            headers: {
              apikey: key,
              Authorization: `Bearer ${key}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ id: bucketId, name: bucketId, public: true })
          });
        } catch (bucketErr) {}

        const binBuffer = Buffer.from(rawBase64, 'base64');
        const upRes = await fetch(`${SUPABASE_URL}/storage/v1/object/${bucketId}/${objectPath}`, {
          method: 'POST',
          headers: {
            apikey: key,
            Authorization: `Bearer ${key}`,
            'Content-Type': contentType,
            'x-upsert': 'true'
          },
          body: binBuffer
        });

        if (!upRes.ok) {
          const errText = await upRes.text().catch(() => '');
          return res.status(500).json({ success: false, message: `Storage upload failed (${upRes.status}): ${errText}` });
        }
        const publicUrl = `${SUPABASE_URL}/storage/v1/object/public/${bucketId}/${objectPath}`;
        return res.status(200).json({ success: true, publicUrl, fileName: rawName });
      } catch (upErr) {
        return res.status(500).json({ success: false, message: upErr.message || 'File upload failed' });
      }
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
      if (updates.subtitle !== undefined) payload.subtitle = updates.subtitle;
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
      const hasExtendedMeta =
        updates.company_logo !== undefined || updates.companyLogo !== undefined ||
        updates.client_name !== undefined || updates.clientName !== undefined ||
        updates.activeMonth !== undefined ||
        updates.currency !== undefined ||
        updates.services !== undefined ||
        updates.servicesData !== undefined ||
        updates.activeServiceId !== undefined ||
        updates.reviewItems !== undefined ||
        updates.calendarTiles !== undefined ||
        updates.adsReport !== undefined ||
        updates.reports !== undefined ||
        updates.portalInvoices !== undefined ||
        updates.clientRequests !== undefined ||
        updates.uploadedFiles !== undefined;

      if (hasActiveUpdate || hasClientLogoUpdate || hasExtendedMeta || Array.isArray(payload.files_and_links)) {
        let baseFiles = Array.isArray(payload.files_and_links) ? [...payload.files_and_links] : null;
        let dbPrevMeta = {};
        try {
          const existingRows = await supabaseRestFetch(`/rest/v1/client_portals?slug=eq.${encodeURIComponent(slug)}&select=files_and_links&limit=1`);
          const dbFiles = (Array.isArray(existingRows) && existingRows[0] && Array.isArray(existingRows[0].files_and_links))
            ? existingRows[0].files_and_links
            : [];
          dbPrevMeta = extractPortalMetaObj(dbFiles);
          if (!baseFiles) baseFiles = [...dbFiles];
        } catch (err) {
          if (!baseFiles) baseFiles = [];
        }
        const prevMeta = { ...dbPrevMeta, ...extractPortalMetaObj(baseFiles) };
        const nextActive = hasActiveUpdate
          ? (updates.is_active !== undefined ? Boolean(updates.is_active) : String(updates.portalStatus || '').toLowerCase() !== 'deactivated')
          : (prevMeta.is_active !== false);
        const nextClientLogo = hasClientLogoUpdate
          ? String(updates.client_logo ?? updates.clientLogo ?? '').trim()
          : String(prevMeta.client_logo || '').trim();
        if (hasActiveUpdate) payload.is_active = nextActive;

        const nextMeta = {
          ...prevMeta,
          file_type: '_portal_meta',
          is_active: nextActive,
          status: nextActive ? 'live' : 'deactivated',
          client_logo: nextClientLogo,
          updated_at: new Date().toISOString()
        };
        if (updates.company_logo !== undefined || updates.companyLogo !== undefined) {
          nextMeta.company_logo = String(updates.company_logo ?? updates.companyLogo ?? '').trim();
        }
        if (updates.client_name !== undefined || updates.clientName !== undefined) {
          nextMeta.client_name = String(updates.client_name ?? updates.clientName ?? '').trim();
        }
        if (updates.activeMonth !== undefined) nextMeta.activeMonth = updates.activeMonth;
        if (updates.currency !== undefined) nextMeta.currency = updates.currency;
        if (updates.services !== undefined) nextMeta.services = updates.services;
        if (updates.servicesData !== undefined) {
          const cleanedSvcData = {};
          if (updates.servicesData && typeof updates.servicesData === 'object') {
            Object.entries(updates.servicesData).forEach(([sid, bucket]) => {
              if (bucket && typeof bucket === 'object') {
                const { invoices: _dropInv, portalInvoices: _dropPInv, reports: _dropRep, ...rest } = bucket;
                cleanedSvcData[sid] = rest;
              }
            });
          }
          nextMeta.servicesData = cleanedSvcData;
        }
        if (updates.activeServiceId !== undefined) nextMeta.activeServiceId = updates.activeServiceId;
        if (updates.reviewItems !== undefined) nextMeta.reviewItems = updates.reviewItems;
        if (updates.calendarTiles !== undefined) nextMeta.calendarTiles = updates.calendarTiles;
        if (updates.adsReport !== undefined) nextMeta.adsReport = updates.adsReport;
        if (updates.reports !== undefined) nextMeta.reports = updates.reports;
        if (updates.portalInvoices !== undefined || updates.invoices !== undefined) {
          nextMeta.portalInvoices = updates.portalInvoices !== undefined ? updates.portalInvoices : updates.invoices;
        }
        if (updates.clientRequests !== undefined) nextMeta.clientRequests = updates.clientRequests;
        if (updates.uploadedFiles !== undefined) nextMeta.uploadedFiles = updates.uploadedFiles;

        const cleaned = baseFiles.filter(f => f && f.file_type !== '_portal_meta');
        cleaned.push(nextMeta);
        payload.files_and_links = cleaned;
      }

      // Kickoff date (support DB column name)
      const kickoffVal = updates.kickoffDate || updates.kickoff_date || updates.kick_off_date;
      if (kickoffVal) {
        payload.kick_off_date = kickoffVal;
      }

      let patchedRows = null;
      for (let attempt = 0; attempt < 6; attempt++) {
        try {
          patchedRows = await supabaseRestFetch(`/rest/v1/client_portals?slug=eq.${encodeURIComponent(slug)}`, {
            method: 'PATCH',
            headers: { Prefer: 'return=representation' },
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

      if (Array.isArray(patchedRows) && patchedRows.length === 0) {
        const cleanSlug = String(slug).trim().toLowerCase();
        const insertPayload = {
          id: `portal-${cleanSlug}`,
          slug: cleanSlug,
          project_title: payload.project_title || `${updates.clientName || updates.client_name || cleanSlug} — Social Media Management`,
          subtitle: payload.subtitle || '',
          deliverables_list: payload.deliverables_list || [],
          timeline_steps: payload.timeline_steps || [],
          payments: payload.payments || [],
          files_and_links: payload.files_and_links || [],
          ...payload
        };
        for (let attempt = 0; attempt < 6; attempt++) {
          try {
            await supabaseRestFetch(`/rest/v1/client_portals?on_conflict=slug`, {
              method: 'POST',
              headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
              body: JSON.stringify(insertPayload)
            });
            break;
          } catch (insErr) {
            const msg = insErr.message || '';
            const match = msg.match(/Could not find the '([^']+)' column/);
            if (match && match[1] && Object.prototype.hasOwnProperty.call(insertPayload, match[1])) {
              delete insertPayload[match[1]];
            } else {
              throw insErr;
            }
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
