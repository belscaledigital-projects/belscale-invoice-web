/**
 * service_templates.js
 * Predefined service package templates and auto-population helpers
 * for Novarae Nexus Web Proposals and Client Portals.
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.NexusTemplates = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {

  const SERVICE_TEMPLATES = {
    'Website Development': {
      serviceType: 'Website Development',
      defaultTitle: 'Website Development & Digital Storefront',
      heroHeadline: 'Turn browsers into enquiries.',
      heroSubheading: 'A bespoke, high-converting digital showcase website and product experience crafted exclusively for {clientName}.',
      projectObjective: 'Design and engineer a luxury-grade, ultra-responsive digital platform for {clientName} to establish instant market authority, showcase collections with cinematic detail, and funnel high-intent visitors directly into qualified enquiries and sales.',
      scopeOfWork: [
        {
          title: 'Custom Brand Architecture & UI/UX',
          description: 'Tailored wireframes and high-fidelity prototypes aligned with {clientName}\'s luxury visual identity, built from zero without cookie-cutter templates.'
        },
        {
          title: 'High-Performance Responsive Front-End',
          description: 'Sub-second page speeds, buttery 60fps animations, mobile-first responsive layouts, and cross-browser parity.'
        },
        {
          title: 'Dynamic Product Catalog & CMS',
          description: 'Intuitive headless content management system allowing effortless additions of new inventory, lookbooks, and editorial content.'
        },
        {
          title: 'Conversion Funnel & WhatsApp/CRM Sync',
          description: 'Direct 1-click WhatsApp enquiry capture, interactive contact portals, and automated lead synchronization.'
        },
        {
          title: 'Technical SEO & Speed Optimization',
          description: 'Structured metadata, OpenGraph cards, Core Web Vitals optimization, and Google Search Console indexing ready on day one.'
        },
        {
          title: 'Security, Hosting & Continuous Backup',
          description: 'Enterprise SSL encryption, global Edge CDN distribution, automated daily backups, and 99.9% uptime architecture.'
        }
      ],
      whyWorkWithUs: [
        {
          title: 'Custom Builds, Zero Bloat',
          description: 'We do not sell pre-made templates. Every line of code and visual component is sculpted specifically for {clientName}\'s unique market position.'
        },
        {
          title: 'Rapid 21-Day Turnaround',
          description: 'Our agile sprint methodology eliminates corporate stagnation, moving from discovery to live deployment in exactly 21 business days.'
        },
        {
          title: 'Direct Partner Access',
          description: 'You communicate directly with senior developers and creative leads—no junior account managers or lost-in-translation briefs.'
        },
        {
          title: 'Engineered for High Conversion',
          description: 'A beautiful site that does not generate revenue is useless. We optimize every pixel to guide users toward enquiry and purchase.'
        }
      ],
      timelinePhases: [
        {
          phase: 'PHASE 1',
          days: 'PHASE 1',
          title: 'Sprint Kickoff',
          description: 'Briefing review, asset upload, and architecture confirmation.'
        },
        {
          phase: 'PHASE 2',
          days: 'PHASE 2',
          title: 'Design Sprint',
          description: 'Visual design mockup iteration and client design approval.'
        },
        {
          phase: 'PHASE 3',
          days: 'PHASE 3',
          title: 'Production Development',
          description: 'Full frontend coding, catalog setup, and API configurations.'
        },
        {
          phase: 'PHASE 4',
          days: 'PHASE 4',
          title: 'QA Testing & Launch',
          description: 'Cross-browser audit, speed testing, and domain switch.'
        }
      ],
      investmentBreakdown: [
        { item: 'Bespoke UI/UX Strategy & Visual Design', amount: 950, is_discount: false, is_free: false },
        { item: 'Full-Stack Web Development & CMS Setup', amount: 1500, is_discount: false, is_free: false },
        { item: 'On-Page SEO & Core Web Vitals Optimization', amount: 300, is_discount: false, is_free: false },
        { item: 'High-Performance Cloud Edge Hosting (12 Months)', amount: 0, is_discount: false, is_free: true }
      ],
      totalFee: 2750,
      currency: 'AED',
      paymentTerms: [
        { label: '50% Initial Deposit', amount: 1375, timing: 'Upon project kickoff and contract signing to reserve production sprint' },
        { label: '50% Final Milestone', amount: 1375, timing: 'Upon final client sign-off and approval prior to live domain handover' }
      ],
      deliverables: [
        'Complete responsive custom website source files',
        'Headless CMS credentials and administration access',
        'Automated WhatsApp enquiry & lead capture system',
        'Custom domain setup & Cloudflare Edge SSL configuration',
        '1-hour recorded video training session for client team',
        '30 days of post-launch priority bug fix warranty'
      ],
      nextSteps: [
        'Approve and electronically sign this proposal using the action buttons below',
        'Submit the 50% initial commitment deposit via bank transfer or card',
        'Complete the 10-minute digital onboarding questionnaire',
        'Kickoff call scheduled with your dedicated lead engineer within 24 hours'
      ],
      portal: {
        subtitle: 'Premium showcase website · Awaiting kickoff',
        overallStatus: 'Not Started',
        currentStage: 'Sprint Onboarding & Asset Collection',
        dayProgress: 'Day 0 of 21 Business Days',
        deliverablesList: [
          { id: 'del-1', name: 'Brand & Asset Onboarding', details: 'High-res logos, typography, product media, and copy collection', status: 'PENDING', note: 'Pending kickoff questionnaire' },
          { id: 'del-2', name: 'UI/UX Visual Prototypes', details: 'Interactive desktop & mobile layout mockups', status: 'PENDING', note: 'Scheduled for Sprint Phase 2' },
          { id: 'del-3', name: 'Core Responsive Engine', details: 'Frontend engineering with dynamic catalog and lightning load speed', status: 'PENDING', note: 'Awaiting visual sign-off' },
          { id: 'del-4', name: 'CMS & Dynamic Inventory Setup', details: 'Product upload system and editable marketing sections', status: 'PENDING', note: 'Sprint Phase 3' },
          { id: 'del-5', name: 'WhatsApp & Lead Integration', details: '1-click checkout and enquiry capture routing', status: 'PENDING', note: 'Sprint Phase 3' },
          { id: 'del-6', name: 'Live Deployment & Domain Handover', details: 'DNS routing, SSL security, speed audits, and live launch', status: 'PENDING', note: 'Final milestone' }
        ],
        timelineSteps: [
          { days: 'PHASE 1', title: 'Sprint Kickoff & Asset Collection', description: 'Briefing review, asset upload, and architecture confirmation' },
          { days: 'PHASE 2', title: 'Design Sprint', description: 'Visual design mockup iteration and client design approval' },
          { days: 'PHASE 3', title: 'Production Development & System Integrations', description: 'Full frontend coding, catalog setup, and API configurations' },
          { days: 'PHASE 4', title: 'QA Testing, Final Walkthrough & Live Launch', description: 'Cross-browser audit, speed testing, and domain switch' }
        ],
        payments: [
          { description: 'Initial 50% Upfront Commitment Deposit', amount: 1375, is_paid: false },
          { description: 'Final 50% Milestone & Live Handover', amount: 1375, is_paid: false }
        ],
        filesAndLinks: [
          { title: 'Google Drive Production Folder', file_type: 'drive', url: 'https://drive.google.com' },
          { title: 'Project Agreement & Scope PDF', file_type: 'pdf', url: '#' },
          { title: 'Brand Asset Submission Portal', file_type: 'submission', url: 'https://drive.google.com' }
        ]
      }
    },

    'Digital Marketing Package': {
      serviceType: 'Digital Marketing Package',
      defaultTitle: 'Omnichannel Digital Marketing & Lead Acquisition',
      heroHeadline: 'Scale predictable customer acquisition.',
      heroSubheading: 'Full-funnel digital marketing, Meta & Google performance advertising, and high-converting creative engines for {clientName}.',
      projectObjective: 'Deploy targeted performance marketing campaigns, optimize ROAS across Meta and Google Search, establish tracking pipelines, and scale {clientName}\'s inbound client pipeline month-over-month.',
      scopeOfWork: [
        {
          title: 'Audience Research & Competitor Benchmarking',
          description: 'Granular analysis of {clientName}\'s ideal customer profile, demographic segments, and high-intent competitor keywords.'
        },
        {
          title: 'Meta & Google Ads Campaign Architecture',
          description: 'Multi-stage funnel campaigns (Cold prospecting, Mid-funnel consideration, and Dynamic retargeting).'
        },
        {
          title: 'High-Converting Creative Ad Production',
          description: 'Design of scroll-stopping static graphics, dynamic reels/shorts hooks, and persuasive copywriting.'
        },
        {
          title: 'Advanced Pixel, CAPI & GA4 Tracking',
          description: 'First-party conversion tracking implementation to preserve attribution accuracy despite iOS privacy updates.'
        },
        {
          title: 'Continuous Budget & Bid Optimization',
          description: 'Daily bid tweaking, negative keyword management, A/B audience testing, and aggressive CPA reduction.'
        },
        {
          title: 'Live Executive Reporting Dashboard',
          description: '24/7 transparent looker studio dashboard showing spend, click-through rates, qualified leads, and ROAS.'
        }
      ],
      whyWorkWithUs: [
        {
          title: 'Data-Driven, Not Guesswork',
          description: 'Every dirham of ad spend is tracked against concrete revenue outcomes and lower cost-per-acquisition.'
        },
        {
          title: 'Creative + Technical Synergy',
          description: 'We don\'t just configure ad managers—we write the hooks, design the creative assets, and build the landing funnels.'
        },
        {
          title: 'Direct Strategic Slack/WhatsApp Access',
          description: 'Real-time communication with your growth strategist for lightning-quick campaign approvals.'
        },
        {
          title: 'No Long-Term Lock-Ins',
          description: 'We earn our retainer every single month through measurable performance and clear ROI.'
        }
      ],
      timelinePhases: [
        {
          phase: 'Phase 1',
          title: 'Ad Account Audit & Tracking Setup',
          days: 'Days 1–5',
          description: 'Business Manager access, CAPI server-side tracking, custom conversions, and negative audience lists.'
        },
        {
          phase: 'Phase 2',
          title: 'Creative Strategy & Ad Batch 1',
          days: 'Days 6–10',
          description: 'Scripting hooks, designing 12 ad variations (video & static), and copy approval.'
        },
        {
          phase: 'Phase 3',
          title: 'Campaign Launch & Exploration',
          days: 'Days 11–20',
          description: 'Initial campaign deployment, algorithmic learning phase, and winning angle isolation.'
        },
        {
          phase: 'Phase 4',
          title: 'Scale Phase & Retargeting Loops',
          days: 'Days 21–30',
          description: 'Scaling budget on top performers, retargeting warm audiences, and monthly executive review.'
        }
      ],
      investmentBreakdown: [
        { item: 'Growth Strategy & Channel Funnel Setup', amount: 1200, is_discount: false, is_free: false },
        { item: 'Creative Ad Asset Batch (12 Custom Designs/Videos)', amount: 1100, is_discount: false, is_free: false },
        { item: 'Full CAPI & GA4 Server Tracking Integration', amount: 500, is_discount: false, is_free: false },
        { item: 'Real-Time ROI Executive Dashboard Setup', amount: 0, is_discount: false, is_free: true }
      ],
      totalFee: 2800,
      currency: 'AED',
      paymentTerms: [
        { label: '50% Onboarding & Setup Fee', amount: 1400, timing: 'Upon contract signing to initiate tracking & creative sprint' },
        { label: '50% Monthly Retainer Balance', amount: 1400, timing: 'Upon campaign launch and live spend initiation' }
      ],
      deliverables: [
        'Full Meta Ads & Google Ads campaign buildout',
        '12 high-performing ad creative assets & copywriting variations',
        'Meta Conversions API (CAPI) & Google Tag Manager setup',
        'Live Looker Studio executive metrics dashboard',
        'Bi-weekly video strategy updates and optimization reports',
        'Dedicated WhatsApp VIP communication channel'
      ],
      nextSteps: [
        'Sign the digital proposal to confirm marketing engagement',
        'Provide partner access to Meta Business Portfolio & Google Ads',
        'Onboarding intake call with head of paid acquisition',
        'First creative batch delivered for review in 5 business days'
      ],
      portal: {
        subtitle: 'Performance marketing sprint · Growth engine setup',
        overallStatus: 'Not Started',
        currentStage: 'Tracking Audit & Strategic Onboarding',
        dayProgress: 'Day 0 of 30 Calendar Days',
        deliverablesList: [
          { id: 'del-1', name: 'Ad Account & CAPI Tracking Audit', details: 'Verification of pixels, events, catalog syncing, and GTM', status: 'PENDING', note: 'Pending partner permissions' },
          { id: 'del-2', name: 'Campaign Blueprint & Audience Matrix', details: 'Cold prospecting, Lookalikes, and dynamic retargeting structure', status: 'PENDING', note: 'Sprint Phase 1' },
          { id: 'del-3', name: 'Ad Creative Batch 1 (12 Assets)', details: 'High-converting video hooks, carousels, and single image ads', status: 'PENDING', note: 'Creative production' },
          { id: 'del-4', name: 'Landing Page & WhatsApp Route Test', details: 'Verifying end-to-end friction-free conversion paths', status: 'PENDING', note: 'Pre-launch QA' },
          { id: 'del-5', name: 'Live Campaign Deployment', details: 'Enabling campaigns and monitoring learning phase', status: 'PENDING', note: 'Sprint Phase 3' },
          { id: 'del-6', name: 'Looker Studio Live Dashboard', details: '24/7 transparent ROAS, spend, and lead monitoring', status: 'PENDING', note: 'Final setup' }
        ],
        timelineSteps: [
          { days: 'Days 1–5', title: 'Technical Audit & Pixel Setup', description: 'Business Manager verification, CAPI setup, and custom events' },
          { days: 'Days 6–10', title: 'Creative Batch Production', description: 'Copywriting, design production, and client creative sign-off' },
          { days: 'Days 11–20', title: 'Campaign Launch & Learning Phase', description: 'Targeting exploration and cost-per-lead optimization' },
          { days: 'Days 21–30', title: 'Scaling & Optimization', description: 'Budget reallocation to winning ad sets and monthly reporting' }
        ],
        payments: [
          { description: 'Initial 50% Strategy & Creative Deposit', amount: 1400, is_paid: false },
          { description: 'Final 50% Campaign Launch & Management Balance', amount: 1400, is_paid: false }
        ],
        filesAndLinks: [
          { title: 'Google Drive Production Folder', file_type: 'drive', url: 'https://drive.google.com' },
          { title: 'Project Agreement & Scope PDF', file_type: 'pdf', url: '#' },
          { title: 'Brand Asset Submission Portal', file_type: 'submission', url: 'https://drive.google.com' }
        ]
      }
    },

    'Social Media Growth': {
      serviceType: 'Social Media Growth',
      defaultTitle: 'Social Media Strategy & Content Production',
      heroHeadline: 'Command attention across modern feeds.',
      heroSubheading: 'Curated editorial design, short-form video reels, and engaged community cultivation for {clientName}.',
      projectObjective: 'Transform {clientName}\'s digital presence with high-aesthetic visuals, viral short-form reels, consistent publishing, and strategic engagement to turn passive followers into active brand advocates.',
      scopeOfWork: [
        { title: 'Aesthetic Brand Grid Overhaul', description: 'Bespoke feed layout, story highlight badges, and unified color science.' },
        { title: 'Short-Form Reels / TikTok Production', description: 'Trending audio curation, script hooks, motion typography, and video editing.' },
        { title: 'Content Calendar & Direct Scheduling', description: '16 high-impact monthly posts scheduled across optimal engagement hours.' },
        { title: 'Story Strategies & Interactive Polls', description: 'Daily conversational stories driving DM conversations and product clicks.' },
        { title: 'Targeted Community Outreach', description: 'Engaging relevant industry niches, influencer interactions, and hashtag research.' },
        { title: 'Monthly Insights & Sentiment Review', description: 'Transparent reporting on reach, viral impressions, and link taps.' }
      ],
      whyWorkWithUs: [
        { title: 'Trend-Native Producers', description: 'We live on the algorithms. Every piece of content is engineered for maximum retention.' },
        { title: 'High-End Aesthetic Standards', description: 'No cheap Canva templates. Everything is crafted in professional editing suites.' },
        { title: 'Seamless Hands-Off Workflow', description: 'You approve the monthly calendar once; we handle the shooting, editing, and posting.' },
        { title: 'Direct Audience Conversion', description: 'Focus on follower quality and direct messages that turn into real sales.' }
      ],
      timelinePhases: [
        { phase: 'Phase 1', title: 'Brand Audit & Visual Direction', days: 'Days 1–4', description: 'Moodboards, bio optimization, and content pillars definition.' },
        { phase: 'Phase 2', title: 'Content Production & Editing', days: 'Days 5–12', description: 'Batch editing 16 posts & reels, caption crafting, and hashtags.' },
        { phase: 'Phase 3', title: 'Calendar Approval & Scheduling', days: 'Days 13–15', description: 'Client review session, revisions, and automated scheduling.' },
        { phase: 'Phase 4', title: 'Live Distribution & Engagement', days: 'Days 16–30', description: 'Active community management and weekly performance check-ins.' }
      ],
      investmentBreakdown: [
        { item: 'Social Brand Architecture & Bio Optimization', amount: 800, is_discount: false, is_free: false },
        { item: '16x Short-Form Reels & Curated Feed Posts', amount: 1400, is_discount: false, is_free: false },
        { item: 'Daily Stories & Community Outreach Sprint', amount: 300, is_discount: false, is_free: false },
        { item: 'Hashtag & Audio Trend Vault Access', amount: 0, is_discount: false, is_free: true }
      ],
      totalFee: 2500,
      currency: 'AED',
      paymentTerms: [
        { label: '50% Monthly Initiation Fee', amount: 1250, timing: 'Upon contract signing to begin visual direction and batch editing' },
        { label: '50% Content Distribution Balance', amount: 1250, timing: 'Upon calendar approval before first post launch' }
      ],
      deliverables: [
        'Complete Instagram/TikTok profile makeover',
        '16 high-production short-form reels & static carousel posts',
        '30 days of custom interactive story templates',
        'Full caption library with strategic call-to-actions',
        'Detailed monthly analytics & audience demographic breakdown'
      ],
      nextSteps: [
        'Approve the proposal using email or WhatsApp actions',
        'Submit raw brand photos/videos via Google Drive link',
        'Content strategy kickoff call with your creative director',
        'Review the draft content calendar in 5 days'
      ],
      portal: {
        subtitle: 'Content engine & aesthetic curation · Active sprint',
        overallStatus: 'Not Started',
        currentStage: 'Visual Direction & Asset Ingestion',
        dayProgress: 'Day 0 of 30 Calendar Days',
        deliverablesList: [
          { id: 'del-1', name: 'Profile Bio & Highlights Refresh', details: 'Optimized search handles, bio copy, and custom highlight covers', status: 'PENDING', note: 'Sprint Phase 1' },
          { id: 'del-2', name: 'Content Pillars & Moodboard', details: 'Strategic visual pillars and color science approval', status: 'PENDING', note: 'Sprint Phase 1' },
          { id: 'del-3', name: 'Reels & Carousels Batch (16 Assets)', details: 'Edited videos, audio licensing, and graphic carousels', status: 'PENDING', note: 'Sprint Phase 2' },
          { id: 'del-4', name: 'Monthly Scheduling & Publishing', details: 'Queued across optimal engagement time slots', status: 'PENDING', note: 'Sprint Phase 3' },
          { id: 'del-5', name: 'Community Engagement & Monitoring', details: 'Niche outreach and direct message tracking', status: 'PENDING', note: 'Sprint Phase 4' }
        ],
        timelineSteps: [
          { days: 'Days 1–4', title: 'Brand Audit & Visual Strategy', description: 'Visual direction and moodboard approval' },
          { days: 'Days 5–12', title: 'Batch Content Editing', description: 'Reels cutting, graphic design, and caption copy' },
          { days: 'Days 13–15', title: 'Client Review & Feedback', description: 'Single-round revisions and scheduling' },
          { days: 'Days 16–30', title: 'Publishing & Engagement', description: 'Daily distribution and reach analysis' }
        ],
        payments: [
          { description: 'Initial 50% Production Deposit', amount: 1250, is_paid: false },
          { description: 'Final 50% Distribution Balance', amount: 1250, is_paid: false }
        ],
        filesAndLinks: [
          { title: 'Google Drive Production Folder', file_type: 'drive', url: 'https://drive.google.com' },
          { title: 'Project Agreement & Scope PDF', file_type: 'pdf', url: '#' },
          { title: 'Brand Asset Submission Portal', file_type: 'submission', url: 'https://drive.google.com' }
        ]
      }
    },

    'Branding & Creative': {
      serviceType: 'Branding & Creative',
      defaultTitle: 'Luxury Brand Identity & Design System',
      heroHeadline: 'Build an enduring visual legacy.',
      heroSubheading: 'Comprehensive brand identity, luxury typography systems, and vector assets crafted exclusively for {clientName}.',
      projectObjective: 'Develop a timeless, commanding visual identity system for {clientName} that elevates perceived value, builds instant prestige, and provides a cohesive design foundation across digital and physical touchpoints.',
      scopeOfWork: [
        { title: 'Brand Strategy & Competitive Positioning', description: 'Defining brand archetype, tone of voice, and visual market gap.' },
        { title: 'Primary, Secondary & Iconographic Logos', description: 'Versatile vector master logo suite in all production formats (SVG, EPS, PNG, PDF).' },
        { title: 'Luxury Typography & Color Harmonies', description: 'Curated font hierarchy, licensed web font pairing, and color palettes.' },
        { title: 'Brand Guidelines Style Bible', description: 'Comprehensive 30+ page PDF manual detailing clear space, rules, and usage.' },
        { title: 'Digital & Print Collateral Suite', description: 'Business cards, letterheads, invoice templates, and social avatar kits.' },
        { title: 'Packaging & Merchandising Concepts', description: 'Photorealistic 3D mockups of bags, tags, and packaging.' }
      ],
      whyWorkWithUs: [
        { title: 'Couture Design Philosophy', description: 'We treat brand design like haute couture—refined, intentional, and timeless.' },
        { title: 'Full Vector Ownership', description: 'You receive 100% intellectual property ownership and commercial master files.' },
        { title: 'Strategic Commercial Utility', description: 'Every mark is engineered to reproduce flawlessly from billboard scale down to a 16px favicon.' },
        { title: 'Collaborative Iteration Sprints', description: 'Multiple design concepts presented in real-world mockups for confident selection.' }
      ],
      timelinePhases: [
        { phase: 'Phase 1', title: 'Brand Discovery & Moodboards', days: 'Days 1–3', description: 'Brand questionnaire, aesthetic alignment, and visual direction approval.' },
        { phase: 'Phase 2', title: 'Identity Concept Exploration', days: 'Days 4–8', description: 'Development of 3 distinctive logo directions with typography.' },
        { phase: 'Phase 3', title: 'Refinement & Style Manual', days: 'Days 9–12', description: 'Selected direction refinement, color palette finalization, and guideline creation.' },
        { phase: 'Phase 4', title: 'Asset Master Kit & Handover', days: 'Days 13–15', description: 'Complete vector packaging, font licensing setup, and print-ready collateral.' }
      ],
      investmentBreakdown: [
        { item: 'Brand Strategy & Visual Positioning', amount: 850, is_discount: false, is_free: false },
        { item: 'Master Identity Suite & Vector Marks', amount: 1200, is_discount: false, is_free: false },
        { item: '30+ Page Brand Guidelines & Collateral Kit', amount: 500, is_discount: false, is_free: false },
        { item: '3D Photorealistic Packaging Mockup Pack', amount: 0, is_discount: false, is_free: true }
      ],
      totalFee: 2550,
      currency: 'AED',
      paymentTerms: [
        { label: '50% Initial Commitment Deposit', amount: 1275, timing: 'Upon contract signing to begin visual exploration and concepts' },
        { label: '50% Master File Handover Balance', amount: 1275, timing: 'Upon final brand guide approval prior to vector asset package release' }
      ],
      deliverables: [
        'Master vector logo suite (Primary, Secondary, Monogram, Favicon)',
        'Comprehensive 30+ page PDF Brand Style Bible',
        'Curated typography hierarchy & webfont package',
        'Print-ready stationery templates & social media profile kit',
        'Commercial ownership certificate & copyright transfer'
      ],
      nextSteps: [
        'Confirm engagement by signing proposal electronically',
        'Submit the 50% commitment deposit',
        'Complete the 15-minute brand personality questionnaire',
        'Receive the initial 3 visual concept boards within 5 business days'
      ],
      portal: {
        subtitle: 'Comprehensive brand identity · Design exploration',
        overallStatus: 'Not Started',
        currentStage: 'Brand Discovery & Moodboard Alignment',
        dayProgress: 'Day 0 of 15 Business Days',
        deliverablesList: [
          { id: 'del-1', name: 'Brand Moodboards & Archetype', details: 'Aesthetic moodboard curation and visual direction approval', status: 'PENDING', note: 'Sprint Phase 1' },
          { id: 'del-2', name: 'Initial 3 Design Concepts', details: 'Logo concepts in vector form with typography mockups', status: 'PENDING', note: 'Sprint Phase 2' },
          { id: 'del-3', name: 'Identity Refinement & Palette', details: 'Color codes (HEX, CMYK, Pantone) and typography pairing', status: 'PENDING', note: 'Sprint Phase 3' },
          { id: 'del-4', name: 'Brand Guidelines Style Bible', details: '30+ page PDF manual detailing dos and don\'ts', status: 'PENDING', note: 'Sprint Phase 3' },
          { id: 'del-5', name: 'Collateral Kit & Vector Handover', details: 'Business cards, letterheads, social kit, and master SVG/EPS package', status: 'PENDING', note: 'Final release' }
        ],
        timelineSteps: [
          { days: 'Days 1–3', title: 'Brand Discovery & Moodboards', description: 'Questionnaire review and aesthetic alignment' },
          { days: 'Days 4–8', title: 'Concept Exploration', description: 'Presentation of 3 unique visual identity routes' },
          { days: 'Days 9–12', title: 'Design Refinement & Guidelines', description: 'Full style bible creation and typography finalization' },
          { days: 'Days 13–15', title: 'Master File Export & Handover', description: 'Complete vector archive and commercial license release' }
        ],
        payments: [
          { description: 'Initial 50% Concept Exploration Deposit', amount: 1275, is_paid: false },
          { description: 'Final 50% Master File Release Balance', amount: 1275, is_paid: false }
        ],
        filesAndLinks: [
          { title: 'Google Drive Production Folder', file_type: 'drive', url: 'https://drive.google.com' },
          { title: 'Project Agreement & Scope PDF', file_type: 'pdf', url: '#' },
          { title: 'Brand Asset Submission Portal', file_type: 'submission', url: 'https://drive.google.com' }
        ]
      }
    },

    'Video & Photo Production': {
      serviceType: 'Video & Photo Production',
      defaultTitle: 'Commercial Video & Photo Production',
      heroHeadline: 'Capture authority through cinematic visuals.',
      heroSubheading: 'High-impact commercial video shooting, photography, and precision post-production crafted exclusively for {clientName}.',
      projectObjective: 'Direct, produce, and edit cinematic commercial video assets and high-resolution photography for {clientName} to command immediate audience attention, elevate brand prestige, and fuel high-performing digital marketing campaigns.',
      scopeOfWork: [
        {
          title: 'Pre-Production & Creative Concept',
          description: 'Storyboarding, shot planning, shoot coordination, and schedule confirmation.'
        },
        {
          title: 'On-Location Video & Photo Shoot',
          description: 'High-resolution multi-angle camera recording, studio/field lighting, and pro audio capture.'
        },
        {
          title: 'Post-Production & Video Editing',
          description: 'Color grading, sound design, narrative cut, pacing, and visual transitions.'
        },
        {
          title: 'Master Exports & High-Res Delivery',
          description: 'Full-resolution 4K master files, optimized vertical formats (9:16 reels/social), and edited photos.'
        }
      ],
      whyWorkWithUs: [
        {
          title: 'Cinema-Grade Equipment',
          description: 'Shot on high-dynamic-range cinema cameras with dedicated lighting and studio audio gear.'
        },
        {
          title: 'Commercial Pacing & Retention',
          description: 'Every cut is timed to maintain viewer engagement and drive audience action.'
        },
        {
          title: 'Multi-Format Deliverables',
          description: 'One shoot produces widescreen commercial cuts, vertical social reels, and high-res stills.'
        },
        {
          title: 'Fast-Track Post-Production',
          description: 'Direct delivery of rough cuts and fast revision turnarounds without communication lag.'
        }
      ],
      timelinePhases: [
        {
          phase: 'PHASE 1',
          days: 'PHASE 1',
          title: 'Creative Brief & Shot Planning',
          description: 'Concept alignment and shoot scheduling'
        },
        {
          phase: 'PHASE 2',
          days: 'PHASE 2',
          title: 'Production & Shoot Day',
          description: 'On-site filming and photography capture'
        },
        {
          phase: 'PHASE 3',
          days: 'PHASE 3',
          title: 'Post-Production & Assembly Cut',
          description: 'Initial draft editing and client review'
        },
        {
          phase: 'PHASE 4',
          days: 'PHASE 4',
          title: 'Final Color, Sound & Delivery',
          description: 'Final revisions, audio mastering, and asset delivery'
        }
      ],
      investmentBreakdown: [
        { item: 'Pre-Production & Creative Concept Planning', amount: 800, is_discount: false, is_free: false },
        { item: 'On-Location 4K Video & Photo Production Shoot', amount: 1500, is_discount: false, is_free: false },
        { item: 'Post-Production Editing, Color Grading & Sound Mix', amount: 950, is_discount: false, is_free: false },
        { item: 'Social Cutdown Package (9:16 Vertical Reels)', amount: 0, is_discount: false, is_free: true }
      ],
      totalFee: 3250,
      currency: 'AED',
      paymentTerms: [
        { label: '50% Initial Production Deposit', amount: 1625, timing: 'Upon contract signing to lock crew, equipment, and shoot date' },
        { label: '50% Final Master Delivery', amount: 1625, timing: 'Upon client approval prior to release of full-resolution 4K master files' }
      ],
      deliverables: [
        'Full 4K commercial video cut in 16:9 widescreen format',
        'Optimized 9:16 vertical short-form reels for social media',
        'High-resolution commercial photography batch (color graded)',
        'Full commercial usage rights and master raw media archive',
        'Two rounds of client revisions on initial draft cut'
      ],
      nextSteps: [
        'Approve and electronically sign this proposal to lock shoot calendar',
        'Submit the 50% initial production deposit',
        'Creative alignment & moodboard review with your director',
        'Shoot day execution on scheduled location'
      ],
      portal: {
        subtitle: 'Commercial video & photo production · Active production',
        overallStatus: 'Not Started',
        currentStage: 'Pre-Production & Creative Planning',
        dayProgress: 'Day 0 of 21 Business Days',
        deliverablesList: [
          { id: 'del-1', name: 'Pre-Production & Creative Concept', details: 'Storyboarding, shot planning, shoot coordination, and schedule confirmation', status: 'PENDING', note: 'Sprint Phase 1' },
          { id: 'del-2', name: 'On-Location Video & Photo Shoot', details: 'High-resolution multi-angle camera recording, studio/field lighting, and pro audio capture', status: 'PENDING', note: 'Sprint Phase 2' },
          { id: 'del-3', name: 'Post-Production & Video Editing', details: 'Color grading, sound design, narrative cut, pacing, and visual transitions', status: 'PENDING', note: 'Sprint Phase 3' },
          { id: 'del-4', name: 'Master Exports & High-Res Delivery', details: 'Full-resolution 4K master files, optimized vertical formats (9:16 reels/social), and edited photos', status: 'PENDING', note: 'Final milestone' }
        ],
        tasksChecklist: [
          { id: 'task-1', title: 'Creative Brief & Concept Confirmation', subtext: 'Moodboard review, shot checklist, and talent coordination', completed: true },
          { id: 'task-2', title: 'Location Scouting & Gear Prep', subtext: 'Cinema camera packages, lighting rigs, and audio field test', completed: false },
          { id: 'task-3', title: 'On-Location Principal Shoot', subtext: 'Production shoot day, 4K multi-cam capture and commercial photo batch', completed: false },
          { id: 'task-4', title: 'Rough Assembly & Narrative Cut', subtext: 'Syncing multi-track audio, selecting best takes, and pacing review', completed: false },
          { id: 'task-5', title: 'Color Grading, Sound Design & Music Mix', subtext: 'Cinematic color LUTs, sound effects mastering, and licensed track mix', completed: false },
          { id: 'task-6', title: 'Master 4K & Vertical Cut Exports', subtext: 'Delivery of 16:9 widescreen master, 9:16 reels, and high-res photos', completed: false }
        ],
        timelineSteps: [
          { days: 'PHASE 1', title: 'Creative Brief & Shot Planning', description: 'Concept alignment and shoot scheduling' },
          { days: 'PHASE 2', title: 'Production & Shoot Day', description: 'On-site filming and photography capture' },
          { days: 'PHASE 3', title: 'Post-Production & Assembly Cut', description: 'Initial draft editing and client review' },
          { days: 'PHASE 4', title: 'Final Color, Sound & Delivery', description: 'Final revisions, audio mastering, and asset delivery' }
        ],
        payments: [
          { description: 'Initial 50% Production Deposit', amount: 1625, is_paid: false },
          { description: 'Final 50% Master Delivery Balance', amount: 1625, is_paid: false }
        ],
        filesAndLinks: [
          { title: 'Google Drive Production Footage Folder', file_type: 'drive', url: 'https://drive.google.com' },
          { title: 'Project Agreement & Scope PDF', file_type: 'pdf', url: '#' },
          { title: 'Raw Asset Upload & Brief Portal', file_type: 'submission', url: 'https://drive.google.com' }
        ]
      }
    }
  };

  const DEFAULT_DEPLOYMENT_ORIGIN = 'https://novaraenexus-invoice-web.vercel.app';

  function getDeploymentOrigin() {
    if (typeof window !== 'undefined' && window.location && window.location.origin && window.location.origin !== 'null' && !window.location.origin.startsWith('file')) {
      return window.location.origin;
    }
    if (typeof process !== 'undefined' && process.env) {
      if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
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

    const videoPhotoKeywords = ['video', 'shoot', 'film', 'edit', 'camera', 'photo', 'reel'];
    const hasVideoPhoto = videoPhotoKeywords.some(kw => text.includes(kw));

    const webDevKeywords = ['web', 'website', 'ui/ux', 'frontend', 'cms', 'domain'];
    const hasWebDev = webDevKeywords.some(kw => text.includes(kw));

    if (hasVideoPhoto) return 'VIDEO_PHOTO';
    if (hasWebDev) return 'WEB_DEV';
    return 'DYNAMIC_ITEMS';
  }

  function normalizeServiceType(rawType, candidateItems = null) {
    if (candidateItems && Array.isArray(candidateItems) && candidateItems.length > 0) {
      const cat = detectServiceCategory(candidateItems);
      if (cat === 'VIDEO_PHOTO') return 'Video & Photo Production';
      if (cat === 'WEB_DEV') return 'Website Development';
    }
    if (!rawType) return 'Website Development';
    const cat = detectServiceCategory(rawType);
    if (cat === 'VIDEO_PHOTO') return 'Video & Photo Production';
    const s = String(rawType).toLowerCase();
    if (s.includes('growth') || s.includes('marketing') || s.includes('ad')) return 'Digital Marketing Package';
    if (s.includes('social') || s.includes('media') || s.includes('instagram')) return 'Social Media Growth';
    if (s.includes('brand') || s.includes('identity') || s.includes('logo') || s.includes('premium')) return 'Branding & Creative';
    return 'Website Development';
  }

  function interpolate(obj, clientName) {
    if (typeof obj === 'string') {
      return obj.replace(/{clientName}/g, clientName || 'Client');
    }
    if (Array.isArray(obj)) {
      return obj.map(item => interpolate(item, clientName));
    }
    if (obj && typeof obj === 'object') {
      const res = {};
      for (const k of Object.keys(obj)) {
        res[k] = interpolate(obj[k], clientName);
      }
      return res;
    }
    return obj;
  }

  function generateProposalData(client, requestedServiceType, existingProposal = null) {
    const candidateItems = (existingProposal && (existingProposal.items || existingProposal.investmentBreakdown)) || (client && (client.items || client.investmentBreakdown)) || null;
    const cat = detectServiceCategory(candidateItems || requestedServiceType || (client && client.serviceType));

    let serviceKey = 'Website Development';
    if (cat === 'VIDEO_PHOTO') {
      serviceKey = 'Video & Photo Production';
    } else if (cat === 'WEB_DEV') {
      serviceKey = 'Website Development';
    } else {
      serviceKey = normalizeServiceType(requestedServiceType || (client && client.serviceType) || (client && client.packageTier), candidateItems);
    }

    const tmpl = SERVICE_TEMPLATES[serviceKey] || SERVICE_TEMPLATES['Website Development'];
    const clientName = (client && (client.company || client.name)) ? (client.company || client.name).trim() : 'Valued Client';
    const slug = generateSlug(clientName);

    const base = interpolate(tmpl, clientName);
    const today = new Date().toISOString().substring(0, 10);
    const exp = new Date();
    exp.setDate(exp.getDate() + 15);

    const propId = existingProposal ? existingProposal.id : (client && client.id ? 'prop-' + client.id : 'prop-' + Date.now());
    const number = existingProposal && existingProposal.number ? existingProposal.number : ('PROP-' + Math.floor(100 + Math.random() * 900));

    let scopeCards = base.scopeOfWork;
    if (cat === 'DYNAMIC_ITEMS' && candidateItems && Array.isArray(candidateItems) && candidateItems.length > 0) {
      scopeCards = candidateItems.map(it => ({
        title: it.name || it.item || it.title || 'Service Scope Item',
        description: it.desc || it.description || (it.qty ? `Quantity: ${it.qty} • Rate: ${it.rate || ''}` : 'Delivered according to master scope specifications.')
      }));
    }

    let breakdown = base.investmentBreakdown;
    let total = base.totalFee || 2750;

    if (candidateItems && Array.isArray(candidateItems) && candidateItems.length > 0) {
      breakdown = candidateItems.map(it => {
        const title = it.description || it.name || it.item || it.title || it.desc || 'Service Item';
        const cost = (it.total !== undefined && it.total !== null)
          ? Number(it.total)
          : ((it.estimatedCost !== undefined && it.estimatedCost !== null)
              ? Number(it.estimatedCost)
              : ((it.amount !== undefined && it.amount !== null)
                  ? Number(it.amount)
                  : ((Number(it.qty) || 1) * (Number(it.rate) || Number(it.price) || 0))));
        return {
          item: title,
          amount: cost,
          is_discount: false,
          is_free: cost === 0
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
      {
        label: (base.paymentTerms && base.paymentTerms[0] && base.paymentTerms[0].label) ? base.paymentTerms[0].label : '50% Initial Production Deposit',
        amount: depositAmount,
        timing: (base.paymentTerms && base.paymentTerms[0] && base.paymentTerms[0].timing) ? base.paymentTerms[0].timing : 'Upon contract signing to lock schedule and initiate production sprint'
      },
      {
        label: (base.paymentTerms && base.paymentTerms[1] && base.paymentTerms[1].label) ? base.paymentTerms[1].label : '50% Final Master Delivery',
        amount: finalAmount,
        timing: (base.paymentTerms && base.paymentTerms[1] && base.paymentTerms[1].timing) ? base.paymentTerms[1].timing : 'Upon final client approval prior to release of master deliverables'
      }
    ];

    return {
      id: propId,
      clientId: client ? client.id : null,
      clientName: clientName,
      number: number,
      date: existingProposal && existingProposal.date ? existingProposal.date : today,
      expiryDate: existingProposal && existingProposal.expiryDate ? existingProposal.expiryDate : exp.toISOString().substring(0, 10),
      currency: base.currency || 'AED',
      serviceType: serviceKey,
      slug: slug,
      heroHeadline: base.heroHeadline,
      heroSubheading: base.heroSubheading,
      projectObjective: base.projectObjective,
      scopeOfWork: scopeCards,
      whyWorkWithUs: base.whyWorkWithUs,
      timelinePhases: base.timelinePhases,
      investmentBreakdown: breakdown,
      totalFee: total,
      paymentTerms: paymentTerms,
      deliverables: base.deliverables,
      nextSteps: base.nextSteps,
      contactEmail: 'belscaledigital@gmail.com',
      contactPhone: '+971 54 271 3775',
      status: (existingProposal && existingProposal.status) ? existingProposal.status.toLowerCase() : 'draft',
      websiteUrl: (existingProposal && existingProposal.websiteUrl && !existingProposal.websiteUrl.includes('novaraenexus.com')) ? existingProposal.websiteUrl : generateProposalUrl(slug),
      clientPortalUrl: (existingProposal && existingProposal.clientPortalUrl && !existingProposal.clientPortalUrl.includes('novaraenexus.com')) ? existingProposal.clientPortalUrl : generatePortalUrl(slug),
      adminPasswordHash: (existingProposal && existingProposal.adminPasswordHash) ? existingProposal.adminPasswordHash : 'nexus2026'
    };
  }

  function generatePortalData(client, requestedServiceType, existingProposal = null) {
    const candidateItems = (existingProposal && (existingProposal.items || existingProposal.investmentBreakdown)) || (client && (client.items || client.investmentBreakdown)) || null;
    const cat = detectServiceCategory(candidateItems || requestedServiceType || (client && client.serviceType));

    let serviceKey = 'Website Development';
    if (cat === 'VIDEO_PHOTO') {
      serviceKey = 'Video & Photo Production';
    } else if (cat === 'WEB_DEV') {
      serviceKey = 'Website Development';
    } else {
      serviceKey = normalizeServiceType(requestedServiceType || (client && client.serviceType) || (client && client.packageTier), candidateItems);
    }

    const tmpl = SERVICE_TEMPLATES[serviceKey] || SERVICE_TEMPLATES['Website Development'];
    const clientName = (client && (client.company || client.name)) ? (client.company || client.name).trim() : 'Valued Client';
    const slug = generateSlug(clientName);

    const base = interpolate(tmpl, clientName);
    const p = base.portal || {};

    const portalId = 'portal-' + (client && client.id ? client.id : Date.now());
    const projectTitle = `${clientName} — ${serviceKey}`;

    return {
      id: portalId,
      clientId: client ? client.id : null,
      clientName: clientName,
      slug: slug,
      projectTitle: projectTitle,
      subtitle: p.subtitle || `${serviceKey} project showcase · Awaiting kickoff`,
      adminPasswordHash: 'nexus2026',
      overallStatus: p.overallStatus || 'Not Started',
      currentStage: p.currentStage || 'Project Onboarding',
      dayProgress: p.dayProgress || 'Day 0 of 21 Business Days',
      kickoff_date: (p.overallStatus === 'In Progress') ? ((typeof getUaeIsoString === 'function') ? getUaeIsoString() : new Date().toISOString()) : null,
      kickoffDate: (p.overallStatus === 'In Progress') ? ((typeof getUaeIsoString === 'function') ? getUaeIsoString() : new Date().toISOString()) : null,
      deliverablesList: p.deliverablesList || [],
      tasksChecklist: (p.tasksChecklist && p.tasksChecklist.length > 0) ? p.tasksChecklist : [
        { id: 'task-1', title: 'Custom Website Design & Wireframes', subtext: 'High-fidelity desktop and mobile layouts', completed: true },
        { id: 'task-2', title: 'Product Catalog & Dynamic Inventory Schema', subtext: 'E-commerce and product architecture setup', completed: true },
        { id: 'task-3', title: 'Advanced Product Filtering & Search Engine', subtext: 'Instant facet filters, category sorting and search bar', completed: false },
        { id: 'task-4', title: 'WhatsApp Direct Checkout & Order Routing', subtext: '1-click ordering mechanism and enquiry webhook capture', completed: false },
        { id: 'task-5', title: 'Basic On-Page SEO & Meta Tags', subtext: 'Keyword tags, OpenGraph sharing cards and sitemap generation', completed: false },
        { id: 'task-6', title: 'Testing, Cloud Edge Deployment & SSL Handover', subtext: 'Cross-browser audit, Core Web Vitals optimization and DNS point', completed: false }
      ],
      timelineSteps: p.timelineSteps || [],
      payments: p.payments || [],
      filesAndLinks: p.filesAndLinks || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  }

  return {
    SERVICE_TEMPLATES,
    DEFAULT_DEPLOYMENT_ORIGIN,
    getDeploymentOrigin,
    generateSlug,
    generateProposalUrl,
    generatePortalUrl,
    detectServiceCategory,
    normalizeServiceType,
    generateProposalData,
    generatePortalData
  };
});
