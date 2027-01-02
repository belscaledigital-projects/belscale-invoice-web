const { Client } = require('pg');
const templates = require('../service_templates.js');
const { isAuthorizedAdmin } = require('./_portal-auth.js');

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://oygjuqdudgruljzprvji.supabase.co';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'sb_publishable_WKM4r-D3BH6EpyFA04nhXg_ujq9xQar';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const DEFAULT_BELSCALE_COMPANY_LOGO = 'data:image/png;base64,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';

function extractCompanyLogoFromSettingsRow(row) {
  if (!row || typeof row !== 'object') return '';
  const direct = row.company_logo || row.companyLogo || row.logo_url || row.logoUrl;
  if (direct && String(direct).trim()) return String(direct).trim();
  const rawReminder = String(row.email_template_reminder || '');
  const m = rawReminder.match(/<!--COMPLOGO:([A-Za-z0-9+/=]+)-->/);
  if (m && m[1]) {
    try {
      return Buffer.from(m[1], 'base64').toString('utf8').trim();
    } catch (e) {}
  }
  return '';
}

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
        p.companyLogo = String(p.company_logo || p.companyLogo || tMeta.companyLogo || '').trim();
        const rawAgency = String(
          p.prepared_by || p.preparedBy ||
          p.company_name || p.companyName ||
          p.agency_name || p.agencyName ||
          tMeta.preparedBy || tMeta.companyName || tMeta.agencyName || ''
        ).trim();
        p.companyName = (rawAgency && rawAgency !== 'Belscale Billing' && rawAgency !== 'Novarae Nexus')
          ? rawAgency
          : 'BelScale Digital';
        p.preparedBy = p.companyName;
        p.agencyName = p.companyName;
        if (!p.companyLogo && p.user_id) {
          try {
            const stPath = `/rest/v1/settings?user_id=eq.${encodeURIComponent(p.user_id)}&select=company_logo,email_template_reminder&limit=1`;
            const stRows = await supabaseRestFetch(stPath);
            if (Array.isArray(stRows) && stRows[0]) {
              const stLogo = extractCompanyLogoFromSettingsRow(stRows[0]);
              if (stLogo) p.companyLogo = stLogo;
            }
          } catch (stErr) {}
        }
        if (!p.companyLogo) p.companyLogo = DEFAULT_BELSCALE_COMPANY_LOGO;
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
          updates.companyLogo !== undefined || updates.company_logo !== undefined ||
          updates.companyName !== undefined || updates.company_name !== undefined ||
          updates.preparedBy !== undefined || updates.prepared_by !== undefined ||
          updates.agencyName !== undefined || updates.agency_name !== undefined ||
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
          if (updates.companyLogo !== undefined || updates.company_logo !== undefined) {
            nextMeta.companyLogo = String(updates.companyLogo ?? updates.company_logo ?? '').trim();
          }
          if (updates.companyName !== undefined || updates.company_name !== undefined || updates.preparedBy !== undefined || updates.prepared_by !== undefined || updates.agencyName !== undefined || updates.agency_name !== undefined) {
            const rawAgencyPatch = String(
              updates.preparedBy ?? updates.prepared_by ??
              updates.companyName ?? updates.company_name ??
              updates.agencyName ?? updates.agency_name ?? ''
            ).trim();
            if (rawAgencyPatch && rawAgencyPatch !== 'Belscale Billing' && rawAgencyPatch !== 'Novarae Nexus') {
              nextMeta.companyName = rawAgencyPatch;
              nextMeta.preparedBy = rawAgencyPatch;
              nextMeta.agencyName = rawAgencyPatch;
            }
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
