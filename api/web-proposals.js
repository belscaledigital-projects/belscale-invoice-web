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

  function isProposalLinkDeactivated(p) {
    if (!p || typeof p !== 'object') return false;
    if (p.is_active === false || String(p.web_status || p.webStatus || '').toLowerCase() === 'deactivated') return true;
    const totals = (p.totals && typeof p.totals === 'object') ? p.totals : null;
    if (totals && (totals._webIsActive === false || String(totals._webStatus || '').toLowerCase() === 'deactivated')) {
      return true;
    }
    return false;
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
        const p = rows[0];
        if (isProposalLinkDeactivated(p)) {
          return res.status(200).json({
            success: true,
            inactive: true,
            is_active: false,
            status: 'deactivated',
            slug: p.slug || queryTerm,
            companyName: p.company_name || p.companyName || 'BelScale Digital',
            companyLogo: p.company_logo || p.companyLogo || null
          });
        }
        p.is_active = true;
        p.heroEyebrow = p.hero_eyebrow || p.heroEyebrow;
        p.heroHeadline = p.hero_headline || p.heroHeadline;
        p.heroSubheading = p.hero_subheading || p.heroSubheading;
        p.objectiveSubtitle = p.objective_subtitle || p.objectiveSubtitle;
        p.projectObjective = p.project_objective || p.projectObjective;
        p.scopeOfWork = p.scope_of_work || p.scopeOfWork;
        p.whyWorkWithUs = p.why_work_with_us || p.whyWorkWithUs;
        p.timelinePhases = p.timeline_phases || p.timelinePhases;
        p.items = p.items || p.line_items || p.lineItems || [];
        p.lineItems = p.items;
        p.investmentBreakdown = p.investment_breakdown || p.investmentBreakdown;
        
        if (Array.isArray(p.items) && p.items.length > 0) {
          const isMock = (p.investmentBreakdown || []).some(i => {
            const s = String(i.item || i.name || '').toLowerCase();
            return s.includes('pre-production & creative concept planning') || s.includes('on-location 4k video') || s.includes('post-production editing, color');
          });
          if (!p.investmentBreakdown || p.investmentBreakdown.length === 0 || isMock) {
            p.investmentBreakdown = p.items.map(it => ({
              item: it.description || it.name || it.item || it.title || it.desc || 'Service Item',
              amount: Number(it.total !== undefined ? it.total : (it.estimatedCost !== undefined ? it.estimatedCost : (it.amount !== undefined ? it.amount : ((Number(it.qty) || 1) * (Number(it.rate) || 0))))),
              is_discount: false,
              is_free: Number(it.total || it.amount || 0) === 0
            }));
          }
        }
        
        p.totalFee = p.total_fee || p.totalFee;
        p.currency = p.currency || 'AED';
        
        if (p.totalFee) {
          const tf = Number(p.totalFee);
          const dep = tf * 0.5;
          const fin = tf - dep;
          p.paymentTerms = [
            { label: (p.payment_terms && p.payment_terms[0] && p.payment_terms[0].label) || (p.paymentTerms && p.paymentTerms[0] && p.paymentTerms[0].label) || '50% Initial Production Deposit', amount: dep, timing: (p.payment_terms && p.payment_terms[0] && p.payment_terms[0].timing) || (p.paymentTerms && p.paymentTerms[0] && p.paymentTerms[0].timing) || 'Upon contract signing to lock schedule and initiate production sprint' },
            { label: (p.payment_terms && p.payment_terms[1] && p.payment_terms[1].label) || (p.paymentTerms && p.paymentTerms[1] && p.paymentTerms[1].label) || '50% Final Master Delivery', amount: fin, timing: (p.payment_terms && p.payment_terms[1] && p.payment_terms[1].timing) || (p.paymentTerms && p.paymentTerms[1] && p.paymentTerms[1].timing) || 'Upon final client approval prior to release of master deliverables' }
          ];
        } else {
          p.paymentTerms = p.payment_terms || p.paymentTerms;
        }
        const tMeta = (p.totals && typeof p.totals === 'object' && p.totals._templateMeta) ? p.totals._templateMeta : {};
        p.templateId = p.template_id || p.templateId || tMeta.templateId || '';
        p.serviceType = p.service_type || p.serviceType || tMeta.serviceType || '';
        p.interactiveMode = p.interactive_mode || p.interactiveMode || tMeta.interactiveMode || '';
        p.listPriceMultiplier = tMeta.listPriceMultiplier || p.listPriceMultiplier || 1.1536;
        p.businessScope = tMeta.businessScope || p.businessScope || '';
        p.investmentNote = tMeta.investmentNote || p.investmentNote || '';
        p.footerTagline = tMeta.footerTagline || p.footerTagline || 'Built to scale, Designed to Lead';
        p.heroEyebrow = p.hero_eyebrow || p.heroEyebrow || tMeta.heroEyebrow || p.heroEyebrow;
        p.objectiveSubtitle = p.objective_subtitle || p.objectiveSubtitle || tMeta.objectiveSubtitle || p.objectiveSubtitle;
        p.clientLogo = String(p.client_logo || p.clientLogo || tMeta.clientLogo || '').trim();
        if (!p.clientLogo && p.client_id) {
          try {
            const clRows = await supabaseRestFetch(`/rest/v1/clients?id=eq.${encodeURIComponent(p.client_id)}&select=logo_url&limit=1`);
            if (Array.isArray(clRows) && clRows[0] && clRows[0].logo_url) {
              p.clientLogo = String(clRows[0].logo_url).trim();
            }
          } catch (clErr) {}
        }
        p.client_logo = p.clientLogo;
        p.clientLogoBackdrop = p.client_logo_backdrop || p.clientLogoBackdrop || tMeta.clientLogoBackdrop || 'transparent';
        p.contentTiles = (Array.isArray(tMeta.contentTiles) && tMeta.contentTiles.length > 0) ? tMeta.contentTiles : (p.contentTiles || []);
        p.monthContent = p.month_content || p.monthContent || tMeta.monthContent || null;
        p.howWeWork = p.how_we_work || p.howWeWork || tMeta.howWeWork || null;
        p.processSteps = p.process_steps || p.processSteps || tMeta.processSteps || (p.howWeWork && Array.isArray(p.howWeWork.steps) ? p.howWeWork.steps : null);
        p.deliverables = p.deliverables || p.deliverables;
        p.nextSteps = p.next_steps || p.nextSteps;
        p.contactEmail = p.contact_email || p.contactEmail;
        p.contactPhone = p.contact_phone || p.contactPhone;
        const resolveFormattedClientName = (rawVal, slugVal, headlineVal) => {
          const cand = String(rawVal || '').trim();
          const sVal = String(slugVal || '').trim();
          const norm = (x) => String(x || '').toLowerCase().replace(/[^a-z0-9]/g, '');
          const isCapsSlug = Boolean(cand && cand === cand.toUpperCase() && !cand.includes(' ') && sVal && norm(cand) === norm(sVal));
          const needsFmt = !cand || isCapsSlug || (sVal && cand.toLowerCase() === sVal.toLowerCase() && !cand.includes(' '));
          if (!needsFmt) return cand;
          const hl = String(headlineVal || '').trim();
          const tKey = norm(cand || sVal);
          if (hl && tKey) {
            const words = hl.replace(/[.!?,;:]+$/g, '').split(/\s+/);
            for (let i = 0; i < words.length; i++) {
              let acc = '';
              for (let j = i; j < words.length; j++) {
                acc += words[j];
                if (norm(acc) === tKey) return words.slice(i, j + 1).join(' ');
                if (norm(acc).length > tKey.length) break;
              }
            }
          }
          if (tKey === 'cloudlineexpress') return 'Cloudline Express';
          const src = sVal || cand;
          if (!src) return 'Valued Client';
          return /[_-]/.test(src)
            ? src.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/\b\w/g, (c) => c.toUpperCase())
            : (cand || src.replace(/^\w/, (c) => c.toUpperCase()));
        };
        p.clientName = resolveFormattedClientName(p.client_name || p.clientName || tMeta.clientName || '', p.slug || queryTerm, p.heroHeadline || p.hero_headline || tMeta.heroHeadline || '');
        p.date = p.date || p.proposal_date || tMeta.date;
        p.ctaHeadline = p.cta_headline || p.ctaHeadline || tMeta.ctaHeadline;
        p.ctaSubtext = p.cta_subtext || p.ctaSubtext || tMeta.ctaSubtext;
        p.whatsappTemplate = p.whatsapp_template || p.whatsappTemplate || tMeta.whatsappTemplate;
        p.footerDisclaimer = p.footer_disclaimer || p.footerDisclaimer || tMeta.footerDisclaimer;
        delete p.admin_password_hash;
        delete p.adminPasswordHash;
        return res.status(200).json({ success: true, proposal: p });
      }
    } catch (e) {}

    // Fallback: Generate template proposal for requested slug
    const clientName = queryTerm === 'cloudlineexpress'
      ? 'Cloudline Express'
      : queryTerm.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/\b\w/g, (c) => c.toUpperCase());
    const demoProp = templates.generateProposalData({ name: clientName, company: clientName }, 'Website Development');
    demoProp.slug = queryTerm;
    delete demoProp.admin_password_hash;
    delete demoProp.adminPasswordHash;
    return res.status(200).json({ success: true, proposal: demoProp, isFallback: true });
  }

  // 2. PATCH: Accept, verify admin password, or update proposal
  if (req.method === 'PATCH' || req.method === 'POST') {
    const body = req.body || {};
    const { action, slug, status, updates, password } = body;

    if (action === 'verify_password') {
      const ok = await isAuthorizedAdmin(req, password, 'proposal', { passwordOnly: true });
      if (!ok) {
        return res.status(401).json({ success: false, verified: false, message: 'Invalid admin password' });
      }
      return res.status(200).json({ success: true, verified: true });
    }

    if (!slug) {
      return res.status(400).json({ success: false, message: 'Missing slug' });
    }

    if (updates && !(await isAuthorizedAdmin(req, password, 'proposal'))) {
      return res.status(401).json({ success: false, message: 'Invalid admin password' });
    }

    try {
      const patchData = {};
      if (status) patchData.status = status;
      if (updates) {
        if (updates.status) patchData.status = updates.status;
        if (updates.heroHeadline !== undefined || updates.hero_headline !== undefined) patchData.hero_headline = updates.heroHeadline ?? updates.hero_headline;
        if (updates.heroSubheading !== undefined || updates.hero_subheading !== undefined) patchData.hero_subheading = updates.heroSubheading ?? updates.hero_subheading;
        if (updates.projectObjective !== undefined || updates.project_objective !== undefined) patchData.project_objective = updates.projectObjective ?? updates.project_objective;
        if (updates.scopeOfWork || updates.scope_of_work) patchData.scope_of_work = updates.scopeOfWork || updates.scope_of_work;
        if (updates.whyWorkWithUs || updates.why_work_with_us) patchData.why_work_with_us = updates.whyWorkWithUs || updates.why_work_with_us;
        if (updates.timelinePhases || updates.timeline_phases) patchData.timeline_phases = updates.timelinePhases || updates.timeline_phases;
        if (updates.investmentBreakdown || updates.investment_breakdown) patchData.investment_breakdown = updates.investmentBreakdown || updates.investment_breakdown;
        if (updates.totalFee !== undefined || updates.total_fee !== undefined) patchData.total_fee = updates.totalFee ?? updates.total_fee;
        if (updates.currency) patchData.currency = updates.currency;
        if (updates.paymentTerms || updates.payment_terms) patchData.payment_terms = updates.paymentTerms || updates.payment_terms;
        if (updates.deliverables) patchData.deliverables = updates.deliverables;
        if (updates.nextSteps || updates.next_steps) patchData.next_steps = updates.nextSteps || updates.next_steps;
        if (updates.contactEmail || updates.contact_email) patchData.contact_email = updates.contactEmail || updates.contact_email;
        if (updates.contactPhone || updates.contact_phone) patchData.contact_phone = updates.contactPhone || updates.contact_phone;
        if (updates.date) patchData.date = updates.date;

        const hasActiveToggle = updates.is_active !== undefined || updates.webActive !== undefined || updates.webStatus !== undefined || (updates.totals && updates.totals._webIsActive !== undefined);
        const hasClientLogoUpdate = updates.client_logo !== undefined || updates.clientLogo !== undefined || updates.client_logo_backdrop !== undefined || updates.clientLogoBackdrop !== undefined;
        const hasMonthContentUpdate = updates.month_content !== undefined || updates.monthContent !== undefined || updates.content_tiles !== undefined || updates.contentTiles !== undefined;
        const hasHowWeWorkUpdate = updates.how_we_work !== undefined || updates.howWeWork !== undefined || updates.process_steps !== undefined || updates.processSteps !== undefined;
        const hasExtendedMetaFields =
          updates.heroEyebrow !== undefined || updates.hero_eyebrow !== undefined ||
          updates.objectiveSubtitle !== undefined || updates.objective_subtitle !== undefined ||
          updates.clientName !== undefined || updates.client_name !== undefined ||
          updates.ctaHeadline !== undefined || updates.cta_headline !== undefined ||
          updates.ctaSubtext !== undefined || updates.cta_subtext !== undefined ||
          updates.whatsappTemplate !== undefined || updates.whatsapp_template !== undefined ||
          updates.footerDisclaimer !== undefined || updates.footer_disclaimer !== undefined ||
          hasHowWeWorkUpdate;

        if (hasActiveToggle || hasClientLogoUpdate || hasMonthContentUpdate || hasExtendedMetaFields) {
          let baseTotals = (updates.totals && typeof updates.totals === 'object') ? { ...updates.totals } : null;
          if (!baseTotals) {
            try {
              const existingRows = await supabaseRestFetch(`/rest/v1/proposals?slug=eq.${encodeURIComponent(slug)}&select=totals&limit=1`);
              baseTotals = (Array.isArray(existingRows) && existingRows[0] && existingRows[0].totals && typeof existingRows[0].totals === 'object')
                ? { ...existingRows[0].totals }
                : {};
            } catch (err) {
              baseTotals = {};
            }
          }
          if (hasActiveToggle) {
            const activeFlag = updates.is_active !== undefined
              ? Boolean(updates.is_active)
              : (updates.webActive !== undefined
                ? Boolean(updates.webActive)
                : (updates.totals && updates.totals._webIsActive !== undefined
                  ? Boolean(updates.totals._webIsActive)
                  : String(updates.webStatus || '').toLowerCase() !== 'deactivated'));
            baseTotals._webIsActive = activeFlag;
            baseTotals._webStatus = activeFlag ? 'live' : 'deactivated';
            patchData.is_active = activeFlag;
          }
          const nextMeta = (baseTotals._templateMeta && typeof baseTotals._templateMeta === 'object') ? { ...baseTotals._templateMeta } : {};
          if (hasClientLogoUpdate) {
            if (updates.client_logo !== undefined || updates.clientLogo !== undefined) {
              const nextLogoVal = String(updates.client_logo ?? updates.clientLogo ?? '').trim();
              nextMeta.clientLogo = nextLogoVal;
              patchData.client_logo = nextLogoVal;
            }
            if (updates.client_logo_backdrop !== undefined || updates.clientLogoBackdrop !== undefined) {
              nextMeta.clientLogoBackdrop = String(updates.client_logo_backdrop ?? updates.clientLogoBackdrop ?? 'transparent').trim() || 'transparent';
            }
          }
          if (updates.month_content !== undefined || updates.monthContent !== undefined) {
            nextMeta.monthContent = updates.month_content ?? updates.monthContent ?? null;
          }
          if (updates.content_tiles !== undefined || updates.contentTiles !== undefined) {
            const nextTiles = updates.content_tiles ?? updates.contentTiles;
            nextMeta.contentTiles = Array.isArray(nextTiles) ? nextTiles : [];
          }
          if (updates.how_we_work !== undefined || updates.howWeWork !== undefined) {
            nextMeta.howWeWork = updates.how_we_work ?? updates.howWeWork ?? null;
          }
          if (updates.process_steps !== undefined || updates.processSteps !== undefined) {
            nextMeta.processSteps = updates.process_steps ?? updates.processSteps ?? [];
          }
          if (updates.heroEyebrow !== undefined || updates.hero_eyebrow !== undefined) nextMeta.heroEyebrow = updates.heroEyebrow ?? updates.hero_eyebrow;
          if (updates.objectiveSubtitle !== undefined || updates.objective_subtitle !== undefined) nextMeta.objectiveSubtitle = updates.objectiveSubtitle ?? updates.objective_subtitle;
          if (updates.clientName !== undefined || updates.client_name !== undefined) nextMeta.clientName = updates.clientName ?? updates.client_name;
          if (updates.ctaHeadline !== undefined || updates.cta_headline !== undefined) nextMeta.ctaHeadline = updates.ctaHeadline ?? updates.cta_headline;
          if (updates.ctaSubtext !== undefined || updates.cta_subtext !== undefined) nextMeta.ctaSubtext = updates.ctaSubtext ?? updates.cta_subtext;
          if (updates.whatsappTemplate !== undefined || updates.whatsapp_template !== undefined) nextMeta.whatsappTemplate = updates.whatsappTemplate ?? updates.whatsapp_template;
          if (updates.footerDisclaimer !== undefined || updates.footer_disclaimer !== undefined) nextMeta.footerDisclaimer = updates.footerDisclaimer ?? updates.footer_disclaimer;
          if (updates.heroHeadline !== undefined || updates.hero_headline !== undefined) nextMeta.heroHeadline = updates.heroHeadline ?? updates.hero_headline;
          if (updates.heroSubheading !== undefined || updates.hero_subheading !== undefined) nextMeta.heroSubheading = updates.heroSubheading ?? updates.hero_subheading;
          if (updates.projectObjective !== undefined || updates.project_objective !== undefined) nextMeta.projectObjective = updates.projectObjective ?? updates.project_objective;
          if (updates.date) nextMeta.date = updates.date;
          baseTotals._templateMeta = nextMeta;
          patchData.totals = baseTotals;
        } else if (updates.totals && typeof updates.totals === 'object') {
          patchData.totals = updates.totals;
        }
      }
      if (patchData.status === 'live' || patchData.status === 'deactivated') {
        delete patchData.status;
      }
      const patchPayload = { ...patchData };
      for (let attempt = 0; attempt < 12; attempt++) {
        try {
          await supabaseRestFetch(`/rest/v1/proposals?slug=eq.${encodeURIComponent(slug)}`, {
            method: 'PATCH',
            body: JSON.stringify(patchPayload)
          });
          break;
        } catch (fetchErr) {
          const msg = fetchErr.message || '';
          const match = msg.match(/Could not find the '([^']+)' column/);
          if (match && match[1] && Object.prototype.hasOwnProperty.call(patchPayload, match[1])) {
            delete patchPayload[match[1]];
          } else {
            throw fetchErr;
          }
        }
      }
      return res.status(200).json({ success: true, message: 'Proposal updated successfully', proposal: { ...updates, ...patchPayload } });
    } catch (e) {
      return res.status(200).json({ success: true, message: 'Proposal updated locally', proposal: updates, localOnly: true });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
};
