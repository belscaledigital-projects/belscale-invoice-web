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
  const DEFAULT_DEPLOYMENT_ORIGIN = 'https://novaraenexus-invoice-web.vercel.app';

  const DEFAULT_TEMPLATE_LIST = [
    {
      id: 'digital-marketing',
      name: 'Digital Marketing / Social Media Management',
      serviceType: 'Digital Marketing / Social Media Management',
      category: 'Digital Marketing',
      type: 'both',
      badge: 'Interactive · Wave + Tiles + Offer Toggle',
      eyebrowLabel: 'SOCIAL MEDIA PROPOSAL',
      heroHeadlineTemplate: 'Scale predictable growth & brand authority for {{clientName}}.',
      heroSubheading: 'Interactive content production, short-form reels, feed architecture, and full-funnel social management built exclusively for {{clientName}}.',
      aimHeading: 'Campaign Aim & Growth Objective',
      aimDescription: 'Build a repeatable monthly social growth engine for {{clientName}} combining scroll-stopping P1/R1/PRO1 content formats, targeted paid amplification, and consistent community conversion loops.',
      interactiveMode: 'digital-marketing',
      listPriceMultiplier: 1.25,
      defaultServices: [
        {
          title: 'Monthly Social Strategy, Grid Curation & Copywriting',
          description: 'Content pillars, hook scripting, bio architecture, caption copy, and hashtag strategy tailored to {{clientName}}.',
          qty: 1,
          rate: 900
        },
        {
          title: 'Short-Form Reels & Editorial Post Production (16 Assets/mo)',
          description: 'Motion graphics, vertical 9:16 Reels editing, carousel posts (P1/R1), and promotional assets (PRO1).',
          qty: 1,
          rate: 1400
        },
        {
          title: 'Paid Ad Management & Monthly Analytics Reporting',
          description: 'Meta/IG campaign setup, pixel & CAPI event tracking, retargeting loops, and executive monthly scorecard.',
          qty: 1,
          rate: 500
        }
      ],
      contentTiles: [
        { code: 'P1', kind: 'posts', title: 'Authority Carousel', detail: 'High-save educational breakdown & problem-solution swipe post' },
        { code: 'P2', kind: 'posts', title: 'Brand Proof Graphic', detail: 'Client transformation, testimonial, and trust-building static frame' },
        { code: 'R1', kind: 'reels', title: 'Hook-Driven Short Reel', detail: '15–30s fast-paced vertical reel with kinetic captions & trending audio' },
        { code: 'R2', kind: 'reels', title: 'Behind-the-Scenes Story Reel', detail: 'Founder / craftsmanship spotlight crafted for organic shareability' },
        { code: 'PRO1', kind: 'production', title: 'Hero Product Showcase Cut', detail: 'Studio-graded 4K promotional spotlight for paid ad prospecting' },
        { code: 'PRO2', kind: 'production', title: 'Offer & Conversion Motion Ad', detail: 'Direct-response promotional creative driving WhatsApp & web leads' }
      ],
      defaultDeliverables: [
        '16 curated monthly feed posts & short-form Reels (P1, R1, PRO1 matrix)',
        'Complete profile, bio, and story highlight optimization',
        'Meta Business Portfolio & Conversions API (CAPI) tracking setup',
        'Interactive monthly content calendar with 1-click approvals',
        'Monthly ROI, reach, engagement, and lead attribution report'
      ],
      defaultTimeline: [
        { phase: 'WEEK 1', days: 'Week 1', title: 'Audit, Content Pillars & Scripting', description: 'Brand onboarding, account audit, pixel verification, and monthly script approvals.' },
        { phase: 'WEEK 2', days: 'Week 2', title: 'Batch Production & Post-Editing', description: 'Filming/editing P1 posts, R1 reels, and PRO1 hero creatives.' },
        { phase: 'WEEK 3', days: 'Week 3', title: 'Calendar Launch & Paid Campaigns', description: 'Scheduled daily publishing, story hooks, and Meta/IG traffic activation.' },
        { phase: 'WEEK 4', days: 'Week 4', title: 'Optimization & Monthly Cycle Review', description: 'Creative winner scaling, audience tuning, and next-month cycle kickoff.' }
      ],
      whyWorkWithUs: [
        { title: 'Interactive Creative Engine', description: 'Every P1 post, R1 reel, and PRO1 campaign ad is engineered around measurable retention and qualified DM/web enquiries.' },
        { title: 'Hands-Off Monthly Cadence', description: 'Approve your monthly cycle once—we handle scripting, cutting, scheduling, and ad optimization end-to-end.' },
        { title: 'Transparent Offer Pricing', description: 'Clear bundled retainer pricing vs. individual a-la-carte production list rates.' },
        { title: 'Direct Creative Partner Access', description: 'Fast turnaround via dedicated WhatsApp & Portal workspace with zero agency bottleneck.' }
      ],
      nextSteps: [
        'Review sections & toggle between List Price vs. Your Bundled Offer below',
        'Accept and confirm this proposal via Email or WhatsApp',
        'Share Meta Business Manager & Instagram access during Week 1 kickoff',
        'Approve the first P1/R1/PRO1 content batch within 5 business days'
      ],
      termsAndConditions: '1. Monthly retainer initiates upon 50% onboarding deposit.\n2. Client provides timely feedback on monthly P1/R1/PRO1 batch within 48 hours.\n3. Ad spend budget is billed directly by Meta/Google to client payment method.\n4. 15-day notice required for scope adjustments prior to next monthly cycle.',
      portal: {
        subtitle: 'Social media growth & content engine · Monthly cycle',
        overallStatus: 'Not Started',
        currentStage: 'Week 1: Audit & Content Pillars',
        dayProgress: 'Cycle Day 0 of 30 Days',
        deliverablesList: [
          { id: 'del-1', name: 'Social Audit & CAPI Tracking Setup', details: 'Bio optimization, highlights, pixel/CAPI verification', status: 'PENDING', note: 'Week 1 onboarding' },
          { id: 'del-2', name: 'Content Matrix (P1/R1/PRO1 Script Deck)', details: 'Monthly hooks, visual direction, and post calendar map', status: 'PENDING', note: 'Week 1 deliverable' },
          { id: 'del-3', name: 'Edited Asset Batch (16 Deliverables)', details: 'Curated carousel graphics, Reels cuts, and motion promo ads', status: 'PENDING', note: 'Week 2 production' },
          { id: 'del-4', name: 'Publishing & Paid Ad Launch', details: 'Scheduled posts + Meta/IG acquisition campaign activation', status: 'PENDING', note: 'Week 3 launch' },
          { id: 'del-5', name: 'Monthly Growth Scorecard', details: 'Reach, engagement, CPL, and next-cycle scaling plan', status: 'PENDING', note: 'Week 4 review' }
        ],
        tasksChecklist: [
          { id: 'task-1', title: 'Instagram/TikTok Access & Brand Kit Upload', subtext: 'Grant partner access and upload raw logos/brand media', completed: false },
          { id: 'task-2', title: 'Approve Monthly Content Pillars & Hooks', subtext: 'Sign off on P1/R1/PRO1 topic slate for this cycle', completed: false },
          { id: 'task-3', title: 'Production Batch Delivery & Review', subtext: 'Review edited Reels & feed assets inside Google Drive', completed: false },
          { id: 'task-4', title: 'Go-Live Scheduling & Ad Optimization', subtext: 'Live publishing cadence and weekly performance tuning', completed: false }
        ],
        timelineSteps: [
          { days: 'WEEK 1', title: 'Audit & Strategy Alignment', description: 'Access setup, audience research, and P1/R1/PRO1 scripting.' },
          { days: 'WEEK 2', title: 'Batch Content Production', description: 'Editing, graphic carousels, captions, and approval round.' },
          { days: 'WEEK 3', title: 'Publishing & Campaign Launch', description: 'Scheduled rollout and paid traffic activation.' },
          { days: 'WEEK 4', title: 'Analytics & Cycle Optimization', description: 'Monthly scorecard and next sprint prep.' }
        ]
      }
    },

    {
      id: 'website-development',
      name: 'Website Development',
      serviceType: 'Website Development',
      category: 'Website Development',
      type: 'both',
      badge: 'Hero · Tech Stack · 4-Phase Sprint',
      eyebrowLabel: 'WEBSITE DEVELOPMENT PROPOSAL',
      heroHeadlineTemplate: 'Turn browsers into enquiries for {{clientName}}.',
      heroSubheading: 'A bespoke, high-converting digital platform and responsive web experience crafted exclusively for {{clientName}}.',
      aimHeading: 'Project Objective & Technical Architecture',
      aimDescription: 'Design and engineer a fast, mobile-first website and conversion funnel for {{clientName}} featuring custom UI/UX, clean tech stack, CMS manageability, and direct WhatsApp/CRM lead capture.',
      interactiveMode: 'standard',
      defaultServices: [
        { title: 'Bespoke UI/UX Strategy & Visual Design', description: 'Custom wireframes, responsive breakpoints, and brand-matched interface system.', qty: 1, rate: 950 },
        { title: 'Full-Stack Web Development & CMS Setup', description: 'Production frontend engineering, interactive pages, dynamic catalog, and CMS.', qty: 1, rate: 1500 },
        { title: 'On-Page SEO & Core Web Vitals Optimization', description: 'Metadata, schema, speed tuning, SSL security, and domain handover.', qty: 1, rate: 300 }
      ],
      contentTiles: [],
      defaultDeliverables: [
        'Complete responsive custom website source code & production deployment',
        'Admin/CMS access to update pages, services, and media effortlessly',
        'Automated WhatsApp enquiry & lead form integration',
        'SSL certificate, DNS routing & Core Web Vitals speed tuning',
        '30 days of post-launch priority support warranty'
      ],
      defaultTimeline: [
        { phase: 'PHASE 1', days: 'PHASE 1', title: 'Sprint Kickoff & Wireframing', description: 'Brief review, asset collection, sitemap, and architecture confirmation.' },
        { phase: 'PHASE 2', days: 'PHASE 2', title: 'UI/UX Design Sprint', description: 'High-fidelity desktop & mobile mockups and visual approval.' },
        { phase: 'PHASE 3', days: 'PHASE 3', title: 'Production Development', description: 'Full coding, interactive pages, CMS setup, and lead integrations.' },
        { phase: 'PHASE 4', days: 'PHASE 4', title: 'QA Testing & Live Launch', description: 'Cross-device QA, speed audit, and live domain switch.' }
      ],
      whyWorkWithUs: [
        { title: 'Custom Builds, Zero Bloat', description: 'Tailored code and visuals sculpted specifically for {{clientName}} without heavy theme bloat.' },
        { title: 'Rapid 21-Day Turnaround', description: 'Focused sprint cadence from discovery kickoff to live production launch.' },
        { title: 'Engineered for Conversion', description: 'Clear visual hierarchy, WhatsApp CTAs, and fast load times that convert visitors into leads.' },
        { title: 'Direct Developer Access', description: 'Collaborate directly with the build team throughout every sprint milestone.' }
      ],
      nextSteps: [
        'Approve and confirm this proposal to lock your development sprint',
        'Submit the 50% initial commitment deposit',
        'Complete the onboarding questionnaire & share domain/brand assets',
        'Sprint kickoff call scheduled within 24 hours'
      ],
      termsAndConditions: '1. 50% initial deposit required to commence Sprint Phase 1.\n2. Remaining 50% due upon staging sign-off prior to live domain transfer.\n3. Includes up to 2 revision rounds during UI/UX Design Sprint.\n4. Hosting/domain third-party fees are billed separately at cost unless specified.',
      portal: {
        subtitle: 'Custom website & conversion storefront · 4-phase sprint',
        overallStatus: 'Not Started',
        currentStage: 'Sprint Onboarding & Asset Collection',
        dayProgress: 'Day 0 of 21 Business Days',
        deliverablesList: [
          { id: 'del-1', name: 'Brand & Asset Onboarding', details: 'Logos, copy, product imagery, and domain registrar access', status: 'PENDING', note: 'Phase 1' },
          { id: 'del-2', name: 'UI/UX Visual Prototypes', details: 'Interactive desktop & mobile layout mockups', status: 'PENDING', note: 'Phase 2' },
          { id: 'del-3', name: 'Core Responsive Build & CMS', details: 'Frontend engineering, pages, and content management setup', status: 'PENDING', note: 'Phase 3' },
          { id: 'del-4', name: 'WhatsApp & Lead Routing Integration', details: 'Form webhooks, instant WhatsApp CTA, and email alerts', status: 'PENDING', note: 'Phase 3' },
          { id: 'del-5', name: 'QA Audit & Domain Launch', details: 'Speed tuning, SSL setup, and production go-live', status: 'PENDING', note: 'Phase 4' }
        ],
        tasksChecklist: [
          { id: 'task-1', title: 'Upload Brand Assets & Copy Deck', subtext: 'Share logo files, brand colors, and page text', completed: false },
          { id: 'task-2', title: 'Approve Homepage & Mobile Wireframes', subtext: 'Review interactive prototype layout before coding', completed: false },
          { id: 'task-3', title: 'Staging Environment Walkthrough', subtext: 'Test interactive pages, speed, and forms on staging link', completed: false },
          { id: 'task-4', title: 'DNS Pointing & Production Go-Live', subtext: 'Live domain launch with active SSL security', completed: false }
        ],
        timelineSteps: [
          { days: 'PHASE 1', title: 'Sprint Kickoff & Asset Collection', description: 'Briefing review, asset upload, and architecture confirmation.' },
          { days: 'PHASE 2', title: 'Design Sprint', description: 'Visual design mockup iteration and client design approval.' },
          { days: 'PHASE 3', title: 'Production Development & Integrations', description: 'Full frontend coding, CMS setup, and lead forms.' },
          { days: 'PHASE 4', title: 'QA Testing & Live Launch', description: 'Cross-browser audit, speed testing, and domain switch.' }
        ]
      }
    },

    {
      id: 'branding-design',
      name: 'Branding & Creative Design',
      serviceType: 'Branding & Creative Design',
      category: 'Branding & Design',
      type: 'both',
      badge: 'Identity · Guidelines · Revision Rounds',
      eyebrowLabel: 'BRANDING & CREATIVE PROPOSAL',
      heroHeadlineTemplate: 'Build an unmistakable visual identity for {{clientName}}.',
      heroSubheading: 'Comprehensive logo architecture, brand typography, color science, and commercial collateral crafted for {{clientName}}.',
      aimHeading: 'Brand Identity Objective',
      aimDescription: 'Create a timeless, high-authority brand system for {{clientName}} spanning master vector logos, brand guidelines, packaging/collateral mockups, and structured revision rounds.',
      interactiveMode: 'standard',
      defaultServices: [
        { title: 'Brand Positioning & Visual Direction Moodboards', description: 'Competitive audit, archetype definition, and curated aesthetic directions.', qty: 1, rate: 850 },
        { title: 'Master Logo Suite & Vector Design (3 Concepts + Revisions)', description: 'Primary logo, secondary lockup, monogram mark, and 2 refinement rounds.', qty: 1, rate: 1200 },
        { title: 'Brand Guidelines Bible & Collateral Starter Kit', description: 'Color palette (HEX/CMYK), typography hierarchy, business cards & social kit.', qty: 1, rate: 500 }
      ],
      contentTiles: [],
      defaultDeliverables: [
        'Master vector logo files (SVG, AI, EPS, PNG, PDF)',
        'Comprehensive Brand Guidelines PDF manual (typography, colors, spacing)',
        '2 structured revision rounds included on chosen direction',
        'Print-ready stationery & social media avatar/banner kit',
        '100% full commercial ownership rights upon final settlement'
      ],
      defaultTimeline: [
        { phase: 'PHASE 1', days: 'Days 1–3', title: 'Brand Discovery & Moodboards', description: 'Questionnaire synthesis and visual direction alignment.' },
        { phase: 'PHASE 2', days: 'Days 4–8', title: 'Logo Concept Presentation', description: 'Three distinct identity routes shown in real-world mockups.' },
        { phase: 'PHASE 3', days: 'Days 9–12', title: 'Revision Rounds & Brand Bible', description: 'Refinements, palette lock, typography pairing, and guidelines PDF.' },
        { phase: 'PHASE 4', days: 'Days 13–15', title: 'Master Vector Export & Handover', description: 'Final asset archive delivery across all print and digital formats.' }
      ],
      whyWorkWithUs: [
        { title: 'Timeless Visual Craft', description: 'Designed from scratch with balanced geometry—never generic stock icons.' },
        { title: 'Clear Revision Structure', description: 'Two dedicated refinement rounds ensure complete confidence before final export.' },
        { title: 'Print & Digital Ready', description: 'Tested to scale crisply from 16px favicons up to large-format signage.' },
        { title: 'Complete Ownership Transfer', description: 'Every vector source file and guideline belongs 100% to {{clientName}}.' }
      ],
      nextSteps: [
        'Approve this proposal to reserve design sprint capacity',
        'Submit the 50% initial brand exploration deposit',
        'Complete the 15-minute creative personality brief',
        'Review initial logo concepts within 5 business days'
      ],
      termsAndConditions: '1. Includes 3 initial logo directions and 2 structured revision rounds on selected concept.\n2. Final vector source files release upon receipt of remaining 50% balance.\n3. Font license purchases (if paid typefaces selected) are billed at cost with client approval.',
      portal: {
        subtitle: 'Brand identity system & collateral kit · Design sprint',
        overallStatus: 'Not Started',
        currentStage: 'Brand Discovery & Moodboard Alignment',
        dayProgress: 'Day 0 of 15 Business Days',
        deliverablesList: [
          { id: 'del-1', name: 'Discovery Brief & Moodboards', details: 'Aesthetic benchmarks and color/typography direction', status: 'PENDING', note: 'Phase 1' },
          { id: 'del-2', name: '3 Distinct Logo Concepts', details: 'Presented with real-world signage & digital mockups', status: 'PENDING', note: 'Phase 2' },
          { id: 'del-3', name: 'Refinement Rounds (Up to 2 Rounds)', details: 'Precision vector adjustments on selected concept', status: 'PENDING', note: 'Phase 3' },
          { id: 'del-4', name: 'Brand Guidelines & Master Zip Archive', details: 'Style bible PDF + SVG/EPS/PNG/AI source deliverables', status: 'PENDING', note: 'Final handover' }
        ],
        tasksChecklist: [
          { id: 'task-1', title: 'Complete Brand Discovery Questionnaire', subtext: 'Share target audience, inspirations, and preferences', completed: false },
          { id: 'task-2', title: 'Select Direction From Concept Presentation', subtext: 'Choose lead concept to advance to refinement rounds', completed: false },
          { id: 'task-3', title: 'Approve Final Typography & Brand Bible', subtext: 'Sign off on color codes and usage rules', completed: false },
          { id: 'task-4', title: 'Download Master Vector & Collateral Pack', subtext: 'Full archive unlocked on final milestone completion', completed: false }
        ],
        timelineSteps: [
          { days: 'Days 1–3', title: 'Discovery & Moodboards', description: 'Brand personality alignment and visual research.' },
          { days: 'Days 4–8', title: 'Identity Concept Exploration', description: 'Presentation of 3 tailored logo concepts.' },
          { days: 'Days 9–12', title: 'Refinements & Style Manual', description: 'Revisions and comprehensive brand book layout.' },
          { days: 'Days 13–15', title: 'Master Vector Handover', description: 'Delivery of all print and digital vector files.' }
        ]
      }
    },

    {
      id: 'video-production',
      name: 'Video Production & Reels Package',
      serviceType: 'Video & Photo Production',
      category: 'Video Production',
      type: 'both',
      badge: 'Shoot Scope · Editing Specs · Delivery',
      eyebrowLabel: 'VIDEO & REELS PRODUCTION PROPOSAL',
      heroHeadlineTemplate: 'Capture authority with cinema-grade visuals for {{clientName}}.',
      heroSubheading: 'Full pre-production scripting, multi-angle 4K filming, vertical Reels cutting, and precision color & sound design for {{clientName}}.',
      aimHeading: 'Production Objective & Shoot Scope',
      aimDescription: 'Direct, film, and edit high-retention commercial video assets and vertical 9:16 Reels for {{clientName}} to elevate brand prestige and fuel social & paid media conversion.',
      interactiveMode: 'standard',
      defaultServices: [
        { title: 'Pre-Production Creative Scripting & Shot List', description: 'Concept storyboard, hook scripts, location checklist, and shoot scheduling.', qty: 1, rate: 800 },
        { title: 'On-Location 4K Shoot Day (Cinema Cam + Lighting + Pro Audio)', description: 'Half/full day production crew, gimbal/tripod rigs, and studio wireless audio.', qty: 1, rate: 1500 },
        { title: 'Post-Production Editing, Monthly Reels Pack & Color Grade', description: 'Dynamic pacing cuts, sound design, animated subtitles, and 9:16 + 16:9 exports.', qty: 1, rate: 950 }
      ],
      contentTiles: [],
      defaultDeliverables: [
        '8–12 edited vertical 9:16 Reels / Shorts ready for Instagram, TikTok & YouTube',
        '1 hero widescreen 16:9 brand showcase commercial cut (4K)',
        'Cinema LUT color grading, licensed music & SFX audio mix',
        'Motion-tracked dynamic captions & custom thumbnail frames',
        '2 rounds of post-production editing revisions'
      ],
      defaultTimeline: [
        { phase: 'PHASE 1', days: 'PHASE 1', title: 'Creative Brief & Shot Planning', description: 'Hook scripting, storyboard approval, and shoot calendar lock.' },
        { phase: 'PHASE 2', days: 'PHASE 2', title: 'On-Location Production Shoot', description: '4K filming, studio lighting setup, and crisp audio recording.' },
        { phase: 'PHASE 3', days: 'PHASE 3', title: 'Assembly Editing & Subtitle Cut', description: 'Narrative assembly, dynamic hooks, and initial draft delivery.' },
        { phase: 'PHASE 4', days: 'PHASE 4', title: 'Color Grade, Sound Mix & Master Exports', description: 'Final polish, client revisions, and multi-format cloud delivery.' }
      ],
      whyWorkWithUs: [
        { title: 'Cinema-Grade Hardware', description: 'Shot on 4K high-dynamic-range cinema cameras with pro studio audio.' },
        { title: 'Retention-Edited Pacing', description: 'First 3 seconds engineered to hook attention cleanly on social feeds.' },
        { title: 'Multi-Format Efficiency', description: 'One coordinated shoot yields widescreen commercial cuts and vertical Reels.' },
        { title: 'Rapid Post Turnaround', description: 'Structured review links with frame-accurate revision turnaround.' }
      ],
      nextSteps: [
        'Approve this proposal to reserve crew and shoot date',
        'Submit the 50% initial production deposit',
        'Align on hooks and shot list during pre-production call',
        'Execute shoot day and receive first cuts within 5 business days'
      ],
      termsAndConditions: '1. 50% deposit required to lock crew, gear, and shoot schedule.\n2. Rescheduling requires 72 hours advance notice prior to shoot day.\n3. Includes 2 consolidated revision rounds per deliverable cut.\n4. Raw unedited camera footage archive available separately upon request.',
      portal: {
        subtitle: 'Commercial video & Reels production · Active shoot schedule',
        overallStatus: 'Not Started',
        currentStage: 'Pre-Production & Shot Planning',
        dayProgress: 'Day 0 of 21 Business Days',
        deliverablesList: [
          { id: 'del-1', name: 'Script Deck & Shot List', details: 'Storyboard, hook lines, wardrobe/location checklist', status: 'PENDING', note: 'Phase 1' },
          { id: 'del-2', name: 'Principal Shoot Day Execution', details: 'Multi-angle 4K filming, lighting, and studio audio', status: 'PENDING', note: 'Phase 2' },
          { id: 'del-3', name: 'Vertical Reels Pack & Hero Cut V1', details: 'Rough cuts with music, motion typography & captions', status: 'PENDING', note: 'Phase 3' },
          { id: 'del-4', name: 'Final Color-Graded 4K Exports', details: 'Approved 9:16 Reels + 16:9 master files uploaded to Drive', status: 'PENDING', note: 'Final delivery' }
        ],
        tasksChecklist: [
          { id: 'task-1', title: 'Confirm Shoot Date & Location Access', subtext: 'Lock calendar slot and location permissions', completed: false },
          { id: 'task-2', title: 'Approve Hook Scripts & Shot Checklist', subtext: 'Sign off on key talking points and B-roll scenes', completed: false },
          { id: 'task-3', title: 'Review First Edit Drafts', subtext: 'Provide timecoded notes for V2 polish pass', completed: false },
          { id: 'task-4', title: 'Download Approved Master Reels & Hero Video', subtext: 'All formats ready for publishing and ads', completed: false }
        ],
        timelineSteps: [
          { days: 'PHASE 1', title: 'Creative Brief & Shot Planning', description: 'Concept alignment and shoot scheduling.' },
          { days: 'PHASE 2', title: 'Production & Shoot Day', description: 'On-site filming and photography capture.' },
          { days: 'PHASE 3', title: 'Post-Production & Draft Cuts', description: 'Assembly editing, captions, and client feedback.' },
          { days: 'PHASE 4', title: 'Final Color, Audio & Delivery', description: 'Master exports uploaded in 9:16 and 16:9 formats.' }
        ]
      }
    },

    {
      id: 'seo-growth',
      name: 'SEO & Google Growth',
      serviceType: 'SEO & Google Growth',
      category: 'SEO & Growth',
      type: 'both',
      badge: 'Audit · Technical SEO · Monthly Retainer',
      eyebrowLabel: 'SEO & GOOGLE GROWTH PROPOSAL',
      heroHeadlineTemplate: 'Capture high-intent search demand for {{clientName}}.',
      heroSubheading: 'Full technical SEO architecture, high-intent keyword authority, Google Business optimization, and transparent ranking growth for {{clientName}}.',
      aimHeading: 'Search Growth Objective',
      aimDescription: 'Audit, resolve technical bottlenecks, and rank {{clientName}} at the top of Google Search & Maps for commercial buyer keywords that drive compounding organic enquiries month-over-month.',
      interactiveMode: 'standard',
      defaultServices: [
        { title: 'Comprehensive Technical SEO & Speed Audit', description: 'Crawl diagnostics, indexation fixes, schema markup, and Core Web Vitals tuning.', qty: 1, rate: 750 },
        { title: 'On-Page Keyword Optimization & Content Architecture', description: 'Landing page optimization, service silos, meta hierarchy, and search-intent content.', qty: 1, rate: 950 },
        { title: 'Local SEO, Authority Link Building & Monthly Reporting', description: 'Google Business Profile optimization, quality backlinks, and live rank tracker.', qty: 1, rate: 600 }
      ],
      contentTiles: [],
      defaultDeliverables: [
        'Full 40-point Technical SEO, Indexing & Speed Remediation Report',
        'Commercial Buyer Keyword Map & Competitor Gap Blueprint',
        'Optimized title tags, H1-H3 hierarchy, internal linking & JSON-LD Schema',
        'Google Business Profile & local citation optimization',
        'Monthly organic traffic, keyword rank & enquiry conversion report'
      ],
      defaultTimeline: [
        { phase: 'PHASE 1', days: 'Days 1–7', title: 'Technical Audit & Keyword Blueprint', description: 'Search Console, GA4 audit, crawl cleanup, and high-intent keyword mapping.' },
        { phase: 'PHASE 2', days: 'Days 8–15', title: 'On-Page & Schema Implementation', description: 'Meta optimization, Core Web Vitals fixes, and structured JSON-LD data.' },
        { phase: 'PHASE 3', days: 'Days 16–24', title: 'Content Silos & Local Authority', description: 'Service landing page expansion, local listings, and clean backlinks.' },
        { phase: 'PHASE 4', days: 'Days 25–30', title: 'Rank Tracking & Growth Reporting', description: 'Monthly executive scorecard covering impressions, clicks, and calls.' }
      ],
      whyWorkWithUs: [
        { title: 'Commercial-Intent Focus', description: 'We target buyer keywords that generate leads and phone calls, not empty vanity traffic.' },
        { title: 'White-Hat Technical Precision', description: 'Clean code structure, schema markup, and editorial quality built for long-term updates.' },
        { title: 'Transparent Live Metrics', description: 'Full visibility inside Google Search Console, GA4, and monthly ranking reports.' },
        { title: 'Compounding Organic ROI', description: 'Unlike ads that stop the day spend pauses, SEO equity compounds every month.' }
      ],
      nextSteps: [
        'Confirm this SEO proposal to initiate Week 1 technical crawl',
        'Grant collaborator access to CMS, Google Search Console & GA4',
        'Review prioritized keyword targets during kickoff call',
        'Receive Technical Audit & Phase 2 action log in Week 1'
      ],
      termsAndConditions: '1. Monthly retainer initiates upon deposit confirmation.\n2. CMS, Search Console, and Google Business Profile access required prior to Phase 2.\n3. Organic search growth compounds over 60–120 days; monthly reporting tracks milestones transparently.',
      portal: {
        subtitle: 'Technical SEO & Google visibility sprint · Monthly growth',
        overallStatus: 'Not Started',
        currentStage: 'Technical Audit & Search Console Setup',
        dayProgress: 'Cycle Day 0 of 30 Days',
        deliverablesList: [
          { id: 'del-1', name: '40-Point Technical SEO & Crawl Audit', details: 'Broken link fixes, sitemap, robots, and CWV speed audit', status: 'PENDING', note: 'Days 1–7' },
          { id: 'del-2', name: 'High-Intent Keyword & Competitor Map', details: 'Priority commercial keyword blueprint for core services', status: 'PENDING', note: 'Days 1–7' },
          { id: 'del-3', name: 'On-Page Optimization & JSON-LD Schema', details: 'Meta tags, headings, internal links, and rich snippets', status: 'PENDING', note: 'Days 8–15' },
          { id: 'del-4', name: 'Google Business Profile & Authority Signals', details: 'Map pack optimization and high-trust local citations', status: 'PENDING', note: 'Days 16–24' },
          { id: 'del-5', name: 'Monthly Rank & Organic Conversion Report', details: 'Impressions, top-10 keyword moves, and organic leads', status: 'PENDING', note: 'End of cycle' }
        ],
        tasksChecklist: [
          { id: 'task-1', title: 'Share Search Console, GA4 & CMS Access', subtext: 'Add team collaborator permissions for audit implementation', completed: false },
          { id: 'task-2', title: 'Approve Priority Commercial Keywords', subtext: 'Confirm target city + service keywords to rank', completed: false },
          { id: 'task-3', title: 'Verify Technical & On-Page Updates Live', subtext: 'Confirm schema & speed improvements deployed cleanly', completed: false },
          { id: 'task-4', title: 'Review Monthly Search Growth Report', subtext: 'Inspect organic click growth and next sprint targets', completed: false }
        ],
        timelineSteps: [
          { days: 'Days 1–7', title: 'Technical Audit & Keyword Map', description: 'Search Console, crawl diagnostics, and target keyword blueprint.' },
          { days: 'Days 8–15', title: 'On-Page & Schema Deployment', description: 'Metadata, internal links, and speed optimizations.' },
          { days: 'Days 16–24', title: 'Content & Local Authority', description: 'SEO copy pages and Google Maps ranking signals.' },
          { days: 'Days 25–30', title: 'Executive SEO Report', description: 'Rank movements, organic traffic, and next cycle strategy.' }
        ]
      }
    },

    {
      id: 'custom-blank',
      name: 'Custom / Blank',
      serviceType: 'Custom Service',
      category: 'Custom',
      type: 'both',
      badge: 'Clean Slate · Fully Editable',
      eyebrowLabel: 'PROJECT PROPOSAL',
      heroHeadlineTemplate: 'Tailored solution crafted for {{clientName}}.',
      heroSubheading: 'Custom scope, deliverables, and transparent pricing prepared exclusively for {{clientName}}.',
      aimHeading: 'Project Objective',
      aimDescription: 'Deliver a custom engagement tailored precisely to {{clientName}}\'s business goals and milestones.',
      interactiveMode: 'standard',
      defaultServices: [
        { title: '', description: '', qty: 1, rate: 0 }
      ],
      contentTiles: [],
      defaultDeliverables: [
        'Custom deliverables defined per agreed scope of work'
      ],
      defaultTimeline: [
        { phase: 'PHASE 1', days: 'Phase 1', title: 'Project Kickoff', description: 'Initial alignment and scope confirmation.' },
        { phase: 'PHASE 2', days: 'Phase 2', title: 'Execution & Review', description: 'Core implementation and milestone delivery.' },
        { phase: 'PHASE 3', days: 'Phase 3', title: 'Final Handover', description: 'Sign-off and final delivery.' }
      ],
      whyWorkWithUs: [
        { title: 'Tailored Execution', description: 'Scoped around your exact timeline and business objectives.' },
        { title: 'Transparent Milestones', description: 'Clear deliverables and upfront commercial clarity.' }
      ],
      nextSteps: [
        'Review custom scope & pricing',
        'Confirm engagement to initiate Phase 1'
      ],
      termsAndConditions: '1. 50% upon acceptance, 50% upon completion.\n2. Quotation valid for 15 days from date of issue.\n3. Additional out-of-scope requests quoted separately.',
      portal: {
        subtitle: 'Custom project portal · Active workspace',
        overallStatus: 'Not Started',
        currentStage: 'Project Kickoff',
        dayProgress: 'Day 0 of Project Sprint',
        deliverablesList: [
          { id: 'del-1', name: 'Project Kickoff & Scope Alignment', details: 'Initial briefing and requirements confirmation', status: 'PENDING', note: 'Phase 1' },
          { id: 'del-2', name: 'Core Deliverable Milestone', details: 'Primary execution deliverables per custom scope', status: 'PENDING', note: 'Phase 2' }
        ],
        tasksChecklist: [
          { id: 'task-1', title: 'Initial Onboarding & Assets', subtext: 'Confirm requirements and share starter assets', completed: false },
          { id: 'task-2', title: 'Final Sign-off & Handover', subtext: 'Approve completed deliverables', completed: false }
        ],
        timelineSteps: [
          { days: 'Phase 1', title: 'Kickoff', description: 'Requirements alignment and setup.' },
          { days: 'Phase 2', title: 'Execution', description: 'Core work and client review.' },
          { days: 'Phase 3', title: 'Handover', description: 'Final approval and delivery.' }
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
    const defaultServices = defaultServicesRaw.map(s => ({
      title: String((s && (s.title || s.name || s.item)) || '').trim(),
      description: String((s && (s.description || s.desc)) || '').trim(),
      qty: Math.max(1, Number(s && s.qty) || 1),
      rate: Math.max(0, Number(s && (s.rate !== undefined ? s.rate : s.amount)) || 0),
      is_free: Boolean(s && s.is_free)
    }));

    const contentTilesRaw = Array.isArray(src.contentTiles) ? src.contentTiles : (Array.isArray(fallback.contentTiles) ? fallback.contentTiles : []);
    const contentTiles = contentTilesRaw.map((t, idx) => ({
      code: String((t && t.code) || `T${idx + 1}`).trim(),
      kind: String((t && t.kind) || 'posts').trim().toLowerCase(),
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
      heroSubheading: String(src.heroSubheading || fallback.heroSubheading || '').trim(),
      aimHeading: String(src.aimHeading || src.objectiveSubtitle || fallback.aimHeading || 'Project Objective').trim(),
      aimDescription: String(src.aimDescription || src.projectObjective || fallback.aimDescription || '').trim(),
      interactiveMode: src.interactiveMode || fallback.interactiveMode || (id === 'digital-marketing' ? 'digital-marketing' : 'standard'),
      listPriceMultiplier: Number(src.listPriceMultiplier || fallback.listPriceMultiplier || 1.25),
      defaultServices,
      defaultDeliverables,
      contentTiles,
      defaultTimeline,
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
    for (const item of stored) {
      if (!item || !item.id) continue;
      const clean = sanitizeTemplateRecord(item, defaultById.get(item.id) || null);
      if (!seenIds.has(clean.id)) {
        seenIds.add(clean.id);
        result.push(clean);
      }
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
      return list.find(t => t.id === 'website-development') || list[0];
    }
    return list.find(t => t.id === 'website-development') || list[0];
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
    return 'Website Development';
  }

  function interpolate(obj, clientName) {
    const safeName = clientName || 'Valued Client';
    if (typeof obj === 'string') {
      return obj
        .replace(/\{\{clientName\}\}/g, safeName)
        .replace(/\{clientName\}/g, safeName);
    }
    if (Array.isArray(obj)) {
      return obj.map(item => interpolate(item, safeName));
    }
    if (obj && typeof obj === 'object') {
      const res = {};
      for (const k of Object.keys(obj)) {
        res[k] = interpolate(obj[k], safeName);
      }
      return res;
    }
    return obj;
  }

  function buildScopeCardsFromTemplate(tmpl, clientName, candidateItems, cat) {
    const base = interpolate(tmpl, clientName);
    if (Array.isArray(base.defaultServices) && base.defaultServices.length > 0 && base.id !== 'custom-blank') {
      const mapped = base.defaultServices.filter(s => s.title).map(s => ({
        title: s.title,
        description: s.description || 'Included scope deliverable.'
      }));
      if (mapped.length > 0) return mapped;
    }
    if (cat === 'DYNAMIC_ITEMS' && Array.isArray(candidateItems) && candidateItems.length > 0) {
      return candidateItems.map(it => ({
        title: it.name || it.item || it.title || 'Service Scope Item',
        description: it.desc || it.description || 'Delivered according to master scope specifications.'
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
      tmpl = getServiceTemplateByIdOrName('website-development');
    }

    const clientName = (client && (client.company || client.name)) ? (client.company || client.name).trim() : 'Valued Client';
    const slug = generateSlug(clientName);
    const base = interpolate(tmpl, clientName);

    const today = new Date().toISOString().substring(0, 10);
    const exp = new Date();
    exp.setDate(exp.getDate() + 15);

    const propId = existingProposal ? existingProposal.id : (client && client.id ? 'prop-' + client.id : 'prop-' + Date.now());
    const number = existingProposal && existingProposal.number ? existingProposal.number : ('PROP-' + Math.floor(100 + Math.random() * 900));

    let scopeCards = buildScopeCardsFromTemplate(base, clientName, candidateItems, cat);
    if (existingProposal && Array.isArray(existingProposal.scopeOfWork) && existingProposal.scopeOfWork.length > 0) {
      scopeCards = existingProposal.scopeOfWork;
    }

    let breakdown = (base.defaultServices || []).filter(s => s.title || s.rate > 0).map(s => ({
      item: s.title || 'Service Item',
      description: s.description || '',
      amount: (Number(s.qty) || 1) * (Number(s.rate) || 0),
      is_discount: false,
      is_free: Boolean(s.is_free || ((Number(s.qty) || 1) * (Number(s.rate) || 0) === 0))
    }));
    let total = breakdown.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

    if (candidateItems && Array.isArray(candidateItems) && candidateItems.length > 0) {
      breakdown = candidateItems.map(it => {
        const title = it.name || it.description || it.item || it.title || it.desc || 'Service Item';
        const cost = (it.total !== undefined && it.total !== null)
          ? Number(it.total)
          : ((it.estimatedCost !== undefined && it.estimatedCost !== null)
              ? Number(it.estimatedCost)
              : ((it.amount !== undefined && it.amount !== null)
                  ? Number(it.amount)
                  : ((Number(it.qty) || 1) * (Number(it.rate) || Number(it.price) || 0))));
        return {
          item: title,
          description: it.desc || it.description || '',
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
      listPriceMultiplier: base.listPriceMultiplier || 1.25,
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
      investmentBreakdown: breakdown,
      totalFee: total,
      paymentTerms,
      deliverables: (existingProposal && existingProposal.deliverables) || base.defaultDeliverables || [],
      nextSteps: (existingProposal && existingProposal.nextSteps) || base.nextSteps || [],
      terms: (existingProposal && existingProposal.terms) || base.termsAndConditions || '',
      contactEmail: 'belscaledigital@gmail.com',
      contactPhone: '+971 54 271 3775',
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
      tmpl = getServiceTemplateByIdOrName('website-development');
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

    return {
      id: portalId,
      clientId: client ? client.id : null,
      clientName,
      slug,
      templateId: base.id,
      serviceType: serviceLabel,
      projectTitle,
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
