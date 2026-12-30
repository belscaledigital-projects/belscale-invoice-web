/**
 * service_templates.js
 * Predefined & customizable service-based template library
 * for BelScale Digital Proposals and Client Project Portals.
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.NexusTemplates = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {

  const STORAGE_KEY = 'belscale_service_templates_v1';
  const DEFAULT_DEPLOYMENT_ORIGIN = 'https://belscaledigital-invoice-web.vercel.app';

  function buildVideo1DefaultContentTiles() {
    const tiles = [];
    const groups = [
      {
        name: 'Business license assistance company',
        posts: 10,
        talkingReels: 3,
        proReels: 1
      },
      {
        name: 'Visa assistance company',
        posts: 8,
        talkingReels: 3,
        proReels: 1
      }
    ];
    groups.forEach(g => {
      for (let i = 1; i <= g.posts; i++) {
        tiles.push({
          group: g.name,
          code: `P${i}`,
          kind: 'posts',
          kindLabel: 'Post',
          title: `Designed Post P${i}`,
          detail: `Custom carousel or static post #${i} created for your ${g.name.toLowerCase()}.`
        });
      }
      for (let i = 1; i <= g.talkingReels; i++) {
        tiles.push({
          group: g.name,
          code: `R${i}`,
          kind: 'reels',
          kindLabel: 'Talking-face reel',
          title: `Talking-Face Reel R${i}`,
          detail: `Short camera-facing reel #${i} scripted and edited for your ${g.name.toLowerCase()}.`
        });
      }
      for (let i = 1; i <= g.proReels; i++) {
        tiles.push({
          group: g.name,
          code: `PRO${i}`,
          kind: 'production',
          kindLabel: 'Professional reel',
          title: `Professional Cameraman Reel PRO${i}`,
          detail: `Studio-lit 4K flagship reel filmed by a professional cameraman for your ${g.name.toLowerCase()}.`
        });
      }
    });
    return tiles;
  }

  const DEFAULT_TEMPLATE_LIST = [
    {
      id: 'digital-marketing',
      name: 'BelScale Digital Social Media Proposal',
      serviceType: 'Digital Marketing / Social Media Management',
      category: 'Digital Marketing',
      type: 'both',
      badge: 'Interactive · Wave + 26 Tiles + Offer Toggle',
      eyebrowLabel: 'SOCIAL MEDIA PROPOSAL',
      heroHeadlineTemplate: 'A clear, consistent presence for {{clientName}}.',
      businessScope: 'business license assistance and visa assistance companies',
      heroSubheading: 'Content, advertising, account management and reporting for your {{businessScope}}, handled by one team in one monthly package.',
      aimHeading: 'Help people find you, trust you and get in touch.',
      aimDescription: 'Someone looking for help with a business license or a visa wants to know who they are dealing with and what to do next. The work below is built to answer both: regular content that explains your services, ads that put it in front of the right people, and reporting that shows what is working.',
      investmentNote: 'Advertising spend is paid separately and is not part of this total.',
      ctaHeadline: 'Ready when you are.',
      ctaSubtext: 'To go ahead, message us on WhatsApp or Gmail. We will then arrange the kickoff.',
      footerTagline: 'Built to scale, Designed to Lead',
      interactiveMode: 'digital-marketing',
      listPriceMultiplier: 1.1536,
      defaultServices: [
        {
          title: 'Posts',
          description: '18 designed posts a month: 10 for your business license assistance company and 8 for your visa assistance company.',
          whatsCovered: 'Topics such as services offered, documents to prepare and common questions\nDesigned in your brand style\nCaptions written for each post',
          pricingLabel: '18 posts (10 business license, 8 visa)',
          qty: 1,
          rate: 900,
          listRate: 1080
        },
        {
          title: 'Talking-face reels',
          description: '6 short videos of a person speaking to camera: 3 for each company.',
          whatsCovered: 'Good for answering one question per video\nA direct, personal way to build familiarity\nEdited with on-screen captions',
          pricingLabel: '6 talking-face reels (3 business license, 3 visa)',
          qty: 1,
          rate: 750,
          listRate: 900
        },
        {
          title: 'Professional reels',
          description: '2 reels a month filmed by a professional cameraman: 1 for each company.',
          whatsCovered: 'Planned shots, proper framing and lighting\nSuited to introducing your team, office and process\nEdited into finished vertical videos',
          pricingLabel: '2 professional reels (1 business license, 1 visa)',
          qty: 1,
          rate: 500,
          listRate: 600
        },
        {
          title: 'Account management',
          description: 'We look after your Facebook, Instagram and TikTok accounts.',
          whatsCovered: 'Scheduling and publishing approved content\nKeeping profile details current\nOne consistent look across all three',
          pricingLabel: 'Facebook, Instagram and TikTok accounts',
          qty: 1,
          rate: 200,
          listRate: 200
        },
        {
          title: 'Ad management',
          description: 'Unlimited ad management for your paid campaigns.',
          whatsCovered: 'Campaign setup and audience targeting\nOngoing checks and adjustments\nAd spend is billed separately',
          pricingLabel: 'Ad management (unlimited)',
          qty: 1,
          rate: 350,
          listRate: 350
        },
        {
          title: 'Competitor research',
          description: 'A look at what others offering business license and visa assistance are doing online.',
          whatsCovered: 'What they post and promote\nGaps you can use\nFindings feed the content plan',
          pricingLabel: 'Competitor research',
          qty: 1,
          rate: 100,
          listRate: 100
        },
        {
          title: 'Bi-weekly report',
          description: 'A progress update every two weeks, included at no charge.',
          whatsCovered: 'What was published\nHow content and ads performed\nWhat we suggest next',
          pricingLabel: 'Bi-weekly report',
          qty: 1,
          rate: 0,
          listRate: 0,
          is_free: true
        }
      ],
      contentTiles: buildVideo1DefaultContentTiles(),
      defaultDeliverables: [
        '18 designed feed posts a month (10 business license, 8 visa)',
        '6 talking-face reels a month (3 business license, 3 visa)',
        '2 professional cameraman reels a month (1 per company)',
        'Full Facebook, Instagram & TikTok management + unlimited ad management',
        'Competitor research & bi-weekly performance reports (included free)'
      ],
      defaultTimeline: [
        { phase: 'STEP 1', days: '01', title: 'Kickoff', description: 'You share the services of both companies, brand assets and account access. We agree what matters most to you.' },
        { phase: 'STEP 2', days: '02', title: 'Plan', description: "We review competitors and set out the topics for the month's posts and reels." },
        { phase: 'STEP 3', days: '03', title: 'Create', description: 'Posts are designed and reels are filmed and edited. You review them before they go out.' },
        { phase: 'STEP 4', days: '04', title: 'Publish and promote', description: 'Approved content goes to Facebook, Instagram and TikTok, and ads are run and adjusted.' },
        { phase: 'STEP 5', days: '05', title: 'Report', description: 'Every two weeks you get an update, and the next round of work follows from it.' }
      ],
      howWeWork: {
        eyebrow: 'HOW WE WORK',
        heading: 'A simple monthly cycle.',
        steps: [
          { title: 'Kickoff', description: 'You share the services of both companies, brand assets and account access. We agree what matters most to you.' },
          { title: 'Plan', description: "We review competitors and set out the topics for the month's posts and reels." },
          { title: 'Create', description: 'Posts are designed and reels are filmed and edited. You review them before they go out.' },
          { title: 'Publish and promote', description: 'Approved content goes to Facebook, Instagram and TikTok, and ads are run and adjusted.' },
          { title: 'Report', description: 'Every two weeks you get an update, and the next round of work follows from it.' }
        ]
      },
      whyWorkWithUs: [
        { title: 'One Team, Full Package', description: 'Content, filming, paid ads, account management, and bi-weekly reporting handled together for {{clientName}}.' },
        { title: 'Transparent Bundled Pricing', description: 'Clear side-by-side comparison between standard list rates and your monthly bundled offer.' },
        { title: 'Interactive Monthly Map', description: 'Inspect every P, R, and PRO deliverable in your 26-piece monthly package before launch.' },
        { title: 'Bi-Weekly Accountability', description: 'Progress updates every two weeks keep creative and ad performance tightly aligned.' }
      ],
      nextSteps: [
        'Review each service card and inspect your monthly content breakdown',
        'Toggle between Your offer and List price in the Investment section',
        'Message us on WhatsApp or Gmail to confirm and book kickoff',
        'Share brand assets and account access to begin Month 1 planning'
      ],
      termsAndConditions: '1. Monthly package fee covers all listed deliverables; advertising spend is paid separately.\n2. Client reviews posts and reels prior to publishing.\n3. Bi-weekly progress updates are included at no extra cost.\n4. 15-day notice required prior to the next monthly cycle for adjustments.',
      portal: {
        subtitle: 'Social media monthly package · Content, filming & paid ads',
        overallStatus: 'Not Started',
        currentStage: 'Step 1: Kickoff & Asset Collection',
        dayProgress: 'Cycle Day 0 of 30 Days',
        deliverablesList: [
          { id: 'del-1', name: 'Kickoff & Competitor Plan', details: 'Brand assets, Facebook/IG/TikTok access & monthly topic plan', status: 'PENDING', note: 'Step 1–2' },
          { id: 'del-2', name: '18 Designed Posts (10 + 8)', details: 'Branded monthly feed assets across both business verticals', status: 'PENDING', note: 'Step 3' },
          { id: 'del-3', name: '6 Talking-Face + 2 Pro Reels', details: 'Scripted short-form reels & cameraman flagship videos', status: 'PENDING', note: 'Step 3' },
          { id: 'del-4', name: 'Publishing & Unlimited Ad Management', details: 'Cross-platform scheduling & continuous paid campaign tuning', status: 'PENDING', note: 'Step 4' },
          { id: 'del-5', name: 'Bi-Weekly Reports (Included)', details: '14-day progress updates & next-round optimization', status: 'PENDING', note: 'Step 5' }
        ],
        tasksChecklist: [
          { id: 'task-1', title: 'Share Brand Assets & Social Account Access', subtext: 'Facebook, Instagram & TikTok access + brand guidelines', completed: false },
          { id: 'task-2', title: 'Approve Monthly Content & Reel Topics', subtext: 'Sign off on competitor-backed content plan', completed: false },
          { id: 'task-3', title: 'Review & Approve Posts and Edited Reels', subtext: 'Preview all 26 monthly pieces before publishing', completed: false },
          { id: 'task-4', title: 'Review Bi-Weekly Report & Campaign Adjustments', subtext: 'Track growth and enquiry trends every two weeks', completed: false }
        ],
        timelineSteps: [
          { days: 'STEP 1', title: 'Kickoff', description: 'Share services, brand assets, and account access.' },
          { days: 'STEP 2', title: 'Plan', description: 'Review competitors and finalize monthly topics.' },
          { days: 'STEP 3', title: 'Create', description: 'Design posts, film/edit reels, and complete client review.' },
          { days: 'STEP 4', title: 'Publish & Report', description: 'Publish across platforms, manage ads, and send bi-weekly reports.' }
        ]
      }
    }
  ];

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function sanitizeTemplateRecord(raw, existingDefault = null) {
    const src = (raw && typeof raw === 'object') ? raw : {};
    const fallback = existingDefault || DEFAULT_TEMPLATE_LIST[DEFAULT_TEMPLATE_LIST.length - 1];
    const id = String(src.id || fallback.id || ('tmpl-' + Date.now())).trim();
    const name = String(src.name || src.serviceType || fallback.name || 'Custom Template').trim();
    const defaultServicesRaw = Array.isArray(src.defaultServices) ? src.defaultServices : (Array.isArray(fallback.defaultServices) ? fallback.defaultServices : []);
    const defaultServices = defaultServicesRaw.map(s => {
      const rateVal = Math.max(0, Number(s && (s.rate !== undefined ? s.rate : s.amount)) || 0);
      const listRateVal = (s && s.listRate !== undefined && s.listRate !== null)
        ? Math.max(0, Number(s.listRate) || 0)
        : rateVal;
      return {
        title: String((s && (s.title || s.name || s.item)) || '').trim(),
        description: String((s && (s.description || s.desc)) || '').trim(),
        whatsCovered: String((s && s.whatsCovered) || '').trim(),
        pricingLabel: String((s && s.pricingLabel) || '').trim(),
        qty: Math.max(1, Number(s && s.qty) || 1),
        rate: rateVal,
        listRate: listRateVal,
        is_free: Boolean((s && s.is_free) || rateVal === 0)
      };
    });

    const contentTilesRaw = Array.isArray(src.contentTiles) ? src.contentTiles : (Array.isArray(fallback.contentTiles) ? fallback.contentTiles : []);
    const contentTiles = contentTilesRaw.map((t, idx) => ({
      group: String((t && t.group) || '').trim(),
      code: String((t && t.code) || `T${idx + 1}`).trim(),
      kind: String((t && t.kind) || 'posts').trim().toLowerCase(),
      kindLabel: String((t && t.kindLabel) || '').trim(),
      title: String((t && t.title) || '').trim(),
      detail: String((t && (t.detail || t.description)) || '').trim()
    })).filter(t => t.title || t.code);

    const timelineRaw = Array.isArray(src.defaultTimeline)
      ? src.defaultTimeline
      : (Array.isArray(src.timelinePhases) ? src.timelinePhases : (Array.isArray(fallback.defaultTimeline) ? fallback.defaultTimeline : []));
    const defaultTimeline = timelineRaw.map((ph, idx) => ({
      phase: String((ph && (ph.phase || ph.days)) || `PHASE ${idx + 1}`).trim(),
      days: String((ph && (ph.days || ph.phase)) || `Phase ${idx + 1}`).trim(),
      title: String((ph && ph.title) || '').trim(),
      description: String((ph && ph.description) || '').trim()
    })).filter(ph => ph.title || ph.description);

    const defaultDeliverables = (Array.isArray(src.defaultDeliverables)
      ? src.defaultDeliverables
      : (Array.isArray(src.deliverables) ? src.deliverables : (fallback.defaultDeliverables || []))
    ).map(d => String(d || '').trim()).filter(Boolean);

    const portalBase = deepClone(fallback.portal || {});
    const portalIn = (src.portal && typeof src.portal === 'object') ? src.portal : {};
    const mergedPortal = {
      ...portalBase,
      ...portalIn,
      timelineSteps: Array.isArray(portalIn.timelineSteps) && portalIn.timelineSteps.length > 0
        ? portalIn.timelineSteps
        : (defaultTimeline.length > 0
            ? defaultTimeline.map(ph => ({ days: ph.days || ph.phase, title: ph.title, description: ph.description }))
            : (portalBase.timelineSteps || [])),
      deliverablesList: Array.isArray(portalIn.deliverablesList) && portalIn.deliverablesList.length > 0
        ? portalIn.deliverablesList
        : (defaultDeliverables.length > 0
            ? defaultDeliverables.map((d, idx) => ({
                id: `del-${idx + 1}`,
                name: d,
                details: 'Scheduled milestone deliverable',
                status: 'PENDING',
                note: (defaultTimeline[idx] && (defaultTimeline[idx].days || defaultTimeline[idx].phase)) || 'Active Sprint'
              }))
            : (portalBase.deliverablesList || []))
    };

    const allowedTypes = new Set(['proposal', 'portal', 'both']);
    const tType = allowedTypes.has(src.type) ? src.type : (fallback.type || 'both');

    return {
      id,
      name,
      serviceType: String(src.serviceType || name),
      category: String(src.category || fallback.category || 'Custom').trim(),
      type: tType,
      badge: String(src.badge || fallback.badge || 'Custom Template').trim(),
      eyebrowLabel: String(src.eyebrowLabel || fallback.eyebrowLabel || 'PROPOSAL').trim(),
      heroHeadlineTemplate: String(src.heroHeadlineTemplate || src.heroHeadline || fallback.heroHeadlineTemplate || '').trim(),
      businessScope: String(src.businessScope !== undefined ? src.businessScope : (fallback.businessScope || '')).trim(),
      heroSubheading: String(src.heroSubheading || fallback.heroSubheading || '').trim(),
      aimHeading: String(src.aimHeading || src.objectiveSubtitle || fallback.aimHeading || 'Project Objective').trim(),
      aimDescription: String(src.aimDescription || src.projectObjective || fallback.aimDescription || '').trim(),
      investmentNote: String(src.investmentNote !== undefined ? src.investmentNote : (fallback.investmentNote || '')).trim(),
      ctaHeadline: String(src.ctaHeadline !== undefined ? src.ctaHeadline : (fallback.ctaHeadline || '')).trim(),
      ctaSubtext: String(src.ctaSubtext !== undefined ? src.ctaSubtext : (fallback.ctaSubtext || '')).trim(),
      footerTagline: String(src.footerTagline !== undefined ? src.footerTagline : (fallback.footerTagline || 'Built to scale, Designed to Lead')).trim(),
      interactiveMode: src.interactiveMode || fallback.interactiveMode || (id === 'digital-marketing' ? 'digital-marketing' : 'standard'),
      listPriceMultiplier: Number(src.listPriceMultiplier || fallback.listPriceMultiplier || 1.25),
      defaultServices,
      defaultDeliverables,
      contentTiles,
      defaultTimeline,
      howWeWork: (src.howWeWork && typeof src.howWeWork === 'object') ? deepClone(src.howWeWork) : (fallback.howWeWork ? deepClone(fallback.howWeWork) : null),
      whyWorkWithUs: Array.isArray(src.whyWorkWithUs) ? src.whyWorkWithUs : deepClone(fallback.whyWorkWithUs || []),
      nextSteps: Array.isArray(src.nextSteps) ? src.nextSteps : deepClone(fallback.nextSteps || []),
      termsAndConditions: String(src.termsAndConditions !== undefined ? src.termsAndConditions : (fallback.termsAndConditions || '')),
      portal: mergedPortal,
      isDefault: Boolean(DEFAULT_TEMPLATE_LIST.some(d => d.id === id)),
      updatedAt: src.updatedAt || null
    };
  }

  function getDefaultServiceTemplates() {
    return DEFAULT_TEMPLATE_LIST.map(d => sanitizeTemplateRecord(deepClone(d), d));
  }

  const LEGACY_REMOVED_BUILTIN_IDS = new Set([
    'website-development',
    'branding-design',
    'video-production',
    'seo-growth',
    'custom-blank'
  ]);

  function loadServiceTemplates() {
    const defaults = getDefaultServiceTemplates();
    const defaultById = new Map(defaults.map(d => [d.id, d]));

    let stored = null;
    if (typeof localStorage !== 'undefined') {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) stored = parsed;
        }
      } catch (e) {}
    }

    if (!stored && typeof window !== 'undefined' && window.state && Array.isArray(window.state.serviceTemplates) && window.state.serviceTemplates.length > 0) {
      stored = window.state.serviceTemplates;
    }

    if (!stored) {
      if (typeof localStorage !== 'undefined') {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(defaults)); } catch (e) {}
      }
      return defaults;
    }

    const result = [];
    const seenIds = new Set();
    let migratedLegacyPreset = false;
    for (const item of stored) {
      if (!item || !item.id) continue;
      if (LEGACY_REMOVED_BUILTIN_IDS.has(item.id)) {
        migratedLegacyPreset = true;
        continue;
      }
      let clean = sanitizeTemplateRecord(item, defaultById.get(item.id) || null);
      if (
        clean.id === 'digital-marketing' &&
        !clean.updatedAt &&
        Array.isArray(clean.defaultServices) &&
        clean.defaultServices.length === 3 &&
        clean.defaultServices[0] &&
        clean.defaultServices[0].title === 'Monthly Social Strategy, Grid Curation & Copywriting'
      ) {
        clean = defaultById.get('digital-marketing');
        migratedLegacyPreset = true;
      } else if (clean.id === 'digital-marketing' && Array.isArray(clean.defaultServices)) {
        const dmDef = defaultById.get('digital-marketing');
        if (!clean.updatedAt && dmDef && clean.name !== dmDef.name) {
          clean.name = dmDef.name;
          migratedLegacyPreset = true;
        }
        const dmDefSvcs = (dmDef && Array.isArray(dmDef.defaultServices)) ? dmDef.defaultServices : [];
        let changedBullets = false;
        clean.defaultServices = clean.defaultServices.map((svc, sIdx) => {
          if (svc && String(svc.whatsCovered || '').trim()) return svc;
          const tLow = String((svc && svc.title) || '').trim().toLowerCase();
          const defMatch = dmDefSvcs.find(d => String(d.title || '').trim().toLowerCase() === tLow) || dmDefSvcs[sIdx];
          if (defMatch && defMatch.whatsCovered) {
            changedBullets = true;
            return { ...svc, whatsCovered: defMatch.whatsCovered };
          }
          return svc;
        });
        if (changedBullets) migratedLegacyPreset = true;
      }
      if (!seenIds.has(clean.id)) {
        seenIds.add(clean.id);
        result.push(clean);
      }
    }
    if (migratedLegacyPreset && typeof localStorage !== 'undefined') {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(result)); } catch (e) {}
    }

    // Ensure any newly introduced built-in defaults exist without clobbering edits
    for (const def of defaults) {
      if (!seenIds.has(def.id)) {
        seenIds.add(def.id);
        result.push(def);
      }
    }
    return result;
  }

  function saveServiceTemplates(templatesList, options = {}) {
    const defaults = getDefaultServiceTemplates();
    const defaultById = new Map(defaults.map(d => [d.id, d]));
    const cleanList = (Array.isArray(templatesList) ? templatesList : []).map(t =>
      sanitizeTemplateRecord(t, defaultById.get(t && t.id) || null)
    );

    if (typeof localStorage !== 'undefined') {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cleanList)); } catch (e) {}
    }

    if (typeof window !== 'undefined' && window.state && typeof window.state === 'object') {
      window.state.serviceTemplates = cleanList;
      if (!options.skipSaveState && typeof window.saveState === 'function') {
        try {
          if (typeof localStorage !== 'undefined') {
            localStorage.setItem('nexus_settings_pending_sync', 'true');
          }
          window.saveState({ skipCloudPush: Boolean(options.skipCloudPush) });
        } catch (e) {}
      }
    }
    return cleanList;
  }

  function upsertServiceTemplate(templateObj, options = {}) {
    const current = loadServiceTemplates();
    const defaults = getDefaultServiceTemplates();
    const defaultMatch = defaults.find(d => d.id === templateObj.id) || null;
    const updated = sanitizeTemplateRecord({
      ...templateObj,
      updatedAt: new Date().toISOString(),
      _pendingSync: true
    }, defaultMatch);
    updated._pendingSync = true;

    const idx = current.findIndex(t => t.id === updated.id);
    if (idx >= 0) {
      current[idx] = updated;
    } else {
      current.push(updated);
    }
    saveServiceTemplates(current, options);
    return updated;
  }

  function resetServiceTemplate(templateId, options = {}) {
    const defaults = getDefaultServiceTemplates();
    const def = defaults.find(d => d.id === templateId);
    const current = loadServiceTemplates();
    if (def) {
      const idx = current.findIndex(t => t.id === templateId);
      const restored = { ...deepClone(def), updatedAt: new Date().toISOString(), _pendingSync: true };
      if (idx >= 0) current[idx] = restored;
      else current.push(restored);
      saveServiceTemplates(current, options);
      return restored;
    }
    // If custom template deleted/reset
    const next = current.filter(t => t.id !== templateId);
    saveServiceTemplates(next, options);
    return null;
  }

  function deleteServiceTemplate(templateId, options = {}) {
    const current = loadServiceTemplates();
    const target = current.find(t => t.id === templateId);
    if (!target || target.isDefault) return current;
    const next = current.filter(t => t.id !== templateId);
    return saveServiceTemplates(next, options);
  }

  function getServiceTemplateByIdOrName(idOrName) {
    const list = loadServiceTemplates();
    if (!idOrName) return list[0];
    const query = String(idOrName).trim().toLowerCase();

    const exact = list.find(t =>
      t.id.toLowerCase() === query ||
      t.name.toLowerCase() === query ||
      t.serviceType.toLowerCase() === query ||
      t.category.toLowerCase() === query
    );
    if (exact) return exact;

    if (query.includes('social') || query.includes('marketing') || query.includes('growth package') || query.includes('ad') || query === 'digital_marketing') {
      return list.find(t => t.id === 'digital-marketing') || list[0];
    }
    if (query.includes('seo') || query.includes('google') || query.includes('search')) {
      return list.find(t => t.id === 'seo-growth') || list[0];
    }
    if (query.includes('video') || query.includes('photo') || query.includes('reel') || query.includes('shoot') || query === 'video_photo') {
      return list.find(t => t.id === 'video-production') || list[0];
    }
    if (query.includes('brand') || query.includes('identity') || query.includes('logo') || query.includes('creative')) {
      return list.find(t => t.id === 'branding-design') || list[0];
    }
    if (query.includes('blank') || query.includes('custom')) {
      return list.find(t => t.id === 'custom-blank') || list[0];
    }
    if (query.includes('web') || query.includes('storefront') || query === 'web_dev') {
      return list.find(t => t.id === 'website-development') || list.find(t => t.id === 'digital-marketing') || list[0];
    }
    return list.find(t => t.id === 'digital-marketing') || list[0];
  }

  function detectServiceCategory(itemsOrType) {
    if (!itemsOrType) return 'DYNAMIC_ITEMS';
    let text = '';
    if (Array.isArray(itemsOrType)) {
      text = itemsOrType.map(it => {
        if (typeof it === 'string') return it;
        if (!it || typeof it !== 'object') return '';
        return `${it.name || ''} ${it.item || ''} ${it.title || ''} ${it.desc || ''} ${it.description || ''} ${it.details || ''}`;
      }).join(' ').toLowerCase();
    } else if (typeof itemsOrType === 'string') {
      text = itemsOrType.toLowerCase();
    } else if (typeof itemsOrType === 'object') {
      text = JSON.stringify(itemsOrType).toLowerCase();
    }

    if (!text.trim()) return 'WEB_DEV';

    if (text.includes('digital-marketing') || text.includes('social media') || text.includes('p1') || text.includes('r1') || text.includes('pro1') || text.includes('digital marketing') || text.includes('reels & editorial') || text.includes('paid ad')) {
      return 'DIGITAL_MARKETING';
    }
    if (['seo', 'search console', 'backlink', 'on-page', 'google business'].some(kw => text.includes(kw))) {
      return 'SEO_GROWTH';
    }
    if (['video', 'shoot', 'film', 'camera', 'photo', 'reel'].some(kw => text.includes(kw))) {
      return 'VIDEO_PHOTO';
    }
    if (['brand', 'identity', 'logo', 'style bible', 'guidelines'].some(kw => text.includes(kw))) {
      return 'BRANDING';
    }
    if (['web', 'website', 'ui/ux', 'frontend', 'cms', 'domain', 'storefront'].some(kw => text.includes(kw))) {
      return 'WEB_DEV';
    }
    return 'DYNAMIC_ITEMS';
  }

  function normalizeServiceType(rawType, candidateItems = null) {
    if (rawType) {
      const matched = getServiceTemplateByIdOrName(rawType);
      if (matched && String(rawType).toLowerCase() !== 'none') return matched.serviceType;
    }
    if (candidateItems && Array.isArray(candidateItems) && candidateItems.length > 0) {
      const cat = detectServiceCategory(candidateItems);
      if (cat === 'DIGITAL_MARKETING') return 'Digital Marketing / Social Media Management';
      if (cat === 'SEO_GROWTH') return 'SEO & Google Growth';
      if (cat === 'VIDEO_PHOTO') return 'Video & Photo Production';
      if (cat === 'BRANDING') return 'Branding & Creative Design';
      if (cat === 'WEB_DEV') return 'Website Development';
    }
    return 'Digital Marketing / Social Media Management';
  }

  function interpolate(obj, clientName, extraTokens = null) {
    const safeName = clientName || 'Valued Client';
    const scopeVal = (extraTokens && extraTokens.businessScope) || 'your business verticals';
    const piecesVal = (extraTokens && extraTokens.totalPieces !== undefined) ? String(extraTokens.totalPieces) : '26';
    if (typeof obj === 'string') {
      return obj
        .replace(/\{\{clientName\}\}/g, safeName)
        .replace(/\{clientName\}/g, safeName)
        .replace(/\{\{businessScope\}\}/g, scopeVal)
        .replace(/\{businessScope\}/g, scopeVal)
        .replace(/\{\{totalPieces\}\}/g, piecesVal);
    }
    if (Array.isArray(obj)) {
      return obj.map(item => interpolate(item, safeName, extraTokens));
    }
    if (obj && typeof obj === 'object') {
      const res = {};
      for (const k of Object.keys(obj)) {
        res[k] = interpolate(obj[k], safeName, extraTokens);
      }
      return res;
    }
    return obj;
  }

  function buildScopeCardsFromTemplate(tmpl, clientName, candidateItems, cat) {
    const base = interpolate(tmpl, clientName, {
      businessScope: tmpl && tmpl.businessScope,
      totalPieces: Array.isArray(tmpl && tmpl.contentTiles) ? tmpl.contentTiles.length : 26
    });
    if (Array.isArray(base.defaultServices) && base.defaultServices.length > 0 && base.id !== 'custom-blank') {
      const mapped = base.defaultServices.filter(s => s.title).map(s => ({
        title: s.title,
        description: s.description || 'Included scope deliverable.',
        whatsCovered: s.whatsCovered || s.description || '',
        pricingLabel: s.pricingLabel || s.title,
        listRate: s.listRate !== undefined ? Number(s.listRate) : Number(s.rate || 0),
        is_free: Boolean(s.is_free || Number(s.rate || 0) === 0)
      }));
      if (mapped.length > 0) return mapped;
    }
    if (cat === 'DYNAMIC_ITEMS' && Array.isArray(candidateItems) && candidateItems.length > 0) {
      return candidateItems.map(it => ({
        title: it.name || it.item || it.title || 'Service Scope Item',
        description: it.desc || it.description || (it.qty ? `Quantity: ${it.qty}` : 'Delivered according to master scope specifications.')
      }));
    }
    return [];
  }

  function getDeploymentOrigin() {
    if (typeof window !== 'undefined' && window.location && window.location.origin && window.location.origin !== 'null' && !window.location.origin.startsWith('file')) {
      return window.location.origin;
    }
    if (typeof process !== 'undefined' && process.env && process.env.VERCEL_URL) {
      return `https://${process.env.VERCEL_URL}`;
    }
    return DEFAULT_DEPLOYMENT_ORIGIN;
  }

  function generateSlug(text) {
    if (!text) return 'client';
    return text.toString().toLowerCase()
      .trim()
      .replace(/['"]/g, '')
      .replace(/[^a-z0-9]+/g, '') || 'client';
  }

  function generateProposalUrl(clientOrSlug, origin = null) {
    const slug = typeof clientOrSlug === 'object'
      ? generateSlug((clientOrSlug && (clientOrSlug.company || clientOrSlug.name)) || 'client')
      : generateSlug(clientOrSlug);
    const baseOrigin = origin || getDeploymentOrigin();
    return `${baseOrigin}/proposal/${slug}`;
  }

  function generatePortalUrl(clientOrSlug, origin = null) {
    const slug = typeof clientOrSlug === 'object'
      ? generateSlug((clientOrSlug && (clientOrSlug.company || clientOrSlug.name)) || 'client')
      : generateSlug(clientOrSlug);
    const baseOrigin = origin || getDeploymentOrigin();
    return `${baseOrigin}/portal/${slug}`;
  }

  function generateProposalData(client, requestedServiceType, existingProposal = null) {
    const candidateItems = (existingProposal && (existingProposal.items || existingProposal.investmentBreakdown)) || (client && (client.items || client.investmentBreakdown)) || null;
    const explicitKey = (existingProposal && (existingProposal.templateId || existingProposal.serviceType)) || requestedServiceType || (client && client.serviceType) || (client && client.packageTier);
    const cat = detectServiceCategory(explicitKey || candidateItems);

    let tmpl = null;
    if (explicitKey && String(explicitKey).toLowerCase() !== 'none') {
      tmpl = getServiceTemplateByIdOrName(explicitKey);
    } else if (candidateItems && candidateItems.length > 0) {
      tmpl = getServiceTemplateByIdOrName(cat);
    } else {
      tmpl = getServiceTemplateByIdOrName('digital-marketing');
    }

    const clientName = (client && (client.company || client.name)) ? (client.company || client.name).trim() : 'Valued Client';
    const slug = generateSlug(clientName);
    const totalPiecesCount = Array.isArray(tmpl && tmpl.contentTiles) ? tmpl.contentTiles.length : 26;
    const base = interpolate(tmpl, clientName, {
      businessScope: tmpl && tmpl.businessScope,
      totalPieces: totalPiecesCount
    });

    const today = new Date().toISOString().substring(0, 10);
    const exp = new Date();
    exp.setDate(exp.getDate() + 15);

    const propId = existingProposal ? existingProposal.id : (client && client.id ? 'prop-' + client.id : 'prop-' + Date.now());
    const number = existingProposal && existingProposal.number ? existingProposal.number : ('PROP-' + Math.floor(100 + Math.random() * 900));

    let scopeCards = buildScopeCardsFromTemplate(base, clientName, candidateItems, cat);
    if (existingProposal && Array.isArray(existingProposal.scopeOfWork) && existingProposal.scopeOfWork.length > 0) {
      scopeCards = existingProposal.scopeOfWork.map((sc, idx) => {
        const tmplMatch = (base.defaultServices || []).find(s => String(s.title || '').toLowerCase() === String(sc.title || '').toLowerCase()) || (base.defaultServices || [])[idx];
        return {
          ...sc,
          whatsCovered: sc.whatsCovered || (tmplMatch && tmplMatch.whatsCovered) || sc.description || ''
        };
      });
    }

    let breakdown = (base.defaultServices || []).filter(s => s.title || s.rate > 0 || s.is_free).map(s => {
      const offerAmt = (Number(s.qty) || 1) * (Number(s.rate) || 0);
      const listAmt = s.listRate !== undefined ? ((Number(s.qty) || 1) * Number(s.listRate)) : offerAmt;
      return {
        item: s.pricingLabel || s.title || 'Service Item',
        title: s.title || 'Service Item',
        description: s.description || '',
        amount: offerAmt,
        listAmount: listAmt,
        is_discount: false,
        is_free: Boolean(s.is_free || offerAmt === 0)
      };
    });
    let total = breakdown.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

    if (candidateItems && Array.isArray(candidateItems) && candidateItems.length > 0) {
      breakdown = candidateItems.map((it, idx) => {
        const rawTitle = it.name || it.description || it.item || it.title || it.desc || 'Service Item';
        const cost = (it.total !== undefined && it.total !== null)
          ? Number(it.total)
          : ((it.estimatedCost !== undefined && it.estimatedCost !== null)
              ? Number(it.estimatedCost)
              : ((it.amount !== undefined && it.amount !== null)
                  ? Number(it.amount)
                  : ((Number(it.qty) || 1) * (Number(it.rate) || Number(it.price) || 0))));
        const matchedSvc = (base.defaultServices || []).find(s =>
          String(s.title || '').toLowerCase() === String(rawTitle).toLowerCase() ||
          String(s.pricingLabel || '').toLowerCase() === String(rawTitle).toLowerCase()
        ) || ((candidateItems.length === (base.defaultServices || []).length && (base.defaultServices || [])[idx]) ? base.defaultServices[idx] : null);
        const qty = Number(it.qty) || 1;
        const rateNum = Number(it.rate ?? it.price) || 0;
        const baseAmt = qty * rateNum;
        let listAmount = (it.listAmount !== undefined && it.listAmount !== null)
          ? Number(it.listAmount)
          : ((it.listRate !== undefined && it.listRate !== null)
              ? qty * Number(it.listRate)
              : ((Number(it.discountAmount || 0) > 0 && baseAmt > cost)
                  ? baseAmt
                  : (matchedSvc && matchedSvc.listRate !== undefined && Number(matchedSvc.rate) === cost ? qty * Number(matchedSvc.listRate) : cost)));
        if (listAmount < cost) listAmount = cost;
        const displayLabel = (matchedSvc && matchedSvc.pricingLabel && String(rawTitle).toLowerCase() === String(matchedSvc.title || '').toLowerCase())
          ? matchedSvc.pricingLabel
          : rawTitle;
        return {
          item: displayLabel,
          title: rawTitle,
          description: it.desc || it.description || '',
          amount: cost,
          listAmount,
          is_discount: false,
          is_free: Boolean(it.is_free || cost === 0)
        };
      });
      const itemsSum = breakdown.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
      if (existingProposal && existingProposal.totals && existingProposal.totals.total !== undefined) {
        total = Number(existingProposal.totals.total);
      } else if (existingProposal && existingProposal.totalFee !== undefined) {
        total = Number(existingProposal.totalFee);
      } else if (itemsSum > 0) {
        total = itemsSum;
      }
    } else if (existingProposal && existingProposal.totals && existingProposal.totals.total !== undefined) {
      total = Number(existingProposal.totals.total);
    } else if (existingProposal && existingProposal.totalFee !== undefined) {
      total = Number(existingProposal.totalFee);
    }

    const depositAmount = total * 0.5;
    const finalAmount = total - depositAmount;
    const paymentTerms = [
      { label: '50% Initial Production Deposit', amount: depositAmount, timing: 'Upon contract signing to lock schedule and initiate sprint' },
      { label: '50% Final Milestone', amount: finalAmount, timing: 'Upon final client approval prior to master handover' }
    ];

    return {
      id: propId,
      clientId: client ? client.id : null,
      clientName,
      number,
      date: existingProposal && existingProposal.date ? existingProposal.date : today,
      expiryDate: existingProposal && existingProposal.expiryDate ? existingProposal.expiryDate : exp.toISOString().substring(0, 10),
      currency: (existingProposal && existingProposal.currency) || 'AED',
      templateId: base.id,
      serviceType: base.serviceType || base.name,
      category: base.category,
      interactiveMode: base.interactiveMode || 'standard',
      businessScope: (existingProposal && existingProposal.businessScope) || base.businessScope || '',
      investmentNote: (existingProposal && existingProposal.investmentNote) || base.investmentNote || '',
      ctaHeadline: (existingProposal && existingProposal.ctaHeadline) || base.ctaHeadline || '',
      ctaSubtext: (existingProposal && existingProposal.ctaSubtext) || base.ctaSubtext || '',
      footerTagline: (existingProposal && existingProposal.footerTagline) || base.footerTagline || 'Built to scale, Designed to Lead',
      listPriceMultiplier: base.listPriceMultiplier || 1.1536,
      contentTiles: base.contentTiles || [],
      slug,
      heroEyebrow: (existingProposal && existingProposal.heroEyebrow) || base.eyebrowLabel,
      heroHeadline: (existingProposal && existingProposal.heroHeadline) || base.heroHeadlineTemplate,
      heroSubheading: (existingProposal && existingProposal.heroSubheading) || base.heroSubheading,
      objectiveSubtitle: (existingProposal && existingProposal.objectiveSubtitle) || base.aimHeading,
      projectObjective: (existingProposal && existingProposal.projectObjective) || base.aimDescription,
      scopeOfWork: scopeCards,
      whyWorkWithUs: base.whyWorkWithUs || [],
      timelinePhases: (existingProposal && existingProposal.timelinePhases) || base.defaultTimeline || [],
      howWeWork: (existingProposal && existingProposal.howWeWork) || base.howWeWork || null,
      processSteps: (existingProposal && existingProposal.processSteps) || (base.howWeWork && base.howWeWork.steps) || null,
      investmentBreakdown: breakdown,
      totalFee: total,
      paymentTerms,
      deliverables: (existingProposal && existingProposal.deliverables) || base.defaultDeliverables || [],
      nextSteps: (existingProposal && existingProposal.nextSteps) || base.nextSteps || [],
      terms: (existingProposal && existingProposal.terms) || base.termsAndConditions || '',
      contactEmail: 'belscaledigital@gmail.com',
      contactPhone: '+971 54 271 3775',
      clientLogo: (existingProposal && (existingProposal.clientLogo || existingProposal.client_logo)) || (client && (client.logoUrl || client.clientLogo || client.logo_url)) || '',
      status: (existingProposal && existingProposal.status) ? existingProposal.status.toLowerCase() : 'draft',
      websiteUrl: (existingProposal && existingProposal.websiteUrl && !existingProposal.websiteUrl.includes('novaraenexus.com')) ? existingProposal.websiteUrl : generateProposalUrl(slug),
      clientPortalUrl: (existingProposal && existingProposal.clientPortalUrl && !existingProposal.clientPortalUrl.includes('novaraenexus.com')) ? existingProposal.clientPortalUrl : generatePortalUrl(slug),
      adminPasswordHash: ''
    };
  }

  function generatePortalData(client, requestedServiceType, existingProposal = null) {
    const candidateItems = (existingProposal && (existingProposal.items || existingProposal.investmentBreakdown)) || (client && (client.items || client.investmentBreakdown)) || null;
    const explicitKey = (existingProposal && (existingProposal.templateId || existingProposal.serviceType)) || requestedServiceType || (client && client.serviceType) || (client && client.packageTier);
    const cat = detectServiceCategory(explicitKey || candidateItems);

    let tmpl = null;
    if (explicitKey && String(explicitKey).toLowerCase() !== 'none') {
      tmpl = getServiceTemplateByIdOrName(explicitKey);
    } else if (candidateItems && candidateItems.length > 0) {
      tmpl = getServiceTemplateByIdOrName(cat);
    } else {
      tmpl = getServiceTemplateByIdOrName('digital-marketing');
    }

    const clientName = (client && (client.company || client.name)) ? (client.company || client.name).trim() : 'Valued Client';
    const slug = generateSlug(clientName);
    const base = interpolate(tmpl, clientName);
    const p = base.portal || {};

    const totalFee = (existingProposal && existingProposal.totals && existingProposal.totals.total)
      || (existingProposal && existingProposal.totalFee)
      || (base.defaultServices || []).reduce((s, it) => s + (Number(it.qty) || 1) * (Number(it.rate) || 0), 0)
      || 2750;
    const half = totalFee * 0.5;

    const portalId = 'portal-' + (client && client.id ? client.id : Date.now());
    const serviceLabel = base.serviceType || base.name;
    const projectTitle = `${clientName} — ${serviceLabel}`;
    const currency = (existingProposal && existingProposal.currency) || 'AED';
    const activeMonth = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const sourceTiles = (existingProposal && Array.isArray(existingProposal.contentTiles) && existingProposal.contentTiles.length > 0)
      ? existingProposal.contentTiles
      : (Array.isArray(base.contentTiles) ? base.contentTiles : []);
    const calendarTiles = sourceTiles.map((tl, idx) => {
      const nKind = String(tl.kind || 'post').toLowerCase();
      const kind = (nKind === 'reels' || nKind === 'talk') ? 'talk' : ((nKind === 'production' || nKind === 'pro') ? 'pro' : 'post');
      return {
        id: `tile-${idx + 1}`,
        code: tl.code || `P${idx + 1}`,
        kind,
        kindLabel: tl.kindLabel || (kind === 'talk' ? 'Talking-face reel' : (kind === 'pro' ? 'Professional reel' : 'Post')),
        group: tl.group || 'Monthly Content',
        title: tl.title || `Content Piece ${tl.code || idx + 1}`,
        publishDate: activeMonth,
        status: 'Planned',
        notes: tl.detail || ''
      };
    });
    const reviewItems = calendarTiles.slice(0, 3).map((tl, idx) => ({
      id: `rev-${idx + 1}`,
      code: tl.code,
      type: tl.kind,
      group: tl.group,
      title: tl.title,
      caption: tl.notes || `Scheduled ${tl.kindLabel.toLowerCase()} for ${clientName}.`,
      platforms: ['IG', 'FB', 'TT'],
      mediaUrl: '',
      publishDate: tl.publishDate,
      status: 'Pending Review',
      comments: []
    }));

    return {
      id: portalId,
      clientId: client ? client.id : null,
      clientName,
      clientLogo: (existingProposal && (existingProposal.clientLogo || existingProposal.client_logo)) || (client && (client.logoUrl || client.clientLogo || client.logo_url)) || '',
      slug,
      templateId: base.id,
      serviceType: serviceLabel,
      projectTitle,
      currency,
      activeMonth,
      subtitle: p.subtitle || `${serviceLabel} · Active tracking`,
      adminPasswordHash: '',
      overallStatus: p.overallStatus || 'Not Started',
      currentStage: p.currentStage || 'Project Onboarding',
      dayProgress: p.dayProgress || 'Day 0 of Project Sprint',
      kickoff_date: null,
      kickoffDate: null,
      deliverablesList: p.deliverablesList || [],
      tasksChecklist: (Array.isArray(p.tasksChecklist) && p.tasksChecklist.length > 0) ? p.tasksChecklist : [
        { id: 'task-1', title: 'Kickoff & Onboarding', subtext: 'Confirm goals and upload starter assets', completed: false }
      ],
      timelineSteps: (Array.isArray(p.timelineSteps) && p.timelineSteps.length > 0)
        ? p.timelineSteps
        : (base.defaultTimeline || []).map(ph => ({ days: ph.days || ph.phase, title: ph.title, description: ph.description })),
      payments: (Array.isArray(p.payments) && p.payments.length > 0)
        ? p.payments
        : [
            { description: 'Initial 50% Upfront Deposit', amount: half, is_paid: false },
            { description: 'Final 50% Milestone Balance', amount: totalFee - half, is_paid: false }
          ],
      filesAndLinks: (Array.isArray(p.filesAndLinks) && p.filesAndLinks.length > 0)
        ? p.filesAndLinks
        : [
            { title: 'Google Drive Production Folder', file_type: 'drive', url: 'https://drive.google.com' },
            { title: 'Project Agreement & Scope PDF', file_type: 'pdf', url: '#' },
            { title: 'Brand Asset Submission Portal', file_type: 'submission', url: 'https://drive.google.com' }
          ],
      reviewItems,
      calendarTiles,
      adsReport: [],
      reports: [],
      portalInvoices: [],
      clientRequests: [],
      uploadedFiles: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  }

  // Dynamic map proxy for backwards compatibility with callers reading NexusTemplates.SERVICE_TEMPLATES
  function buildServiceTemplatesMap() {
    const map = {};
    const list = loadServiceTemplates();
    list.forEach(t => {
      map[t.serviceType] = t;
      map[t.id] = t;
      map[t.name] = t;
    });
    return map;
  }

  return {
    STORAGE_KEY,
    DEFAULT_TEMPLATE_LIST,
    get SERVICE_TEMPLATES() {
      return buildServiceTemplatesMap();
    },
    DEFAULT_DEPLOYMENT_ORIGIN,
    getDeploymentOrigin,
    getDefaultServiceTemplates,
    loadServiceTemplates,
    saveServiceTemplates,
    upsertServiceTemplate,
    resetServiceTemplate,
    deleteServiceTemplate,
    getServiceTemplateByIdOrName,
    generateSlug,
    generateProposalUrl,
    generatePortalUrl,
    detectServiceCategory,
    normalizeServiceType,
    interpolateTemplate: interpolate,
    generateProposalData,
    generatePortalData
  };
});
