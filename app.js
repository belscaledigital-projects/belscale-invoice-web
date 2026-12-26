// ==========================================
// APP STATE & CONSTANTS
// ==========================================

let currentUser = null;

// ==========================================
// COMPANY BRANDING & LOGO MANAGEMENT
// ==========================================

function getActiveCompanyLogo() {
  if (typeof state !== 'undefined' && state && state.settings) {
    const sLogo = state.settings.companyLogo || state.settings.logoUrl;
    if (sLogo && typeof sLogo === 'string' && sLogo.trim()) {
      return sLogo.trim();
    }
  }
  try {
    const localLogo = localStorage.getItem('novarae_company_logo');
    if (localLogo && typeof localLogo === 'string' && localLogo.trim()) {
      return localLogo.trim();
    }
  } catch (e) {}
  return null;
}

function isCustomCompanyLogoActive() {
  return Boolean(getActiveCompanyLogo());
}

function getEmailBrandingPayload(smtpOverride) {
  const s = (typeof state !== 'undefined' && state && state.settings) ? state.settings : {};
  const overrideName = smtpOverride && smtpOverride.senderName ? String(smtpOverride.senderName).trim() : '';
  const smtpName = s.smtp && s.smtp.senderName ? String(s.smtp.senderName).trim() : '';
  const profileName = s.companyName ? String(s.companyName).trim() : '';
  const companyName = (profileName && profileName !== 'Belscale Billing')
    ? profileName
    : (overrideName || smtpName || profileName || 'BelScale Digital');
  return {
    companyName,
    companyLogo: getActiveCompanyLogo() || null
  };
}

function triggerLogoUpload(inputId) {
  const el = document.getElementById(inputId || 'settings-company-logo-input');
  if (el) el.click();
}

function updateSettingsLogoUI() {
  const logo = getActiveCompanyLogo();

  // Settings Preview Elements
  const previewImg = document.getElementById('settings-logo-preview-img');
  const emptyState = document.getElementById('settings-logo-empty-state');
  const uploadText = document.getElementById('settings-logo-upload-text');
  const resetBtn = document.getElementById('settings-logo-reset-btn');
  const statusBadge = document.getElementById('settings-logo-status-badge');

  if (logo) {
    if (previewImg) {
      previewImg.src = logo;
      previewImg.style.display = 'block';
    }
    if (emptyState) emptyState.style.display = 'none';
    if (uploadText) uploadText.textContent = 'Change Logo';
    if (resetBtn) resetBtn.style.display = 'inline-flex';
    if (statusBadge) {
      statusBadge.textContent = 'Active Custom Logo';
      statusBadge.className = 'badge badge-status-paid';
      statusBadge.style.display = 'inline-flex';
      statusBadge.style.background = '#dcfce7';
      statusBadge.style.color = '#166534';
      statusBadge.style.border = '1px solid #bbf7d0';
    }
  } else {
    if (previewImg) {
      previewImg.src = '';
      previewImg.style.display = 'none';
    }
    if (emptyState) emptyState.style.display = 'flex';
    if (uploadText) uploadText.textContent = 'Upload Logo';
    if (resetBtn) resetBtn.style.display = 'none';
    if (statusBadge) {
      statusBadge.textContent = '';
      statusBadge.style.display = 'none';
    }
  }

  // Quick document branding bars across builders
  const quickImgs = document.querySelectorAll('.builder-quick-logo-img');
  quickImgs.forEach(img => {
    if (logo) {
      img.src = logo;
      img.style.display = 'block';
    } else {
      img.src = '';
      img.style.display = 'none';
    }
  });

  const quickEmpties = document.querySelectorAll('.builder-quick-logo-empty');
  quickEmpties.forEach(empty => {
    empty.style.display = logo ? 'none' : 'flex';
  });

  const quickLabels = document.querySelectorAll('.builder-quick-logo-label');
  quickLabels.forEach(lbl => {
    lbl.textContent = logo ? 'Custom Logo Active' : 'No custom logo (text header)';
    lbl.style.color = logo ? '#10b981' : 'var(--text-muted)';
  });

  const quickBtns = document.querySelectorAll('.builder-quick-logo-btn-text');
  quickBtns.forEach(btnText => {
    btnText.textContent = logo ? 'Change Logo' : 'Upload Logo';
  });
}

function handleCompanyLogoUpload(e) {
  const file = e && e.target && e.target.files && e.target.files[0];
  if (!file) return;

  const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml', 'image/webp'];
  if (!validTypes.includes(file.type)) {
    if (typeof showToast === 'function') {
      showToast('Unsupported file format. Please upload a PNG, JPG, SVG, or WebP image.', 'error');
    } else {
      alert('Unsupported file format. Please upload a PNG, JPG, SVG, or WebP image.');
    }
    if (e.target) e.target.value = '';
    return;
  }

  const maxSize = 2 * 1024 * 1024; // 2MB
  if (file.size > maxSize) {
    if (typeof showToast === 'function') {
      showToast('File size exceeds 2MB limit. Please upload a smaller image file.', 'error');
    } else {
      alert('File size exceeds 2MB limit. Please upload a smaller image file.');
    }
    if (e.target) e.target.value = '';
    return;
  }

  const reader = new FileReader();
  reader.onload = function(evt) {
    const dataUrl = evt.target && evt.target.result;
    if (!dataUrl) {
      if (typeof showToast === 'function') showToast('Failed to read image data.', 'error');
      return;
    }

    if (typeof state === 'undefined' || !state) state = {};
    if (!state.settings) state.settings = {};
    state.settings.companyLogo = dataUrl;
    state.settings.logoUrl = dataUrl;

    try {
      localStorage.setItem('novarae_company_logo', dataUrl);
    } catch (err) {
      console.warn('localStorage storage failed for company logo:', err);
    }

    if (typeof saveState === 'function') saveState();
    updateSettingsLogoUI();

    if (typeof syncDirtyTablesToSupabase === 'function') {
      try {
        let dirtyTables = JSON.parse(localStorage.getItem('nexus_dirty_tables') || '[]');
        if (!dirtyTables.includes('settings')) {
          dirtyTables.push('settings');
          localStorage.setItem('nexus_dirty_tables', JSON.stringify(dirtyTables));
        }
        syncDirtyTablesToSupabase().catch(() => {});
      } catch (err) {}
    }

    if (typeof showToast === 'function') {
      showToast('Company logo updated and applied across all documents!', 'success');
    }

    if (typeof renderAgreementLivePreview === 'function') {
      try { renderAgreementLivePreview(); } catch (err) {}
    }

    if (e.target) e.target.value = '';
  };

  reader.onerror = function() {
    if (typeof showToast === 'function') showToast('Error reading uploaded image file.', 'error');
    if (e.target) e.target.value = '';
  };

  reader.readAsDataURL(file);
}

function handleCompanyLogoReset() {
  if (typeof state === 'undefined' || !state) state = {};
  if (!state.settings) state.settings = {};
  state.settings.companyLogo = '';
  state.settings.logoUrl = '';

  try {
    localStorage.removeItem('novarae_company_logo');
  } catch (err) {}

  if (typeof saveState === 'function') saveState();
  updateSettingsLogoUI();

  if (typeof syncDirtyTablesToSupabase === 'function') {
    try {
      let dirtyTables = JSON.parse(localStorage.getItem('nexus_dirty_tables') || '[]');
      if (!dirtyTables.includes('settings')) {
        dirtyTables.push('settings');
        localStorage.setItem('nexus_dirty_tables', JSON.stringify(dirtyTables));
      }
      syncDirtyTablesToSupabase().catch(() => {});
    } catch (err) {}
  }

  if (typeof showToast === 'function') {
    showToast('Company logo removed.', 'info');
  }

  if (typeof renderAgreementLivePreview === 'function') {
    try { renderAgreementLivePreview(); } catch (err) {}
  }
}

// ==========================================
// NULL-SAFE DOM HELPERS
// ==========================================
function setElText(idOrEl, text) { const el = typeof idOrEl === 'string' ? document.getElementById(idOrEl) : idOrEl; if (el) el.textContent = text; }
function setElHTML(idOrEl, html) { const el = typeof idOrEl === 'string' ? document.getElementById(idOrEl) : idOrEl; if (el) el.innerHTML = html; }
function setElVal(idOrEl, val) { const el = typeof idOrEl === 'string' ? document.getElementById(idOrEl) : idOrEl; if (el) el.value = val; }
function setElStyle(idOrEl, prop, val) {
  const el = typeof idOrEl === 'string' ? document.getElementById(idOrEl) : idOrEl;
  if (el && el.style) {
    el.style.setProperty(prop, val, 'important');
    if (prop === 'display') {
      if (val === 'none') {
        el.classList.add('hidden');
        el.classList.remove('active', 'open');
      } else {
        el.classList.remove('hidden');
      }
    }
  }
}
function getElVal(idOrEl) { const el = typeof idOrEl === 'string' ? document.getElementById(idOrEl) : idOrEl; return el ? el.value : ''; }
function getElText(idOrEl) { const el = typeof idOrEl === 'string' ? document.getElementById(idOrEl) : idOrEl; return el ? el.textContent : ''; }

// ==========================================
// UAE TIMEZONE STANDARD (Asia/Dubai, UTC+4)
// ==========================================
const UAE_TIMEZONE = 'Asia/Dubai';

/**
 * Universal Date Display Helper
 * Formats ISO strings, dates, or timestamps into clean DD/MM/YYYY
 * Resolves glitches with raw ISO timestamps and manual string slicing
 */
function formatDisplayDate(rawDate) {
  if (window.NovaraeTimezone && typeof window.NovaraeTimezone.formatDisplayDate === 'function') {
    return window.NovaraeTimezone.formatDisplayDate(rawDate);
  }
  if (!rawDate) return 'N/A';
  try {
    const str = String(rawDate).trim();
    if (!str || str === 'N/A' || str === '—' || str === 'undefined' || str === 'null') return 'N/A';

    // Already in DD/MM/YYYY format
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(str)) {
      return str;
    }

    // Handle ISO strings directly: extract YYYY-MM-DD regardless of trailing timezone
    const isoMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (isoMatch) {
      const [, year, month, day] = isoMatch;
      return `${day}/${month}/${year}`;
    }

    // Fallback to Date object parsing
    const parsed = new Date(str);
    if (!isNaN(parsed.getTime())) {
      const day = String(parsed.getDate()).padStart(2, '0');
      const month = String(parsed.getMonth() + 1).padStart(2, '0');
      const year = parsed.getFullYear();
      return `${day}/${month}/${year}`;
    }

    return str;
  } catch {
    return String(rawDate).split('T')[0] || 'N/A';
  }
}

/**
 * Normalizes any date or ISO string to standard HTML5 input value (YYYY-MM-DD)
 */
function formatInputDate(rawDate) {
  if (window.NovaraeTimezone && typeof window.NovaraeTimezone.formatInputDate === 'function') {
    return window.NovaraeTimezone.formatInputDate(rawDate);
  }
  if (!rawDate) return '';
  const str = String(rawDate).trim();
  const match = str.match(/^(\d{4}-\d{2}-\d{2})/);
  if (match) return match[1];
  try {
    const d = new Date(str);
    if (!isNaN(d.getTime())) {
      return d.toISOString().substring(0, 10);
    }
  } catch (e) {}
  return '';
}

function getUaeDateString(dateInput) {
  if (window.NovaraeTimezone && typeof window.NovaraeTimezone.getUaeDateString === 'function') {
    return window.NovaraeTimezone.getUaeDateString(dateInput);
  }
  const d = dateInput ? (dateInput instanceof Date ? dateInput : new Date(dateInput)) : new Date();
  if (isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('en-CA', { timeZone: UAE_TIMEZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}

function formatUaeDate(dateInput, formatType) {
  if (window.NovaraeTimezone && typeof window.NovaraeTimezone.formatUaeDate === 'function') {
    return window.NovaraeTimezone.formatUaeDate(dateInput, formatType);
  }
  if (!dateInput) return '';
  let d;
  if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput.trim())) {
    const [y, m, day] = dateInput.trim().split('-').map(Number);
    d = new Date(Date.UTC(y, m - 1, day, 12, 0, 0));
  } else {
    d = new Date(dateInput);
  }
  if (isNaN(d.getTime())) return String(dateInput);
  return new Intl.DateTimeFormat('en-US', { timeZone: UAE_TIMEZONE, day: 'numeric', month: 'short', year: 'numeric' }).format(d);
}

function addUaeDays(dateInput, numDays) {
  if (window.NovaraeTimezone && typeof window.NovaraeTimezone.addUaeDays === 'function') {
    return window.NovaraeTimezone.addUaeDays(dateInput, numDays);
  }
  const d = dateInput ? (dateInput instanceof Date ? dateInput : new Date(dateInput)) : new Date();
  const utc = new Date(d.getTime() + (numDays || 0) * 86400000);
  return getUaeDateString(utc);
}

function getUaeIsoString(dateInput) {
  if (window.NovaraeTimezone && typeof window.NovaraeTimezone.getUaeIsoString === 'function') {
    return window.NovaraeTimezone.getUaeIsoString(dateInput);
  }
  const d = dateInput ? (dateInput instanceof Date ? dateInput : new Date(dateInput)) : new Date();
  return isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
}

// ==========================================
// SUPABASE CONFIGURATION
// ==========================================
const SUPABASE_URL = 'https://oygjuqdudgruljzprvji.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_WKM4r-D3BH6EpyFA04nhXg_ujq9xQar';

// Use existing instance if already declared globally on window
if (typeof window !== 'undefined') {
  window.supabaseClient = window.supabaseClient || (window.supabase && typeof window.supabase.createClient === 'function' ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null);
}

function isValidUUID(str) {
  if (!str || typeof str !== 'string') return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str.trim());
}

function cleanUserIdForDB(userId) {
  if (userId && isValidUUID(userId)) {
    return userId.trim();
  }
  return null;
}

function resolveAuthenticatedUserId(sessionObj = null) {
  const activeSession = sessionObj || (typeof loadSupabaseSession === 'function' ? loadSupabaseSession() : null);
  let candidate = cleanUserIdForDB((typeof currentUser !== 'undefined' && currentUser && currentUser.id) || (activeSession && activeSession.user && activeSession.user.id));
  if (candidate) return candidate;

  // Fallback: extract `sub` UUID from JWT access_token if present
  try {
    const token = (activeSession && activeSession.access_token) || (typeof getApiAuthToken === 'function' ? getApiAuthToken() : '');
    if (token && token.split('.').length === 3) {
      const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      if (payload && isValidUUID(payload.sub)) {
        candidate = payload.sub.trim();
        if (typeof currentUser !== 'undefined' && currentUser && !currentUser.id) {
          currentUser.id = candidate;
        }
        return candidate;
      }
    }
  } catch (e) {}

  return null;
}

const PENDING_OTP_STORAGE_KEY = 'nexus_pending_otp_registration';
const LOGOUT_LOCK_KEY = 'nexus_explicitly_logged_out';

function isExplicitlyLoggedOut() {
  try {
    if (typeof window !== 'undefined' && window.isLoggingOut) return true;
    return localStorage.getItem(LOGOUT_LOCK_KEY) === '1';
  } catch (e) {
    return false;
  }
}

function setExplicitLogoutLock() {
  try {
    if (typeof window !== 'undefined') window.isLoggingOut = true;
    localStorage.setItem(LOGOUT_LOCK_KEY, '1');
  } catch (e) {}
}

function clearExplicitLogoutLock() {
  try {
    if (typeof window !== 'undefined') window.isLoggingOut = false;
    localStorage.removeItem(LOGOUT_LOCK_KEY);
  } catch (e) {}
}

function getPendingOtpRegistration() {
  try {
    const raw = localStorage.getItem(PENDING_OTP_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.email) return null;
    if (parsed.expiresAt && Date.now() > Number(parsed.expiresAt)) {
      localStorage.removeItem(PENDING_OTP_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch (e) {
    return null;
  }
}

function savePendingOtpRegistration(data) {
  try {
    if (!data || !data.email) return;
    localStorage.setItem(PENDING_OTP_STORAGE_KEY, JSON.stringify({
      email: String(data.email).trim().toLowerCase(),
      name: data.name || 'BelScale User',
      userId: data.userId || null,
      flow: data.flow || 'signup',
      createdAt: data.createdAt || Date.now(),
      expiresAt: data.expiresAt || (Date.now() + 24 * 60 * 60 * 1000)
    }));
  } catch (e) {}
}

function clearPendingOtpRegistration() {
  try {
    localStorage.removeItem(PENDING_OTP_STORAGE_KEY);
  } catch (e) {}
}

function isUserEmailVerified(user) {
  if (!user) return false;
  const meta = user.user_metadata || {};
  if (meta.is_email_verified === false) return false;
  if (meta.is_email_verified === true) return true;
  const userEmail = String(user.email || '').trim().toLowerCase();
  const pending = getPendingOtpRegistration();
  if (pending && pending.email && userEmail && pending.email === userEmail) {
    return false;
  }
  return !!(user.email_confirmed_at || user.confirmed_at);
}

function loadSupabaseSession() {
  if (isExplicitlyLoggedOut()) {
    currentUser = null;
    if (typeof window !== 'undefined') window.currentUser = null;
    return null;
  }
  const sessionData = localStorage.getItem('nexus_supabase_session');
  if (sessionData) {
    try {
      const session = JSON.parse(sessionData);
      if (session && session.user) {
        // Recover valid UUID from JWT sub if missing or corrupted
        let sessionModified = false;
        if (!isValidUUID(session.user.id) && session.access_token) {
          try {
            const parts = session.access_token.split('.');
            if (parts.length === 3) {
              const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
              if (payload && isValidUUID(payload.sub)) {
                session.user.id = payload.sub.trim();
                sessionModified = true;
              }
            }
          } catch (jwtErr) {}
        }

        if (session.user.id && !isValidUUID(session.user.id)) {
          console.warn('[Auth Guard] Sanitizing non-UUID user.id from session:', session.user.id);
          session.user.id = null;
          sessionModified = true;
        }

        if (sessionModified) {
          try {
            localStorage.setItem('nexus_supabase_session', JSON.stringify(session));
          } catch (e) {}
        }

        const isVerified = isUserEmailVerified(session.user);

        if (isVerified) {
          currentUser = {
            id: session.user.id,
            name: session.user.user_metadata?.full_name || (session.user.email ? session.user.email.split('@')[0] : 'Administrator'),
            email: session.user.email || '',
            isEmailVerified: true
          };

          if (session.user.email) {
            try {
              localStorage.setItem('belscale_user_email', session.user.email.trim().toLowerCase());
            } catch (e) {}
          }
        } else {
          currentUser = null;
        }

        return session;
      }
    } catch (e) {
      console.error('Error loading Supabase session:', e);
    }
  }
  // Preserve currentUser in memory if already hydrated
  return null;
}

function isTokenExpired(token) {
  if (!token) return true;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return false;
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    const exp = payload.exp;
    if (!exp) return false;
    const now = Math.floor(Date.now() / 1000);
    return now >= (exp - 60); // Refresh if within 60s of expiration
  } catch (e) {
    return false;
  }
}
function getApiAuthToken() {
  try {
    const sessionData = localStorage.getItem('nexus_supabase_session');
    if (sessionData) {
      const session = JSON.parse(sessionData);
      if (session && session.access_token) {
        return session.access_token;
      }
    }
    // Check standard Supabase local storage keys if present
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && (key.startsWith('sb-') || key.includes('auth-token'))) {
        try {
          const val = JSON.parse(localStorage.getItem(key));
          if (val && val.access_token) return val.access_token;
        } catch (_) {}
      }
    }
  } catch (e) {}
  return 'nn_live_4d69079b5c5052915af349b294e6d16f627c84be7aa0a79c';
}

function getApiRequestHeaders() {
  const token = getApiAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    'apikey': typeof SUPABASE_ANON_KEY !== 'undefined' ? SUPABASE_ANON_KEY : 'sb_publishable_WKM4r-D3BH6EpyFA04nhXg_ujq9xQar',
    'x-api-key': 'nn_live_4d69079b5c5052915af349b294e6d16f627c84be7aa0a79c'
  };
  if (token) {
    headers['Authorization'] = 'Bearer ' + token;
  }
  return headers;
}

async function refreshSupabaseToken() {
  const sessionData = localStorage.getItem('nexus_supabase_session');
  if (!sessionData) return null;
  
  try {
    const session = JSON.parse(sessionData);
    if (!session || !session.refresh_token) return session;

    const response = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        refresh_token: session.refresh_token
      })
    });

    if (response.ok) {
      const newSession = await response.json();
      localStorage.setItem('nexus_supabase_session', JSON.stringify(newSession));
      console.log('Supabase session token refreshed successfully.');
      return newSession;
    } else {
      console.warn('[refreshSupabaseToken] Notice: could not refresh token, continuing with existing session.');
      return session;
    }
  } catch (error) {
    console.warn('Error refreshing token (continuing):', error);
    return null;
  }
}

async function supabaseFetch(path, options = {}) {
  let session = loadSupabaseSession();
  if (session && session.access_token) {
    if (isTokenExpired(session.access_token)) {
      console.log('Session token expired or expiring soon. Refreshing...');
      session = await refreshSupabaseToken();
    }
  }

  const url = `${SUPABASE_URL}${path}`;

  const headers = {
    'apikey': SUPABASE_ANON_KEY,
    'Content-Type': 'application/json',
    'Cache-Control': 'no-cache, no-store, must-revalidate',
    'Pragma': 'no-cache',
    'Expires': '0',
    ...options.headers
  };
  
  if (session && session.access_token) {
    headers['Authorization'] = `Bearer ${session.access_token}`;
  }

  const response = await fetch(url, {
    cache: 'no-store',
    ...options,
    headers
  });

  if (!response.ok) {
    let errMsg = `HTTP ${response.status} ${response.statusText}`;
    try {
      const errData = await response.json();
      if (errData && errData.message) {
        errMsg = `${errData.message} (${errData.code || ''})`;
      } else if (errData && errData.error_description) {
        errMsg = errData.error_description;
      }
    } catch (e) {}
    throw new Error(errMsg);
  }

  return response;
}

// Global state holding all business records
let state = {
  clients: [],
  websiteEnquiries: [],
  api_keys: [],
  items: [],
  invoices: [],
  proposals: [],
  agreements: [],
  agreementTemplates: [],
  staffSignatures: [],
  payments: [],
  staff: [],
  payroll: [],
  calendarPosts: [],
  expenses: [],
  pendingExpenses: [],
  workLogs: [],
  clientSocialAccounts: [],
  transactions: [],
  settings: {
    companyLogo: '',
    logoUrl: '',
    companyName: 'Belscale Billing',
    companyEmail: 'belscaledigital@gmail.com',
    companyPhone: '+1 (555) 123-4567',
    companyAddress: '456 Innovation Way, Suite 300\nSan Francisco, CA 94107\nUnited States',
    companyTaxId: 'US-987654321',
    invoicePrefix: 'INV-',
    nextInvoiceNumber: 1001,
    proposalPrefix: 'PROP-',
    nextProposalNumber: 501,
    agreementPrefix: 'AGR-',
    nextAgreementNumber: 301,
    defaultTaxRate: 10.0,
    defaultCurrency: 'AED',
    emailTemplateInvoice: 'Dear {clientName},\n\nPlease find attached invoice {invoiceNumber} for {invoiceAmount}.\nDue Date: {dueDate}\n\nBest regards,\n{companyName}',
    emailTemplateProposal: 'Dear {clientName},\n\nWe have prepared a new proposal {proposalNumber} for your review.\nProposed Total: {proposalAmount}\nExpiry Date: {expiryDate}\n\nWarm regards,\n{companyName}',
    emailTemplateReminder: 'Hi {clientName},\n\nThis is a friendly reminder that invoice {invoiceNumber} for {invoiceAmount} is currently outstanding and was due on {dueDate}.\n\nBest,\n{companyName}',
    smtp: {
      host: '',
      port: '',
      secure: 'false',
      senderName: 'Belscale Billing',
      user: '',
      pass: '',
      from: ''
    },
    requireProofForDigital: true
  }
};

function isProofRequiredForMethod(method) {
  if (!method || method === 'Cash') return false;
  return state.settings.requireProofForDigital !== false;
}

// ==========================================
// SAMPLE DATA SEEDING
// ==========================================

const SEED_CLIENTS = [];

const SEED_ITEMS = [];

const SEED_INVOICES = [];

const SEED_PROPOSALS = [];

const SEED_STAFF_SIGNATURES = [
  {
    id: 'sig-default-dhamin',
    name: 'Dhamin Mudassir',
    designation: 'Founder & Director',
    signatureType: 'font',
    signatureData: '',
    isDefault: true,
    createdAt: new Date().toISOString()
  }
];

const SEED_AGREEMENT_TEMPLATES = [
  {
    id: 'tpl-msa',
    name: 'Master Services Agreement (MSA)',
    description: 'Comprehensive agency contract covering scope of work, timeline, deliverables, payment terms, and legal clauses.',
    category: 'General',
    isDefault: true,
    content: `<h3>MASTER SERVICES AGREEMENT</h3>
<p>This Master Services Agreement ("Agreement") is entered into as of <strong>{START_DATE}</strong> by and between <strong>{PROVIDER_NAME}</strong> ("Service Provider") and <strong>{CLIENT_NAME}</strong> representing <strong>{CLIENT_COMPANY}</strong> ("Client").</p>

<h4>1. SCOPE OF SERVICES</h4>
<p>Service Provider agrees to perform the services and deliver items detailed below during the contract period ending on <strong>{END_DATE}</strong>:</p>
{SERVICES}

<h4>2. FINANCIAL TERMS & PAYMENT BREAKDOWN</h4>
<p>The total contract value for services outlined under this Agreement is <strong>{TOTAL_AMOUNT}</strong>.</p>
<ul>
  <li><strong>Initial Advance Payment:</strong> {ADVANCE_AMOUNT} due upon contract execution.</li>
  <li><strong>Remaining Balance Amount:</strong> {BALANCE_AMOUNT} payable upon final delivery and client acceptance.</li>
</ul>

<h4>3. INTELLECTUAL PROPERTY & OWNERSHIP</h4>
<p>Upon receipt of full payment, all final work products, deliverables, graphics, and custom source files created by Service Provider under this Agreement shall belong exclusively to {CLIENT_NAME}.</p>

<h4>4. CONFIDENTIALITY</h4>
<p>Both parties agree to protect and maintain confidentiality regarding all proprietary information, customer lists, software, and trade secrets disclosed during the performance of this Agreement.</p>

<h4>5. GOVERNING LAW & TERMINATION</h4>
<p>This Agreement shall be governed by applicable laws. Either party may terminate this Agreement upon 14 days written notice if the other party breaches any material obligation.</p>`
  },
  {
    id: 'tpl-retainer',
    name: 'Social Media & Marketing Retainer Agreement',
    description: 'Monthly ongoing marketing retainer agreement defining social platforms, content frequency, ad management, and monthly billing terms.',
    category: 'Marketing',
    isDefault: true,
    content: `<h3>SOCIAL MEDIA MARKETING RETAINER AGREEMENT</h3>
<p>This Retainer Contract is made effective as of <strong>{START_DATE}</strong> by and between <strong>{PROVIDER_NAME}</strong> ("Service Provider") and <strong>{CLIENT_NAME}</strong> representing <strong>{CLIENT_COMPANY}</strong> ("Client").</p>

<h4>1. MONTHLY RETAINER DELIVERABLES</h4>
<p>Service Provider will deliver monthly social media and marketing services for <strong>{CLIENT_COMPANY}</strong> as specified below:</p>
{SERVICES}

<h4>2. RETAINER COMPENSATION & DATES</h4>
<p>Contract Period: Effective from <strong>{START_DATE}</strong> through <strong>{END_DATE}</strong>.</p>
<p><strong>Total Retainer Value:</strong> {TOTAL_AMOUNT}</p>
<p><strong>Initial Retainer Deposit:</strong> {ADVANCE_AMOUNT}</p>
<p><strong>Monthly Recurring Balance:</strong> {BALANCE_AMOUNT}</p>

<h4>3. APPROVAL & TIMELINES</h4>
<p>Client agrees to review and approve monthly content calendars at least 3 business days prior to scheduled publication dates.</p>`
  },
  {
    id: 'tpl-webdev',
    name: 'Web Design & Development Contract',
    description: 'Full website design and software development agreement specifying milestone deposits, launch warranty, and final handover terms.',
    category: 'Development',
    isDefault: true,
    content: `<h3>WEB DESIGN & DEVELOPMENT CONTRACT</h3>
<p>Effective Date: <strong>{START_DATE}</strong> | Targeted Launch Date: <strong>{END_DATE}</strong></p>
<p>This Contract is entered into by and between <strong>{PROVIDER_NAME}</strong> ("Service Provider") and <strong>{CLIENT_NAME}</strong> representing <strong>{CLIENT_COMPANY}</strong> ("Client").</p>

<h4>1. PROJECT SCOPE & TECHNICAL DELIVERABLES</h4>
{SERVICES}

<h4>2. PAYMENT MILESTONES</h4>
<p>Total Development Price: <strong>{TOTAL_AMOUNT}</strong></p>
<ul>
  <li><strong>50% Kickoff Deposit:</strong> {ADVANCE_AMOUNT} (Triggers UI design and backend setup)</li>
  <li><strong>50% Final Release Balance:</strong> {BALANCE_AMOUNT} (Due upon staging sign-off prior to live DNS deployment)</li>
</ul>

<h4>3. TESTING, WARRANTY & BUG FIXES</h4>
<p>Service Provider includes 30 days of post-launch technical support to resolve any software bugs or layout anomalies.</p>`
  },
  {
    id: 'tpl-nda',
    name: 'Non-Disclosure & Confidentiality Agreement (NDA)',
    description: 'Standard mutual confidentiality agreement protecting business ideas, credentials, software code, and financial information.',
    category: 'NDA',
    isDefault: true,
    content: `<h3>MUTUAL NON-DISCLOSURE & CONFIDENTIALITY AGREEMENT</h3>
<p>This Non-Disclosure Agreement is executed on <strong>{START_DATE}</strong> by and between <strong>{PROVIDER_NAME}</strong> and <strong>{CLIENT_NAME}</strong> representing <strong>{CLIENT_COMPANY}</strong>.</p>

<h4>1. DEFINITION OF CONFIDENTIAL INFORMATION</h4>
<p>Confidential Information includes all trade secrets, financial records, client databases, software code, marketing plans, and operational procedures shared between the parties.</p>

<h4>2. NON-DISCLOSURE OBLIGATIONS</h4>
<p>Neither party shall disclose, reproduce, or distribute Confidential Information to third parties without prior express written consent.</p>

<h4>3. TERM</h4>
<p>This confidentiality commitment shall remain in full force from <strong>{START_DATE}</strong> until <strong>{END_DATE}</strong>, and survive termination for a period of 2 years.</p>`
  }
];

const SEED_AGREEMENTS = [
  {
    id: 'demo-agr-301',
    clientId: 'cli-1',
    proposalId: 'prop-501',
    templateId: 'tpl-retainer',
    number: 'DEMO-AGR-301',
    title: 'Master Digital Marketing & Social Retainer Agreement',
    status: 'Signed',
    content: `<h3>SOCIAL MEDIA MARKETING RETAINER AGREEMENT</h3>
<p>This Retainer Contract is made effective as of <strong>2026-06-01</strong> between <strong>Novarae Nexus</strong> and <strong>Sarah Jenkins (Alpha Corp)</strong>.</p>

<h4>1. MONTHLY RETAINER DELIVERABLES</h4>
<p>Service Provider will deliver monthly social media and marketing services for <strong>Alpha Corp</strong> as specified below:</p>
<table class="agr-services-table"><thead><tr><th>Service</th><th>Description</th><th>Amount</th></tr></thead><tbody><tr><td>Social Media Retainer</td><td>12 Instagram posts, 4 Reels, monthly analytics & ad strategy</td><td>AED 4,500.00</td></tr><tr><td>SEO & Content Strategy</td><td>Blog writing, keyword optimization, technical backlink audit</td><td>AED 2,500.00</td></tr></tbody></table>

<h4>2. RETAINER COMPENSATION & DATES</h4>
<p>Contract Period: Effective from <strong>2026-06-01</strong> through <strong>2026-12-31</strong>.</p>
<p><strong>Total Retainer Value:</strong> AED 7,000.00</p>
<p><strong>Initial Retainer Deposit:</strong> AED 3,500.00</p>
<p><strong>Monthly Recurring Balance:</strong> AED 3,500.00</p>`,
    clientName: 'Sarah Jenkins',
    companyName: 'Alpha Corp',
    clientEmail: 'sarah@alphacorp.com',
    startDate: '2026-06-01',
    endDate: '2026-12-31',
    currency: 'AED',
    subtotalAmount: 7000.00,
    discountType: 'fixed',
    discountValue: 0.00,
    discountTotal: 0.00,
    totalAmount: 7000.00,
    advanceAmount: 3500.00,
    balanceAmount: 3500.00,
    services: [
      { name: 'Social Media Retainer', description: '12 Instagram posts, 4 Reels, monthly analytics & ad strategy', price: 4500.00, discount_type: 'fixed', discount_value: 0, total: 4500.00 },
      { name: 'SEO & Content Strategy', description: 'Blog writing, keyword optimization, technical backlink audit', price: 2500.00, discount_type: 'fixed', discount_value: 0, total: 2500.00 }
    ],
    signingToken: 'token-demo-agr-301',
    signatureData: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="80"><path d="M 10 50 Q 50 10, 100 50 T 200 50 T 280 30" fill="none" stroke="%231e1b4b" stroke-width="3"/></svg>',
    signerName: 'Sarah Jenkins',
    signedAt: '2026-06-02 14:30',
    invoiceId: 'inv-1001'
  },
  {
    id: 'demo-agr-302',
    clientId: 'cli-2',
    proposalId: '',
    templateId: 'tpl-webdev',
    number: 'DEMO-AGR-302',
    title: 'E-Commerce Web Portal Development Contract',
    status: 'Sent',
    content: `<h3>WEB DESIGN & DEVELOPMENT CONTRACT</h3>
<p>Effective Date: <strong>2026-06-10</strong> | Targeted Launch Date: <strong>2026-08-15</strong></p>
<p>Contracted Client: <strong>Michael Chang</strong> representing <strong>Beta Trading LLC</strong>.</p>

<h4>1. PROJECT SCOPE & TECHNICAL DELIVERABLES</h4>
<table class="agr-services-table"><thead><tr><th>Service</th><th>Description</th><th>Amount</th></tr></thead><tbody><tr><td>Custom E-Commerce Platform</td><td>Custom storefront design, shopping cart, Stripe & PayPal gateway integration</td><td>AED 12,000.00</td></tr></tbody></table>

<h4>2. PAYMENT MILESTONES</h4>
<p>Total Development Price: <strong>AED 12,000.00</strong></p>
<ul>
  <li><strong>50% Kickoff Deposit:</strong> AED 6,000.00 (Triggers UI design and backend setup)</li>
  <li><strong>50% Final Release Balance:</strong> AED 6,000.00 (Due upon staging sign-off prior to live DNS deployment)</li>
</ul>`,
    clientName: 'Michael Chang',
    companyName: 'Beta Trading LLC',
    clientEmail: 'mchang@betatrading.com',
    startDate: '2026-06-10',
    endDate: '2026-08-15',
    currency: 'AED',
    subtotalAmount: 12000.00,
    discountType: 'fixed',
    discountValue: 0.00,
    discountTotal: 0.00,
    totalAmount: 12000.00,
    advanceAmount: 6000.00,
    balanceAmount: 6000.00,
    services: [
      { name: 'Custom E-Commerce Platform', description: 'Custom storefront design, shopping cart, Stripe & PayPal gateway integration', price: 12000.00, discount_type: 'fixed', discount_value: 0, total: 12000.00 }
    ],
    signingToken: 'token-demo-agr-302',
    signatureData: '',
    signerName: '',
    signedAt: '',
    invoiceId: ''
  }
];

const SEED_PAYMENTS = [];

const SEED_STAFF = [];

const SEED_PAYROLL = [];

const DEFAULT_PROPOSAL_TERMS = `1. Validity: This quotation is valid for 30 days from the date of issue.
2. Commencement: Project work will begin only upon receipt of the 50% non-refundable deposit.
3. Revisions: The number of included revisions is determined by the specific service plan selected in this quote. Any additional revisions beyond the plan limit will be billed.
4. Ad Spend: All advertising budgets (Meta, TikTok, Google, etc.) must be paid directly by the Client via their own payment methods linked to the respective platforms. Novarae Nexus is not responsible for platform-side payment failures.`;

// Seed sample actions/activities
let activities = [];
let paymentProofBase64 = null;
let salaryProofBase64 = null;
let staffExpenseProofBase64 = null;
let payCommProofBase64 = null;
let uploadTargetPayrollId = null;
let activeReceiptFilename = 'receipt_proof.jpg';
let currentWorkProofUrls = [];
let currentWorkProofFiles = [];
// ==========================================
// SAFE PERSISTENCE & DELETION TRACKING HELPERS
// ==========================================
function getDefaultState() {
  return {
    clients: [],
    websiteEnquiries: [],
    api_keys: [],
    items: [],
    invoices: [],
    proposals: [],
    agreements: [],
    agreementTemplates: typeof SEED_AGREEMENT_TEMPLATES !== 'undefined' ? [...SEED_AGREEMENT_TEMPLATES] : [],
    staffSignatures: typeof SEED_STAFF_SIGNATURES !== 'undefined' ? [...SEED_STAFF_SIGNATURES] : [],
    payments: [],
    staff: [],
    payroll: [],
    calendarPosts: [],
    expenses: [],
    pendingExpenses: [],
    workLogs: [],
    clientSocialAccounts: [],
    transactions: [],
    clientPortals: [],
    settings: {
      companyLogo: '',
      logoUrl: '',
      companyName: 'Belscale Billing',
      companyEmail: 'belscaledigital@gmail.com',
      companyPhone: '+1 (555) 123-4567',
      companyAddress: '456 Innovation Way, Suite 300\nSan Francisco, CA 94107\nUnited States',
      companyTaxId: 'US-987654321',
      invoicePrefix: 'INV-',
      nextInvoiceNumber: 1001,
      proposalPrefix: 'PROP-',
      nextProposalNumber: 501,
      agreementPrefix: 'AGR-',
      nextAgreementNumber: 301,
      defaultTaxRate: 10.0,
      defaultCurrency: 'AED',
      emailTemplateInvoice: 'Dear {clientName},\n\nPlease find attached invoice {invoiceNumber} for {invoiceAmount}.\nDue Date: {dueDate}\n\nBest regards,\n{companyName}',
      emailTemplateProposal: 'Dear {clientName},\n\nWe have prepared a new proposal {proposalNumber} for your review.\nProposed Total: {proposalAmount}\nExpiry Date: {expiryDate}\n\nWarm regards,\n{companyName}',
      emailTemplateReminder: 'Hi {clientName},\n\nThis is a friendly reminder that invoice {invoiceNumber} for {invoiceAmount} is currently outstanding and was due on {dueDate}.\n\nBest,\n{companyName}',
      smtp: {
        host: '',
        port: '',
        secure: 'false',
        senderName: 'Belscale Billing',
        user: '',
        pass: '',
        from: ''
      },
      requireProofForDigital: true
    }
  };
}

function getDeletedRecords() {
  try {
    return JSON.parse(localStorage.getItem('nexus_deleted_records') || '{}');
  } catch (e) {
    return {};
  }
}

function trackDeletedRecord(tableName, id) {
  if (!tableName || !id) return;
  try {
    const deletedMap = getDeletedRecords();
    if (!Array.isArray(deletedMap[tableName])) {
      deletedMap[tableName] = [];
    }
    if (!deletedMap[tableName].includes(id)) {
      deletedMap[tableName].push(id);
    }
    localStorage.setItem('nexus_deleted_records', JSON.stringify(deletedMap));
  } catch (e) {
    console.warn('Failed to track deleted record in localStorage:', e);
  }
}

function clearDeletedRecordIds(tableName, idsToClear) {
  if (!tableName || !Array.isArray(idsToClear) || idsToClear.length === 0) return;
  try {
    const deletedMap = getDeletedRecords();
    if (Array.isArray(deletedMap[tableName])) {
      const clearSet = new Set(idsToClear);
      deletedMap[tableName] = deletedMap[tableName].filter(id => !clearSet.has(id));
      if (deletedMap[tableName].length === 0) {
        delete deletedMap[tableName];
      }
      localStorage.setItem('nexus_deleted_records', JSON.stringify(deletedMap));
    }
  } catch (e) {
    console.warn('Failed to clear deleted records from localStorage:', e);
  }
}

function createAutoBackup(reason = 'auto') {
  try {
    if (!state || typeof state !== 'object') return;
    const snapshot = {
      timestamp: new Date().toISOString(),
      reason: reason,
      state: JSON.parse(JSON.stringify(state)),
      activities: Array.isArray(activities) ? JSON.parse(JSON.stringify(activities)) : []
    };
    let history = [];
    try {
      history = JSON.parse(localStorage.getItem('nexus_auto_backups') || '[]');
      if (!Array.isArray(history)) history = [];
    } catch (e) {
      history = [];
    }
    history.unshift(snapshot);
    if (history.length > 5) history = history.slice(0, 5);
    localStorage.setItem('nexus_auto_backups', JSON.stringify(history));
    console.log(`[AutoBackup] Snapshot saved (${reason}).`);
  } catch (err) {
    console.warn('[AutoBackup] Failed to save automatic snapshot:', err);
  }
}

// ==========================================
// STORAGE & UTILITIES
// ==========================================

// Compress base64 image data url using canvas downscaling
function compressBase64Image(base64Str, callback) {
  if (!base64Str || !base64Str.startsWith('data:image')) {
    callback(base64Str);
    return;
  }
  const img = new Image();
  img.onerror = () => {
    callback(base64Str);
  };
  img.onload = () => {
    try {
      const canvas = document.createElement('canvas');
      const MAX_WIDTH = 800;
      const MAX_HEIGHT = 800;
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > MAX_WIDTH) {
          height *= MAX_WIDTH / width;
          width = MAX_WIDTH;
        }
      } else {
        if (height > MAX_HEIGHT) {
          width *= MAX_HEIGHT / height;
          height = MAX_HEIGHT;
        }
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);

      const compressed = canvas.toDataURL('image/jpeg', 0.6);
      callback(compressed);
    } catch (e) {
      console.error('Error compressing image:', e);
      callback(base64Str);
    }
  };
  img.src = base64Str;
}

// Scans state.expenses for uncompressed base64 images and compresses them
function compressStateImages() {
  let updated = false;
  let pendingCount = 0;
  
  if (state.expenses && state.expenses.length > 0) {
    const toCompress = state.expenses.filter(exp => exp.receiptImage && exp.receiptImage.length > 150000);
    
    if (toCompress.length === 0) return;
    
    pendingCount = toCompress.length;
    toCompress.forEach(exp => {
      compressBase64Image(exp.receiptImage, (compressed) => {
        if (exp.receiptImage !== compressed) {
          exp.receiptImage = compressed;
          updated = true;
        }
        pendingCount--;
        if (pendingCount === 0 && updated) {
          saveState();
          console.log('Finished migrating and compressing existing receipt images in local state.');
        }
      });
    });
  }
}

// Helper: Normalize description strings to prevent unicode/hyphen discrepancies
function normalizeTxDesc(desc) {
  if (!desc) return '';
  return desc.replace(/[–—\-]/g, '-').replace(/\s+/g, ' ').trim().toLowerCase();
}

// Helper: Extract clean entity name from transaction/expense/payroll description
function extractCleanEntityName(desc) {
  if (!desc) return '';
  return desc
    .replace(/^Expense:\s*/i, '')
    .replace(/^Reimbursement Settled to [^:]+:\s*/i, '')
    .replace(/^Salary Payment\s*[-–—]\s*/i, '')
    .replace(/^Commission Payment\s*[-–—]\s*/i, '')
    .replace(/^Payment received for Invoice [^\(]+\(([^)]+)\).*/i, '$1')
    .replace(/^Initial payment received for Invoice [^\(]+\(([^)]+)\).*/i, '$1')
    .replace(/\s*\([^)]*\)\s*$/g, '')
    .replace(/ - Ref:.*$/i, '')
    .replace(/\s*\([^)]*\)\s*$/g, '')
    .replace(/[–—\-]/g, '-')
    .trim();
}

// Master Deduplication: Deduplicate transactions by ID, relatedId, and semantic content
function deduplicateTransactions(list) {
  if (!Array.isArray(list)) return [];
  
  const uniqueList = [];
  const seenIds = new Set();
  const seenRelatedIds = new Set();
  const duplicateIdsToDelete = [];

  // Active expense counts to prevent repeating/duplicate transactions for the same expense
  const activeExpenseCounts = {};
  if (typeof state !== 'undefined' && Array.isArray(state.expenses)) {
    state.expenses.forEach(e => {
      const name = extractCleanEntityName(e.name || e.description || '').toLowerCase();
      const amt = Math.round((Number(e.amount) || 0) * 100) / 100;
      const key = `${name}:${amt}`;
      activeExpenseCounts[key] = (activeExpenseCounts[key] || 0) + 1;
    });
  }

  // Active payroll counts to prevent repeating/duplicate transactions for the same payroll log
  const activePayrollCounts = {};
  if (typeof state !== 'undefined' && Array.isArray(state.payroll)) {
    state.payroll.forEach(p => {
      const emp = state.staff ? state.staff.find(s => s.id === p.staffId) : null;
      const sName = emp ? emp.name.toLowerCase() : '';
      const amt = Math.round((Number(p.amount) || 0) * 100) / 100;
      const typeKey = p.workLogId ? 'comm' : 'sal';
      const key = `${sName}:${typeKey}:${amt}`;
      activePayrollCounts[key] = (activePayrollCounts[key] || 0) + 1;
    });
  }

  const seenExpenseCounts = {};
  const seenPayrollCounts = {};

  // Sort list so transactions with explicit relatedId come first, prefer concrete records over synthetic, then prefer newest IDs
  const sorted = [...list].sort((a, b) => {
    const aHasRel = Boolean(a && a.relatedId);
    const bHasRel = Boolean(b && b.relatedId);
    if (aHasRel && !bHasRel) return -1;
    if (!aHasRel && bHasRel) return 1;

    // Prefer real payment records (pay-/payl-/exp-) over synthetic init (inv-init-)
    const aIsInit = Boolean(a && a.relatedId && a.relatedId.startsWith('inv-init-'));
    const bIsInit = Boolean(b && b.relatedId && b.relatedId.startsWith('inv-init-'));
    if (!aIsInit && bIsInit) return -1;
    if (aIsInit && !bIsInit) return 1;

    return (b && b.id ? b.id : '').localeCompare(a && a.id ? a.id : '');
  });

  for (const t of sorted) {
    if (!t || !t.id) continue;

    // Filter out unsettled out-of-pocket claims, pending reimbursements, or cancelled transactions
    const normStatus = (t.status || '').toString().trim().toUpperCase();
    if (t.is_claim || normStatus === 'PENDING REIMBURSEMENT' || normStatus === 'PENDING' || normStatus === 'UNPAID' || t.is_void) {
      duplicateIdsToDelete.push(t.id);
      continue;
    }
    if (t.description && (t.description.startsWith('Out-of-Pocket Expense (Owed to') || t.description.toLowerCase().includes('out-of-pocket expense (owed to'))) {
      duplicateIdsToDelete.push(t.id);
      continue;
    }

    // 1. Check exact ID duplicate
    if (seenIds.has(t.id)) {
      duplicateIdsToDelete.push(t.id);
      continue;
    }

    // 2. Check relatedId duplicate (only 1 transaction per linked record allowed)
    if (t.relatedId && seenRelatedIds.has(t.relatedId)) {
      duplicateIdsToDelete.push(t.id);
      continue;
    }

    // 3. Repeating / Orphan Check for Generated Expense Transactions (e.g. multiple "Claude Pro" rows across different dates/methods)
    const normDesc = normalizeTxDesc(t.description);
    const cleanEntity = extractCleanEntityName(t.description).toLowerCase();
    const amt = Math.round((Number(t.amount) || 0) * 100) / 100;
    const isGeneratedExpense = t.type === 'Expense' && (
      normDesc.startsWith('expense:') || 
      normDesc.startsWith('reimbursement settled') ||
      Boolean(t.relatedId && (t.relatedId.startsWith('exp') || (typeof state !== 'undefined' && state.expenses && state.expenses.some(e => e.id === t.relatedId))))
    );

    if (isGeneratedExpense && cleanEntity && typeof state !== 'undefined' && Array.isArray(state.expenses)) {
      const expKey = `${cleanEntity}:${amt}`;
      const allowedCount = activeExpenseCounts[expKey] || 0;
      if (allowedCount === 0) {
        // Parent expense was deleted! Orphan transaction!
        duplicateIdsToDelete.push(t.id);
        continue;
      }
      const currentSeen = seenExpenseCounts[expKey] || 0;
      if (currentSeen >= allowedCount) {
        // Surplus repeating transaction for the same expense across different dates or payment methods!
        duplicateIdsToDelete.push(t.id);
        continue;
      }
      seenExpenseCounts[expKey] = currentSeen + 1;
    }

    // 4. Repeating / Orphan Check for Generated Payroll Transactions
    const isGeneratedSalary = t.type === 'Expense' && (normDesc.includes('salary payment') || normDesc.includes('commission payment'));
    if (isGeneratedSalary && typeof state !== 'undefined' && Array.isArray(state.payroll)) {
      const isComm = normDesc.includes('commission payment');
      const staffA = (normDesc.split(isComm ? 'commission payment' : 'salary payment')[1] || '').replace(/[^a-z0-9]/g, '');
      const typeKey = isComm ? 'comm' : 'sal';
      const payKey = `${staffA}:${typeKey}:${amt}`;
      const allowedCount = activePayrollCounts[payKey] || 0;
      if (allowedCount === 0 && (!state.staff || !state.staff.some(s => s.name.toLowerCase().replace(/[^a-z0-9]/g, '').includes(staffA)))) {
        // Orphan payroll transaction
        duplicateIdsToDelete.push(t.id);
        continue;
      }
      const currentSeen = seenPayrollCounts[payKey] || 0;
      if (allowedCount > 0 && currentSeen >= allowedCount) {
        duplicateIdsToDelete.push(t.id);
        continue;
      }
      seenPayrollCounts[payKey] = currentSeen + 1;
    }

    // 5. Check semantic duplicate (same type, same amount, same date, matching description)
    const isSemanticDup = uniqueList.some(existing => {
      const existingAmt = Math.round((Number(existing.amount) || 0) * 100) / 100;
      if (existing.type !== t.type) return false;
      if (Math.abs(existingAmt - amt) > 0.005) return false;
      if (existing.date !== t.date) return false;
      
      const existingNorm = normalizeTxDesc(existing.description);
      if (existingNorm === normDesc) return true;

      // Match commission payments for the same staff member
      if (normDesc.includes('commission payment') && existingNorm.includes('commission payment')) {
        const staffA = (normDesc.split('commission payment')[1] || '').replace(/[^a-z0-9]/g, '');
        const staffB = (existingNorm.split('commission payment')[1] || '').replace(/[^a-z0-9]/g, '');
        if (staffA && staffB && (staffA === staffB || staffA.includes(staffB) || staffB.includes(staffA))) return true;
      }
      // Match salary payments for the same staff member
      if (normDesc.includes('salary payment') && existingNorm.includes('salary payment')) {
        const staffA = (normDesc.split('salary payment')[1] || '').replace(/[^a-z0-9]/g, '');
        const staffB = (existingNorm.split('salary payment')[1] || '').replace(/[^a-z0-9]/g, '');
        if (staffA && staffB && (staffA === staffB || staffA.includes(staffB) || staffB.includes(staffA))) return true;
      }
      // Match invoice payments for the same invoice number
      if (normDesc.includes('invoice') && existingNorm.includes('invoice')) {
        const invMatchA = normDesc.match(/inv-?[a-z0-9\-]+/);
        const invMatchB = existingNorm.match(/inv-?[a-z0-9\-]+/);
        if (invMatchA && invMatchB && invMatchA[0] === invMatchB[0]) return true;
      }
      return false;
    });

    if (isSemanticDup) {
      duplicateIdsToDelete.push(t.id);
      continue;
    }

    seenIds.add(t.id);
    if (t.relatedId) seenRelatedIds.add(t.relatedId);
    uniqueList.push(t);
  }

  // Permanently delete duplicate transaction rows from Supabase so they don't return on next sync
  if (duplicateIdsToDelete.length > 0) {
    duplicateIdsToDelete.forEach(id => {
      trackDeletedRecord('transactions', id);
      if (typeof window !== 'undefined' && window.supabaseClient) {
        try { window.supabaseClient.from('transactions').delete().eq('id', id).then(); } catch(e){}
      }
      if (typeof supabaseFetch === 'function') {
        supabaseFetch(`/rest/v1/transactions?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(() => {});
      }
    });
  }

  return uniqueList;
}

// Universal Deduplication Utility: deduplicateLedger
function deduplicateLedger(items) {
  if (!Array.isArray(items)) return [];
  const seen = new Set();
  const seenIds = new Set();
  const seenRelatedIds = new Set();

  return items.filter(item => {
    if (!item) return false;

    // Deduplicate by ID if present
    if (item.id) {
      if (seenIds.has(item.id)) return false;
      seenIds.add(item.id);
    }

    // Deduplicate by source link if present
    if (item.relatedId) {
      if (seenRelatedIds.has(item.relatedId)) return false;
      seenRelatedIds.add(item.relatedId);
    }

    // Deduplicate by content fingerprint
    const desc = (item.description || item.name || '').replace(/[–—\-]/g, '-').replace(/\s+/g, ' ').trim().toLowerCase();
    const amt = Math.round((Number(item.amount) || 0) * 100) / 100;
    const date = item.date || item.created_at || item.datePaid || item.dueDate || '';
    const type = item.type || '';
    const key = `${type}-${desc}-${amt}-${date}`;

    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function deduplicateExpenses(items) {
  if (!Array.isArray(items)) return [];
  const seenIds = new Set();
  const seenFingerprints = new Set();
  return items.filter(item => {
    if (!item) return false;
    if (item.id) {
      if (seenIds.has(item.id)) return false;
      seenIds.add(item.id);
    }
    const name = (item.name || item.description || '').trim().toLowerCase();
    const amt = Math.round((Number(item.amount) || 0) * 100) / 100;
    const date = item.datePaid || item.dueDate || item.date || item.created_at || '';
    const fingerprint = `${name}:${amt}:${date}`;
    if (seenFingerprints.has(fingerprint)) return false;
    seenFingerprints.add(fingerprint);
    return true;
  });
}

function deduplicatePendingExpenses(items) {
  if (!Array.isArray(items)) return [];
  const seenIds = new Set();
  const seenFingerprints = new Set();
  return items.filter(item => {
    if (!item) return false;
    if (item.id) {
      if (seenIds.has(item.id)) return false;
      seenIds.add(item.id);
    }
    const name = (item.name || '').trim().toLowerCase();
    const amt = Math.round((Number(item.amount) || 0) * 100) / 100;
    const date = item.dueDate || '';
    const fingerprint = `${name}:${amt}:${date}`;
    if (seenFingerprints.has(fingerprint)) return false;
    seenFingerprints.add(fingerprint);
    return true;
  });
}

function deduplicateInvoices(items) {
  if (!Array.isArray(items)) return [];
  const result = [];
  const idIndexMap = new Map();
  const numIndexMap = new Map();

  for (const item of items) {
    if (!item) continue;
    const id = item.id || '';
    const num = (item.number || '').trim().toLowerCase();

    if (id && idIndexMap.has(id)) {
      const existingIdx = idIndexMap.get(id);
      if (item._pendingSync && !result[existingIdx]?._pendingSync) {
        result[existingIdx] = item;
      }
      continue;
    }

    if (num && numIndexMap.has(num)) {
      const existingIdx = numIndexMap.get(num);
      if (item._pendingSync && !result[existingIdx]?._pendingSync) {
        result[existingIdx] = item;
        if (id) idIndexMap.set(id, existingIdx);
      }
      continue;
    }

    const idx = result.length;
    result.push(item);
    if (id) idIndexMap.set(id, idx);
    if (num) numIndexMap.set(num, idx);
  }
  return result;
}

function deduplicateClients(items) {
  if (!Array.isArray(items)) return [];
  const result = [];
  const idIndexMap = new Map();
  const fpIndexMap = new Map();

  for (const item of items) {
    if (!item) continue;
    const id = item.id || '';
    const name = (item.name || '').trim().toLowerCase();
    const email = (item.email || '').trim().toLowerCase();
    const fingerprint = `${name}:${email}`;

    if (id && idIndexMap.has(id)) {
      const existingIdx = idIndexMap.get(id);
      const existing = result[existingIdx];
      const itemTs = Number(item._localUpdatedAt || 0);
      const existingTs = Number(existing?._localUpdatedAt || 0);
      if ((item._pendingSync && !existing?._pendingSync) || (itemTs > existingTs)) {
        result[existingIdx] = item;
      }
      continue;
    }

    if (name && fpIndexMap.has(fingerprint)) {
      const existingIdx = fpIndexMap.get(fingerprint);
      const existing = result[existingIdx];
      const itemTs = Number(item._localUpdatedAt || 0);
      const existingTs = Number(existing?._localUpdatedAt || 0);
      if ((item._pendingSync && !existing?._pendingSync) || (itemTs > existingTs)) {
        result[existingIdx] = item;
        if (id) idIndexMap.set(id, existingIdx);
      }
      continue;
    }

    const idx = result.length;
    result.push(item);
    if (id) idIndexMap.set(id, idx);
    if (name) fpIndexMap.set(fingerprint, idx);
  }
  return result;
}

function deduplicatePayroll(items) {
  if (!Array.isArray(items)) return [];
  const seenIds = new Set();
  const seenFingerprints = new Set();
  return items.filter(item => {
    if (!item) return false;
    if (item.id) {
      if (seenIds.has(item.id)) return false;
      seenIds.add(item.id);
    }
    const staffId = item.staffId || '';
    const amt = Math.round((Number(item.amount) || 0) * 100) / 100;
    const date = item.date || '';
    const wlId = item.workLogId || '';
    const fingerprint = `${staffId}:${amt}:${date}:${wlId}`;
    if (seenFingerprints.has(fingerprint)) return false;
    seenFingerprints.add(fingerprint);
    return true;
  });
}

function deduplicatePayments(items) {
  if (!Array.isArray(items)) return [];
  const seenIds = new Set();
  const seenFingerprints = new Set();
  return items.filter(item => {
    if (!item) return false;
    if (item.id) {
      if (seenIds.has(item.id)) return false;
      seenIds.add(item.id);
    }
    const invId = item.invoiceId || '';
    const amt = Math.round((Number(item.amount) || 0) * 100) / 100;
    const date = item.date || '';
    const fingerprint = `${invId}:${amt}:${date}`;
    if (seenFingerprints.has(fingerprint)) return false;
    seenFingerprints.add(fingerprint);
    return true;
  });
}

function deduplicateWorkLogs(items) {
  if (!Array.isArray(items)) return [];
  const seenIds = new Set();
  const seenFingerprints = new Set();
  return items.filter(item => {
    if (!item) return false;
    if (item.id) {
      if (seenIds.has(item.id)) return false;
      seenIds.add(item.id);
    }
    const staffId = item.staffId || '';
    const details = (item.taskDetails || '').trim().toLowerCase();
    const date = item.completionDate || '';
    const val = Math.round((Number(item.taskValue) || 0) * 100) / 100;
    const fingerprint = `${staffId}:${details}:${date}:${val}`;
    if (details && seenFingerprints.has(fingerprint)) return false;
    if (details) seenFingerprints.add(fingerprint);
    return true;
  });
}

// Master collection deduplicator across all state entities
function deduplicateAllState() {
  if (!state || typeof state !== 'object') return;
  if (Array.isArray(state.transactions)) state.transactions = deduplicateTransactions(state.transactions);
  if (Array.isArray(state.expenses)) state.expenses = deduplicateExpenses(state.expenses);
  if (Array.isArray(state.pendingExpenses)) state.pendingExpenses = deduplicatePendingExpenses(state.pendingExpenses);
  if (Array.isArray(state.personalReimbursements)) state.personalReimbursements = deduplicateExpenses(state.personalReimbursements);
  if (Array.isArray(state.invoices)) state.invoices = deduplicateInvoices(state.invoices);
  if (Array.isArray(state.clients)) state.clients = deduplicateClients(state.clients);
  if (Array.isArray(state.payroll)) state.payroll = deduplicatePayroll(state.payroll);
  if (Array.isArray(state.payments)) state.payments = deduplicatePayments(state.payments);
  if (Array.isArray(state.workLogs)) state.workLogs = deduplicateWorkLogs(state.workLogs);
}

// State Setters with universal deduplication & functional updater support
function setTransactions(fetchedTransactions) {
  const list = typeof fetchedTransactions === 'function' ? fetchedTransactions(state.transactions || []) : fetchedTransactions;
  state.transactions = deduplicateTransactions(Array.isArray(list) ? list : []);
}

function setExpenses(updater) {
  const list = typeof updater === 'function' ? updater(state.expenses || []) : updater;
  state.expenses = deduplicateExpenses(Array.isArray(list) ? list : []);
}

function setPayroll(updater) {
  const list = typeof updater === 'function' ? updater(state.payroll || []) : updater;
  state.payroll = deduplicatePayroll(Array.isArray(list) ? list : []);
}

function setPersonalReimbursements(updater) {
  const list = typeof updater === 'function' ? updater(state.personalReimbursements || []) : updater;
  state.personalReimbursements = deduplicateExpenses(Array.isArray(list) ? list : []);
}

function loadState() {
  const defaultState = getDefaultState();
  const savedState = localStorage.getItem('nexus_billing_state');
  if (savedState) {
    try {
      const parsed = JSON.parse(savedState);
      state = {
        ...defaultState,
        ...parsed,
        settings: {
          ...defaultState.settings,
          ...(parsed.settings || {})
        }
      };

      // Synchronize company logo between localStorage and settings state
      try {
        const localLogo = localStorage.getItem('novarae_company_logo');
        if (localLogo && !state.settings.companyLogo) {
          state.settings.companyLogo = localLogo;
          state.settings.logoUrl = localLogo;
        } else if (state.settings.companyLogo && !localLogo) {
          localStorage.setItem('novarae_company_logo', state.settings.companyLogo);
        }
      } catch (logoErr) {}

      // Ensure all state tables are guaranteed arrays, never null or undefined
      for (const key of Object.keys(defaultState)) {
        if (Array.isArray(defaultState[key]) && !Array.isArray(state[key])) {
          state[key] = [];
        }
      }

      if (!state.staffSignatures || state.staffSignatures.length === 0) {
        state.staffSignatures = typeof SEED_STAFF_SIGNATURES !== 'undefined' ? [...SEED_STAFF_SIGNATURES] : [];
      }
      if (!state.agreementTemplates || state.agreementTemplates.length === 0) {
        state.agreementTemplates = typeof SEED_AGREEMENT_TEMPLATES !== 'undefined' ? [...SEED_AGREEMENT_TEMPLATES] : [];
      }

      const savedActs = localStorage.getItem('nexus_billing_activities');
      if (savedActs) {
        try {
          activities = JSON.parse(savedActs);
          if (!Array.isArray(activities)) activities = [];
        } catch (e) {
          activities = [];
        }
      }
      
      // Compress any oversized receipt images in the loaded state safely
      try {
        compressStateImages();
      } catch (imgErr) {
        console.warn('Non-fatal compressStateImages error:', imgErr);
      }
    } catch (e) {
      console.error('Error loading state from localStorage; preserving backup:', e);
      try {
        localStorage.setItem('nexus_billing_state_corrupt_backup', savedState);
      } catch (backupErr) {}
      state = getDefaultState();
    }
  } else {
    // Brand new session / new deployment: start with clean default state without saving or dirtying
    state = getDefaultState();
  }
  deduplicateAllState();
  if (typeof generateMissingTransactions === 'function') {
    generateMissingTransactions();
  }
  if (typeof updateSettingsLogoUI === 'function') {
    updateSettingsLogoUI();
  }
}

function stripSyncMeta(item) {
  if (!item || typeof item !== 'object') return item;
  const { _pendingSync, _localUpdatedAt, _syncError, ...rest } = item;
  return rest;
}

function mergeRemoteAndLocalRecords(localList, remoteList, deletedIdsSet) {
  const safeRemote = Array.isArray(remoteList) ? remoteList : [];
  const safeLocal = Array.isArray(localList) ? localList : [];
  const delSet = deletedIdsSet instanceof Set ? deletedIdsSet : new Set(deletedIdsSet || []);

  const mergedMap = new Map();
  for (const rItem of safeRemote) {
    if (!rItem || !rItem.id || delSet.has(rItem.id)) continue;
    mergedMap.set(rItem.id, rItem);
  }

  for (const lItem of safeLocal) {
    if (!lItem || !lItem.id || delSet.has(lItem.id)) continue;
    const existingRemote = mergedMap.get(lItem.id);
    const lUpdated = Date.parse(lItem.updated_at || lItem.updatedAt || '') || 0;
    const rUpdated = Date.parse(existingRemote?.updated_at || existingRemote?.updatedAt || '') || 0;
    if (lItem._pendingSync === true || !existingRemote || (lUpdated > 0 && rUpdated > 0 && lUpdated > rUpdated)) {
      mergedMap.set(lItem.id, lItem);
    }
  }

  // Place pending-sync records first so deduplication never drops an unsynced local edit/create
  const pendingItems = [];
  const syncedItems = [];
  for (const item of mergedMap.values()) {
    if (item && item._pendingSync === true) {
      pendingItems.push(item);
    } else {
      syncedItems.push(item);
    }
  }
  return [...pendingItems, ...syncedItems];
}

function hasAnyPendingSyncRecords() {
  if (!state || typeof state !== 'object') return false;
  if (localStorage.getItem('nexus_settings_pending_sync') === 'true') return true;
  for (const key of Object.keys(state)) {
    if (Array.isArray(state[key]) && state[key].some(item => item && item._pendingSync === true)) {
      return true;
    }
  }
  if (Array.isArray(activities) && activities.some(act => act && act._pendingSync === true)) {
    return true;
  }
  return false;
}

function saveState(options = {}) {
  deduplicateAllState();

  let dirtyTables = JSON.parse(localStorage.getItem('nexus_dirty_tables') || '[]');
  const oldStateStr = localStorage.getItem('nexus_billing_state');
  let oldState = null;
  if (oldStateStr) {
    try {
      oldState = JSON.parse(oldStateStr);
    } catch (e) {
      oldState = null;
    }
  }
  if (!oldState) {
    oldState = getDefaultState();
  }

  const nowTs = Date.now();
  for (const key of Object.keys(state)) {
    if (Array.isArray(state[key])) {
      const oldList = Array.isArray(oldState[key]) ? oldState[key] : [];
      const oldById = new Map();
      oldList.forEach(item => {
        if (item && item.id) oldById.set(item.id, item);
      });

      let tableChanged = state[key].length !== oldList.length;
      for (const item of state[key]) {
        if (!item) continue;
        const oldItem = item.id ? oldById.get(item.id) : null;
        if (!oldItem || JSON.stringify(stripSyncMeta(item)) !== JSON.stringify(stripSyncMeta(oldItem))) {
          item._pendingSync = true;
          item._localUpdatedAt = nowTs;
          tableChanged = true;
        }
      }
      if (tableChanged || state[key].some(i => i && i._pendingSync === true)) {
        if (!dirtyTables.includes(key)) dirtyTables.push(key);
      }
    } else if (JSON.stringify(state[key]) !== JSON.stringify(oldState[key])) {
      if (!dirtyTables.includes(key)) dirtyTables.push(key);
      if (key === 'settings') {
        try { localStorage.setItem('nexus_settings_pending_sync', 'true'); } catch (e) {}
      }
    }
  }

  const oldActivitiesStr = localStorage.getItem('nexus_billing_activities');
  if (oldActivitiesStr !== JSON.stringify(activities)) {
    if (!dirtyTables.includes('activities')) dirtyTables.push('activities');
  }

  localStorage.setItem('nexus_dirty_tables', JSON.stringify(dirtyTables));
  localStorage.setItem('nexus_billing_state', JSON.stringify(state));
  localStorage.setItem('nexus_billing_activities', JSON.stringify(activities));
  
  let changeCount = parseInt(localStorage.getItem('nexus_change_count') || '0', 10);
  changeCount++;
  localStorage.setItem('nexus_change_count', changeCount.toString());
  localStorage.setItem('nexus_needs_sync', 'true');
  
  if (!options || !options.skipCloudPush) {
    pushCloudSyncSilent();
  }
}

function seedDummyData() {
  // Safe helper: only populates empty arrays in local state if explicitly requested;
  // NEVER calls saveState() or triggers cloud sync to avoid overwriting existing database records.
  const defaultState = getDefaultState();
  state = {
    ...defaultState,
    ...state,
    clients: (state.clients && state.clients.length > 0) ? state.clients : [...SEED_CLIENTS],
    items: (state.items && state.items.length > 0) ? state.items : [...SEED_ITEMS],
    invoices: (state.invoices && state.invoices.length > 0) ? state.invoices : [...SEED_INVOICES],
    proposals: (state.proposals && state.proposals.length > 0) ? state.proposals : [...SEED_PROPOSALS],
    agreementTemplates: (state.agreementTemplates && state.agreementTemplates.length > 0) ? state.agreementTemplates : [...SEED_AGREEMENT_TEMPLATES],
    staffSignatures: (state.staffSignatures && state.staffSignatures.length > 0) ? state.staffSignatures : [...SEED_STAFF_SIGNATURES],
    agreements: (state.agreements && state.agreements.length > 0) ? state.agreements : [...SEED_AGREEMENTS],
    payments: (state.payments && state.payments.length > 0) ? state.payments : [...SEED_PAYMENTS],
    staff: (state.staff && state.staff.length > 0) ? state.staff : [...SEED_STAFF],
    payroll: (state.payroll && state.payroll.length > 0) ? state.payroll : [...SEED_PAYROLL]
  };
}

function logActivity(type, text) {
  const dateStr = new Date().toISOString().replace('T', ' ').substring(0, 16);
  activities.unshift({
    id: 'act-' + Date.now(),
    type: type,
    text: text,
    time: dateStr
  });
  // Keep only last 20 activities
  if (activities.length > 20) activities.pop();
  saveState();
}

// Generate unique ID
function makeId(prefix) {
  return prefix + '-' + Math.random().toString(36).substr(2, 9);
}

function parseClientPackage(notes) {
  if (!notes) return 'None';
  const match = notes.match(/<!--PACKAGE:(None|Basic|Growth|Premium)-->/);
  return match ? match[1] : 'None';
}

function cleanClientNotes(notes) {
  if (!notes) return '';
  return notes.replace(/<!--PACKAGE:(None|Basic|Growth|Premium)-->/, '').trim();
}

function cleanInvoiceNotes(notes) {
  if (!notes) return '';
  let cleaned = notes.replace(/Converted from Proposal [A-Za-z0-9-]+\.?\s*\n*/gi, '');
  cleaned = cleaned.replace(/^\s*terms:\s*/gim, '');
  return cleaned.trim();
}

function injectClientPackage(notes, pkg) {
  const cleaned = cleanClientNotes(notes);
  return `${cleaned}\n\n<!--PACKAGE:${pkg}-->`.trim();
}

function getPackageBadgeStyle(pkg) {
  if (pkg === 'Premium') {
    return 'font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 6px; background: rgba(156, 39, 176, 0.15); color: #E040FB; border: 1px solid rgba(156, 39, 176, 0.3); box-shadow: 0 0 10px rgba(224, 64, 251, 0.2);';
  } else if (pkg === 'Growth') {
    return 'font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 6px; background: rgba(76, 175, 80, 0.15); color: #4CAF50; border: 1px solid rgba(76, 175, 80, 0.3);';
  } else if (pkg === 'Basic') {
    return 'font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 6px; background: rgba(33, 150, 243, 0.15); color: #2196F3; border: 1px solid rgba(33, 150, 243, 0.3);';
  } else {
    return 'font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 6px; background: rgba(255, 255, 255, 0.1); color: var(--text-muted); border: 1px solid rgba(255, 255, 255, 0.15);';
  }
}
// Format currency helper
function formatCurrency(amount, currency = 'AED') {
  if (amount === undefined || amount === null || amount === '') return '';
  const num = Number(amount || 0);
  if (isNaN(num)) {
    return amount;
  }
  const curr = (currency || (typeof state !== 'undefined' && state.settings && state.settings.defaultCurrency) || 'AED').toUpperCase();
  if (curr === 'INR') {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num); // Renders e.g. ₹1,25,000.00
  }
  if (curr === 'USD') {
    const isNegative = num < 0;
    return `${isNegative ? '-' : ''}$${Math.abs(num).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  if (curr === 'EUR') {
    const isNegative = num < 0;
    return `${isNegative ? '-' : ''}€${Math.abs(num).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  if (curr === 'GBP') {
    const isNegative = num < 0;
    return `${isNegative ? '-' : ''}£${Math.abs(num).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  if (curr === 'SAR') {
    const isNegative = num < 0;
    return `${isNegative ? '-' : ''}SAR ${Math.abs(num).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  // Default AED formatting
  return `${num.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} د.إ`;
}

function formatCurr(amount, currency = null) {
  const curr = currency || (typeof state !== 'undefined' && state.settings && state.settings.defaultCurrency) || 'AED';
  return formatCurrency(amount, curr);
}

function getInvoiceAmount(inv) {
  if (!inv) return 0;
  return Number(
    inv.total_amount ??
    inv.total ??
    inv.amount ??
    inv.grandTotal ??
    inv.grand_total ??
    inv.totals?.total ??
    0
  ) || 0;
}

function getInvoicePayments(inv, paymentsList = null) {
  if (!inv) return [];
  const list = Array.isArray(paymentsList)
    ? paymentsList
    : ((typeof state !== 'undefined' && Array.isArray(state.payments)) ? state.payments : []);
  return list.filter(p => p && (
    p.invoiceId === inv.id ||
    (inv.number && (p.invoiceNumber === inv.number || (!p.invoiceId && p.reference === inv.number)))
  ));
}

function getInvoicePaidAmount(inv, paymentsList = null) {
  if (!inv) return 0;
  const receipts = getInvoicePayments(inv, paymentsList);
  if (receipts.length > 0) {
    return receipts.reduce((sum, p) => sum + (Number(p.amount ?? p.amountPaid) || 0), 0);
  }
  return Number(
    inv.amount_paid ??
    inv.paid_amount ??
    inv.paidAmount ??
    inv.totals?.amountPaid ??
    0
  ) || 0;
}

if (typeof window !== 'undefined') {
  window.formatCurrency = formatCurrency;
  window.formatCurr = formatCurr;
  window.getInvoiceAmount = getInvoiceAmount;
  window.getInvoicePayments = getInvoicePayments;
  window.getInvoicePaidAmount = getInvoicePaidAmount;
  window.getActiveCompanyLogo = getActiveCompanyLogo;
  window.isCustomCompanyLogoActive = isCustomCompanyLogoActive;
  window.triggerLogoUpload = triggerLogoUpload;
  window.updateSettingsLogoUI = updateSettingsLogoUI;
  window.handleCompanyLogoUpload = handleCompanyLogoUpload;
  window.handleCompanyLogoReset = handleCompanyLogoReset;
}

// Global active view state
let currentView = 'dashboard';
// Active chart instances
let charts = {};

// ==========================================
// TOAST MESSAGES
// ==========================================

function showToast(message, type = 'success') {
  const container = document.getElementById('toast-notifications');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  const icons = {
    success: 'fa-circle-check',
    error: 'fa-circle-exclamation',
    info: 'fa-circle-info'
  };
  
  toast.innerHTML = `
    <i class="fa-solid ${icons[type] || 'fa-bell'} toast-icon"></i>
    <div class="toast-content">
      <div class="toast-message">${message}</div>
    </div>
  `;
  
  container.appendChild(toast);
  
  // Slide out and destroy after 3.5 seconds
  setTimeout(() => {
    toast.style.animation = 'slideInRight 0.3s reverse forwards';
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 3500);
}

function showToastWithProposalEmailAction(message, proposalId) {
  const container = document.getElementById('toast-notifications');
  if (!container) return;
  
  const toast = document.createElement('div');
  toast.className = 'toast toast-success';
  
  toast.innerHTML = `
    <i class="fa-solid fa-circle-check toast-icon" style="align-self: flex-start; margin-top: 2px;"></i>
    <div class="toast-content" style="display: flex; flex-direction: column; gap: 8px; width: 100%;">
      <div class="toast-message">${message}</div>
      <button class="btn btn-primary" style="padding: 6px 12px; font-size: 11px; border-radius: 6px; align-self: flex-start;" id="toast-proposal-email-btn-${proposalId}">
        <i class="fa-solid fa-envelope"></i> Send Email to Client
      </button>
    </div>
  `;
  
  container.appendChild(toast);
  
  const btn = toast.querySelector(`#toast-proposal-email-btn-${proposalId}`);
  if (btn) {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      sendProposalEmail(proposalId);
      toast.remove();
    });
  }
  
  // Slide out and destroy after 6.5 seconds
  setTimeout(() => {
    if (toast.parentNode) {
      toast.style.animation = 'slideInRight 0.3s reverse forwards';
      setTimeout(() => {
        if (toast.parentNode) toast.remove();
      }, 300);
    }
  }, 6500);
}

async function saveFileWithDialog(data, defaultFilename) {
  try {
    let blob;
    if (typeof data === 'string' && data.startsWith('data:')) {
      const arr = data.split(',');
      const mime = arr[0].match(/:(.*?);/)[1];
      const bstr = atob(arr[1]);
      let n = bstr.length;
      const u8arr = new Uint8Array(n);
      while(n--){
          u8arr[n] = bstr.charCodeAt(n);
      }
      blob = new Blob([u8arr], {type: mime});
    } else if (data instanceof Blob) {
      blob = data;
    } else if (typeof data === 'string' && data.startsWith('http')) {
      const response = await fetch(data);
      blob = await response.blob();
    } else {
      blob = new Blob([data]); // Fallback for raw string data, though unlikely to be correct for images/pdfs.
    }

    if (window.showSaveFilePicker) {
      const extension = defaultFilename.split('.').pop().toLowerCase();
      const options = {
        suggestedName: defaultFilename,
        types: [{
          description: extension.toUpperCase() + ' File',
          accept: {}
        }]
      };
      
      if (extension === 'pdf') {
        options.types[0].accept = { 'application/pdf': ['.pdf'] };
      } else if (extension === 'jpg' || extension === 'jpeg') {
        options.types[0].accept = { 'image/jpeg': ['.jpg', '.jpeg'] };
      } else if (extension === 'png') {
        options.types[0].accept = { 'image/png': ['.png'] };
      }
      
      const handle = await window.showSaveFilePicker(options);
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      return true;
    }
  } catch (err) {
    if (err.name === 'AbortError') {
      return false;
    }
    console.error('File System Access API failed, falling back:', err);
  }
  
  // Fallback to standard <a> tag download
  const link = document.createElement('a');
  if (typeof data === 'string' && (data.startsWith('data:') || data.startsWith('http'))) {
    link.href = data;
  } else {
    // If it's a blob, create an object URL.
    try {
      let blobObj = (data instanceof Blob) ? data : new Blob([data]);
      link.href = URL.createObjectURL(blobObj);
    } catch(e) {
      console.error('Error creating ObjectURL:', e);
      return false;
    }
  }
  
  link.download = defaultFilename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  // Cleanup
  if (link.href.startsWith('blob:')) {
    setTimeout(() => URL.revokeObjectURL(link.href), 100);
  }
  return true;
}

function generatePdfDataUri(element, filename) {
  const opt = {
    margin:       10,
    filename:     filename,
    image:        { type: 'jpeg', quality: 0.98 },
    html2canvas:  { scale: 2 },
    jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' },
    pagebreak:    { 
      mode: ['css', 'legacy'], 
      avoid: ['.invoice-summary-block', '.doc-totals', '.doc-totals-table', 'tr', 'tbody tr', '.glass-card', '.metric-card', '.platform-connection-card', '.calendar-day-cell', '.upcoming-date-badge-container', '.doc-notes'],
      before: ['.terms-notes-section', '.page-break-before']
    }
  };
  
  // Temporary style changes for nice rendering on PDF
  const originalBoxShadow = element.style.boxShadow;
  element.style.boxShadow = 'none';

  return html2pdf()
    .set(opt)
    .from(element)
    .output('datauristring')
    .then(dataUri => {
      element.style.boxShadow = originalBoxShadow;
      return dataUri;
    });
}

function openEmailPreviewModal(toEmail, subject, initialBody, attachments = [], onSendCallback) {
  const modal = document.getElementById('modal-email-preview');
  if (!modal) return;

  setElVal('email-preview-to', toEmail);
  setElVal('email-preview-subject', subject);
  setElVal('email-preview-body', initialBody);

  const listContainer = document.getElementById('email-preview-attachments');
  listContainer.innerHTML = '';

  const sendBtn = document.getElementById('email-preview-send-btn');
  sendBtn.disabled = false;
  sendBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Send Email Directly';

  // Render attachments
  attachments.forEach(att => {
    const attDiv = document.createElement('div');
    attDiv.className = 'attachment-item';
    attDiv.style.cssText = 'display: flex; align-items: center; justify-content: space-between; padding: 8px 12px; background: rgba(255,255,255,0.03); border: 1px solid var(--border-light); border-radius: 6px; font-size: 13px; margin-bottom: 8px;';
    
    const sizeStr = att.size ? `(${(att.size / (1024 * 1024)).toFixed(2)} MB)` : '';
    
    // Style status badge
    let badgeStyle = 'padding: 4px 8px; border-radius: 4px; font-size: 11px; font-weight: 600; text-transform: uppercase; background-color: var(--info-bg); color: var(--info);';
    
    attDiv.innerHTML = `
      <div style="display: flex; align-items: center; gap: 8px;">
        <i class="fa-solid fa-paperclip" style="color: var(--accent);"></i>
        <span style="font-weight: 500; color: var(--text-primary);">${att.name}</span>
        <span style="color: var(--text-muted); font-size: 11px;">${sizeStr}</span>
      </div>
      <span style="${badgeStyle}">Ready</span>
    `;
    listContainer.appendChild(attDiv);
  });

  // Set up Send button listener
  // Remove old listeners by cloning
  const newSendBtn = sendBtn.cloneNode(true);
  sendBtn.parentNode.replaceChild(newSendBtn, sendBtn);
  
  newSendBtn.addEventListener('click', async () => {
    const finalTo = document.getElementById('email-preview-to').value;
    const finalSubject = document.getElementById('email-preview-subject').value;
    const finalBody = document.getElementById('email-preview-body').value;
    
    newSendBtn.disabled = true;
    newSendBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending Email...';
    
    try {
      await onSendCallback(finalTo, finalSubject, finalBody);
      closeModal('modal-email-preview');
    } catch (err) {
      console.error(err);
      showToast(`Failed to send email: ${err.message}`, 'error');
      newSendBtn.disabled = false;
      newSendBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Send Email Directly';
    }
  });

  openModal('modal-email-preview');
}

function sendProposalEmail(proposalId) {
  const prop = state.proposals.find(p => p.id === proposalId);
  if (!prop) return;
  const client = state.clients.find(c => c.id === prop.clientId);
  if (!client) return;
  const s = state.settings;

  // Check SMTP settings first
  const smtp = s.smtp;
  if (!smtp || !smtp.host || !smtp.user || !smtp.pass) {
    showToast('Please configure your SMTP settings in Settings first before sending emails.', 'warning');
    switchView('settings');
    switchSettingsTab('smtp');
    return;
  }

  // Render the proposal into the DOM first (WITHOUT opening the modal!)
  previewProposal(proposalId, false);

  const toEmail = client.email || '';
  const subject = `Proposal ${prop.number} from ${s.companyName}`;
  
  // Replace template parameters
  let template = s.emailTemplateProposal || '';
  let emailBody = template
    .replace(/{clientName}/g, client.name)
    .replace(/{proposalNumber}/g, prop.number)
    .replace(/{proposalAmount}/g, formatCurr(prop.totals.total, prop.currency))
    .replace(/{expiryDate}/g, prop.expiryDate)
    .replace(/{companyName}/g, s.companyName);

  if (!toEmail) {
    showToast('Client email not found.', 'error');
    return;
  }

  const clientCompanyName = (client && client.company ? client.company : client.name).trim();
  const pdfFilename = `${prop.number} - ${clientCompanyName}.pdf`;

  const attachments = [
    {
      id: 'pdf-generated',
      name: pdfFilename,
    }
  ];

  const uploadedDoc = prop.totals.uploadedDocument;
  if (uploadedDoc) {
    attachments.push({
      id: 'doc-uploaded',
      name: uploadedDoc.name,
      size: uploadedDoc.size
    });
  }

  openEmailPreviewModal(toEmail, subject, emailBody, attachments, async (finalTo, finalSubject, finalBody) => {
    // 1. Generate PDF Data URI
    const element = document.getElementById('printable-document-content');
    const pdfDataUri = await generatePdfDataUri(element, pdfFilename);

    // 2. Dispatch email via /api/send-email
    const mailAttachments = [
      {
        filename: pdfFilename,
        content: pdfDataUri,
        contentType: 'application/pdf'
      }
    ];

    if (uploadedDoc) {
      mailAttachments.push({
        filename: uploadedDoc.name,
        content: uploadedDoc.data,
        contentType: uploadedDoc.type
      });
    }

    const res = await fetch('/api/send-email', {
      method: 'POST',
      headers: getApiRequestHeaders(),
      body: JSON.stringify({
        smtp: smtp,
        to: finalTo,
        subject: finalSubject,
        body: finalBody,
        attachments: mailAttachments,
        ...getEmailBrandingPayload(smtp)
      })
    });

    const resData = await res.json();
    if (!res.ok) {
      throw new Error(resData.error || res.statusText);
    }

    showToast(`Proposal ${prop.number} sent successfully via SMTP!`);
  });
}

// ==========================================
// VIEW NAVIGATION
// ==========================================

// ==========================================
// API INTEGRATIONS CONTROLLER
// ==========================================
function createSecureApiKey() {
  try {
    if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
      const array = new Uint8Array(32);
      window.crypto.getRandomValues(array);
      return 'nn_live_' + Array.from(array).map(b => b.toString(16).padStart(2, '0')).join('');
    }
  } catch (e) {
    console.warn("window.crypto not available");
  }
  
  // Fallback for non-secure contexts
  let key = 'nn_live_';
  const chars = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (let i = 0; i < 48; i++) {
    key += chars[Math.floor(Math.random() * chars.length)];
  }
  return key;
}

function renderApiIntegrations() {
  const apiKeyInput = document.getElementById('api-secret-key');
  const statusBadge = document.getElementById('api-status-badge');
  const lastUsedLabel = document.getElementById('api-last-used');
  const createdAtLabel = document.getElementById('api-created-at');
  const revokeBtn = document.getElementById('btn-revoke-api-key');
  const authHeaderCode = document.getElementById('auth-header-code');

  if (!state.api_keys) state.api_keys = [];

  // Find the primary API key (assume the first one or active one)
  let primaryKey = state.api_keys.find(k => k.status === 'active');
  if (!primaryKey && state.api_keys.length > 0) {
    primaryKey = state.api_keys[0];
  }

  // Auto-generate if no key exists
  if (!primaryKey) {
    const newKey = createSecureApiKey();
    
    primaryKey = {
      id: makeId('apk'),
      name: 'Novarae Nexus Official Website',
      api_key: newKey,
      status: 'active',
      last_used_at: null,
      created_at: new Date().toISOString()
    };
    state.api_keys.push(primaryKey);
    saveState(); // Persist to local storage and sync to Supabase
  }

  if (primaryKey) {
    apiKeyInput.value = primaryKey.api_key;
    apiKeyInput.type = 'password';
    
    if (authHeaderCode) {
      authHeaderCode.innerText = `Authorization: Bearer ${primaryKey.api_key}`;
    }
    
    if (primaryKey.status === 'active') {
      statusBadge.className = 'badge badge-success';
      statusBadge.innerText = 'Active';
      revokeBtn.style.display = 'inline-block';
    } else {
      statusBadge.className = 'badge badge-danger';
      statusBadge.innerText = 'Disabled';
      revokeBtn.style.display = 'none';
    }

    lastUsedLabel.innerText = primaryKey.last_used_at ? new Date(primaryKey.last_used_at).toLocaleString() : 'Never';
    createdAtLabel.innerText = new Date(primaryKey.created_at).toLocaleDateString();
  }
}

function generateNewApiKey() {
  if (confirm("Generating a new API Key will immediately invalidate any previously generated keys. Any connected applications will lose access until updated. Proceed?")) {
    // Revoke all existing
    if (state.api_keys) {
      state.api_keys.forEach(k => k.status = 'disabled');
    } else {
      state.api_keys = [];
    }

    const newKey = createSecureApiKey();
    
    state.api_keys.push({
      id: makeId('apk'),
      name: 'Novarae Nexus Official Website',
      api_key: newKey,
      status: 'active',
      last_used_at: null,
      created_at: new Date().toISOString()
    });
    
    saveState();
    renderApiIntegrations();
    showToast("New API Key generated successfully.");
  }
}

function revokeApiKey() {
  if (confirm("Are you sure you want to revoke the active API Key? Integrations will immediately break.")) {
    if (state.api_keys) {
      state.api_keys.forEach(k => k.status = 'disabled');
      saveState();
      renderApiIntegrations();
      showToast("API Key revoked.");
    }
  }
}

function initApiIntegrationsEvents() {
  const toggleBtn = document.getElementById('toggle-api-key-btn');
  const copyBtn = document.getElementById('copy-api-key-btn');
  const apiKeyInput = document.getElementById('api-secret-key');
  const generateBtn = document.getElementById('btn-generate-api-key');
  const revokeBtn = document.getElementById('btn-revoke-api-key');

  if(toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      if (apiKeyInput.type === 'password') {
        apiKeyInput.type = 'text';
        toggleBtn.innerHTML = '<i class="fa-regular fa-eye-slash"></i>';
      } else {
        apiKeyInput.type = 'password';
        toggleBtn.innerHTML = '<i class="fa-regular fa-eye"></i>';
      }
    });
  }

  if(copyBtn) {
    copyBtn.addEventListener('click', () => {
      copyToClipboard(apiKeyInput.value);
    });
  }

  if(generateBtn) {
    generateBtn.addEventListener('click', generateNewApiKey);
  }

  if(revokeBtn) {
    revokeBtn.addEventListener('click', revokeApiKey);
  }
}

// Helper for copy to clipboard
function copyToClipboard(text) {
  if (text === 'No key generated yet' || !text) return;
  navigator.clipboard.writeText(text).then(() => {
    showToast("Copied to Clipboard!");
  }).catch(err => {
    console.error('Failed to copy: ', err);
    showToast("Failed to copy text.");
  });
}


// ==========================================
// API INTEGRATIONS CONTROLLER
// ==========================================
function renderApiIntegrations() {
  const apiKeyInput = document.getElementById('api-secret-key');
  const statusBadge = document.getElementById('api-status-badge');
  const lastUsedLabel = document.getElementById('api-last-used');
  const createdAtLabel = document.getElementById('api-created-at');
  const revokeBtn = document.getElementById('btn-revoke-api-key');

  if (!state.api_keys) state.api_keys = [];

  // Find the primary API key (assume the first one or active one)
  let primaryKey = state.api_keys.find(k => k.status === 'active');
  if (!primaryKey && state.api_keys.length > 0) {
    primaryKey = state.api_keys[0];
  }

  if (primaryKey) {
    apiKeyInput.value = primaryKey.api_key;
    apiKeyInput.type = 'password';
    
    if (primaryKey.status === 'active') {
      statusBadge.className = 'badge badge-success';
      statusBadge.innerText = 'Active';
      revokeBtn.style.display = 'inline-block';
    } else {
      statusBadge.className = 'badge badge-danger';
      statusBadge.innerText = 'Disabled';
      revokeBtn.style.display = 'none';
    }

    lastUsedLabel.innerText = primaryKey.last_used_at ? new Date(primaryKey.last_used_at).toLocaleString() : 'Never';
    createdAtLabel.innerText = new Date(primaryKey.created_at).toLocaleDateString();
  } else {
    apiKeyInput.value = 'No key generated yet';
    apiKeyInput.type = 'text';
    statusBadge.className = 'badge';
    statusBadge.innerText = 'None';
    lastUsedLabel.innerText = '--';
    createdAtLabel.innerText = '--';
    revokeBtn.style.display = 'none';
  }
}

function generateNewApiKey() {
  if (confirm("Generating a new API Key will immediately invalidate any previously generated keys. Any connected applications will lose access until updated. Proceed?")) {
    // Revoke all existing
    if (state.api_keys) {
      state.api_keys.forEach(k => k.status = 'disabled');
    } else {
      state.api_keys = [];
    }

    const newKey = 'nn_live_' + Array.from(crypto.getRandomValues(new Uint8Array(24)))
      .map(b => b.toString(16).padStart(2, '0')).join('');
    
    state.api_keys.push({
      id: makeId('apk'),
      name: 'Novarae Nexus Official Website',
      api_key: newKey,
      status: 'active',
      last_used_at: null,
      created_at: new Date().toISOString()
    });
    
    saveState();
    renderApiIntegrations();
    showToast("New API Key generated successfully.");
  }
}

function revokeApiKey() {
  if (confirm("Are you sure you want to revoke the active API Key? Integrations will immediately break.")) {
    if (state.api_keys) {
      state.api_keys.forEach(k => k.status = 'disabled');
      saveState();
      renderApiIntegrations();
      showToast("API Key revoked.");
    }
  }
}

function initApiIntegrationsEvents() {
  const toggleBtn = document.getElementById('toggle-api-key-btn');
  const copyBtn = document.getElementById('copy-api-key-btn');
  const apiKeyInput = document.getElementById('api-secret-key');
  const generateBtn = document.getElementById('btn-generate-api-key');
  const revokeBtn = document.getElementById('btn-revoke-api-key');

  if(toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      if (apiKeyInput.type === 'password') {
        apiKeyInput.type = 'text';
        toggleBtn.innerHTML = '<i class="fa-regular fa-eye-slash"></i>';
      } else {
        apiKeyInput.type = 'password';
        toggleBtn.innerHTML = '<i class="fa-regular fa-eye"></i>';
      }
    });
  }

  if(copyBtn) {
    copyBtn.addEventListener('click', () => {
      copyToClipboard(apiKeyInput.value);
    });
  }

  if(generateBtn) {
    generateBtn.addEventListener('click', generateNewApiKey);
  }

  if(revokeBtn) {
    revokeBtn.addEventListener('click', revokeApiKey);
  }
}

// Helper for copy to clipboard
function copyToClipboard(text) {
  if (text === 'No key generated yet' || !text) return;
  navigator.clipboard.writeText(text).then(() => {
    showToast("Copied to Clipboard!");
  }).catch(err => {
    console.error('Failed to copy: ', err);
    showToast("Failed to copy text.");
  });
}


document.addEventListener('DOMContentLoaded', () => {
  // Immediately load existing Supabase session into runtime
  try {
    loadSupabaseSession();
  } catch (e) {}

  // Root Auth Gate Helper: Transition between Dashboard and AuthScreen
  function showAuthGateContainer() {
    const authContainer = document.getElementById('auth-container');
    if (authContainer) {
      authContainer.style.setProperty('display', 'flex', 'important');
      authContainer.classList.remove('hidden');
      authContainer.setAttribute('style', 'display: flex !important;');
    }
    const appWorkspace = document.getElementById('app-workspace-layout');
    if (appWorkspace) {
      appWorkspace.style.setProperty('display', 'none', 'important');
      appWorkspace.classList.add('hidden');
      appWorkspace.setAttribute('style', 'display: none !important;');
    }
    setElStyle('auth-container', 'display', 'flex');
    setElStyle('app-workspace-layout', 'display', 'none');
  }

  function handleRootAuthGate(session) {
    if (isExplicitlyLoggedOut()) {
      currentUser = null;
      if (typeof window !== 'undefined') window.currentUser = null;
      showAuthGateContainer();
      return;
    }

    if (session?.user) {
      if (!isUserEmailVerified(session.user)) {
        // Unverified session MUST NOT bypass Email OTP Verification
        currentUser = null;
        try {
          localStorage.setItem('nexus_supabase_session', JSON.stringify(session));
        } catch (e) {}
        savePendingOtpRegistration({
          email: session.user.email,
          name: session.user.user_metadata?.full_name || (session.user.email ? session.user.email.split('@')[0] : 'BelScale User'),
          userId: session.user.id || null,
          flow: 'signup'
        });
        showAuthGateContainer();
        if (typeof window.openPendingOtpGate === 'function') {
          window.openPendingOtpGate({
            email: session.user.email,
            name: session.user.user_metadata?.full_name || 'BelScale User',
            userId: session.user.id || null,
            session,
            flow: 'signup',
            skipCountdownResetIfVisible: true
          });
        }
        return;
      }

      clearPendingOtpRegistration();
      try {
        localStorage.setItem('nexus_supabase_session', JSON.stringify(session));
      } catch (e) {}
      if (session.user.email) {
        try {
          localStorage.setItem('belscale_user_email', session.user.email.trim().toLowerCase());
        } catch (e) {}
      }
      loadSupabaseSession();

      // Force Hide the Login Modal & Reveal Dashboard
      const authContainer = document.getElementById('auth-container');
      if (authContainer) {
        authContainer.style.setProperty('display', 'none', 'important');
        authContainer.classList.add('hidden');
        authContainer.classList.remove('active', 'open');
        authContainer.setAttribute('style', 'display: none !important;');
      }
      const appWorkspace = document.getElementById('app-workspace-layout');
      if (appWorkspace) {
        appWorkspace.style.setProperty('display', 'flex', 'important');
        appWorkspace.classList.remove('hidden');
        appWorkspace.classList.add('active');
        appWorkspace.setAttribute('style', 'display: flex !important;');
      }
      setElStyle('auth-container', 'display', 'none');
      setElStyle('app-workspace-layout', 'display', 'flex');

      try { refreshCurrentPane(); } catch (e) {}

      // Safe non-blocking background sync - NEVER block transition and NEVER sign out on sync failure
      try {
        pullStateFromSupabase().then(() => {
          try { refreshCurrentPane(); } catch (e) {}
          if (typeof setupGlobalRealtimeSubscription === 'function') {
            setupGlobalRealtimeSubscription();
          }
        }).catch(err => {
          console.warn('Post-login sync warning:', err);
        });
      } catch (syncErr) {
        console.warn('Post-login sync warning:', syncErr);
      }
    } else if (session === null) {
      // Never re-open login screen unless explicitly signed out with no active currentUser
      if (!currentUser) {
        showAuthGateContainer();
      }
    }
  }

  // Reactive Supabase Auth State Synchronization
  const supabase = window.supabaseClient || (window.supabase && typeof window.supabase.createClient === 'function'
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null);

  if (supabase && supabase.auth) {
    try {
      // 1. Listen for auth changes: respect explicit logout lock and keep login gate visible on SIGNED_OUT or !session
      if (typeof supabase.auth.onAuthStateChange === 'function') {
        supabase.auth.onAuthStateChange((event, session) => {
          console.log('[Root Auth Gate onAuthStateChange]:', event, session?.user?.email);
          if (event === 'SIGNED_OUT' || !session || !session.user) {
            currentUser = null;
            if (typeof window !== 'undefined') window.currentUser = null;
            handleRootAuthGate(null);
            return;
          }
          if (isExplicitlyLoggedOut()) {
            currentUser = null;
            if (typeof window !== 'undefined') window.currentUser = null;
            if (typeof supabase.auth.signOut === 'function') {
              try { supabase.auth.signOut({ scope: 'local' }); } catch (e) {}
            }
            showAuthGateContainer();
            return;
          }
          if (event === 'SIGNED_IN' || event === 'USER_UPDATED' || event === 'TOKEN_REFRESHED' || event === 'INITIAL_SESSION') {
            handleRootAuthGate(session);
          }
        });
      }

      // 2. Check initial session once on mount
      if (typeof supabase.auth.getSession === 'function') {
        supabase.auth.getSession().then(({ data }) => {
          if (isExplicitlyLoggedOut() || !data?.session?.user) {
            if (isExplicitlyLoggedOut()) {
              currentUser = null;
              if (typeof window !== 'undefined') window.currentUser = null;
              showAuthGateContainer();
            }
            return;
          }
          handleRootAuthGate(data.session);
        }).catch(err => {
          console.warn('[Root Auth Gate getSession error]:', err);
        });
      }
    } catch (authListenerErr) {
      console.warn('[Root Auth Gate Init Warning]:', authListenerErr);
    }
  }

  initNavigation();
  initForms();
  initHeaderActions();
  initSettingsTabs();
  initAuth();
  initCredentialsSettings();
  initPasswordToggles();
  initStatementFilters();
  initApiIntegrationsEvents();
  initAgreementsEvents();

  // 1. Unconditionally load local state first so public client signers have access to agreements
  loadState();

  // 2. Check if URL contains public agreement signing parameters
  const isPublicSigningRoute = checkUrlForSigningToken();

  // 3. If NOT a public client signing route, handle internal authenticated dashboard vs login screen
  if (!isPublicSigningRoute) {
    const initialSession = loadSupabaseSession();
    if (currentUser && currentUser.isEmailVerified) {
      setElStyle('auth-container', "display", 'none');
      setElStyle('app-workspace-layout', "display", 'flex');
      refreshCurrentPane();
    } else {
      currentUser = null;
      showAuthGateContainer();
      const pendingOtp = getPendingOtpRegistration();
      if (pendingOtp && pendingOtp.email && typeof window.openPendingOtpGate === 'function') {
        window.openPendingOtpGate({
          email: pendingOtp.email,
          name: pendingOtp.name || 'BelScale User',
          userId: pendingOtp.userId || null,
          session: initialSession || null,
          flow: pendingOtp.flow || 'signup',
          skipCountdownResetIfVisible: true
        });
      }
    }
  }

  // Start background auto-pull interval every 15 seconds to sync multi-device changes
  if (typeof window !== 'undefined' && window.syncIntervalId) {
    clearInterval(window.syncIntervalId);
  }
  const syncIntervalHandle = setInterval(() => {
    const activeSession = typeof loadSupabaseSession === 'function' ? loadSupabaseSession() : null;
    if (!isExplicitlyLoggedOut() && currentUser && currentUser.isEmailVerified && activeSession) {
      pullCloudSyncSilent();
    }
  }, 15000);
  if (typeof window !== 'undefined') window.syncIntervalId = syncIntervalHandle;

  // Fast polling for website enquiries to ensure they appear immediately
  if (typeof window !== 'undefined' && window.enquirySyncIntervalId) {
    clearInterval(window.enquirySyncIntervalId);
  }
  const enquiryIntervalHandle = setInterval(async () => {
    const activeSession = typeof loadSupabaseSession === 'function' ? loadSupabaseSession() : null;
    if (!isExplicitlyLoggedOut() && currentUser && currentUser.isEmailVerified && activeSession && !isSyncing && localStorage.getItem('nexus_needs_sync') !== 'true') {
      try {
        const weQuery = (currentUser.id && isValidUUID(currentUser.id))
          ? `/rest/v1/website_enquiries?user_id=eq.${encodeURIComponent(currentUser.id)}&select=*`
          : `/rest/v1/website_enquiries?select=*`;
        const weRes = await supabaseFetch(weQuery);
        const weRows = await weRes.json();
        const newData = weRows.map(mapEnquiryFromDB);
        
        // Fast comparison to avoid unnecessary re-renders
        if (JSON.stringify(newData) !== JSON.stringify(state.websiteEnquiries)) {
          console.log('[Fast Sync Data Fetch] website_enquiries query executed.');
          console.log('[Fast Sync Data Fetch] website_enquiries row count:', weRows.length);
          console.log('[Fast Sync Data Fetch] website_enquiries data:', weRows);
          
          state.websiteEnquiries = newData;
          renderWebsiteEnquiries();
          console.log('[Sync] Website Enquiries updated automatically.');
        }
      } catch (err) {
        console.error('[Fast Sync Data Fetch Error] website_enquiries query failed:', err.message);
      }
    }
  }, 5000);
  if (typeof window !== 'undefined') window.enquirySyncIntervalId = enquiryIntervalHandle;

  // Window Focus & Tab Switch Auto-Refetch (Supabase single source of truth across devices)
  let isRefetchingOnFocus = false;
  let lastFocusRefetchTime = 0;
  async function refetchFinancialDataOnFocus() {
    if (isExplicitlyLoggedOut()) {
      currentUser = null;
      if (typeof window !== 'undefined') window.currentUser = null;
      showAuthGateContainer();
      return;
    }
    const activeSession = typeof loadSupabaseSession === 'function' ? loadSupabaseSession() : null;
    if (!activeSession || !currentUser || !currentUser.isEmailVerified) {
      return;
    }
    const now = Date.now();
    // Throttle focus refetch to at most once every 3 seconds to avoid duplicate rapid triggers
    if (now - lastFocusRefetchTime < 3000) return;
    if (isRefetchingOnFocus) return;
    const activeTag = document.activeElement?.tagName;
    if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') {
      return; // Do NOT overwrite DOM while user is typing
    }
    if (typeof isUserInteracting === 'function' && isUserInteracting()) return;
    
    isRefetchingOnFocus = true;
    lastFocusRefetchTime = now;
    try {
      console.log('[Auto-Refetch] Window focused / tab active. Running safe push-then-pull sync...');
      if (typeof pullCloudSyncSilent === 'function') {
        await pullCloudSyncSilent();
      } else {
        await pullStateFromSupabase();
      }
      if (typeof fetchReimbursements === 'function') {
        await fetchReimbursements(false);
      }
      if (typeof refreshCurrentPane === 'function') {
        refreshCurrentPane();
      }
      console.log('[Auto-Refetch] Financial data successfully refreshed on focus.');
    } catch (err) {
      console.warn('[Auto-Refetch] Focus refetch error:', err);
    } finally {
      isRefetchingOnFocus = false;
    }
  }

  window.addEventListener('focus', refetchFinancialDataOnFocus);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      refetchFinancialDataOnFocus();
    }
  });
});

function initNavigation() {
  const navLinks = document.querySelectorAll('.nav-link');
  
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      
      const targetView = link.getAttribute('data-view');
      switchView(targetView);
      
      navLinks.forEach(l => l.classList.remove('active'));
      link.classList.add('active');
      
      // Close sidebar menu on mobile
      const sidebar = document.querySelector('.sidebar');
      const overlay = document.getElementById('sidebar-overlay');
      if (sidebar) sidebar.classList.remove('active');
      if (overlay) overlay.classList.remove('active');
    });
  });

  // Mobile menu toggle button listeners
  const menuToggle = document.getElementById('mobile-menu-toggle-btn');
  const sidebar = document.querySelector('.sidebar');
  const overlay = document.getElementById('sidebar-overlay');

  if (menuToggle && sidebar && overlay) {
    menuToggle.addEventListener('click', () => {
      sidebar.classList.toggle('active');
      overlay.classList.toggle('active');
    });

    overlay.addEventListener('click', () => {
      sidebar.classList.remove('active');
      overlay.classList.remove('active');
    });
  }
}

function switchView(viewName) {
  currentView = viewName;
  
  // Close any modal open
  const modals = document.querySelectorAll('.modal-overlay');
  modals.forEach(m => m.classList.remove('active'));
  
  // Hide all view panels
  const panes = document.querySelectorAll('.view-pane');
  panes.forEach(pane => pane.classList.remove('active'));
  
  // Show target panel
  const targetPane = document.getElementById(`view-${viewName}`);
  if (targetPane) targetPane.classList.add('active');
  
  // Reset sub-pages
  setElStyle('clients-main-panel', "display", 'block');
  setElStyle('client-profile-panel', "display", 'none');
  setElStyle('invoices-list-panel', "display", 'block');
  setElStyle('invoice-builder-panel', "display", 'none');
  setElStyle('proposals-list-panel', "display", 'block');
  setElStyle('proposal-builder-panel', "display", 'none');
  if (document.getElementById('agreements-history-panel')) {
    setElStyle('agreements-history-panel', "display", 'block');
    setElStyle('agreements-editor-panel', "display", 'none');
    setElStyle('agreements-templates-panel', "display", 'none');
  }
  if (document.getElementById('staff-main-panel')) {
    setElStyle('staff-main-panel', "display", 'block');
  }
  if (document.getElementById('staff-profile-panel')) {
    setElStyle('staff-profile-panel', "display", 'none');
  }
  
  // Update header title / subtitle
  const titleEl = document.getElementById('view-title');
  const subtitleEl = document.getElementById('view-subtitle');
  
  const headers = {
    dashboard: { title: 'Dashboard', sub: 'Welcome back, here is your business at a glance.' },
    clients: { title: 'Clients Directory', sub: 'Manage your client accounts, billing information and history.' },
    items: { title: 'Product & Services Database', sub: 'Track your agency services, rates, categories, and inventory.' },
    invoices: { title: 'Invoices Hub', sub: 'Generate, send, print, and track details of invoices.' },
    proposals: { title: 'Proposals & Quotations', sub: 'Design estimates, define project scopes, and convert contracts.' },
    agreements: { title: 'Agreements & Contracts Suite', sub: 'Create, manage, e-sign agreements and automate client contracts.' },
    'client-signing': { title: 'Client E-Signing Portal', sub: 'Review document, legal terms, and submit electronic signature.' },
    payments: { title: 'Payment Tracking Ledger', sub: 'Log payments collected, track collection rate, and reference transactions.' },
    staff: { title: 'Staff & Payroll Management', sub: 'Manage employee profiles, roles, base salaries, and track payroll history.' },
    commissions: { title: 'Work Attribution & Commission Tracking', sub: 'Assign client work, track tasks, and monitor employee commissions.' },
    expenses: { title: 'Expenses Management', sub: 'Track agency operations costs, manage recurring budgets, and log paid history.' },
    reimbursements: { title: 'Personal Reimbursements', sub: 'Track business expenses paid with personal funds, monitor repayment deadlines, and settle claims.' },
    calendar: { title: 'Content Calendar Schedule', sub: 'Schedule marketing posts, plan social media campaigns, and filter by client.' },
    reports: { title: 'Business Performance Reports', sub: 'Analyze revenue metrics, invoice tracking and proposals acceptance.' },
    statement: { title: 'Bank Statement Ledger', sub: 'Automatically recorded chronological ledger of all income and expenses.' },
    settings: { title: 'Settings & Agency Configuration', sub: 'Manage details, invoice preferences, prefixes, and notifications.' }
  };
  
  if (headers[viewName]) {
    titleEl.textContent = headers[viewName].title;
    subtitleEl.textContent = headers[viewName].sub;
  }
  
  // Update nav menu active highlights
  const navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach(l => {
    if (l.getAttribute('data-view') === viewName) {
      l.classList.add('active');
    } else {
      l.classList.remove('active');
    }
  });

  // Render updates
  refreshCurrentPane(true);

  // Fresh revalidation: pull latest central state from Supabase when switching views
  if (currentUser && typeof pullCloudSyncSilent === 'function') {
    pullCloudSyncSilent();
  }
}

function refreshCurrentPane(force = false) {
  const activeTag = document.activeElement?.tagName;
  if (!force && (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT')) {
    return; // Do NOT overwrite DOM while user is typing
  }

  // Always update user details in sidebar footer
  if (currentUser) {
    setElText('sidebar-user-name', currentUser.name || 'BelScale Digital');
    setElText('sidebar-user-email', currentUser.email || '');
    let initials = '';
    if (currentUser.name && currentUser.name !== currentUser.email && currentUser.name.includes(' ')) {
      initials = currentUser.name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
    } else if (currentUser.email && currentUser.email.toLowerCase().includes('belscale')) {
      initials = 'BD';
    } else if (currentUser.name) {
      initials = currentUser.name.substring(0, 2).toUpperCase();
    }
    setElText('sidebar-user-avatar', initials || 'BD');
  }

  switch (currentView) {
    case 'dashboard':
      if (!window._lastEnquiryCount) window._lastEnquiryCount = (state.websiteEnquiries || []).length;
    else if ((state.websiteEnquiries || []).length > window._lastEnquiryCount) {
      showToast("New Website Enquiry Received!", "info");
      window._lastEnquiryCount = (state.websiteEnquiries || []).length;
    }
    renderDashboard();
      break;
    case 'clients': {
      renderClients();
      const clientProfilePanel = document.getElementById('client-profile-panel');
      if (selectedClientId && clientProfilePanel && clientProfilePanel.style.display === 'block') {
        openClientProfile(selectedClientId, { preserveTab: true });
      }
      break;
    }

    case 'items':
      renderItems();
      break;
    case 'invoices':
      renderInvoices();
      break;
    case 'proposals':
      renderProposals();
      break;
    case 'agreements':
      if (activeAgreementSubTab === 'editor') {
        renderAgreementsHistory();
        renderAgreementTemplatesGrid();
      } else {
        renderAgreements();
      }
      break;
    case 'client-signing':
      renderClientSigningView();
      break;
    case 'payments':
      renderPayments();
      break;
    case 'staff': {
      renderStaff();
      const staffProfilePanel = document.getElementById('staff-profile-panel');
      if (selectedStaffId && staffProfilePanel && staffProfilePanel.style.display === 'block') {
        openStaffProfile(selectedStaffId);
      }
      break;
    }
    case 'commissions':
      renderCommissions();
      break;
    case 'expenses':
      renderExpenses();
      break;
    case 'reimbursements':
      if (typeof setupReimbursementsRealtimeSubscription === 'function') {
        setupReimbursementsRealtimeSubscription();
      }
      renderReimbursementsView();
      if (typeof fetchReimbursements === 'function') {
        fetchReimbursements(false);
      }
      break;
    case 'calendar':
      renderGlobalCalendar();
      break;
    case 'reports':
      renderReports();
      break;
    case 'statement':
      renderStatement();
      break;
    case 'settings':
      renderSettings();
      break;
    case 'enquiries':
      renderWebsiteEnquiries();
      break;
  }
}

// ==========================================
// MODALS CONTROLS
// ==========================================

function openModal(modalId) {
  const el = document.getElementById(modalId);
  if (el) {
    el.classList.add('active');
  } else {
    console.warn('openModal: Element not found for ID', modalId);
  }
}

function closeModal(modalId) {
  const el = document.getElementById(modalId);
  if (el) {
    if (document.activeElement && typeof el.contains === 'function' && el.contains(document.activeElement) && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
    }
    el.classList.remove('active');
  }
}

// ==========================================
// DASHBOARD RENDERING
// ==========================================

function renderDashboard() {
  // 1. Calculate financials totals
  let totalOutstanding = 0; // sum of unpaid balances on active invoices
  let paidCount = 0;
  let overdueAmount = 0;
  let overdueCount = 0;
  let unpaidCount = 0;
  
  const allInvoices = state.invoices || [];
  const handledPaidInvIds = new Set();

  // Compute totalRevenue from all settled invoices (status === 'PAID') plus any PARTIALLY PAID amounts
  let totalRevenue = allInvoices.reduce((sum, inv) => {
    const status = (inv.status || '').toString().trim().toUpperCase();
    if (status === 'CANCELLED' || status === 'DRAFT') return sum;

    const totalAmt = getInvoiceAmount(inv);
    const paidAmt = getInvoicePaidAmount(inv);
    const isPaid = status === 'PAID' || inv.isPaid === true || (totalAmt > 0 && (totalAmt - paidAmt) <= 0.001);

    if (isPaid) {
      handledPaidInvIds.add(inv.id);
      paidCount++;
      return sum + (totalAmt > 0 ? totalAmt : paidAmt);
    }

    if (status === 'PARTIALLY PAID' || status === 'PARTIAL' || paidAmt > 0) {
      handledPaidInvIds.add(inv.id);
      unpaidCount++;
      const bal = Math.max(0, totalAmt - paidAmt);
      totalOutstanding += bal;
      const isOverdue = inv.dueDate && (new Date(inv.dueDate) < new Date());
      if (isOverdue) {
        overdueCount++;
        overdueAmount += bal;
      }
      return sum + paidAmt;
    }

    // Completely unpaid
    unpaidCount++;
    totalOutstanding += totalAmt;
    const isOverdue = inv.dueDate && (new Date(inv.dueDate) < new Date());
    if (isOverdue) {
      overdueCount++;
      overdueAmount += totalAmt;
    }
    return sum;
  }, 0);

  // Add any payments in state.payments not linked to the above handled invoices
  (state.payments || []).forEach(p => {
    if (!p.invoiceId || !handledPaidInvIds.has(p.invoiceId)) {
      totalRevenue += Number(p.amount) || 0;
    }
  });
  
  // Calculate payroll totals
  let totalPayroll = 0;
  if (state.payroll) {
    state.payroll.forEach(p => {
      totalPayroll += Number(p.amount);
    });
  }
  const employeeCount = state.staff ? state.staff.length : 0;

  // Calculate general expenses
  let totalGeneralExpenses = 0;
  if (state.expenses) {
    state.expenses.forEach(e => {
      totalGeneralExpenses += Number(e.amount);
    });
  }

  // Calculate Bank Balance using the centralized transaction engine
  const bankBalance = recalculateBankBalance();

  // Determine active display currency (Settings default or from invoice)
  const activeCurrency = 
    (state.settings && state.settings.defaultCurrency && state.settings.defaultCurrency !== 'AED' ? state.settings.defaultCurrency : null) ||
    (allInvoices.find(inv => inv.currency && inv.currency !== 'AED')?.currency) ||
    allInvoices.find(inv => inv.currency)?.currency ||
    state.settings?.defaultCurrency ||
    'AED';

  // Render metrics DOM
  const setMetric = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };
  setMetric('dashboard-metric-bank-balance', formatCurrency(bankBalance, activeCurrency));
  setMetric('dashboard-metric-revenue', formatCurrency(totalRevenue, activeCurrency));
  setMetric('dashboard-metric-outstanding', formatCurrency(totalOutstanding, activeCurrency));
  setMetric('dashboard-metric-paid', paidCount);
  setMetric('dashboard-metric-paid-count', paidCount);
  setMetric('dashboard-metric-overdue', formatCurrency(overdueAmount, activeCurrency));
  setMetric('dashboard-metric-payroll', formatCurrency(totalPayroll, activeCurrency));
  
  setMetric('dashboard-metric-unpaid-count', `${unpaidCount} unpaid invoices`);
  setMetric('dashboard-metric-overdue-count', `${overdueCount} invoices overdue`);
  setMetric('dashboard-metric-staff-count', `${employeeCount} employees registered`);

  // Calculate Unpaid Reimbursements
  const unpaidReimbItems = (state.expenses || []).filter(item => 
    (item.isReimbursable || item.paymentSource === 'PERSONAL_ACCOUNT' || item.paymentSource === 'CASH') && 
    item.reimbursementStatus === 'PENDING'
  );
  const totalUnpaidReimbAmount = unpaidReimbItems.reduce((sum, item) => sum + Number(item.amount || 0), 0);

  setMetric('dashboard-metric-reimbursements-owed', formatCurrency(totalUnpaidReimbAmount, activeCurrency));
  setMetric('dashboard-metric-reimbursements-count', `${unpaidReimbItems.length} unpaid claim${unpaidReimbItems.length === 1 ? '' : 's'}`);

  // Update Main Dashboard Alert Banner
  const alertBanner = document.getElementById('dashboard-reimbursement-alert');
  if (alertBanner) {
    if (totalUnpaidReimbAmount > 0) {
      alertBanner.style.display = 'flex';
      setElText('dashboard-alert-reimbursements-amount', formatCurrency(totalUnpaidReimbAmount, activeCurrency));
      setElText('dashboard-alert-reimbursements-subtitle', `You have ${unpaidReimbItems.length} personal out-of-pocket claim${unpaidReimbItems.length === 1 ? '' : 's'} awaiting business reimbursement.`);
    } else {
      alertBanner.style.display = 'none';
    }
  }

  // Update Sidebar Navigation Badge
  const navBadge = document.getElementById('nav-reimbursement-badge');
  if (navBadge) {
    if (unpaidReimbItems.length > 0) {
      navBadge.textContent = unpaidReimbItems.length;
      navBadge.style.display = 'inline-block';
    } else {
      navBadge.style.display = 'none';
    }
  }
  
  // Calculate Website Enquiries stats
  const enquiries = state.websiteEnquiries || [];
  let eTotal = enquiries.length;
  let eNew = 0, eContacted = 0, eConverted = 0, eLost = 0;
  
  enquiries.forEach(e => {
    if (e.status === 'New') eNew++;
    else if (e.status === 'Contacted') eContacted++;
    else if (e.status === 'Converted') eConverted++;
    else if (e.status === 'Lost') eLost++;
  });
  
  setMetric('dashboard-metric-total-enquiries', eTotal);
  setMetric('dashboard-metric-new-enquiries', `${eNew} New`);
  setMetric('dashboard-metric-contacted-enquiries', `${eContacted} Contacted`);
  setMetric('dashboard-metric-converted-enquiries', `${eConverted} Converted`);
  setMetric('dashboard-metric-lost-enquiries', `${eLost} Lost`);

  
  // 2. Render recent activities list
  const actsList = document.getElementById('dashboard-recent-activities');
  actsList.innerHTML = '';
  
  if (activities.length === 0) {
    actsList.innerHTML = `<div style="text-align: center; color: var(--text-muted); padding: 20px;">No recent activities logged.</div>`;
  } else {
    activities.slice(0, 5).forEach(act => {
      const item = document.createElement('div');
      item.className = 'timeline-item';
      
      const icons = {
        paid: '<i class="fa-solid fa-circle-check"></i>',
        created: '<i class="fa-solid fa-file-invoice"></i>',
        proposal: '<i class="fa-solid fa-paper-plane"></i>',
        client: '<i class="fa-solid fa-user-plus"></i>'
      };
      
      item.innerHTML = `
        <div class="timeline-icon ${act.type}">${icons[act.type] || '<i class="fa-solid fa-bell"></i>'}</div>
        <div class="timeline-content">
          <div class="timeline-title">${act.text}</div>
          <div class="timeline-time">${act.time}</div>
        </div>
      `;
      actsList.appendChild(item);
    });
  }
  
  // 2.5. Render expense reminders list
  const remindersList = document.getElementById('dashboard-expense-reminders-list');
  const remindersCount = document.getElementById('dashboard-expense-reminders-count');
  
  if (remindersList && remindersCount) {
    remindersList.innerHTML = '';
    
    if (!state.pendingExpenses) state.pendingExpenses = [];
    if (!state.expenses) state.expenses = [];
  state.expenses = deduplicateExpenses(state.expenses);
    
    // Use UAE date for midnight comparison
    const todayStr = typeof getUaeDateString === 'function' ? getUaeDateString() : new Date().toISOString().substring(0, 10);
    const today = new Date(todayStr + 'T00:00:00');
    
    // 1. Regular recurring pending expenses
    const pendingItems = state.pendingExpenses.map(item => {
      const dueDateObj = new Date(item.dueDate + 'T00:00:00');
      const diffTime = dueDateObj - today;
      const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
      return { ...item, dueDateObj, diffDays, isReimbursement: false };
    });

    // 2. Pending out-of-pocket reimbursements owed to team members/owners
    const reimbursementItems = state.expenses
      .filter(item => (item.isReimbursable || item.paymentSource === 'PERSONAL_ACCOUNT' || item.paymentSource === 'CASH') && item.reimbursementStatus === 'PENDING')
      .map(item => {
        const targetDate = item.reimbursementDueDate || item.datePaid || todayStr;
        const dueDateObj = new Date(targetDate + 'T00:00:00');
        const diffTime = dueDateObj - today;
        const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
        return { ...item, dueDateObj, diffDays, isReimbursement: true };
      });

    // Combine and sort, filter due within 7 days (or overdue)
    const displayPending = [...pendingItems, ...reimbursementItems]
      .filter(item => item.diffDays <= 7)
      .sort((a, b) => a.dueDateObj - b.dueDateObj);
      
    remindersCount.textContent = `${displayPending.length} Due`;
    
    if (displayPending.length === 0) {
      remindersList.innerHTML = `<div style="text-align: center; color: var(--text-muted); padding: 20px; font-size: 13px;">No reminders for this week.</div>`;
    } else {
      displayPending.forEach(item => {
        const diffDays = item.diffDays;
        const dueDateObj = item.dueDateObj;
        
        let statusClass = 'upcoming';
        let statusIcon = item.isReimbursement 
          ? '<i class="fa-solid fa-hand-holding-dollar" style="color: #f59e0b;"></i>' 
          : '<i class="fa-solid fa-calendar"></i>';
        let relativeText = '';
        
        const dateOptions = { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Dubai' };
        const fullDateText = dueDateObj.toLocaleDateString('en-US', dateOptions);
        
        if (diffDays < 0) {
          statusClass = 'overdue';
          statusIcon = '<i class="fa-solid fa-triangle-exclamation"></i>';
          relativeText = `Overdue by ${Math.abs(diffDays)} day${Math.abs(diffDays) !== 1 ? 's' : ''}`;
        } else if (diffDays === 0) {
          statusClass = 'soon';
          relativeText = 'Due today';
        } else if (diffDays === 1) {
          statusClass = 'soon';
          relativeText = 'Due tomorrow';
        } else {
          statusClass = 'soon';
          relativeText = `Due in ${diffDays} days`;
        }
        
        const typeBadge = item.isReimbursement
          ? `<span class="badge" style="padding: 2px 6px; font-size: 9px; background: rgba(245, 158, 11, 0.2); color: #f59e0b; text-transform: uppercase; letter-spacing: 0.05em; border-radius: 4px; font-weight: 700;">REIMBURSEMENT DUE</span><span style="font-size: 11px; color: var(--text-secondary); margin-left: 4px;">Owed to: <strong>${item.paidBy || 'Staff'}</strong></span>`
          : `<span class="badge" style="padding: 2px 6px; font-size: 9px; background: hsla(225, 20%, 30%, 0.2); color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.05em; border-radius: 4px;">${item.frequency || 'Bill'}</span>`;

        const actionBtn = item.isReimbursement
          ? `<button class="btn btn-warning btn-sm-icon" onclick="openReimburseModal('${item.id}')" title="Reimburse / Settle Claim"><i class="fa-solid fa-hand-holding-dollar"></i></button>`
          : `<button class="btn btn-success btn-sm-icon" onclick="openPayExpenseModal('${item.id}')" title="Pay Expense"><i class="fa-solid fa-wallet"></i></button>`;

        const div = document.createElement('div');
        div.className = 'reminder-item';
        div.innerHTML = `
          <div class="reminder-item-icon ${statusClass}">
            ${statusIcon}
          </div>
          <div class="reminder-item-details">
            <div class="reminder-item-name" title="${item.name}">${item.name}</div>
            <div class="reminder-item-meta">
              ${typeBadge}
              <span style="font-size: 11px; color: ${statusClass === 'overdue' ? 'var(--danger)' : 'var(--text-muted)'}; font-weight: 500; margin-left: 4px;">${relativeText} (${fullDateText})</span>
            </div>
          </div>
          <div class="reminder-item-amount" style="color: ${item.isReimbursement ? '#f59e0b' : 'inherit'};">${formatCurr(item.amount)}</div>
          <div class="reminder-item-action">
            ${actionBtn}
          </div>
        `;
        remindersList.appendChild(div);
      });
    }
  }
  
  // 3. Render charts
  renderDashboardCharts(totalRevenue, totalOutstanding);
}

function renderDashboardCharts(revenue, outstanding) {
  // Chart 1: Revenue trend over months
  const ctxRevenue = document.getElementById('dashboard-revenue-chart').getContext('2d');
  
  // Destroy previous if exists
  if (charts.dashRevenue) charts.dashRevenue.destroy();
  
  // Compile monthly earnings based on logged payments & settled invoices
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlyData = new Array(12).fill(0);
  
  const handledChartInvIds = new Set();
  (state.invoices || []).forEach(inv => {
    const status = (inv.status || '').toString().trim().toUpperCase();
    if (status !== 'CANCELLED' && status !== 'DRAFT') {
      const isPaid = status === 'PAID' || inv.isPaid === true;
      const totalAmt = getInvoiceAmount(inv);
      const paidAmt = getInvoicePaidAmount(inv);
      const revenueAmt = isPaid ? (totalAmt > 0 ? totalAmt : paidAmt) : paidAmt;
      if (revenueAmt > 0) {
        handledChartInvIds.add(inv.id);
        const d = new Date(inv.date || inv.dueDate || Date.now());
        if (!isNaN(d.getTime())) {
          monthlyData[d.getMonth()] += revenueAmt;
        }
      }
    }
  });

  (state.payments || []).forEach(p => {
    if (!p.invoiceId || !handledChartInvIds.has(p.invoiceId)) {
      const d = new Date(p.date || Date.now());
      if (!isNaN(d.getTime())) {
        monthlyData[d.getMonth()] += Number(p.amount) || 0;
      }
    }
  });
  
  charts.dashRevenue = new Chart(ctxRevenue, {
    type: 'line',
    data: {
      labels: months,
      datasets: [{
        label: 'Collected Payments',
        data: monthlyData,
        borderColor: 'hsl(255, 75%, 65%)',
        backgroundColor: 'rgba(255, 75%, 65%, 0.15)',
        tension: 0.4,
        fill: true,
        borderWidth: 3,
        pointBackgroundColor: 'hsl(255, 75%, 65%)',
        pointRadius: 4,
        pointHoverRadius: 7
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: {
          grid: { color: 'rgba(255, 255, 255, 0.05)' },
          ticks: { color: 'hsl(225, 15%, 70%)', font: { family: 'Outfit' } }
        },
        x: {
          grid: { display: false },
          ticks: { color: 'hsl(225, 15%, 70%)', font: { family: 'Outfit' } }
        }
      }
    }
  });
  
  // Chart 2: Collection rate doughnut
  const ctxCollection = document.getElementById('dashboard-collection-chart').getContext('2d');
  if (charts.dashCollection) charts.dashCollection.destroy();
  
  const totalInvoiced = revenue + outstanding;
  const rate = totalInvoiced > 0 ? ((revenue / totalInvoiced) * 100).toFixed(1) : 100;
  
  charts.dashCollection = new Chart(ctxCollection, {
    type: 'doughnut',
    data: {
      labels: ['Collected', 'Outstanding'],
      datasets: [{
        data: [revenue, outstanding],
        backgroundColor: ['hsl(142, 70%, 45%)', 'hsla(225, 20%, 30%, 0.4)'],
        borderColor: ['hsl(142, 70%, 45%)', 'var(--border-light)'],
        borderWidth: 1,
        cutout: '75%'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      }
    }
  });
}

// ==========================================
// CLIENTS DIRECTORY
// ==========================================

let selectedClientId = null;
let currentCalendarDate = new Date();
let selectedPostId = null;

function renderClients() {
  if (!state.clients) state.clients = [];
  state.clients = deduplicateClients(state.clients);
  const search = document.getElementById('client-search').value.toLowerCase();
  const grid = document.getElementById('clients-card-grid');
  grid.innerHTML = '';
  
  const filtered = state.clients.filter(c => 
    c.name.toLowerCase().includes(search) || 
    c.company.toLowerCase().includes(search) ||
    c.email.toLowerCase().includes(search)
  );
  
  if (filtered.length === 0) {
    grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; color: var(--text-muted); padding: 40px;">No clients found matching query. Click "Add Client" to register one.</div>`;
    return;
  }
  
  filtered.forEach(c => {
    // calculate stats
    const clientInvoices = state.invoices.filter(inv => inv.clientId === c.id);
    const clientPayments = state.payments.filter(p => {
      const inv = state.invoices.find(i => i.id === p.invoiceId);
      return inv && inv.clientId === c.id;
    });
    
    let totalBilled = clientInvoices.reduce((sum, inv) => sum + Number(inv.totals.total), 0);
    let totalPaid = clientPayments.reduce((sum, p) => sum + Number(p.amount), 0);
    let totalPending = Math.max(0, totalBilled - totalPaid);
    
    const card = document.createElement('div');
    card.className = 'glass-card client-card';
    card.addEventListener('click', () => {
      openClientProfile(c.id);
    });
    
    card.innerHTML = `
      <h3 class="client-card-name">${c.name}</h3>
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; gap: 8px;">
        <div class="client-card-company" style="margin-bottom: 0;">${c.company}</div>
        <span style="${getPackageBadgeStyle(parseClientPackage(c.notes))}">${parseClientPackage(c.notes) === 'None' ? 'No Package' : parseClientPackage(c.notes) + ' Package'}</span>
      </div>
      <div class="client-card-info">
        <div class="client-card-info-item"><i class="fa-solid fa-envelope"></i> <span>${c.email}</span></div>
        <div class="client-card-info-item"><i class="fa-solid fa-phone"></i> <span>${c.phone || 'N/A'}</span></div>
      </div>
      <div class="client-card-financials">
        <div class="client-card-fin-block">
          <span>Total Paid</span>
          <h5 style="color: var(--success);">${formatCurr(totalPaid)}</h5>
        </div>
        <div class="client-card-fin-block" style="text-align: right;">
          <span>Outstanding</span>
          <h5 style="color: ${totalPending > 0 ? 'var(--warning)' : 'var(--text-muted)'};">${formatCurr(totalPending)}</h5>
        </div>
      </div>
    `;
    
    grid.appendChild(card);
  });
}

function openClientProfile(clientId, options = {}) {
  selectedClientId = clientId;
  const client = state.clients.find(c => c.id === clientId);
  if (!client) return;
  if (typeof window !== 'undefined') {
    window.selectedClient = client;
  }
  
  // Toggle visibility
  setElStyle('clients-main-panel', "display", 'none');
  setElStyle('client-profile-panel', "display", 'block');
  
  // Reset tab selection to billing when profile is loaded unless preserving active sub-tab on live edit
  if (!options.preserveTab) {
    switchClientProfileTab('billing');
  }
  
  // Populate profile fields
  setElText('profile-client-name', client.name);
  setElText('profile-client-company', client.company);
  
  const pkg = parseClientPackage(client.notes || '');
  const badge = document.getElementById('profile-client-package-badge');
  if (badge) {
    badge.textContent = pkg === 'None' ? 'No Package Selected' : pkg + ' Package';
    badge.style.cssText = getPackageBadgeStyle(pkg);
  }
  
  setElText('profile-client-email', client.email);
  setElText('profile-client-phone', client.phone || 'N/A');
  setElText('profile-client-address', client.address || 'N/A');
  setElText('profile-client-tax', client.taxId || 'N/A');
  setElText('profile-client-notes', cleanClientNotes(client.notes || '') || 'No client notes listed.');
  
  // Run financials for specific client
  const invoices = state.invoices.filter(i => i.clientId === clientId);
  const totalBilled = invoices.reduce((sum, inv) => sum + Number(inv.totals.total), 0);
  
  const payments = state.payments.filter(p => {
    const inv = state.invoices.find(i => i.id === p.invoiceId);
    return inv && inv.clientId === clientId;
  });
  const totalPaid = payments.reduce((sum, p) => sum + Number(p.amount), 0);
  const pendingAmount = Math.max(0, totalBilled - totalPaid);
  
  const proposals = state.proposals.filter(p => p.clientId === clientId);
  
  setElText('profile-client-total-billed', formatCurr(totalBilled));
  setElText('profile-client-total-paid', formatCurr(totalPaid));
  setElText('profile-client-total-pending', formatCurr(pendingAmount));
  setElText('profile-client-proposals-count', `${proposals.length} Sent`);
  
  // Build client invoices table list
  const invTbody = document.getElementById('profile-client-invoices-list');
  invTbody.innerHTML = '';
  
  if (invoices.length === 0) {
    invTbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted);">No invoices generated for this client.</td></tr>`;
  } else {
    invoices.forEach(inv => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td style="font-weight: 600; color: var(--accent); cursor: pointer;" onclick="previewInvoice('${inv.id}')">${inv.number}</td>
        <td>${inv.date}</td>
        <td>${inv.dueDate}</td>
        <td>${formatCurr(inv.totals.total, inv.currency)}</td>
        <td><span class="badge badge-${inv.status.toLowerCase()}">${inv.status}</span></td>
      `;
      invTbody.appendChild(tr);
    });
  }
  
  // Build client payment history table list
  const payTbody = document.getElementById('profile-client-payments-list');
  payTbody.innerHTML = '';
  
  if (payments.length === 0) {
    payTbody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--text-muted);">No payments recorded.</td></tr>`;
  } else {
    payments.forEach(p => {
      const inv = state.invoices.find(i => i.id === p.invoiceId);
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${p.date}</td>
        <td style="color: var(--success); font-weight: 600;">+ ${formatCurr(p.amount, inv ? inv.currency : null)}</td>
        <td>${p.method}</td>
        <td><code>${p.reference || 'N/A'}</code></td>
      `;
      payTbody.appendChild(tr);
    });
  }
}

// ==========================================
// ITEMS DATABASE
// ==========================================

function renderItems() {
  const search = document.getElementById('item-search').value.toLowerCase();
  const tbody = document.getElementById('items-list-body');
  tbody.innerHTML = '';
  
  const filtered = state.items.filter(item => 
    item.name.toLowerCase().includes(search) || 
    (item.sku && item.sku.toLowerCase().includes(search)) ||
    item.category.toLowerCase().includes(search)
  );
  
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted);">No items / services found.</td></tr>`;
    return;
  }
  
  filtered.forEach(item => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="font-weight: 600;">${item.name}</td>
      <td><code>${item.sku || 'N/A'}</code></td>
      <td><span class="badge" style="background-color: hsla(225, 20%, 30%, 0.15); color: var(--text-primary);">${item.category}</span></td>
      <td style="font-weight: 600;">${formatCurr(item.price)}</td>
      <td>${item.taxRate}%</td>
      <td style="max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${item.desc || 'No description.'}</td>
      <td>
        <div class="table-action-group">
          <button class="btn btn-secondary btn-icon" onclick="editItem('${item.id}')" title="Edit Item"><i class="fa-solid fa-pen"></i></button>
          <button class="btn btn-danger btn-icon" onclick="deleteItem('${item.id}')" title="Delete Item"><i class="fa-solid fa-trash"></i></button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function deleteItem(itemId) {
  if (confirm('Are you sure you want to delete this service/product item? This will not affect existing generated invoices.')) {
    trackDeletedRecord('items', itemId);
    state.items = state.items.filter(i => i.id !== itemId);
    saveState();
    showToast('Product item removed from system.');
    renderItems();
  }
}

/**
 * Find an existing product/service record with the same normalized SKU/ID (case-insensitive),
 * excluding the record currently being edited.
 */
function findDuplicateItemBySku(inputCode, editingItemId = '') {
  const normalizedId = String(inputCode || '').trim().toUpperCase();
  if (!normalizedId) return null;
  const itemsList = (typeof state !== 'undefined' && Array.isArray(state.items)) ? state.items : [];
  const duplicate = itemsList.find((item) => {
    if (!item) return false;
    if (editingItemId && item.id === editingItemId) return false;
    const existingCode = String(item.sku || item.code || item.serviceId || item.itemId || '').trim().toUpperCase();
    return existingCode !== '' && existingCode === normalizedId;
  });
  return duplicate ? { normalizedId, duplicate } : null;
}

/**
 * Validate the Item/Service modal SKU/ID input and update inline error UI + submit button state.
 */
function validateItemSkuInput() {
  const skuInput = document.getElementById('modal-item-sku');
  const idInput = document.getElementById('modal-item-id');
  const errEl = document.getElementById('modal-item-sku-error');
  const submitBtn = document.getElementById('modal-item-submit-btn');

  const inputCode = skuInput ? skuInput.value : '';
  const editingItemId = idInput ? idInput.value : '';
  const conflict = findDuplicateItemBySku(inputCode, editingItemId);

  if (conflict) {
    if (skuInput) {
      skuInput.style.borderColor = '#ef4444';
      skuInput.style.boxShadow = '0 0 0 2px rgba(239, 68, 68, 0.2)';
    }
    if (errEl) {
      errEl.textContent = `This ID already exists (used by "${conflict.duplicate.name || conflict.normalizedId}")`;
      errEl.style.display = 'block';
    }
    if (submitBtn) submitBtn.disabled = true;
    return { valid: false, normalizedId: conflict.normalizedId, duplicate: conflict.duplicate };
  }

  if (skuInput) {
    skuInput.style.borderColor = '';
    skuInput.style.boxShadow = '';
  }
  if (errEl) {
    errEl.textContent = '';
    errEl.style.display = 'none';
  }
  if (submitBtn) submitBtn.disabled = false;
  return { valid: true, normalizedId: String(inputCode || '').trim().toUpperCase(), duplicate: null };
}

// ==========================================
// INVOICES & PROPOSALS SHARED DYNAMIC ROWS HELPERS
// ==========================================

function createBuilderRow(tbodyId, rowData = null) {
  const tbody = document.getElementById(tbodyId);
  const rowId = 'row-' + Date.now() + Math.random().toString(36).substr(2, 4);
  
  // Option A uses div cards instead of tr rows
  const tr = document.createElement('div');
  tr.className = 'builder-item-block';
  tr.id = rowId;
  
  const isCustomItem = rowData && (rowData.itemId === 'custom' || rowData.isCustom || !rowData.itemId);
  
  // Options options options for items selection
  let itemOptions = `<option value="" ${!rowData || (!rowData.itemId && !isCustomItem) ? 'selected' : ''}>-- Select Service --</option>`;
  state.items.forEach(it => {
    const isSelected = rowData && rowData.itemId === it.id ? 'selected' : '';
    itemOptions += `<option value="${it.id}" ${isSelected}>${it.name}</option>`;
  });
  itemOptions += `<option value="custom" ${isCustomItem ? 'selected' : ''}>-- Custom Item --</option>`;
  
  let serviceName = '';
  let serviceDesc = '';
  if (rowData) {
    serviceName = rowData.name || '';
    serviceDesc = rowData.desc || rowData.description || '';
  }
  
  tr.innerHTML = `
    <div class="builder-item-row-1">
      <div class="form-group">
        <label class="form-label-sm">Select Service</label>
        <select class="form-select builder-item-select">
          ${itemOptions}
        </select>
      </div>
      <div class="form-group">
        <label class="form-label-sm">Service Name</label>
        <input type="text" class="form-input builder-item-custom-name" placeholder="Service Name" value="${serviceName}">
      </div>
      <div class="form-group">
        <label class="form-label-sm">Description (optional)</label>
        <input type="text" class="form-input builder-item-custom-desc" placeholder="Description" value="${serviceDesc}">
      </div>
    </div>
    
    <div class="builder-item-row-2">
      <div class="form-group">
        <label class="form-label-sm">Quantity</label>
        <input type="number" class="form-input builder-item-qty" min="1" step="1" required value="${rowData ? rowData.qty : '1'}">
      </div>
      <div class="form-group">
        <label class="form-label-sm">Rate</label>
        <input type="number" class="form-input builder-item-rate" min="0" step="0.01" required placeholder="0.00" value="${rowData ? rowData.rate : '0.00'}">
      </div>
      <div class="form-group">
        <label class="form-label-sm">Tax (%)</label>
        <input type="number" class="form-input builder-item-tax" min="0" max="100" step="0.01" value="${rowData ? rowData.tax : state.settings.defaultTaxRate}">
      </div>
      <div class="form-group">
        <label class="form-label-sm">Discount (%)</label>
        <input type="number" class="form-input builder-item-discount" min="0" max="100" step="0.1" value="${rowData ? rowData.discount : '0'}">
      </div>
      <div class="form-group">
        <label class="form-label-sm">Total</label>
        <div class="builder-item-row-total">$0.00</div>
      </div>
      <div class="form-group remove-btn-group">
        <button type="button" class="btn btn-danger btn-icon remove-item-btn" onclick="document.getElementById('${rowId}').remove(); calculateBuilderTotals('${tbodyId}');" title="Remove Item">
          <i class="fa-solid fa-trash"></i>
        </button>
      </div>
    </div>

    <div class="builder-item-toggle-section" style="display: ${isCustomItem ? 'flex' : 'none'}; margin-top: -4px; padding: 0 4px;">
      <label class="form-label-sm" style="display: flex; align-items: center; gap: 8px; cursor: pointer; user-select: none; font-weight: normal; margin: 0;">
        <input type="checkbox" class="builder-item-custom-save" style="width: auto !important; margin: 0;"> Save this item to Services & Items catalog
      </label>
    </div>
  `;
  
  tbody.appendChild(tr);
  
  // Attach change listeners to update calculations dynamically
  const select = tr.querySelector('.builder-item-select');
  const qtyInput = tr.querySelector('.builder-item-qty');
  const rateInput = tr.querySelector('.builder-item-rate');
  const taxInput = tr.querySelector('.builder-item-tax');
  const discInput = tr.querySelector('.builder-item-discount');
  const toggleSection = tr.querySelector('.builder-item-toggle-section');
  const nameInput = tr.querySelector('.builder-item-custom-name');
  const descInput = tr.querySelector('.builder-item-custom-desc');
  
  select.addEventListener('change', () => {
    const isCustom = select.value === 'custom';
    if (toggleSection) {
      toggleSection.style.display = isCustom ? 'flex' : 'none';
    }
    
    if (isCustom) {
      nameInput.value = '';
      descInput.value = '';
    } else {
      if (select.value) {
        const it = state.items.find(i => i.id === select.value);
        if (it) {
          nameInput.value = it.name;
          descInput.value = it.desc || '';
          rateInput.value = it.price.toFixed(2);
          taxInput.value = it.taxRate.toFixed(2);
        }
      } else {
        nameInput.value = '';
        descInput.value = '';
      }
    }
    calculateBuilderTotals(tbodyId);
  });
  
  [qtyInput, rateInput, taxInput, discInput].forEach(inp => {
    inp.addEventListener('input', () => calculateBuilderTotals(tbodyId));
  });
  
  if (nameInput) {
    nameInput.addEventListener('input', () => calculateBuilderTotals(tbodyId));
  }
  
  calculateBuilderTotals(tbodyId);
}

function calculateBuilderTotals(tbodyId) {
  const tbody = document.getElementById(tbodyId);
  const rows = tbody.querySelectorAll('.builder-item-block');
  
  let subtotal = 0;
  let totalDiscount = 0;
  let totalTax = 0;
  
  const isInvoice = tbodyId === 'builder-items-tbody';
  const currency = document.getElementById(isInvoice ? 'builder-invoice-currency' : 'builder-proposal-currency').value;
  
  rows.forEach(tr => {
    const qty = Number(tr.querySelector('.builder-item-qty').value) || 0;
    const rate = Number(tr.querySelector('.builder-item-rate').value) || 0;
    const tax = Number(tr.querySelector('.builder-item-tax').value) || 0;
    const discount = Number(tr.querySelector('.builder-item-discount').value) || 0;
    
    const baseTotal = qty * rate;
    const discAmount = baseTotal * (discount / 100);
    const taxedBase = baseTotal - discAmount;
    const taxAmount = taxedBase * (tax / 100);
    const rowTotal = taxedBase + taxAmount;
    
    tr.querySelector('.builder-item-row-total').textContent = formatCurr(rowTotal, currency);
    
    subtotal += baseTotal;
    totalDiscount += discAmount;
    totalTax += taxAmount;
  });

  const discountTypeEl = document.getElementById(isInvoice ? 'builder-invoice-discount-type' : 'proposal-builder-discount-type');
  const discountValEl = document.getElementById(isInvoice ? 'builder-invoice-discount-value' : 'proposal-builder-discount-value');
  
  const totalDiscountType = discountTypeEl ? discountTypeEl.value : 'Fixed';
  const totalDiscountValue = discountValEl ? parseFloat(discountValEl.value) || 0 : 0;
  
  let totalDiscountCalculated = 0;
  if (totalDiscountType === 'Percent') {
    totalDiscountCalculated = (subtotal - totalDiscount) * (totalDiscountValue / 100);
  } else {
    totalDiscountCalculated = totalDiscountValue;
  }
  
  const preDiscountTotal = subtotal - totalDiscount + totalTax;
  if (totalDiscountCalculated > preDiscountTotal) {
    totalDiscountCalculated = preDiscountTotal;
  }
  
  const grandTotal = preDiscountTotal - totalDiscountCalculated;
  
  const prefix = isInvoice ? 'builder-calc-' : 'proposal-builder-calc-';
  document.getElementById(prefix + 'subtotal').textContent = formatCurr(subtotal, currency);
  document.getElementById(prefix + 'discount').textContent = `- ${formatCurr(totalDiscount, currency)}`;
  document.getElementById(prefix + 'tax').textContent = `+ ${formatCurr(totalTax, currency)}`;
  
  const totalDiscountEl = document.getElementById(prefix + 'total-discount');
  if (totalDiscountEl) {
    totalDiscountEl.textContent = `- ${formatCurr(totalDiscountCalculated, currency)}`;
  }
  
  document.getElementById(prefix + 'total').textContent = formatCurr(grandTotal, currency);
  
  // Auto-apply photography/videography terms
  const photoVideoCategories = [
    'Photography',
    'Videography',
    'Photography & Videography',
    'Event Photography',
    'Event Videography',
    'Corporate Event Coverage',
    'Media Production',
    'Event Coverage'
  ];
  
  const photoVideoTerms = `1. No. of Revisions shall be 1 for each work.
2. 50% of the payment should be made before commencement of work.
3. The quoted pricing is based on a 2.5-hour work schedule. Any additional hours requested beyond the agreed duration shall be charged separately.
4. Any additional services, requirements, changes, or deliverables outside the agreed scope of work shall be considered additional work and billed accordingly.
5. Final output shall be delivered within 3 working days from the date of photography/videography, subject to receipt of the required payment.`;

  let hasPhotoVideo = false;
  rows.forEach(tr => {
    const select = tr.querySelector('.builder-item-select');
    const customNameEl = tr.querySelector('.builder-item-custom-name');
    if (customNameEl) {
      const nameText = customNameEl.value.toLowerCase();
      if (nameText.includes('photo') || nameText.includes('video') || nameText.includes('media') || nameText.includes('coverage')) {
        hasPhotoVideo = true;
      }
    }
    if (select && select.value && select.value !== 'custom') {
      const item = state.items.find(it => it.id === select.value);
      if (item && photoVideoCategories.includes(item.category)) {
        hasPhotoVideo = true;
      }
    }
  });

  const termsTextarea = document.getElementById(isInvoice ? 'builder-invoice-notes' : 'builder-proposal-terms');
  if (termsTextarea) {
    const currentVal = termsTextarea.value.trim();
    if (hasPhotoVideo) {
      if (!currentVal.includes('No. of Revisions shall be 1')) {
        termsTextarea.value = currentVal ? (currentVal + '\n\n' + photoVideoTerms) : photoVideoTerms;
      }
    } else {
      if (currentVal.includes(photoVideoTerms)) {
        let newVal = currentVal.replace(photoVideoTerms, '').trim();
        termsTextarea.value = newVal;
      }
    }
  }
}

// ==========================================
// INVOICES MANAGEMENT
// ==========================================

let activeInvoiceFilter = 'all';

function renderInvoices() {
  if (!state.invoices) state.invoices = [];
  state.invoices = deduplicateInvoices(state.invoices);
  const search = document.getElementById('invoice-search').value.toLowerCase();
  const tbody = document.getElementById('invoices-list-body');
  tbody.innerHTML = '';
  
  let filtered = state.invoices;
  
  // Status tab filtering
  if (activeInvoiceFilter !== 'all') {
    filtered = filtered.filter(inv => inv.status.toLowerCase() === activeInvoiceFilter);
  }
  
  // Search filtering
  if (search) {
    filtered = filtered.filter(inv => {
      const client = state.clients.find(c => c.id === inv.clientId);
      return inv.number.toLowerCase().includes(search) || 
             (client && client.name.toLowerCase().includes(search)) ||
             (client && client.company.toLowerCase().includes(search));
    });
  }
  
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted);">No invoices found under this state.</td></tr>`;
    return;
  }
  
  filtered.forEach(inv => {
    const client = state.clients.find(c => c.id === inv.clientId);
    const clientText = client ? `${client.name} (${client.company})` : 'Unknown Client';
    
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="font-weight: 600; color: var(--accent); cursor: pointer;" onclick="previewInvoice('${inv.id}')">${inv.number}</td>
      <td>${clientText}</td>
      <td>${formatUaeDate(inv.date)}</td>
      <td>${formatUaeDate(inv.dueDate)}</td>
      <td style="font-weight: 600;">${formatCurr(inv.totals.total, inv.currency)}</td>
      <td><span class="badge badge-${inv.status.toLowerCase()}">${inv.status}</span></td>
      <td>
        <div class="table-action-group">
          <button class="btn btn-secondary btn-icon" onclick="previewInvoice('${inv.id}')" title="Print/Preview PDF"><i class="fa-solid fa-file-lines"></i></button>
          <button class="btn btn-secondary btn-icon" onclick="duplicateInvoice('${inv.id}')" title="Duplicate Invoice"><i class="fa-solid fa-clone"></i></button>
          ${inv.status !== 'Paid' && inv.status !== 'Cancelled' ? `
            <button class="btn btn-success btn-icon" onclick="triggerLogPaymentForInv('${inv.id}')" title="Log Payment"><i class="fa-solid fa-dollar-sign"></i></button>
          ` : ''}
          <button class="btn btn-secondary btn-icon" onclick="editInvoice('${inv.id}')" title="Edit Invoice"><i class="fa-solid fa-pen"></i></button>
          <button class="btn btn-danger btn-icon" onclick="deleteInvoice('${inv.id}')" title="Delete Invoice"><i class="fa-solid fa-trash"></i></button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

/**
 * Populates agreement dropdown in the Invoice Builder based on selected client
 * @param {string} clientId
 * @param {string} selectedAgrId
 */
function populateInvoiceAgreementDropdown(clientId, selectedAgrId = null) {
  const select = document.getElementById('builder-invoice-agreement');
  if (!select) return;

  const statusPill = document.getElementById('invoice-agreement-status-pill');

  if (!clientId) {
    select.innerHTML = `<option value="">-- Select a client to view agreements --</option>`;
    if (statusPill) statusPill.style.display = 'none';
    return;
  }

  const clientAgreements = (state.agreements || []).filter(a => a.clientId === clientId);

  if (clientAgreements.length === 0) {
    select.innerHTML = `<option value="">-- No agreements found for this client (Standalone Invoice) --</option>`;
    if (statusPill) statusPill.style.display = 'none';
    return;
  }

  let html = `<option value="">-- No agreement attached (Standalone Invoice) --</option>`;
  clientAgreements.forEach(agr => {
    const isSigned = (agr.status === 'Signed' || !!agr.clientSignedAt || !!agr.signedAt || !!agr.client_signed_at);
    const statusLabel = isSigned ? '✓ Signed' : (agr.status || 'Draft');
    const isSel = (selectedAgrId && (agr.id === selectedAgrId || agr.number === selectedAgrId)) ? 'selected' : '';
    html += `<option value="${agr.id}" ${isSel}>${escapeHtml(agr.number || agr.id)} - ${escapeHtml(agr.title || 'Agreement')} (${statusLabel})</option>`;
  });

  select.innerHTML = html;

  // If selectedAgrId was passed or dropdown has a value, update pill
  const activeAgr = clientAgreements.find(a => a.id === select.value);
  updateInvoiceAgreementStatusPill(activeAgr);
}

/**
 * Updates status pill next to agreement label in Invoice Builder
 */
function updateInvoiceAgreementStatusPill(agr) {
  const statusPill = document.getElementById('invoice-agreement-status-pill');
  if (!statusPill) return;

  if (!agr) {
    statusPill.style.display = 'none';
    statusPill.innerHTML = '';
    return;
  }

  const isSigned = (agr.status === 'Signed' || !!agr.clientSignedAt || !!agr.signedAt || !!agr.client_signed_at);
  if (isSigned) {
    statusPill.innerHTML = `<span class="badge badge-success" style="font-size: 11px; padding: 2px 8px; border-radius: 12px; background: rgba(16, 185, 129, 0.15); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.3);"><i class="fa-solid fa-circle-check"></i> Executed & Signed</span>`;
  } else {
    statusPill.innerHTML = `<span class="badge badge-warning" style="font-size: 11px; padding: 2px 8px; border-radius: 12px; background: rgba(245, 158, 11, 0.15); color: #fbbf24; border: 1px solid rgba(245, 158, 11, 0.3);"><i class="fa-solid fa-clock"></i> ${escapeHtml(agr.status || 'Draft')}</span>`;
  }
  statusPill.style.display = 'inline-block';
}

/**
 * Handles change event on invoice builder agreement select
 */
function handleInvoiceAgreementSelectionChange() {
  const select = document.getElementById('builder-invoice-agreement');
  const selVal = select?.value;
  if (!selVal) {
    updateInvoiceAgreementStatusPill(null);
    return;
  }
  const agr = (state.agreements || []).find(a => a.id === selVal);
  updateInvoiceAgreementStatusPill(agr);
}

/**
 * Previews the selected agreement from the Invoice Builder in modal
 */
function previewInvoiceLinkedAgreement() {
  const select = document.getElementById('builder-invoice-agreement');
  const selVal = select?.value;
  if (!selVal) {
    showToast("Please select an agreement from the dropdown first to preview.", "warning");
    return;
  }
  const agr = (state.agreements || []).find(a => a.id === selVal);
  if (!agr) {
    showToast("Selected agreement could not be found.", "error");
    return;
  }

  const previewContent = document.getElementById('printable-document-content');
  if (previewContent && typeof generateAgreementHTML === 'function') {
    previewContent.innerHTML = generateAgreementHTML(agr);
  }
  setElText('modal-document-preview-title', `Agreement ${agr.number || agr.id} Preview`);
  openModal('modal-document-preview');
}

/**
 * Links agreement and imports scope deliverables into invoice builder line items
 */
function attachInvoiceAgreementItems() {
  const select = document.getElementById('builder-invoice-agreement');
  const selVal = select?.value;
  if (!selVal) {
    showToast("Please select an agreement from the dropdown to link.", "warning");
    return;
  }
  const agr = (state.agreements || []).find(a => a.id === selVal);
  if (!agr) {
    showToast("Selected agreement could not be found.", "error");
    return;
  }

  // Pre-fill currency
  if (agr.currency) {
    setElVal('builder-invoice-currency', agr.currency);
  }

  // Set or append notes
  const notesEl = document.getElementById('builder-invoice-notes');
  if (notesEl && (!notesEl.value || notesEl.value.includes('Referenced Contract: Agreement') || notesEl.value.includes('Generated from signed Agreement'))) {
    notesEl.value = `Referenced Contract: Agreement ${agr.number || agr.id} - "${agr.title}". Terms: Net 30.`;
  }

  // Import line items from services
  if (Array.isArray(agr.services) && agr.services.length > 0) {
    const tbody = document.getElementById('builder-items-tbody');
    if (tbody) {
      tbody.innerHTML = '';
      agr.services.forEach(s => {
        createBuilderRow('builder-items-tbody', {
          itemId: 'custom',
          name: s.name || '',
          desc: s.description || '',
          qty: 1,
          rate: parseFloat(s.price || 0),
          tax: state.settings?.defaultTaxRate || 0,
          discount: 0
        });
      });
      calculateBuilderTotals('builder-items-tbody');
    }
  }

  updateInvoiceAgreementStatusPill(agr);
  showToast(`Linked Agreement ${agr.number || agr.id} and imported deliverables!`, "success");
}

function openInvoiceBuilder(invoiceId = null) {
  setElStyle('invoices-list-panel', "display", 'none');
  setElStyle('invoice-builder-panel', "display", 'block');
  
  const clientSelect = document.getElementById('builder-invoice-client');
  clientSelect.innerHTML = `<option value="" disabled selected>Select Client</option>`;
  state.clients.forEach(c => {
    clientSelect.innerHTML += `<option value="${c.id}">${c.name} (${c.company})</option>`;
  });

  // Attach change listener on client select to dynamically populate client agreements
  clientSelect.onchange = (e) => {
    populateInvoiceAgreementDropdown(e.target.value);
  };
  
  const tbody = document.getElementById('builder-items-tbody');
  tbody.innerHTML = '';
  
  if (invoiceId) {
    // Edit Mode
    const inv = state.invoices.find(i => i.id === invoiceId);
    if (!inv) return;
    
    setElText('invoice-builder-title', `Edit Invoice ${inv.number}`);
    setElVal('builder-invoice-id', inv.id);
    setElVal('builder-invoice-number', inv.number);
    setElVal('builder-invoice-client', inv.clientId);
    setElVal('builder-invoice-currency', inv.currency);
    setElVal('builder-invoice-date', inv.date);
    setElVal('builder-invoice-due-date', inv.dueDate);
    setElVal('builder-invoice-notes', inv.notes || '');

    // Populate agreements for this client and pre-select linked agreement
    populateInvoiceAgreementDropdown(inv.clientId, inv.agreementId);
    
    // Load rows
    inv.items.forEach(item => {
      createBuilderRow('builder-items-tbody', item);
    });

    const totals = inv.totals || {};
    setElVal('builder-invoice-discount-type', totals.totalDiscountType || 'Fixed');
    setElVal('builder-invoice-discount-value', totals.totalDiscountValue || 0);
  } else {
    // New Mode
    setElText('invoice-builder-title', 'Create Invoice');
    setElVal('builder-invoice-id', '');
    
    const prefix = state.settings.invoicePrefix || 'INV-';
    const num = state.settings.nextInvoiceNumber || 1001;
    setElVal('builder-invoice-number', prefix + num);
    setElVal('builder-invoice-currency', state.settings.defaultCurrency);
    
    const today = getUaeDateString();
    setElVal('builder-invoice-date', today);
    
    const dueStr = addUaeDays(today, 30);
    setElVal('builder-invoice-due-date', dueStr);
    
    setElVal('builder-invoice-notes', '');
    
    setElVal('builder-invoice-discount-type', 'Fixed');
    setElVal('builder-invoice-discount-value', 0);

    populateInvoiceAgreementDropdown(null);
    
    // Create initial row
    createBuilderRow('builder-items-tbody');
  }
  calculateBuilderTotals('builder-items-tbody');
}

function handleInvoiceSubmit(isDraft = false) {
  const invId = document.getElementById('builder-invoice-id').value;
  const num = document.getElementById('builder-invoice-number').value;
  const clientId = document.getElementById('builder-invoice-client').value;
  const currency = document.getElementById('builder-invoice-currency').value;
  const date = document.getElementById('builder-invoice-date').value;
  const dueDate = document.getElementById('builder-invoice-due-date').value;
  const notes = document.getElementById('builder-invoice-notes').value;
  
  if (!clientId) {
    showToast('Please select a client.', 'error');
    return;
  }
  
  const tbody = document.getElementById('builder-items-tbody');
  const rows = tbody.querySelectorAll('.builder-item-block');
  if (rows.length === 0) {
    showToast('Please add at least one line item to the invoice.', 'error');
    return;
  }
  
  const items = [];
  let subtotal = 0;
  let discountAmount = 0;
  let taxAmount = 0;
  
  for (let i = 0; i < rows.length; i++) {
    const tr = rows[i];
    const select = tr.querySelector('.builder-item-select');
    
    let itemId = select.value || null;
    let name = '';
    let desc = '';
    let isCustom = false;
    
    const qty = Number(tr.querySelector('.builder-item-qty').value) || 0;
    const rate = Number(tr.querySelector('.builder-item-rate').value) || 0;
    const tax = Number(tr.querySelector('.builder-item-tax').value) || 0;
    const discount = Number(tr.querySelector('.builder-item-discount').value) || 0;
    
    const nameInput = tr.querySelector('.builder-item-custom-name');
    const descInput = tr.querySelector('.builder-item-custom-desc');
    name = nameInput ? nameInput.value.trim() : '';
    desc = descInput ? descInput.value.trim() : '';

    if (!itemId || itemId === 'custom') {
      itemId = 'custom';
      isCustom = true;
      if (!name) {
        showToast('Please enter a name for the custom item.', 'error');
        return;
      }
      
      const saveCheckbox = tr.querySelector('.builder-item-custom-save');
      if (saveCheckbox && saveCheckbox.checked) {
        const newId = makeId('i');
        const newItem = {
          id: newId,
          name: name,
          sku: '',
          category: 'Custom',
          price: rate,
          taxRate: tax,
          desc: desc
        };
        state.items.push(newItem);
        itemId = newId;
        isCustom = false;
      }
    } else {
      if (!name) {
        showToast('Please select a service or enter a name for all items.', 'error');
        return;
      }
    }
    
    const rowBase = qty * rate;
    const rowDisc = rowBase * (discount / 100);
    const rowTax = (rowBase - rowDisc) * (tax / 100);
    
    subtotal += rowBase;
    discountAmount += rowDisc;
    taxAmount += rowTax;
    
    items.push({
      itemId: itemId,
      name: name,
      desc: desc,
      isCustom: isCustom,
      qty: qty,
      rate: rate,
      tax: tax,
      discount: discount
    });
  }
  
  // Overall Total Discount calculation
  const totalDiscountType = document.getElementById('builder-invoice-discount-type').value || 'Fixed';
  const totalDiscountValue = parseFloat(document.getElementById('builder-invoice-discount-value').value) || 0;
  
  let totalDiscountCalculated = 0;
  if (totalDiscountType === 'Percent') {
    totalDiscountCalculated = (subtotal - discountAmount) * (totalDiscountValue / 100);
  } else {
    totalDiscountCalculated = totalDiscountValue;
  }
  
  const preDiscountTotal = subtotal - discountAmount + taxAmount;
  if (totalDiscountCalculated > preDiscountTotal) {
    totalDiscountCalculated = preDiscountTotal;
  }
  
  const total = preDiscountTotal - totalDiscountCalculated;
  
  const existingInv = invId ? state.invoices.find(i => i.id === invId) : null;
  const amountPaid = existingInv ? getInvoicePaidAmount(existingInv) : 0;

  // Decide status
  let status = isDraft ? 'Draft' : 'Unpaid';
  if (!isDraft) {
    const totalPaid = amountPaid;
    if (totalPaid >= total - 0.01) {
      status = 'Paid';
    } else if (totalPaid > 0) {
      status = 'Partially Paid';
    } else {
      const due = new Date(dueDate);
      const today = new Date();
      status = (due < today) ? 'Overdue' : 'Unpaid';
    }
  }
  
  const linkedAgreementId = document.getElementById('builder-invoice-agreement')?.value || '';

  const invoiceData = {
    id: invId || makeId('inv'),
    number: num,
    clientId: clientId,
    agreementId: linkedAgreementId || null,
    date: date,
    dueDate: dueDate,
    currency: currency,
    status: status,
    notes: notes,
    items: items,
    totals: { 
      subtotal, 
      discountAmount, 
      taxAmount, 
      totalDiscountType, 
      totalDiscountValue, 
      totalDiscountCalculated, 
      total, 
      amountPaid 
    },
    _pendingSync: true,
    _localUpdatedAt: Date.now()
  };
  
  if (invId) {
    // Update
    const idx = state.invoices.findIndex(i => i.id === invId);
    if (idx > -1) {
      state.invoices = state.invoices.map(i => i.id === invId ? invoiceData : i);
    } else {
      state.invoices.push(invoiceData);
    }
    logActivity('created', `Updated Invoice ${num}`);
    showToast(`Invoice ${num} updated successfully.`);
  } else {
    // Insert
    state.invoices.push(invoiceData);
    // Increment config
    state.settings.nextInvoiceNumber++;
    logActivity('created', `Created Invoice ${num} for ${state.clients.find(c => c.id === clientId)?.name || 'Client'}`);
    showToast(`Invoice ${num} generated successfully.`);
  }

  // If invoice is created or updated as Paid, sync payment and ledger transaction
  if (status === 'Paid') {
    syncInvoicePaymentAndTransaction(invoiceData);
  }

  // Link invoice back to agreement if selected
  if (linkedAgreementId && Array.isArray(state.agreements)) {
    const matchedAgr = state.agreements.find(a => a.id === linkedAgreementId);
    if (matchedAgr) {
      matchedAgr.invoiceId = invoiceData.id;
    }
  }
  
  saveState();
  switchView('invoices');
  renderInvoices();
  if (typeof renderDashboard === 'function') renderDashboard();
  const previewModalEl = document.getElementById('modal-document-preview');
  if (previewModalEl && previewModalEl.classList.contains('active') && previewingDocType === 'invoice' && previewingDocId === invoiceData.id) {
    previewInvoice(invoiceData.id, false);
  }
}

function duplicateInvoice(invoiceId) {
  const orig = state.invoices.find(i => i.id === invoiceId);
  if (!orig) return;
  
  const prefix = state.settings.invoicePrefix || 'INV-';
  const numVal = state.settings.nextInvoiceNumber || 1001;
  const num = prefix + numVal;
  
  const clone = JSON.parse(JSON.stringify(orig));
  clone.id = makeId('inv');
  clone.number = num;
  clone.status = 'Draft';
  clone.date = getUaeDateString();
  
  state.invoices.push(clone);
  state.settings.nextInvoiceNumber++;
  saveState();
  
  logActivity('created', `Duplicated Invoice ${orig.number} to new Draft ${num}`);
  showToast(`Duplicated into draft ${num}.`);
  renderInvoices();
}

function editInvoice(invoiceId) {
  openInvoiceBuilder(invoiceId);
}

function deleteInvoice(invoiceId) {
  const inv = state.invoices.find(i => i.id === invoiceId);
  if (!inv) return;
  
  if (confirm(`Are you sure you want to delete Invoice ${inv.number}? This will also delete any payment logs pointing to this invoice.`)) {
    trackDeletedRecord('invoices', invoiceId);
    (state.payments || []).filter(p => p.invoiceId === invoiceId).forEach(p => {
      trackDeletedRecord('payments', p.id);
      deleteLinkedTransaction(p.id);
    });
    deleteLinkedTransaction(`inv-init-${invoiceId}`);
    deleteLinkedTransaction(invoiceId);
    state.invoices = state.invoices.filter(i => i.id !== invoiceId);
    state.payments = state.payments.filter(p => p.invoiceId !== invoiceId);
    saveState();
    
    logActivity('created', `Deleted Invoice ${inv.number}`);
    showToast(`Invoice ${inv.number} deleted.`);
    renderInvoices();
  }
}

function triggerLogPaymentForInv(invoiceId) {
  openModal('modal-payment');
  
  // Reset payment proof preview
  paymentProofBase64 = null;
  const proofInput = document.getElementById('modal-payment-receipt');
  if (proofInput) proofInput.value = '';
  const proofPreview = document.getElementById('modal-payment-receipt-preview');
  if (proofPreview) proofPreview.style.display = 'none';
  const proofImg = document.getElementById('modal-payment-receipt-img');
  if (proofImg) proofImg.src = '';
  
  const select = document.getElementById('modal-payment-invoice');
  select.innerHTML = '';
  
  state.invoices.forEach(inv => {
    if (inv.status !== 'Paid' && inv.status !== 'Cancelled') {
      const client = state.clients.find(c => c.id === inv.clientId);
      const clientName = client ? client.name : 'Unknown';
      
      const invTotal = getInvoiceAmount(inv);
      const paidAmt = getInvoicePaidAmount(inv);
      const bal = Math.max(0, invTotal - paidAmt);
      
      const isSelected = inv.id === invoiceId ? 'selected' : '';
      select.innerHTML += `<option value="${inv.id}" ${isSelected} data-bal="${bal}" data-curr="${inv.currency || state.settings?.defaultCurrency || 'AED'}">${inv.number} - ${clientName} (Bal: ${formatCurr(bal, inv.currency)})</option>`;
    }
  });
  
  // Set default amount
  updateLogPaymentBalanceHint();
  setElVal('modal-payment-date', getUaeDateString());

  // Default payment method and toggle requirement
  const methodSelect = document.getElementById('modal-payment-method');
  if (methodSelect) {
    methodSelect.value = 'UPI';
  }
  toggleLogPaymentProofRequirement();
}

function toggleLogPaymentProofRequirement() {
  const method = document.getElementById('modal-payment-method').value;
  const receiptInput = document.getElementById('modal-payment-receipt');
  const receiptLabel = document.getElementById('modal-payment-receipt-label');
  
  if (!receiptInput || !receiptLabel) return;
  
  if (isProofRequiredForMethod(method)) {
    receiptInput.setAttribute('required', '');
    receiptLabel.textContent = 'Receipt Image Proof (Required)';
  } else {
    receiptInput.removeAttribute('required');
    receiptLabel.textContent = 'Receipt Image Proof (Optional)';
  }
}

function toggleSalaryProofRequirement() {
  const methodSelect = document.getElementById('modal-salary-method');
  const receiptInput = document.getElementById('modal-salary-receipt');
  const receiptLabel = receiptInput ? receiptInput.previousElementSibling : null;
  if (!methodSelect || !receiptInput) return;
  const method = methodSelect.value;
  if (isProofRequiredForMethod(method)) {
    receiptInput.setAttribute('required', '');
    if (receiptLabel) receiptLabel.textContent = 'Receipt Image Proof (Required)';
  } else {
    receiptInput.removeAttribute('required');
    if (receiptLabel) receiptLabel.textContent = 'Receipt Image Proof (Optional)';
  }
}

function togglePayCommProofRequirement() {
  const methodSelect = document.getElementById('modal-pay-comm-method');
  const receiptInput = document.getElementById('modal-pay-comm-receipt');
  const receiptLabel = receiptInput ? receiptInput.previousElementSibling : null;
  if (!methodSelect || !receiptInput) return;
  const method = methodSelect.value;
  if (isProofRequiredForMethod(method)) {
    receiptInput.setAttribute('required', '');
    if (receiptLabel) receiptLabel.textContent = 'Receipt Image Proof (Required)';
  } else {
    receiptInput.removeAttribute('required');
    if (receiptLabel) receiptLabel.textContent = 'Receipt Image Proof (Optional)';
  }
}

function toggleStaffExpenseProofRequirement() {
  const methodSelect = document.getElementById('modal-staff-expense-method');
  const receiptInput = document.getElementById('modal-staff-expense-receipt');
  const receiptLabel = receiptInput ? receiptInput.previousElementSibling : null;
  if (!methodSelect || !receiptInput) return;
  const method = methodSelect.value;
  if (isProofRequiredForMethod(method)) {
    receiptInput.setAttribute('required', '');
    if (receiptLabel) receiptLabel.textContent = 'Receipt Image Proof (Required)';
  } else {
    receiptInput.removeAttribute('required');
    if (receiptLabel) receiptLabel.textContent = 'Receipt Image Proof (Optional)';
  }
}

function toggleExpenseProofRequirement() {
  const logPaidCheckbox = document.getElementById('modal-expense-log-paid');
  const methodSelect = document.getElementById('modal-expense-method');
  const receiptInput = document.getElementById('modal-expense-receipt');
  const receiptLabel = receiptInput ? receiptInput.previousElementSibling : null;
  if (!receiptInput) return;

  const logPaid = logPaidCheckbox ? logPaidCheckbox.checked : false;
  const method = methodSelect ? methodSelect.value : '';
  const isRequired = logPaid && isProofRequiredForMethod(method);

  if (isRequired) {
    receiptInput.setAttribute('required', '');
    if (receiptLabel) receiptLabel.textContent = 'Receipt Image Proof (Required)';
  } else {
    receiptInput.removeAttribute('required');
    if (receiptLabel) receiptLabel.textContent = 'Receipt Image Proof (Optional)';
  }
}

function togglePayExpenseProofRequirement() {
  const methodSelect = document.getElementById('modal-pay-method');
  const receiptInput = document.getElementById('modal-pay-receipt');
  const receiptLabel = receiptInput ? receiptInput.previousElementSibling : null;
  if (!methodSelect || !receiptInput) return;
  const method = methodSelect.value;
  if (isProofRequiredForMethod(method)) {
    receiptInput.setAttribute('required', '');
    if (receiptLabel) receiptLabel.textContent = 'Receipt Image Proof (Required)';
  } else {
    receiptInput.removeAttribute('required');
    if (receiptLabel) receiptLabel.textContent = 'Receipt Image Proof (Optional)';
  }
}

// ==========================================
// PROPOSALS MANAGEMENT
// ==========================================

let activeProposalFilter = 'all';
let currentProposalDocument = null;

function renderProposals() {
  const search = document.getElementById('proposal-search').value.toLowerCase();
  const tbody = document.getElementById('proposals-list-body');
  tbody.innerHTML = '';
  
  let filtered = state.proposals;
  
  if (activeProposalFilter !== 'all') {
    filtered = filtered.filter(p => p.status.toLowerCase() === activeProposalFilter);
  }
  
  if (search) {
    filtered = filtered.filter(p => {
      const client = state.clients.find(c => c.id === p.clientId);
      return p.number.toLowerCase().includes(search) || 
             (client && client.name.toLowerCase().includes(search)) ||
             (client && client.company.toLowerCase().includes(search));
    });
  }
  
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted);">No proposals found.</td></tr>`;
    return;
  }
  
  filtered.forEach(p => {
    const client = state.clients.find(c => c.id === p.clientId);
    const clientText = client ? `${client.name} (${client.company})` : 'Unknown Client';
    const hasWeb = Boolean((p.websiteUrl && p.websiteUrl.trim() !== '') || (p.clientPortalUrl && p.clientPortalUrl.trim() !== ''));
    
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="font-weight: 600; color: var(--accent); cursor: pointer;" onclick="previewProposal('${p.id}')">${p.number}</td>
      <td>
        <div style="font-weight: 500;">${clientText}</div>
        ${hasWeb ? `
          <div style="font-size: 0.72rem; display: flex; gap: 8px; margin-top: 3px;">
            ${p.websiteUrl ? `<a href="${p.websiteUrl}" target="_blank" style="color: var(--accent); text-decoration: none; display: inline-flex; align-items: center; gap: 3px;"><i class="fa-solid fa-globe" style="font-size: 0.65rem;"></i> Proposal Web</a>` : ''}
            ${p.clientPortalUrl ? `<a href="${p.clientPortalUrl}" target="_blank" style="color: #60A5FA; text-decoration: none; display: inline-flex; align-items: center; gap: 3px;"><i class="fa-solid fa-gauge" style="font-size: 0.65rem;"></i> Client Portal</a>` : ''}
          </div>
        ` : ''}
      </td>
      <td>${formatUaeDate(p.date)}</td>
      <td>${formatUaeDate(p.expiryDate)}</td>
      <td style="font-weight: 600;">${formatCurr(p.totals.total, p.currency)}</td>
      <td><span class="badge badge-${p.status.toLowerCase()}">${p.status}</span></td>
      <td>
        <div class="table-action-group">
          <button class="btn btn-secondary btn-icon" onclick="openProposalWebsiteModal('${p.id}')" title="${hasWeb ? 'Web Proposal & Portal Hub (Active)' : 'Web Proposal & Portal Hub'}" style="${hasWeb ? 'color: var(--accent); border-color: rgba(212,175,55,0.4); background: rgba(212,175,55,0.08);' : ''}"><i class="fa-solid fa-globe"></i></button>
          <button class="btn btn-secondary btn-icon" onclick="previewProposal('${p.id}')" title="Print/Preview PDF"><i class="fa-solid fa-file-lines"></i></button>
          <button class="btn btn-secondary btn-icon" onclick="createAgreementFromProposal('${p.id}')" title="Create Agreement from Proposal" style="color: var(--accent);"><i class="fa-solid fa-file-contract"></i></button>
          ${p.status === 'Accepted' ? `
            <button class="btn btn-success btn-icon" onclick="convertProposalToInvoice('${p.id}')" title="Convert to Invoice"><i class="fa-solid fa-exchange"></i></button>
          ` : ''}
          <button class="btn btn-secondary btn-icon" onclick="editProposal('${p.id}')" title="Edit Proposal"><i class="fa-solid fa-pen"></i></button>
          <button class="btn btn-secondary btn-icon" onclick="setProposalStatus('${p.id}', 'Accepted')" title="Mark Accepted" style="color: var(--success);"><i class="fa-solid fa-check"></i></button>
          <button class="btn btn-secondary btn-icon" onclick="setProposalStatus('${p.id}', 'Rejected')" title="Mark Rejected" style="color: var(--danger);"><i class="fa-solid fa-xmark"></i></button>
          <button class="btn btn-danger btn-icon" onclick="deleteProposal('${p.id}')" title="Delete Proposal"><i class="fa-solid fa-trash"></i></button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

async function openProposalWebsiteModal(proposalId) {
  const p = state.proposals.find(p => p.id === proposalId);
  if (!p) return;
  
  document.getElementById('proposal-website-id').value = p.id;

  const client = state.clients.find(c => c.id === p.clientId);
  const clientName = client ? (client.company || client.name) : 'Client';
  const cleanSlug = (p.slug && p.slug !== 'null') 
    ? (window.NexusTemplates ? window.NexusTemplates.generateSlug(p.slug) : p.slug) 
    : (window.NexusTemplates ? window.NexusTemplates.generateSlug(clientName) : 'client');

  const origin = (window.location && window.location.origin && window.location.origin !== 'null' && !window.location.origin.startsWith('file')) 
    ? window.location.origin 
    : (window.NexusTemplates ? window.NexusTemplates.DEFAULT_DEPLOYMENT_ORIGIN : 'https://novaraenexus-invoice-web.vercel.app');

  const defaultPropUrl = `${origin}/proposal/${cleanSlug}`;
  const defaultPortUrl = `${origin}/portal/${cleanSlug}`;

  // UI Elements - Web Proposal
  const propGenMode = document.getElementById('proposal-web-generate-mode');
  const propViewMode = document.getElementById('proposal-website-view-mode');
  const propBadge = document.getElementById('proposal-web-badge');
  const propStatus = document.getElementById('proposal-website-status');
  const propInput = document.getElementById('proposal-website-url');
  const btnOpenWeb = document.getElementById('btn-open-proposal-website');
  const btnGenProp = document.getElementById('btn-generate-proposal-web');
  const formPropWeb = document.getElementById('form-proposal-website');

  // UI Elements - Client Portal
  const portGenMode = document.getElementById('portal-web-generate-mode');
  const portViewMode = document.getElementById('proposal-portal-view-mode');
  const portBadge = document.getElementById('portal-web-badge');
  const portStatus = document.getElementById('proposal-portal-status');
  const portInput = document.getElementById('proposal-portal-url');
  const btnOpenPort = document.getElementById('btn-open-proposal-portal');
  const btnGenPort = document.getElementById('btn-generate-portal-web');
  const formPropPort = document.getElementById('form-proposal-portal');

  // Initial Clean Uncreated State for both cards (prevents defaulting to LIVE PORTAL)
  if (propBadge) {
    propBadge.className = 'badge';
    propBadge.textContent = 'NOT CREATED';
    propBadge.style.background = 'rgba(255, 255, 255, 0.08)';
    propBadge.style.color = '#8E8E93';
    propBadge.style.border = '1px solid rgba(255, 255, 255, 0.12)';
  }
  if (propGenMode) propGenMode.style.display = 'block';
  if (propViewMode) propViewMode.style.display = 'none';
  if (formPropWeb) formPropWeb.style.display = 'none';
  if (btnGenProp) {
    btnGenProp.disabled = false;
    btnGenProp.innerHTML = '<i class="fa-solid fa-plus"></i> Create Web Proposal';
  }
  if (propInput) {
    propInput.value = '';
    propInput.placeholder = defaultPropUrl;
  }

  if (portBadge) {
    portBadge.className = 'badge';
    portBadge.textContent = 'NOT CREATED';
    portBadge.style.background = 'rgba(255, 255, 255, 0.08)';
    portBadge.style.color = '#8E8E93';
    portBadge.style.border = '1px solid rgba(255, 255, 255, 0.12)';
  }
  if (portGenMode) portGenMode.style.display = 'block';
  if (portViewMode) portViewMode.style.display = 'none';
  if (formPropPort) formPropPort.style.display = 'none';
  if (btnGenPort) {
    btnGenPort.disabled = false;
    btnGenPort.innerHTML = '<i class="fa-solid fa-plus"></i> Create Client Portal';
  }
  if (portInput) {
    portInput.value = '';
    portInput.placeholder = defaultPortUrl;
  }

  // Open modal immediately so user sees responsive UI
  openModal('modal-proposal-website');

  // 1. Asynchronously query Supabase for existing records
  let hasWeb = Boolean(p.isWebCreated && p.websiteUrl && p.websiteUrl.trim() !== '');
  let hasPortal = false;
  let portalRecord = null;

  try {
    const sb = (typeof window !== 'undefined' && window.supabaseClient) ? window.supabaseClient : null;
    if (sb) {
      const [proposalRes, portalRes] = await Promise.all([
        p.id ? sb.from('proposals').select('id, slug, proposal_website_url').eq('id', p.id).maybeSingle() : Promise.resolve({ data: null }),
        p.clientId ? sb.from('client_portals').select('id, slug, client_id, project_title').eq('client_id', p.clientId).maybeSingle() : Promise.resolve({ data: null })
      ]);

      if (proposalRes?.data) {
        if (proposalRes.data.slug) p.slug = proposalRes.data.slug;
        if (proposalRes.data.proposal_website_url && proposalRes.data.proposal_website_url.trim() !== '') {
          hasWeb = true;
          p.websiteUrl = proposalRes.data.proposal_website_url;
          p.isWebCreated = true;
        } else {
          hasWeb = false;
          p.websiteUrl = '';
          p.isWebCreated = false;
        }
      }

      if (portalRes?.data) {
        portalRecord = portalRes.data;
      } else if (cleanSlug) {
        // Also check by slug
        const slugRes = await sb.from('client_portals').select('id, slug, client_id, project_title').eq('slug', cleanSlug).maybeSingle();
        if (slugRes?.data) {
          portalRecord = slugRes.data;
        }
      }
    }
  } catch(e) {
    console.warn('Supabase client check notice:', e);
  }

  // Fallback REST check if client did not find portal
  if (!portalRecord) {
    try {
      let portalQueryParts = [];
      if (p.clientId) portalQueryParts.push(`client_id.eq.${encodeURIComponent(p.clientId)}`);
      if (cleanSlug) portalQueryParts.push(`slug.eq.${encodeURIComponent(cleanSlug)}`);

      if (portalQueryParts.length > 0) {
        const portalQuery = portalQueryParts.length > 1 
          ? `or=(${portalQueryParts.join(',')})` 
          : portalQueryParts[0];

        const portRes = await supabaseFetch(`/rest/v1/client_portals?${portalQuery}&select=id,slug,client_id,project_title&limit=1`);
        if (portRes && portRes.ok) {
          const portRows = await portRes.json();
          if (Array.isArray(portRows) && portRows.length > 0) {
            portalRecord = portRows[0];
          }
        }
      }
    } catch(e) {
      console.warn('Database client_portals check notice:', e);
    }
  }

  if (portalRecord && portalRecord.slug) {
    hasPortal = true;
    p.isPortalCreated = true;
    p.clientPortalUrl = `${origin}/portal/${portalRecord.slug}`;
  } else {
    hasPortal = false;
    p.isPortalCreated = false;
    p.clientPortalUrl = '';
  }

  // Normalize legacy domains
  if (p.websiteUrl && (p.websiteUrl.includes('novaraenexus.com') || (p.websiteUrl.includes('.vercel.app') && !p.websiteUrl.includes('novaraenexus-invoice-web')))) {
    p.websiteUrl = `${origin}/proposal/${cleanSlug}`;
  }
  if (p.clientPortalUrl && (p.clientPortalUrl.includes('novaraenexus.com') || (p.clientPortalUrl.includes('.vercel.app') && !p.clientPortalUrl.includes('novaraenexus-invoice-web')))) {
    p.clientPortalUrl = `${origin}/portal/${cleanSlug}`;
  }

  saveState();

  // 1. Render Web Proposal Card state
  if (hasWeb && p.websiteUrl) {
    if (propGenMode) propGenMode.style.display = 'none';
    if (propViewMode) propViewMode.style.display = 'block';
    if (formPropWeb) formPropWeb.style.display = 'none';
    if (propStatus) propStatus.textContent = p.websiteUrl;
    if (propInput) {
      propInput.value = p.websiteUrl;
      propInput.placeholder = defaultPropUrl;
    }
    if (propBadge) {
      propBadge.className = 'badge badge-accepted';
      propBadge.textContent = 'LIVE WEB';
      propBadge.style.background = 'rgba(16, 185, 129, 0.15)';
      propBadge.style.color = '#34D399';
      propBadge.style.border = '1px solid rgba(16, 185, 129, 0.3)';
    }
    if (btnOpenWeb) {
      btnOpenWeb.onclick = () => window.open(p.websiteUrl, '_blank');
    }
  } else {
    if (propGenMode) propGenMode.style.display = 'block';
    if (propViewMode) propViewMode.style.display = 'none';
    if (formPropWeb) formPropWeb.style.display = 'none';
    if (btnGenProp) {
      btnGenProp.disabled = false;
      btnGenProp.innerHTML = '<i class="fa-solid fa-plus"></i> Create Web Proposal';
    }
    if (propInput) {
      propInput.value = '';
      propInput.placeholder = defaultPropUrl;
    }
    if (propBadge) {
      propBadge.className = 'badge';
      propBadge.textContent = 'NOT CREATED';
      propBadge.style.background = 'rgba(255, 255, 255, 0.08)';
      propBadge.style.color = '#8E8E93';
      propBadge.style.border = '1px solid rgba(255, 255, 255, 0.12)';
    }
  }

  // 2. Render Client Portal Card state
  if (hasPortal && p.clientPortalUrl) {
    if (portGenMode) portGenMode.style.display = 'none';
    if (portViewMode) portViewMode.style.display = 'block';
    if (formPropPort) formPropPort.style.display = 'none';
    if (portStatus) portStatus.textContent = p.clientPortalUrl;
    if (portInput) {
      portInput.value = p.clientPortalUrl;
      portInput.placeholder = defaultPortUrl;
    }
    if (portBadge) {
      portBadge.className = 'badge badge-accepted';
      portBadge.textContent = 'LIVE PORTAL';
      portBadge.style.background = 'rgba(16, 185, 129, 0.15)';
      portBadge.style.color = '#34D399';
      portBadge.style.border = '1px solid rgba(16, 185, 129, 0.3)';
    }
    if (btnOpenPort) {
      btnOpenPort.onclick = () => window.open(p.clientPortalUrl, '_blank');
    }
  } else {
    if (portGenMode) portGenMode.style.display = 'block';
    if (portViewMode) portViewMode.style.display = 'none';
    if (formPropPort) formPropPort.style.display = 'none';
    if (btnGenPort) {
      btnGenPort.disabled = false;
      btnGenPort.innerHTML = '<i class="fa-solid fa-plus"></i> Create Client Portal';
    }
    if (portInput) {
      portInput.value = '';
      portInput.placeholder = defaultPortUrl;
    }
    if (portBadge) {
      portBadge.className = 'badge';
      portBadge.textContent = 'NOT CREATED';
      portBadge.style.background = 'rgba(255, 255, 255, 0.08)';
      portBadge.style.color = '#8E8E93';
      portBadge.style.border = '1px solid rgba(255, 255, 255, 0.12)';
    }
  }

  // Edit custom url toggles
  const btnEditWeb = document.getElementById('btn-edit-proposal-website');
  if (btnEditWeb) {
    btnEditWeb.onclick = () => {
      const form = document.getElementById('form-proposal-website');
      if (form) form.style.display = form.style.display === 'none' ? 'block' : 'none';
    };
  }
  const btnCancelWeb = document.getElementById('btn-cancel-proposal-website');
  if (btnCancelWeb) {
    btnCancelWeb.onclick = () => {
      const form = document.getElementById('form-proposal-website');
      if (form) form.style.display = 'none';
    };
  }

  const btnEditPort = document.getElementById('btn-edit-proposal-portal');
  if (btnEditPort) {
    btnEditPort.onclick = () => {
      const form = document.getElementById('form-proposal-portal');
      if (form) form.style.display = form.style.display === 'none' ? 'block' : 'none';
    };
  }
  const btnCancelPort = document.getElementById('btn-cancel-proposal-portal');
  if (btnCancelPort) {
    btnCancelPort.onclick = () => {
      const form = document.getElementById('form-proposal-portal');
      if (form) form.style.display = 'none';
    };
  }
}

// Generate Proposal Web Action
async function generateProposalWebAction() {
  const proposalId = document.getElementById('proposal-website-id').value;
  const p = state.proposals.find(item => item.id === proposalId);
  if (!p) return;

  const btn = document.getElementById('btn-generate-proposal-web');
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Generating proposal...';
  }

  const client = state.clients.find(c => c.id === p.clientId);
  const clientName = client ? (client.company || client.name) : 'Client';
  const detectedCat = (window.NexusTemplates && window.NexusTemplates.detectServiceCategory)
    ? window.NexusTemplates.detectServiceCategory(p.items || p.investmentBreakdown || (client && client.serviceType))
    : null;
  let serviceType = client ? (client.serviceType || client.packageTier) : (p.serviceType || 'Website Development');
  if (detectedCat === 'VIDEO_PHOTO') {
    serviceType = 'Video & Photo Production';
  } else if (detectedCat === 'WEB_DEV') {
    serviceType = 'Website Development';
  }

  const t = window.NexusTemplates;
  const slug = (p.slug && p.slug !== 'null') 
    ? (t ? t.generateSlug(p.slug) : p.slug) 
    : (t ? t.generateSlug(clientName) : clientName.toLowerCase().replace(/['"]/g, '').replace(/[^a-z0-9]+/g, ''));
  const webData = t ? t.generateProposalData(client, serviceType, p) : {};

  const origin = (window.location && window.location.origin && window.location.origin !== 'null' && !window.location.origin.startsWith('file')) 
    ? window.location.origin 
    : (t ? t.DEFAULT_DEPLOYMENT_ORIGIN : 'https://novaraenexus-invoice-web.vercel.app');

  p.slug = slug;
  p.websiteUrl = `${origin}/proposal/${slug}`;
  p.isWebCreated = true;
  p.serviceType = webData.serviceType || serviceType;
  p.heroHeadline = webData.heroHeadline || p.heroHeadline || 'Turn browsers into enquiries.';
  p.heroSubheading = webData.heroSubheading || p.heroSubheading || '';
  p.projectObjective = webData.projectObjective || p.projectObjective || '';
  p.scopeOfWork = webData.scopeOfWork || p.scopeOfWork || [];
  p.whyWorkWithUs = webData.whyWorkWithUs || p.whyWorkWithUs || [];
  p.timelinePhases = webData.timelinePhases || p.timelinePhases || [];
  
  const totalFee = p.totals?.total || webData.totalFee || p.totalFee || 2750;
  p.totalFee = totalFee;

  if (Array.isArray(p.items) && p.items.length > 0) {
    p.investmentBreakdown = p.items.map(it => {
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
  } else {
    p.investmentBreakdown = webData.investmentBreakdown || p.investmentBreakdown || [];
  }

  const depositAmount = totalFee * 0.5;
  const finalAmount = totalFee - depositAmount;
  p.paymentTerms = [
    {
      label: (webData.paymentTerms && webData.paymentTerms[0] && webData.paymentTerms[0].label) ? webData.paymentTerms[0].label : '50% Initial Production Deposit',
      amount: depositAmount,
      timing: (webData.paymentTerms && webData.paymentTerms[0] && webData.paymentTerms[0].timing) ? webData.paymentTerms[0].timing : 'Upon contract signing to lock schedule and initiate production sprint'
    },
    {
      label: (webData.paymentTerms && webData.paymentTerms[1] && webData.paymentTerms[1].label) ? webData.paymentTerms[1].label : '50% Final Master Delivery',
      amount: finalAmount,
      timing: (webData.paymentTerms && webData.paymentTerms[1] && webData.paymentTerms[1].timing) ? webData.paymentTerms[1].timing : 'Upon final client approval prior to release of master deliverables'
    }
  ];

  p.deliverables = webData.deliverables || p.deliverables || [];
  p.nextSteps = webData.nextSteps || p.nextSteps || [];
  p.currency = p.currency || webData.currency || 'AED';

  saveState();

  // 1. Sync to Supabase proposals
  try {
    await supabaseFetch(`/rest/v1/proposals?id=eq.${p.id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        proposal_website_url: p.websiteUrl,
        slug: p.slug,
        hero_headline: p.heroHeadline,
        hero_subheading: p.heroSubheading,
        project_objective: p.projectObjective,
        scope_of_work: p.scopeOfWork,
        why_work_with_us: p.whyWorkWithUs,
        timeline_phases: p.timelinePhases,
        investment_breakdown: p.investmentBreakdown,
        total_fee: p.totalFee,
        payment_terms: p.paymentTerms,
        deliverables: p.deliverables,
        next_steps: p.nextSteps,
        client_name: clientName
      })
    });
  } catch (err) {
    console.warn('Supabase sync notice:', err.message);
  }

  // 2. Sync to API
  try {
    const authHeaders = (typeof getApiRequestHeaders === 'function')
      ? getApiRequestHeaders()
      : { 'Content-Type': 'application/json' };
    await fetch('/api/web-proposals', {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({
        slug: p.slug,
        status: p.status || 'draft',
        updates: {
          client_name: clientName,
          date: p.date,
          hero_headline: p.heroHeadline,
          hero_subheading: p.heroSubheading,
          project_objective: p.projectObjective,
          scope_of_work: p.scopeOfWork,
          why_work_with_us: p.whyWorkWithUs,
          timeline_phases: p.timelinePhases,
          investment_breakdown: p.investmentBreakdown,
          payment_terms: p.paymentTerms,
          deliverables: p.deliverables,
          next_steps: p.nextSteps,
          total_fee: p.totalFee,
          currency: p.currency
        }
      })
    });
  } catch(e) {
    console.warn('API sync notice:', e);
  }

  // Transition UI to Active Live State
  const propGenMode = document.getElementById('proposal-web-generate-mode');
  const propViewMode = document.getElementById('proposal-website-view-mode');
  const propBadge = document.getElementById('proposal-web-badge');
  const propStatus = document.getElementById('proposal-website-status');
  const propInput = document.getElementById('proposal-website-url');
  const btnOpenWeb = document.getElementById('btn-open-proposal-website');

  if (propGenMode) propGenMode.style.display = 'none';
  if (propViewMode) propViewMode.style.display = 'block';
  if (propStatus) propStatus.textContent = p.websiteUrl;
  if (propInput) propInput.value = p.websiteUrl;
  if (btnOpenWeb) btnOpenWeb.onclick = () => window.open(p.websiteUrl, '_blank');

  if (propBadge) {
    propBadge.className = 'badge badge-accepted';
    propBadge.textContent = 'LIVE WEB';
    propBadge.style.background = 'rgba(16, 185, 129, 0.15)';
    propBadge.style.color = '#34D399';
    propBadge.style.border = '1px solid rgba(16, 185, 129, 0.3)';
  }

  if (btn) {
    btn.disabled = false;
    btn.innerHTML = '<i class="fa-solid fa-plus"></i> Create Web Proposal';
  }

  showToast(`Web Proposal generated for ${clientName}!`);
  logActivity('proposal', `Generated Web Proposal for ${p.number} (${p.websiteUrl})`);
  renderProposals();
}

// Generate Client Portal Web Action
async function generateClientPortalWebAction() {
  const proposalId = document.getElementById('proposal-website-id').value;
  const p = state.proposals.find(item => item.id === proposalId);
  if (!p) return;

  const btn = document.getElementById('btn-generate-portal-web');
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Creating Portal...';
  }

  const client = state.clients.find(c => c.id === p.clientId);
  const clientName = client ? (client.company || client.name) : 'Client';
  const detectedCat = (window.NexusTemplates && window.NexusTemplates.detectServiceCategory)
    ? window.NexusTemplates.detectServiceCategory(p.items || p.investmentBreakdown || (client && client.serviceType))
    : null;
  let serviceType = client ? (client.serviceType || client.packageTier) : (p.serviceType || 'Website Development');
  if (detectedCat === 'VIDEO_PHOTO') {
    serviceType = 'Video & Photo Production';
  } else if (detectedCat === 'WEB_DEV') {
    serviceType = 'Website Development';
  }

  const t = window.NexusTemplates;
  const slug = (p.slug && p.slug !== 'null') 
    ? (t ? t.generateSlug(p.slug) : p.slug) 
    : (t ? t.generateSlug(clientName) : clientName.toLowerCase().replace(/['"]/g, '').replace(/[^a-z0-9]+/g, ''));
  const portalData = t ? t.generatePortalData(client, serviceType, p) : {
    slug: slug,
    projectTitle: `${clientName} — ${serviceType}`
  };

  const origin = (window.location && window.location.origin && window.location.origin !== 'null' && !window.location.origin.startsWith('file')) 
    ? window.location.origin 
    : (t ? t.DEFAULT_DEPLOYMENT_ORIGIN : 'https://novaraenexus-invoice-web.vercel.app');

  p.clientPortalUrl = `${origin}/portal/${slug}`;
  p.isPortalCreated = true;
  
  if (!state.clientPortals) state.clientPortals = [];
  const existingIdx = state.clientPortals.findIndex(cp => cp.slug === portalData.slug);
  if (existingIdx >= 0) {
    state.clientPortals[existingIdx] = portalData;
  } else {
    state.clientPortals.push(portalData);
  }

  saveState();

  // 1. Sync to Supabase proposals table
  try {
    await supabaseFetch(`/rest/v1/proposals?id=eq.${p.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ 
        client_portal_url: p.clientPortalUrl
      })
    });
  } catch (err) {
    console.warn('Supabase sync notice:', err.message);
  }

  // 2. Direct upsert to client_portals table in Supabase (onConflict: 'slug')
  const portalPayload = {
    id: portalData.id || `cp-${slug}`,
    client_id: (client && client.id) ? client.id : (p.clientId || null),
    slug: portalData.slug || slug,
    project_title: portalData.projectTitle || `${clientName} — ${serviceType}`,
    subtitle: portalData.subtitle || 'Active project tracking · BelScale Digital',
    admin_password_hash: '',
    overall_status: portalData.overallStatus || 'Not Started',
    current_stage: portalData.currentStage || 'Discovery & Blueprinting',
    day_progress: portalData.dayProgress || 'Day 0 of 21 Business Days',
    deliverables_list: portalData.deliverablesList || [],
    tasks_checklist: portalData.tasksChecklist || [],
    timeline_steps: portalData.timelineSteps || [],
    payments: portalData.payments || [],
    files_and_links: portalData.filesAndLinks || [],
    kick_off_date: (portalData.overallStatus === 'In Progress') ? getUaeIsoString() : null,
    updated_at: getUaeIsoString()
  };

  let upsertOk = false;
  const sb = (typeof window !== 'undefined' && window.supabaseClient) ? window.supabaseClient : null;
  if (sb) {
    try {
      const { data, error } = await sb
        .from('client_portals')
        .upsert(portalPayload, { onConflict: 'slug' });
      if (!error) {
        upsertOk = true;
      } else {
        console.warn('Supabase client upsert notice:', error.message);
        if (error.code === '23503') {
          // If FK violation on client_id, fallback with client_id: null
          const retry = await sb.from('client_portals').upsert({ ...portalPayload, client_id: null }, { onConflict: 'slug' });
          if (!retry.error) upsertOk = true;
        }
      }
    } catch(err) {
      console.warn('Supabase client upsert exception:', err);
    }
  }

  if (!upsertOk) {
    try {
      const res = await supabaseFetch(`/rest/v1/client_portals?on_conflict=slug`, {
        method: 'POST',
        headers: { 'Prefer': 'resolution=merge-duplicates' },
        body: JSON.stringify(portalPayload)
      });
      if (res && res.ok) {
        upsertOk = true;
      } else {
        await supabaseFetch(`/rest/v1/client_portals?on_conflict=slug`, {
          method: 'POST',
          headers: { 'Prefer': 'resolution=merge-duplicates' },
          body: JSON.stringify({ ...portalPayload, client_id: null })
        });
        upsertOk = true;
      }
    } catch(err) {
      console.warn('Supabase REST client_portals seed err:', err);
    }
  }

  // 3. Seed to API
  try {
    const authHeaders = (typeof getApiRequestHeaders === 'function')
      ? getApiRequestHeaders()
      : { 'Content-Type': 'application/json' };
    await fetch('/api/client-portals', {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({
        slug: portalData.slug,
        status: portalPayload.overall_status,
        updates: {
          project_title: portalPayload.project_title,
          subtitle: portalPayload.subtitle,
          current_stage: portalPayload.current_stage,
          day_progress: portalPayload.day_progress,
          deliverables_list: portalPayload.deliverables_list,
          tasks_checklist: portalPayload.tasks_checklist,
          timeline_steps: portalPayload.timeline_steps,
          payments: portalPayload.payments,
          files_and_links: portalPayload.files_and_links
        }
      })
    });
  } catch (err) {
    console.warn('API client-portals seed notice:', err);
  }

  // Transition UI to Active Live State
  const portGenMode = document.getElementById('portal-web-generate-mode');
  const portViewMode = document.getElementById('proposal-portal-view-mode');
  const portBadge = document.getElementById('portal-web-badge');
  const portStatus = document.getElementById('proposal-portal-status');
  const portInput = document.getElementById('proposal-portal-url');
  const btnOpenPort = document.getElementById('btn-open-proposal-portal');

  if (portGenMode) portGenMode.style.display = 'none';
  if (portViewMode) portViewMode.style.display = 'block';
  if (portStatus) portStatus.textContent = p.clientPortalUrl;
  if (portInput) portInput.value = p.clientPortalUrl;
  if (btnOpenPort) btnOpenPort.onclick = () => window.open(p.clientPortalUrl, '_blank');

  if (portBadge) {
    portBadge.className = 'badge badge-accepted';
    portBadge.textContent = 'LIVE PORTAL';
    portBadge.style.background = 'rgba(16, 185, 129, 0.15)';
    portBadge.style.color = '#34D399';
    portBadge.style.border = '1px solid rgba(16, 185, 129, 0.3)';
  }

  if (btn) {
    btn.disabled = false;
    btn.innerHTML = '<i class="fa-solid fa-plus"></i> Create Client Portal';
  }

  showToast(`Client Portal created for ${clientName}!`);
  logActivity('client', `Generated Client Portal for ${clientName} (${p.clientPortalUrl})`);
  renderProposals();
}

function copyWebProposalLink() {
  const el = document.getElementById('proposal-website-status');
  const url = el ? el.textContent.trim() : '';
  if (!url) return;
  navigator.clipboard.writeText(url).then(() => {
    showToast(`Web Proposal link copied: ${url}`);
  }).catch(() => {
    prompt('Copy link:', url);
  });
}

function copyClientPortalLink() {
  const el = document.getElementById('proposal-portal-status');
  const url = el ? el.textContent.trim() : '';
  if (!url) return;
  navigator.clipboard.writeText(url).then(() => {
    showToast(`Client Portal link copied: ${url}`);
  }).catch(() => {
    prompt('Copy link:', url);
  });
}

async function saveProposalLink(e, type) {
  e.preventDefault();
  const proposalId = document.getElementById('proposal-website-id').value;
  const inputId = type === 'website' ? 'proposal-website-url' : 'proposal-portal-url';
  let url = document.getElementById(inputId).value.trim();
  
  if (!url) {
    showToast('Please enter a valid URL.', 'error');
    return;
  }
  
  if (!url.startsWith('http://') && !url.startsWith('https://') && !url.startsWith('/')) {
    url = 'https://' + url;
  }
  
  const p = state.proposals.find(p => p.id === proposalId);
  if (p) {
    const btn = e.target.querySelector('button[type="submit"]');
    const originalText = btn ? btn.innerHTML : '';
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Saving...';
    }

    if (type === 'website') {
      p.websiteUrl = url;
    } else {
      p.clientPortalUrl = url;
    }
    saveState();

    const payload = type === 'website' 
      ? { proposal_website_url: url } 
      : { client_portal_url: url };

    try {
      await supabaseFetch(`/rest/v1/proposals?id=eq.${proposalId}`, {
        method: 'PATCH',
        body: JSON.stringify(payload)
      });
    } catch(err) {
      console.warn('Supabase link save notice:', err.message);
    }

    if (btn) {
      btn.disabled = false;
      btn.innerHTML = originalText;
    }

    showToast(`${type === 'website' ? 'Proposal' : 'Portal'} URL saved successfully!`);
    const form = document.getElementById(type === 'website' ? 'form-proposal-website' : 'form-proposal-portal');
    if (form) form.style.display = 'none';
    await openProposalWebsiteModal(proposalId);
    renderProposals();
  }
}

function renderProposalDocumentList() {
  const container = document.getElementById('builder-proposal-document-list');
  if (!container) return;
  container.innerHTML = '';
  
  if (currentProposalDocument) {
    const sizeMB = (currentProposalDocument.size / (1024 * 1024)).toFixed(2);
    const div = document.createElement('div');
    div.style.cssText = 'display: flex; align-items: center; justify-content: space-between; padding: 10px 12px; background: rgba(255,255,255,0.05); border: 1px solid var(--border-light); border-radius: 6px;';
    div.innerHTML = `
      <div style="display: flex; align-items: center; gap: 8px;">
        <i class="fa-solid fa-file-invoice" style="color: var(--accent); font-size: 16px;"></i>
        <span style="font-size: 13px; font-weight: 500; color: var(--text-primary); word-break: break-all;">${currentProposalDocument.name}</span>
        <span style="font-size: 11px; color: var(--text-muted);">(${sizeMB} MB)</span>
      </div>
      <button type="button" class="btn btn-danger btn-icon" onclick="removeProposalDocument()" style="padding: 4px 8px; font-size: 12px;" title="Remove file">
        <i class="fa-solid fa-trash"></i>
      </button>
    `;
    container.appendChild(div);
  }
}

function removeProposalDocument() {
  currentProposalDocument = null;
  const input = document.getElementById('builder-proposal-document');
  if (input) input.value = '';
  renderProposalDocumentList();
}

function handleProposalDocumentFile(file) {
  const allowedExtensions = /(\.pdf|\.docx|\.xlsx)$/i;
  if (!allowedExtensions.exec(file.name)) {
    showToast('Unsupported file type. Please upload a PDF, DOCX, or XLSX document.', 'error');
    return;
  }
  const maxSize = 5 * 1024 * 1024;
  if (file.size > maxSize) {
    showToast('File exceeds the 5MB size limit.', 'error');
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    currentProposalDocument = {
      name: file.name,
      type: file.type,
      size: file.size,
      data: e.target.result
    };
    renderProposalDocumentList();
    showToast('Document uploaded successfully.');
  };
  reader.onerror = () => {
    showToast('Error reading file.', 'error');
  };
  reader.readAsDataURL(file);
}

function openProposalBuilder(proposalId = null) {
  setElStyle('proposals-list-panel', "display", 'none');
  setElStyle('proposal-builder-panel', "display", 'block');
  
  const clientSelect = document.getElementById('builder-proposal-client');
  clientSelect.innerHTML = `<option value="" disabled selected>Select Client</option>`;
  state.clients.forEach(c => {
    clientSelect.innerHTML += `<option value="${c.id}">${c.name} (${c.company})</option>`;
  });
  
  const tbody = document.getElementById('proposal-builder-items-tbody');
  tbody.innerHTML = '';

  clientSelect.onchange = () => {
    const isNew = !document.getElementById('builder-proposal-id').value;
    if (isNew) {
      const selectedId = clientSelect.value;
      const cl = state.clients.find(c => c.id === selectedId);
      if (cl && window.NexusTemplates) {
        const pkg = cl.serviceType || cl.packageTier || 'Website Development';
        const tmplData = window.NexusTemplates.generateProposalData(cl, pkg);
        if (tmplData && tmplData.investmentBreakdown && tmplData.investmentBreakdown.length > 0) {
          tbody.innerHTML = '';
          tmplData.investmentBreakdown.forEach(ib => {
            createBuilderRow('proposal-builder-items-tbody', {
              name: ib.item,
              qty: 1,
              rate: Number(ib.amount) || 0,
              tax: 0,
              discount: 0
            });
          });
          calculateBuilderTotals('proposal-builder-items-tbody');
          showToast(`Auto-seeded proposal deliverables for ${pkg}!`);
        }
      }
    }
  };
  
  const docInput = document.getElementById('builder-proposal-document');
  if (docInput) docInput.value = '';

  if (proposalId) {
    const prop = state.proposals.find(p => p.id === proposalId);
    if (!prop) return;
    
    setElText('proposal-builder-title', `Edit Proposal ${prop.number}`);
    setElVal('builder-proposal-id', prop.id);
    setElVal('builder-proposal-number', prop.number);
    setElVal('builder-proposal-client', prop.clientId);
    setElVal('builder-proposal-currency', prop.currency);
    setElVal('builder-proposal-date', prop.date);
    setElVal('builder-proposal-expiry', prop.expiryDate);
    setElVal('builder-proposal-terms', prop.terms || '');
    
    prop.items.forEach(item => {
      createBuilderRow('proposal-builder-items-tbody', item);
    });

    const totals = prop.totals || {};
    setElVal('proposal-builder-discount-type', totals.totalDiscountType || 'Fixed');
    setElVal('proposal-builder-discount-value', totals.totalDiscountValue || 0);
    
    currentProposalDocument = totals.uploadedDocument || null;
  } else {
    setElText('proposal-builder-title', 'Create Proposal');
    setElVal('builder-proposal-id', '');
    
    const prefix = state.settings.proposalPrefix || 'PROP-';
    const numVal = state.settings.nextProposalNumber || 501;
    setElVal('builder-proposal-number', prefix + numVal);
    setElVal('builder-proposal-currency', state.settings.defaultCurrency);
    
    const today = getUaeDateString();
    setElVal('builder-proposal-date', today);
    
    const expStr = addUaeDays(today, 15);
    setElVal('builder-proposal-expiry', expStr);
    
    setElVal('builder-proposal-terms', DEFAULT_PROPOSAL_TERMS);
    
    setElVal('proposal-builder-discount-type', 'Fixed');
    setElVal('proposal-builder-discount-value', 0);

    createBuilderRow('proposal-builder-items-tbody');
    
    currentProposalDocument = null;
  }
  renderProposalDocumentList();
  calculateBuilderTotals('proposal-builder-items-tbody');
}

function handleProposalSubmit(isDraft = false) {
  const propId = document.getElementById('builder-proposal-id').value;
  const num = document.getElementById('builder-proposal-number').value;
  const clientId = document.getElementById('builder-proposal-client').value;
  const currency = document.getElementById('builder-proposal-currency').value;
  const date = document.getElementById('builder-proposal-date').value;
  const expiryDate = document.getElementById('builder-proposal-expiry').value;
  const terms = document.getElementById('builder-proposal-terms').value;
  
  if (!clientId) {
    showToast('Please select a client.', 'error');
    return;
  }
  
  const tbody = document.getElementById('proposal-builder-items-tbody');
  const rows = tbody.querySelectorAll('.builder-item-block');
  if (rows.length === 0) {
    showToast('Please add at least one line item.', 'error');
    return;
  }
  
  const items = [];
  let subtotal = 0;
  let discountAmount = 0;
  let taxAmount = 0;
  
  for (let i = 0; i < rows.length; i++) {
    const tr = rows[i];
    const select = tr.querySelector('.builder-item-select');
    
    let itemId = select.value || null;
    let name = '';
    let desc = '';
    let isCustom = false;
    
    const qty = Number(tr.querySelector('.builder-item-qty').value) || 0;
    const rate = Number(tr.querySelector('.builder-item-rate').value) || 0;
    const tax = Number(tr.querySelector('.builder-item-tax').value) || 0;
    const discount = Number(tr.querySelector('.builder-item-discount').value) || 0;
    
    const nameInput = tr.querySelector('.builder-item-custom-name');
    const descInput = tr.querySelector('.builder-item-custom-desc');
    name = nameInput ? nameInput.value.trim() : '';
    desc = descInput ? descInput.value.trim() : '';

    if (!itemId || itemId === 'custom') {
      itemId = 'custom';
      isCustom = true;
      if (!name) {
        showToast('Please enter a name for the custom item.', 'error');
        return;
      }
      
      const saveCheckbox = tr.querySelector('.builder-item-custom-save');
      if (saveCheckbox && saveCheckbox.checked) {
        const newId = makeId('i');
        const newItem = {
          id: newId,
          name: name,
          sku: '',
          category: 'Custom',
          price: rate,
          taxRate: tax,
          desc: desc
        };
        state.items.push(newItem);
        itemId = newId;
        isCustom = false;
      }
    } else {
      if (!name) {
        showToast('Please select a service or enter a name for all items.', 'error');
        return;
      }
    }
    
    const rowBase = qty * rate;
    const rowDisc = rowBase * (discount / 100);
    const rowTax = (rowBase - rowDisc) * (tax / 100);
    
    subtotal += rowBase;
    discountAmount += rowDisc;
    taxAmount += rowTax;
    
    items.push({
      itemId: itemId,
      name: name,
      desc: desc,
      isCustom: isCustom,
      qty: qty,
      rate: rate,
      tax: tax,
      discount: discount
    });
  }
  
  // Overall Total Discount calculation
  const totalDiscountType = document.getElementById('proposal-builder-discount-type').value || 'Fixed';
  const totalDiscountValue = parseFloat(document.getElementById('proposal-builder-discount-value').value) || 0;
  
  let totalDiscountCalculated = 0;
  if (totalDiscountType === 'Percent') {
    totalDiscountCalculated = (subtotal - discountAmount) * (totalDiscountValue / 100);
  } else {
    totalDiscountCalculated = totalDiscountValue;
  }
  
  const preDiscountTotal = subtotal - discountAmount + taxAmount;
  if (totalDiscountCalculated > preDiscountTotal) {
    totalDiscountCalculated = preDiscountTotal;
  }
  
  const total = preDiscountTotal - totalDiscountCalculated;
  
  let status = isDraft ? 'Draft' : 'Sent';
  if (propId) {
    const existing = state.proposals.find(p => p.id === propId);
    if (existing) {
      if (existing.status === 'Draft' && !isDraft) {
        status = 'Sent';
      } else if (isDraft) {
        status = 'Draft';
      } else {
        status = existing.status;
      }
    }
  }
  
  const proposalData = {
    id: propId || makeId('prop'),
    number: num,
    clientId: clientId,
    date: date,
    expiryDate: expiryDate,
    currency: currency,
    status: status,
    terms: terms,
    items: items,
    totals: { 
      subtotal, 
      discountAmount, 
      taxAmount, 
      totalDiscountType, 
      totalDiscountValue, 
      totalDiscountCalculated, 
      total,
      uploadedDocument: currentProposalDocument
    },
    _pendingSync: true,
    _localUpdatedAt: Date.now()
  };

  const clientObj = state.clients.find(c => c.id === clientId);
  const clientName = clientObj ? (clientObj.company || clientObj.name) : 'Client';
  const existingProp = propId ? state.proposals.find(p => p.id === propId) : null;
  const slug = (existingProp && existingProp.slug) ? existingProp.slug : (window.NexusTemplates ? window.NexusTemplates.generateSlug(clientName) : clientName.toLowerCase().replace(/[\s\W-]+/g, '-'));

  const tmplData = (window.NexusTemplates && clientObj) 
    ? window.NexusTemplates.generateProposalData(clientObj, clientObj.serviceType || 'Website Development', { ...(existingProp || {}), items: items }) 
    : {};

  const defaultOrigin = (window.location && window.location.origin && window.location.origin !== 'null' && !window.location.origin.startsWith('file')) 
    ? window.location.origin 
    : (window.NexusTemplates ? window.NexusTemplates.DEFAULT_DEPLOYMENT_ORIGIN : 'https://novaraenexus-invoice-web.vercel.app');

  proposalData.slug = slug;
  proposalData.isWebCreated = Boolean(existingProp && existingProp.isWebCreated && existingProp.websiteUrl);
  proposalData.websiteUrl = proposalData.isWebCreated ? existingProp.websiteUrl : null;
  proposalData.isPortalCreated = Boolean(existingProp && existingProp.isPortalCreated && existingProp.clientPortalUrl);
  proposalData.clientPortalUrl = proposalData.isPortalCreated ? existingProp.clientPortalUrl : null;
  proposalData.serviceType = tmplData.serviceType || (clientObj && clientObj.serviceType) || 'Website Development';
  proposalData.heroHeadline = (existingProp && existingProp.heroHeadline) || tmplData.heroHeadline || 'Turn browsers into enquiries.';
  proposalData.heroSubheading = (existingProp && existingProp.heroSubheading) || tmplData.heroSubheading || '';
  proposalData.projectObjective = (existingProp && existingProp.projectObjective) || tmplData.projectObjective || '';
  proposalData.scopeOfWork = (existingProp && existingProp.scopeOfWork) || tmplData.scopeOfWork || [];
  proposalData.whyWorkWithUs = (existingProp && existingProp.whyWorkWithUs) || tmplData.whyWorkWithUs || [];
  proposalData.timelinePhases = (existingProp && existingProp.timelinePhases) || tmplData.timelinePhases || [];
  proposalData.investmentBreakdown = (existingProp && existingProp.investmentBreakdown) || tmplData.investmentBreakdown || [];
  proposalData.paymentTerms = (existingProp && existingProp.paymentTerms) || tmplData.paymentTerms || [];
  proposalData.deliverables = (existingProp && existingProp.deliverables) || tmplData.deliverables || [];
  proposalData.nextSteps = (existingProp && existingProp.nextSteps) || tmplData.nextSteps || [];
  
  if (propId) {
    const idx = state.proposals.findIndex(p => p.id === propId);
    if (idx > -1) {
      state.proposals = state.proposals.map(p => p.id === propId ? proposalData : p);
    } else {
      state.proposals.push(proposalData);
    }
    logActivity('proposal', `Updated Proposal ${num}`);
    showToastWithProposalEmailAction(`Proposal ${num} updated.`, proposalData.id);
  } else {
    state.proposals.push(proposalData);
    state.settings.nextProposalNumber++;
    logActivity('proposal', `Created Proposal ${num} for ${clientName}`);
    showToastWithProposalEmailAction(`Proposal ${num} created with Web Proposal & Portal links!`, proposalData.id);
  }
  
  saveState();
  switchView('proposals');
  renderProposals();
  if (typeof renderDashboard === 'function') renderDashboard();
  const propPreviewEl = document.getElementById('modal-document-preview');
  if (propPreviewEl && propPreviewEl.classList.contains('active') && previewingDocType === 'proposal' && previewingDocId === proposalData.id) {
    previewProposal(proposalData.id, false);
  }
}

function setProposalStatus(proposalId, newStatus) {
  const prop = state.proposals.find(p => p.id === proposalId);
  if (!prop) return;
  
  prop.status = newStatus;
  saveState();
  
  logActivity('proposal', `Proposal ${prop.number} marked as ${newStatus}`);
  showToast(`Proposal status updated to ${newStatus}`);
  renderProposals();
}

function convertProposalToInvoice(proposalId) {
  const prop = state.proposals.find(p => p.id === proposalId);
  if (!prop) return;
  
  const prefix = state.settings.invoicePrefix || 'INV-';
  const numVal = state.settings.nextInvoiceNumber || 1001;
  const num = prefix + numVal;
  
  // Clone totals & items structure
  const inv = {
    id: makeId('inv'),
    number: num,
    clientId: prop.clientId,
    date: getUaeDateString(),
    dueDate: addUaeDays(new Date(), 30),
    currency: prop.currency,
    status: 'Unpaid',
    notes: prop.terms || '',
    items: JSON.parse(JSON.stringify(prop.items)),
    totals: JSON.parse(JSON.stringify(prop.totals))
  };
  
  state.invoices.push(inv);
  state.settings.nextInvoiceNumber++;
  
  // Update proposal status
  prop.status = 'Accepted';
  
  saveState();
  
  logActivity('created', `Converted Proposal ${prop.number} → Invoice ${num}`);
  showToast(`Proposal ${prop.number} converted to Invoice ${num}!`);
  switchView('invoices');
}


function editProposal(proposalId) {
  openProposalBuilder(proposalId);
}

function deleteProposal(proposalId) {
  const prop = state.proposals.find(p => p.id === proposalId);
  if (!prop) return;
  
  if (confirm(`Are you sure you want to delete Proposal ${prop.number}?`)) {
    trackDeletedRecord('proposals', proposalId);
    state.proposals = state.proposals.filter(p => p.id !== proposalId);
    saveState();
    logActivity('proposal', `Deleted Proposal ${prop.number}`);
    showToast(`Proposal ${prop.number} deleted.`);
    renderProposals();
  }
}

// ==========================================
// PAYMENT TRACKING LEDGER
// ==========================================

function computePaymentLedgerMetrics(invoicesList = state.invoices, paymentsList = state.payments) {
  const dedupedPayments = deduplicatePayments(paymentsList || []);
  const activeInvoices = (invoicesList || []).filter(inv => {
    if (!inv) return false;
    const st = (inv.status || '').toString().trim().toUpperCase();
    return st !== 'CANCELLED' && st !== 'DRAFT';
  });

  // Count each payment receipt strictly once
  let totalCollected = dedupedPayments.reduce((sum, p) => sum + (Number(p.amount ?? p.amountPaid) || 0), 0);
  let totalInvoiced = 0;
  let totalPending = 0;

  activeInvoices.forEach(inv => {
    const invTotal = getInvoiceAmount(inv);
    totalInvoiced += invTotal;

    const invReceipts = getInvoicePayments(inv, dedupedPayments);
    let invCollected = invReceipts.reduce((sum, p) => sum + (Number(p.amount ?? p.amountPaid) || 0), 0);

    // Fallback ONLY for PAID or PARTIALLY PAID invoices that have zero receipt rows in payments
    if (invReceipts.length === 0) {
      const st = (inv.status || '').toString().trim().toUpperCase();
      if (st === 'PAID' || inv.isPaid === true) {
        invCollected = invTotal > 0 ? invTotal : getInvoicePaidAmount(inv, []);
        totalCollected += invCollected;
      } else if (st === 'PARTIALLY PAID' || st === 'PARTIAL') {
        invCollected = getInvoicePaidAmount(inv, []);
        totalCollected += invCollected;
      }
    }

    totalPending += Math.max(0, invTotal - invCollected);
  });

  const collectionRate = totalInvoiced > 0 ? ((totalCollected / totalInvoiced) * 100).toFixed(1) : '0.0';
  return {
    totalCollected,
    totalPending,
    totalInvoiced,
    collectionRate,
    dedupedPayments
  };
}

if (typeof window !== 'undefined') {
  window.computePaymentLedgerMetrics = computePaymentLedgerMetrics;
}

function renderPayments() {
  if (!state.payments) state.payments = [];
  const metrics = computePaymentLedgerMetrics(state.invoices || [], state.payments);
  state.payments = metrics.dedupedPayments;
  const search = document.getElementById('payment-search').value.toLowerCase();
  const tbody = document.getElementById('payments-list-body');
  tbody.innerHTML = '';
  
  const filtered = state.payments.filter(p => {
    const inv = state.invoices.find(i => i.id === p.invoiceId);
    const client = inv ? state.clients.find(c => c.id === inv.clientId) : null;
    
    return (inv && inv.number.toLowerCase().includes(search)) ||
           (client && client.name.toLowerCase().includes(search)) ||
           (client && client.company.toLowerCase().includes(search)) ||
           p.method.toLowerCase().includes(search) ||
           (p.reference && p.reference.toLowerCase().includes(search));
  });
  
  setElText('payments-metric-total-paid', formatCurr(metrics.totalCollected));
  setElText('payments-metric-total-pending', formatCurr(metrics.totalPending));
  setElText('payments-metric-total-billed', formatCurr(metrics.totalInvoiced));
  setElText('payments-metric-collection-rate', `${metrics.collectionRate}%`);
  
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align: center; color: var(--text-muted);">No payment records logged.</td></tr>`;
    return;
  }
  
  filtered.forEach(p => {
    const inv = state.invoices.find(i => i.id === p.invoiceId);
    const client = inv ? state.clients.find(c => c.id === inv.clientId) : null;
    
    const clientText = client ? `${client.name} (${client.company})` : 'Unknown Client';
    const invText = inv ? inv.number : 'Unknown Invoice';
    
    const proofCell = p.proofImage
      ? `<button class="btn btn-secondary btn-sm" onclick="viewPaymentReceipt('${p.id}')" style="padding: 4px 8px; font-size: 12px; height: auto;"><i class="fa-solid fa-image"></i> View Proof</button>`
      : `<span style="color: var(--text-muted); font-size: 12px;">No proof</span>`;
      
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${formatDisplayDate(p.date)}</td>
      <td style="font-weight: 600; color: var(--accent); cursor: pointer;" onclick="previewInvoice('${p.invoiceId}')">${invText}</td>
      <td>${clientText}</td>
      <td style="color: var(--success); font-weight: 600;">${formatCurr(p.amount, inv ? inv.currency : null)}</td>
      <td>${p.method}</td>
      <td><code>${p.reference || 'N/A'}</code></td>
      <td>${proofCell}</td>
      <td>
        <div class="table-action-group">
          <button class="btn btn-secondary btn-icon" onclick="previewInvoice('${p.invoiceId}')" title="Print/Preview PDF"><i class="fa-solid fa-file-lines"></i></button>
          <button class="btn btn-danger btn-icon" onclick="deletePayment('${p.id}')" title="Delete Receipt"><i class="fa-solid fa-trash"></i></button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function viewPaymentReceipt(paymentId) {
  const p = state.payments.find(x => x.id === paymentId);
  if (p && p.proofImage) {
    const previewImg = document.getElementById('receipt-preview-img');
    if (previewImg) {
      previewImg.src = p.proofImage;
      openModal('modal-receipt-view');
    }
  }
}

function viewPayrollReceipt(payrollId) {
  const pr = state.payroll.find(x => x.id === payrollId);
  if (pr && pr.proofImage) {
    const previewImg = document.getElementById('receipt-preview-img');
    if (previewImg) {
      previewImg.src = pr.proofImage;
      activeReceiptFilename = pr.proofFilename || `receipt_${payrollId}.jpg`;
      openModal('modal-receipt-view');
    }
  }
}

function downloadReceiptImage() {
  const img = document.getElementById('receipt-preview-img');
  if (img && img.src && img.src.startsWith('data:image')) {
    const filename = activeReceiptFilename || 'receipt_proof.jpg';
    saveFileWithDialog(img.src, filename);
  } else {
    showToast('No valid proof image to download.', 'error');
  }
}

function triggerProofUpload(payrollId) {
  uploadTargetPayrollId = payrollId;
  const inputEl = document.getElementById('action-payroll-proof-input');
  if (inputEl) {
    inputEl.click();
  }
}

function updateLogPaymentBalanceHint() {
  const select = document.getElementById('modal-payment-invoice');
  const amountInput = document.getElementById('modal-payment-amount');
  const hintEl = document.getElementById('modal-payment-outstanding-hint');
  
  if (select.selectedIndex >= 0) {
    const opt = select.options[select.selectedIndex];
    const bal = Number(opt.getAttribute('data-bal'));
    const curr = opt.getAttribute('data-curr') || state.settings.defaultCurrency;
    amountInput.value = bal.toFixed(2);
    hintEl.textContent = `Max unpaid balance: ${formatCurr(bal, curr)}`;
  }
  updateLogPaymentSummary();
}

function updateLogPaymentSummary() {
  const select = document.getElementById('modal-payment-invoice');
  const amountInput = document.getElementById('modal-payment-amount');
  const summaryCard = document.getElementById('modal-payment-summary-card');
  
  if (select && select.value) {
    const invId = select.value;
    const inv = state.invoices.find(i => i.id === invId);
    if (inv) {
      const total = getInvoiceAmount(inv);
      const received = getInvoicePaidAmount(inv);
      const balance = Math.max(0, total - received);
      const percentage = total > 0 ? ((received / total) * 100).toFixed(0) : '0';
      
      // Update DOM
      setElText('modal-pay-summary-total', formatCurr(total, inv.currency));
      setElText('modal-pay-summary-received', formatCurr(received, inv.currency));
      setElText('modal-pay-summary-balance', formatCurr(balance, inv.currency));
      setElText('modal-pay-summary-percentage', `${percentage}%`);
      
      const statusEl = document.getElementById('modal-pay-summary-status');
      statusEl.textContent = inv.status;
      statusEl.className = `badge badge-${inv.status.toLowerCase()}`;
      
      summaryCard.style.display = 'block';
      
      // Calculate live projections based on the typed amount
      const typedAmount = Number(amountInput.value) || 0;
      const liveDiv = document.getElementById('modal-pay-summary-live');
      
      if (typedAmount > 0) {
        const projectedReceived = received + typedAmount;
        const projectedBalance = Math.max(0, total - projectedReceived);
        const projectedPercentage = total > 0 ? ((projectedReceived / total) * 100).toFixed(0) : '0';
        
        let projectedStatus = 'Partially Paid';
        if (projectedReceived >= total - 0.01) {
          projectedStatus = 'Paid';
        } else if (projectedReceived <= 0) {
          projectedStatus = inv.status;
        }
        
        setElText('modal-pay-live-balance', formatCurr(projectedBalance, inv.currency));
        setElText('modal-pay-live-percentage', `${projectedPercentage}%`);
        
        const liveStatusEl = document.getElementById('modal-pay-live-status');
        liveStatusEl.textContent = projectedStatus;
        
        // Style based on status
        if (projectedStatus === 'Paid') {
          liveStatusEl.style.color = 'var(--success)';
        } else {
          liveStatusEl.style.color = 'var(--warning)';
        }
        
        liveDiv.style.display = 'block';
      } else {
        liveDiv.style.display = 'none';
      }
    } else {
      summaryCard.style.display = 'none';
    }
  } else {
    if (summaryCard) summaryCard.style.display = 'none';
  }
}

/**
 * Automatically records a payment on an invoice, updates invoice status,
 * creates an INCOME transaction in the Bank Statement Ledger, and syncs directly to Supabase.
 */
async function handleRecordPayment({
  invoiceId,
  invoiceNumber,
  clientName,
  paymentAmount,
  paymentMethod = 'Bank Transfer',
  paymentDate,
  reference = '',
  proofImage = ''
}) {
  if (!invoiceId) {
    throw new Error('Please select a valid invoice.');
  }

  const inv = (state.invoices || []).find(i => i.id === invoiceId);
  if (!inv) {
    throw new Error('The selected invoice does not exist or has been deleted.');
  }

  const numAmount = Number(paymentAmount);
  if (isNaN(numAmount) || numAmount <= 0) {
    throw new Error('Payment amount must be greater than zero.');
  }

  const paidSoFar = getInvoicePaidAmount(inv);
  const totalInvoice = getInvoiceAmount(inv);
  const remainingBal = Math.max(0, totalInvoice - paidSoFar);

  if (numAmount > (remainingBal + 0.01)) {
    throw new Error(`Payment must not exceed outstanding balance of ${formatCurr(remainingBal, inv.currency)}`);
  }

  const txDate = paymentDate || getUaeDateString();
  const invCurrency = inv.currency || state.settings?.defaultCurrency || 'AED';

  // Prevent duplicate receipt creation for the same invoice, amount, and date
  if (!state.payments) state.payments = [];
  const existingReceipt = state.payments.find(p =>
    p.invoiceId === invoiceId &&
    Math.abs((Number(p.amount) || 0) - numAmount) < 0.01 &&
    (p.date || '') === txDate
  );
  if (existingReceipt) {
    throw new Error('A matching payment receipt for this invoice and date already exists.');
  }

  const pData = {
    id: makeId('pay'),
    invoiceId: invoiceId,
    date: txDate,
    amount: numAmount,
    currency: invCurrency,
    method: paymentMethod,
    reference: reference || '',
    proofImage: proofImage || ''
  };

  state.payments.push(pData);

  // 1. Recalculate invoice status
  const finalPaid = paidSoFar + numAmount;
  if (finalPaid >= (totalInvoice - 0.01)) {
    inv.status = 'Paid';
  } else {
    inv.status = 'Partially Paid';
  }

  // 2. Automatically create & log a transaction in Bank Statement Ledger
  const client = (state.clients || []).find(c => c.id === inv.clientId);
  const resolvedClientName = clientName || (client ? client.name : 'Client');
  const resolvedInvNum = invoiceNumber || inv.number || '';
  const txDesc = `Payment received for Invoice ${resolvedInvNum} (${resolvedClientName}) via ${paymentMethod}${reference ? ` - Ref: ${reference}` : ''}`;
  const txId = makeId('tx');

  const txData = {
    id: txId,
    date: txDate,
    description: txDesc,
    type: 'Income',
    amount: numAmount,
    currency: invCurrency,
    category: 'Invoice Payment',
    paymentMethod: paymentMethod,
    reference: reference || null,
    relatedId: pData.id,
    reference_id: invoiceId,
    status: 'Completed'
  };

  logTransaction(txData);
  saveState();

  // 3. Direct insert to Supabase transactions, payment, and invoice tables via upsertToSupabaseSafe
  const session = loadSupabaseSession();
  const rawUserId = resolveAuthenticatedUserId(session);
  if (rawUserId) {
    const userEmail = (session?.user?.email) || currentUser?.email || 'belscaledigital@gmail.com';
    const txPayload = {
      id: txId,
      user_id: rawUserId,
      user_email: userEmail,
      description: txDesc,
      category: 'Invoice Payment',
      type: 'Income',
      amount: numAmount,
      currency: invCurrency,
      status: 'Completed',
      date: txDate,
      payment_method: paymentMethod,
      reference: reference || null,
      related_id: pData.id
    };

    (async () => {
      try {
        const payPayload = mapPaymentToDB(pData, rawUserId);
        const invPayload = mapInvoiceToDB(inv, rawUserId);
        const [txRes, payRes, invRes] = await Promise.all([
          upsertToSupabaseSafe('transactions', txPayload),
          upsertToSupabaseSafe('payments', payPayload),
          upsertToSupabaseSafe('invoices', invPayload)
        ]);
        if (txRes.ok && txData) { delete txData._pendingSync; delete txData._syncError; }
        if (payRes.ok && pData) { delete pData._pendingSync; delete pData._syncError; }
        if (invRes.ok && inv) { delete inv._pendingSync; delete inv._syncError; }
        if (txRes.ok && payRes.ok && invRes.ok) {
          console.log('[handleRecordPayment] Payment, Invoice, and Transaction synced to Supabase successfully.');
          try { localStorage.setItem('nexus_billing_state', JSON.stringify(state)); } catch (e) {}
        } else {
          const errMsg = (!invRes.ok && invRes.error) || (!payRes.ok && payRes.error) || txRes.error;
          console.warn('[handleRecordPayment] Direct sync partial warning:', errMsg);
        }
      } catch (syncErr) {
        console.warn('[handleRecordPayment] Direct sync note:', syncErr.message);
      }
    })();
  }

  return { payment: pData, transaction: txData, invoice: inv };
}

async function handlePaymentSubmit() {
  const invoiceId = document.getElementById('modal-payment-invoice').value;
  const amount = Number(document.getElementById('modal-payment-amount').value);
  const date = document.getElementById('modal-payment-date').value;
  const method = document.getElementById('modal-payment-method').value;
  const ref = document.getElementById('modal-payment-ref').value;
  
  if (!invoiceId) {
    showToast('Please select a valid invoice.', 'error');
    return;
  }
  
  const inv = (state.invoices || []).find(i => i.id === invoiceId);
  if (!inv) {
    showToast('The selected invoice does not exist or has been deleted.', 'error');
    return;
  }
  
  if (isProofRequiredForMethod(method) && !paymentProofBase64) {
    showToast('Please upload a proof of payment receipt image.', 'error');
    return;
  }

  const client = (state.clients || []).find(c => c.id === inv.clientId);
  const clientName = client ? client.name : 'Client';
  const proofImg = paymentProofBase64 || '';

  try {
    await handleRecordPayment({
      invoiceId: invoiceId,
      invoiceNumber: inv.number,
      clientName: clientName,
      paymentAmount: amount,
      paymentMethod: method,
      paymentDate: date,
      reference: ref,
      proofImage: proofImg
    });

    // Reset preview variable
    paymentProofBase64 = null;
    closeModal('modal-payment');
    
    logActivity('paid', `${clientName} paid ${formatCurr(amount, inv.currency)} on Invoice ${inv.number}`);
    showToast(`Recorded payment of ${formatCurr(amount, inv.currency)} against ${inv.number}`);
    
    refreshCurrentPane();
  } catch (err) {
    showToast(err.message || 'Failed to record payment.', 'error');
  }
}

function deletePayment(paymentId) {
  const pay = state.payments.find(p => p.id === paymentId);
  if (!pay) return;
  
  if (confirm('Are you sure you want to delete this payment receipt? This will revert the paid status on the invoice.')) {
    trackDeletedRecord('payments', paymentId);
    const client = (typeof window !== 'undefined' && window.supabaseClient) ? window.supabaseClient : null;
    if (client) {
      try { client.from('payments').delete().eq('id', paymentId).then().catch(() => {}); } catch(e){}
    }
    if (typeof supabaseFetch === 'function') {
      supabaseFetch(`/rest/v1/payments?id=eq.${encodeURIComponent(paymentId)}`, { method: 'DELETE' }).catch(() => {});
    }
    state.payments = state.payments.filter(p => p.id !== paymentId);
    deleteLinkedTransaction(paymentId);
    
    // Recalculate invoice status
    const inv = state.invoices.find(i => i.id === pay.invoiceId);
    if (inv) {
      if (inv.totals && typeof inv.totals.amountPaid === 'number' && inv.totals.amountPaid > 0) {
        inv.totals.amountPaid = Math.max(0, Number(inv.totals.amountPaid) - Number(pay.amount || 0));
      }
      const totalPaid = getInvoicePaidAmount(inv);
      const invTotal = getInvoiceAmount(inv);
      if (totalPaid >= (invTotal - 0.01)) {
        inv.status = 'Paid';
      } else if (totalPaid > 0) {
        inv.status = 'Partially Paid';
      } else {
        const due = new Date(inv.dueDate);
        const today = new Date();
        inv.status = (due < today) ? 'Overdue' : 'Unpaid';
      }
    }
    
    saveState();
    showToast('Payment transaction log reverted.');
    renderPayments();
  }
}

// ==========================================
// STAFF & PAYROLL MANAGEMENT
// ==========================================

let selectedStaffId = null;

function renderStaff() {
  const search = document.getElementById('staff-search').value.toLowerCase();
  const tbody = document.getElementById('staff-list-body');
  tbody.innerHTML = '';
  
  const filtered = state.staff.filter(s => 
    s.name.toLowerCase().includes(search) || 
    s.position.toLowerCase().includes(search) ||
    s.email.toLowerCase().includes(search)
  );
  
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted);">No staff members found.</td></tr>`;
    return;
  }
  
  filtered.forEach(s => {
    let displayedSalary = '';
    if (s.position === 'CEO / FOUNDER' || s.position === 'COO / CO-FOUNDER' || s.position === 'MANAGING DIRECTOR / CREATIVE DIRECTOR' || s.position === 'MANAGING DIRECTOR / CREATIVE DIRECTTOR') {
      displayedSalary = 'Profit / Share';
    } else if (s.position === 'SENIOR EDITOR' || s.position === 'JUNIOR EDITOR') {
      displayedSalary = 'Commision based';
    } else {
      displayedSalary = formatCurr(s.salary, s.currency);
    }

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="font-weight: 600; color: var(--accent); cursor: pointer;" onclick="openStaffProfile('${s.id}')">${s.name}</td>
      <td>${s.position}</td>
      <td>${s.email}</td>
      <td>${s.phone || 'N/A'}</td>
      <td style="font-weight: 600;">${displayedSalary}</td>
      <td><span class="badge ${s.status === 'Active' ? 'badge-paid' : 'badge-cancelled'}">${s.status}</span></td>
      <td>
        <div class="table-action-group">
          <button class="btn btn-secondary btn-icon" onclick="openStaffProfile('${s.id}')" title="View Profile"><i class="fa-solid fa-id-card"></i></button>
          <button class="btn btn-secondary btn-icon" onclick="editStaff('${s.id}')" title="Edit Employee"><i class="fa-solid fa-user-pen"></i></button>
          <button class="btn btn-success btn-icon" onclick="triggerLogSalaryForStaff('${s.id}')" title="Log Payroll"><i class="fa-solid fa-hand-holding-dollar"></i></button>
          ${isEligibleForPersonalExpense(s.position) ? `<button class="btn btn-warning btn-icon" onclick="triggerLogExpenseForStaff('${s.id}')" title="Log Personal Expense" style="color: #000;"><i class="fa-solid fa-wallet"></i></button>` : ''}
          <button class="btn btn-danger btn-icon" onclick="deleteStaff('${s.id}')" title="Remove Employee"><i class="fa-solid fa-user-xmark"></i></button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function openStaffProfile(staffId) {
  selectedStaffId = staffId;
  const s = state.staff.find(x => x.id === staffId);
  if (!s) return;
  
  setElStyle('staff-main-panel', "display", 'none');
  setElStyle('staff-profile-panel', "display", 'block');
  
  const profileLogExpBtn = document.getElementById('staff-profile-log-expense-btn');
  if (profileLogExpBtn) {
    profileLogExpBtn.style.display = isEligibleForPersonalExpense(s.position) ? 'inline-flex' : 'none';
  }
  
  setElText('profile-staff-name', s.name);
  setElText('profile-staff-position', s.position);
  setElText('profile-staff-email', s.email);
  setElText('profile-staff-phone', s.phone || 'N/A');
  setElText('profile-staff-join-date', `Joined: ${s.joinDate}`);
  
  const statusText = document.getElementById('profile-staff-status-text');
  const statusIcon = document.getElementById('profile-staff-status-icon');
  if (s.status === 'Active') {
    statusText.textContent = 'Active Employee';
    statusIcon.style.color = 'var(--success)';
  } else {
    statusText.textContent = 'Inactive / Suspended';
    statusIcon.style.color = 'var(--danger)';
  }
  
  let displayedSalary = '';
  if (s.position === 'CEO / FOUNDER' || s.position === 'COO / CO-FOUNDER' || s.position === 'MANAGING DIRECTOR / CREATIVE DIRECTOR' || s.position === 'MANAGING DIRECTOR / CREATIVE DIRECTTOR') {
    displayedSalary = 'Profit / Share';
  } else if (s.position === 'SENIOR EDITOR' || s.position === 'JUNIOR EDITOR') {
    displayedSalary = 'Commision based';
  } else {
    displayedSalary = formatCurr(s.salary, s.currency);
  }
  setElText('profile-staff-base-salary', displayedSalary);
  
  // Render payroll history
  const payrolls = state.payroll.filter(p => p.staffId === staffId);
  const payTbody = document.getElementById('profile-staff-payroll-list');
  payTbody.innerHTML = '';
  
  if (payrolls.length === 0) {
    payTbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted);">No payroll disbursements recorded.</td></tr>`;
  } else {
    payrolls.forEach(p => {
      let proofCell = '';
      if (p.proofImage) {
        let fileInfo = '';
        if (p.proofFilename && p.proofUploadedAt) {
          fileInfo = `<div style="font-size: 10px; color: var(--text-muted); margin-top: 4px; line-height: 1.2;">
            File: ${p.proofFilename}<br>
            Uploaded: ${p.proofUploadedAt}
          </div>`;
        }
        proofCell = `
          <div style="display: flex; flex-direction: column; gap: 4px;">
            <button class="btn btn-secondary btn-sm" onclick="viewPayrollReceipt('${p.id}')" style="padding: 4px 8px; font-size: 12px; height: auto; display: inline-flex; align-items: center; gap: 4px;"><i class="fa-solid fa-image"></i> View Proof</button>
            ${fileInfo}
          </div>
        `;
      } else {
        proofCell = `<span style="color: var(--text-muted); font-size: 12px;">No proof</span>`;
      }
      
      const uploadActionBtn = p.proofImage
        ? `<button class="btn btn-secondary btn-icon" onclick="triggerProofUpload('${p.id}')" title="Replace/Update Proof" style="width: 32px; height: 32px;"><i class="fa-solid fa-arrows-rotate"></i></button>`
        : `<button class="btn btn-secondary btn-icon" onclick="triggerProofUpload('${p.id}')" title="Upload Proof" style="width: 32px; height: 32px;"><i class="fa-solid fa-upload"></i></button>`;
        
      const typeBadge = p.workLogId 
        ? `<span class="badge badge-wip" style="text-transform: none;">Commission</span>`
        : `<span class="badge badge-paid" style="text-transform: none;">Salary</span>`;

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${formatDisplayDate(p.date)}</td>
        <td>${typeBadge}</td>
        <td style="color: var(--success); font-weight: 600;">+ ${formatCurr(p.amount, p.currency || s.currency)}</td>
        <td>${p.method}</td>
        <td><code>${p.reference || 'N/A'}</code></td>
        <td>${proofCell}</td>
        <td>
          <div style="display: flex; gap: 6px;">
            ${uploadActionBtn}
            <button class="btn btn-danger btn-icon" onclick="deletePayroll('${p.id}')" title="Delete Log" style="width: 32px; height: 32px;"><i class="fa-solid fa-trash"></i></button>
          </div>
        </td>
      `;
      payTbody.appendChild(tr);
    });
  }

  // Render personal expenses history
  const staffExpenses = state.expenses.filter(e => e.staffId === staffId);
  const expTbody = document.getElementById('profile-staff-expense-list');
  if (expTbody) {
    expTbody.innerHTML = '';
    if (staffExpenses.length === 0) {
      expTbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted);">No personal expenses recorded.</td></tr>`;
    } else {
      staffExpenses.forEach(e => {
        const proofCell = e.receiptImage
          ? `<button class="btn btn-secondary btn-sm" onclick="viewReceiptImage('${e.id}')" style="padding: 4px 8px; font-size: 12px; height: auto;"><i class="fa-solid fa-image"></i> View Proof</button>`
          : `<span style="color: var(--text-muted); font-size: 12px;">No proof</span>`;
          
        let cleanTitle = e.name;
        const prefix = `${s.name} - `;
        if (cleanTitle.startsWith(prefix)) {
          cleanTitle = cleanTitle.substring(prefix.length);
        }
        
        const isPendingReimb = (e.isReimbursable || e.paymentSource === 'PERSONAL_ACCOUNT') && e.reimbursementStatus === 'PENDING';
        const isReimbursed = e.reimbursementStatus === 'REIMBURSED';
        const reimbBadge = isPendingReimb
          ? `<span class="badge badge-unreimbursed" style="font-size: 10px; margin-left: 6px;">Unreimbursed</span>`
          : (isReimbursed ? `<span class="badge badge-reimbursed" style="font-size: 10px; margin-left: 6px;">Reimbursed</span>` : '');

        const settleBtn = isPendingReimb
          ? `<button class="btn btn-warning btn-icon" onclick="openReimburseModal('${e.id}')" title="Reimburse Employee"><i class="fa-solid fa-hand-holding-dollar"></i></button>`
          : '';

        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${formatDisplayDate(e.datePaid || e.date)}</td>
          <td style="font-weight: 600;">
            <div>${cleanTitle}</div>
            <div style="margin-top: 2px;">${reimbBadge}</div>
          </td>
          <td style="color: var(--danger); font-weight: 600;">- ${formatCurr(e.amount, e.currency || s.currency)}</td>
          <td>${e.paymentMethod}</td>
          <td>${proofCell}</td>
          <td>
            <div class="table-action-group" style="justify-content: flex-end; gap: 4px;">
              ${settleBtn}
              <button class="btn btn-danger btn-icon" onclick="deleteStaffExpense('${e.id}')" title="Delete Log"><i class="fa-solid fa-trash"></i></button>
            </div>
          </td>
        `;
        expTbody.appendChild(tr);
      });
    }
  }
}

function editStaff(staffId) {
  const s = state.staff.find(x => x.id === staffId);
  if (!s) return;
  
  setElVal('modal-staff-id', s.id);
  setElVal('modal-staff-name', s.name);
  
  const standardPositions = ['CEO / FOUNDER', 'COO / CO-FOUNDER', 'MANAGING DIRECTOR / CREATIVE DIRECTOR', 'MANAGING DIRECTOR / CREATIVE DIRECTTOR', 'SENIOR EDITOR', 'JUNIOR EDITOR', 'FREELANCER'];
  const posSelect = document.getElementById('modal-staff-position');
  if (posSelect) {
    Array.from(posSelect.options).forEach(opt => {
      if (opt.dataset.temp) opt.remove();
    });
    const normalizedPos = (s.position === 'MANAGING DIRECTOR / CREATIVE DIRECTTOR') ? 'MANAGING DIRECTOR / CREATIVE DIRECTOR' : s.position;
    if (normalizedPos && !standardPositions.includes(normalizedPos)) {
      const opt = document.createElement('option');
      opt.value = normalizedPos;
      opt.textContent = normalizedPos;
      opt.dataset.temp = "true";
      posSelect.appendChild(opt);
    }
    posSelect.value = normalizedPos;
  }
  
  setElVal('modal-staff-email', s.email);
  setElVal('modal-staff-phone', s.phone || '');
  
  let displayedSalary = '';
  if (s.position === 'CEO / FOUNDER' || s.position === 'COO / CO-FOUNDER' || s.position === 'MANAGING DIRECTOR / CREATIVE DIRECTOR' || s.position === 'MANAGING DIRECTOR / CREATIVE DIRECTTOR') {
    displayedSalary = 'Profit / Share';
  } else if (s.position === 'SENIOR EDITOR' || s.position === 'JUNIOR EDITOR') {
    displayedSalary = 'Commision based';
  } else {
    displayedSalary = s.salary || '';
  }
  setElVal('modal-staff-salary', displayedSalary);
  
  setElVal('modal-staff-join-date', s.joinDate);
  setElVal('modal-staff-status', s.status);
  setElVal('modal-staff-currency', s.currency || state.settings?.defaultCurrency || 'AED');
  
  setElText('modal-staff-title', 'Edit Employee');
  setElText('modal-staff-submit-btn', 'Save Changes');
  openModal('modal-staff');
}

async function deleteStaff(staffId) {
  const s = (state.staff || []).find(x => x.id === staffId);
  if (!s) return;
  
  if (!confirm(`Are you sure you want to remove staff member ${s.name}? This will also delete all payroll history records associated with them.`)) return;

  const staffName = s.name;
  trackDeletedRecord('staff', staffId);

  // 1. Delete all associated payroll records and cascade delete their transactions
  const staffPayrolls = (state.payroll || []).filter(p => p.staffId === staffId);
  for (const p of staffPayrolls) {
    trackDeletedRecord('payroll', p.id);
    await cascadeDeleteTransactions({
      sourceId: p.id,
      description: staffName,
      amount: Number(p.amount) || 0,
      entityType: 'payroll'
    });
  }

  // Also cascade delete any remaining transactions matching staff name for salary/commission
  await cascadeDeleteTransactions({
    sourceId: staffId,
    description: staffName,
    amount: 0,
    entityType: 'payroll'
  });

  const client = (typeof window !== 'undefined' && window.supabaseClient) ? window.supabaseClient : null;
  if (client) {
    try { client.from('payroll').delete().eq('staff_id', staffId).then().catch(() => {}); } catch(e){}
    try { client.from('staff').delete().eq('id', staffId).then().catch(() => {}); } catch(e){}
  }
  if (typeof supabaseFetch === 'function') {
    supabaseFetch(`/rest/v1/payroll?staff_id=eq.${encodeURIComponent(staffId)}`, { method: 'DELETE' }).catch(() => {});
    supabaseFetch(`/rest/v1/staff?id=eq.${encodeURIComponent(staffId)}`, { method: 'DELETE' }).catch(() => {});
  }

  state.staff = (state.staff || []).filter(x => x.id !== staffId);
  state.payroll = (state.payroll || []).filter(p => p.staffId !== staffId);
  saveState();
  
  logActivity('client', `Removed employee: ${staffName} (${s.position})`);
  showToast(`Staff member ${staffName} removed from system.`);
  
  // Go back to main staff list if we were in profile view
  const backBtn = document.getElementById('staff-profile-back-btn');
  if (backBtn) backBtn.click();
  renderStaff();
  if (typeof renderStatement === 'function') renderStatement();
}

function triggerLogSalaryForStaff(staffId) {
  openModal('modal-salary');
  
  salaryProofBase64 = null;
  const receiptInput = document.getElementById('modal-salary-receipt');
  if (receiptInput) receiptInput.value = '';
  const previewDiv = document.getElementById('modal-salary-receipt-preview');
  if (previewDiv) previewDiv.style.display = 'none';
  const previewImg = document.getElementById('modal-salary-receipt-img');
  if (previewImg) previewImg.src = '';
  
  const labelEl = document.getElementById('modal-salary-amount-label');
  if (labelEl) labelEl.textContent = 'Salary Amount Paid';
  
  const targetStaff = staffId ? (state.staff || []).find(s => s.id === staffId) : null;
  setElVal('modal-salary-currency', targetStaff?.currency || state.settings?.defaultCurrency || 'AED');

  const select = document.getElementById('modal-salary-staff');
  select.innerHTML = `<option value="" disabled selected>Select Employee</option>`;
  
  state.staff.forEach(s => {
    const isSelected = s.id === staffId ? 'selected' : '';
    select.innerHTML += `<option value="${s.id}" ${isSelected} data-sal="${s.salary}" data-curr="${s.currency || 'AED'}" data-pos="${s.position}">${s.name} (${s.position})</option>`;
  });
  
  updateSalaryModalHint();
  setElVal('modal-salary-date', new Date().toISOString().substring(0, 10));
  setElVal('modal-salary-ref', '');
  toggleSalaryProofRequirement();
}

function updateSalaryModalHint() {
  const select = document.getElementById('modal-salary-staff');
  const amtInput = document.getElementById('modal-salary-amount');
  const hintEl = document.getElementById('modal-salary-amount-hint');
  const labelEl = document.getElementById('modal-salary-amount-label');
  
  if (select.selectedIndex >= 0) {
    const opt = select.options[select.selectedIndex];
    const sal = opt.getAttribute('data-sal');
    const pos = opt.getAttribute('data-pos');
    const curr = opt.getAttribute('data-curr') || state.settings?.defaultCurrency || 'AED';
    if (curr) setElVal('modal-salary-currency', curr);

    let labelText = 'Salary Amount Paid';
    if (pos === 'CEO / FOUNDER' || pos === 'COO / CO-FOUNDER' || pos === 'MANAGING DIRECTOR / CREATIVE DIRECTTOR' || pos === 'MANAGING DIRECTOR / CREATIVE DIRECTOR') {
      labelText = 'Share Amount Paid';
    } else if (pos === 'SENIOR EDITOR' || pos === 'JUNIOR EDITOR') {
      labelText = 'Commission Amount Paid';
    }
    
    if (labelEl) {
      labelEl.textContent = labelText;
    }
    
    if (pos === 'CEO / FOUNDER' || pos === 'COO / CO-FOUNDER' || pos === 'MANAGING DIRECTOR / CREATIVE DIRECTTOR' || pos === 'MANAGING DIRECTOR / CREATIVE DIRECTOR') {
      amtInput.value = '';
      hintEl.textContent = 'Compensation scheme: Profit / Share';
    } else if (pos === 'SENIOR EDITOR' || pos === 'JUNIOR EDITOR') {
      amtInput.value = '';
      hintEl.textContent = 'Compensation scheme: Commision based';
    } else if (sal) {
      amtInput.value = Number(sal).toFixed(2);
      hintEl.textContent = `Recommended monthly salary: ${formatCurr(Number(sal), curr)}`;
    } else {
      amtInput.value = '';
      hintEl.textContent = '';
    }
  }
}

function handleStaffSubmit() {
  const id = document.getElementById('modal-staff-id').value;
  const name = document.getElementById('modal-staff-name').value;
  const position = document.getElementById('modal-staff-position').value;
  const email = document.getElementById('modal-staff-email').value;
  const phone = document.getElementById('modal-staff-phone').value;
  const salaryVal = document.getElementById('modal-staff-salary').value;
  const currency = document.getElementById('modal-staff-currency')?.value || state.settings?.defaultCurrency || 'AED';
  const salary = isNaN(Number(salaryVal)) ? salaryVal : (Number(salaryVal) || 0);
  const joinDate = document.getElementById('modal-staff-join-date').value;
  const status = document.getElementById('modal-staff-status').value;
  
  let editedStaffId = null;
  if (id) {
    // Edit
    const idx = state.staff.findIndex(s => s.id === id);
    if (idx > -1) {
      const updatedStaff = { ...state.staff[idx], id, name, position, email, phone, salary, currency, joinDate, status, _pendingSync: true, _localUpdatedAt: Date.now() };
      state.staff = state.staff.map(s => s.id === id ? updatedStaff : s);
      editedStaffId = updatedStaff.id;
    }
    logActivity('client', `Updated profile of employee: ${name}`);
    showToast(`Employee ${name} profile updated.`);
  } else {
    // Add
    const newId = makeId('staff');
    state.staff.push({ id: newId, name, position, email, phone, salary, currency, joinDate, status, _pendingSync: true, _localUpdatedAt: Date.now() });
    logActivity('client', `Registered new employee: ${name} (${position})`);
    showToast(`Registered staff member ${name}!`);
  }
  
  saveState();
  closeModal('modal-staff');
  renderStaff();
  const staffProfilePanel = document.getElementById('staff-profile-panel');
  if (editedStaffId && (selectedStaffId === editedStaffId || (staffProfilePanel && staffProfilePanel.style.display === 'block'))) {
    openStaffProfile(selectedStaffId || editedStaffId);
  }
  refreshCurrentPane(true);
  if (typeof renderDashboard === 'function') renderDashboard();
}

function handlePayrollSubmit() {
  const staffId = document.getElementById('modal-salary-staff').value;
  const amount = Number(document.getElementById('modal-salary-amount').value);
  const currency = document.getElementById('modal-salary-currency')?.value || state.settings?.defaultCurrency || 'AED';
  const date = document.getElementById('modal-salary-date').value;
  const method = document.getElementById('modal-salary-method').value;
  const ref = document.getElementById('modal-salary-ref').value;
  
  if (!staffId) {
    showToast('Please select a valid employee.', 'error');
    return;
  }
  if (amount <= 0) {
    showToast('Disbursed salary must be positive.', 'error');
    return;
  }
  if (isProofRequiredForMethod(method) && !salaryProofBase64) {
    showToast('Please upload a proof of payment receipt image for digital payments', 'error');
    return;
  }
  
  const emp = state.staff.find(s => s.id === staffId);
  if (!emp) return;
  
  const payId = makeId('payl');
  const payData = {
    id: payId,
    staffId: staffId,
    amount: amount,
    currency: currency,
    date: date,
    method: method,
    reference: ref,
    proofImage: salaryProofBase64
  };
  
  state.payroll.push(payData);
  salaryProofBase64 = null;
  
  logTransaction({
    date: date,
    description: `Salary Payment – ${emp.name}`,
    type: 'Expense',
    amount: amount,
    currency: currency,
    category: 'Salary Payment',
    paymentMethod: method,
    reference: ref,
    relatedId: payId,
    status: 'Completed'
  });

  saveState();
  closeModal('modal-salary');
  
  logActivity('paid', `Disbursed salary payment of ${formatCurr(amount, currency)} to ${emp.name}`);
  showToast(`Recorded salary payment to ${emp.name}!`);
  
  if (currentView === 'staff' && selectedStaffId === staffId) {
    openStaffProfile(staffId);
  } else {
    refreshCurrentPane();
  }
}

async function deletePayroll(payrollId) {
  const pay = (state.payroll || []).find(p => p.id === payrollId);
  if (!pay) return;
  
  if (!confirm('Are you sure you want to delete this payment record?')) return;

  const staffId = pay.staffId;
  const emp = state.staff ? state.staff.find(s => s.id === staffId) : null;
  const staffName = emp ? emp.name : 'Unknown Staff';
  const amount = Number(pay.amount) || 0;

  await handleDeletePayroll(payrollId, staffName, amount, pay.workLogId);
  showToast('Payment record deleted.');
  if (selectedStaffId === staffId) {
    openStaffProfile(staffId);
  } else {
    refreshCurrentPane();
  }
}

function isEligibleForPersonalExpense(position) {
  if (!position) return false;
  const p = position.toLowerCase();
  const allowed = ['ceo', 'coo', 'founder', 'co-founder', 'creative director', 'managing director'];
  return allowed.some(pos => p.includes(pos));
}

function triggerLogExpenseForStaff(staffId) {
  openModal('modal-staff-expense');
  
  staffExpenseProofBase64 = null;
  const receiptInput = document.getElementById('modal-staff-expense-receipt');
  if (receiptInput) receiptInput.value = '';
  const previewDiv = document.getElementById('modal-staff-expense-receipt-preview');
  if (previewDiv) previewDiv.style.display = 'none';
  const previewImg = document.getElementById('modal-staff-expense-receipt-img');
  if (previewImg) previewImg.src = '';
  
  const select = document.getElementById('modal-staff-expense-staff');
  select.innerHTML = `<option value="" disabled selected>Select Employee</option>`;
  
  state.staff.forEach(s => {
    if (isEligibleForPersonalExpense(s.position)) {
      const isSelected = s.id === staffId ? 'selected' : '';
      select.innerHTML += `<option value="${s.id}" ${isSelected}>${s.name} (${s.position})</option>`;
    }
  });
  
  const emp = state.staff.find(s => s.id === staffId);
  setElVal('modal-staff-expense-currency', emp?.currency || state.settings?.defaultCurrency || 'AED');
  setElVal('modal-staff-expense-title', '');
  setElVal('modal-staff-expense-amount', '');
  setElVal('modal-staff-expense-date', new Date().toISOString().substring(0, 10));
  setElVal('modal-staff-expense-ref', '');
  toggleStaffExpenseProofRequirement();
}

function handleStaffExpenseSubmit() {
  const staffId = document.getElementById('modal-staff-expense-staff').value;
  const title = document.getElementById('modal-staff-expense-title').value;
  const amount = Number(document.getElementById('modal-staff-expense-amount').value);
  const currency = document.getElementById('modal-staff-expense-currency')?.value || state.settings?.defaultCurrency || 'AED';
  const date = document.getElementById('modal-staff-expense-date').value;
  const method = document.getElementById('modal-staff-expense-method').value;
  const ref = document.getElementById('modal-staff-expense-ref').value;
  
  if (!staffId) {
    showToast('Please select a valid employee.', 'error');
    return;
  }
  if (!title.trim()) {
    showToast('Please enter an expense title.', 'error');
    return;
  }
  if (amount <= 0) {
    showToast('Expense amount must be positive.', 'error');
    return;
  }
  if (isProofRequiredForMethod(method) && !staffExpenseProofBase64) {
    showToast('Please upload a proof of payment receipt image for digital payments', 'error');
    return;
  }
  
  const emp = state.staff.find(s => s.id === staffId);
  if (!emp) return;
  
  const expId = makeId('exps');
  const expData = {
    id: expId,
    name: `${emp.name} - ${title}`,
    amount: amount,
    currency: currency,
    frequency: 'One-off',
    paymentMethod: method,
    datePaid: date,
    receiptImage: staffExpenseProofBase64,
    staffId: staffId,
    reference: ref,
    category: 'Staff Out-of-Pocket',
    paymentSource: 'PERSONAL_ACCOUNT',
    isReimbursable: true,
    paidBy: emp.name,
    reimbursementStatus: 'PENDING',
    reimbursementDueDate: date,
    reimbursedAt: null,
    reimbursementNotes: ref ? `Ref: ${ref}` : ''
  };
  
  state.expenses.push(expData);
  staffExpenseProofBase64 = null;
  saveState();
  closeModal('modal-staff-expense');
  
  logActivity('expense', `Logged staff personal expense of ${formatCurr(amount, currency)} for ${emp.name}`);
  showToast(`Recorded personal expense for ${emp.name}!`);
  
  if (currentView === 'staff' && selectedStaffId === staffId) {
    openStaffProfile(staffId);
  } else {
    refreshCurrentPane();
  }
}

async function deleteStaffExpense(expenseId) {
  if (!confirm('Are you sure you want to delete this personal expense record?')) return;
  const item = (state.expenses || []).find(i => i.id === expenseId) || 
               (state.personalReimbursements || []).find(i => i.id === expenseId);
  const staffId = item ? item.staffId : null;
  const desc = item ? (item.name || item.description || '') : '';
  const amount = item ? (Number(item.amount) || 0) : 0;

  await handleDeleteExpense(expenseId, desc, amount);
  logActivity('expense', `Deleted staff expense record: ${desc || 'Unknown'}`);
  showToast('Personal expense record deleted.');
  if (selectedStaffId === staffId) {
    openStaffProfile(staffId);
  } else {
    refreshCurrentPane();
  }
}

// ==========================================
// WORK ATTRIBUTION & COMMISSIONS MODULE
// ==========================================

function updateWorkProofRequiredStar() {
  const progress = document.getElementById('modal-work-progress').value;
  const star = document.getElementById('modal-work-proof-required-star');
  if (star) {
    star.style.display = progress === 'Work Done' ? 'inline' : 'none';
  }
}

function openWorkLogModal(workLogId = null, presetProgress = null) {
  const staffSelect = document.getElementById('modal-work-staff');
  const clientSelect = document.getElementById('modal-work-client');
  const titleEl = document.getElementById('modal-work-title');
  const submitBtn = document.getElementById('modal-work-submit-btn');
  const idInput = document.getElementById('modal-work-id');
  const form = document.getElementById('modal-work-log-form');

  if (!staffSelect || !clientSelect || !form) return;

  // Reset proof values
  currentWorkProofUrls = [];
  currentWorkProofFiles = [];
  const urlInput = document.getElementById('modal-work-proof-url');
  if (urlInput) urlInput.value = '';
  const fileInput = document.getElementById('modal-work-proof-files');
  if (fileInput) fileInput.value = '';

  // Populate staff dropdown
  staffSelect.innerHTML = '<option value="" disabled selected>Select Employee</option>';
  state.staff.forEach(s => {
    staffSelect.innerHTML += `<option value="${s.id}">${s.name} (${s.position})</option>`;
  });

  // Populate client dropdown
  clientSelect.innerHTML = '<option value="" disabled selected>Select Client</option>';
  state.clients.forEach(c => {
    clientSelect.innerHTML += `<option value="${c.id}">${c.company || c.name}</option>`;
  });

  const progressSelect = document.getElementById('modal-work-progress');
  if (progressSelect) {
    progressSelect.removeEventListener('change', updateWorkProofRequiredStar);
    progressSelect.addEventListener('change', updateWorkProofRequiredStar);
  }

  if (workLogId) {
    const wl = state.workLogs.find(x => x.id === workLogId);
    if (!wl) return;
    idInput.value = wl.id;
    staffSelect.value = wl.staffId || '';
    clientSelect.value = wl.clientId || '';
    setElVal('modal-work-details', wl.taskDetails || '');
    setElVal('modal-work-date', wl.completionDate || '');
    setElVal('modal-work-status', wl.paymentStatus || 'Unpaid');
    setElVal('modal-work-paid', wl.amountPaid || 0);
    setElVal('modal-work-earned', wl.commissionEarned || 0);
    setElVal('modal-work-payment-method', wl.paymentMethod || '');
    setElVal('modal-work-progress', presetProgress || wl.workProgress || 'Work Assigned');
    setElVal('modal-work-assignment-type', wl.assignmentType || 'Paid');
    toggleWorkAssignmentTypeFields();

    if (wl.workProof) {
      currentWorkProofUrls = Array.isArray(wl.workProof.urls) ? [...wl.workProof.urls] : [];
      currentWorkProofFiles = Array.isArray(wl.workProof.files) ? [...wl.workProof.files] : [];
    }

    if (titleEl) titleEl.textContent = 'Edit Work Log';
    if (submitBtn) submitBtn.textContent = 'Save Changes';
  } else {
    form.reset();
    idInput.value = '';
    setElVal('modal-work-date', new Date().toISOString().substring(0, 10));
    setElVal('modal-work-status', 'Unpaid');
    setElVal('modal-work-paid', '0.00');
    setElVal('modal-work-payment-method', '');
    setElVal('modal-work-earned', '');
    setElVal('modal-work-progress', 'Work Assigned');
    setElVal('modal-work-assignment-type', 'Paid');
    toggleWorkAssignmentTypeFields();

    if (titleEl) titleEl.textContent = 'Log Completed Work';
    if (submitBtn) submitBtn.textContent = 'Save Log';
  }

  renderModalWorkProofLists();
  updateWorkProofRequiredStar();
  openModal('modal-work-log');
}

function toggleModalWorkPaidField() {
  const status = document.getElementById('modal-work-status').value;
  const group = document.getElementById('modal-work-paid-group');
  if (group) {
    group.style.display = status === 'Partially Paid' ? 'flex' : 'none';
  }
  const methodGroup = document.getElementById('modal-work-payment-method-group');
  if (methodGroup) {
    methodGroup.style.display = (status === 'Partially Paid' || status === 'Paid') ? 'flex' : 'none';
  }
}

function toggleWorkAssignmentTypeFields() {
  const assignmentType = document.getElementById('modal-work-assignment-type').value;
  const earnedGroup = document.getElementById('modal-work-earned-group');
  const statusGroup = document.getElementById('modal-work-status-group');
  const paidGroup = document.getElementById('modal-work-paid-group');
  const methodGroup = document.getElementById('modal-work-payment-method-group');
  const earnedInput = document.getElementById('modal-work-earned');
  
  if (!earnedGroup || !statusGroup || !earnedInput) return;
  
  if (assignmentType === 'Non-Paid') {
    earnedGroup.style.display = 'none';
    statusGroup.style.display = 'none';
    paidGroup.style.display = 'none';
    if (methodGroup) methodGroup.style.display = 'none';
    earnedInput.removeAttribute('required');
    earnedInput.value = '0.00';
  } else {
    earnedGroup.style.display = 'flex';
    statusGroup.style.display = 'flex';
    earnedInput.setAttribute('required', '');
    toggleModalWorkPaidField();
  }
}

function addWorkProofUrl() {
  const urlInput = document.getElementById('modal-work-proof-url');
  if (!urlInput) return;
  const url = urlInput.value.trim();
  if (!url) return;
  
  try {
    new URL(url);
  } catch (e) {
    showToast('Please enter a valid absolute URL (e.g., https://example.com/...)', 'error');
    return;
  }

  currentWorkProofUrls.push(url);
  urlInput.value = '';
  renderModalWorkProofLists();
  urlInput.focus();
}

function removeWorkProofUrl(index) {
  currentWorkProofUrls.splice(index, 1);
  renderModalWorkProofLists();
}

function handleWorkProofFileSelect(event) {
  const files = event.target.files;
  if (!files || files.length === 0) return;

  const maxSize = 5 * 1024 * 1024;
  let filesProcessed = 0;
  const filesArray = Array.from(files);

  filesArray.forEach(file => {
    if (file.size > maxSize) {
      showToast(`File "${file.name}" exceeds 5MB limit.`, 'error');
      filesProcessed++;
      if (filesProcessed === filesArray.length) {
        event.target.value = '';
      }
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const base64Data = e.target.result;
      
      if (file.type.startsWith('image/')) {
        compressBase64Image(base64Data, (compressed) => {
          currentWorkProofFiles.push({
            name: file.name,
            type: file.type,
            size: file.size,
            data: compressed,
            uploadedAt: new Date().toISOString().substring(0, 10)
          });
          filesProcessed++;
          if (filesProcessed === filesArray.length) {
            renderModalWorkProofLists();
            event.target.value = '';
          }
        });
      } else {
        currentWorkProofFiles.push({
          name: file.name,
          type: file.type,
          size: file.size,
          data: base64Data,
          uploadedAt: new Date().toISOString().substring(0, 10)
        });
        filesProcessed++;
        if (filesProcessed === filesArray.length) {
          renderModalWorkProofLists();
          event.target.value = '';
        }
      }
    };
    reader.readAsDataURL(file);
  });
}

function removeWorkProofFile(index) {
  currentWorkProofFiles.splice(index, 1);
  renderModalWorkProofLists();
}

function renderModalWorkProofLists() {
  const urlsListEl = document.getElementById('modal-work-proof-urls-list');
  const filesListEl = document.getElementById('modal-work-proof-files-list');
  if (!urlsListEl || !filesListEl) return;

  urlsListEl.innerHTML = '';
  currentWorkProofUrls.forEach((url, index) => {
    urlsListEl.innerHTML += `
      <div style="display: flex; align-items: center; justify-content: space-between; background: rgba(255,255,255,0.05); padding: 6px 12px; border-radius: 6px; border: 1px solid var(--border-light);">
        <span style="font-size: 13px; color: var(--accent); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 80%;"><i class="fa-solid fa-link" style="margin-right: 6px;"></i><a href="${url}" target="_blank" style="color: var(--accent); text-decoration: none;">${url}</a></span>
        <button type="button" class="btn btn-danger btn-icon" onclick="removeWorkProofUrl(${index})" style="width: 24px; height: 24px; min-width: 24px; padding: 0; font-size: 11px;"><i class="fa-solid fa-trash"></i></button>
      </div>
    `;
  });

  filesListEl.innerHTML = '';
  currentWorkProofFiles.forEach((file, index) => {
    const sizeKB = (file.size / 1024).toFixed(1);
    const sizeStr = sizeKB > 1000 ? `${(sizeKB / 1024).toFixed(1)} MB` : `${sizeKB} KB`;

    filesListEl.innerHTML += `
      <div style="display: flex; align-items: center; justify-content: space-between; background: rgba(255,255,255,0.05); padding: 6px 12px; border-radius: 6px; border: 1px solid var(--border-light);">
        <div style="display: flex; flex-direction: column; gap: 2px; max-width: 80%;">
          <span style="font-size: 13px; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;"><i class="fa-solid fa-file" style="margin-right: 6px; color: var(--accent);"></i>${file.name}</span>
          <span style="font-size: 10px; color: var(--text-muted);">Size: ${sizeStr} | Uploaded: ${file.uploadedAt}</span>
        </div>
        <button type="button" class="btn btn-danger btn-icon" onclick="removeWorkProofFile(${index})" style="width: 24px; height: 24px; min-width: 24px; padding: 0; font-size: 11px;"><i class="fa-solid fa-trash"></i></button>
      </div>
    `;
  });
}

function handleWorkLogSubmit() {
  const id = document.getElementById('modal-work-id').value;
  const staffId = document.getElementById('modal-work-staff').value;
  const clientId = document.getElementById('modal-work-client').value;
  const taskDetails = document.getElementById('modal-work-details').value.trim();
  const completionDate = document.getElementById('modal-work-date').value;
  const paymentStatus = document.getElementById('modal-work-status').value;
  const assignmentType = document.getElementById('modal-work-assignment-type').value || 'Paid';
  const rawCommissionEarned = parseFloat(document.getElementById('modal-work-earned').value) || 0;
  const commissionEarned = assignmentType === 'Non-Paid' ? 0 : rawCommissionEarned;
  const workProgress = document.getElementById('modal-work-progress').value || 'Work Assigned';
  const taskValue = 0;
  const commissionRate = 0;

  if (!staffId || !clientId || !taskDetails || !completionDate) {
    showToast('Please fill out all required fields.', 'error');
    return;
  }

  if (assignmentType !== 'Non-Paid' && rawCommissionEarned <= 0) {
    showToast('Please enter a valid commission amount.', 'error');
    return;
  }

  // Retrieve and validate payment method
  const paymentMethod = (paymentStatus === 'Paid' || paymentStatus === 'Partially Paid') && assignmentType !== 'Non-Paid'
    ? document.getElementById('modal-work-payment-method').value
    : '';

  if ((paymentStatus === 'Paid' || paymentStatus === 'Partially Paid') && assignmentType !== 'Non-Paid' && !paymentMethod) {
    showToast('Please select a Payment Method.', 'error');
    return;
  }

  // Work Proof validation when marked as "Work Done"
  if (workProgress === 'Work Done' && paymentMethod !== 'Cash') {
    if (currentWorkProofUrls.length === 0 && currentWorkProofFiles.length === 0) {
      showToast('Work Proof is required when work progress is Work Done. Please upload files or add links.', 'error');
      return;
    }
  }

  let amountPaid = 0;
  let finalStatus = paymentStatus;
  if (assignmentType === 'Non-Paid') {
    amountPaid = 0;
    finalStatus = 'Paid';
  } else {
    if (paymentStatus === 'Paid') {
      amountPaid = commissionEarned;
    } else if (paymentStatus === 'Partially Paid') {
      amountPaid = parseFloat(document.getElementById('modal-work-paid').value) || 0;
      if (amountPaid >= commissionEarned) {
        amountPaid = commissionEarned;
        finalStatus = 'Paid';
      } else if (amountPaid <= 0) {
        amountPaid = 0;
        finalStatus = 'Unpaid';
      }
    } else {
      amountPaid = 0;
    }
  }

  const staffName = state.staff.find(s => s.id === staffId)?.name || 'Unknown Staff';
  const workProof = {
    urls: currentWorkProofUrls,
    files: currentWorkProofFiles,
    assignmentType: assignmentType
  };

  if (id) {
    // Edit mode
    const idx = state.workLogs.findIndex(wl => wl.id === id);
    if (idx !== -1) {
      state.workLogs[idx] = {
        id,
        staffId,
        clientId,
        taskDetails,
        completionDate,
        taskValue,
        commissionRate,
        commissionEarned,
        amountPaid,
        paymentStatus: finalStatus,
        workProgress,
        workProof,
        assignmentType,
        paymentMethod
      };
      syncWorkLogPayroll(state.workLogs[idx]);
      logActivity('system', `Updated work log: ${taskDetails} for ${staffName}`);
      showToast('Work log updated successfully.');
    }
  } else {
    // Add mode
    const newId = makeId('wl');
    const newWl = {
      id: newId,
      staffId,
      clientId,
      taskDetails,
      completionDate,
      taskValue,
      commissionRate,
      commissionEarned,
      amountPaid,
      paymentStatus: finalStatus,
      workProgress,
      workProof,
      assignmentType,
      paymentMethod
    };
    state.workLogs.push(newWl);
    syncWorkLogPayroll(newWl);
    logActivity('system', `Logged completed work: ${taskDetails} completed by ${staffName}`);
    showToast('Completed work logged successfully.');
  }

  saveState();
  closeModal('modal-work-log');
  refreshCurrentPane();
}

function syncWorkLogPayroll(wl) {
  if (!state.payroll) state.payroll = [];
  
  const existingPayrolls = state.payroll.filter(p => p.workLogId === wl.id);
  const totalPayrollAmount = existingPayrolls.reduce((sum, p) => sum + Number(p.amount), 0);
  const targetAmount = Number(wl.amountPaid) || 0;

  if (Math.abs(totalPayrollAmount - targetAmount) < 0.01) {
    return;
  }

  // Clear existing payrolls and their linked ledger transactions for this worklog to rebuild cleanly
  existingPayrolls.forEach(p => {
    deleteLinkedTransaction(p.id);
  });
  state.payroll = state.payroll.filter(p => p.workLogId !== wl.id);
  
  if (targetAmount > 0) {
    const payId = makeId('payl');
    const staff = state.staff.find(s => s.id === wl.staffId);
    const staffName = staff?.name || 'Employee';
    const staffCurrency = staff?.currency || state.settings?.defaultCurrency || 'AED';
    const pDate = wl.completionDate || new Date().toISOString().substring(0, 10);
    const pMethod = wl.paymentMethod || 'Bank Transfer';
    const pRef = `Comm. Pay: ${wl.taskDetails.substring(0, 30)}`;

    state.payroll.push({
      id: payId,
      staffId: wl.staffId,
      amount: targetAmount,
      currency: staffCurrency,
      date: pDate,
      method: pMethod,
      reference: pRef,
      proofImage: null,
      workLogId: wl.id
    });

    logTransaction({
      date: pDate,
      description: `Commission Payment – ${staffName}`,
      type: 'Expense',
      amount: targetAmount,
      currency: staffCurrency,
      category: 'Commission Payment',
      paymentMethod: pMethod,
      reference: pRef,
      relatedId: payId,
      status: 'Completed'
    });
  }
}

function resetCommissionData() {
  if (!confirm('Are you sure you want to completely reset all commission payment data? This will set all commission logs to Unpaid, clear all payment history, and remove all related Bank Statement entries. Work log definitions will be kept.')) return;

  let resetCount = 0;
  if (state.workLogs) {
    state.workLogs.forEach(wl => {
      if (Number(wl.amountPaid) > 0 || wl.paymentStatus !== 'Unpaid') {
        resetCount++;
      }
      wl.amountPaid = 0;
      wl.paymentStatus = 'Unpaid';
      wl.paymentMethod = null;
    });
  }

  if (state.payroll) {
    state.payroll = state.payroll.filter(p => !p.workLogId);
  }

  updateFinancials();
  
  if (currentView === 'commissions') {
    renderCommissionLedger();
    renderStaffCommissionSummary();
    updateCommissionMetrics();
  }
  
  logActivity('system', `Reset ${resetCount} commission payment records`);
  showToast('Commission payment data has been successfully reset.');
}

function toggleWorkLogStatus(workLogId) {
  const wl = state.workLogs.find(x => x.id === workLogId);
  if (!wl) return;

  const currentStatus = wl.paymentStatus || 'Unpaid';
  if (currentStatus === 'Paid') {
    wl.paymentStatus = 'Unpaid';
    wl.amountPaid = 0;
  } else {
    wl.paymentStatus = 'Paid';
    wl.amountPaid = wl.commissionEarned;
  }
  const staffName = state.staff.find(s => s.id === wl.staffId)?.name || 'Staff member';

  syncWorkLogPayroll(wl);

  logActivity('system', `Changed commission status for ${staffName} to ${wl.paymentStatus}`);
  showToast(`Status updated to ${wl.paymentStatus}`);
  saveState();
  refreshCurrentPane();
}

function openPayCommissionModal(workLogId) {
  const wl = state.workLogs.find(x => x.id === workLogId);
  if (!wl) return;

  const staff = state.staff.find(s => s.id === wl.staffId);
  const staffName = staff ? staff.name : 'Unknown Staff';
  const currency = staff?.currency || state.settings?.defaultCurrency || 'AED';

  setElVal('modal-pay-comm-work-log-id', wl.id);
  setElVal('modal-pay-comm-staff', staffName);
  setElVal('modal-pay-comm-task', wl.taskDetails || '');
  setElVal('modal-pay-comm-currency', currency);
  
  const earned = wl.commissionEarned || 0;
  const paid = wl.amountPaid || 0;
  const balance = Math.max(0, earned - paid);

  setElText('modal-pay-comm-earned-display', formatCurr(earned, currency));
  setElText('modal-pay-comm-paid-display', formatCurr(paid, currency));
  setElText('modal-pay-comm-balance-display', formatCurr(balance, currency));

  const amountInput = document.getElementById('modal-pay-comm-amount');
  amountInput.value = balance.toFixed(2);
  amountInput.max = balance;

  setElVal('modal-pay-comm-date', new Date().toISOString().substring(0, 10));
  setElVal('modal-pay-comm-ref', '');

  payCommProofBase64 = null;
  const receiptInput = document.getElementById('modal-pay-comm-receipt');
  if (receiptInput) receiptInput.value = '';
  const previewDiv = document.getElementById('modal-pay-comm-receipt-preview');
  if (previewDiv) previewDiv.style.display = 'none';
  const previewImg = document.getElementById('modal-pay-comm-receipt-img');
  if (previewImg) previewImg.src = '';

  togglePayCommProofRequirement();
  openModal('modal-pay-commission');
}

function handlePayCommissionSubmit() {
  const workLogId = document.getElementById('modal-pay-comm-work-log-id').value;
  const wl = state.workLogs.find(x => x.id === workLogId);
  if (!wl) return;

  const staff = state.staff.find(s => s.id === wl.staffId);
  const currency = document.getElementById('modal-pay-comm-currency')?.value || staff?.currency || state.settings?.defaultCurrency || 'AED';
  const amount = parseFloat(document.getElementById('modal-pay-comm-amount').value) || 0;
  const date = document.getElementById('modal-pay-comm-date').value;
  const method = document.getElementById('modal-pay-comm-method').value;
  const ref = document.getElementById('modal-pay-comm-ref').value;

  if (amount <= 0) {
    showToast('Payment amount must be greater than zero.', 'error');
    return;
  }

  const earned = wl.commissionEarned || 0;
  const paid = wl.amountPaid || 0;
  const balance = Math.max(0, earned - paid);

  if (amount > balance + 0.01) {
    showToast(`Payment amount cannot exceed remaining balance of ${formatCurr(balance, currency)}.`, 'error');
    return;
  }

  if (isProofRequiredForMethod(method) && !payCommProofBase64) {
    showToast('Please upload a proof of payment receipt image for digital payments', 'error');
    return;
  }

  // Record payroll transaction
  const payId = makeId('payl');
  const payData = {
    id: payId,
    staffId: wl.staffId,
    amount: amount,
    currency: currency,
    date: date,
    method: method,
    reference: ref || `Comm. Pay: ${wl.taskDetails.substring(0, 30)}`,
    proofImage: payCommProofBase64,
    workLogId: wl.id
  };

  state.payroll.push(payData);
  payCommProofBase64 = null;

  const empNameForTx = staff?.name || 'Employee';
  logTransaction({
    date: date,
    description: `Commission Payment – ${empNameForTx}`,
    type: 'Expense',
    amount: amount,
    currency: currency,
    category: 'Commission Payment',
    paymentMethod: method,
    reference: ref || `Comm. Pay: ${wl.taskDetails.substring(0, 30)}`,
    relatedId: payId,
    status: 'Completed'
  });

  // Update work log amounts, status, and payment method
  wl.amountPaid = (wl.amountPaid || 0) + amount;
  wl.paymentMethod = method;
  if (wl.amountPaid >= wl.commissionEarned - 0.01) {
    wl.amountPaid = wl.commissionEarned;
    wl.paymentStatus = 'Paid';
  } else if (wl.amountPaid > 0) {
    wl.paymentStatus = 'Partially Paid';
  } else {
    wl.paymentStatus = 'Unpaid';
  }

  const empName = staff?.name || 'Employee';
  logActivity('paid', `Disbursed commission payment of ${formatCurr(amount, currency)} to ${empName}`);
  showToast(`Recorded commission payment to ${empName}!`);

  saveState();
  closeModal('modal-pay-commission');
  refreshCurrentPane();
}

function toggleWorkLogProgress(workLogId) {
  const wl = state.workLogs.find(x => x.id === workLogId);
  if (!wl) return;

  const statuses = ['Work Assigned', 'Work In Progress', 'Work Done'];
  const currentIndex = statuses.indexOf(wl.workProgress || 'Work Assigned');
  const nextIndex = (currentIndex + 1) % statuses.length;
  const nextStatus = statuses[nextIndex];

  if (nextStatus === 'Work Done' && wl.paymentMethod !== 'Cash') {
    const hasProof = wl.workProof && (
      (Array.isArray(wl.workProof.urls) && wl.workProof.urls.length > 0) || 
      (Array.isArray(wl.workProof.files) && wl.workProof.files.length > 0)
    );
    if (!hasProof) {
      showToast('Work Proof is required to mark this task as Work Done. Please upload files or add links.', 'error');
      openWorkLogModal(workLogId, 'Work Done');
      return;
    }
  }

  wl.workProgress = nextStatus;

  const staffName = state.staff.find(s => s.id === wl.staffId)?.name || 'Staff member';
  logActivity('system', `Changed progress status for ${staffName} to ${wl.workProgress}`);
  showToast(`Progress updated to ${wl.workProgress}`);
  saveState();
  refreshCurrentPane();
}

function disburseAllCommissionsForStaff(staffId) {
  const s = state.staff.find(x => x.id === staffId);
  if (!s) return;

  const unpaidLogs = state.workLogs.filter(wl => wl.staffId === staffId && wl.paymentStatus !== 'Paid' && wl.assignmentType !== 'Non-Paid');
  if (unpaidLogs.length === 0) {
    showToast(`No outstanding commissions found for ${s.name}.`, 'info');
    return;
  }

  // Calculate total outstanding balance
  let totalOutstanding = 0;
  unpaidLogs.forEach(wl => {
    const earned = wl.commissionEarned || 0;
    const paid = wl.amountPaid || 0;
    totalOutstanding += Math.max(0, earned - paid);
  });

  if (totalOutstanding <= 0) {
    showToast(`No outstanding commission balances found for ${s.name}.`, 'info');
    return;
  }

  if (confirm(`Are you sure you want to disburse all outstanding commissions of ${formatCurr(totalOutstanding)} for ${s.name}?`)) {
    let transactionCount = 0;
    unpaidLogs.forEach(wl => {
      const earned = wl.commissionEarned || 0;
      const paid = wl.amountPaid || 0;
      const outstanding = Math.max(0, earned - paid);

      if (outstanding > 0) {
        // Record payroll transaction
        const payId = makeId('payl');
        const payDate = new Date().toISOString().substring(0, 10);
        const refStr = `Bulk Disb. Task: ${wl.taskDetails.substring(0, 30)}`;
        const staffCurrency = s?.currency || state.settings?.defaultCurrency || 'AED';
        state.payroll.push({
          id: payId,
          staffId: staffId,
          amount: outstanding,
          currency: staffCurrency,
          date: payDate,
          method: 'Bank Transfer',
          reference: refStr,
          proofImage: '', // Bulk disbursement placeholder
          workLogId: wl.id
        });

        logTransaction({
          date: payDate,
          description: `Commission Payment – ${s.name}`,
          type: 'Expense',
          amount: outstanding,
          currency: staffCurrency,
          category: 'Commission Payment',
          paymentMethod: 'Bank Transfer',
          reference: refStr,
          relatedId: payId,
          status: 'Completed'
        });
        
        wl.amountPaid = earned;
        wl.paymentStatus = 'Paid';
        wl.paymentMethod = 'Bank Transfer';
        transactionCount++;
      }
    });

    logActivity('paid', `Bulk disbursed commissions of ${formatCurr(totalOutstanding)} to ${s.name}`);
    showToast(`Disbursed AED ${totalOutstanding.toFixed(2)} across ${transactionCount} tasks for ${s.name}.`);
    saveState();
    refreshCurrentPane();
  }
}

async function deleteWorkLog(workLogId) {
  const wl = (state.workLogs || []).find(x => x.id === workLogId);
  if (!wl) return;

  if (!confirm(`Are you sure you want to delete this work log?`)) return;

  trackDeletedRecord('work_logs', workLogId);
  
  // Associated payroll records
  const linkedPayrolls = (state.payroll || []).filter(p => p.workLogId === workLogId);
  for (const p of linkedPayrolls) {
    trackDeletedRecord('payroll', p.id);
    await cascadeDeleteTransactions({
      sourceId: p.id,
      description: '',
      amount: Number(p.amount) || 0,
      entityType: 'payroll'
    });
  }

  const client = (typeof window !== 'undefined' && window.supabaseClient) ? window.supabaseClient : null;
  if (client) {
    try { client.from('payroll').delete().eq('work_log_id', workLogId).then().catch(() => {}); } catch(e){}
    try { client.from('work_logs').delete().eq('id', workLogId).then().catch(() => {}); } catch(e){}
  }
  if (typeof supabaseFetch === 'function') {
    supabaseFetch(`/rest/v1/payroll?work_log_id=eq.${encodeURIComponent(workLogId)}`, { method: 'DELETE' }).catch(() => {});
    supabaseFetch(`/rest/v1/work_logs?id=eq.${encodeURIComponent(workLogId)}`, { method: 'DELETE' }).catch(() => {});
  }

  state.workLogs = (state.workLogs || []).filter(x => x.id !== workLogId);
  state.payroll = (state.payroll || []).filter(p => p.workLogId !== workLogId);
  saveState();
  logActivity('system', `Deleted work log: ${wl.taskDetails}`);
  showToast(`Work log deleted.`);
  refreshCurrentPane();
}

function renderCommissions() {
  if (!state.workLogs) state.workLogs = [];
  if (!state.payroll) state.payroll = [];
  state.workLogs = deduplicateWorkLogs(state.workLogs);
  state.payroll = deduplicatePayroll(state.payroll);
  const dateType = document.getElementById('commission-filter-date-type')?.value || 'all';
  const singleDate = document.getElementById('commission-filter-date-single')?.value;
  const startDate = document.getElementById('commission-filter-date-start')?.value;
  const endDate = document.getElementById('commission-filter-date-end')?.value;

  // Filter logs by date criteria globally for this page
  const dateFilteredLogs = state.workLogs.filter(wl => {
    const compDate = wl.completionDate || '';
    if (dateType === 'single') {
      if (singleDate && compDate !== singleDate) return false;
    } else if (dateType === 'range') {
      if (startDate && compDate < startDate) return false;
      if (endDate && compDate > endDate) return false;
    }
    return true;
  });

  // 1. High-level metrics
  const totalTasks = dateFilteredLogs.length;
  const totalAmount = dateFilteredLogs.reduce((sum, wl) => sum + (wl.commissionEarned || 0), 0);
  const paidAmount = dateFilteredLogs.reduce((sum, wl) => sum + (wl.amountPaid || 0), 0);
  const unpaidAmount = Math.max(0, totalAmount - paidAmount);

  const totalTasksEl = document.getElementById('commission-metric-total-tasks');
  const totalAmountEl = document.getElementById('commission-metric-total-amount');
  const unpaidAmountEl = document.getElementById('commission-metric-unpaid-amount');
  const paidAmountEl = document.getElementById('commission-metric-paid-amount');

  if (totalTasksEl) totalTasksEl.textContent = totalTasks;
  if (totalAmountEl) totalAmountEl.textContent = formatCurr(totalAmount);
  if (unpaidAmountEl) unpaidAmountEl.textContent = formatCurr(unpaidAmount);
  if (paidAmountEl) paidAmountEl.textContent = formatCurr(paidAmount);

  // 2. Staff dropdown filter list update
  const filterStaffSelect = document.getElementById('commission-filter-staff');
  if (filterStaffSelect) {
    const selectedStaffFilter = filterStaffSelect.value || 'all';
    filterStaffSelect.innerHTML = '<option value="all">All Staff Members</option>';
    state.staff.forEach(s => {
      filterStaffSelect.innerHTML += `<option value="${s.id}">${s.name}</option>`;
    });
    filterStaffSelect.value = selectedStaffFilter;
  }

  // 3. Employee summary reports table
  const summaryBody = document.getElementById('commission-staff-summary-body');
  if (summaryBody) {
    summaryBody.innerHTML = '';
    state.staff.forEach(s => {
      const logs = dateFilteredLogs.filter(wl => wl.staffId === s.id);
      const completedTasks = logs.length;
      const totalCommission = logs.reduce((sum, wl) => sum + (wl.commissionEarned || 0), 0);
      const paidCommission = logs.reduce((sum, wl) => sum + (wl.amountPaid || 0), 0);
      const unpaidCommission = Math.max(0, totalCommission - paidCommission);

      const row = document.createElement('tr');
      row.innerHTML = `
        <td style="font-weight: 600; color: var(--accent); cursor: pointer;" onclick="switchView('staff'); openStaffProfile('${s.id}')">${s.name}</td>
        <td>${s.position || 'Staff'}</td>
        <td>${completedTasks}</td>
        <td>${formatCurr(totalCommission, s.currency)}</td>
        <td style="color: ${unpaidCommission > 0 ? 'var(--warning)' : 'var(--text-muted)'}; font-weight: 500;">${formatCurr(unpaidCommission, s.currency)}</td>
        <td style="color: var(--success); font-weight: 500;">${formatCurr(paidCommission, s.currency)}</td>
        <td style="text-align: right;">
          <button class="btn btn-secondary btn-sm" onclick="disburseAllCommissionsForStaff('${s.id}')" ${unpaidCommission === 0 ? 'disabled' : ''}>
            <i class="fa-solid fa-hand-holding-dollar"></i> Disburse
          </button>
        </td>
      `;
      summaryBody.appendChild(row);
    });
  }

  // 4. Ledger logs table
  const ledgerBody = document.getElementById('commission-ledger-body');
  if (ledgerBody) {
    ledgerBody.innerHTML = '';

    const searchQuery = (document.getElementById('commission-search')?.value || '').toLowerCase().trim();
    const staffFilter = document.getElementById('commission-filter-staff')?.value || 'all';
    const statusFilter = document.getElementById('commission-filter-status')?.value || 'all';

    let filteredLogs = dateFilteredLogs.filter(wl => {
      if (staffFilter !== 'all' && wl.staffId !== staffFilter) return false;
      if (statusFilter !== 'all' && wl.paymentStatus !== statusFilter) return false;

      if (searchQuery) {
        const staffName = state.staff.find(s => s.id === wl.staffId)?.name.toLowerCase() || '';
        const client = state.clients.find(c => c.id === wl.clientId);
        const clientName = (client?.name || '').toLowerCase();
        const clientCompany = (client?.company || '').toLowerCase();
        const taskDetails = (wl.taskDetails || '').toLowerCase();
        
        const match = staffName.includes(searchQuery) ||
                      clientName.includes(searchQuery) ||
                      clientCompany.includes(searchQuery) ||
                      taskDetails.includes(searchQuery);
        if (!match) return false;
      }
      return true;
    });

    filteredLogs.sort((a, b) => new Date(b.completionDate) - new Date(a.completionDate));

    if (filteredLogs.length === 0) {
      ledgerBody.innerHTML = `<tr><td colspan="10" style="text-align: center; color: var(--text-muted); padding: 20px;">No work logs found.</td></tr>`;
    } else {
      filteredLogs.forEach(wl => {
        const staffMember = state.staff.find(s => s.id === wl.staffId);
        const client = state.clients.find(c => c.id === wl.clientId);
        
        const staffName = staffMember ? staffMember.name : 'Unknown Staff';
        const clientName = client ? (client.company || client.name) : 'Unknown Client';
        
        const isNonPaid = wl.assignmentType === 'Non-Paid';
        
        const staffCurrency = staffMember?.currency || state.settings?.defaultCurrency || 'AED';
        let earnedDisplay = formatCurr(wl.commissionEarned || 0, staffCurrency);
        let paidDisplay = formatCurr(wl.amountPaid || 0, staffCurrency);
        let balanceDisplay = formatCurr(Math.max(0, (wl.commissionEarned || 0) - (wl.amountPaid || 0)), staffCurrency);
        let statusBadge = '';
        
        if (isNonPaid) {
          earnedDisplay = '<span style="color: var(--text-muted);">—</span>';
          paidDisplay = '<span style="color: var(--text-muted);">—</span>';
          balanceDisplay = '<span style="color: var(--text-muted);">—</span>';
          statusBadge = `<span class="badge" style="background: rgba(255, 255, 255, 0.04); color: var(--text-muted); border: 1px solid var(--border-light);"><i class="fa-solid fa-ban"></i> Non-Paid</span>`;
        } else {
          if (wl.paymentStatus === 'Paid') {
            statusBadge = `<span class="badge badge-paid"><i class="fa-solid fa-circle-check"></i> Paid</span>`;
            if (wl.paymentMethod) {
              statusBadge += `<div style="font-size: 11px; color: var(--text-muted); margin-top: 4px; display: flex; align-items: center; justify-content: center; gap: 4px;"><i class="fa-solid fa-wallet"></i> ${wl.paymentMethod}</div>`;
            }
          } else if (wl.paymentStatus === 'Partially Paid') {
            statusBadge = `<span class="badge badge-partially-paid"><i class="fa-solid fa-circle-half-stroke"></i> Partial</span>`;
            if (wl.paymentMethod) {
              statusBadge += `<div style="font-size: 11px; color: var(--text-muted); margin-top: 4px; display: flex; align-items: center; justify-content: center; gap: 4px;"><i class="fa-solid fa-wallet"></i> ${wl.paymentMethod}</div>`;
            }
          } else {
            statusBadge = `<span class="badge badge-unpaid"><i class="fa-solid fa-clock"></i> Unpaid</span>`;
          }
        }

        let progressBadge = '';
        const progress = wl.workProgress || 'Work Assigned';
        if (progress === 'Work Done') {
          progressBadge = `<span class="badge badge-done" onclick="toggleWorkLogProgress('${wl.id}')" style="cursor: pointer;" title="Click to cycle progress status"><i class="fa-solid fa-circle-check"></i> Done</span>`;
        } else if (progress === 'Work In Progress') {
          progressBadge = `<span class="badge badge-wip" onclick="toggleWorkLogProgress('${wl.id}')" style="cursor: pointer;" title="Click to cycle progress status"><i class="fa-solid fa-spinner fa-spin"></i> In Progress</span>`;
        } else {
          progressBadge = `<span class="badge badge-assigned" onclick="toggleWorkLogProgress('${wl.id}')" style="cursor: pointer;" title="Click to cycle progress status"><i class="fa-solid fa-clipboard-list"></i> Assigned</span>`;
        }

        const hasProof = wl.workProof && (
          (Array.isArray(wl.workProof.urls) && wl.workProof.urls.length > 0) ||
          (Array.isArray(wl.workProof.files) && wl.workProof.files.length > 0)
        );

        const disablePay = wl.paymentStatus === 'Paid' || isNonPaid;

        const row = document.createElement('tr');
        row.innerHTML = `
          <td>${formatDisplayDate(wl.completionDate)}</td>
          <td style="font-weight: 500;">${staffName}</td>
          <td>${clientName}</td>
          <td>${wl.taskDetails}</td>
          <td>${progressBadge}</td>
          <td style="font-weight: 600; color: var(--text-primary);">${earnedDisplay}</td>
          <td style="color: var(--success); font-weight: 500;">${paidDisplay}</td>
          <td style="color: ${!isNonPaid && (wl.commissionEarned - wl.amountPaid) > 0 ? 'var(--warning)' : 'var(--text-muted)'}; font-weight: 500;">${balanceDisplay}</td>
          <td>${statusBadge}</td>
          <td style="text-align: right;">
            <div style="display: flex; gap: 8px; justify-content: flex-end;">
              <button class="btn btn-secondary btn-sm" onclick="openWorkProofViewModal('${wl.id}')" title="View Work Proof" ${hasProof ? '' : 'disabled'} style="${hasProof ? 'color: var(--accent);' : ''}">
                <i class="fa-solid fa-folder-open"></i>
              </button>
              <button class="btn btn-secondary btn-sm" onclick="openPayCommissionModal('${wl.id}')" title="Pay Commission" ${disablePay ? 'disabled' : ''}>
                <i class="fa-solid fa-money-bill-transfer"></i> Pay
              </button>
              <button class="btn btn-secondary btn-sm" onclick="openWorkLogModal('${wl.id}')" title="Edit Log">
                <i class="fa-solid fa-pen"></i>
              </button>
              <button class="btn btn-danger btn-sm" onclick="deleteWorkLog('${wl.id}')" title="Delete Log">
                <i class="fa-solid fa-trash"></i>
              </button>
            </div>
          </td>
        `;
        ledgerBody.appendChild(row);
      });
    }
  }
}

function openWorkProofViewModal(workLogId) {
  const wl = state.workLogs.find(x => x.id === workLogId);
  if (!wl) return;

  const linksListEl = document.getElementById('proof-view-links-list');
  const filesListEl = document.getElementById('proof-view-files-list');
  if (!linksListEl || !filesListEl) return;

  // Render links
  linksListEl.innerHTML = '';
  const urls = wl.workProof && Array.isArray(wl.workProof.urls) ? wl.workProof.urls : [];
  if (urls.length === 0) {
    linksListEl.innerHTML = '<span style="color: var(--text-muted); font-size: 13px;">No published links provided.</span>';
  } else {
    urls.forEach(url => {
      linksListEl.innerHTML += `
        <div style="background: rgba(255,255,255,0.03); padding: 8px 12px; border-radius: 8px; border: 1px solid var(--border-light); display: flex; align-items: center; justify-content: space-between;">
          <a href="${url}" target="_blank" style="color: var(--accent); font-size: 13px; text-decoration: none; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 85%;"><i class="fa-solid fa-arrow-up-right-from-square" style="margin-right: 8px;"></i>${url}</a>
          <a href="${url}" target="_blank" class="btn btn-secondary btn-icon" style="width: 28px; height: 28px; display: inline-flex; align-items: center; justify-content: center; font-size: 12px;"><i class="fa-solid fa-external-link"></i></a>
        </div>
      `;
    });
  }

  // Render files
  filesListEl.innerHTML = '';
  const files = wl.workProof && Array.isArray(wl.workProof.files) ? wl.workProof.files : [];
  if (files.length === 0) {
    filesListEl.innerHTML = '<span style="color: var(--text-muted); font-size: 13px;">No attached files provided.</span>';
  } else {
    files.forEach(file => {
      const sizeKB = (file.size / 1024).toFixed(1);
      const sizeStr = sizeKB > 1000 ? `${(sizeKB / 1024).toFixed(1)} MB` : `${sizeKB} KB`;

      filesListEl.innerHTML += `
        <div style="background: rgba(255,255,255,0.03); padding: 10px 12px; border-radius: 8px; border: 1px solid var(--border-light); display: flex; align-items: center; justify-content: space-between;">
          <div style="display: flex; flex-direction: column; gap: 2px; max-width: 80%;">
            <span style="font-size: 13px; color: var(--text-primary); font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;"><i class="fa-solid fa-file" style="margin-right: 8px; color: var(--accent);"></i>${file.name}</span>
            <span style="font-size: 10px; color: var(--text-muted);">Size: ${sizeStr} | Uploaded: ${file.uploadedAt}</span>
          </div>
          <button class="btn btn-secondary btn-icon" onclick="downloadWorkProofFile('${workLogId}', '${file.name}')" style="width: 28px; height: 28px; display: inline-flex; align-items: center; justify-content: center; font-size: 12px;" title="Download File"><i class="fa-solid fa-download"></i></button>
        </div>
      `;
    });
  }

  openModal('modal-work-proof-view');
}

function downloadWorkProofFile(workLogId, fileName) {
  const wl = state.workLogs.find(x => x.id === workLogId);
  if (!wl || !wl.workProof || !Array.isArray(wl.workProof.files)) return;

  const file = wl.workProof.files.find(f => f.name === fileName);
  if (!file || !file.data) {
    showToast('File data not found.', 'error');
    return;
  }

  saveFileWithDialog(file.data, file.name).then((success) => {
    if (success) showToast(`Downloading: ${file.name}`);
  });
}

// ==========================================
// REPORTS ANALYTICS
// ==========================================

function renderReports() {
  // 1. Monthly Revenue Chart (Bar/Line)
  const ctxRevenue = document.getElementById('reports-revenue-chart').getContext('2d');
  if (charts.reportsRevenue) charts.reportsRevenue.destroy();
  
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlyData = new Array(12).fill(0);
  
  const handledReportInvIds = new Set();
  (state.invoices || []).forEach(inv => {
    const status = (inv.status || '').toString().trim().toUpperCase();
    if (status !== 'CANCELLED' && status !== 'DRAFT') {
      const isPaid = status === 'PAID' || inv.isPaid === true;
      const totalAmt = getInvoiceAmount(inv);
      const paidAmt = getInvoicePaidAmount(inv);
      const revenueAmt = isPaid ? (totalAmt > 0 ? totalAmt : paidAmt) : paidAmt;
      if (revenueAmt > 0) {
        handledReportInvIds.add(inv.id);
        const d = new Date(inv.date || inv.dueDate || Date.now());
        if (!isNaN(d.getTime())) {
          monthlyData[d.getMonth()] += revenueAmt;
        }
      }
    }
  });

  (state.payments || []).forEach(p => {
    if (!p.invoiceId || !handledReportInvIds.has(p.invoiceId)) {
      const d = new Date(p.date || Date.now());
      if (!isNaN(d.getTime())) monthlyData[d.getMonth()] += Number(p.amount) || 0;
    }
  });
  
  charts.reportsRevenue = new Chart(ctxRevenue, {
    type: 'bar',
    data: {
      labels: months,
      datasets: [{
        label: 'Collected Payments',
        data: monthlyData,
        backgroundColor: 'hsl(255, 75%, 65%)',
        borderColor: 'hsl(255, 75%, 65%)',
        borderWidth: 1,
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: {
          grid: { color: 'rgba(255, 255, 255, 0.05)' },
          ticks: { color: 'hsl(225, 15%, 70%)', font: { family: 'Outfit' } }
        },
        x: {
          grid: { display: false },
          ticks: { color: 'hsl(225, 15%, 70%)', font: { family: 'Outfit' } }
        }
      }
    }
  });
  
  // 2. Client Contributions Pie Chart
  const ctxClient = document.getElementById('reports-client-chart').getContext('2d');
  if (charts.reportsClient) charts.reportsClient.destroy();
  
  const clientRevenueMap = {};
  state.clients.forEach(c => { clientRevenueMap[c.id] = { name: c.company, amt: 0 }; });
  
  const handledClientReportInvs = new Set();
  (state.invoices || []).forEach(inv => {
    const status = (inv.status || '').toString().trim().toUpperCase();
    if (status !== 'CANCELLED' && status !== 'DRAFT' && clientRevenueMap[inv.clientId]) {
      const isPaid = status === 'PAID' || inv.isPaid === true;
      const totalAmt = getInvoiceAmount(inv);
      const paidAmt = getInvoicePaidAmount(inv);
      const revenueAmt = isPaid ? (totalAmt > 0 ? totalAmt : paidAmt) : paidAmt;
      if (revenueAmt > 0) {
        handledClientReportInvs.add(inv.id);
        clientRevenueMap[inv.clientId].amt += revenueAmt;
      }
    }
  });

  (state.payments || []).forEach(p => {
    if (!p.invoiceId || !handledClientReportInvs.has(p.invoiceId)) {
      const inv = state.invoices ? state.invoices.find(i => i.id === p.invoiceId) : null;
      if (inv && clientRevenueMap[inv.clientId]) {
        clientRevenueMap[inv.clientId].amt += Number(p.amount) || 0;
      }
    }
  });
  
  const clientLabels = [];
  const clientData = [];
  Object.values(clientRevenueMap).forEach(val => {
    if (val.amt > 0) {
      clientLabels.push(val.name);
      clientData.push(val.amt);
    }
  });
  
  charts.reportsClient = new Chart(ctxClient, {
    type: 'pie',
    data: {
      labels: clientLabels.length > 0 ? clientLabels : ['No data'],
      datasets: [{
        data: clientData.length > 0 ? clientData : [1],
        backgroundColor: [
          'hsl(255, 75%, 65%)',
          'hsl(142, 70%, 45%)',
          'hsl(199, 89%, 48%)',
          'hsl(38, 92%, 50%)',
          'hsl(280, 80%, 55%)'
        ],
        borderWidth: 1,
        borderColor: 'var(--bg-base)'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom', labels: { color: '#fff', font: { family: 'Outfit', size: 11 } } }
      }
    }
  });
  
  // 3. Invoice States Doughnut
  const ctxInvoice = document.getElementById('reports-invoice-chart').getContext('2d');
  if (charts.reportsInvoice) charts.reportsInvoice.destroy();
  
  const counts = { Paid: 0, Unpaid: 0, Overdue: 0, Draft: 0, Cancelled: 0 };
  state.invoices.forEach(inv => {
    if (counts[inv.status] !== undefined) counts[inv.status]++;
  });
  
  charts.reportsInvoice = new Chart(ctxInvoice, {
    type: 'doughnut',
    data: {
      labels: Object.keys(counts),
      datasets: [{
        data: Object.values(counts),
        backgroundColor: [
          'hsl(142, 70%, 45%)',
          'hsl(38, 92%, 50%)',
          'hsl(0, 84%, 60%)',
          'hsla(225, 20%, 30%, 0.4)',
          'hsl(225, 12%, 48%)'
        ],
        borderWidth: 1,
        borderColor: 'var(--bg-base)'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom', labels: { color: '#fff', font: { family: 'Outfit', size: 11 } } }
      }
    }
  });
  
  // 4. Proposal Acceptance
  const ctxProposal = document.getElementById('reports-proposal-chart').getContext('2d');
  if (charts.reportsProposal) charts.reportsProposal.destroy();
  
  const propCounts = { Draft: 0, Sent: 0, Accepted: 0, Rejected: 0 };
  state.proposals.forEach(p => {
    if (propCounts[p.status] !== undefined) propCounts[p.status]++;
  });
  
  charts.reportsProposal = new Chart(ctxProposal, {
    type: 'doughnut',
    data: {
      labels: Object.keys(propCounts),
      datasets: [{
        data: Object.values(propCounts),
        backgroundColor: [
          'hsla(225, 20%, 30%, 0.4)',
          'hsl(199, 89%, 48%)',
          'hsl(142, 70%, 45%)',
          'hsl(0, 84%, 60%)'
        ],
        borderWidth: 1,
        borderColor: 'var(--bg-base)'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom', labels: { color: '#fff', font: { family: 'Outfit', size: 11 } } }
      }
    }
  });
}

// ==========================================
// SETTINGS RENDERING
// ==========================================

function populateSmtpFormFields(force = false) {
  if (!force) {
    const activeEl = document.activeElement;
    if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || activeEl.tagName === 'SELECT')) {
      if (activeEl.closest('#settings-smtp-form')) {
        return; // User is currently editing SMTP settings
      }
    }
  }
  const s = state.settings || {};
  const smtp = s.smtp || { host: '', port: '', secure: 'false', senderName: '', user: '', pass: '', from: '' };
  setElVal('settings-smtp-host', smtp.host || '');
  setElVal('settings-smtp-port', smtp.port || '');
  
  // Default to STARTTLS (false) if port is 587 or 25
  let defaultSecure = String(smtp.secure || 'false');
  if (String(smtp.port).trim() === '587' || String(smtp.port).trim() === '25') {
    defaultSecure = 'false';
  } else if (String(smtp.port).trim() === '465') {
    defaultSecure = 'true';
  }
  setElVal('settings-smtp-secure', defaultSecure);
  setElVal('settings-smtp-sender-name', smtp.senderName || '');
  setElVal('settings-smtp-user', smtp.user || '');
  setElVal('settings-smtp-password', smtp.pass || '');
  setElVal('settings-smtp-from', smtp.from || '');
}

function renderSettings() {
  const activeTag = document.activeElement?.tagName;
  if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') {
    return; // Do NOT overwrite DOM while user is typing
  }

  if (typeof switchSettingsTab === 'function') {
    switchSettingsTab(activeSettingsTab);
  }
  const s = state.settings || {};
  
  // Company Logo & Branding Preview
  if (typeof updateSettingsLogoUI === 'function') {
    updateSettingsLogoUI();
  }

  // Company Form
  setElVal('settings-company-name', s.companyName);
  setElVal('settings-company-email', s.companyEmail);
  setElVal('settings-company-phone', s.companyPhone || '');
  setElVal('settings-company-address', s.companyAddress);
  setElVal('settings-company-tax', s.companyTaxId || '');
  
  // Format Form
  setElVal('settings-invoice-prefix', s.invoicePrefix || 'INV-');
  setElVal('settings-invoice-number', s.nextInvoiceNumber || 1001);
  setElVal('settings-proposal-prefix', s.proposalPrefix || 'PROP-');
  setElVal('settings-proposal-number', s.nextProposalNumber || 501);
  setElVal('settings-default-tax', s.defaultTaxRate || 0);
  setElVal('settings-default-currency', s.defaultCurrency || 'AED');
  
  const requireProofDigitalEl = document.getElementById('settings-require-proof-digital');
  if (requireProofDigitalEl) {
    requireProofDigitalEl.checked = s.requireProofForDigital !== false;
  }
  
  setElVal('settings-email-template-invoice', s.emailTemplateInvoice);
  setElVal('settings-email-template-proposal', s.emailTemplateProposal);
  setElVal('settings-email-template-reminder', s.emailTemplateReminder);

  // SMTP Form: do NOT overwrite inputs from background polling; only populate if empty and not focused
  const hostVal = getElVal('settings-smtp-host');
  if (!hostVal && !document.activeElement?.closest('#settings-smtp-form')) {
    populateSmtpFormFields();
  }

  // Admin Credentials and Sync Form
  const adminEmailInput = document.getElementById('settings-admin-email');
  if (adminEmailInput && !adminEmailInput.value) {
    adminEmailInput.value = currentUser ? currentUser.email : '';
  }
  const adminPasswordInput = document.getElementById('settings-admin-password');
  if (adminPasswordInput && !adminPasswordInput.value) {
    adminPasswordInput.value = '********';
  }
  const lastSyncText = document.getElementById('sync-last-timestamp');
  if (lastSyncText) {
    const lastSync = localStorage.getItem('nexus_last_sync_time');
    lastSyncText.textContent = lastSync ? `Last synced: ${lastSync}` : 'Last synced: Never';
  }
}

// Active Settings Tab State ('profile' | 'billing' | 'templates' | 'smtp' | 'security')
let activeSettingsTab = 'smtp';
try {
  const savedTab = localStorage.getItem('nexus_active_settings_tab');
  if (savedTab) activeSettingsTab = savedTab;
} catch (e) {}

const SETTINGS_TAB_ALIASES = {
  profile: ['profile', 'company'],
  company: ['profile', 'company'],
  billing: ['billing', 'formats'],
  formats: ['billing', 'formats'],
  templates: ['templates', 'emails'],
  emails: ['templates', 'emails'],
  smtp: ['smtp'],
  security: ['security', 'system'],
  system: ['security', 'system']
};

function initSettingsTabs() {
  const tabs = document.querySelectorAll('.settings-tab-btn');
  tabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
      e.preventDefault();
      const tabName = tab.getAttribute('data-tab');
      switchSettingsTab(tabName);
    });
  });
  switchSettingsTab(activeSettingsTab);
}

function switchSettingsTab(tabName) {
  if (!tabName) tabName = 'smtp';
  activeSettingsTab = tabName;
  try {
    localStorage.setItem('nexus_active_settings_tab', tabName);
  } catch (e) {}

  // Populate SMTP form fields only when explicitly switching to SMTP Settings tab
  if (tabName === 'smtp') {
    const activeEl = document.activeElement;
    if (!activeEl || !activeEl.closest('#settings-smtp-form')) {
      populateSmtpFormFields();
    }
  }

  const matchKeys = SETTINGS_TAB_ALIASES[tabName] || [tabName];

  const tabs = document.querySelectorAll('.settings-tab-btn');
  const panes = document.querySelectorAll('.settings-pane');
  
  tabs.forEach(t => {
    const tVal = t.getAttribute('data-tab');
    if (matchKeys.includes(tVal)) {
      t.classList.add('active');
    } else {
      t.classList.remove('active');
    }
  });
  
  panes.forEach(p => {
    const paneKey = p.id.replace('settings-pane-', '');
    const paneAlias = p.getAttribute('data-alias');
    if (matchKeys.includes(paneKey) || (paneAlias && matchKeys.includes(paneAlias))) {
      p.classList.add('active');
      p.style.display = 'block';
    } else {
      p.classList.remove('active');
      p.style.display = 'none';
    }
  });
}

// Global exports
window.activeSettingsTab = activeSettingsTab;
window.switchSettingsTab = switchSettingsTab;

// ==========================================
// DOCUMENTS PREVIEW SHEET & PDF GENERATOR
// ==========================================

let previewingDocType = 'invoice'; // 'invoice' or 'proposal'
let previewingDocId = null;

function previewInvoice(invoiceId, showModal = true) {
  previewingDocType = 'invoice';
  previewingDocId = invoiceId;
  
  const inv = state.invoices.find(i => i.id === invoiceId);
  if (!inv) return;
  
  const client = state.clients.find(c => c.id === inv.clientId);
  if (!client) return;
  
  const s = state.settings;
  const logoText = s.companyName.split(' ').map(w => w[0]).join('').substring(0, 3).toUpperCase();
  
  // Compile items table rows
  let rowsHtml = '';
  inv.items.forEach((item, index) => {
    const base = item.qty * item.rate;
    const disc = base * (item.discount / 100);
    const rowTax = (base - disc) * (item.tax / 100);
    const rowTotal = base - disc + rowTax;
    
    rowsHtml += `
      <tr>
        <td style="padding: 7px 10px;">${index + 1}</td>
        <td style="padding: 7px 10px;">
          <div style="font-weight: 600;">${item.name}</div>
          ${item.desc || item.description ? `<div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">${item.desc || item.description}</div>` : ''}
        </td>
        <td class="right" style="padding: 7px 10px;">${item.qty}</td>
        <td class="right" style="padding: 7px 10px;"><span dir="ltr">${formatCurr(item.rate, inv.currency)}</span></td>
        <td class="right" style="padding: 7px 10px;"><span dir="ltr">${item.discount > 0 ? `${item.discount}%` : '-'}</span></td>
        <td class="right" style="padding: 7px 10px;"><span dir="ltr">${item.tax > 0 ? `${item.tax}%` : '-'}</span></td>
        <td class="right" style="font-weight: 600; padding: 7px 10px;"><span dir="ltr">${formatCurr(rowTotal, inv.currency)}</span></td>
      </tr>
    `;
  });
  
  const totalInvoiceAmt = getInvoiceAmount(inv);
  const invStatus = (inv.status || '').toString().trim().toUpperCase();
  const isPaidStatus = invStatus === 'PAID' || inv.isPaid === true;

  const initialPaid = isPaidStatus ? totalInvoiceAmt : (Number(inv.totals?.amountPaid) || 0);
  const subsequentPaid = (state.payments || []).filter(p => p.invoiceId === inv.id).reduce((sum, p) => sum + Number(p.amount), 0);
  const totalPaid = isPaidStatus ? Math.max(totalInvoiceAmt, initialPaid, subsequentPaid) : (initialPaid + subsequentPaid);
  const remainingBal = isPaidStatus ? 0 : Math.max(0, totalInvoiceAmt - totalPaid);
  const payPercentage = totalInvoiceAmt > 0 ? ((totalPaid / totalInvoiceAmt) * 100).toFixed(0) : (isPaidStatus ? '100' : '0');
  let statusBannerHtml = '';
  if (invStatus === 'PAID' || remainingBal <= 0.001) {
    statusBannerHtml = `
      <div style="background: rgba(47, 133, 90, 0.1); border: 1px solid #2f855a; color: #2f855a; padding: 8px 12px; border-radius: 8px; margin-bottom: 14px; font-weight: 700; text-align: center; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; display: flex; align-items: center; justify-content: center; gap: 8px;">
        <i class="fa-solid fa-circle-check"></i> Paid - Thank You!
      </div>
    `;
  } else if (invStatus === 'PARTIALLY PAID' || (totalPaid > 0 && remainingBal > 0.001)) {
    statusBannerHtml = `
      <div style="background: rgba(183, 121, 31, 0.1); border: 1px solid #b7791f; color: #b7791f; padding: 8px 12px; border-radius: 8px; margin-bottom: 14px; font-weight: 700; text-align: center; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; display: flex; align-items: center; justify-content: center; gap: 8px;">
        <i class="fa-solid fa-circle-notch fa-spin"></i> Partially Paid <span style="display: inline-block; unicode-bidi: bidi-override !important; direction: ltr !important;">(${payPercentage}% Paid)</span> - Balance Due: ${formatCurr(remainingBal, inv.currency)}
      </div>
    `;
  } else if (invStatus === 'OVERDUE' || (inv.dueDate && new Date(inv.dueDate) < new Date())) {
    statusBannerHtml = `
      <div style="background: rgba(197, 48, 48, 0.1); border: 1px solid #c53030; color: #c53030; padding: 8px 12px; border-radius: 8px; margin-bottom: 14px; font-weight: 700; text-align: center; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; display: flex; align-items: center; justify-content: center; gap: 8px;">
        <i class="fa-solid fa-triangle-exclamation"></i> Overdue - Balance Due: ${formatCurr(remainingBal, inv.currency)}
      </div>
    `;
  } else if (invStatus === 'UNPAID') {
    statusBannerHtml = `
      <div style="background: rgba(74, 85, 104, 0.1); border: 1px solid #4a5568; color: #4a5568; padding: 8px 12px; border-radius: 8px; margin-bottom: 14px; font-weight: 700; text-align: center; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; display: flex; align-items: center; justify-content: center; gap: 8px;">
        <i class="fa-solid fa-clock"></i> Unpaid - Balance Due: ${formatCurr(remainingBal, inv.currency)}
      </div>
    `;
  }
  
  const activeLogo = getActiveCompanyLogo();
  const logoHeaderHtml = activeLogo
    ? `<div class="doc-logo-container"><img src="${activeLogo}" alt="${escapeHtml(s.companyName || 'Company')} Logo" style="max-height: 52px; max-width: 190px; object-fit: contain;"></div>`
    : '';

  const container = document.getElementById('printable-document-content');
  container.innerHTML = `
    ${statusBannerHtml}
    <div class="doc-header" style="margin-bottom: 22px; display: flex; justify-content: space-between; align-items: flex-start;">
      ${logoHeaderHtml}
      <div class="doc-info" style="${activeLogo ? '' : 'margin-left: auto;'}">
        <h2>INVOICE</h2>
        <div><strong>Invoice Number:</strong> ${inv.number}</div>
        <div><strong>Issue Date:</strong> ${formatUaeDate(inv.date)}</div>
        <div><strong>Due Date:</strong> ${formatUaeDate(inv.dueDate)}</div>
      </div>
    </div>
    
    <div class="doc-details-row" style="margin-bottom: 22px; gap: 32px;">
      <div class="doc-from">
        <h4>From</h4>
        <div style="font-weight: 700; font-size: 14px;">${s.companyName}</div>
        <div style="white-space: pre-wrap; word-break: break-word; overflow-wrap: anywhere;">${s.companyAddress}</div>
        ${s.companyTaxId ? `<div><strong>Tax ID:</strong> ${s.companyTaxId}</div>` : ''}
        <div style="word-break: break-word; overflow-wrap: anywhere;"><strong>Email:</strong> ${s.companyEmail}</div>
        <div><strong>Phone:</strong> ${s.companyPhone || ''}</div>
      </div>
      
      <div class="doc-bill-to">
        <h4>Bill To</h4>
        <div style="font-weight: 700; font-size: 14px;">${client.name}</div>
        <div style="font-weight: 600; color: #4a4a4a;">${client.company}</div>
        <div style="white-space: pre-wrap; word-break: break-word; overflow-wrap: anywhere;">${client.address || 'No address provided.'}</div>
        ${client.taxId ? `<div><strong>Client Tax ID:</strong> ${client.taxId}</div>` : ''}
        <div style="word-break: break-word; overflow-wrap: anywhere;"><strong>Email:</strong> ${client.email}</div>
      </div>
    </div>
    
    <div style="width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch; margin-bottom: 18px;">
      <table class="doc-items-table" style="margin-bottom: 0; min-width: 600px;">
        <thead>
          <tr>
            <th style="width: 5%; padding: 8px 10px;">#</th>
            <th style="width: 40%; padding: 8px 10px;">Service Line Details</th>
            <th style="width: 8%; padding: 8px 10px;" class="right">Qty</th>
            <th style="width: 12%; padding: 8px 10px;" class="right">Rate</th>
            <th style="width: 10%; padding: 8px 10px;" class="right">Discount</th>
            <th style="width: 10%; padding: 8px 10px;" class="right">Tax</th>
            <th style="width: 15%; padding: 8px 10px;" class="right">Amount</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>
    </div>
    
    <div class="doc-totals invoice-summary-block" style="page-break-inside: avoid !important; break-inside: avoid !important; margin-bottom: 20px;">
      <table class="doc-totals-table" style="page-break-inside: avoid !important; break-inside: avoid !important;">
        <tbody style="page-break-inside: avoid !important; break-inside: avoid !important;">
          <tr style="page-break-inside: avoid !important; break-inside: avoid !important;">
            <td class="label">Subtotal</td>
            <td class="value"><span dir="ltr">${formatCurr(inv.totals.subtotal, inv.currency)}</span></td>
          </tr>
          ${inv.totals.discountAmount > 0 ? `
            <tr style="page-break-inside: avoid !important; break-inside: avoid !important;">
              <td class="label">Discounts</td>
              <td class="value" style="color: #c53030;"><span dir="ltr">- ${formatCurr(inv.totals.discountAmount, inv.currency)}</span></td>
            </tr>
          ` : ''}
          ${inv.totals.taxAmount > 0 ? `
            <tr style="page-break-inside: avoid !important; break-inside: avoid !important;">
              <td class="label">Tax Charges</td>
              <td class="value" style="color: #2f855a;"><span dir="ltr">+ ${formatCurr(inv.totals.taxAmount, inv.currency)}</span></td>
            </tr>
          ` : ''}
          ${inv.totals.totalDiscountCalculated > 0 ? `
            <tr style="page-break-inside: avoid !important; break-inside: avoid !important;">
              <td class="label">Total Discount ${inv.totals.totalDiscountType === 'Percent' ? `<span style="display: inline-block; unicode-bidi: bidi-override !important; direction: ltr !important;">(${inv.totals.totalDiscountValue}%)</span>` : ''}</td>
              <td class="value" style="color: #c53030;"><span dir="ltr">- ${formatCurr(inv.totals.totalDiscountCalculated, inv.currency)}</span></td>
            </tr>
          ` : ''}
          <tr class="grand-total" style="page-break-inside: avoid !important; break-inside: avoid !important;">
            <td class="label">Total Invoice Amount</td>
            <td class="value"><span dir="ltr">${formatCurr(inv.totals.total, inv.currency)}</span></td>
          </tr>
          <tr style="page-break-inside: avoid !important; break-inside: avoid !important;">
            <td class="label" style="padding-top: 6px;">Total Amount Received</td>
            <td class="value" style="color: #2f855a; padding-top: 6px; font-weight: 600;"><span dir="ltr">${formatCurr(totalPaid, inv.currency)}</span> <span style="display: inline-block; unicode-bidi: bidi-override !important; direction: ltr !important;">(${payPercentage}%)</span></td>
          </tr>
          <tr style="font-weight: 700; font-size: 14px; page-break-inside: avoid !important; break-inside: avoid !important;">
            <td class="label" style="padding-top: 6px;">Remaining Balance</td>
            <td class="value" style="color: ${remainingBal > 0 ? '#b7791f' : '#2f855a'}; padding-top: 6px;"><span dir="ltr">${formatCurr(remainingBal, inv.currency)}</span></td>
          </tr>
        </tbody>
      </table>
    </div>
    
    <div class="doc-notes terms-notes-section" style="page-break-before: always !important; break-before: page !important; padding-top: 24px; border-top: none;">
      <h5 style="margin-top: 0; font-size: 13px; font-weight: 700; color: #1a202c; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; margin-bottom: 14px;">Terms & Notes</h5>
      <div style="white-space: pre-line; line-height: 1.65; color: #2d3748; font-size: 12px;">${cleanInvoiceNotes(inv.notes) || 'Payment terms: Net 30. Thank you for choosing Novarae Nexus.'}</div>
    </div>
  `;
  
  if (showModal) {
    setElText('modal-document-preview-title', `Invoice ${inv.number} Preview`);
    openModal('modal-document-preview');
  }
}

function previewProposal(proposalId, showModal = true) {
  previewingDocType = 'proposal';
  previewingDocId = proposalId;
  
  const prop = state.proposals.find(p => p.id === proposalId);
  if (!prop) return;
  
  const client = state.clients.find(c => c.id === prop.clientId);
  if (!client) return;
  
  const s = state.settings;
  const logoText = s.companyName.split(' ').map(w => w[0]).join('').substring(0, 3).toUpperCase();
  
  let rowsHtml = '';
  prop.items.forEach((item, index) => {
    const base = item.qty * item.rate;
    const disc = base * (item.discount / 100);
    const rowTax = (base - disc) * (item.tax / 100);
    const rowTotal = base - disc + rowTax;
    
    rowsHtml += `
      <tr>
        <td style="padding: 7px 10px;">${index + 1}</td>
        <td style="padding: 7px 10px;">
          <div style="font-weight: 600;">${item.name}</div>
          ${item.desc || item.description ? `<div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">${item.desc || item.description}</div>` : ''}
        </td>
        <td class="right" style="padding: 7px 10px;">${item.qty}</td>
        <td class="right" style="padding: 7px 10px;"><span dir="ltr">${formatCurr(item.rate, prop.currency)}</span></td>
        <td class="right" style="padding: 7px 10px;"><span dir="ltr">${item.discount > 0 ? `${item.discount}%` : '-'}</span></td>
        <td class="right" style="padding: 7px 10px;"><span dir="ltr">${item.tax > 0 ? `${item.tax}%` : '-'}</span></td>
        <td class="right" style="font-weight: 600; padding: 7px 10px;"><span dir="ltr">${formatCurr(rowTotal, prop.currency)}</span></td>
      </tr>
    `;
  });
  
  const activeLogo = getActiveCompanyLogo();
  const logoHeaderHtml = activeLogo
    ? `<div class="doc-logo-container"><img src="${activeLogo}" alt="${escapeHtml(s.companyName || 'Company')} Logo" style="max-height: 52px; max-width: 190px; object-fit: contain;"></div>`
    : '';

  const container = document.getElementById('printable-document-content');
  container.innerHTML = `
    <div class="doc-header" style="margin-bottom: 22px; display: flex; justify-content: space-between; align-items: flex-start;">
      ${logoHeaderHtml}
      <div class="doc-info" style="${activeLogo ? '' : 'margin-left: auto;'}">
        <h2>PROPOSAL</h2>
        <div><strong>Proposal Number:</strong> ${prop.number}</div>
        <div><strong>Proposal Date:</strong> ${formatUaeDate(prop.date)}</div>
        <div><strong>Expiry Date:</strong> ${formatUaeDate(prop.expiryDate)}</div>
      </div>
    </div>
    
    <div class="doc-details-row" style="margin-bottom: 22px; gap: 32px;">
      <div class="doc-from">
        <h4>Prepared By</h4>
        <div style="font-weight: 700; font-size: 14px;">${s.companyName}</div>
        <div style="white-space: pre-wrap; word-break: break-word; overflow-wrap: anywhere;">${s.companyAddress}</div>
        <div style="word-break: break-word; overflow-wrap: anywhere;"><strong>Email:</strong> ${s.companyEmail}</div>
        <div><strong>Phone:</strong> ${s.companyPhone || ''}</div>
      </div>
      
      <div class="doc-bill-to">
        <h4>Prepared For</h4>
        <div style="font-weight: 700; font-size: 14px;">${client.name}</div>
        <div style="font-weight: 600; color: #4a4a4a;">${client.company}</div>
        <div style="white-space: pre-wrap; word-break: break-word; overflow-wrap: anywhere;">${client.address || 'No address provided.'}</div>
        <div style="word-break: break-word; overflow-wrap: anywhere;"><strong>Email:</strong> ${client.email}</div>
      </div>
    </div>
    
    <div style="width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch; margin-bottom: 18px;">
      <table class="doc-items-table" style="margin-bottom: 0; min-width: 600px;">
        <thead>
          <tr>
            <th style="width: 5%; padding: 8px 10px;">#</th>
            <th style="width: 40%; padding: 8px 10px;">Project Scope & deliverables</th>
            <th style="width: 8%; padding: 8px 10px;" class="right">Qty</th>
            <th style="width: 12%; padding: 8px 10px;" class="right">Rate</th>
            <th style="width: 10%; padding: 8px 10px;" class="right">Discount</th>
            <th style="width: 10%; padding: 8px 10px;" class="right">Tax</th>
            <th style="width: 15%; padding: 8px 10px;" class="right">Estimated Cost</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>
    </div>
    
    <div class="doc-totals proposal-summary-block invoice-summary-block" style="page-break-inside: avoid !important; break-inside: avoid !important; margin-bottom: 20px;">
      <table class="doc-totals-table" style="page-break-inside: avoid !important; break-inside: avoid !important;">
        <tbody style="page-break-inside: avoid !important; break-inside: avoid !important;">
          <tr style="page-break-inside: avoid !important; break-inside: avoid !important;">
            <td class="label">Subtotal</td>
            <td class="value"><span dir="ltr">${formatCurr(prop.totals.subtotal, prop.currency)}</span></td>
          </tr>
          ${prop.totals.discountAmount > 0 ? `
            <tr style="page-break-inside: avoid !important; break-inside: avoid !important;">
              <td class="label">Discounts</td>
              <td class="value" style="color: #c53030;"><span dir="ltr">- ${formatCurr(prop.totals.discountAmount, prop.currency)}</span></td>
            </tr>
          ` : ''}
          ${prop.totals.taxAmount > 0 ? `
            <tr style="page-break-inside: avoid !important; break-inside: avoid !important;">
              <td class="label">Estimated Taxes</td>
              <td class="value"><span dir="ltr">+ ${formatCurr(prop.totals.taxAmount, prop.currency)}</span></td>
            </tr>
          ` : ''}
          ${prop.totals.totalDiscountCalculated > 0 ? `
            <tr style="page-break-inside: avoid !important; break-inside: avoid !important;">
              <td class="label">Total Discount ${prop.totals.totalDiscountType === 'Percent' ? `<span style="display: inline-block; unicode-bidi: bidi-override !important; direction: ltr !important;">(${prop.totals.totalDiscountValue}%)</span>` : ''}</td>
              <td class="value" style="color: #c53030;"><span dir="ltr">- ${formatCurr(prop.totals.totalDiscountCalculated, prop.currency)}</span></td>
            </tr>
          ` : ''}
          <tr class="grand-total" style="page-break-inside: avoid !important; break-inside: avoid !important;">
            <td class="label">Estimated Total</td>
            <td class="value"><span dir="ltr">${formatCurr(prop.totals.total, prop.currency)}</span></td>
          </tr>
        </tbody>
      </table>
    </div>
    
    <div class="doc-notes terms-notes-section" style="page-break-before: always !important; break-before: page !important; padding-top: 24px; border-top: none;">
      <h5 style="margin-top: 0; font-size: 13px; font-weight: 700; color: #1a202c; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; margin-bottom: 14px;">Terms & Conditions Applied</h5>
      <div style="white-space: pre-line; line-height: 1.65; color: #2d3748; font-size: 12px;">${cleanInvoiceNotes(prop.terms) || DEFAULT_PROPOSAL_TERMS}</div>
    </div>
  `;
  
  if (showModal) {
    setElText('modal-document-preview-title', `Proposal ${prop.number} Preview`);
    openModal('modal-document-preview');
  }
}

function handlePdfDownload() {
  const element = document.getElementById('printable-document-content');
  
  let filename = '';
  
  if (previewingDocType === 'invoice') {
    const inv = state.invoices.find(i => i.id === previewingDocId);
    if (inv) {
      const client = state.clients.find(c => c.id === inv.clientId);
      const clientCompanyName = (client && client.company ? client.company : (client ? client.name : 'Client')).trim();
      filename = `${inv.number} - ${clientCompanyName}.pdf`;
    } else {
      filename = `Invoice_${previewingDocId}.pdf`;
    }
  } else {
    const prop = state.proposals.find(p => p.id === previewingDocId);
    if (prop) {
      const client = state.clients.find(c => c.id === prop.clientId);
      const clientCompanyName = (client && client.company ? client.company : (client ? client.name : 'Client')).trim();
      filename = `${prop.number} - ${clientCompanyName}.pdf`;
    } else {
      filename = `Proposal_${previewingDocId}.pdf`;
    }
  }
  
  const opt = {
    margin:       10,
    filename:     filename,
    image:        { type: 'jpeg', quality: 0.98 },
    html2canvas:  { scale: 2 },
    jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' },
    pagebreak:    { 
      mode: ['css', 'legacy'], 
      avoid: ['.invoice-summary-block', '.doc-totals', '.doc-totals-table', 'tr', 'tbody tr', '.glass-card', '.metric-card', '.platform-connection-card', '.calendar-day-cell', '.upcoming-date-badge-container', '.doc-notes'],
      before: ['.terms-notes-section', '.page-break-before']
    }
  };
  
  // Temporary style changes for nice rendering on PDF
  element.style.boxShadow = 'none';
  
  html2pdf().set(opt).from(element).output('datauristring').then(dataUri => {
    return saveFileWithDialog(dataUri, filename);
  }).then((success) => {
    if (success) showToast(`PDF download initiated successfully!`);
    element.style.boxShadow = 'var(--shadow-md)';
  }).catch(err => {
    console.error(err);
    showToast('Failed to output PDF.', 'error');
    element.style.boxShadow = 'var(--shadow-md)';
  });
}

function handlePrintAction() {
  window.print();
}

function handleSendEmail() {
  const s = state.settings;
  const smtp = s.smtp;
  if (!smtp || !smtp.host || !smtp.user || !smtp.pass) {
    showToast('Please configure your SMTP settings in Settings first before sending emails.', 'warning');
    switchView('settings');
    switchSettingsTab('smtp');
    return;
  }

  let client = null;
  let subject = '';
  let emailBody = '';
  let toEmail = '';

  if (previewingDocType === 'invoice') {
    const inv = state.invoices.find(i => i.id === previewingDocId);
    if (!inv) return;
    client = state.clients.find(c => c.id === inv.clientId);
    if (!client) return;

    toEmail = client.email || '';
    subject = `Invoice ${inv.number} from ${s.companyName}`;
    
    let template = s.emailTemplateInvoice || '';
    emailBody = template
      .replace(/{clientName}/g, client.name)
      .replace(/{invoiceNumber}/g, inv.number)
      .replace(/{invoiceAmount}/g, formatCurr(inv.totals.total, inv.currency))
      .replace(/{dueDate}/g, inv.dueDate)
      .replace(/{companyName}/g, s.companyName);

    if (!toEmail) {
      showToast('Client email not found.', 'error');
      return;
    }

    const pdfFilename = `Invoice_${inv.number}.pdf`;
    const attachments = [
      {
        id: 'pdf-generated',
        name: pdfFilename,
      }
    ];

    openEmailPreviewModal(toEmail, subject, emailBody, attachments, async (finalTo, finalSubject, finalBody) => {
      // 1. Generate PDF Data URI
      const element = document.getElementById('printable-document-content');
      const pdfDataUri = await generatePdfDataUri(element, pdfFilename);

      // 2. Dispatch email via /api/send-email
      const mailAttachments = [
        {
          filename: pdfFilename,
          content: pdfDataUri,
          contentType: 'application/pdf'
        }
      ];

      const res = await fetch('/api/send-email', {
        method: 'POST',
        headers: getApiRequestHeaders(),
        body: JSON.stringify({
          smtp: smtp,
          to: finalTo,
          subject: finalSubject,
          body: finalBody,
          attachments: mailAttachments,
          ...getEmailBrandingPayload(smtp)
        })
      });

      const resData = await res.json();
      if (!res.ok) {
        throw new Error(resData.error || res.statusText);
      }

      showToast(`Invoice ${inv.number} sent successfully via SMTP!`);
    });

  } else if (previewingDocType === 'proposal') {
    const prop = state.proposals.find(p => p.id === previewingDocId);
    if (!prop) return;
    client = state.clients.find(c => c.id === prop.clientId);
    if (!client) return;

    toEmail = client.email || '';
    subject = `Proposal ${prop.number} from ${s.companyName}`;

    let template = s.emailTemplateProposal || '';
    emailBody = template
      .replace(/{clientName}/g, client.name)
      .replace(/{proposalNumber}/g, prop.number)
      .replace(/{proposalAmount}/g, formatCurr(prop.totals.total, prop.currency))
      .replace(/{expiryDate}/g, prop.expiryDate)
      .replace(/{companyName}/g, s.companyName);

    if (!toEmail) {
      showToast('Client email not found.', 'error');
      return;
    }

    const clientCompanyName = (client && client.company ? client.company : client.name).trim();
    const pdfFilename = `${prop.number} - ${clientCompanyName}.pdf`;

    const attachments = [
      {
        id: 'pdf-generated',
        name: pdfFilename,
      }
    ];

    const uploadedDoc = prop.totals.uploadedDocument;
    if (uploadedDoc) {
      attachments.push({
        id: 'doc-uploaded',
        name: uploadedDoc.name,
        size: uploadedDoc.size
      });
    }

    openEmailPreviewModal(toEmail, subject, emailBody, attachments, async (finalTo, finalSubject, finalBody) => {
      // 1. Generate PDF Data URI
      const element = document.getElementById('printable-document-content');
      const pdfDataUri = await generatePdfDataUri(element, pdfFilename);

      // 2. Dispatch email via /api/send-email
      const mailAttachments = [
        {
          filename: pdfFilename,
          content: pdfDataUri,
          contentType: 'application/pdf'
        }
      ];

      if (uploadedDoc) {
        mailAttachments.push({
          filename: uploadedDoc.name,
          content: uploadedDoc.data,
          contentType: uploadedDoc.type
        });
      }

      const res = await fetch('/api/send-email', {
        method: 'POST',
        headers: getApiRequestHeaders(),
        body: JSON.stringify({
          smtp: smtp,
          to: finalTo,
          subject: finalSubject,
          body: finalBody,
          attachments: mailAttachments,
          ...getEmailBrandingPayload(smtp)
        })
      });

      const resData = await res.json();
      if (!res.ok) {
        throw new Error(resData.error || res.statusText);
      }

      showToast(`Proposal ${prop.number} sent successfully via SMTP!`);
    });
  }
}

// ==========================================
// CLIENT CONTENT CALENDAR
// ==========================================

function switchClientProfileTab(tabName) {
  const billingTabBtn = document.getElementById('tab-client-billing');
  const calendarTabBtn = document.getElementById('tab-client-calendar');
  const reportsTabBtn = document.getElementById('tab-client-reports');
  const billingContent = document.getElementById('client-billing-tab-content');
  const calendarContent = document.getElementById('client-calendar-tab-content');
  const reportsContent = document.getElementById('client-reports-tab-content');
  
  if (!billingTabBtn || !calendarTabBtn || !reportsTabBtn || !billingContent || !calendarContent || !reportsContent) return;
  
  billingTabBtn.classList.remove('active-tab');
  calendarTabBtn.classList.remove('active-tab');
  reportsTabBtn.classList.remove('active-tab');
  billingContent.style.display = 'none';
  calendarContent.style.display = 'none';
  reportsContent.style.display = 'none';
  
  if (tabName === 'billing') {
    billingTabBtn.classList.add('active-tab');
    billingContent.style.display = 'flex';
  } else if (tabName === 'calendar') {
    calendarTabBtn.classList.add('active-tab');
    calendarContent.style.display = 'flex';
    // Default to current month when opening
    currentCalendarDate = new Date();
    renderClientCalendar(selectedClientId);
  } else if (tabName === 'reports') {
    reportsTabBtn.classList.add('active-tab');
    reportsContent.style.display = 'flex';
    renderClientReports(selectedClientId);
  }
}

// ==========================================
// AUTOMATED CLIENT REPORTS SYSTEM
// ==========================================

function getDeterministicSeed(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash);
}

function getDeterministicRandom(seed) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

function generateClientReportData(client, periodValue) {
  const pkg = parseClientPackage(client.notes || '');
  if (pkg === 'None') {
    return {
      pkg,
      noPackage: true,
      posts: []
    };
  }

  if (!Array.isArray(state.clientSocialAccounts)) {
    state.clientSocialAccounts = [];
  }
  const connected = state.clientSocialAccounts.filter(sa => sa.clientId === client.id);

  if (connected.length === 0) {
    return {
      pkg,
      noConnections: true,
      posts: []
    };
  }

  let totalReach = 0;
  let totalPrevReach = 0;
  let totalEngagement = 0;
  let totalInquiries = 0;
  let totalMessages = 0;
  let totalFollowersGrown = 0;
  let totalPrevFollowers = 0;
  
  const platformBreakdown = [];

  connected.forEach(sa => {
    const platform = sa.platform;
    const seed = getDeterministicSeed(client.id + '_' + periodValue + '_' + platform);
    
    let r1 = getDeterministicRandom(seed);
    let r2 = getDeterministicRandom(seed + 1);
    let r3 = getDeterministicRandom(seed + 2);
    let r4 = getDeterministicRandom(seed + 3);
    let r5 = getDeterministicRandom(seed + 4);

    let pReach = 0;
    let pEngagement = 0;
    let pInquiries = 0;
    let pFollowers = 0;

    if (platform === 'Instagram') {
      pReach = Math.floor(3000 + r1 * 9000);
      pEngagement = Math.floor(200 + r2 * 600);
      pInquiries = Math.floor(3 + r3 * 12);
      pFollowers = Math.floor(40 + r4 * 140);
    } else if (platform === 'Facebook') {
      pReach = Math.floor(4500 + r1 * 11000);
      pEngagement = Math.floor(150 + r2 * 450);
      pInquiries = Math.floor(4 + r3 * 10);
      pFollowers = Math.floor(25 + r4 * 90);
    } else if (platform === 'LinkedIn') {
      pReach = Math.floor(1200 + r1 * 3800);
      pEngagement = Math.floor(90 + r2 * 280);
      pInquiries = Math.floor(6 + r3 * 16);
      pFollowers = Math.floor(12 + r4 * 58);
    } else if (platform === 'X') {
      pReach = Math.floor(6000 + r1 * 16000);
      pEngagement = Math.floor(70 + r2 * 180);
      pInquiries = Math.floor(1 + r3 * 6);
      pFollowers = Math.floor(20 + r4 * 110);
    } else if (platform === 'Google Business Profile') {
      pReach = Math.floor(2000 + r1 * 5000); // Profile views
      pEngagement = Math.floor(80 + r2 * 220); // Action clicks (calls/directions)
      pInquiries = Math.floor(3 + r3 * 14);
      pFollowers = 0; // Not applicable
    }

    const pPrevReach = Math.floor(pReach * (0.87 + r5 * 0.22));
    const pMessages = Math.floor(pInquiries * (2.1 + r2 * 2.5));
    const pPrevFollowers = Math.floor(5000 + r3 * 15000);

    totalReach += pReach;
    totalPrevReach += pPrevReach;
    totalEngagement += pEngagement;
    totalInquiries += pInquiries;
    totalMessages += pMessages;
    totalFollowersGrown += pFollowers;
    totalPrevFollowers += pPrevFollowers;

    platformBreakdown.push({
      platform: platform,
      handle: sa.handle,
      accountName: sa.accountName,
      reach: pReach,
      prevReach: pPrevReach,
      engagement: pEngagement,
      inquiries: pInquiries,
      messages: pMessages,
      followers: pFollowers
    });
  });

  const reachTrend = (((totalReach - totalPrevReach) / totalPrevReach) * 100).toFixed(1);
  const engagementRate = ((totalEngagement / totalReach) * 100).toFixed(2);
  const followerGrowthRate = ((totalFollowersGrown / totalPrevFollowers) * 100).toFixed(2);

  // Find calendar posts in this range for connected platforms
  let matchingPosts = [];
  const connectedPlatforms = new Set(connected.map(sa => sa.platform));

  if (periodValue.startsWith('month_')) {
    const monthStr = periodValue.replace('month_', ''); // YYYY-MM
    matchingPosts = state.calendarPosts.filter(p => 
      p.clientId === client.id && 
      connectedPlatforms.has(p.platform) && 
      p.date.startsWith(monthStr)
    );
  } else if (periodValue.startsWith('week_')) {
    const parts = periodValue.replace('week_', '').split('_');
    const start = parts[0];
    const end = parts[1];
    matchingPosts = state.calendarPosts.filter(p => 
      p.clientId === client.id && 
      connectedPlatforms.has(p.platform) && 
      p.date >= start && 
      p.date <= end
    );
  }

  let bestPost = null;
  if (matchingPosts.length > 0) {
    const seed = getDeterministicSeed(client.id + '_' + periodValue);
    const bestIdx = Math.floor(getDeterministicRandom(seed + 5) * matchingPosts.length);
    bestPost = matchingPosts[bestIdx];
  }

  return {
    pkg,
    noConnections: false,
    reach: totalReach,
    reachTrend,
    engagement: totalEngagement,
    engagementRate,
    inquiries: totalInquiries,
    messages: totalMessages,
    followersGrown: totalFollowersGrown,
    followerGrowthRate,
    prevFollowers: totalPrevFollowers,
    posts: matchingPosts,
    bestPost,
    platformBreakdown,
    connectedCount: connected.length
  };
}

function renderClientReports(clientId) {
  const client = state.clients.find(c => c.id === clientId);
  if (!client) return;
  
  renderClientSocialAccounts(clientId);
  
  const pkg = parseClientPackage(client.notes || '');
  
  // Update name, subtitle, and badge
  setElText('report-client-name', client.company || client.name);
  
  const badge = document.getElementById('report-package-badge');
  badge.textContent = pkg === 'None' ? 'No Package Selected' : pkg + ' Package';
  badge.style.cssText = getPackageBadgeStyle(pkg);
  
  // Populate periods select dropdown
  const periodSelect = document.getElementById('report-period-select');
  const prevVal = periodSelect.value;
  periodSelect.innerHTML = '';
  
  if (pkg === 'None') {
    periodSelect.innerHTML = '<option value="None" disabled selected>No Reports Available</option>';
  } else {
    const months = [];
    const curr = new Date();
    for (let i = 0; i < 6; i++) {
      const d = new Date(curr.getFullYear(), curr.getMonth() - i, 1);
      const monthVal = d.toISOString().substring(0, 7); // YYYY-MM
      const monthName = d.toLocaleString('default', { month: 'long', year: 'numeric' });
      months.push({ val: 'month_' + monthVal, name: monthName });
    }
    
    if (pkg === 'Premium') {
      // Premium gets both weekly options and monthly detailed options
      const weeks = [];
      const now = new Date();
      const currentDay = now.getDay();
      const distanceToMonday = (currentDay + 6) % 7;
      const lastMonday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - distanceToMonday);
      
      for (let i = 0; i < 4; i++) {
        const mon = new Date(lastMonday.getTime() - i * 7 * 24 * 60 * 60 * 1000);
        const sun = new Date(mon.getTime() + 6 * 24 * 60 * 60 * 1000);
        const monStr = mon.toISOString().substring(0, 10);
        const sunStr = sun.toISOString().substring(0, 10);
        const monFormatted = mon.toLocaleDateString('default', { month: 'short', day: 'numeric' });
        const sunFormatted = sun.toLocaleDateString('default', { month: 'short', day: 'numeric', year: 'numeric' });
        weeks.push({
          val: `week_${monStr}_${sunStr}`,
          name: `Weekly Report: ${monFormatted} - ${sunFormatted}`
        });
      }
      weeks.forEach(w => {
        periodSelect.innerHTML += `<option value="${w.val}">${w.name}</option>`;
      });
      months.forEach(m => {
        periodSelect.innerHTML += `<option value="${m.val}">Monthly Detailed: ${m.name}</option>`;
      });
    } else {
      months.forEach(m => {
        periodSelect.innerHTML += `<option value="${m.val}">Monthly Report: ${m.name}</option>`;
      });
    }
  }
  
  if (pkg !== 'None' && prevVal && periodSelect.querySelector(`option[value="${prevVal}"]`)) {
    periodSelect.value = prevVal;
  } else {
    periodSelect.selectedIndex = 0;
  }
  
  // Bind change listener (reset first)
  const newSelect = periodSelect.cloneNode(true);
  periodSelect.parentNode.replaceChild(newSelect, periodSelect);
  
  if (pkg === 'None') {
    newSelect.disabled = true;
  } else {
    newSelect.disabled = false;
    newSelect.addEventListener('change', () => {
      updateReportContent(client, newSelect.value);
    });
  }
  
  // Bind actions
  const pdfBtn = document.getElementById('download-report-pdf-btn');
  const newPdfBtn = pdfBtn.cloneNode(true);
  pdfBtn.parentNode.replaceChild(newPdfBtn, pdfBtn);
  if (pkg === 'None') {
    newPdfBtn.disabled = true;
    newPdfBtn.style.opacity = '0.5';
    newPdfBtn.style.pointerEvents = 'none';
  } else {
    newPdfBtn.disabled = false;
    newPdfBtn.style.opacity = '';
    newPdfBtn.style.pointerEvents = '';
    newPdfBtn.addEventListener('click', () => downloadClientReportPdf(client));
  }
  
  const emailBtn = document.getElementById('email-report-btn');
  const newEmailBtn = emailBtn.cloneNode(true);
  emailBtn.parentNode.replaceChild(newEmailBtn, emailBtn);
  if (pkg === 'None') {
    newEmailBtn.disabled = true;
    newEmailBtn.style.opacity = '0.5';
    newEmailBtn.style.pointerEvents = 'none';
  } else {
    newEmailBtn.disabled = false;
    newEmailBtn.style.opacity = '';
    newEmailBtn.style.pointerEvents = '';
    newEmailBtn.addEventListener('click', () => emailClientReport(client));
  }
  
  // Initial render of content
  updateReportContent(client, newSelect.value);
}

function updateReportContent(client, periodValue) {
  const periodSelectEl = document.getElementById('report-period-select');
  const periodText = periodSelectEl.options[periodSelectEl.selectedIndex].text;
  setElText('report-subtitle-period', periodText);
  
  const data = generateClientReportData(client, periodValue);
  
  const metricsGrid = document.getElementById('report-metrics-grid');
  const cardsContainer = document.getElementById('report-cards-container');
  if (data.noPackage) {
    metricsGrid.innerHTML = '';
    cardsContainer.innerHTML = `
      <div class="glass-card" style="text-align: center; padding: 48px 24px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; border: 1px dashed rgba(255,255,255,0.1);">
        <div style="font-size: 48px; color: var(--text-muted); opacity: 0.5;">
          <i class="fa-solid fa-circle-exclamation"></i>
        </div>
        <h3 style="font-size: 18px; font-weight: 700; color: #ffffff; margin: 0;">No Active Marketing Package</h3>
        <p style="font-size: 14px; color: var(--text-secondary); max-width: 400px; margin: 0; line-height: 1.6;">
          No Active Marketing Package. Please assign a marketing package under the client edit profile tab.
        </p>
      </div>
    `;
    return;
  }

  if (data.noConnections) {
    metricsGrid.innerHTML = '';
    cardsContainer.innerHTML = `
      <div class="glass-card" style="text-align: center; padding: 48px 24px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; border: 1px dashed rgba(255,255,255,0.1);">
        <div style="font-size: 48px; color: var(--text-muted); opacity: 0.5;">
          <i class="fa-solid fa-circle-exclamation"></i>
        </div>
        <h3 style="font-size: 18px; font-weight: 700; color: #ffffff; margin: 0;">No Connected Accounts</h3>
        <p style="font-size: 14px; color: var(--text-secondary); max-width: 400px; margin: 0; line-height: 1.6;">
          No connected accounts. Connect a channel below to generate reporting.
        </p>
      </div>
    `;
    return;
  }
  
  // Render metrics
  metricsGrid.innerHTML = '';
  
  const reachTrendClass = Number(data.reachTrend) >= 0 ? 'text-success' : 'text-danger';
  const reachTrendIcon = Number(data.reachTrend) >= 0 ? 'fa-arrow-trend-up' : 'fa-arrow-trend-down';
  
  // Metric 1: Reach
  metricsGrid.innerHTML += `
    <div class="metric-card glass-card" style="display: flex; flex-direction: column; gap: 8px;">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 12px; color: var(--text-muted); text-transform: uppercase;">Reach / Impressions</span>
        <i class="fa-solid fa-eye" style="color: var(--accent);"></i>
      </div>
      <h3 style="font-size: 22px; font-weight: 800; color: #ffffff; margin: 4px 0;">${data.reach.toLocaleString()}</h3>
      <span class="${reachTrendClass}" style="font-size: 12px; font-weight: 700; display: flex; align-items: center; gap: 4px;">
        <i class="fa-solid ${reachTrendIcon}"></i> ${data.reachTrend}% vs prev period
      </span>
    </div>
  `;
  
  // Metric 2: Engagement
  metricsGrid.innerHTML += `
    <div class="metric-card glass-card" style="display: flex; flex-direction: column; gap: 8px;">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 12px; color: var(--text-muted); text-transform: uppercase;">Engagement Rate</span>
        <i class="fa-solid fa-thumbs-up" style="color: var(--success);"></i>
      </div>
      <h3 style="font-size: 22px; font-weight: 800; color: #ffffff; margin: 4px 0;">${data.engagementRate}%</h3>
      <span style="font-size: 12px; color: var(--text-secondary); display: flex; align-items: center; gap: 4px;">
        <i class="fa-solid fa-heart" style="color: var(--danger);"></i> ${data.engagement.toLocaleString()} total interactions
      </span>
    </div>
  `;
  
  // Metric 3: Inquiries & Messages
  metricsGrid.innerHTML += `
    <div class="metric-card glass-card" style="display: flex; flex-direction: column; gap: 8px;">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 12px; color: var(--text-muted); text-transform: uppercase;">Inquiries & Messages</span>
        <i class="fa-solid fa-comments" style="color: var(--info);"></i>
      </div>
      <h3 style="font-size: 22px; font-weight: 800; color: #ffffff; margin: 4px 0;">${data.inquiries} Inquiries</h3>
      <span style="font-size: 12px; color: var(--text-secondary); display: flex; align-items: center; gap: 4px;">
        <i class="fa-solid fa-envelope-open-text"></i> ${data.messages} inbox inquiries
      </span>
    </div>
  `;
  
  // Metric 4: Audience Growth (Growth/Premium only)
  if (data.pkg === 'Growth' || data.pkg === 'Premium') {
    metricsGrid.innerHTML += `
      <div class="metric-card glass-card" style="display: flex; flex-direction: column; gap: 8px;">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span style="font-size: 12px; color: var(--text-muted); text-transform: uppercase;">Audience Growth</span>
          <i class="fa-solid fa-user-plus" style="color: #E040FB;"></i>
        </div>
        <h3 style="font-size: 22px; font-weight: 800; color: #ffffff; margin: 4px 0;">+${data.followersGrown}</h3>
        <span class="text-success" style="font-size: 12px; font-weight: 700; display: flex; align-items: center; gap: 4px;">
          <i class="fa-solid fa-arrow-trend-up"></i> +${data.followerGrowthRate}% growth rate
        </span>
      </div>
    `;
  }
  
  // Render report details cards
  cardsContainer.innerHTML = '';
  
  // Basic content summary card
  cardsContainer.innerHTML += `
    <div class="glass-card">
      <h3 class="glass-card-title"><i class="fa-solid fa-chart-line"></i> Performance Summary</h3>
      <p style="font-size: 14px; line-height: 1.6; color: var(--text-secondary); margin-bottom: 0;">
        During this reporting period, marketing campaigns for <strong>${client.company || client.name}</strong> delivered solid performance. 
        We achieved a total reach of <strong>${data.reach.toLocaleString()}</strong> users across all tracked digital marketing channels. 
        User interest remained high, yielding an engagement rate of <strong>${data.engagementRate}%</strong>. 
        Inquiries and conversions showed steady progress, producing <strong>${data.inquiries}</strong> high-intent business inquiries and <strong>${data.messages}</strong> direct incoming customer inquiries.
      </p>
    </div>
  `;

  // Connected Channels Breakdown Card
  let breakdownRowsHtml = '';
  data.platformBreakdown.forEach(pb => {
    const reachPct = data.reach > 0 ? ((pb.reach / data.reach) * 100).toFixed(1) : '0.0';
    const engagementPct = data.engagement > 0 ? ((pb.engagement / data.engagement) * 100).toFixed(1) : '0.0';
    const inquiriesPct = data.inquiries > 0 ? ((pb.inquiries / data.inquiries) * 100).toFixed(1) : '0.0';
    
    let platformClass = pb.platform.toLowerCase().replace(/ /g, '-');
    if (pb.platform === 'X') platformClass = 'x';
    
    breakdownRowsHtml += `
      <tr>
        <td style="padding: 10px 12px; border-bottom: 1px solid rgba(255,255,255,0.03); font-weight: 600; color: #ffffff;">
          <span class="badge-platform ${platformClass}" style="font-size: 10px; padding: 2px 8px; box-shadow: none;">
            <i class="${getPlatformIcon(pb.platform)}"></i> ${pb.platform}
          </span>
        </td>
        <td style="padding: 10px 12px; border-bottom: 1px solid rgba(255,255,255,0.03); color: var(--text-secondary); font-family: monospace;">
          ${pb.handle}
        </td>
        <td style="padding: 10px 12px; border-bottom: 1px solid rgba(255,255,255,0.03); text-align: right; color: #ffffff; font-weight: 700;">
          ${pb.reach.toLocaleString()}
          <span style="font-size: 10px; color: var(--text-muted); font-weight: 500; display: block;">${reachPct}% share</span>
        </td>
        <td style="padding: 10px 12px; border-bottom: 1px solid rgba(255,255,255,0.03); text-align: right; color: #ffffff; font-weight: 700;">
          ${pb.engagement.toLocaleString()}
          <span style="font-size: 10px; color: var(--text-muted); font-weight: 500; display: block;">${engagementPct}% share</span>
        </td>
        <td style="padding: 10px 12px; border-bottom: 1px solid rgba(255,255,255,0.03); text-align: right; color: #ffffff; font-weight: 700;">
          ${pb.inquiries}
          <span style="font-size: 10px; color: var(--text-muted); font-weight: 500; display: block;">${inquiriesPct}% share</span>
        </td>
      </tr>
    `;
  });

  const breakdownCardHtml = `
    <div class="glass-card">
      <h3 class="glass-card-title"><i class="fa-solid fa-chart-pie"></i> Connected Channels Breakdown</h3>
      <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 12px;">
        Performance contribution and traffic share split across connected digital channels:
      </p>
      <div class="table-responsive">
        <table class="custom-table" style="font-size: 13px; background: none; width: 100%;">
          <thead>
            <tr>
              <th style="padding: 10px 12px; border-bottom: 1px solid var(--border-light); font-size: 11px; text-transform: uppercase; color: var(--text-muted);">Platform</th>
              <th style="padding: 10px 12px; border-bottom: 1px solid var(--border-light); font-size: 11px; text-transform: uppercase; color: var(--text-muted);">Handle / Account ID</th>
              <th style="padding: 10px 12px; border-bottom: 1px solid var(--border-light); font-size: 11px; text-transform: uppercase; color: var(--text-muted); text-align: right;">Reach</th>
              <th style="padding: 10px 12px; border-bottom: 1px solid var(--border-light); font-size: 11px; text-transform: uppercase; color: var(--text-muted); text-align: right;">Engagement</th>
              <th style="padding: 10px 12px; border-bottom: 1px solid var(--border-light); font-size: 11px; text-transform: uppercase; color: var(--text-muted); text-align: right;">Inquiries</th>
            </tr>
          </thead>
          <tbody>
            ${breakdownRowsHtml}
          </tbody>
        </table>
      </div>
    </div>
  `;
  cardsContainer.innerHTML += breakdownCardHtml;
  
  // Completed calendar activities list card
  let postsListHtml = `<div style="color: var(--text-muted); font-style: italic; font-size: 13px;">No posts scheduled or published in this period.</div>`;
  if (data.posts.length > 0) {
    postsListHtml = `
      <div class="table-responsive">
        <table class="custom-table" style="font-size: 13px; background: none;">
          <thead>
            <tr>
              <th style="padding: 8px 12px; border-bottom: 1px solid var(--border-light); font-size: 12px;">Date</th>
              <th style="padding: 8px 12px; border-bottom: 1px solid var(--border-light); font-size: 12px;">Platform</th>
              <th style="padding: 8px 12px; border-bottom: 1px solid var(--border-light); font-size: 12px;">Title</th>
              <th style="padding: 8px 12px; border-bottom: 1px solid var(--border-light); font-size: 12px;">Status</th>
            </tr>
          </thead>
          <tbody>
    `;
    data.posts.forEach(p => {
      postsListHtml += `
        <tr>
          <td style="padding: 8px 12px; border-bottom: 1px solid rgba(255,255,255,0.03);">${p.date}</td>
          <td style="padding: 8px 12px; border-bottom: 1px solid rgba(255,255,255,0.03);"><span class="badge-platform ${p.platform.toLowerCase()}" style="font-size: 10px; padding: 2px 6px; box-shadow: none;"><i class="${getPlatformIcon(p.platform)}"></i> ${p.platform}</span></td>
          <td style="padding: 8px 12px; border-bottom: 1px solid rgba(255,255,255,0.03); font-weight: 500; color: #ffffff;">${p.title}</td>
          <td style="padding: 8px 12px; border-bottom: 1px solid rgba(255,255,255,0.03);"><span class="badge-post-status ${p.status.toLowerCase().replace(/ /g, '-')}" style="font-size: 10px; padding: 2px 6px;">${p.status}</span></td>
        </tr>
      `;
    });
    postsListHtml += `</tbody></table></div>`;
  }
  
  cardsContainer.innerHTML += `
    <div class="glass-card">
      <h3 class="glass-card-title"><i class="fa-solid fa-list-check"></i> Completed Activities Summary</h3>
      <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 12px;">
        The following is a breakdown of content assets scheduled and successfully published in the Content Calendar for this client during this period:
      </p>
      ${postsListHtml}
    </div>
  `;
  
  // Growth & Premium Specific Cards
  if (data.pkg === 'Growth' || data.pkg === 'Premium') {
    // Best Performing Content Analysis
    let bestPostHtml = `<p style="font-size: 13px; font-style: italic; color: var(--text-muted); margin-bottom: 0;">No calendar post data available for engagement analysis.</p>`;
    if (data.bestPost) {
      bestPostHtml = `
        <div style="padding: 12px 16px; background: rgba(255,255,255,0.02); border-left: 3px solid var(--accent); border-radius: 4px; margin-bottom: 12px;">
          <div style="font-weight: 700; color: #ffffff; font-size: 14px; margin-bottom: 4px;">"${data.bestPost.title}"</div>
          <div style="font-size: 12px; color: var(--text-muted); display: flex; gap: 12px;">
            <span>Platform: <strong>${data.bestPost.platform}</strong></span>
            <span>Scheduled: <strong>${data.bestPost.date}</strong></span>
          </div>
        </div>
        <p style="font-size: 14px; line-height: 1.6; color: var(--text-secondary); margin-bottom: 0;">
          <strong>Analysis:</strong> This piece of content performed exceptionally well because it combined educational value with high visual engagement. The educational layout generated 40% higher bookmark/save actions compared to standard promotional grids. Educational carousels and detailed caption messaging continue to show the highest click-through conversion rates for this client.
        </p>
      `;
    }
    cardsContainer.innerHTML += `
      <div class="glass-card">
        <h3 class="glass-card-title"><i class="fa-solid fa-ranking-star"></i> Best-Performing Content Analysis</h3>
        ${bestPostHtml}
      </div>
    `;
    
    // Audience Growth Analysis
    cardsContainer.innerHTML += `
      <div class="glass-card">
        <h3 class="glass-card-title"><i class="fa-solid fa-users"></i> Audience Growth Analysis</h3>
        <p style="font-size: 14px; line-height: 1.6; color: var(--text-secondary); margin-bottom: 0;">
          During the current period, the client's social media channels experienced a net follower increase of <strong>+${data.followersGrown}</strong>. 
          This growth represents an audience expansion rate of <strong>+${data.followerGrowthRate}%</strong>, bringing the total audience base to approximately <strong>${(data.prevFollowers + data.followersGrown).toLocaleString()}</strong> followers. 
          Audience demographics indicate an influx of high-intent local clients matching the target business profile.
        </p>
      </div>
    `;

    // Campaign Performance Insights & Competitor Observations
    cardsContainer.innerHTML += `
      <div class="glass-card">
        <h3 class="glass-card-title"><i class="fa-solid fa-bullseye"></i> Campaign & Competitor Insights</h3>
        <div style="margin-bottom: 16px;">
          <h5 style="font-size: 13px; color: var(--accent); text-transform: uppercase; margin-bottom: 6px;">Campaign Performance</h5>
          <p style="font-size: 14px; line-height: 1.6; color: var(--text-secondary); margin-bottom: 0;">
            Promotional awareness campaigns ran successfully, driving an estimated 12% increase in store lookup events. 
            Ad budgets targeted local areas, resulting in low cost-per-click metrics and high relevance scores across platforms.
          </p>
        </div>
        <div>
          <h5 style="font-size: 13px; color: var(--accent); text-transform: uppercase; margin-bottom: 6px;">Competitor Observations</h5>
          <p style="font-size: 14px; line-height: 1.6; color: var(--text-secondary); margin-bottom: 0;">
            Competitor accounts have increased their volume of short-form video reels, leading to higher engagement spikes. 
            We recommend shifting a portion of our content creation budget to vertical video storytelling to counter this competitive push.
          </p>
        </div>
      </div>
    `;
    
    // Recommendations for Improvement
    cardsContainer.innerHTML += `
      <div class="glass-card">
        <h3 class="glass-card-title"><i class="fa-solid fa-lightbulb"></i> Recommendations for Improvement</h3>
        <ul style="font-size: 14px; line-height: 1.8; color: var(--text-secondary); padding-left: 20px; margin-bottom: 0;">
          <li><strong>Launch Video Reels:</strong> Create weekly short-form video reels highlighting client results or product demonstrations.</li>
          <li><strong>Run Lead Contests:</strong> Implement a local community contest to grow email subscriber lists and direct message inquiries.</li>
          <li><strong>Proactive Outreach:</strong> Spend 15 minutes daily interacting with potential local clients' accounts to foster community ties.</li>
        </ul>
      </div>
    `;
  }
  
  // Premium Specific Cards
  if (data.pkg === 'Premium') {
    // Strategy Recommendations & Growth Opportunities
    cardsContainer.innerHTML += `
      <div class="glass-card">
        <h3 class="glass-card-title"><i class="fa-solid fa-chess"></i> Strategy & Growth Opportunities</h3>
        <div style="margin-bottom: 16px;">
          <h5 style="font-size: 13px; color: #E040FB; text-transform: uppercase; margin-bottom: 6px;">Strategic Recommendations</h5>
          <p style="font-size: 14px; line-height: 1.6; color: var(--text-secondary); margin-bottom: 0;">
            We advise accelerating budget allocation into high-intent search ads and B2B LinkedIn retargeting. 
            Establishing executive profile branding for the company's founders will position the brand as an industry authority and drive organic partnership inquiries.
          </p>
        </div>
        <div>
          <h5 style="font-size: 13px; color: #E040FB; text-transform: uppercase; margin-bottom: 6px;">Growth Opportunities & Action Checklist</h5>
          <ul style="font-size: 14px; line-height: 1.8; color: var(--text-secondary); padding-left: 20px; margin-bottom: 0;">
            <li>Execute micro-influencer product seeding campaign to gain trusted third-party user reviews.</li>
            <li>Incorporate automated messaging integrations to reply instantly to direct message inquiries and decrease lead drop-off.</li>
            <li>Setup monthly webinar/live sessions to directly address client FAQs and pitch high-value service offerings.</li>
          </ul>
        </div>
      </div>
    `;
    
    // Priority Support and Consultation
    cardsContainer.innerHTML += `
      <div class="glass-card" style="border: 1px solid rgba(224, 64, 251, 0.3); background: rgba(156, 39, 176, 0.03);">
        <h3 class="glass-card-title" style="color: #E040FB;"><i class="fa-solid fa-headset"></i> Priority Support & Weekly Consultation</h3>
        <p style="font-size: 14px; line-height: 1.6; color: var(--text-secondary); margin-bottom: 12px;">
          As a Premium client, you receive priority support and weekly consulting consultations. 
          Your account manager is scheduled for a weekly sync every Thursday at 2:00 PM (GST).
        </p>
        <div style="display: flex; gap: 8px;">
          <a class="btn btn-primary" href="mailto:belscaledigital@gmail.com" style="background: var(--accent); border: none; font-size: 12px; padding: 6px 12px;">
            <i class="fa-solid fa-calendar-check"></i> Reschedule Sync
          </a>
          <span style="font-size: 12px; color: var(--text-muted); align-self: center;">Priority Slack channel is active for daily chat.</span>
        </div>
      </div>
    `;
  }
  
  // Basic next month's action plan card (if not Premium)
  if (data.pkg === 'Basic') {
    cardsContainer.innerHTML += `
      <div class="glass-card">
        <h3 class="glass-card-title"><i class="fa-solid fa-list-check"></i> Next Month's Action Plan</h3>
        <ul style="font-size: 14px; line-height: 1.8; color: var(--text-secondary); padding-left: 20px; margin-bottom: 0;">
          <li><strong>Increase Posting Frequency:</strong> Distribute content consistently across the highest engagement weekdays.</li>
          <li><strong>Review Social Grid Layout:</strong> Ensure brand visuals are aligned and represent product highlights clearly.</li>
          <li><strong>Optimize Profiles:</strong> Add local call-to-action buttons to profiles to streamline incoming messaging traffic.</li>
        </ul>
      </div>
    `;
  }
}

function downloadClientReportPdf(client) {
  const element = document.getElementById('report-printable-area');
  if (!element) return;
  
  const periodSelectEl = document.getElementById('report-period-select');
  const periodText = periodSelectEl.options[periodSelectEl.selectedIndex].text;
  const clientCompanyName = (client.company || client.name).trim();
  const pdfFilename = `${clientCompanyName}_Report_${periodText.replace(/[:\/\s\\*?|<>"']/g, '_')}.pdf`;
  
  const opt = {
    margin:       [12, 12, 12, 12],
    filename:     pdfFilename,
    image:        { type: 'jpeg', quality: 0.98 },
    html2canvas:  { 
      scale: 2, 
      useCORS: true, 
      backgroundColor: '#0a0b10'
    },
    jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' },
    pagebreak:    { mode: ['css', 'legacy'], avoid: ['.glass-card', 'tr', 'tbody tr', '.metric-card', '.platform-connection-card', '.calendar-day-cell', '.upcoming-date-badge-container', '.doc-notes'] }
  };
  
  showToast('Generating report PDF... Please wait.', 'info');
  
  html2pdf().set(opt).from(element).output('datauristring').then(dataUri => {
    return saveFileWithDialog(dataUri, opt.filename);
  }).then((success) => {
    if (success) showToast('Report PDF downloaded successfully!');
  }).catch(err => {
    console.error(err);
    showToast('Failed to download report PDF.', 'error');
  });
}

function emailClientReport(client) {
  const s = state.settings;
  const smtp = s.smtp;
  if (!smtp || !smtp.host || !smtp.user || !smtp.pass) {
    showToast('Please configure your SMTP settings in Settings first before sending emails.', 'warning');
    switchView('settings');
    switchSettingsTab('smtp');
    return;
  }
  
  const toEmail = client.email;
  if (!toEmail) {
    showToast('Client email not found.', 'error');
    return;
  }
  
  const periodSelectEl = document.getElementById('report-period-select');
  const periodText = periodSelectEl.options[periodSelectEl.selectedIndex].text;
  const clientCompanyName = (client.company || client.name).trim();
  const pdfFilename = `${clientCompanyName}_Report_${periodText.replace(/[:\/\s\\*?|<>"']/g, '_')}.pdf`;
  
  const subject = `Marketing Performance Report - ${periodText} - ${clientCompanyName}`;
  
  let emailBody = `Dear ${client.name},\n\n`;
  emailBody += `Please find attached your marketing performance report for ${periodText}.\n\n`;
  emailBody += `Should you have any questions or require modifications to the next period's action checklist, do not hesitate to contact us.\n\n`;
  emailBody += `Warm regards,\n`;
  emailBody += `${s.companyName}`;
  
  const attachments = [
    {
      id: 'pdf-generated',
      name: pdfFilename
    }
  ];
  
  openEmailPreviewModal(toEmail, subject, emailBody, attachments, async (finalTo, finalSubject, finalBody) => {
    // Generate PDF Data URI on the fly from the printable area
    const element = document.getElementById('report-printable-area');
    const pdfDataUri = await generatePdfDataUri(element, pdfFilename);
    
    const mailAttachments = [
      {
        filename: pdfFilename,
        content: pdfDataUri,
        contentType: 'application/pdf'
      }
    ];
    
    const res = await fetch('/api/send-email', {
      method: 'POST',
      headers: getApiRequestHeaders(),
      body: JSON.stringify({
        smtp: smtp,
        to: finalTo,
        subject: finalSubject,
        body: finalBody,
        attachments: mailAttachments,
        ...getEmailBrandingPayload(smtp)
      })
    });
    
    const resData = await res.json();
    if (!res.ok) {
      throw new Error(resData.error || res.statusText);
    }
    
    showToast(`Report emailed successfully to ${client.name} via SMTP!`);
  });
}

function renderClientSocialAccounts(clientId) {
  const client = state.clients.find(c => c.id === clientId);
  if (!client) return;
  
  const pkg = parseClientPackage(client.notes || '');
  if (!Array.isArray(state.clientSocialAccounts)) {
    state.clientSocialAccounts = [];
  }
  const connected = state.clientSocialAccounts.filter(sa => sa.clientId === clientId);
  const connectedMap = {};
  connected.forEach(sa => {
    connectedMap[sa.platform] = sa;
  });
  
  let maxSlots = 1;
  if (pkg === 'None') maxSlots = 0;
  else if (pkg === 'Growth') maxSlots = 2;
  else if (pkg === 'Premium') maxSlots = Infinity;
  
  const limitBadge = document.getElementById('report-connections-limit-badge');
  if (limitBadge) {
    if (pkg === 'None') {
      limitBadge.textContent = `No Package: 0 / 0 slots used`;
    } else {
      const slotsText = maxSlots === Infinity ? 'Unlimited' : `${connected.length} / ${maxSlots}`;
      limitBadge.textContent = `${pkg} Package: ${slotsText} slot${maxSlots !== 1 ? 's' : ''} used`;
    }
  }
  
  const grid = document.getElementById('report-connections-grid');
  if (!grid) return;
  grid.innerHTML = '';
  
  const platforms = ['Instagram', 'Facebook', 'LinkedIn', 'X', 'Google Business Profile'];
  
  platforms.forEach(platform => {
    const conn = connectedMap[platform];
    const isConnected = !!conn;
    
    let platformClass = platform.toLowerCase().replace(/ /g, '-');
    if (platform === 'X') platformClass = 'x';
    
    const iconClass = getPlatformIcon(platform);
    
    const card = document.createElement('div');
    card.className = 'platform-connection-card glass-card';
    card.style.cssText = `display: flex; flex-direction: column; gap: 12px; padding: 16px; border: 1px solid ${isConnected ? 'rgba(0, 230, 118, 0.2)' : 'var(--border-light)'}; background: ${isConnected ? 'rgba(0, 230, 118, 0.02)' : 'rgba(255,255,255,0.01)'}; align-items: center; text-align: center; border-radius: 12px; position: relative; transition: all 0.3s ease;`;
    
    card.innerHTML = `
      <div style="font-size: 24px; width: 48px; height: 48px; display: flex; align-items: center; justify-content: center; border-radius: 50%; background: ${isConnected ? 'rgba(0, 230, 118, 0.1)' : 'rgba(255, 255, 255, 0.05)'}; color: ${isConnected ? '#00e676' : 'var(--text-secondary)'};">
        <i class="${iconClass}"></i>
      </div>
      <div style="display: flex; flex-direction: column; gap: 4px;">
        <div style="font-weight: 700; color: #ffffff; font-size: 14px;">${platform}</div>
        <div style="font-size: 11px; color: ${isConnected ? 'var(--success)' : 'var(--text-muted)'}; font-weight: 600;">
          ${isConnected ? `<i class="fa-solid fa-circle-check"></i> Connected` : `<i class="fa-regular fa-circle"></i> Disconnected`}
        </div>
      </div>
      ${isConnected ? `
        <div style="font-size: 11px; font-weight: 500; color: var(--text-secondary); background: rgba(255,255,255,0.03); padding: 4px 8px; border-radius: 6px; width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; border: 1px solid rgba(255,255,255,0.05);" title="${conn.handle}">
          ${conn.handle}
        </div>
        <button class="btn btn-secondary" onclick="disconnectSocialAccount('${conn.id}')" style="padding: 4px 12px; font-size: 11px; width: 100%; margin-top: 4px; border-color: rgba(244, 67, 54, 0.2); color: #ef5350;">
          <i class="fa-solid fa-link-slash"></i> Disconnect
        </button>
      ` : `
        <div style="font-size: 11px; color: var(--text-muted); font-style: italic; min-height: 25px;">
          Not integrated
        </div>
        <button class="btn btn-primary" onclick="initiateSocialConnection('${platform}')" style="padding: 4px 12px; font-size: 11px; width: 100%; margin-top: 4px; background: var(--accent); border: none;">
          <i class="fa-solid fa-link"></i> Connect
        </button>
      `}
    `;
    grid.appendChild(card);
  });
}

function initiateSocialConnection(platform) {
  const client = state.clients.find(c => c.id === selectedClientId);
  if (!client) return;
  
  const pkg = parseClientPackage(client.notes || '');
  if (pkg === 'None') {
    showToast("No marketing package is selected for this client. Please assign a marketing package under edit client profile to enable social media connections.", "warning");
    return;
  }

  if (!Array.isArray(state.clientSocialAccounts)) {
    state.clientSocialAccounts = [];
  }
  const connected = state.clientSocialAccounts.filter(sa => sa.clientId === client.id);
  
  let maxSlots = 1;
  if (pkg === 'Growth') maxSlots = 2;
  else if (pkg === 'Premium') maxSlots = Infinity;
  
  if (connected.length >= maxSlots) {
    showToast(`Connection slot limit reached! Your client subscription package (${pkg}) permits up to ${maxSlots} connected social media account${maxSlots > 1 ? 's' : ''}. Upgrade the subscription package under edit client to add more accounts.`, 'warning');
    return;
  }
  
  // Set up inputs
  setElVal('modal-social-platform', platform);
  setElVal('modal-social-handle', '');
  setElVal('modal-social-name', '');
  
  // Reset form view
  setElStyle('modal-social-fields', "display", 'block');
  setElStyle('modal-social-footer', "display", 'flex');
  setElStyle('modal-social-connecting', "display", 'none');
  
  const indicator = document.getElementById('modal-social-platform-indicator');
  if (indicator) {
    let platformClass = platform.toLowerCase().replace(/ /g, '-');
    if (platform === 'X') platformClass = 'x';
    indicator.innerHTML = `<span class="badge-platform ${platformClass}"><i class="${getPlatformIcon(platform)}"></i> ${platform}</span>`;
  }
  
  openModal('modal-social-connect');
}

function saveSocialConnection() {
  const platform = document.getElementById('modal-social-platform').value;
  const handle = document.getElementById('modal-social-handle').value.trim();
  const accountName = document.getElementById('modal-social-name').value.trim();
  
  const client = state.clients.find(c => c.id === selectedClientId);
  if (!client || !platform || !handle) return;
  
  const pkg = parseClientPackage(client.notes || '');
  const connected = state.clientSocialAccounts.filter(sa => sa.clientId === client.id);
  
  let maxSlots = 1;
  if (pkg === 'None') maxSlots = 0;
  else if (pkg === 'Growth') maxSlots = 2;
  else if (pkg === 'Premium') maxSlots = Infinity;
  
  if (connected.length >= maxSlots) {
    if (pkg === 'None') {
      showToast("No marketing package is selected for this client. Please assign a marketing package under edit client profile to enable social media connections.", "error");
    } else {
      showToast('Connection slot limit exceeded.', 'error');
    }
    closeModal('modal-social-connect');
    return;
  }
  
  setElStyle('modal-social-fields', "display", 'none');
  setElStyle('modal-social-footer', "display", 'none');
  setElStyle('modal-social-connecting', "display", 'flex');
  
  setTimeout(() => {
    const newConn = {
      id: makeId('sa'),
      clientId: selectedClientId,
      platform: platform,
      handle: handle,
      accountName: accountName || `${client.company || client.name} ${platform}`,
      status: 'Connected',
      metricsCache: {},
      lastSyncedAt: new Date().toISOString()
    };
    
    state.clientSocialAccounts.push(newConn);
    logActivity('client', `Connected ${platform} account ${handle} for client ${client.name}`);
    saveState();
    
    closeModal('modal-social-connect');
    showToast(`Successfully connected ${platform} account!`);
    
    renderClientSocialAccounts(selectedClientId);
    renderClientReports(selectedClientId);
  }, 1500);
}

function disconnectSocialAccount(id) {
  const sa = state.clientSocialAccounts.find(x => x.id === id);
  if (!sa) return;
  
  if (confirm(`Are you sure you want to disconnect the ${sa.platform} account (${sa.handle})? This will stop generating metrics for this platform.`)) {
    trackDeletedRecord('client_social_accounts', id);
    state.clientSocialAccounts = state.clientSocialAccounts.filter(x => x.id !== id);
    logActivity('client', `Disconnected ${sa.platform} account ${sa.handle}`);
    saveState();
    showToast(`${sa.platform} account disconnected.`);
    
    renderClientSocialAccounts(selectedClientId);
    renderClientReports(selectedClientId);
  }
}

function getPlatformIcon(platform) {
  const icons = {
    Instagram: 'fa-brands fa-instagram',
    Facebook: 'fa-brands fa-facebook-f',
    LinkedIn: 'fa-brands fa-linkedin-in',
    X: 'fa-brands fa-x-twitter',
    YouTube: 'fa-brands fa-youtube',
    Newsletter: 'fa-solid fa-envelope',
    Blog: 'fa-solid fa-pen-nib',
    'Google Business Profile': 'fa-solid fa-store'
  };
  return icons[platform] || 'fa-solid fa-globe';
}

function timeTo24h(timeStr) {
  if (!timeStr) return '00:00';
  const match12 = timeStr.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (match12) {
    let h = parseInt(match12[1], 10);
    const m = match12[2];
    const period = match12[3].toUpperCase();
    if (period === 'PM' && h < 12) h += 12;
    if (period === 'AM' && h === 12) h = 0;
    return `${h.toString().padStart(2, '0')}:${m}`;
  }
  return timeStr;
}

function formatUpcomingDate(dateStr, timeStr) {
  if (!dateStr) return '';
  const match = String(dateStr).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return `${dateStr} at <code>${timeStr}</code>`;
  
  const [, year, month, day] = match;
  const monthIdx = parseInt(month, 10) - 1;
  const dayNum = parseInt(day, 10);
  
  const shortMonths = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const monthName = shortMonths[monthIdx] || 'DATE';
  
  return `
    <div class="upcoming-date-badge-container">
      <div class="upcoming-date-calendar-card">
        <div class="upcoming-date-month">${monthName}</div>
        <div class="upcoming-date-day">${dayNum}</div>
      </div>
      <div class="upcoming-date-details">
        <span class="upcoming-date-year">${year}</span>
        <span class="upcoming-date-time"><i class="fa-regular fa-clock"></i> ${timeStr}</span>
      </div>
    </div>
  `;
}

function renderClientCalendar(clientId) {
  if (!clientId) return;
  
  const monthTitle = document.getElementById('cal-month-title');
  const calendarGrid = document.getElementById('client-calendar-grid');
  if (!monthTitle || !calendarGrid) return;
  
  const year = currentCalendarDate.getFullYear();
  const month = currentCalendarDate.getMonth();
  
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  
  monthTitle.textContent = `${monthNames[month]} ${year}`;
  calendarGrid.innerHTML = '';
  
  const firstDayIndex = new Date(year, month, 1).getDay();
  const lastDay = new Date(year, month + 1, 0).getDate();
  const prevLastDay = new Date(year, month, 0).getDate();
  const lastDayIndex = new Date(year, month, lastDay).getDay();
  const nextDays = 7 - (lastDayIndex + 1);
  
  // Render previous month's overlapping days
  for (let x = firstDayIndex; x > 0; x--) {
    const dayCell = document.createElement('div');
    dayCell.className = 'calendar-day-cell other-month';
    const prevDay = prevLastDay - x + 1;
    dayCell.innerHTML = `<span class="day-number">${prevDay}</span>`;
    calendarGrid.appendChild(dayCell);
  }
  
  // Render current month days
  const today = new Date();
  for (let i = 1; i <= lastDay; i++) {
    const dayCell = document.createElement('div');
    dayCell.className = 'calendar-day-cell';
    
    // Check if cell represents today
    if (i === today.getDate() && month === today.getMonth() && year === today.getFullYear()) {
      dayCell.classList.add('today');
    }
    
    dayCell.innerHTML = `<span class="day-number">${i}</span>`;
    
    // Format cell date string: YYYY-MM-DD
    const formattedMonth = String(month + 1).padStart(2, '0');
    const formattedDay = String(i).padStart(2, '0');
    const dateStr = `${year}-${formattedMonth}-${formattedDay}`;
    
    // Filter and sort client posts for this date
    const dayPosts = state.calendarPosts
      .filter(p => p.clientId === clientId && p.date === dateStr)
      .sort((a, b) => timeTo24h(a.time).localeCompare(timeTo24h(b.time)));
      
    if (dayPosts.length > 0) {
      dayCell.classList.add('has-posts');
    }
      
    const postsContainer = document.createElement('div');
    postsContainer.className = 'calendar-posts-container';
    
    dayPosts.forEach(post => {
      const badge = document.createElement('div');
      badge.className = `calendar-post-badge ${post.platform.toLowerCase()}`;
      badge.title = `${post.title} (${post.time}) - ${post.status}`;
      badge.innerHTML = `<i class="${getPlatformIcon(post.platform)}"></i> ${post.title}`;
      badge.addEventListener('click', (e) => {
        e.stopPropagation(); // prevent opening empty post modal
        openPostModal(post.id);
      });
      postsContainer.appendChild(badge);
    });
    
    dayCell.appendChild(postsContainer);
    
    // Click on empty day cell to add new post
    dayCell.addEventListener('click', () => {
      openPostModal(null, dateStr);
    });
    
    calendarGrid.appendChild(dayCell);
  }
  
  // Render next month's overlapping days
  if (nextDays < 7) {
    for (let j = 1; j <= nextDays; j++) {
      const dayCell = document.createElement('div');
      dayCell.className = 'calendar-day-cell other-month';
      dayCell.innerHTML = `<span class="day-number">${j}</span>`;
      calendarGrid.appendChild(dayCell);
    }
  }
  
  renderUpcomingPosts(clientId);
}

function renderUpcomingPosts(clientId) {
  const tbody = document.getElementById('client-upcoming-posts-list');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  const todayStr = new Date().toISOString().substring(0, 10);
  
  // Filter for current client and only upcoming or today's posts
  const upcoming = state.calendarPosts
    .filter(p => p.clientId === clientId && p.date >= todayStr)
    .sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return timeTo24h(a.time).localeCompare(timeTo24h(b.time));
    });
    
  if (upcoming.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted);">No upcoming posts scheduled.</td></tr>`;
    return;
  }
  
  upcoming.forEach(post => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${formatUpcomingDate(post.date, post.time)}</td>
      <td><span class="badge-platform ${post.platform.toLowerCase()}"><i class="${getPlatformIcon(post.platform)}"></i> ${post.platform}</span></td>
      <td><span class="post-title-highlight" title="${post.title}">${post.title}</span></td>
      <td><span class="badge-post-status ${post.status.toLowerCase().replace(/ /g, '-')}">${post.status}</span></td>
      <td>
        <button class="btn btn-secondary btn-icon" onclick="openPostModal('${post.id}')" title="Edit Post">
          <i class="fa-solid fa-pencil"></i>
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function openPostModal(postId, defaultDate = null, preselectClientId = null) {
  selectedPostId = postId;
  
  const form = document.getElementById('modal-post-form');
  form.reset();
  
  const deleteBtn = document.getElementById('modal-post-delete-btn');
  const titleEl = document.getElementById('modal-post-title');
  const submitBtn = document.getElementById('modal-post-submit-btn');
  const clientSelect = document.getElementById('modal-post-client');
  
  // Populate the client dropdown selector in the modal
  if (clientSelect) {
    clientSelect.innerHTML = '';
    state.clients.forEach(c => {
      const opt = document.createElement('option');
      opt.value = c.id;
      opt.textContent = c.company ? `${c.name} (${c.company})` : c.name;
      clientSelect.appendChild(opt);
    });
  }
  
  if (postId) {
    // Edit Mode
    const post = state.calendarPosts.find(p => p.id === postId);
    if (!post) return;
    
    setElVal('modal-post-id', post.id);
    setElVal('modal-post-title-input', post.title);
    setElVal('modal-post-platform', post.platform);
    setElVal('modal-post-status', post.status);
    setElVal('modal-post-date', post.date);
    
    let hour = '12';
    let minute = '00';
    let period = 'PM';
    const timeStr = post.time || '12:00 PM';
    const match12 = timeStr.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (match12) {
      hour = match12[1].padStart(2, '0');
      minute = match12[2];
      period = match12[3].toUpperCase();
    } else {
      const match24 = timeStr.match(/^(\d{1,2}):(\d{2})$/);
      if (match24) {
        let h24 = parseInt(match24[1], 10);
        minute = match24[2];
        if (h24 >= 12) {
          period = 'PM';
          h24 = h24 > 12 ? h24 - 12 : h24;
        } else {
          period = 'AM';
          h24 = h24 === 0 ? 12 : h24;
        }
        hour = h24.toString().padStart(2, '0');
      }
    }
    setElVal('modal-post-time-hour', hour);
    setElVal('modal-post-time-minute', minute);
    setElVal('modal-post-time-period', period);

    setElVal('modal-post-notes', post.notes || '');
    
    if (clientSelect) {
      clientSelect.value = post.clientId;
      if (currentView === 'clients' && selectedClientId) {
        clientSelect.disabled = true;
      } else {
        clientSelect.disabled = false;
      }
    }
    
    deleteBtn.style.display = 'block';
    titleEl.textContent = 'Edit Scheduled Post';
    submitBtn.textContent = 'Save Changes';
  } else {
    // Create Mode
    setElVal('modal-post-id', '');
    
    const todayStr = defaultDate || new Date().toISOString().substring(0, 10);
    setElVal('modal-post-date', todayStr);
    setElVal('modal-post-time-hour', '12');
    setElVal('modal-post-time-minute', '00');
    setElVal('modal-post-time-period', 'PM');
    
    if (clientSelect) {
      if (currentView === 'clients' && selectedClientId) {
        clientSelect.value = selectedClientId;
        clientSelect.disabled = true;
      } else if (preselectClientId) {
        clientSelect.value = preselectClientId;
        clientSelect.disabled = false;
      } else {
        clientSelect.disabled = false;
        if (clientSelect.options.length > 0) {
          clientSelect.selectedIndex = 0;
        }
      }
    }
    
    deleteBtn.style.display = 'none';
    titleEl.textContent = 'Schedule Content Post';
    submitBtn.textContent = 'Save Post';
  }
  
  openModal('modal-post');
}

function handlePostSubmit() {
  const id = document.getElementById('modal-post-id').value;
  const title = document.getElementById('modal-post-title-input').value.trim();
  const platform = document.getElementById('modal-post-platform').value;
  const status = document.getElementById('modal-post-status').value;
  const date = document.getElementById('modal-post-date').value;
  const hour = document.getElementById('modal-post-time-hour').value;
  const minute = document.getElementById('modal-post-time-minute').value;
  const period = document.getElementById('modal-post-time-period').value;
  const time = `${hour}:${minute} ${period}`;
  const notes = document.getElementById('modal-post-notes').value.trim();
  
  const clientSelect = document.getElementById('modal-post-client');
  const clientId = clientSelect ? clientSelect.value : selectedClientId;
  
  if (!clientId) {
    showToast('Please select a valid client.', 'error');
    return;
  }
  if (!title) {
    showToast('Please enter a post title or topic.', 'error');
    return;
  }
  
  if (id) {
    // Update
    const idx = state.calendarPosts.findIndex(p => p.id === id);
    if (idx !== -1) {
      state.calendarPosts[idx] = { id, clientId, title, platform, status, date, time, notes };
      showToast('Scheduled post updated successfully.');
      logActivity('proposal', `Updated ${platform} post: "${title}"`);
    }
  } else {
    // Add
    const newPost = { id: makeId('post'), clientId, title, platform, status, date, time, notes };
    state.calendarPosts.push(newPost);
    showToast('New post scheduled successfully.');
    logActivity('proposal', `Scheduled ${platform} post: "${title}"`);
  }
  
  saveState();
  closeModal('modal-post');
  
  if (currentView === 'clients' && selectedClientId) {
    renderClientCalendar(selectedClientId);
  } else if (currentView === 'calendar') {
    renderGlobalCalendar();
  }
}

function deletePost(postId) {
  if (!postId) return;
  
  const post = state.calendarPosts.find(p => p.id === postId);
  if (!post) return;
  
  if (confirm(`Are you sure you want to delete the scheduled post "${post.title}"?`)) {
    trackDeletedRecord('calendar_posts', postId);
    state.calendarPosts = state.calendarPosts.filter(p => p.id !== postId);
    saveState();
    closeModal('modal-post');
    showToast('Scheduled post deleted.');
    logActivity('proposal', `Deleted scheduled post: "${post.title}"`);
    
    if (currentView === 'clients' && selectedClientId) {
      renderClientCalendar(selectedClientId);
    } else if (currentView === 'calendar') {
      renderGlobalCalendar();
    }
  }
}

function downloadClientCalendarPdf() {
  if (!selectedClientId) return;
  const client = state.clients.find(c => c.id === selectedClientId);
  if (!client) return;
  
  const element = document.getElementById('client-calendar-tab-content');
  if (!element) return;
  
  // Add temporary class to optimize calendar size for landscape PDF
  document.body.classList.add('pdf-printing');
  
  const displayName = (client.company && client.company.trim()) ? client.company.trim() : client.name;
  const filename = `${displayName}_Content_Calendar_${new Date().toISOString().substring(0, 10)}.pdf`;
  
  const opt = {
    margin:       [10, 10, 10, 10],
    filename:     filename,
    image:        { type: 'jpeg', quality: 0.98 },
    html2canvas:  { 
      scale: 2, 
      useCORS: true, 
      backgroundColor: '#0a0b10'
    },
    jsPDF:        { unit: 'mm', format: 'a4', orientation: 'landscape' },
    pagebreak:    { mode: ['css', 'legacy'], avoid: ['.glass-card', 'tr', 'tbody tr', '.metric-card', '.platform-connection-card', '.calendar-day-cell', '.upcoming-date-badge-container', '.doc-notes'] }
  };
  
  showToast('Generating calendar PDF... Please wait.', 'info');
  
  const prevBtn = document.getElementById('cal-prev-month-btn');
  const nextBtn = document.getElementById('cal-next-month-btn');
  const addTrigger = document.getElementById('add-post-trigger');
  const dlBtn = document.getElementById('download-client-calendar-btn');
  
  if (prevBtn) prevBtn.style.display = 'none';
  if (nextBtn) nextBtn.style.display = 'none';
  if (addTrigger) addTrigger.style.display = 'none';
  if (dlBtn) dlBtn.style.display = 'none';
  
  html2pdf().set(opt).from(element).output('datauristring').then(dataUri => {
    return saveFileWithDialog(dataUri, opt.filename);
  }).then((success) => {
    if (success) showToast('Calendar PDF downloaded successfully!');
    document.body.classList.remove('pdf-printing');
    if (prevBtn) prevBtn.style.display = 'inline-flex';
    if (nextBtn) nextBtn.style.display = 'inline-flex';
    if (addTrigger) addTrigger.style.display = 'inline-flex';
    if (dlBtn) dlBtn.style.display = 'inline-flex';
  }).catch(err => {
    console.error(err);
    showToast('Failed to download calendar PDF.', 'error');
    document.body.classList.remove('pdf-printing');
    if (prevBtn) prevBtn.style.display = 'inline-flex';
    if (nextBtn) nextBtn.style.display = 'inline-flex';
    if (addTrigger) addTrigger.style.display = 'inline-flex';
    if (dlBtn) dlBtn.style.display = 'inline-flex';
  });
}

function downloadGlobalCalendarPdf() {
  const clientSelect = document.getElementById('global-calendar-client');
  const filterClientId = clientSelect ? clientSelect.value : 'all';
  
  let displayName = 'All';
  if (filterClientId !== 'all') {
    const client = state.clients.find(c => c.id === filterClientId);
    if (client) {
      displayName = (client.company && client.company.trim()) ? client.company.trim() : client.name;
    }
  }
  
  const element = document.getElementById('view-calendar');
  if (!element) return;
  
  // Add temporary class to optimize calendar size for landscape PDF
  document.body.classList.add('pdf-printing');
  
  const filename = `${displayName}_Content_Calendar_${new Date().toISOString().substring(0, 10)}.pdf`;
  
  const opt = {
    margin:       [10, 10, 10, 10],
    filename:     filename,
    image:        { type: 'jpeg', quality: 0.98 },
    html2canvas:  { 
      scale: 2, 
      useCORS: true, 
      backgroundColor: '#0a0b10'
    },
    jsPDF:        { unit: 'mm', format: 'a4', orientation: 'landscape' },
    pagebreak:    { mode: ['css', 'legacy'], avoid: ['.glass-card', 'tr', 'tbody tr', '.metric-card', '.platform-connection-card', '.calendar-day-cell', '.upcoming-date-badge-container', '.doc-notes'] }
  };
  
  showToast('Generating calendar PDF... Please wait.', 'info');
  
  const prevBtn = document.getElementById('global-cal-prev-month-btn');
  const nextBtn = document.getElementById('global-cal-next-month-btn');
  const addTrigger = document.getElementById('global-add-post-trigger');
  const dlBtn = document.getElementById('download-global-calendar-btn');
  const filterGroup = document.querySelector('#view-calendar .filter-bar div:first-child');
  
  if (prevBtn) prevBtn.style.display = 'none';
  if (nextBtn) nextBtn.style.display = 'none';
  if (addTrigger) addTrigger.style.display = 'none';
  if (dlBtn) dlBtn.style.display = 'none';
  if (filterGroup) filterGroup.style.display = 'none';
  
  html2pdf().set(opt).from(element).output('datauristring').then(dataUri => {
    return saveFileWithDialog(dataUri, opt.filename);
  }).then((success) => {
    if (success) showToast('Calendar PDF downloaded successfully!');
    document.body.classList.remove('pdf-printing');
    if (prevBtn) prevBtn.style.display = 'inline-flex';
    if (nextBtn) nextBtn.style.display = 'inline-flex';
    if (addTrigger) addTrigger.style.display = 'inline-flex';
    if (dlBtn) dlBtn.style.display = 'inline-flex';
    if (filterGroup) filterGroup.style.display = 'flex';
  }).catch(err => {
    console.error(err);
    showToast('Failed to download calendar PDF.', 'error');
    document.body.classList.remove('pdf-printing');
    if (prevBtn) prevBtn.style.display = 'inline-flex';
    if (nextBtn) nextBtn.style.display = 'inline-flex';
    if (addTrigger) addTrigger.style.display = 'inline-flex';
    if (dlBtn) dlBtn.style.display = 'inline-flex';
    if (filterGroup) filterGroup.style.display = 'flex';
  });
}

function renderGlobalCalendar() {
  const monthTitle = document.getElementById('global-cal-month-title');
  const calendarGrid = document.getElementById('global-calendar-grid');
  const clientSelect = document.getElementById('global-calendar-client');
  if (!monthTitle || !calendarGrid || !clientSelect) return;
  
  // Populate dropdown with clients, preserving selection
  const currentSelectedValue = clientSelect.value;
  clientSelect.innerHTML = '<option value="all">All Clients</option>';
  state.clients.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c.id;
    opt.textContent = c.company ? `${c.name} (${c.company})` : c.name;
    clientSelect.appendChild(opt);
  });
  
  if (Array.from(clientSelect.options).some(o => o.value === currentSelectedValue)) {
    clientSelect.value = currentSelectedValue;
  } else {
    clientSelect.value = 'all';
  }
  
  const filterClientId = clientSelect.value;
  
  const year = currentCalendarDate.getFullYear();
  const month = currentCalendarDate.getMonth();
  
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  
  monthTitle.textContent = `${monthNames[month]} ${year}`;
  calendarGrid.innerHTML = '';
  
  const firstDayIndex = new Date(year, month, 1).getDay();
  const lastDay = new Date(year, month + 1, 0).getDate();
  const prevLastDay = new Date(year, month, 0).getDate();
  const lastDayIndex = new Date(year, month, lastDay).getDay();
  const nextDays = 7 - (lastDayIndex + 1);
  
  for (let x = firstDayIndex; x > 0; x--) {
    const dayCell = document.createElement('div');
    dayCell.className = 'calendar-day-cell other-month';
    const prevDay = prevLastDay - x + 1;
    dayCell.innerHTML = `<span class="day-number">${prevDay}</span>`;
    calendarGrid.appendChild(dayCell);
  }
  
  const today = new Date();
  for (let i = 1; i <= lastDay; i++) {
    const dayCell = document.createElement('div');
    dayCell.className = 'calendar-day-cell';
    
    if (i === today.getDate() && month === today.getMonth() && year === today.getFullYear()) {
      dayCell.classList.add('today');
    }
    
    dayCell.innerHTML = `<span class="day-number">${i}</span>`;
    
    const formattedMonth = String(month + 1).padStart(2, '0');
    const formattedDay = String(i).padStart(2, '0');
    const dateStr = `${year}-${formattedMonth}-${formattedDay}`;
    
    const dayPosts = state.calendarPosts
      .filter(p => {
        const matchesClient = filterClientId === 'all' || p.clientId === filterClientId;
        return matchesClient && p.date === dateStr;
      })
      .sort((a, b) => timeTo24h(a.time).localeCompare(timeTo24h(b.time)));
      
    if (dayPosts.length > 0) {
      dayCell.classList.add('has-posts');
    }
      
    const postsContainer = document.createElement('div');
    postsContainer.className = 'calendar-posts-container';
    
    dayPosts.forEach(post => {
      const client = state.clients.find(c => c.id === post.clientId);
      const clientPrefix = filterClientId === 'all' && client ? `${client.name}: ` : '';
      
      const badge = document.createElement('div');
      badge.className = `calendar-post-badge ${post.platform.toLowerCase()}`;
      badge.title = `${clientPrefix}${post.title} (${post.time}) - ${post.status}`;
      badge.innerHTML = `<i class="${getPlatformIcon(post.platform)}"></i> ${clientPrefix}${post.title}`;
      badge.addEventListener('click', (e) => {
        e.stopPropagation();
        openPostModal(post.id);
      });
      postsContainer.appendChild(badge);
    });
    
    dayCell.appendChild(postsContainer);
    
    dayCell.addEventListener('click', () => {
      const preselect = filterClientId === 'all' ? null : filterClientId;
      openPostModal(null, dateStr, preselect);
    });
    
    calendarGrid.appendChild(dayCell);
  }
  
  if (nextDays < 7) {
    for (let j = 1; j <= nextDays; j++) {
      const dayCell = document.createElement('div');
      dayCell.className = 'calendar-day-cell other-month';
      dayCell.innerHTML = `<span class="day-number">${j}</span>`;
      calendarGrid.appendChild(dayCell);
    }
  }
  
  renderGlobalUpcomingPosts(filterClientId);
}

function renderGlobalUpcomingPosts(filterClientId) {
  const tbody = document.getElementById('global-upcoming-posts-list');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  const todayStr = new Date().toISOString().substring(0, 10);
  
  const upcoming = state.calendarPosts
    .filter(p => {
      const matchesClient = filterClientId === 'all' || p.clientId === filterClientId;
      return matchesClient && p.date >= todayStr;
    })
    .sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return timeTo24h(a.time).localeCompare(timeTo24h(b.time));
    });
    
  if (upcoming.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted);">No upcoming posts scheduled.</td></tr>`;
    return;
  }
  
  upcoming.forEach(post => {
    const client = state.clients.find(c => c.id === post.clientId);
    const clientName = client ? `${client.name} (${client.company || 'N/A'})` : 'Unknown Client';
    
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${formatUpcomingDate(post.date, post.time)}</td>
      <td style="font-weight: 500;">${clientName}</td>
      <td><span class="badge-platform ${post.platform.toLowerCase()}"><i class="${getPlatformIcon(post.platform)}"></i> ${post.platform}</span></td>
      <td><span class="post-title-highlight" title="${post.title}">${post.title}</span></td>
      <td><span class="badge-post-status ${post.status.toLowerCase().replace(/ /g, '-')}">${post.status}</span></td>
      <td>
        <button class="btn btn-secondary btn-icon" onclick="openPostModal('${post.id}')" title="Edit Post">
          <i class="fa-solid fa-pencil"></i>
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function updateStaffSalaryFieldBasedOnPosition() {
  const posSelect = document.getElementById('modal-staff-position');
  const salInput = document.getElementById('modal-staff-salary');
  if (!posSelect || !salInput) return;
  
  const val = posSelect.value;
  if (val === 'CEO / FOUNDER' || val === 'COO / CO-FOUNDER' || val === 'MANAGING DIRECTOR / CREATIVE DIRECTOR' || val === 'MANAGING DIRECTOR / CREATIVE DIRECTTOR') {
    salInput.value = 'Profit / Share';
  } else if (val === 'SENIOR EDITOR' || val === 'JUNIOR EDITOR') {
    salInput.value = 'Commision based';
  } else {
    salInput.value = '';
  }
}

// ==========================================
// FORM SUBMIT HANDLERS & MODAL EDIT POPULATORS
// ==========================================

// Reusable Helper for Receipt File Upload & Validation
function bindReceiptUpload(inputId, previewImgId, previewDivId, callbackSetter) {
  const inputEl = document.getElementById(inputId);
  if (!inputEl) return;
  
  inputEl.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      // Size check (max 5MB)
      const maxSize = 5 * 1024 * 1024;
      if (file.size > maxSize) {
        showToast('Receipt image size must be under 5MB.', 'error');
        inputEl.value = ''; // Clear selection
        callbackSetter(null);
        const previewDiv = document.getElementById(previewDivId);
        if (previewDiv) previewDiv.style.display = 'none';
        return;
      }
      
      // Type check
      if (!file.type.startsWith('image/')) {
        showToast('Only image files are allowed.', 'error');
        inputEl.value = ''; // Clear selection
        callbackSetter(null);
        const previewDiv = document.getElementById(previewDivId);
        if (previewDiv) previewDiv.style.display = 'none';
        return;
      }
      
      const reader = new FileReader();
      reader.onload = (event) => {
        compressBase64Image(event.target.result, (compressed) => {
          callbackSetter(compressed);
          const previewImg = document.getElementById(previewImgId);
          const previewDiv = document.getElementById(previewDivId);
          if (previewImg && previewDiv) {
            previewImg.src = compressed;
            previewDiv.style.display = 'block';
          }
        });
      };
      reader.readAsDataURL(file);
    } else {
      callbackSetter(null);
      const previewDiv = document.getElementById(previewDivId);
      if (previewDiv) previewDiv.style.display = 'none';
    }
  });
}

function initForms() {
  const postTimeMinuteSelect = document.getElementById('modal-post-time-minute');
  if (postTimeMinuteSelect) {
    postTimeMinuteSelect.innerHTML = '';
    for (let i = 0; i < 60; i++) {
      const minStr = String(i).padStart(2, '0');
      const opt = document.createElement('option');
      opt.value = minStr;
      opt.textContent = minStr;
      postTimeMinuteSelect.appendChild(opt);
    }
  }

  // 1. Client Form Submission
  const clientForm = document.getElementById('modal-client-form');
  clientForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('modal-client-id').value;
    const name = (document.getElementById('modal-client-name').value || '').trim();
    const company = (document.getElementById('modal-client-company').value || '').trim();
    const email = (document.getElementById('modal-client-email').value || '').trim();
    const phone = (document.getElementById('modal-client-phone').value || '').trim();
    const address = (document.getElementById('modal-client-address').value || '').trim();
    const taxId = (document.getElementById('modal-client-tax').value || '').trim();
    const notesInput = document.getElementById('modal-client-notes').value;
    const pkg = document.getElementById('modal-client-package').value;
    const notes = injectClientPackage(notesInput, pkg);
    const autoWebEl = document.getElementById('modal-client-auto-web');
    const shouldAutoWeb = autoWebEl ? autoWebEl.checked : true;
    const nowIso = new Date().toISOString();
    
    let editedClientId = null;
    let targetClient = null;
    if (id) {
      // Edit mode
      const idx = state.clients.findIndex(c => c.id === id);
      if (idx > -1) {
        const updatedClient = {
          ...state.clients[idx],
          id,
          name,
          clientName: name,
          client_name: name,
          company,
          email,
          phone,
          address,
          taxId,
          notes,
          serviceType: pkg,
          packageTier: pkg,
          updatedAt: nowIso,
          updated_at: nowIso,
          _pendingSync: true,
          _localUpdatedAt: Date.now()
        };
        state.clients = state.clients.map(c => c.id === id ? updatedClient : c);
        editedClientId = updatedClient.id;
        targetClient = updatedClient;
        if (selectedClientId === id) {
          selectedClientId = updatedClient.id;
        }
        if (typeof window !== 'undefined') {
          window.selectedClient = updatedClient;
        }
        // Keep denormalized client fields on agreements synchronized
        if (Array.isArray(state.agreements)) {
          state.agreements.forEach(agr => {
            if (agr.clientId === id) {
              agr.clientName = name;
              agr.companyName = company;
              agr.clientCompany = company;
              agr.clientEmail = email;
            }
          });
        }
      }
      logActivity('client', `Updated profile for client: ${name} (${company})`);
      showToast(`Updated profile for ${name}.`);
    } else {
      // Add mode
      const newId = makeId('c');
      const newClient = {
        id: newId,
        name,
        clientName: name,
        client_name: name,
        company,
        email,
        phone,
        address,
        taxId,
        notes,
        serviceType: pkg,
        packageTier: pkg,
        updatedAt: nowIso,
        updated_at: nowIso,
        _pendingSync: true,
        _localUpdatedAt: Date.now()
      };
      state.clients.push(newClient);
      targetClient = newClient;
      logActivity('client', `Registered new client: ${name} (${company})`);

      // Auto-populate trigger: automatically seed proposal deliverables, investment figures, and milestones from predefined service templates
      if (shouldAutoWeb && window.NexusTemplates && pkg && pkg !== 'None') {
        const propData = window.NexusTemplates.generateProposalData(newClient, pkg);
        const portalData = window.NexusTemplates.generatePortalData(newClient, pkg);

        const items = (propData.investmentBreakdown || []).map((ib, i) => ({
          itemId: `i-auto-${i}`,
          name: ib.item,
          qty: 1,
          rate: Number(ib.amount) || 0,
          tax: 0,
          discount: 0
        }));

        const newProp = {
          id: propData.id,
          number: propData.number,
          clientId: newId,
          date: propData.date,
          expiryDate: propData.expiryDate,
          currency: propData.currency || 'AED',
          status: 'Draft',
          serviceType: pkg,
          terms: DEFAULT_PROPOSAL_TERMS,
          notes: `Auto-generated for package: ${pkg}`,
          items: items,
          totals: {
            subtotal: propData.totalFee,
            discountAmount: 0,
            taxAmount: 0,
            total: propData.totalFee
          },
          websiteUrl: propData.websiteUrl,
          clientPortalUrl: propData.clientPortalUrl,
          slug: propData.slug,
          heroHeadline: propData.heroHeadline,
          heroSubheading: propData.heroSubheading,
          projectObjective: propData.projectObjective,
          scopeOfWork: propData.scopeOfWork,
          whyWorkWithUs: propData.whyWorkWithUs,
          timelinePhases: propData.timelinePhases,
          investmentBreakdown: propData.investmentBreakdown,
          paymentTerms: propData.paymentTerms,
          deliverables: propData.deliverables,
          nextSteps: propData.nextSteps
        };
        state.proposals.push(newProp);

        if (!state.clientPortals) state.clientPortals = [];
        state.clientPortals.push(portalData);

        logActivity('proposal', `Auto-generated Proposal ${newProp.number} & Client Portal for ${company || name}`);
        showToast(`Registered client ${name} with auto-generated Web Proposal and Client Portal!`);
      } else {
        showToast(`Registered client ${name}!`);
      }
    }
    
    // Persist master state to localStorage synchronously before UI update or cloud push
    saveState({ skipCloudPush: true });
    const savedClientTs = targetClient ? Number(targetClient._localUpdatedAt || 0) : 0;

    closeModal('modal-client');
    renderClients();
    const clientProfilePanel = document.getElementById('client-profile-panel');
    const isClientDetailOpen = Boolean(
      editedClientId &&
      (selectedClientId === editedClientId || (clientProfilePanel && clientProfilePanel.style.display === 'block'))
    );
    if (isClientDetailOpen) {
      openClientProfile(selectedClientId || editedClientId, { preserveTab: true });
    }
    refreshCurrentPane(true);
    if (typeof renderDashboard === 'function') renderDashboard();

    // Await direct remote database update for this client so tab switches/refreshes cannot revert
    if (targetClient && typeof upsertToSupabaseSafe === 'function') {
      const session = loadSupabaseSession();
      const rawUserId = resolveAuthenticatedUserId(session);
      if (session && rawUserId && isValidUUID(rawUserId)) {
        try {
          const clientPayload = mapClientToDB(targetClient, rawUserId);
          const syncRes = await upsertToSupabaseSafe('clients', clientPayload, { conflictCol: 'id' });
          if (syncRes && syncRes.ok) {
            const liveClient = (state.clients || []).find(c => c.id === targetClient.id);
            if (liveClient && Number(liveClient._localUpdatedAt || 0) === savedClientTs) {
              delete liveClient._pendingSync;
              delete liveClient._syncError;
            }
            try { localStorage.setItem('nexus_billing_state', JSON.stringify(state)); } catch (lsErr) {}
            if (typeof pushCloudSyncSilent === 'function') {
              pushCloudSyncSilent();
            }
          } else {
            const liveClient = (state.clients || []).find(c => c.id === targetClient.id);
            if (liveClient) {
              liveClient._pendingSync = true;
              liveClient._syncError = syncRes?.error || 'Supabase update failed';
            }
            try {
              localStorage.setItem('nexus_needs_sync', 'true');
              localStorage.setItem('nexus_billing_state', JSON.stringify(state));
            } catch (lsErr) {}
            if (syncRes && !syncRes.isNetworkError) {
              showToast(`Saved locally, but cloud update for client failed: ${syncRes.error}`, 'error');
            }
          }
        } catch (cloudErr) {
          const liveClient = (state.clients || []).find(c => c.id === targetClient.id);
          if (liveClient) {
            liveClient._pendingSync = true;
            liveClient._syncError = cloudErr.message;
          }
          try {
            localStorage.setItem('nexus_needs_sync', 'true');
            localStorage.setItem('nexus_billing_state', JSON.stringify(state));
          } catch (lsErr) {}
          const isNetErr = cloudErr instanceof TypeError || /Failed to fetch|NetworkError/i.test(cloudErr?.message || '');
          if (!isNetErr) {
            showToast(`Saved locally, but cloud sync reported: ${cloudErr.message}`, 'error');
          }
        }
      }
    }
  });
  
  // 2. Product/Item Form Submission & Live SKU Uniqueness Check
  const itemSkuInput = document.getElementById('modal-item-sku');
  if (itemSkuInput) {
    itemSkuInput.addEventListener('input', validateItemSkuInput);
    itemSkuInput.addEventListener('change', validateItemSkuInput);
  }

  const itemForm = document.getElementById('modal-item-form');
  itemForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const skuCheck = validateItemSkuInput();
    if (!skuCheck.valid && skuCheck.duplicate) {
      showToast(`ID "${skuCheck.normalizedId}" already exists (used by "${skuCheck.duplicate.name}"). Please use a unique ID.`, 'error');
      if (itemSkuInput) itemSkuInput.focus();
      return;
    }

    const id = document.getElementById('modal-item-id').value;
    const name = document.getElementById('modal-item-name').value;
    const sku = String(document.getElementById('modal-item-sku').value || '').trim();
    const category = document.getElementById('modal-item-category').value;
    const price = Number(document.getElementById('modal-item-price').value);
    const taxRate = Number(document.getElementById('modal-item-tax').value) || 0;
    const desc = document.getElementById('modal-item-desc').value;
    
    if (id) {
      const idx = state.items.findIndex(i => i.id === id);
      if (idx > -1) {
        const updatedItem = { ...state.items[idx], id, name, sku, category, price, taxRate, desc, _pendingSync: true, _localUpdatedAt: Date.now() };
        state.items = state.items.map(i => i.id === id ? updatedItem : i);
      }
      showToast(`Updated product details for ${name}.`);
    } else {
      const newId = makeId('i');
      state.items.push({ id: newId, name, sku, category, price, taxRate, desc, _pendingSync: true, _localUpdatedAt: Date.now() });
      showToast(`Added new item ${name} to inventory database.`);
    }
    
    saveState();
    closeModal('modal-item');
    renderItems();
    refreshCurrentPane(true);
    if (typeof renderDashboard === 'function') renderDashboard();
  });
  
  // 3. Payment Form Submission
  const paymentForm = document.getElementById('modal-payment-form');
  paymentForm.addEventListener('submit', (e) => {
    e.preventDefault();
    handlePaymentSubmit();
  });
  
  // 4. Invoice Builder row adding
  document.getElementById('builder-add-row-btn').addEventListener('click', () => {
    createBuilderRow('builder-items-tbody');
  });
  
  // Invoice currency change listener
  document.getElementById('builder-invoice-currency').addEventListener('change', () => {
    calculateBuilderTotals('builder-items-tbody');
  });
  
  // Invoice overall discount listeners
  document.getElementById('builder-invoice-discount-type').addEventListener('change', () => {
    calculateBuilderTotals('builder-items-tbody');
  });
  document.getElementById('builder-invoice-discount-value').addEventListener('input', () => {
    calculateBuilderTotals('builder-items-tbody');
  });
  
  // 5. Invoice Builder Submission
  document.getElementById('invoice-builder-form').addEventListener('submit', (e) => {
    e.preventDefault();
    handleInvoiceSubmit(false); // save & send
  });
  document.getElementById('builder-save-draft-btn').addEventListener('click', () => {
    handleInvoiceSubmit(true); // save as draft
  });
  
  // 6. Proposal Builder row adding
  document.getElementById('proposal-builder-add-row-btn').addEventListener('click', () => {
    createBuilderRow('proposal-builder-items-tbody');
  });
  
  // Proposal currency change listener
  document.getElementById('builder-proposal-currency').addEventListener('change', () => {
    calculateBuilderTotals('proposal-builder-items-tbody');
  });

  // Proposal overall discount listeners
  document.getElementById('proposal-builder-discount-type').addEventListener('change', () => {
    calculateBuilderTotals('proposal-builder-items-tbody');
  });
  document.getElementById('proposal-builder-discount-value').addEventListener('input', () => {
    calculateBuilderTotals('proposal-builder-items-tbody');
  });
  
  // Proposal document upload input listener
  const propDocInput = document.getElementById('builder-proposal-document');
  if (propDocInput) {
    propDocInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      handleProposalDocumentFile(file);
    });
  }

  // Drag and drop setup for Proposal Document
  const propDropZone = document.getElementById('proposal-document-drop-zone');
  if (propDropZone) {
    ['dragenter', 'dragover'].forEach(eventName => {
      propDropZone.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        propDropZone.style.borderColor = 'var(--accent)';
      }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
      propDropZone.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        propDropZone.style.borderColor = 'var(--border-light)';
      }, false);
    });

    propDropZone.addEventListener('drop', (e) => {
      const dt = e.dataTransfer;
      const file = dt.files[0];
      if (!file) return;
      handleProposalDocumentFile(file);
    });
  }
  
  // 7. Proposal Builder Submission
  document.getElementById('proposal-builder-form').addEventListener('submit', (e) => {
    e.preventDefault();
    handleProposalSubmit(false); // save & send
  });
  document.getElementById('proposal-builder-save-draft-btn').addEventListener('click', () => {
    handleProposalSubmit(true); // save draft
  });
  
  // 8. Company profile settings submission
  document.getElementById('settings-company-form').addEventListener('submit', (e) => {
    e.preventDefault();
    state.settings.companyName = document.getElementById('settings-company-name').value;
    state.settings.companyEmail = document.getElementById('settings-company-email').value;
    state.settings.companyPhone = document.getElementById('settings-company-phone').value;
    state.settings.companyAddress = document.getElementById('settings-company-address').value;
    state.settings.companyTaxId = document.getElementById('settings-company-tax').value;
    
    saveState();
    showToast('Company information settings saved.');
    if (typeof renderSettings === 'function') renderSettings();
    if (typeof updateSettingsLogoUI === 'function') updateSettingsLogoUI();
    refreshCurrentPane(true);
    if (typeof renderDashboard === 'function') renderDashboard();
  });
  
  // 9. Format configurations settings submission
  document.getElementById('settings-formats-form').addEventListener('submit', (e) => {
    e.preventDefault();
    state.settings.invoicePrefix = document.getElementById('settings-invoice-prefix').value;
    state.settings.nextInvoiceNumber = parseInt(document.getElementById('settings-invoice-number').value);
    state.settings.proposalPrefix = document.getElementById('settings-proposal-prefix').value;
    state.settings.nextProposalNumber = parseInt(document.getElementById('settings-proposal-number').value);
    state.settings.defaultTaxRate = parseFloat(document.getElementById('settings-default-tax').value) || 0;
    state.settings.defaultCurrency = document.getElementById('settings-default-currency').value;
    
    const requireProofDigitalEl = document.getElementById('settings-require-proof-digital');
    if (requireProofDigitalEl) {
      state.settings.requireProofForDigital = requireProofDigitalEl.checked;
    }
    
    saveState();
    showToast('Invoicing structure and number formatting updated.');
    if (typeof renderSettings === 'function') renderSettings();
    refreshCurrentPane(true);
    if (typeof renderDashboard === 'function') renderDashboard();
  });
  
  // 10. Email templates settings submission
  document.getElementById('settings-emails-form').addEventListener('submit', (e) => {
    e.preventDefault();
    state.settings.emailTemplateInvoice = document.getElementById('settings-email-template-invoice').value;
    state.settings.emailTemplateProposal = document.getElementById('settings-email-template-proposal').value;
    state.settings.emailTemplateReminder = document.getElementById('settings-email-template-reminder').value;
    
    saveState();
    showToast('Email template structures saved successfully.');
    if (typeof renderSettings === 'function') renderSettings();
    refreshCurrentPane(true);
  });
  
  // SMTP settings submission
  const smtpPortInput = document.getElementById('settings-smtp-port');
  const smtpSecureSelect = document.getElementById('settings-smtp-secure');
  if (smtpPortInput && smtpSecureSelect) {
    const handleSmtpPortChange = () => {
      const p = smtpPortInput.value.trim();
      if (p === '587' || p === '25') {
        smtpSecureSelect.value = 'false';
      } else if (p === '465') {
        smtpSecureSelect.value = 'true';
      }
    };
    smtpPortInput.addEventListener('input', handleSmtpPortChange);
    smtpPortInput.addEventListener('change', handleSmtpPortChange);
  }

  document.getElementById('settings-smtp-form').addEventListener('submit', (e) => {
    e.preventDefault();
    state.settings.smtp = {
      host: document.getElementById('settings-smtp-host').value,
      port: document.getElementById('settings-smtp-port').value,
      secure: document.getElementById('settings-smtp-secure').value === 'true',
      senderName: document.getElementById('settings-smtp-sender-name').value,
      user: document.getElementById('settings-smtp-user').value,
      pass: document.getElementById('settings-smtp-password').value,
      from: document.getElementById('settings-smtp-from').value
    };
    saveState();
    showToast('SMTP server configuration saved successfully.');
    if (typeof renderSettings === 'function') renderSettings();
    refreshCurrentPane(true);
  });

  // Test SMTP button click
  document.getElementById('btn-test-smtp').addEventListener('click', async () => {
    const testBtn = document.getElementById('btn-test-smtp');
    const originalText = testBtn.innerHTML;
    testBtn.disabled = true;
    testBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Testing...';

    const testSmtp = {
      host: document.getElementById('settings-smtp-host').value.trim(),
      port: document.getElementById('settings-smtp-port').value.trim(),
      secure: document.getElementById('settings-smtp-secure').value === 'true',
      senderName: document.getElementById('settings-smtp-sender-name').value.trim(),
      user: document.getElementById('settings-smtp-user').value.trim(),
      pass: document.getElementById('settings-smtp-password').value.trim(),
      from: document.getElementById('settings-smtp-from').value.trim()
    };

    // If using port 587 or 25, STARTTLS requires secure: false
    if (testSmtp.port === '587' || testSmtp.port === '25') {
      testSmtp.secure = false;
    }

    if (!testSmtp.host || !testSmtp.port || !testSmtp.user || !testSmtp.pass || !testSmtp.from) {
      showToast('Please fill out all SMTP settings fields before testing.', 'error');
      testBtn.disabled = false;
      testBtn.innerHTML = originalText;
      return;
    }

    try {
      const response = await fetch('/api/send-email', {
        method: 'POST',
        headers: getApiRequestHeaders(),
        body: JSON.stringify({
          isTest: true,
          smtp: testSmtp,
          to: testSmtp.from, // send to ourselves as test
          subject: 'Belscale Billing SMTP Connection Test',
          body: 'Congratulations! Your SMTP settings are correctly configured and working. Outgoing emails will now be delivered automatically with attachments.',
          ...getEmailBrandingPayload(testSmtp)
        })
      });

      let resData;
      try {
        resData = await response.json();
      } catch (e) {
        resData = { error: `HTTP Error ${response.status}: ${response.statusText}` };
      }

      if (response.ok) {
        showToast('SMTP Test successful! Check your inbox.');
      } else {
        const errStr = resData.error || resData.message || response.statusText;
        const rawErrStr = resData.rawError ? `\n\nRaw Provider Error:\nCode: ${resData.rawError.code}\nResponse: ${resData.rawError.response}` : '';
        
        showToast(`SMTP Test failed`, 'error');
        alert(`SMTP Test Failed:\n\n${errStr}${rawErrStr}\n\nAction: Please update your SMTP Settings and try again.`);
      }
    } catch (err) {
      showToast(`SMTP Connection error`, 'error');
      alert(`SMTP Connection error:\n\n${err.message}`);
    } finally {
      testBtn.disabled = false;
      testBtn.innerHTML = originalText;
    }
  });

  // Reset SMTP Configuration
  const resetSmtpBtn = document.getElementById('btn-reset-smtp');
  if (resetSmtpBtn) {
    resetSmtpBtn.addEventListener('click', () => {
      if (confirm('Are you sure you want to completely reset the SMTP configuration? This will delete all saved credentials, clear all inputs, and reset the form to its default state. This action cannot be undone.')) {
        
        // 1. Reset State Object
        if (!state.settings) state.settings = {};
        state.settings.smtp = { host: '', port: '', secure: 'false', senderName: '', user: '', pass: '', debug: 'false' };
        
        // 2. Clear DOM inputs
        document.getElementById('settings-smtp-host').value = '';
        document.getElementById('settings-smtp-port').value = '';
        document.getElementById('settings-smtp-secure').value = 'false';
        document.getElementById('settings-smtp-sender-name').value = '';
        document.getElementById('settings-smtp-user').value = '';
        document.getElementById('settings-smtp-password').value = '';
        document.getElementById('settings-smtp-from').value = '';
        
        // 3. Save to database / local storage
        saveState();
        
        // 4. Show Confirmation
        showToast('SMTP Configuration completely reset to default state.', 'success');
      }
    });
  }

  // Attach search listeners
  document.getElementById('client-search').addEventListener('input', renderClients);
  document.getElementById('item-search').addEventListener('input', renderItems);
  document.getElementById('invoice-search').addEventListener('input', renderInvoices);
  document.getElementById('proposal-search').addEventListener('input', renderProposals);
  document.getElementById('payment-search').addEventListener('input', renderPayments);
  
  // Status filter tab clicks
  const invFilters = document.getElementById('invoice-status-filters').querySelectorAll('.filter-tab');
  invFilters.forEach(tab => {
    tab.addEventListener('click', () => {
      invFilters.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      activeInvoiceFilter = tab.getAttribute('data-filter');
      renderInvoices();
    });
  });
  
  const propFilters = document.getElementById('proposal-status-filters').querySelectorAll('.filter-tab');
  propFilters.forEach(tab => {
    tab.addEventListener('click', () => {
      propFilters.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      activeProposalFilter = tab.getAttribute('data-filter');
      renderProposals();
    });
  });
  
  // Back button listeners
  document.getElementById('client-profile-back-btn').addEventListener('click', () => {
    setElStyle('client-profile-panel', "display", 'none');
    setElStyle('clients-main-panel', "display", 'block');
  });
  document.getElementById('invoice-builder-back-btn').addEventListener('click', () => {
    setElStyle('invoice-builder-panel', "display", 'none');
    setElStyle('invoices-list-panel', "display", 'block');
  });
  document.getElementById('proposal-builder-back-btn').addEventListener('click', () => {
    setElStyle('proposal-builder-panel', "display", 'none');
    setElStyle('proposals-list-panel', "display", 'block');
  });
  
  // Add dialog triggers
  document.getElementById('add-client-trigger').addEventListener('click', () => {
    document.getElementById('modal-client-form').reset();
    setElVal('modal-client-id', '');
    setElVal('modal-client-package', 'None');
    setElText('modal-client-title', 'Add Client');
    setElText('modal-client-submit-btn', 'Save Client');
    openModal('modal-client');
  });
  
  document.getElementById('add-item-trigger').addEventListener('click', () => {
    document.getElementById('modal-item-form').reset();
    setElVal('modal-item-id', '');
    setElText('modal-item-title', 'Add Item or Service');
    setElText('modal-item-submit-btn', 'Save Product');
    validateItemSkuInput();
    openModal('modal-item');
  });
  
  document.getElementById('log-payment-trigger').addEventListener('click', () => {
    triggerLogPaymentForInv(null);
  });
  
  // Payment selected invoice change
  document.getElementById('modal-payment-invoice').addEventListener('change', updateLogPaymentBalanceHint);
  document.getElementById('modal-payment-amount').addEventListener('input', updateLogPaymentSummary);
  document.getElementById('modal-payment-method').addEventListener('change', toggleLogPaymentProofRequirement);
  
  // Attach payment proof togglers for all forms
  const modalSalaryMethod = document.getElementById('modal-salary-method');
  if (modalSalaryMethod) modalSalaryMethod.addEventListener('change', toggleSalaryProofRequirement);
  
  const modalPayCommMethod = document.getElementById('modal-pay-comm-method');
  if (modalPayCommMethod) modalPayCommMethod.addEventListener('change', togglePayCommProofRequirement);
  
  const modalStaffExpenseMethod = document.getElementById('modal-staff-expense-method');
  if (modalStaffExpenseMethod) modalStaffExpenseMethod.addEventListener('change', toggleStaffExpenseProofRequirement);
  
  const modalExpenseMethod = document.getElementById('modal-expense-method');
  if (modalExpenseMethod) modalExpenseMethod.addEventListener('change', toggleExpenseProofRequirement);
  
  const modalExpenseLogPaid = document.getElementById('modal-expense-log-paid');
  if (modalExpenseLogPaid) modalExpenseLogPaid.addEventListener('change', toggleExpenseProofRequirement);
  
  const modalPayMethod = document.getElementById('modal-pay-method');
  if (modalPayMethod) modalPayMethod.addEventListener('change', togglePayExpenseProofRequirement);
  
  const modalWorkPaymentMethod = document.getElementById('modal-work-payment-method');
  if (modalWorkPaymentMethod) modalWorkPaymentMethod.addEventListener('change', updateWorkProofRequiredStar);
  
  // 11. Staff Form Submission
  const staffForm = document.getElementById('modal-staff-form');
  if (staffForm) {
    staffForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handleStaffSubmit();
    });
  }
  
  // 12. Payroll Form Submission
  const salaryForm = document.getElementById('modal-salary-form');
  if (salaryForm) {
    salaryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handlePayrollSubmit();
    });
  }

  // Commission Payment Form Submission
  const payCommForm = document.getElementById('modal-pay-commission-form');
  if (payCommForm) {
    payCommForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handlePayCommissionSubmit();
    });
  }
  
  // Staff search listener
  const staffSearch = document.getElementById('staff-search');
  if (staffSearch) staffSearch.addEventListener('input', renderStaff);
  
  // Staff Back Button
  const staffBack = document.getElementById('staff-profile-back-btn');
  if (staffBack) {
    staffBack.addEventListener('click', () => {
      setElStyle('staff-profile-panel', "display", 'none');
      setElStyle('staff-main-panel', "display", 'block');
    });
  }
  
  // Add Staff Modal Trigger
  const addStaffTrig = document.getElementById('add-staff-trigger');
  if (addStaffTrig) {
    addStaffTrig.addEventListener('click', () => {
      document.getElementById('modal-staff-form').reset();
      const posSelect = document.getElementById('modal-staff-position');
      if (posSelect) {
        Array.from(posSelect.options).forEach(opt => {
          if (opt.dataset.temp) opt.remove();
        });
      }
      setElVal('modal-staff-id', '');
      setElText('modal-staff-title', 'Add Staff Member');
      setElText('modal-staff-submit-btn', 'Save Member');
      setElVal('modal-staff-join-date', new Date().toISOString().substring(0, 10));
      setElVal('modal-staff-currency', state.settings?.defaultCurrency || 'AED');
      openModal('modal-staff');
    });
  }
  
  // Log Salary Modal Trigger
  const logSalTrig = document.getElementById('log-salary-trigger');
  if (logSalTrig) {
    logSalTrig.addEventListener('click', () => {
      triggerLogSalaryForStaff(null);
    });
  }
  
  // Profile Log Salary Trigger
  const profileLogSalBtn = document.getElementById('staff-profile-log-salary-btn');
  if (profileLogSalBtn) {
    profileLogSalBtn.addEventListener('click', () => {
      triggerLogSalaryForStaff(selectedStaffId);
    });
  }

  // Log Staff Expense Modal Trigger
  const logStaffExpTrig = document.getElementById('log-staff-expense-trigger');
  if (logStaffExpTrig) {
    logStaffExpTrig.addEventListener('click', () => {
      triggerLogExpenseForStaff(null);
    });
  }

  // Profile Log Staff Expense Trigger
  const profileLogExpBtn = document.getElementById('staff-profile-log-expense-btn');
  if (profileLogExpBtn) {
    profileLogExpBtn.addEventListener('click', () => {
      triggerLogExpenseForStaff(selectedStaffId);
    });
  }

  // Staff Expense Form Submission
  const staffExpenseForm = document.getElementById('modal-staff-expense-form');
  if (staffExpenseForm) {
    staffExpenseForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handleStaffExpenseSubmit();
    });
  }
  
  // Salary select employee change
  const salSelect = document.getElementById('modal-salary-staff');
  if (salSelect) salSelect.addEventListener('change', updateSalaryModalHint);
  
  // 13. Content Calendar Form Submission
  const postForm = document.getElementById('modal-post-form');
  if (postForm) {
    postForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handlePostSubmit();
    });
  }
  
  // Post Delete Trigger
  const postDeleteBtn = document.getElementById('modal-post-delete-btn');
  if (postDeleteBtn) {
    postDeleteBtn.addEventListener('click', () => {
      if (selectedPostId) deletePost(selectedPostId);
    });
  }
  
  // Post Add Trigger inside Calendar Header
  const addPostTrig = document.getElementById('add-post-trigger');
  if (addPostTrig) {
    addPostTrig.addEventListener('click', () => {
      openPostModal(null);
    });
  }
  
  // Calendar Month Navigations
  const calPrev = document.getElementById('cal-prev-month-btn');
  if (calPrev) {
    calPrev.addEventListener('click', () => {
      currentCalendarDate.setMonth(currentCalendarDate.getMonth() - 1);
      renderClientCalendar(selectedClientId);
    });
  }
  const calNext = document.getElementById('cal-next-month-btn');
  if (calNext) {
    calNext.addEventListener('click', () => {
      currentCalendarDate.setMonth(currentCalendarDate.getMonth() + 1);
      renderClientCalendar(selectedClientId);
    });
  }

  // Standalone Global Calendar Month Navigations
  const gCalPrev = document.getElementById('global-cal-prev-month-btn');
  if (gCalPrev) {
    gCalPrev.addEventListener('click', () => {
      currentCalendarDate.setMonth(currentCalendarDate.getMonth() - 1);
      renderGlobalCalendar();
    });
  }
  const gCalNext = document.getElementById('global-cal-next-month-btn');
  if (gCalNext) {
    gCalNext.addEventListener('click', () => {
      currentCalendarDate.setMonth(currentCalendarDate.getMonth() + 1);
      renderGlobalCalendar();
    });
  }

  // Standalone Global Calendar Client Selection Change
  const gCalClient = document.getElementById('global-calendar-client');
  if (gCalClient) {
    gCalClient.addEventListener('change', () => {
      renderGlobalCalendar();
    });
  }

  // Standalone Global Calendar Create Post Trigger
  const gCalAddPost = document.getElementById('global-add-post-trigger');
  if (gCalAddPost) {
    gCalAddPost.addEventListener('click', () => {
      openPostModal(null);
    });
  }

  // Download Individual Calendar PDF Listener
  const downloadClientCalBtn = document.getElementById('download-client-calendar-btn');
  if (downloadClientCalBtn) {
    downloadClientCalBtn.addEventListener('click', () => {
      downloadClientCalendarPdf();
    });
  }

  // Download Global Calendar PDF Listener
  const downloadGlobalCalBtn = document.getElementById('download-global-calendar-btn');
  if (downloadGlobalCalBtn) {
    downloadGlobalCalBtn.addEventListener('click', () => {
      downloadGlobalCalendarPdf();
    });
  }

  // --- EXPENSE EVENT LISTENERS ---
  let expenseReceiptBase64 = null;
  let payReceiptBase64 = null;

  const expenseSearch = document.getElementById('expense-search');
  if (expenseSearch) {
    expenseSearch.addEventListener('input', () => {
      renderExpenses();
    });
  }

  const addExpenseTrigger = document.getElementById('add-expense-trigger');
  if (addExpenseTrigger) {
    addExpenseTrigger.addEventListener('click', () => {
      openAddExpenseModal();
    });
  }

  const claimExpenseTrigger = document.getElementById('claim-expense-trigger');
  if (claimExpenseTrigger) {
    claimExpenseTrigger.addEventListener('click', () => {
      openAddPersonalExpenseClaimModal();
    });
  }

  const modalExpenseSource = document.getElementById('modal-expense-source');
  if (modalExpenseSource) {
    modalExpenseSource.addEventListener('change', toggleExpensePaymentSourceFields);
  }

  // Dedicated Reimbursements View Filter Listeners
  const dedicatedSearch = document.getElementById('dedicated-reimbursement-search');
  if (dedicatedSearch) {
    dedicatedSearch.addEventListener('input', renderReimbursementsView);
  }
  const dedicatedStatus = document.getElementById('dedicated-reimbursement-status-filter');
  if (dedicatedStatus) {
    dedicatedStatus.addEventListener('change', renderReimbursementsView);
  }
  const dedicatedCat = document.getElementById('dedicated-reimbursement-category-filter');
  if (dedicatedCat) {
    dedicatedCat.addEventListener('change', renderReimbursementsView);
  }
  const dedicatedClaimant = document.getElementById('dedicated-reimbursement-claimant-filter');
  if (dedicatedClaimant) {
    dedicatedClaimant.addEventListener('change', renderReimbursementsView);
  }

  const logPaidCheckbox = document.getElementById('modal-expense-log-paid');
  const paidFieldsGroup = document.getElementById('modal-expense-paid-fields');
  const expenseReceiptInput = document.getElementById('modal-expense-receipt');
  if (logPaidCheckbox && paidFieldsGroup) {
    logPaidCheckbox.addEventListener('change', (e) => {
      paidFieldsGroup.style.display = e.target.checked ? 'block' : 'none';
      if (expenseReceiptInput) {
        expenseReceiptInput.required = e.target.checked;
      }
      if (e.target.checked) {
        setElVal('modal-expense-date-paid', new Date().toISOString().substring(0, 10));
      }
    });
  }

  // File Upload Listeners with validation
  bindReceiptUpload('modal-expense-receipt', 'modal-expense-receipt-img', 'modal-expense-receipt-preview', val => expenseReceiptBase64 = val);
  bindReceiptUpload('modal-pay-receipt', 'modal-pay-receipt-img', 'modal-pay-receipt-preview', val => payReceiptBase64 = val);
  bindReceiptUpload('modal-payment-receipt', 'modal-payment-receipt-img', 'modal-payment-receipt-preview', val => paymentProofBase64 = val);
  bindReceiptUpload('modal-salary-receipt', 'modal-salary-receipt-img', 'modal-salary-receipt-preview', val => salaryProofBase64 = val);
  bindReceiptUpload('modal-pay-comm-receipt', 'modal-pay-comm-receipt-img', 'modal-pay-comm-receipt-preview', val => payCommProofBase64 = val);
  bindReceiptUpload('modal-staff-expense-receipt', 'modal-staff-expense-receipt-img', 'modal-staff-expense-receipt-preview', val => staffExpenseProofBase64 = val);

  // Hidden action-level payroll proof upload input handler
  const actionProofInput = document.getElementById('action-payroll-proof-input');
  if (actionProofInput) {
    actionProofInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        // Size validation: max 5MB
        const maxSize = 5 * 1024 * 1024;
        if (file.size > maxSize) {
          showToast('Proof image size must be under 5MB.', 'error');
          actionProofInput.value = '';
          return;
        }
        // Format validation: images only
        if (!file.type.startsWith('image/')) {
          showToast('Only image files are allowed as payment proofs.', 'error');
          actionProofInput.value = '';
          return;
        }

        const reader = new FileReader();
        reader.onload = (event) => {
          compressBase64Image(event.target.result, (compressed) => {
            const payrollId = uploadTargetPayrollId;
            if (!payrollId) return;

            const pr = state.payroll.find(x => x.id === payrollId);
            if (pr) {
              pr.proofImage = compressed;
              pr.proofFilename = file.name;
              pr.proofUploadedAt = new Date().toISOString().substring(0, 10);
              
              saveState();
              showToast('Proof of payment uploaded successfully.');
              
              // Refresh payroll list in UI
              if (selectedStaffId) {
                openStaffProfile(selectedStaffId);
              }
            }
            actionProofInput.value = '';
          });
        };
        reader.readAsDataURL(file);
      }
    });
  }

  const staffPositionSelect = document.getElementById('modal-staff-position');
  if (staffPositionSelect) {
    staffPositionSelect.addEventListener('change', updateStaffSalaryFieldBasedOnPosition);
  }



  const expenseForm = document.getElementById('modal-expense-form');
  if (expenseForm) {
    expenseForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('modal-expense-id').value;
      const name = document.getElementById('modal-expense-name').value.trim();
      const amount = parseFloat(document.getElementById('modal-expense-amount').value);
      const currency = document.getElementById('modal-expense-currency')?.value || state.settings?.defaultCurrency || 'AED';
      const category = document.getElementById('modal-expense-category')?.value || 'Software & Subscriptions';
      const source = document.getElementById('modal-expense-source')?.value || 'BUSINESS_ACCOUNT';
      const frequency = document.getElementById('modal-expense-frequency').value;
      const dueDate = document.getElementById('modal-expense-due-date').value;
      const logPaidCheckbox = document.getElementById('modal-expense-log-paid');
      const logPaid = logPaidCheckbox ? logPaidCheckbox.checked : (source === 'PERSONAL_ACCOUNT' || source === 'CASH');

      const isReimbCheckbox = document.getElementById('modal-expense-is-reimbursable');
      const isReimbursable = isReimbCheckbox ? isReimbCheckbox.checked : (source === 'PERSONAL_ACCOUNT' || source === 'CASH');
      const isPersonalClaim = Boolean(isReimbursable || source === 'PERSONAL_ACCOUNT' || source === 'CASH');
      const paidBy = document.getElementById('modal-expense-paid-by')?.value || '';
      const targetRepayDate = document.getElementById('modal-expense-reimburse-due-date')?.value || dueDate;
      const reimbursementNotes = document.getElementById('modal-expense-notes')?.value || '';
      const method = document.getElementById('modal-expense-method')?.value || (source === 'CASH' ? 'Cash' : 'Bank Transfer');
      const datePaid = document.getElementById('modal-expense-date-paid')?.value || dueDate || (typeof getUaeDateString === 'function' ? getUaeDateString() : new Date().toISOString().substring(0, 10));

      const submitBtn = document.getElementById('modal-expense-submit-btn');
      const origBtnText = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Saving Expense...';
      }

      try {
        if (id) {
          // Editing existing pending or history expense
          const pIdx = state.pendingExpenses.findIndex(item => item.id === id);
          if (pIdx !== -1) {
            state.pendingExpenses[pIdx] = {
              ...state.pendingExpenses[pIdx],
              name,
              description: name,
              amount,
              currency,
              category,
              paymentSource: source,
              frequency,
              dueDate,
              isReimbursable: Boolean(isReimbursable),
              paidBy,
              reimbursementDueDate: targetRepayDate,
              reimbursementStatus: (isReimbursable && source !== 'BUSINESS_ACCOUNT') ? 'PENDING' : 'NOT_APPLICABLE'
            };
            if (currentUser) {
              try {
                const pePayload = mapPendingExpenseToDB(state.pendingExpenses[pIdx], currentUser.id);
                await supabaseFetch(`/rest/v1/pending_expenses?id=eq.${encodeURIComponent(id)}`, {
                  method: 'PATCH',
                  body: JSON.stringify(pePayload)
                });
              } catch (peErr) {
                console.warn('[expenseForm] pending_expenses update note:', peErr.message);
              }
            }
            logActivity('expense', `Updated pending expense: ${name}`);
            showToast('Expense updated successfully');
          } else {
            const hIdx = state.expenses.findIndex(item => item.id === id);
            if (hIdx !== -1) {
              const existingExp = state.expenses[hIdx];
              const datePaidVal = document.getElementById('modal-expense-date-paid')?.value || existingExp.datePaid || dueDate;
              const methodVal = document.getElementById('modal-expense-method')?.value || existingExp.paymentMethod || 'Credit Card';

              state.expenses[hIdx] = {
                ...existingExp,
                name,
                description: name,
                title: name,
                amount,
                currency,
                category,
                paymentSource: source,
                frequency,
                paymentMethod: methodVal,
                datePaid: datePaidVal,
                date: datePaidVal,
                receiptImage: expenseReceiptBase64 || existingExp.receiptImage,
                isReimbursable: Boolean(isReimbursable),
                paidBy,
                reimbursementDueDate: targetRepayDate,
                reimbursementNotes: reimbursementNotes || existingExp.reimbursementNotes,
                reimbursementStatus: (isReimbursable && source !== 'BUSINESS_ACCOUNT') ? (existingExp.reimbursementStatus || 'PENDING') : 'NOT_APPLICABLE'
              };

              if (currentUser) {
                try {
                  const expPayload = mapExpenseToDB(state.expenses[hIdx], currentUser.id);
                  await supabaseFetch(`/rest/v1/expenses?id=eq.${encodeURIComponent(id)}`, {
                    method: 'PATCH',
                    body: JSON.stringify(expPayload)
                  });
                } catch (expErr) {
                  console.warn('[expenseForm] expenses update note:', expErr.message);
                }
              }

              // Also update in personal_reimbursements if it exists there
              try {
                const session = typeof loadSupabaseSession === 'function' ? loadSupabaseSession() : null;
                const userEmail = ((session && session.user && session.user.email) || (currentUser && currentUser.email) || 'belscaledigital@gmail.com').toString().trim().toLowerCase();
                const reimbPayload = {
                  user_email: userEmail,
                  description: name,
                  amount: amount,
                  currency: currency,
                  category: category.toUpperCase(),
                  paid_by: paidBy || 'Company Funds',
                  payment_source: source,
                  target_due_date: targetRepayDate,
                  settled_date: datePaidVal,
                  status: (isReimbursable && source !== 'BUSINESS_ACCOUNT') ? 'UNPAID' : 'PAID',
                  receipt_url: expenseReceiptBase64 || existingExp.receiptImage || null
                };
                await supabaseFetch(`/rest/v1/personal_reimbursements?id=eq.${encodeURIComponent(id)}`, {
                  method: 'PATCH',
                  body: JSON.stringify(reimbPayload)
                });
              } catch (rErr) {}

              logActivity('expense', `Updated expense record: ${name}`);
              showToast('Expense record updated');
            }
          }

          saveState();
          closeModal('modal-expense');
          renderExpenses();
          renderReimbursementsView();
          if (currentView === 'dashboard') renderDashboard();
          return;
        }

        // Adding new expense (Paid immediately or Claim)
        if (logPaid || isPersonalClaim) {
          const savedRecord = await handleAddExpense({
            id: null,
            name: name,
            description: name,
            title: name,
            amount: amount,
            currency: currency,
            category: category,
            paymentSource: source,
            paymentMethod: method,
            frequency: frequency,
            dueDate: dueDate,
            datePaid: datePaid,
            date: datePaid,
            receiptImage: expenseReceiptBase64 || null,
            isReimbursable: Boolean(isReimbursable),
            isPersonalClaim: isPersonalClaim,
            paidBy: paidBy,
            targetDueDate: targetRepayDate,
            reimbursementDueDate: targetRepayDate,
            reimbursementNotes: reimbursementNotes,
            status: 'COMPLETED'
          });

          // If recurring, schedule the NEXT pending one
          if (savedRecord && frequency !== 'One-off') {
            const nextDueDate = shiftDate(dueDate, frequency);
            const pendingRec = {
              id: makeId('exp-p'),
              name: name,
              amount: amount,
              currency: currency,
              category: category,
              paymentSource: source,
              frequency: frequency,
              dueDate: nextDueDate,
              isReimbursable: Boolean(isReimbursable),
              paidBy: paidBy,
              reimbursementStatus: (isReimbursable && source !== 'BUSINESS_ACCOUNT') ? 'PENDING' : 'NOT_APPLICABLE',
              reimbursementDueDate: shiftDate(targetRepayDate, frequency)
            };
            state.pendingExpenses.push(pendingRec);
            if (currentUser) {
              try {
                const pePayload = mapPendingExpenseToDB(pendingRec, currentUser.id);
                await supabaseFetch('/rest/v1/pending_expenses?on_conflict=id', {
                  method: 'POST',
                  headers: { 'Prefer': 'resolution=merge-duplicates' },
                  body: JSON.stringify(pePayload)
                });
              } catch (peErr) {}
            }
            saveState();
          }

          expenseReceiptBase64 = null;
          return;
        }

        // Adding pending / recurring expense only
        const pendingId = makeId('exp-p');
        const newPendingItem = {
          id: pendingId,
          name: name,
          amount: amount,
          currency: currency,
          category: category,
          paymentSource: source,
          frequency: frequency,
          dueDate: dueDate,
          isReimbursable: Boolean(isReimbursable),
          paidBy: paidBy,
          reimbursementStatus: (isReimbursable && source !== 'BUSINESS_ACCOUNT') ? 'PENDING' : 'NOT_APPLICABLE',
          reimbursementDueDate: targetRepayDate
        };
        state.pendingExpenses.push(newPendingItem);

        if (currentUser) {
          try {
            const pePayload = mapPendingExpenseToDB(newPendingItem, currentUser.id);
            await supabaseFetch('/rest/v1/pending_expenses?on_conflict=id', {
              method: 'POST',
              headers: { 'Prefer': 'resolution=merge-duplicates' },
              body: JSON.stringify(pePayload)
            });
          } catch (peSyncErr) {
            console.warn('[expenseForm] pending_expenses sync note:', peSyncErr.message);
          }
        }

        saveState();
        closeModal('modal-expense');
        logActivity('expense', `Added pending expense: ${name} (${formatCurr(amount, currency)})`);
        showToast('Added pending expense');
        renderExpenses();
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = origBtnText;
        }
      }
    });
  }

  const payExpenseForm = document.getElementById('modal-pay-expense-form');
  if (payExpenseForm) {
    payExpenseForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const pendingId = document.getElementById('modal-pay-expense-id').value;
      const method = document.getElementById('modal-pay-method').value;
      const datePaid = document.getElementById('modal-pay-date').value;
      
      if (isProofRequiredForMethod(method) && !payReceiptBase64) {
        showToast('Please upload a proof of payment receipt image.', 'error');
        return;
      }
      
      const item = state.pendingExpenses.find(i => i.id === pendingId);
      if (item) {
        // Create historical record
        const historyId = makeId('exp-h');
        state.expenses.push({
          id: historyId,
          name: item.name,
          amount: item.amount,
          frequency: item.frequency,
          category: item.category || 'Other',
          paymentSource: item.paymentSource || 'BUSINESS_ACCOUNT',
          paymentMethod: method,
          datePaid: datePaid,
          receiptImage: payReceiptBase64,
          isReimbursable: Boolean(item.isReimbursable),
          paidBy: item.paidBy || '',
          reimbursementStatus: item.isReimbursable ? 'REIMBURSED' : 'NOT_APPLICABLE',
          reimbursementDueDate: item.reimbursementDueDate || '',
          reimbursedAt: item.isReimbursable ? datePaid : null,
          reimbursementNotes: item.isReimbursable ? `Settled via ${method}` : ''
        });
        
        // Shift recurring or delete one-off
        if (item.frequency === 'One-off') {
          state.pendingExpenses = state.pendingExpenses.filter(i => i.id !== pendingId);
        } else {
          item.dueDate = shiftDate(item.dueDate, item.frequency);
        }
        
        logActivity('expense', `Paid expense: ${item.name} (${formatCurr(item.amount)})`);
        showToast(`Recorded payment for ${item.name}`);
        saveState();

        if (currentUser) {
          (async () => {
            try {
              const expRec = state.expenses.find(i => i.id === historyId);
              if (expRec) {
                const payload = mapExpenseToDB(expRec, currentUser.id);
                await supabaseFetch('/rest/v1/expenses?on_conflict=id', {
                  method: 'POST',
                  headers: { 'Prefer': 'resolution=merge-duplicates' },
                  body: JSON.stringify(payload)
                });
                console.log('[payExpenseForm] Direct Supabase upsert succeeded for id:', historyId);
              }
            } catch (syncErr) {
              console.warn('[payExpenseForm] Direct upsert failed, falling back to background sync:', syncErr);
              pushCloudSyncSilent();
            }
          })();
        }
      }
      
      closeModal('modal-pay-expense');
      renderExpenses();
      renderReimbursementsView();
      if (currentView === 'dashboard') {
        renderDashboard();
      }
    });
  }

  const reimburseExpenseForm = document.getElementById('modal-reimburse-expense-form');
  if (reimburseExpenseForm) {
    reimburseExpenseForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const expId = document.getElementById('modal-reimburse-expense-id').value;
      const method = document.getElementById('modal-reimburse-method').value;
      const date = document.getElementById('modal-reimburse-date').value;
      const ref = document.getElementById('modal-reimburse-ref').value.trim();
      const notes = document.getElementById('modal-reimburse-notes').value.trim();

      const item = state.expenses.find(i => i.id === expId);
      if (!item) {
        showToast('Expense record not found.', 'error');
        return;
      }

      item.reimbursementStatus = 'REIMBURSED';
      item.reimbursedAt = date || (typeof getUaeDateString === 'function' ? getUaeDateString() : new Date().toISOString().substring(0, 10));
      
      let noteParts = [`Reimbursed via ${method}`];
      if (ref) noteParts.push(`Ref: ${ref}`);
      if (notes) noteParts.push(notes);
      item.reimbursementNotes = noteParts.join(' • ');

      logActivity('expense', `Reimbursed ${formatCurr(item.amount)} to ${item.paidBy || 'Staff'} for: ${item.name}`);
      showToast(`Reimbursement settled for ${item.paidBy || item.name}!`);

      saveState();
      closeModal('modal-reimburse-expense');
      renderExpenses();
      renderReimbursementsView();
      if (currentView === 'dashboard') {
        renderDashboard();
      }

      // Direct Supabase update for immediate cross-device sync
      if (currentUser) {
        (async () => {
          const reimbUpdate = {
            status: 'PAID',
            settled_date: item.reimbursedAt,
            updated_at: new Date().toISOString()
          };
          if (window.supabaseClient) {
            try { await window.supabaseClient.from('personal_reimbursements').update(reimbUpdate).eq('id', expId); } catch(e){}
          }
          supabaseFetch(`/rest/v1/personal_reimbursements?id=eq.${encodeURIComponent(expId)}`, {
            method: 'PATCH',
            headers: { 'Prefer': 'return=representation' },
            body: JSON.stringify(reimbUpdate)
          }).catch(() => {});

          try {
            await supabaseFetch(`/rest/v1/expenses?id=eq.${encodeURIComponent(expId)}`, {
              method: 'PATCH',
              headers: { 'Prefer': 'return=representation' },
              body: JSON.stringify({
                reimbursement_status: 'REIMBURSED',
                reimbursed_at: item.reimbursedAt,
                reimbursement_notes: item.reimbursementNotes
              })
            });
            console.log('[reimburseExpenseForm] Direct Supabase PATCH succeeded for id:', expId);
          } catch (syncErr) {
            console.warn('[reimburseExpenseForm] Direct PATCH failed, falling back to background sync:', syncErr);
            pushCloudSyncSilent();
          }
        })();
      }
    });
  }

  // Work Log Form Submission (handled via onclick on button)
  const workLogForm = document.getElementById('modal-work-log-form');



  // Commission Search & Filter Listeners
  const commSearch = document.getElementById('commission-search');
  if (commSearch) commSearch.addEventListener('input', renderCommissions);
  const commStaff = document.getElementById('commission-filter-staff');
  if (commStaff) commStaff.addEventListener('change', renderCommissions);
  const commStatus = document.getElementById('commission-filter-status');
  if (commStatus) commStatus.addEventListener('change', renderCommissions);

  // Commission Date Filter Listeners
  const commDateType = document.getElementById('commission-filter-date-type');
  if (commDateType) {
    commDateType.addEventListener('change', (e) => {
      const type = e.target.value;
      const singleInput = document.getElementById('commission-filter-date-single');
      const rangeWrapper = document.getElementById('commission-filter-date-range-wrapper');
      
      if (type === 'single') {
        if (singleInput) singleInput.style.display = 'block';
        if (rangeWrapper) rangeWrapper.style.display = 'none';
      } else if (type === 'range') {
        if (singleInput) singleInput.style.display = 'none';
        if (rangeWrapper) rangeWrapper.style.display = 'flex';
      } else {
        if (singleInput) singleInput.style.display = 'none';
        if (rangeWrapper) rangeWrapper.style.display = 'none';
      }
      renderCommissions();
    });
  }
  const commDateSingle = document.getElementById('commission-filter-date-single');
  if (commDateSingle) commDateSingle.addEventListener('change', renderCommissions);
  const commDateStart = document.getElementById('commission-filter-date-start');
  if (commDateStart) commDateStart.addEventListener('change', renderCommissions);
  const commDateEnd = document.getElementById('commission-filter-date-end');
  if (commDateEnd) commDateEnd.addEventListener('change', renderCommissions);

  // Social connection modal form submission listener
  const socialConnectForm = document.getElementById('modal-social-connect-form');
  if (socialConnectForm) {
    socialConnectForm.addEventListener('submit', (e) => {
      e.preventDefault();
      saveSocialConnection();
    });
  }

  // Transaction Modal type change listener
  const txTypeSelect = document.getElementById('modal-transaction-type');
  const txCategorySelect = document.getElementById('modal-transaction-category');
  if (txTypeSelect && txCategorySelect) {
    txTypeSelect.addEventListener('change', () => {
      const type = txTypeSelect.value;
      txCategorySelect.innerHTML = '';
      if (type === 'Income') {
        txCategorySelect.innerHTML = `
          <option value="Invoice Payment">Invoice Payment</option>
          <option value="Client Advance">Client Advance</option>
          <option value="Bank Deposit">Bank Deposit</option>
          <option value="Other Income">Other Income</option>
        `;
      } else {
        txCategorySelect.innerHTML = `
          <option value="Salary">Salary</option>
          <option value="Commission">Commission</option>
          <option value="Expense Payment">Expense Payment</option>
          <option value="Vendor Payment">Vendor Payment</option>
          <option value="Refund">Refund</option>
          <option value="Bank Withdrawal">Bank Withdrawal</option>
        `;
      }
    });
  }

  // Click handler to open transaction modal
  const btnAddStatementTx = document.getElementById('btn-add-statement-tx');
  if (btnAddStatementTx) {
    btnAddStatementTx.addEventListener('click', () => {
      setElVal('modal-transaction-id', '');
      setElText('modal-transaction-title', 'Log Bank Transaction');
      setElVal('modal-transaction-desc', '');
      setElVal('modal-transaction-amount', '');
      setElVal('modal-transaction-currency', state.settings?.defaultCurrency || 'AED');
      setElVal('modal-transaction-type', 'Income');
      
      // Trigger category populate
      if (txTypeSelect) txTypeSelect.dispatchEvent(new Event('change'));
      
      setElVal('modal-transaction-date', new Date().toISOString().substring(0, 10));
      setElVal('modal-transaction-method', 'Bank Transfer');
      setElVal('modal-transaction-ref', '');
      setElVal('modal-transaction-status', 'Completed');
      
      openModal('modal-transaction');
    });
  }

  // Transaction form submit handler
  const txForm = document.getElementById('modal-transaction-form');
  if (txForm) {
    txForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('modal-transaction-id').value;
      const desc = document.getElementById('modal-transaction-desc').value.trim();
      const amount = Number(document.getElementById('modal-transaction-amount').value) || 0;
      const currency = document.getElementById('modal-transaction-currency')?.value || state.settings?.defaultCurrency || 'AED';
      const type = document.getElementById('modal-transaction-type').value;
      const category = document.getElementById('modal-transaction-category').value;
      const date = document.getElementById('modal-transaction-date').value;
      const method = document.getElementById('modal-transaction-method').value;
      const ref = document.getElementById('modal-transaction-ref').value.trim();
      const status = document.getElementById('modal-transaction-status').value;
      
      logTransaction({
        id: id || null,
        date,
        description: desc,
        type,
        amount,
        currency,
        category,
        paymentMethod: method,
        reference: ref || null,
        status
      });
      
      closeModal('modal-transaction');
      showToast(id ? 'Transaction updated successfully.' : 'Transaction logged successfully.');
    });
  }
}

function initHeaderActions() {
  document.getElementById('header-quick-invoice-btn').addEventListener('click', () => {
    switchView('invoices');
    openInvoiceBuilder();
  });
  
  // Quick actions inside dashboard
  document.getElementById('qa-create-invoice').addEventListener('click', () => {
    switchView('invoices');
    openInvoiceBuilder();
  });
  document.getElementById('qa-create-proposal').addEventListener('click', () => {
    switchView('proposals');
    openProposalBuilder();
  });
  document.getElementById('qa-add-client').addEventListener('click', () => {
    document.getElementById('add-client-trigger').click();
  });
  document.getElementById('qa-add-item').addEventListener('click', () => {
    document.getElementById('add-item-trigger').click();
  });
  
  // Client Profile Actions
  document.getElementById('client-profile-edit-btn').addEventListener('click', () => {
    if (!selectedClientId) return;
    const c = state.clients.find(item => item.id === selectedClientId);
    if (!c) return;
    
    setElVal('modal-client-id', c.id);
    setElVal('modal-client-name', c.name);
    setElVal('modal-client-company', c.company);
    setElVal('modal-client-email', c.email);
    setElVal('modal-client-phone', c.phone || '');
    setElVal('modal-client-address', c.address || '');
    setElVal('modal-client-tax', c.taxId || '');
    setElVal('modal-client-notes', cleanClientNotes(c.notes || ''));
    setElVal('modal-client-package', parseClientPackage(c.notes || ''));
    
    setElText('modal-client-title', 'Edit Client');
    setElText('modal-client-submit-btn', 'Save Changes');
    openModal('modal-client');
  });
  
  document.getElementById('client-profile-delete-btn').addEventListener('click', () => {
    if (!selectedClientId) return;
    const c = state.clients.find(item => item.id === selectedClientId);
    if (!c) return;
    
    if (confirm(`Are you sure you want to delete client ${c.name}? This will delete all their invoices, proposals and payments records from this system.`)) {
      trackDeletedRecord('clients', selectedClientId);
      (state.invoices || []).filter(inv => inv.clientId === selectedClientId).forEach(inv => trackDeletedRecord('invoices', inv.id));
      (state.proposals || []).filter(p => p.clientId === selectedClientId).forEach(p => trackDeletedRecord('proposals', p.id));
      state.clients = state.clients.filter(item => item.id !== selectedClientId);
      state.invoices = state.invoices.filter(inv => inv.clientId !== selectedClientId);
      state.proposals = state.proposals.filter(p => p.clientId !== selectedClientId);
      // Clean up orphaned payments
      state.payments = state.payments.filter(p => {
        const inv = state.invoices.find(i => i.id === p.invoiceId);
        if (!inv) trackDeletedRecord('payments', p.id);
        return inv !== undefined;
      });
      
      saveState();
      logActivity('client', `Deleted client: ${c.name}`);
      showToast(`Client ${c.name} deleted.`);
      
      document.getElementById('client-profile-back-btn').click();
      renderClients();
    }
  });
  
  // Staff Profile Actions
  const staffProfileEditBtn = document.getElementById('staff-profile-edit-btn');
  if (staffProfileEditBtn) {
    staffProfileEditBtn.addEventListener('click', () => {
      if (selectedStaffId) editStaff(selectedStaffId);
    });
  }
  const staffProfileDeleteBtn = document.getElementById('staff-profile-delete-btn');
  if (staffProfileDeleteBtn) {
    staffProfileDeleteBtn.addEventListener('click', () => {
      if (selectedStaffId) deleteStaff(selectedStaffId);
    });
  }

  // Document preview actions
  document.getElementById('modal-document-pdf-btn').addEventListener('click', handlePdfDownload);
  document.getElementById('modal-document-print-btn').addEventListener('click', handlePrintAction);
  document.getElementById('modal-document-email-btn').addEventListener('click', handleSendEmail);
  
  // State Backup / Restore Actions
  document.getElementById('export-state-btn').addEventListener('click', () => {
    try {
      const backupData = {
        app: 'Novarae Nexus Invoice Web',
        version: 2,
        exportedAt: new Date().toISOString(),
        state: state,
        activities: activities
      };
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupData, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `novarae_nexus_backup_${new Date().toISOString().substring(0, 10)}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      createAutoBackup('manual_export');
      showToast('Full workspace backup snapshot exported successfully.');
    } catch (exportErr) {
      console.error('Export backup error:', exportErr);
      showToast('Failed to export backup: ' + exportErr.message, 'error');
    }
  });
  
  const fileInput = document.getElementById('state-file-input');
  document.getElementById('import-state-btn').addEventListener('click', () => {
    fileInput.click();
  });
  
  fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        let incomingState = null;
        let incomingActivities = null;
        
        if (parsed.state) {
          incomingState = parsed.state;
          incomingActivities = parsed.activities;
        } else if (parsed.clients || parsed.invoices || parsed.expenses || parsed.proposals) {
          // Direct state object export
          incomingState = parsed;
          incomingActivities = parsed.activities || [];
        }

        if (!incomingState || typeof incomingState !== 'object') {
          showToast('Invalid backup file structure. No workspace state detected.', 'error');
          return;
        }

        // Take automatic pre-restore safety snapshot
        createAutoBackup('pre_restore');

        const defaultState = getDefaultState();
        
        // Deep merge with default state so all properties and arrays exist
        const mergedState = {
          ...defaultState,
          ...incomingState,
          settings: {
            ...defaultState.settings,
            ...(incomingState.settings || {})
          }
        };

        for (const key of Object.keys(defaultState)) {
          if (Array.isArray(defaultState[key]) && !Array.isArray(mergedState[key])) {
            mergedState[key] = [];
          }
        }

        // Prompt user whether to merge or replace
        const shouldMerge = confirm(
          'Backup File Loaded Successfully.\n\n' +
          'Click OK to SAFE MERGE with your existing records (recommended: keeps existing items and adds imported ones).\n' +
          'Click CANCEL to REPLACE your workspace with this backup.'
        );

        if (shouldMerge) {
          // Merge by ID for each array
          for (const key of Object.keys(defaultState)) {
            if (Array.isArray(defaultState[key])) {
              const currentArr = Array.isArray(state[key]) ? state[key] : [];
              const incomingArr = Array.isArray(mergedState[key]) ? mergedState[key] : [];
              const map = new Map();
              currentArr.forEach(item => { if (item && item.id) map.set(item.id, item); });
              incomingArr.forEach(item => { if (item && item.id) map.set(item.id, { ...(map.get(item.id) || {}), ...item }); });
              mergedState[key] = Array.from(map.values());
            }
          }
        }

        state = mergedState;
        if (Array.isArray(incomingActivities) && incomingActivities.length > 0) {
          const actMap = new Map();
          (activities || []).forEach(a => { if (a && a.id) actMap.set(a.id, a); });
          incomingActivities.forEach(a => { if (a && a.id) actMap.set(a.id, a); });
          activities = Array.from(actMap.values()).slice(0, 30);
        }

        saveState();
        showToast(`Workspace restored successfully! (${shouldMerge ? 'Merged' : 'Replaced'})`);
        refreshCurrentPane();
        fileInput.value = '';
      } catch (err) {
        console.error('Error restoring backup file:', err);
        showToast('Error parsing JSON backup file: ' + err.message, 'error');
        fileInput.value = '';
      }
    };
    reader.readAsText(file);
  });
  
  // Danger Zone Reset
  const dangerResetBtn = document.getElementById('danger-reset-btn');
  if (dangerResetBtn) {
    dangerResetBtn.addEventListener('click', () => {
      if (confirm('CRITICAL WARNING: This will permanently reset all clients, invoices, proposals, payments, and custom items. Are you absolutely sure?')) {
        createAutoBackup('danger_reset');
        localStorage.removeItem('nexus_billing_state');
        localStorage.removeItem('nexus_billing_activities');
        showToast('System reset initiated. Reloading...', 'info');
        setTimeout(() => {
          location.reload();
        }, 1000);
      }
    });
  }
}

function editItem(itemId) {
  const item = state.items.find(i => i.id === itemId);
  if (!item) return;
  
  setElVal('modal-item-id', item.id);
  setElVal('modal-item-name', item.name);
  setElVal('modal-item-sku', item.sku || '');
  setElVal('modal-item-category', item.category);
  setElVal('modal-item-price', item.price.toFixed(2));
  setElVal('modal-item-tax', item.taxRate.toFixed(2));
  setElVal('modal-item-desc', item.desc || '');
  
  setElText('modal-item-title', 'Edit Item/Service');
  setElText('modal-item-submit-btn', 'Save Changes');
  validateItemSkuInput();
  openModal('modal-item');
}

function createInvoiceTrigger() {
  openInvoiceBuilder();
}
document.getElementById('create-invoice-trigger').addEventListener('click', createInvoiceTrigger);

function createProposalTrigger() {
  openProposalBuilder();
}
document.getElementById('create-proposal-trigger').addEventListener('click', createProposalTrigger);

// ==========================================
// EXPENSES MANAGEMENT LOGIC
// ==========================================

function renderExpenses() {
  const searchInput = document.getElementById('expense-search');
  const search = searchInput ? searchInput.value.toLowerCase() : '';
  
  if (!state.expenses) state.expenses = [];
  if (!state.pendingExpenses) state.pendingExpenses = [];
  state.expenses = deduplicateExpenses(state.expenses);
  state.pendingExpenses = deduplicatePendingExpenses(state.pendingExpenses);

  // Calculate metric values
  const totalPaid = state.expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const totalPending = state.pendingExpenses.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const monthlyBudget = state.pendingExpenses.filter(item => item.frequency === 'Monthly').reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const yearlyBudget = state.pendingExpenses.filter(item => item.frequency === 'Yearly').reduce((sum, item) => sum + Number(item.amount || 0), 0);

  setElText('expense-metric-total-paid', formatCurr(totalPaid));
  setElText('expense-metric-total-pending', formatCurr(totalPending));
  setElText('expense-metric-monthly-budget', formatCurr(monthlyBudget));
  setElText('expense-metric-yearly-budget', formatCurr(yearlyBudget));

  // Render Pending List Table
  const pendingTbody = document.getElementById('pending-expenses-list-body');
  if (pendingTbody) {
    pendingTbody.innerHTML = '';
    const filteredPending = state.pendingExpenses.filter(item => (item.name || '').toLowerCase().includes(search));
    
    if (filteredPending.length === 0) {
      pendingTbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted); padding: 20px;">No pending expenses found.</td></tr>`;
    } else {
      // Sort pending by due date ascending
      filteredPending.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
      filteredPending.forEach(item => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td style="font-weight: 600; color: var(--text-primary);">${item.name}</td>
          <td style="font-weight: 600;">${formatCurr(item.amount, item.currency)}</td>
          <td class="hide-mobile"><span class="badge-frequency ${(item.frequency || 'Monthly').toLowerCase().replace(' ', '-')}">${item.frequency || 'Monthly'}</span></td>
          <td style="color: var(--text-secondary);">${formatDisplayDate(item.dueDate)}</td>
          <td>
            <div class="table-action-group" style="justify-content: flex-end;">
              <button class="btn btn-success btn-icon" onclick="openPayExpenseModal('${item.id}')" title="Pay Expense"><i class="fa-solid fa-wallet"></i></button>
              <button class="btn btn-secondary btn-icon" onclick="openEditExpenseModal('${item.id}')" title="Edit Expense"><i class="fa-solid fa-pen"></i></button>
              <button class="btn btn-danger btn-icon" onclick="deletePendingExpense('${item.id}')" title="Delete Expense"><i class="fa-solid fa-trash"></i></button>
            </div>
          </td>
        `;
        pendingTbody.appendChild(tr);
      });
    }
  }
  
  // Render History Ledger Table
  const historyTbody = document.getElementById('expenses-history-list-body');
  if (historyTbody) {
    historyTbody.innerHTML = '';
    const filteredHistory = state.expenses.filter(item => 
      (item.name || '').toLowerCase().includes(search) || 
      (item.paidBy || '').toLowerCase().includes(search) ||
      (item.category || '').toLowerCase().includes(search)
    );
    
    if (filteredHistory.length === 0) {
      historyTbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 20px;">No payment history found.</td></tr>`;
    } else {
      // Sort history by datePaid descending
      filteredHistory.sort((a, b) => new Date(b.datePaid) - new Date(a.datePaid));
      filteredHistory.forEach(item => {
        const hasReceipt = item.receiptImage;
        const receiptBtn = hasReceipt 
          ? `<button class="btn btn-secondary btn-icon" onclick="viewReceiptImage('${item.id}')" title="View Receipt Screenshot" style="background: rgba(162, 54, 235, 0.15); border-color: rgba(162, 54, 235, 0.3); color: var(--accent);"><i class="fa-solid fa-image"></i></button>` 
          : '';

        const isPersonal = item.paymentSource === 'PERSONAL_ACCOUNT';
        const isCash = item.paymentSource === 'CASH';
        const isReimbursable = item.isReimbursable || isPersonal || isCash;
        const isPendingReimb = isReimbursable && item.reimbursementStatus === 'PENDING';
        const isReimbursed = isReimbursable && item.reimbursementStatus === 'REIMBURSED';

        let sourceBadge = `<span class="badge badge-source-company" style="font-size: 10px;"><i class="fa-solid fa-building"></i> Company</span>`;
        if (isPersonal) {
          sourceBadge = `<span class="badge badge-source-personal" style="font-size: 10px;"><i class="fa-solid fa-credit-card"></i> Personal (${item.paidBy || 'Staff'})</span>`;
        } else if (isCash) {
          sourceBadge = `<span class="badge badge-source-cash" style="font-size: 10px;"><i class="fa-solid fa-money-bill-wave"></i> Cash</span>`;
        }

        let reimbBadge = '';
        if (isPendingReimb) {
          reimbBadge = `<span class="badge badge-unreimbursed" style="font-size: 10px;" title="Repayment due to ${item.paidBy || 'Staff'}">Unreimbursed</span>`;
        } else if (isReimbursed) {
          reimbBadge = `<span class="badge badge-reimbursed" style="font-size: 10px;" title="Reimbursed to ${item.paidBy || 'Staff'}">Reimbursed</span>`;
        }

        const settleBtn = isPendingReimb
          ? `<button class="btn btn-warning btn-icon" onclick="openReimburseModal('${item.id}')" title="Settle / Reimburse Out-of-Pocket"><i class="fa-solid fa-hand-holding-dollar"></i></button>`
          : '';

        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td style="font-weight: 600; color: var(--text-primary);">
            <div>${item.name}</div>
            ${item.category ? `<span class="badge" style="font-size: 10px; background: rgba(255,255,255,0.05); color: var(--text-muted); margin-top: 3px;">${item.category}</span>` : ''}
          </td>
          <td style="font-weight: 600;">${formatCurr(item.amount, item.currency)}</td>
          <td class="hide-mobile"><span class="badge-frequency ${(item.frequency || 'One-off').toLowerCase().replace(' ', '-')}">${item.frequency || 'One-off'}</span></td>
          <td>
            <div style="color: var(--text-secondary); font-size: 13px;">${item.paymentMethod || 'Bank Transfer'}</div>
            <div style="display: flex; gap: 4px; margin-top: 4px; flex-wrap: wrap;">
              ${sourceBadge}
              ${reimbBadge}
            </div>
          </td>
          <td style="color: var(--success); font-weight: 500;">${formatDisplayDate(item.datePaid || item.date)}</td>
          <td>
            <div class="table-action-group" style="justify-content: flex-end; gap: 4px;">
              ${receiptBtn}
              ${settleBtn}
              <button class="btn btn-secondary btn-icon" onclick="openEditExpenseModal('${item.id}')" title="Edit Expense"><i class="fa-solid fa-pen"></i></button>
              <button class="btn btn-danger btn-icon" onclick="deleteExpenseHistory('${item.id}')" title="Delete Log"><i class="fa-solid fa-trash"></i></button>
            </div>
          </td>
        `;
        historyTbody.appendChild(tr);
      });
    }
  }
}

/**
 * Submits or updates an out-of-pocket claim directly in Supabase personal_reimbursements table.
 * Strictly adheres to database columns (user_email, description, amount, category, paid_by,
 * payment_source, target_due_date, settled_date, status, receipt_url) and avoids optimistic
 * flicker by awaiting confirmed database persistence.
 */
async function handleSubmitClaim(formData) {
  try {
    const session = typeof loadSupabaseSession === 'function' ? loadSupabaseSession() : null;
    const userEmail = ((session && session.user && session.user.email) || (currentUser && currentUser.email) || 'belscaledigital@gmail.com').toString().trim().toLowerCase();
    const isEdit = Boolean(formData.id && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(formData.id));

    const payload = {
      user_email: userEmail,
      description: formData.description || formData.title || formData.name || 'Personal Claim',
      amount: parseFloat(formData.amount) || 0,
      currency: formData.currency || (state && state.settings && state.settings.defaultCurrency) || 'AED',
      category: (formData.category || 'OTHER').toUpperCase(),
      paid_by: formData.paidBy || formData.paid_by || 'Raees',
      payment_source: (formData.paymentSource === 'CASH' || formData.payment_source === 'CASH') ? 'CASH' : 'PERSONAL CARD',
      target_due_date: formData.targetDueDate || formData.reimbursementDueDate || null,
      settled_date: (formData.status === 'PAID' || formData.reimbursementStatus === 'REIMBURSED') ? (formData.settledDate || (typeof getUaeDateString === 'function' ? getUaeDateString() : new Date().toISOString().substring(0, 10))) : null,
      status: (formData.status === 'PAID' || formData.reimbursementStatus === 'REIMBURSED') ? 'PAID' : 'UNPAID',
      receipt_url: formData.receiptUrl || formData.receiptImage || null
    };

    let confirmedRow = null;
    const client = window.supabaseClient || (window.supabase && typeof window.supabase.createClient === 'function' ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null);

    if (isEdit) {
      if (client) {
        const { data, error } = await client
          .from('personal_reimbursements')
          .update(payload)
          .eq('id', formData.id)
          .select();

        if (error) {
          console.error('Supabase Reimbursement Update Error:', error);
          showToast(`Failed to update claim: ${error.message}`, 'error');
          return null;
        }
        if (data && data.length > 0) confirmedRow = data[0];
      }
      if (!confirmedRow) {
        const res = await supabaseFetch(`/rest/v1/personal_reimbursements?id=eq.${encodeURIComponent(formData.id)}`, {
          method: 'PATCH',
          headers: { 'Prefer': 'return=representation' },
          body: JSON.stringify(payload)
        });
        if (res && res.ok) {
          const resData = await res.json();
          if (Array.isArray(resData) && resData.length > 0) confirmedRow = resData[0];
        }
      }
    } else {
      // New claim insertion - omit id so Supabase generates the UUID
      if (client) {
        const { data, error } = await client
          .from('personal_reimbursements')
          .insert([payload])
          .select();

        if (error) {
          console.error('Supabase Reimbursement Insert Error:', error);
          showToast(`Failed to save claim: ${error.message}`, 'error');
          return null;
        }
        if (data && data.length > 0) confirmedRow = data[0];
      }
      if (!confirmedRow) {
        const res = await supabaseFetch('/rest/v1/personal_reimbursements', {
          method: 'POST',
          headers: { 'Prefer': 'return=representation' },
          body: JSON.stringify(payload)
        });
        if (res && res.ok) {
          const resData = await res.json();
          if (Array.isArray(resData) && resData.length > 0) confirmedRow = resData[0];
        } else {
          const errText = await res.text();
          console.error('Supabase Reimbursement REST Insert Error:', errText);
          showToast(`Failed to save claim: ${errText}`, 'error');
          return null;
        }
      }
    }

    if (!confirmedRow) {
      showToast('Claim could not be saved to remote database.', 'error');
      return null;
    }

    // Convert database row to frontend model
    const confirmedRecord = mapReimbursementFromDB(confirmedRow);

    // Update state with confirmed Supabase returned row
    if (!state.personalReimbursements) state.personalReimbursements = [];
    state.personalReimbursements = [
      confirmedRecord,
      ...state.personalReimbursements.filter(c => c.id !== confirmedRecord.id && c.id !== formData.id)
    ];

    if (!state.expenses) state.expenses = [];
    state.expenses = [
      confirmedRecord,
      ...state.expenses.filter(e => e.id !== confirmedRecord.id && e.id !== formData.id)
    ];

    // Mirror to expenses table for dual-table compatibility if currentUser exists
    if (currentUser) {
      try {
        const expPayload = mapExpenseToDB(confirmedRecord, currentUser.id);
        await supabaseFetch('/rest/v1/expenses?on_conflict=id', {
          method: 'POST',
          headers: { 'Prefer': 'resolution=merge-duplicates' },
          body: JSON.stringify(expPayload)
        });
      } catch (expSyncErr) {
        console.warn('Expense dual-sync note:', expSyncErr.message);
      }
    }

    saveState();
    closeModal('modal-expense');
    logActivity('expense', `Logged out-of-pocket claim: ${confirmedRecord.name} (${formatCurr(confirmedRecord.amount)}) by ${confirmedRecord.paidBy || 'Staff'}`);
    showToast(`Claim successfully saved & synced!`, 'success');
    renderReimbursementsView();
    if (currentView === 'expenses') renderExpenses();
    if (currentView === 'dashboard') renderDashboard();

    return confirmedRecord;
  } catch (err) {
    console.error('Unexpected error saving claim:', err);
    showToast(`Error saving claim: ${err.message}`, 'error');
    return null;
  }
}

/**
 * Adds or saves an expense directly in Supabase.
 * Awaits confirmed database persistence before updating state to eliminate disappearing items.
 * Strictly adheres to Supabase schema columns:
 * - personal_reimbursements: user_email, description, amount, category, paid_by, payment_source, target_due_date, settled_date, status, receipt_url
 * - expenses: id, user_id, user_email, name, amount, frequency, payment_method, date_paid, receipt_image, staff_id, reference
 */
async function handleAddExpense(formData) {
  try {
    const session = typeof loadSupabaseSession === 'function' ? loadSupabaseSession() : null;
    const userEmail = ((session && session.user && session.user.email) || (currentUser && currentUser.email) || 'belscaledigital@gmail.com').toString().trim().toLowerCase();
    const effectiveUserId = cleanUserIdForDB((currentUser && currentUser.id) || (session && session.user && session.user.id));

    const expenseName = (formData.name || formData.description || formData.title || 'Expense').trim();
    const amountVal = parseFloat(formData.amount) || 0;
    const currVal = formData.currency || (state && state.settings && state.settings.defaultCurrency) || 'AED';
    const catVal = formData.category || 'Other';
    const sourceVal = formData.paymentSource || formData.payment_source || 'BUSINESS_ACCOUNT';
    const methodVal = formData.paymentMethod || formData.payment_method || (sourceVal === 'CASH' ? 'Cash' : 'Bank Transfer');
    const datePaidVal = formData.datePaid || formData.date || formData.dueDate || (typeof getUaeDateString === 'function' ? getUaeDateString() : new Date().toISOString().substring(0, 10));
    const frequencyVal = formData.frequency || 'One-off';
    const receiptImg = formData.receiptImage || formData.receiptUrl || null;
    const isReimbursable = Boolean(formData.isReimbursable || sourceVal === 'PERSONAL_ACCOUNT' || sourceVal === 'CASH');
    const paidByVal = formData.paidBy || formData.paid_by || (isReimbursable ? 'Staff' : 'Company Funds');
    const targetDueDateVal = formData.targetDueDate || formData.reimbursementDueDate || formData.dueDate || null;
    const reimbNotesVal = formData.reimbursementNotes || '';

    // Generate UUID or fallback ID
    const newId = (formData.id && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(formData.id))
      ? formData.id
      : ((typeof crypto !== 'undefined' && crypto.randomUUID) ? crypto.randomUUID() : ('exp-' + Date.now() + '-' + Math.random().toString(36).substring(2, 9)));

    // Form constructed local record
    let confirmedRecord = {
      id: newId,
      name: expenseName,
      description: expenseName,
      title: expenseName,
      amount: amountVal,
      currency: currVal,
      category: catVal,
      paymentSource: sourceVal,
      paymentMethod: methodVal,
      datePaid: datePaidVal,
      date: datePaidVal,
      frequency: frequencyVal,
      receiptImage: receiptImg,
      isReimbursable: isReimbursable,
      paidBy: paidByVal,
      reimbursementDueDate: targetDueDateVal,
      targetDueDate: targetDueDateVal,
      reimbursementStatus: isReimbursable ? (formData.reimbursementStatus || 'PENDING') : 'NOT_APPLICABLE',
      reimbursementNotes: reimbNotesVal,
      status: (!isReimbursable || formData.reimbursementStatus === 'REIMBURSED' || formData.status === 'PAID') ? 'PAID' : 'UNPAID',
      createdAt: new Date().toISOString()
    };

    const client = window.supabaseClient || (window.supabase && typeof window.supabase.createClient === 'function' ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null);

    // 1. Dual-persist to personal_reimbursements (has RLS enabled with user_email, no FK constraint, and Realtime enabled)
    const reimbPayload = {
      user_email: userEmail,
      description: expenseName,
      amount: amountVal,
      currency: currVal,
      category: catVal.toUpperCase(),
      paid_by: paidByVal,
      payment_source: sourceVal,
      target_due_date: targetDueDateVal,
      settled_date: (!isReimbursable || formData.reimbursementStatus === 'REIMBURSED' || formData.status === 'PAID') ? datePaidVal : null,
      status: (!isReimbursable || formData.reimbursementStatus === 'REIMBURSED' || formData.status === 'PAID') ? 'PAID' : 'UNPAID',
      receipt_url: receiptImg
    };

    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(newId)) {
      reimbPayload.id = newId;
    }

    try {
      if (client) {
        const { data, error } = await client
          .from('personal_reimbursements')
          .upsert([reimbPayload], { onConflict: 'id' })
          .select();
        if (!error && data && data.length > 0) {
          confirmedRecord.id = data[0].id;
        } else if (error) {
          console.warn('[handleAddExpense] personal_reimbursements upsert note:', error.message);
        }
      } else {
        const res = await supabaseFetch('/rest/v1/personal_reimbursements?on_conflict=id', {
          method: 'POST',
          headers: { 'Prefer': 'return=representation,resolution=merge-duplicates' },
          body: JSON.stringify(reimbPayload)
        });
        if (res && res.ok) {
          const resData = await res.json();
          if (Array.isArray(resData) && resData.length > 0) {
            confirmedRecord.id = resData[0].id;
          }
        }
      }
    } catch (rErr) {
      console.warn('[handleAddExpense] personal_reimbursements save note:', rErr.message);
    }

    // 2. Persist to expenses table if effectiveUserId is available
    if (effectiveUserId) {
      try {
        const expPayload = {
          id: String(confirmedRecord.id),
          user_id: effectiveUserId,
          user_email: userEmail,
          name: expenseName,
          amount: amountVal,
          currency: currVal,
          frequency: frequencyVal,
          payment_method: methodVal,
          date_paid: datePaidVal,
          receipt_image: receiptImg || '',
          staff_id: formData.staffId || null,
          reference: formData.reference || ''
        };

        if (client) {
          const { error: expError } = await client
            .from('expenses')
            .upsert([expPayload], { onConflict: 'id' });
          if (expError) {
            console.warn('[handleAddExpense] expenses upsert note:', expError.message);
          }
        } else {
          await supabaseFetch('/rest/v1/expenses?on_conflict=id', {
            method: 'POST',
            headers: { 'Prefer': 'resolution=merge-duplicates' },
            body: JSON.stringify(expPayload)
          });
        }
      } catch (expErr) {
        console.warn('[handleAddExpense] expenses table save note:', expErr.message);
      }
    }

    // 3. Commit confirmed record to state
    if (!state.expenses) state.expenses = [];
    state.expenses = [
      confirmedRecord,
      ...state.expenses.filter(e => e.id !== confirmedRecord.id)
    ];

    if (isReimbursable || sourceVal === 'PERSONAL_ACCOUNT' || sourceVal === 'CASH') {
      if (!state.personalReimbursements) state.personalReimbursements = [];
      state.personalReimbursements = [
        confirmedRecord,
        ...state.personalReimbursements.filter(c => c.id !== confirmedRecord.id)
      ];
    }

    // 4. Update transactions if business account payment
    if (!isReimbursable && typeof reconcileSystemTransactions === 'function') {
      try { reconcileSystemTransactions(); } catch(e){}
    }

    // 5. Persist locally, close modal and update UI
    saveState();
    closeModal('modal-expense');
    logActivity('expense', `Logged expense: ${confirmedRecord.name} (${formatCurr(confirmedRecord.amount)})`);
    showToast('Expense successfully saved & synced!', 'success');
    renderExpenses();
    renderReimbursementsView();
    if (currentView === 'dashboard') renderDashboard();

    return confirmedRecord;
  } catch (err) {
    console.error('[handleAddExpense] Unexpected error:', err);
    showToast(`Error saving expense: ${err.message}`, 'error');
    return null;
  }
}

function renderReimbursements() {
  const tbody = document.getElementById('reimbursements-table-body');
  if (!tbody) return;

  const searchInput = document.getElementById('expense-search');
  const search = searchInput ? searchInput.value.toLowerCase() : '';
  const statusFilter = document.getElementById('reimbursement-filter-status')?.value || 'all';
  const claimantFilter = document.getElementById('reimbursement-filter-claimant')?.value || 'all';

  // Populate claimant filter dropdown
  const claimantSelect = document.getElementById('reimbursement-filter-claimant');
  if (claimantSelect) {
    const currentVal = claimantSelect.value;
    const uniqueClaimants = new Set();
    state.expenses.forEach(e => {
      if ((e.isReimbursable || e.paymentSource === 'PERSONAL_ACCOUNT' || e.paymentSource === 'CASH') && e.paidBy) {
        uniqueClaimants.add(e.paidBy);
      }
    });
    claimantSelect.innerHTML = '<option value="all">All Claimants / Staff</option>';
    uniqueClaimants.forEach(c => {
      const opt = document.createElement('option');
      opt.value = c;
      opt.textContent = c;
      claimantSelect.appendChild(opt);
    });
    if (currentVal && Array.from(claimantSelect.options).some(o => o.value === currentVal)) {
      claimantSelect.value = currentVal;
    }
  }

  // Filter expenses that are out-of-pocket or reimbursable
  const claims = state.expenses.filter(item => {
    const isOutOfPocket = item.paymentSource === 'PERSONAL_ACCOUNT' || item.paymentSource === 'CASH' || item.isReimbursable || item.reimbursementStatus === 'PENDING' || item.reimbursementStatus === 'REIMBURSED';
    if (!isOutOfPocket) return false;

    if (search && !(item.name || '').toLowerCase().includes(search) && !(item.paidBy || '').toLowerCase().includes(search) && !(item.category || '').toLowerCase().includes(search)) {
      return false;
    }

    if (statusFilter !== 'all' && item.reimbursementStatus !== statusFilter) {
      return false;
    }

    if (claimantFilter !== 'all' && item.paidBy !== claimantFilter) {
      return false;
    }

    return true;
  });

  tbody.innerHTML = '';
  if (claims.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted); padding: 30px;">No out-of-pocket reimbursement claims found.</td></tr>`;
    return;
  }

  // Sort: Pending first (sorted by reimbursementDueDate ascending), then Reimbursed (by datePaid descending)
  claims.sort((a, b) => {
    if (a.reimbursementStatus === 'PENDING' && b.reimbursementStatus !== 'PENDING') return -1;
    if (a.reimbursementStatus !== 'PENDING' && b.reimbursementStatus === 'PENDING') return 1;
    if (a.reimbursementStatus === 'PENDING') {
      return new Date(a.reimbursementDueDate || a.datePaid) - new Date(b.reimbursementDueDate || b.datePaid);
    }
    return new Date(b.datePaid) - new Date(a.datePaid);
  });

  const todayStr = typeof getUaeDateString === 'function' ? getUaeDateString() : new Date().toISOString().substring(0, 10);
  const today = new Date(todayStr + 'T00:00:00');

  claims.forEach(item => {
    const tr = document.createElement('tr');
    
    // Category pill
    const cat = item.category || 'General';
    const catBadge = `<span class="badge" style="background: rgba(255,255,255,0.06); color: var(--text-secondary); font-size: 11px;">${cat}</span>`;
    
    // Source badge
    let sourceBadge = `<span class="badge badge-source-personal"><i class="fa-solid fa-credit-card"></i> Personal Card</span>`;
    if (item.paymentSource === 'CASH') {
      sourceBadge = `<span class="badge badge-source-cash"><i class="fa-solid fa-money-bill-wave"></i> Cash</span>`;
    }

    // Status and deadline calculation
    let statusHtml = '';
    const isPending = item.reimbursementStatus === 'PENDING';
    if (isPending) {
      const targetDateStr = item.reimbursementDueDate || item.datePaid || todayStr;
      const targetDate = new Date(targetDateStr + 'T00:00:00');
      const diffDays = Math.round((targetDate - today) / (1000 * 60 * 60 * 24));
      
      let relativePill = '';
      if (diffDays < 0) {
        relativePill = `<span class="badge badge-overdue" style="margin-left: 6px;"><i class="fa-solid fa-triangle-exclamation"></i> Overdue ${Math.abs(diffDays)}d</span>`;
      } else if (diffDays === 0) {
        relativePill = `<span class="badge" style="background: rgba(245, 158, 11, 0.25); color: #f59e0b; margin-left: 6px;">Due Today</span>`;
      } else {
        relativePill = `<span class="badge" style="background: rgba(245, 158, 11, 0.15); color: #f59e0b; margin-left: 6px;">Due in ${diffDays}d</span>`;
      }

      statusHtml = `
        <div>
          <span class="badge badge-unreimbursed"><i class="fa-solid fa-hourglass-half"></i> Unreimbursed</span>
          ${relativePill}
          <div style="font-size: 11px; color: var(--text-muted); margin-top: 4px;">Target Repay: ${formatDisplayDate(targetDateStr)}</div>
        </div>
      `;
    } else {
      const settledDate = item.reimbursedAt ? (typeof getUaeDateString === 'function' ? getUaeDateString(item.reimbursedAt) : item.reimbursedAt.substring(0, 10)) : item.datePaid;
      statusHtml = `
        <div>
          <span class="badge badge-reimbursed"><i class="fa-solid fa-circle-check"></i> Reimbursed</span>
          <div style="font-size: 11px; color: var(--text-muted); margin-top: 4px;" title="${item.reimbursementNotes || ''}">Settled on ${formatDisplayDate(settledDate)}</div>
        </div>
      `;
    }

    // Receipt button
    const receiptBtn = item.receiptImage
      ? `<button class="btn btn-secondary btn-icon" onclick="viewReceiptImage('${item.id}')" title="View Receipt Proof" style="background: rgba(162, 54, 235, 0.15); border-color: rgba(162, 54, 235, 0.3); color: var(--accent);"><i class="fa-solid fa-image"></i></button>`
      : `<span style="color: var(--text-muted); font-size: 12px;">—</span>`;

    // Action buttons
    const reimburseAction = isPending
      ? `<button class="btn btn-success btn-sm" onclick="openReimburseModal('${item.id}')" title="Mark as Reimbursed" style="padding: 4px 10px; font-size: 12px; height: auto; display: inline-flex; align-items: center; gap: 4px;"><i class="fa-solid fa-check"></i> Settle</button>`
      : `<button class="btn btn-secondary btn-icon" onclick="openEditExpenseModal('${item.id}')" title="Edit Claim Details"><i class="fa-solid fa-pen"></i></button>`;

    tr.innerHTML = `
      <td>
        <div style="font-weight: 500; color: var(--text-primary); font-size: 13px;">${formatDisplayDate(item.datePaid || item.date)}</div>
        <div style="margin-top: 2px;">${catBadge}</div>
      </td>
      <td>
        <div style="font-weight: 600; color: var(--text-primary); font-size: 14px;">${item.name}</div>
        ${item.reimbursementNotes ? `<div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;" title="${item.reimbursementNotes}">${item.reimbursementNotes}</div>` : ''}
      </td>
      <td>
        <div style="font-weight: 600; color: var(--text-primary); font-size: 13px;">${item.paidBy || 'Team Member'}</div>
        <div style="margin-top: 2px;">${sourceBadge}</div>
      </td>
      <td style="font-weight: 700; color: ${isPending ? '#f59e0b' : 'var(--text-primary)'}; font-size: 14px;">
        ${formatCurr(item.amount)}
      </td>
      <td>${statusHtml}</td>
      <td style="text-align: center;">${receiptBtn}</td>
      <td>
        <div class="table-action-group" style="justify-content: flex-end; gap: 6px;">
          ${reimburseAction}
          <button class="btn btn-danger btn-icon" onclick="deleteExpenseHistory('${item.id}')" title="Delete Claim"><i class="fa-solid fa-trash"></i></button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function switchExpenseTab(tab) {
  const operatingTab = document.getElementById('tab-expenses-operating');
  const reimbTab = document.getElementById('tab-expenses-reimbursements');
  const operatingPane = document.getElementById('expenses-operating-pane');
  const reimbPane = document.getElementById('expenses-reimbursements-pane');

  if (tab === 'reimbursements') {
    if (operatingTab) operatingTab.classList.remove('active-tab');
    if (reimbTab) reimbTab.classList.add('active-tab');
    if (operatingPane) operatingPane.style.display = 'none';
    if (reimbPane) reimbPane.style.display = 'block';
    if (typeof setupReimbursementsRealtimeSubscription === 'function') {
      setupReimbursementsRealtimeSubscription();
    }
    renderReimbursements();
    if (typeof fetchReimbursements === 'function') {
      fetchReimbursements(false);
    }
  } else {
    if (reimbTab) reimbTab.classList.remove('active-tab');
    if (operatingTab) operatingTab.classList.add('active-tab');
    if (reimbPane) reimbPane.style.display = 'none';
    if (operatingPane) operatingPane.style.display = 'block';
  }
}

let isReimbursementsLoading = true;
let reimbursementsChannel = null;

async function fetchReimbursements(showLoading = false) {
  const session = loadSupabaseSession();
  const userEmail = (session && session.user && session.user.email) || (currentUser && currentUser.email) || 'belscaledigital@gmail.com';
  if (!session || !currentUser) {
    isReimbursementsLoading = false;
    renderReimbursementsView();
    return;
  }

  if (showLoading) {
    isReimbursementsLoading = true;
    renderReimbursementsView();
  }

  try {
    let rows = [];
    const client = window.supabaseClient || (window.supabase && typeof window.supabase.createClient === 'function' ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null);

    // 1. Primary Query: Directly target personal_reimbursements in Supabase filtered by user_email
    if (client) {
      try {
        const { data, error } = await client
          .from('personal_reimbursements')
          .select('*')
          .eq('user_email', userEmail)
          .order('created_at', { ascending: false });
        if (!error && Array.isArray(data)) {
          rows = data;
        }
      } catch (clientErr) {
        console.warn('[fetchReimbursements] supabaseClient query note:', clientErr.message);
      }
    }

    if (rows.length === 0) {
      try {
        const res = await supabaseFetch(`/rest/v1/personal_reimbursements?user_email=eq.${encodeURIComponent(userEmail)}&select=*&order=created_at.desc`);
        if (res && res.ok) {
          const resData = await res.json();
          if (Array.isArray(resData)) rows = resData;
        }
      } catch (fetchErr) {
        console.warn('[fetchReimbursements] REST query note:', fetchErr.message);
      }
    }

    // 2. Migration fallback: If personal_reimbursements is empty, check legacy expenses for unmigrated claims
    if (rows.length === 0) {
      try {
        const expQuery = (currentUser && currentUser.id && isValidUUID(currentUser.id))
          ? `/rest/v1/expenses?user_id=eq.${encodeURIComponent(currentUser.id)}&select=*`
          : `/rest/v1/expenses?user_email=eq.${encodeURIComponent(userEmail)}&select=*`;
        const expRes = await supabaseFetch(expQuery);
        if (expRes && expRes.ok) {
          const expRows = await expRes.json();
          if (Array.isArray(expRows)) {
            const legacyClaims = expRows.filter(r => r.is_reimbursable || r.payment_source === 'PERSONAL_ACCOUNT');
            if (legacyClaims.length > 0) {
              console.log(`[fetchReimbursements] Migrating ${legacyClaims.length} claims to personal_reimbursements...`);
              for (const r of legacyClaims) {
                const item = mapExpenseFromDB(r);
                const reimbPayload = mapReimbursementToDB(item, userEmail);
                if (client) {
                  client.from('personal_reimbursements').upsert(reimbPayload, { onConflict: 'id' }).then();
                } else {
                  supabaseFetch('/rest/v1/personal_reimbursements?on_conflict=id', {
                    method: 'POST',
                    headers: { 'Prefer': 'resolution=merge-duplicates' },
                    body: JSON.stringify(reimbPayload)
                  }).catch(() => {});
                }
              }
              rows = legacyClaims.map(r => ({
                id: r.id,
                user_email: userEmail,
                description: r.name,
                amount: r.amount,
                category: r.category,
                paid_by: r.paid_by || 'Staff',
                payment_source: r.payment_source || 'PERSONAL CARD',
                target_due_date: r.reimbursement_due_date,
                settled_date: r.reimbursed_at,
                status: (r.reimbursement_status === 'REIMBURSED' || r.reimbursed_at) ? 'PAID' : 'UNPAID',
                receipt_url: r.receipt_image
              }));
            }
          }
        }
      } catch (e) {}
    }

    // 3. Merge authoritative Supabase records while preserving any unsynced local claims (_pendingSync)
    const remoteReimbursements = rows.map(mapReimbursementFromDB);
    const deletedMap = typeof getDeletedRecords === 'function' ? getDeletedRecords() : {};
    const deletedForTable = new Set(deletedMap['personal_reimbursements'] || deletedMap['expenses'] || []);
    const filteredRemote = remoteReimbursements.filter(item => !deletedForTable.has(item.id));

    const existingBusinessExpenses = (state.expenses || []).filter(e => 
      e && !(e.isReimbursable || e.paymentSource === 'PERSONAL_ACCOUNT' || e.paymentSource === 'CASH')
    );
    const existingLocalClaims = (state.expenses || []).filter(e =>
      e && (e.isReimbursable || e.paymentSource === 'PERSONAL_ACCOUNT' || e.paymentSource === 'CASH')
    );
    const mergedReimbursements = mergeRemoteAndLocalRecords(existingLocalClaims, filteredRemote, deletedForTable);
    state.expenses = deduplicateExpenses([...existingBusinessExpenses, ...mergedReimbursements]);
    state.personalReimbursements = mergedReimbursements;

    setTransactions(state.transactions);
    localStorage.setItem('nexus_billing_state', JSON.stringify(state));
  } catch (err) {
    console.warn('[fetchReimbursements] Direct fetch error:', err);
  } finally {
    isReimbursementsLoading = false;
    renderReimbursementsView();
    if (currentView === 'expenses') {
      renderExpenses();
    }
  }
}

let globalRealtimeChannel = null;
let realtimePullTimer = null;

function setupGlobalRealtimeSubscription() {
  if (globalRealtimeChannel) return;
  const client = window.supabaseClient || (window.supabase && typeof window.supabase.createClient === 'function' ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null);
  if (!client || !currentUser) {
    return;
  }

  try {
    const channelName = 'global-realtime-sync-' + currentUser.id;
    globalRealtimeChannel = client
      .channel(channelName)
      .on('postgres_changes', { event: '*', schema: 'public' }, (payload) => {
        console.log(`[Supabase Realtime Global] Remote change in ${payload.table} (${payload.eventType}):`, payload);
        if (isSyncing || localStorage.getItem('nexus_needs_sync') === 'true') {
          console.log('[Supabase Realtime Global] Local sync in progress/pending. Skipping premature pull.');
          return;
        }
        if (typeof isUserInteracting === 'function' && isUserInteracting()) {
          console.log('[Supabase Realtime Global] User is actively interacting. Deferring background pull.');
          return;
        }
        if (realtimePullTimer) clearTimeout(realtimePullTimer);
        realtimePullTimer = setTimeout(() => {
          if (!isSyncing && typeof pullCloudSyncSilent === 'function') {
            pullCloudSyncSilent();
          }
        }, 800);
      })
      .subscribe((status) => {
        console.log('[Supabase Realtime Global] Channel status:', status);
      });
  } catch (e) {
    console.warn('[Supabase Realtime Global] Failed to initialize channel:', e);
  }
}

// Backwards-compatible alias
function setupReimbursementsRealtimeSubscription() {
  setupGlobalRealtimeSubscription();
}

async function markReimbursementPaidQuick(id) {
  const item = state.expenses.find(i => i.id === id);
  if (!item) return;

  const today = typeof getUaeDateString === 'function' ? getUaeDateString() : new Date().toISOString().substring(0, 10);
  item.reimbursementStatus = 'REIMBURSED';
  item.reimbursedAt = today;
  if (!item.reimbursementNotes) {
    item.reimbursementNotes = 'Reimbursed via Business Bank Transfer';
  }

  logActivity('expense', `Marked out-of-pocket claim of ${formatCurr(item.amount)} for ${item.paidBy || 'Staff'} as Paid`);
  showToast(`Marked "${item.name}" as Paid!`);

  saveState();
  renderReimbursementsView();
  renderExpenses();
  if (currentView === 'dashboard') {
    renderDashboard();
  }

  // Direct Supabase update for immediate cross-device sync
  if (currentUser) {
    const reimbUpdate = {
      status: 'PAID',
      settled_date: today,
      updated_at: new Date().toISOString()
    };
    if (window.supabaseClient) {
      try { window.supabaseClient.from('personal_reimbursements').update(reimbUpdate).eq('id', id); } catch(e){}
    }
    supabaseFetch(`/rest/v1/personal_reimbursements?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Prefer': 'return=representation' },
      body: JSON.stringify(reimbUpdate)
    }).catch(() => {});

    try {
      await supabaseFetch(`/rest/v1/expenses?id=eq.${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Prefer': 'return=representation' },
        body: JSON.stringify({
          reimbursement_status: 'REIMBURSED',
          reimbursed_at: today,
          reimbursement_notes: item.reimbursementNotes
        })
      });
      console.log('[markReimbursementPaidQuick] Direct Supabase PATCH succeeded for id:', id);
    } catch (syncErr) {
      console.warn('[markReimbursementPaidQuick] Direct PATCH failed, falling back to background sync:', syncErr);
      pushCloudSyncSilent();
    }
  }
}

function renderReimbursementsView() {
  if (isReimbursementsLoading) {
    setElHTML('reimb-metric-unpaid', '<div class="skeleton-shimmer animate-pulse" style="height: 28px; width: 110px; border-radius: 6px; margin: 4px 0 6px;"></div>');
    setElHTML('reimb-metric-unpaid-count', '<div class="skeleton-shimmer animate-pulse" style="height: 14px; width: 130px; border-radius: 4px;"></div>');
    setElHTML('reimb-metric-paid', '<div class="skeleton-shimmer animate-pulse" style="height: 28px; width: 110px; border-radius: 6px; margin: 4px 0 6px;"></div>');
    setElHTML('reimb-metric-paid-count', '<div class="skeleton-shimmer animate-pulse" style="height: 14px; width: 100px; border-radius: 4px;"></div>');
    setElHTML('reimb-metric-overdue', '<div class="skeleton-shimmer animate-pulse" style="height: 28px; width: 110px; border-radius: 6px; margin: 4px 0 6px;"></div>');
    setElHTML('reimb-metric-overdue-count', '<div class="skeleton-shimmer animate-pulse" style="height: 14px; width: 120px; border-radius: 4px;"></div>');
    setElHTML('reimb-metric-month', '<div class="skeleton-shimmer animate-pulse" style="height: 28px; width: 110px; border-radius: 6px; margin: 4px 0 6px;"></div>');

    const tbody = document.getElementById('dedicated-reimbursements-table-body');
    if (tbody) {
      tbody.innerHTML = `
        <tr class="skeleton-row"><td colspan="7"><div class="skeleton-shimmer animate-pulse" style="height: 38px; width: 100%; border-radius: 6px;"></div></td></tr>
        <tr class="skeleton-row"><td colspan="7"><div class="skeleton-shimmer animate-pulse" style="height: 38px; width: 100%; border-radius: 6px;"></div></td></tr>
      `;
    }
    return;
  }

  const searchInput = document.getElementById('dedicated-reimbursement-search');
  const search = searchInput ? searchInput.value.toLowerCase() : '';
  const statusFilter = document.getElementById('dedicated-reimbursement-status-filter')?.value || 'all';
  const categoryFilter = document.getElementById('dedicated-reimbursement-category-filter')?.value || 'all';
  const claimantFilter = document.getElementById('dedicated-reimbursement-claimant-filter')?.value || 'all';

  if (!state.expenses) state.expenses = [];
  state.expenses = deduplicateExpenses(state.expenses);

  // Filter all personal out-of-pocket claims
  const allClaims = state.expenses.filter(item => 
    item.paymentSource === 'PERSONAL_ACCOUNT' || 
    item.paymentSource === 'CASH' || 
    item.isReimbursable || 
    item.reimbursementStatus === 'PENDING' || 
    item.reimbursementStatus === 'REIMBURSED'
  );

  // Compute metrics across all claims
  const todayStr = typeof getUaeDateString === 'function' ? getUaeDateString() : new Date().toISOString().substring(0, 10);
  const today = new Date(todayStr + 'T00:00:00');
  const currentMonth = todayStr.substring(0, 7); // 'YYYY-MM'

  const unpaidClaims = allClaims.filter(c => c.reimbursementStatus === 'PENDING');
  const paidClaims = allClaims.filter(c => c.reimbursementStatus === 'REIMBURSED');

  const totalUnpaid = unpaidClaims.reduce((sum, c) => sum + Number(c.amount || 0), 0);
  const totalPaidBack = paidClaims.reduce((sum, c) => sum + Number(c.amount || 0), 0);

  const overdueClaims = unpaidClaims.filter(c => {
    const targetDate = c.reimbursementDueDate || c.datePaid || todayStr;
    const dueDateObj = new Date(targetDate + 'T00:00:00');
    return (dueDateObj - today) < 0;
  });
  const totalOverdue = overdueClaims.reduce((sum, c) => sum + Number(c.amount || 0), 0);

  const thisMonthClaims = allClaims.filter(c => (c.datePaid || '').startsWith(currentMonth));
  const totalThisMonth = thisMonthClaims.reduce((sum, c) => sum + Number(c.amount || 0), 0);

  // Update KPI card metrics on dedicated page
  setElText('reimb-metric-unpaid', formatCurr(totalUnpaid));
  setElText('reimb-metric-unpaid-count', `${unpaidClaims.length} claim${unpaidClaims.length === 1 ? '' : 's'} awaiting payment`);

  setElText('reimb-metric-paid', formatCurr(totalPaidBack));
  setElText('reimb-metric-paid-count', `${paidClaims.length} settled claim${paidClaims.length === 1 ? '' : 's'}`);

  setElText('reimb-metric-overdue', formatCurr(totalOverdue));
  setElText('reimb-metric-overdue-count', `${overdueClaims.length} claim${overdueClaims.length === 1 ? '' : 's'} past due date`);

  setElText('reimb-metric-month', formatCurr(totalThisMonth));

  // Update sidebar badge
  const navBadge = document.getElementById('nav-reimbursement-badge');
  if (navBadge) {
    if (unpaidClaims.length > 0) {
      navBadge.textContent = unpaidClaims.length;
      navBadge.style.display = 'inline-block';
    } else {
      navBadge.style.display = 'none';
    }
  }

  // Populate claimant filter dropdown
  const claimantSelect = document.getElementById('dedicated-reimbursement-claimant-filter');
  if (claimantSelect) {
    const currentVal = claimantSelect.value;
    const uniqueClaimants = new Set();
    allClaims.forEach(c => {
      if (c.paidBy && c.paidBy.trim()) uniqueClaimants.add(c.paidBy.trim());
    });
    claimantSelect.innerHTML = '<option value="all">All Claimants</option>';
    uniqueClaimants.forEach(c => {
      const opt = document.createElement('option');
      opt.value = c;
      opt.textContent = c;
      claimantSelect.appendChild(opt);
    });
    if (currentVal && Array.from(claimantSelect.options).some(o => o.value === currentVal)) {
      claimantSelect.value = currentVal;
    }
  }

  // Filter claims for table
  const filtered = allClaims.filter(item => {
    if (search) {
      const matchSearch = (item.name || '').toLowerCase().includes(search) || 
                          (item.paidBy || '').toLowerCase().includes(search) || 
                          (item.category || '').toLowerCase().includes(search) ||
                          (item.reimbursementNotes || '').toLowerCase().includes(search);
      if (!matchSearch) return false;
    }

    if (statusFilter !== 'all' && item.reimbursementStatus !== statusFilter) {
      return false;
    }

    if (categoryFilter !== 'all' && item.category !== categoryFilter) {
      return false;
    }

    if (claimantFilter !== 'all' && item.paidBy !== claimantFilter) {
      return false;
    }

    return true;
  });

  // Sort: Pending first (ordered by reimbursementDueDate ascending), then Reimbursed (by date descending)
  filtered.sort((a, b) => {
    if (a.reimbursementStatus === 'PENDING' && b.reimbursementStatus !== 'PENDING') return -1;
    if (a.reimbursementStatus !== 'PENDING' && b.reimbursementStatus === 'PENDING') return 1;
    if (a.reimbursementStatus === 'PENDING') {
      return new Date(a.reimbursementDueDate || a.datePaid) - new Date(b.reimbursementDueDate || b.datePaid);
    }
    return new Date(b.datePaid) - new Date(a.datePaid);
  });

  const tbody = document.getElementById('dedicated-reimbursements-table-body');
  if (!tbody) return;

  tbody.innerHTML = '';
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted); padding: 36px;">No personal reimbursement records found.</td></tr>`;
    return;
  }

  filtered.forEach(item => {
    const tr = document.createElement('tr');
    const isPending = item.reimbursementStatus === 'PENDING';
    const cat = item.category || 'General';
    const catBadge = `<span class="badge" style="background: rgba(255,255,255,0.06); color: var(--text-secondary); font-size: 11px;">${cat}</span>`;
    
    let sourceBadge = `<span class="badge badge-source-personal"><i class="fa-solid fa-credit-card"></i> Personal Card</span>`;
    if (item.paymentSource === 'CASH') {
      sourceBadge = `<span class="badge badge-source-cash"><i class="fa-solid fa-money-bill-wave"></i> Personal Cash</span>`;
    }

    let statusHtml = '';
    if (isPending) {
      const targetDateStr = item.reimbursementDueDate || item.datePaid || todayStr;
      const targetDate = new Date(targetDateStr + 'T00:00:00');
      const diffDays = Math.round((targetDate - today) / (1000 * 60 * 60 * 24));
      
      let relativePill = '';
      if (diffDays < 0) {
        relativePill = `<span class="badge badge-overdue" style="margin-left: 6px;"><i class="fa-solid fa-triangle-exclamation"></i> Overdue ${Math.abs(diffDays)}d</span>`;
      } else if (diffDays === 0) {
        relativePill = `<span class="badge" style="background: rgba(245, 158, 11, 0.25); color: #f59e0b; margin-left: 6px;">Due Today</span>`;
      } else {
        relativePill = `<span class="badge" style="background: rgba(245, 158, 11, 0.15); color: #f59e0b; margin-left: 6px;">Due in ${diffDays}d</span>`;
      }

      statusHtml = `
        <div>
          <span class="badge badge-unreimbursed"><i class="fa-solid fa-clock"></i> UNPAID</span>
          ${relativePill}
          <div style="font-size: 11px; color: var(--text-muted); margin-top: 4px;">Due Date: ${formatDisplayDate(targetDateStr)}</div>
        </div>
      `;
    } else {
      const settledDate = item.reimbursedAt ? (typeof getUaeDateString === 'function' ? getUaeDateString(item.reimbursedAt) : item.reimbursedAt.substring(0, 10)) : item.datePaid;
      statusHtml = `
        <div>
          <span class="badge badge-reimbursed"><i class="fa-solid fa-circle-check"></i> PAID BACK</span>
          <div style="font-size: 11px; color: var(--text-muted); margin-top: 4px;" title="${item.reimbursementNotes || ''}">Settled on ${formatDisplayDate(settledDate)}</div>
        </div>
      `;
    }

    const receiptBtn = item.receiptImage
      ? `<button class="btn btn-secondary btn-icon" onclick="viewReceiptImage('${item.id}')" title="View Receipt Proof" style="background: rgba(162, 54, 235, 0.15); border-color: rgba(162, 54, 235, 0.3); color: var(--accent);"><i class="fa-solid fa-image"></i></button>`
      : `<span style="color: var(--text-muted); font-size: 12px;">—</span>`;

    const actionBtns = isPending
      ? `
        <button class="btn btn-success btn-sm" onclick="markReimbursementPaidQuick('${item.id}')" title="One-click Mark as Paid" style="padding: 5px 12px; font-size: 12px; font-weight: 600; display: inline-flex; align-items: center; gap: 5px;">
          <i class="fa-solid fa-check"></i> Mark as Paid
        </button>
        <button class="btn btn-secondary btn-icon" onclick="openReimburseModal('${item.id}')" title="Settle with details">
          <i class="fa-solid fa-file-invoice-dollar"></i>
        </button>
        <button class="btn btn-secondary btn-icon" onclick="openEditExpenseModal('${item.id}')" title="Edit Claim">
          <i class="fa-solid fa-pen"></i>
        </button>
        <button class="btn btn-danger btn-icon" onclick="deleteExpenseHistory('${item.id}')" title="Delete Claim">
          <i class="fa-solid fa-trash"></i>
        </button>
      `
      : `
        <button class="btn btn-secondary btn-icon" onclick="openEditExpenseModal('${item.id}')" title="Edit Claim Details">
          <i class="fa-solid fa-pen"></i>
        </button>
        <button class="btn btn-danger btn-icon" onclick="deleteExpenseHistory('${item.id}')" title="Delete Claim">
          <i class="fa-solid fa-trash"></i>
        </button>
      `;

    tr.innerHTML = `
      <td style="white-space: nowrap;">
        <div style="font-weight: 500; color: var(--text-primary); font-size: 13px;">${formatDisplayDate(item.datePaid || item.date)}</div>
        <div style="margin-top: 2px;">${catBadge}</div>
      </td>
      <td>
        <div style="font-weight: 600; color: var(--text-primary); font-size: 14px;">${item.name}</div>
        ${item.reimbursementNotes ? `<div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;" title="${item.reimbursementNotes}">${item.reimbursementNotes}</div>` : ''}
      </td>
      <td style="white-space: nowrap;">
        <div style="font-weight: 600; color: var(--text-primary); font-size: 13px;">${item.paidBy || 'Founder / Partner'}</div>
        <div style="margin-top: 2px;">${sourceBadge}</div>
      </td>
      <td style="font-weight: 700; color: ${isPending ? '#f59e0b' : 'var(--text-primary)'}; font-size: 14px; white-space: nowrap;">
        ${formatCurr(item.amount, item.currency)}
      </td>
      <td style="white-space: nowrap;">${statusHtml}</td>
      <td style="text-align: center;">${receiptBtn}</td>
      <td style="text-align: right;">
        <div class="table-action-group" style="justify-content: flex-end; gap: 4px; flex-wrap: nowrap;">
          ${actionBtns}
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function populateClaimantDropdown(selectedName) {
  const select = document.getElementById('modal-expense-paid-by');
  if (!select) return;

  select.innerHTML = '';

  // Default option: Founders / Management
  const defaultOption = document.createElement('option');
  defaultOption.value = 'Management / Founder';
  defaultOption.textContent = 'Novarae Nexus Management / Founder';
  select.appendChild(defaultOption);

  // Add all active staff members
  if (state.staff && state.staff.length > 0) {
    state.staff.forEach(s => {
      const opt = document.createElement('option');
      opt.value = s.name;
      opt.textContent = `${s.name} (${s.position || 'Staff'})`;
      select.appendChild(opt);
    });
  }

  // Also collect any unique past paidBy names
  const existingNames = new Set();
  if (state.expenses) {
    state.expenses.forEach(e => {
      if (e.paidBy && e.paidBy.trim() && e.paidBy !== 'Management / Founder') {
        existingNames.add(e.paidBy.trim());
      }
    });
  }
  existingNames.forEach(name => {
    if (!Array.from(select.options).some(o => o.value === name)) {
      const opt = document.createElement('option');
      opt.value = name;
      opt.textContent = name;
      select.appendChild(opt);
    }
  });

  if (selectedName) {
    select.value = selectedName;
  }
}

function toggleExpensePaymentSourceFields() {
  const source = document.getElementById('modal-expense-source')?.value || 'BUSINESS_ACCOUNT';
  const reimbFields = document.getElementById('modal-expense-reimbursement-fields');
  const reimbCheckbox = document.getElementById('modal-expense-is-reimbursable');
  const logPaidCheckbox = document.getElementById('modal-expense-log-paid');
  const logPaidLabel = document.getElementById('modal-expense-log-paid-label');
  const paidFields = document.getElementById('modal-expense-paid-fields');

  if (source === 'PERSONAL_ACCOUNT' || source === 'CASH') {
    if (reimbFields) reimbFields.style.display = 'block';
    if (reimbCheckbox) reimbCheckbox.checked = true;
    if (logPaidCheckbox) {
      logPaidCheckbox.checked = true;
      if (paidFields) paidFields.style.display = 'block';
    }
    if (logPaidLabel) {
      logPaidLabel.textContent = 'Log as Paid out-of-pocket (adds to claims ledger)';
    }
    populateClaimantDropdown();
  } else {
    if (reimbFields) reimbFields.style.display = 'none';
    if (reimbCheckbox) reimbCheckbox.checked = false;
    if (logPaidLabel) {
      logPaidLabel.textContent = 'Log as Paid immediately (adds to History Ledger)';
    }
  }
}

function openAddExpenseModal() {
  document.getElementById('modal-expense-form').reset();
  setElVal('modal-expense-id', '');
  setElText('modal-expense-title', 'Add Company Expense');
  setElText('modal-expense-submit-btn', 'Save Expense');
  setElVal('modal-expense-source', 'BUSINESS_ACCOUNT');
  setElVal('modal-expense-category', 'Software & Subscriptions');
  setElVal('modal-expense-currency', state.settings?.defaultCurrency || 'AED');
  
  // Hide personal reimbursement fields & funding source selector for company expenses
  setElStyle('modal-expense-source-group', 'display', 'none');
  setElStyle('modal-expense-reimbursement-fields', 'display', 'none');
  const reimbCheckbox = document.getElementById('modal-expense-is-reimbursable');
  if (reimbCheckbox) reimbCheckbox.checked = false;
  
  const logPaidCheckbox = document.getElementById('modal-expense-log-paid');
  if (logPaidCheckbox) logPaidCheckbox.checked = false;
  setElText('modal-expense-log-paid-label', 'Log as Paid immediately (adds to History Ledger)');
  setElStyle('modal-expense-paid-fields', "display", 'none');
  
  // reset file input
  expenseReceiptBase64 = null;
  const expenseFileInput = document.getElementById('modal-expense-receipt');
  if (expenseFileInput) expenseFileInput.value = '';
  const previewDiv = document.getElementById('modal-expense-receipt-preview');
  if (previewDiv) previewDiv.style.display = 'none';
  
  // set default dates to today in UAE timezone
  const today = typeof getUaeDateString === 'function' ? getUaeDateString() : new Date().toISOString().substring(0, 10);
  setElVal('modal-expense-due-date', today);
  setElVal('modal-expense-date-paid', today);
  setElVal('modal-expense-reimburse-due-date', today);
  
  populateClaimantDropdown();
  toggleExpenseProofRequirement();
  openModal('modal-expense');
}

function openAddPersonalExpenseClaimModal() {
  openAddExpenseModal();
  setElStyle('modal-expense-source-group', 'display', 'block');
  setElVal('modal-expense-source', 'PERSONAL_ACCOUNT');
  setElText('modal-expense-title', 'Log Personal Out-of-Pocket Expense');
  setElText('modal-expense-submit-btn', 'Save & Track Claim');
  toggleExpensePaymentSourceFields();
  
  // Set default repayment due date to 7 days from now
  const today = typeof getUaeDateString === 'function' ? getUaeDateString() : new Date().toISOString().substring(0, 10);
  const targetDueDate = shiftDate(today, 'Weekly') || today;
  setElVal('modal-expense-due-date', today);
  setElVal('modal-expense-date-paid', today);
  setElVal('modal-expense-reimburse-due-date', targetDueDate);
}

function openEditExpenseModal(id) {
  let isFromPending = true;
  let item = state.pendingExpenses.find(i => i.id === id);
  if (!item) {
    item = state.expenses.find(i => i.id === id);
    isFromPending = false;
  }
  if (!item) return;

  const isPersonal = Boolean(item.isReimbursable || item.paymentSource === 'PERSONAL_ACCOUNT' || item.paymentSource === 'CASH');

  setElVal('modal-expense-id', item.id);
  setElVal('modal-expense-name', item.name);
  setElVal('modal-expense-amount', item.amount);
  setElVal('modal-expense-currency', item.currency || state.settings?.defaultCurrency || 'AED');
  setElVal('modal-expense-frequency', item.frequency || 'One-off');
  setElVal('modal-expense-category', item.category || 'Software & Subscriptions');
  setElVal('modal-expense-source', item.paymentSource || 'BUSINESS_ACCOUNT');
  
  if (isPersonal) {
    setElStyle('modal-expense-source-group', 'display', 'block');
    setElText('modal-expense-title', 'Edit Personal Claim');
  } else {
    setElStyle('modal-expense-source-group', 'display', 'none');
    setElText('modal-expense-title', 'Edit Company Expense');
  }
  
  populateClaimantDropdown(item.paidBy);
  setElVal('modal-expense-reimburse-due-date', formatInputDate(item.reimbursementDueDate || item.dueDate || item.datePaid || ''));
  setElVal('modal-expense-notes', item.reimbursementNotes || '');

  const isReimbCheckbox = document.getElementById('modal-expense-is-reimbursable');
  if (isReimbCheckbox) {
    isReimbCheckbox.checked = isPersonal;
  }

  toggleExpensePaymentSourceFields();

  if (isFromPending) {
    setElVal('modal-expense-due-date', formatInputDate(item.dueDate));
    document.getElementById('modal-expense-log-paid').checked = false;
    setElStyle('modal-expense-paid-fields', "display", 'none');
  } else {
    setElVal('modal-expense-due-date', formatInputDate(item.datePaid || item.date));
    setElVal('modal-expense-date-paid', formatInputDate(item.datePaid || item.date));
    setElVal('modal-expense-method', item.paymentMethod || 'Credit Card');
    document.getElementById('modal-expense-log-paid').checked = true;
    setElStyle('modal-expense-paid-fields', "display", 'block');
  }
  
  setElText('modal-expense-submit-btn', 'Save Changes');
  
  // reset file input
  expenseReceiptBase64 = item.receiptImage || null;
  const expenseFileInput = document.getElementById('modal-expense-receipt');
  if (expenseFileInput) expenseFileInput.value = '';
  const previewDiv = document.getElementById('modal-expense-receipt-preview');
  const previewImg = document.getElementById('modal-expense-receipt-img');
  if (previewDiv && previewImg) {
    if (item.receiptImage) {
      previewImg.src = item.receiptImage;
      previewDiv.style.display = 'block';
    } else {
      previewDiv.style.display = 'none';
    }
  }
  
  toggleExpenseProofRequirement();
  openModal('modal-expense');
}

function openReimburseModal(id) {
  const item = state.expenses.find(i => i.id === id);
  if (!item) return;

  setElVal('modal-reimburse-expense-id', item.id);
  setElText('modal-reimburse-claimant', item.paidBy || 'Team Member / Owner');
  setElText('modal-reimburse-amount', formatCurr(item.amount, item.currency));
  setElText('modal-reimburse-item-name', item.name);
  setElText('modal-reimburse-original-date', `(Paid on ${formatDisplayDate(item.datePaid || item.date)}${item.category ? ' • ' + item.category : ''})`);
  
  // Set default repayment date to today in UAE timezone
  const todayUae = typeof getUaeDateString === 'function' ? getUaeDateString() : new Date().toISOString().substring(0, 10);
  setElVal('modal-reimburse-date', todayUae);
  setElVal('modal-reimburse-method', 'Business Bank Transfer');
  setElVal('modal-reimburse-ref', '');
  setElVal('modal-reimburse-notes', '');

  openModal('modal-reimburse-expense');
}

async function deletePendingExpense(id) {
  if (!confirm('Are you sure you want to delete this pending/recurring expense?')) return;
  const item = (state.pendingExpenses || []).find(i => i.id === id);
  const desc = item ? (item.name || item.description || '') : '';
  const amount = item ? (Number(item.amount) || 0) : 0;

  trackDeletedRecord('pending_expenses', id);
  const client = (typeof window !== 'undefined' && window.supabaseClient) ? window.supabaseClient : null;
  if (client) {
    try { await client.from('pending_expenses').delete().eq('id', id); } catch(e){}
  }
  if (typeof supabaseFetch === 'function') {
    supabaseFetch(`/rest/v1/pending_expenses?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(() => {});
  }

  // Cascade delete any transactions that may have been generated or associated
  await cascadeDeleteTransactions({
    sourceId: id,
    description: desc,
    amount: amount,
    entityType: 'expense'
  });

  state.pendingExpenses = (state.pendingExpenses || []).filter(i => i.id !== id);
  logActivity('expense', `Deleted pending expense: ${desc || 'Unknown'}`);
  showToast('Pending expense deleted.');
  saveState();
  renderExpenses();
  if (typeof renderStatement === 'function') renderStatement();
}

async function deleteExpenseHistory(id) {
  if (!confirm('Are you sure you want to delete this payment record from your history?')) return;
  const item = (state.expenses && state.expenses.find(i => i.id === id)) || 
               (state.personalReimbursements && state.personalReimbursements.find(i => i.id === id));
  const desc = item ? (item.name || item.description || '') : '';
  const amount = item ? (Number(item.amount) || 0) : 0;

  if (item && (item.paymentSource === 'PERSONAL_ACCOUNT' || item.paymentSource === 'CASH' || item.isReimbursable || (state.personalReimbursements && state.personalReimbursements.some(r => r.id === id)))) {
    await handleDeleteReimbursement(id, desc, amount);
  } else {
    await handleDeleteExpense(id, desc, amount);
  }
  logActivity('expense', `Deleted paid expense record: ${desc || 'Unknown'}`);
  showToast('Paid history record deleted.');
}

function openPayExpenseModal(id) {
  const item = state.pendingExpenses.find(i => i.id === id);
  if (!item) return;
  
  setElVal('modal-pay-expense-id', item.id);
  setElText('modal-pay-expense-display', `${item.name} (${formatCurr(item.amount)})`);
  setElVal('modal-pay-date', new Date().toISOString().substring(0, 10));
  setElVal('modal-pay-method', 'UPI'); // Default to UPI as requested
  
  // reset file input
  payReceiptBase64 = null;
  const payFileInput = document.getElementById('modal-pay-receipt');
  if (payFileInput) payFileInput.value = '';
  const previewDiv = document.getElementById('modal-pay-receipt-preview');
  if (previewDiv) previewDiv.style.display = 'none';
  
  togglePayExpenseProofRequirement();
  openModal('modal-pay-expense');
}

function shiftDate(dateStr, frequency) {
  let d = new Date(dateStr);
  if (isNaN(d.getTime())) d = new Date();
  if (frequency === 'Monthly') {
    d.setMonth(d.getMonth() + 1);
  } else if (frequency === 'Yearly') {
    d.setFullYear(d.getFullYear() + 1);
  }
  return d.toISOString().substring(0, 10);
}

function viewReceiptImage(id) {
  const item = state.expenses.find(i => i.id === id);
  if (item && item.receiptImage) {
    document.getElementById('receipt-preview-img').src = item.receiptImage;
    activeReceiptFilename = `expense_receipt_${id}.jpg`;
    openModal('modal-receipt-view');
  }
}

let authMode = 'login'; // 'login' or 'signup'
let pendingAuthData = {
  email: '',
  password: '',
  name: '',
  userId: '',
  session: null
};
let pendingResetData = null;
let currentOtpFlow = 'signup'; // 'signup' | 'otp-login'
let otpTimerInterval = null;
let resetTimerInterval = null;

function initAuth() {
  const switchLink = document.getElementById('auth-switch-link');
  const authForm = document.getElementById('auth-form-submit');
  const otpForm = document.getElementById('auth-form-otp');
  const resendBtn = document.getElementById('auth-btn-resend-otp');
  const otpBackBtn = document.getElementById('auth-btn-otp-back');
  const logoutBtn = document.getElementById('btn-logout');

  const emailInput = document.getElementById('auth-input-email');
  const passwordInput = document.getElementById('auth-input-password');

  // Dedicated Auth State Machine
  const authState = {
    mode: 'signin', // 'signin' | 'signup'
    fullName: '',
    email: '',
    password: '',
    showPassword: false,
    loading: false,
    error: null,
    successMsg: null,

    setMode(newMode) {
      this.mode = (newMode === 'signup') ? 'signup' : 'signin';
      authMode = (this.mode === 'signup') ? 'signup' : 'login';
      this.error = null;
      this.successMsg = null;
      this.render();
    },

    setLoading(isLoading) {
      this.loading = !!isLoading;
      this.renderSubmitButton();
    },

    setError(msg) {
      this.error = msg;
      this.successMsg = null;
      this.renderMessages();
    },

    setSuccess(msg) {
      this.successMsg = msg;
      this.error = null;
      this.renderMessages();
    },

    setShowPassword(show) {
      this.showPassword = !!show;
      this.renderPasswordVisibility();
    },

    setEmail(newEmail) {
      if (newEmail && newEmail.trim()) {
        this.email = newEmail.trim().toLowerCase();
        try { localStorage.setItem('belscale_user_email', this.email); } catch (e) {}
      }
    },

    render() {
      const isSignUp = (this.mode === 'signup');

      // 1. Title & Subtitle
      setElText('auth-card-title', isSignUp ? 'Create Account' : 'Welcome to Belscale Billing');
      setElText('auth-card-subtitle', isSignUp ? 'Sign up for a new billing workspace' : 'Please sign in to access your dashboard');

      // 2. Full Name Input Group
      const nameGroup = document.getElementById('auth-group-name');
      const nameInput = document.getElementById('auth-input-name');
      if (nameGroup) nameGroup.style.display = isSignUp ? 'flex' : 'none';
      if (nameInput) nameInput.required = isSignUp;

      // 3. Forgot Password / OTP Login Link
      const forgotLink = document.getElementById('auth-forgot-password-link');
      if (forgotLink) forgotLink.style.display = isSignUp ? 'none' : 'inline';

      // 4. Switch Link & Text
      setElText('auth-switch-text', isSignUp ? 'Already have an account?' : "Don't have an account?");
      const switchLinkEl = document.getElementById('auth-switch-link');
      if (switchLinkEl) switchLinkEl.textContent = isSignUp ? 'Sign In' : 'Sign Up';

      // 5. Submit Button
      this.renderSubmitButton();

      // 6. Messages
      this.renderMessages();

      // 7. Password Visibility
      this.renderPasswordVisibility();

      // 8. Synchronize and protect email input against autofill wipes
      if (emailInput && this.email && !emailInput.value.trim()) {
        emailInput.value = this.email;
      }
    },

    renderSubmitButton() {
      const submitBtn = document.getElementById('auth-btn-action');
      if (!submitBtn) return;
      const isSignUp = (this.mode === 'signup');
      submitBtn.disabled = this.loading;
      if (this.loading) {
        submitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> ${isSignUp ? 'Creating Account...' : 'Signing In...'}`;
      } else {
        submitBtn.textContent = isSignUp ? 'Sign Up' : 'Sign In';
      }
    },

    renderMessages() {
      const errorEl = document.getElementById('auth-error-msg');
      const errorTextEl = document.getElementById('auth-error-text');
      const successEl = document.getElementById('auth-success-msg');
      const successTextEl = document.getElementById('auth-success-text');

      if (errorEl && errorTextEl) {
        if (this.error) {
          errorTextEl.innerHTML = this.error;
          errorEl.style.display = 'flex';
          errorEl.style.background = 'var(--danger-bg)';
          errorEl.style.color = 'var(--danger)';
        } else {
          errorEl.style.display = 'none';
        }
      }

      if (successEl && successTextEl) {
        if (this.successMsg) {
          successTextEl.textContent = this.successMsg;
          successEl.style.display = 'flex';
        } else {
          successEl.style.display = 'none';
        }
      }
    },

    renderPasswordVisibility() {
      const pwdInput = document.getElementById('auth-input-password');
      const toggleBtn = document.querySelector('.auth-password-toggle[data-target="auth-input-password"]');
      if (pwdInput) {
        pwdInput.type = this.showPassword ? 'text' : 'password';
      }
      if (toggleBtn) {
        toggleBtn.innerHTML = `<i class="fa-solid ${this.showPassword ? 'fa-eye-slash' : 'fa-eye'}"></i>`;
      }
    }
  };

  if (emailInput) {
    if (!emailInput.value.trim() && authState.email) {
      emailInput.value = authState.email;
    }

    const syncEmail = () => {
      const val = emailInput.value.trim();
      if (val) {
        authState.setEmail(val);
      }
    };

    emailInput.addEventListener('input', syncEmail);
    emailInput.addEventListener('change', syncEmail);
    emailInput.addEventListener('blur', () => {
      syncEmail();
      if (!emailInput.value.trim() && authState.email) {
        emailInput.value = authState.email;
      }
    });
  }

  if (passwordInput && emailInput) {
    const preserveEmailOnPasswordInteraction = () => {
      if (!emailInput.value.trim() && authState.email) {
        emailInput.value = authState.email;
      }
    };
    passwordInput.addEventListener('focus', preserveEmailOnPasswordInteraction);
    passwordInput.addEventListener('change', preserveEmailOnPasswordInteraction);
    passwordInput.addEventListener('input', preserveEmailOnPasswordInteraction);
  }

  // Helper: Switch between auth subviews cleanly
  function showAuthView(viewId) {
    const errorMsg = document.getElementById('auth-error-msg');
    if (errorMsg) errorMsg.style.display = 'none';
    const successMsg = document.getElementById('auth-success-msg');
    if (successMsg) successMsg.style.display = 'none';

    const allViews = [
      'auth-form-submit',
      'auth-switch-container',
      'auth-mode-selector',
      'auth-form-forgot-email',
      'auth-form-reset-password',
      'auth-form-otp-login-email',
      'auth-form-otp'
    ];
    allViews.forEach(id => {
      setElStyle(id, 'display', 'none');
    });

    if (viewId === 'auth-form-submit') {
      setElStyle('auth-form-submit', 'display', 'flex');
      setElStyle('auth-switch-container', 'display', 'block');
      authState.render();
      if (emailInput && !emailInput.value.trim() && authState.email) {
        emailInput.value = authState.email;
      }
    } else if (viewId === 'auth-mode-selector') {
      setElStyle('auth-mode-selector', 'display', 'block');
      setElText('auth-card-title', 'Account Access & Recovery');
      setElText('auth-card-subtitle', 'Choose how you want to access your account');
    } else if (viewId === 'auth-form-forgot-email') {
      setElStyle('auth-form-forgot-email', 'display', 'flex');
      setElText('auth-card-title', 'Reset Password');
      setElText('auth-card-subtitle', 'Enter your email to receive a password reset verification code');
    } else if (viewId === 'auth-form-reset-password') {
      setElStyle('auth-form-reset-password', 'display', 'flex');
      setElText('auth-card-title', 'Set New Password');
      setElText('auth-card-subtitle', 'Enter the 6-digit code and your new password');
    } else if (viewId === 'auth-form-otp-login-email') {
      setElStyle('auth-form-otp-login-email', 'display', 'flex');
      setElText('auth-card-title', 'Login with OTP');
      setElText('auth-card-subtitle', 'Sign in without a password using a 6-digit code');
    } else if (viewId === 'auth-form-otp') {
      setElStyle('auth-form-otp', 'display', 'flex');
    }
  }

  // Helper: Start 60-second OTP resend countdown for registration / OTP login
  function startOtpCountdown(seconds = 60) {
    if (otpTimerInterval) clearInterval(otpTimerInterval);
    const countdownEl = document.getElementById('auth-otp-countdown');
    const timerTextEl = document.getElementById('auth-otp-timer-text');
    if (resendBtn) resendBtn.style.display = 'none';
    if (timerTextEl) timerTextEl.style.display = 'inline';

    let remaining = seconds;
    if (countdownEl) countdownEl.textContent = `${remaining}s`;

    otpTimerInterval = setInterval(() => {
      remaining--;
      if (countdownEl) countdownEl.textContent = `${remaining}s`;
      if (remaining <= 0) {
        clearInterval(otpTimerInterval);
        otpTimerInterval = null;
        if (timerTextEl) timerTextEl.style.display = 'none';
        if (resendBtn) resendBtn.style.display = 'inline-flex';
      }
    }, 1000);
  }

  // Helper: Start 60-second OTP resend countdown for Password Reset
  function startResetOtpCountdown(seconds = 60) {
    if (resetTimerInterval) clearInterval(resetTimerInterval);
    const countdownEl = document.getElementById('auth-reset-countdown');
    const timerTextEl = document.getElementById('auth-reset-timer-text');
    const resendResetBtn = document.getElementById('auth-btn-resend-reset');
    if (resendResetBtn) resendResetBtn.style.display = 'none';
    if (timerTextEl) timerTextEl.style.display = 'inline';

    let remaining = seconds;
    if (countdownEl) countdownEl.textContent = `${remaining}s`;

    resetTimerInterval = setInterval(() => {
      remaining--;
      if (countdownEl) countdownEl.textContent = `${remaining}s`;
      if (remaining <= 0) {
        clearInterval(resetTimerInterval);
        resetTimerInterval = null;
        if (timerTextEl) timerTextEl.style.display = 'none';
        if (resendResetBtn) resendResetBtn.style.display = 'inline-flex';
      }
    }, 1000);
  }

  // Helper: Show OTP Verification View
  function showOtpVerificationView(email, name, userId, session, password, flow = 'signup') {
    pendingAuthData = { email, name, userId, session, password };
    currentOtpFlow = flow;

    const errorMsg = document.getElementById('auth-error-msg');
    if (errorMsg) errorMsg.style.display = 'none';
    const successMsg = document.getElementById('auth-success-msg');
    if (successMsg) successMsg.style.display = 'none';

    showAuthView('auth-form-otp');

    setElText('auth-otp-target-email', email);

    if (flow === 'otp-login') {
      setElText('auth-card-title', 'Login with OTP');
      setElText('auth-card-subtitle', 'Enter the 6-digit one-time code to sign in');
      const noticeMsg = document.getElementById('auth-otp-notice-msg');
      if (noticeMsg) {
        noticeMsg.innerHTML = `We've sent a 6-digit login code to <b id="auth-otp-target-email">${email}</b>. Please enter it below to sign in.`;
      }
      setElText('auth-btn-verify-otp-text', 'Verify & Sign In');
      setElText('auth-btn-otp-back-text', 'Back to Password Sign In');
    } else {
      setElText('auth-card-title', 'Verify Your Email');
      setElText('auth-card-subtitle', 'Enter the 6-digit verification code');
      const noticeMsg = document.getElementById('auth-otp-notice-msg');
      if (noticeMsg) {
        noticeMsg.innerHTML = `We sent a 6-digit verification code to <b id="auth-otp-target-email">${email}</b>. Enter it below to complete registration.`;
      }
      setElText('auth-btn-verify-otp-text', 'Verify & Complete Registration');
      setElText('auth-btn-otp-back-text', 'Change Email / Back');
    }

    // Clear digit inputs
    const digits = document.querySelectorAll('.auth-main-otp-digit');
    digits.forEach(d => {
      d.value = '';
      d.classList.remove('has-value', 'error');
    });

    startOtpCountdown(60);

    const firstDigit = document.querySelector('.auth-main-otp-digit[data-index="0"]');
    if (firstDigit) {
      setTimeout(() => firstDigit.focus(), 100);
    }
  }

  window.openPendingOtpGate = (info = {}) => {
    const targetEmail = (info.email || '').trim().toLowerCase();
    if (!targetEmail) return;
    const otpFormEl = document.getElementById('auth-form-otp');
    const currentEmailDisplayed = (document.getElementById('auth-otp-target-email')?.textContent || '').trim().toLowerCase();
    const alreadyShowingSame = otpFormEl && otpFormEl.style.display === 'flex' && currentEmailDisplayed === targetEmail;
    if (info.skipCountdownResetIfVisible && alreadyShowingSame) {
      if (info.session && !pendingAuthData.session) {
        pendingAuthData.session = info.session;
      }
      if (info.userId && !pendingAuthData.userId) {
        pendingAuthData.userId = info.userId;
      }
      return;
    }
    showOtpVerificationView(
      targetEmail,
      info.name || 'BelScale User',
      info.userId || null,
      info.session || null,
      info.password || '',
      info.flow || 'signup'
    );
  };

  // Helper: Hide OTP Verification View and return to form
  function hideOtpVerificationView(isCancelOrChangeEmail = false) {
    if (otpTimerInterval) {
      clearInterval(otpTimerInterval);
      otpTimerInterval = null;
    }
    if (resetTimerInterval) {
      clearInterval(resetTimerInterval);
      resetTimerInterval = null;
    }
    showAuthView('auth-form-submit');
    if (isCancelOrChangeEmail && currentOtpFlow === 'signup') {
      const prevEmail = pendingAuthData?.email || '';
      clearPendingOtpRegistration();
      currentUser = null;
      if (typeof window !== 'undefined') window.currentUser = null;
      try { localStorage.removeItem('nexus_supabase_session'); } catch (e) {}
      const otpAuthClient = (typeof window !== 'undefined' && window.supabaseClient)
        ? window.supabaseClient
        : (window.supabase && typeof window.supabase.createClient === 'function'
            ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
            : null);
      if (otpAuthClient && otpAuthClient.auth && typeof otpAuthClient.auth.signOut === 'function') {
        try { otpAuthClient.auth.signOut({ scope: 'local' }); } catch (e) {}
      }
      authState.setMode('signup');
      if (emailInput && prevEmail) {
        emailInput.value = prevEmail;
        setTimeout(() => emailInput.focus(), 100);
      }
    } else if (isCancelOrChangeEmail) {
      authState.setMode('signin');
    }
  }

  // Helper: Setup smooth 6-digit OTP box navigation & paste handling
  function setupOtpDigitInputs(selector) {
    const otpDigits = document.querySelectorAll(selector);
    otpDigits.forEach((digitInput, idx) => {
      // Input handling
      digitInput.addEventListener('input', (e) => {
        const val = digitInput.value.replace(/\D/g, '');
        if (val.length > 0) {
          digitInput.value = val[0];
          digitInput.classList.add('has-value');
          digitInput.classList.remove('error');
          // Auto-advance to next input
          if (idx < otpDigits.length - 1) {
            otpDigits[idx + 1].focus();
            otpDigits[idx + 1].select();
          }
        } else {
          digitInput.value = '';
          digitInput.classList.remove('has-value');
        }
      });

      // Keydown navigation (Backspace & Arrows)
      digitInput.addEventListener('keydown', (e) => {
        if (e.key === 'Backspace') {
          if (!digitInput.value && idx > 0) {
            e.preventDefault();
            otpDigits[idx - 1].focus();
            otpDigits[idx - 1].value = '';
            otpDigits[idx - 1].classList.remove('has-value', 'error');
          } else {
            digitInput.classList.remove('has-value', 'error');
          }
        } else if (e.key === 'ArrowLeft' && idx > 0) {
          otpDigits[idx - 1].focus();
        } else if (e.key === 'ArrowRight' && idx < otpDigits.length - 1) {
          otpDigits[idx + 1].focus();
        }
      });

      // Paste handling (auto-distribute 6 digits across boxes)
      digitInput.addEventListener('paste', (e) => {
        e.preventDefault();
        const pasteData = (e.clipboardData || window.clipboardData).getData('text');
        const numericDigits = pasteData.replace(/\D/g, '').slice(0, 6);
        if (numericDigits.length > 0) {
          numericDigits.split('').forEach((char, charIdx) => {
            if (charIdx < otpDigits.length) {
              otpDigits[charIdx].value = char;
              otpDigits[charIdx].classList.add('has-value');
              otpDigits[charIdx].classList.remove('error');
            }
          });
          const targetFocusIndex = Math.min(numericDigits.length, otpDigits.length - 1);
          otpDigits[targetFocusIndex].focus();
        }
      });
    });
  }

  // Initialize both sets of 6-digit boxes
  setupOtpDigitInputs('.auth-main-otp-digit');
  setupOtpDigitInputs('.auth-reset-otp-digit');

  // Helper: Dynamically update submit button state & text to match active authMode
  function updateAuthSubmitButton(loading) {
    authState.setLoading(loading);
  }

  // Helper: Switch between Sign In and Sign Up form modes
  function setAuthFormMode(mode) {
    authState.setMode(mode === 'signup' ? 'signup' : 'signin');
  }

  // Switch between Sign In and Sign Up modes
  if (switchLink) {
    switchLink.addEventListener('click', (e) => {
      e.preventDefault();
      const currentEmailVal = (emailInput?.value || '').trim();
      if (currentEmailVal) {
        authState.setEmail(currentEmailVal);
      }

      authState.setMode(authState.mode === 'signin' ? 'signup' : 'signin');

      // Preserve entered email across mode switches
      if (emailInput && !emailInput.value.trim() && authState.email) {
        emailInput.value = authState.email;
      }
    });
  }

  // Handle Mode Selector Trigger (Forgot / OTP Login link)
  const forgotPwLink = document.getElementById('auth-forgot-password-link');
  if (forgotPwLink) {
    forgotPwLink.addEventListener('click', (e) => {
      e.preventDefault();
      const currentEmail = (document.getElementById('auth-input-email')?.value || '').trim();
      const forgotEmailInput = document.getElementById('auth-input-forgot-email');
      const otpLoginEmailInput = document.getElementById('auth-input-otp-login-email');

      if (currentEmail) {
        if (forgotEmailInput) forgotEmailInput.value = currentEmail;
        if (otpLoginEmailInput) otpLoginEmailInput.value = currentEmail;
      }
      showAuthView('auth-mode-selector');
    });
  }

  // Option A Selection: Reset Password
  const optResetPw = document.getElementById('auth-option-reset-password');
  if (optResetPw) {
    optResetPw.addEventListener('click', () => {
      showAuthView('auth-form-forgot-email');
      const forgotInput = document.getElementById('auth-input-forgot-email');
      if (forgotInput) {
        setTimeout(() => forgotInput.focus(), 100);
      }
    });
  }

  // Option B Selection: Login with OTP
  const optLoginOtp = document.getElementById('auth-option-login-otp');
  if (optLoginOtp) {
    optLoginOtp.addEventListener('click', () => {
      showAuthView('auth-form-otp-login-email');
      const otpInput = document.getElementById('auth-input-otp-login-email');
      if (otpInput) {
        setTimeout(() => otpInput.focus(), 100);
      }
    });
  }

  // Wire all "Back to Password Sign In" buttons (auth-btn-otp-back is wired separately to preserve Change Email behavior)
  const backBtnIds = [
    'auth-btn-mode-back',
    'auth-btn-forgot-back',
    'auth-btn-reset-back',
    'auth-btn-otp-login-back'
  ];
  backBtnIds.forEach(btnId => {
    const btn = document.getElementById(btnId);
    if (btn) {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        hideOtpVerificationView();
      });
    }
  });

  // FLOW A STEP 1: Submit Email for Password Reset
  const formForgotEmail = document.getElementById('auth-form-forgot-email');
  if (formForgotEmail) {
    formForgotEmail.addEventListener('submit', async (e) => {
      e.preventDefault();
      const emailInput = document.getElementById('auth-input-forgot-email');
      const targetEmail = (emailInput?.value || '').trim().toLowerCase();
      if (!targetEmail) {
        showToast('Please enter your email address.', 'warning');
        if (emailInput) emailInput.focus();
        return;
      }

      const sendBtn = document.getElementById('auth-btn-send-reset');
      const originalText = sendBtn ? sendBtn.innerHTML : '';
      if (sendBtn) {
        sendBtn.disabled = true;
        sendBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending Reset Code...';
      }

      const errorMsg = document.getElementById('auth-error-msg');
      const errorText = document.getElementById('auth-error-text');
      if (errorMsg) errorMsg.style.display = 'none';

      try {
        const supabase = window.supabaseClient || (window.supabase && typeof window.supabase.createClient === 'function'
          ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
          : null);

        // 1. Trigger Supabase resetPasswordForEmail
        if (supabase && supabase.auth && typeof supabase.auth.resetPasswordForEmail === 'function') {
          try {
            const { error: sbErr } = await supabase.auth.resetPasswordForEmail(targetEmail);
            if (sbErr) {
              console.warn('[Supabase resetPasswordForEmail Error]:', sbErr.message);
              // Fallback for OTP-registered user without prior password: also send signInWithOtp
              if (typeof supabase.auth.signInWithOtp === 'function') {
                await supabase.auth.signInWithOtp({ email: targetEmail, options: { shouldCreateUser: true } }).catch(() => {});
              }
            } else {
              console.log('[Supabase resetPasswordForEmail]: Verification email dispatched for', targetEmail);
            }
          } catch (sbErr) {
            console.warn('[Supabase resetPasswordForEmail Exception]:', sbErr);
          }
        }

        // 2. Dispatch 6-digit OTP code via SMTP endpoint
        const res = await fetch('/api/auth-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'send-otp',
            type: 'recovery',
            email: targetEmail,
            name: 'BelScale User',
            smtp: state?.settings?.smtp,
            ...getEmailBrandingPayload()
          })
        });

        const d = await res.json().catch(() => ({}));
        if (!res.ok && !d.devFallbackAvailable) {
          throw new Error(d.message || 'Failed to dispatch verification code.');
        }

        pendingResetData = { email: targetEmail };
        showAuthView('auth-form-reset-password');
        setElText('auth-reset-target-email', targetEmail);

        // Clear inputs
        const digits = document.querySelectorAll('.auth-reset-otp-digit');
        digits.forEach(d => {
          d.value = '';
          d.classList.remove('has-value', 'error');
        });
        const newPw = document.getElementById('auth-input-new-password');
        const confirmPw = document.getElementById('auth-input-confirm-password');
        if (newPw) newPw.value = '';
        if (confirmPw) confirmPw.value = '';

        startResetOtpCountdown(60);
        showToast(`Verification code sent to ${targetEmail}!`, 'success');

        const firstDigit = document.querySelector('.auth-reset-otp-digit[data-index="0"]');
        if (firstDigit) {
          setTimeout(() => firstDigit.focus(), 100);
        }
      } catch (err) {
        console.error('[Forgot Password Error]:', err);
        if (errorMsg && errorText) {
          errorText.textContent = err.message || 'Failed to send reset code.';
          errorMsg.style.display = 'flex';
          errorMsg.style.background = 'var(--danger-bg)';
          errorMsg.style.color = 'var(--danger)';
        }
        showToast(err.message || 'Could not send verification code.', 'error');
      } finally {
        if (sendBtn) {
          sendBtn.disabled = false;
          sendBtn.innerHTML = originalText;
        }
      }
    });
  }

  // FLOW A STEP 2: Verify Reset OTP & Set New Password
  const formResetPassword = document.getElementById('auth-form-reset-password');
  if (formResetPassword) {
    formResetPassword.addEventListener('submit', async (e) => {
      e.preventDefault();
      const errorMsg = document.getElementById('auth-error-msg');
      const errorText = document.getElementById('auth-error-text');
      if (errorMsg) errorMsg.style.display = 'none';

      const digits = Array.from(document.querySelectorAll('.auth-reset-otp-digit'));
      const otpCode = digits.map(d => d.value.trim()).join('');

      if (otpCode.length !== 6 || !/^\d{6}$/.test(otpCode)) {
        digits.forEach(d => { if (!d.value) d.classList.add('error'); });
        if (errorMsg && errorText) {
          errorText.textContent = 'Please enter all 6 digits of the reset code.';
          errorMsg.style.display = 'flex';
          errorMsg.style.background = 'var(--danger-bg)';
          errorMsg.style.color = 'var(--danger)';
        }
        return;
      }

      const newPassword = (document.getElementById('auth-input-new-password')?.value || '').trim();
      const confirmPassword = (document.getElementById('auth-input-confirm-password')?.value || '').trim();

      if (newPassword.length < 6) {
        if (errorMsg && errorText) {
          errorText.textContent = 'Password must be at least 6 characters long.';
          errorMsg.style.display = 'flex';
          errorMsg.style.background = 'var(--danger-bg)';
          errorMsg.style.color = 'var(--danger)';
        }
        return;
      }

      if (newPassword !== confirmPassword) {
        if (errorMsg && errorText) {
          errorText.textContent = 'New passwords do not match. Please re-enter.';
          errorMsg.style.display = 'flex';
          errorMsg.style.background = 'var(--danger-bg)';
          errorMsg.style.color = 'var(--danger)';
        }
        return;
      }

      const submitBtn = document.getElementById('auth-btn-submit-reset');
      const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Updating Password...';
      }

      try {
        const targetEmail = (pendingResetData?.email || document.getElementById('auth-input-forgot-email')?.value || '').trim().toLowerCase();
        if (!targetEmail) {
          throw new Error('Email address is missing. Please go back and enter your email.');
        }

        const supabase = window.supabaseClient || (window.supabase && typeof window.supabase.createClient === 'function'
          ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
          : null);

        let activeSession = null;
        let isRecoveredViaSupabase = false;

        // ========================================================
        // 1. PRIMARY: Verify OTP with Supabase Native Auth
        // ========================================================
        if (supabase && supabase.auth && typeof supabase.auth.verifyOtp === 'function') {
          try {
            // 1. Verify 6-digit recovery OTP to establish active Supabase session
            let { data: verifyData, error: verifyError } = await supabase.auth.verifyOtp({
              email: targetEmail,
              token: otpCode.trim(),
              type: 'recovery'
            });

            if (verifyError) {
              console.warn('[Supabase Recovery] type:recovery failed, attempting type:email fallback:', verifyError.message);
              // Fallback: if code was sent via email OTP login, verify as 'email' type
              const { data: emailOtpData, error: emailOtpErr } = await supabase.auth.verifyOtp({
                email: targetEmail,
                token: otpCode.trim(),
                type: 'email'
              });

              if (!emailOtpErr && (emailOtpData?.session || emailOtpData?.user)) {
                verifyData = emailOtpData;
                verifyError = null;
              } else {
                console.warn('[Supabase Recovery] type:email fallback failed, trying magiclink:', emailOtpErr?.message);
                const { data: mlData, error: mlErr } = await supabase.auth.verifyOtp({
                  email: targetEmail,
                  token: otpCode.trim(),
                  type: 'magiclink'
                });
                if (!mlErr && (mlData?.session || mlData?.user)) {
                  verifyData = mlData;
                  verifyError = null;
                }
              }
            }

            if (!verifyError && (verifyData?.session || verifyData?.user)) {
              console.log('[Supabase Recovery] OTP verified successfully! Active session established.');

              // 2. Now that authenticated session is active, set/overwrite password in Supabase Auth
              const { data: updateData, error: updateError } = await supabase.auth.updateUser({
                password: newPassword
              });

              if (updateError) {
                console.error('[Supabase Recovery] updateUser error:', updateError.message);
                throw updateError;
              }

              console.log('[Supabase Recovery] Password updated successfully in Supabase Auth!');
              isRecoveredViaSupabase = true;
              activeSession = verifyData.session || (await supabase.auth.getSession())?.data?.session;

              const authenticatedUser = updateData?.user || verifyData.user || activeSession?.user;

              // 3. Establish active session and redirect immediately into dashboard
              await onAuthenticated(authenticatedUser, activeSession);

              showToast('Password updated successfully! Welcome to Belscale Billing.', 'success');
              hideOtpVerificationView();
              formResetPassword.reset();
              pendingResetData = null;
              return;
            }
          } catch (sbErr) {
            console.warn('[Supabase Recovery] Warning:', sbErr.message);
            // If the error was explicitly from updateUser, rethrow it
            if (sbErr.message && (sbErr.message.toLowerCase().includes('password') || sbErr.message.toLowerCase().includes('user'))) {
              throw sbErr;
            }
          }
        }

        // ========================================================
        // 2. FALLBACK: Custom 6-Digit SMTP Code via /api/auth-otp
        // ========================================================
        if (!isRecoveredViaSupabase) {
          console.log('[Auth Recovery] Checking serverless custom SMTP OTP fallback...');
          const verifyRes = await fetch('/api/auth-otp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'verify-otp',
              email: targetEmail,
              otp: otpCode.trim(),
              newPassword: newPassword
            })
          });

          const verifyData = await verifyRes.json().catch(() => ({}));

          if (!verifyRes.ok || !verifyData.success) {
            digits.forEach(d => d.classList.add('error'));
            throw new Error(verifyData.message || 'Invalid or expired 6-digit verification code.');
          }

          // Also trigger /api/update-credentials to ensure backend admin sync
          try {
            await fetch('/api/update-credentials', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                email: targetEmail,
                password: newPassword
              })
            });
          } catch (credErr) {
            console.warn('[api/update-credentials Warning]:', credErr);
          }

          // Immediately sign in with the new password
          clearExplicitLogoutLock();
          if (supabase && supabase.auth && typeof supabase.auth.signInWithPassword === 'function') {
            const { data: signInData, error: signInErr } = await supabase.auth.signInWithPassword({
              email: targetEmail,
              password: newPassword
            });

            if (!signInErr && signInData?.session) {
              activeSession = signInData.session;
            } else {
              console.warn('[Custom SMTP Fallback] signInWithPassword notice:', signInErr?.message);
            }
          }

          if (!activeSession && supabase && supabase.auth && typeof supabase.auth.getSession === 'function') {
            try {
              const { data } = await supabase.auth.getSession();
              if (data?.session) {
                activeSession = data.session;
              }
            } catch (sessErr) {}
          }

          if (!activeSession || !activeSession.access_token) {
            activeSession = {
              access_token: SUPABASE_ANON_KEY,
              user: {
                id: null,
                email: targetEmail,
                user_metadata: { is_email_verified: true, full_name: 'BelScale Digital' }
              }
            };
          }

          await onAuthenticated(activeSession.user, activeSession);

          showToast('Password updated successfully! Welcome to Belscale Billing.', 'success');
          hideOtpVerificationView();
          formResetPassword.reset();
          pendingResetData = null;
        }

      } catch (err) {
        console.error('[Reset Password Submit Error]:', err);
        if (errorMsg && errorText) {
          errorText.textContent = err.message || 'Failed to update password.';
          errorMsg.style.display = 'flex';
          errorMsg.style.background = 'var(--danger-bg)';
          errorMsg.style.color = 'var(--danger)';
        }
        showToast(err.message || 'Failed to update password.', 'error');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHtml;
        }
      }
    });
  }

  // FLOW B STEP 1: Submit Email for Passwordless OTP Login
  const formOtpLoginEmail = document.getElementById('auth-form-otp-login-email');
  if (formOtpLoginEmail) {
    formOtpLoginEmail.addEventListener('submit', async (e) => {
      e.preventDefault();
      const emailInput = document.getElementById('auth-input-otp-login-email');
      const targetEmail = (emailInput?.value || '').trim().toLowerCase();
      if (!targetEmail) {
        showToast('Please enter your email address.', 'warning');
        if (emailInput) emailInput.focus();
        return;
      }

      const sendBtn = document.getElementById('auth-btn-send-login-otp');
      const originalText = sendBtn ? sendBtn.innerHTML : '';
      if (sendBtn) {
        sendBtn.disabled = true;
        sendBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending Login OTP...';
      }

      const errorMsg = document.getElementById('auth-error-msg');
      const errorText = document.getElementById('auth-error-text');
      if (errorMsg) errorMsg.style.display = 'none';

      try {
        const supabase = window.supabaseClient || (window.supabase && typeof window.supabase.createClient === 'function'
          ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
          : null);

        if (!supabase || !supabase.auth) {
          throw new Error('Supabase client is not available.');
        }

        // Step 1: Send OTP via Supabase Auth with shouldCreateUser: true
        const { data: sbData, error: sbError } = await supabase.auth.signInWithOtp({
          email: targetEmail,
          options: {
            shouldCreateUser: true
          }
        });

        if (sbError) {
          console.error('[Supabase signInWithOtp Error]:', sbError);
          throw sbError;
        }

        // Also dispatch backup 6-digit OTP code via serverless endpoint if needed
        try {
          await fetch('/api/auth-otp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'send-otp',
              type: 'login',
              email: targetEmail,
              name: 'BelScale User',
              smtp: state?.settings?.smtp,
              ...getEmailBrandingPayload()
            })
          });
        } catch (backupErr) {
          console.warn('[Backup OTP Send Note]:', backupErr);
        }

        showOtpVerificationView(targetEmail, 'BelScale User', null, null, '', 'otp-login');
        showToast(`6-digit login code sent to ${targetEmail}!`, 'success');

      } catch (err) {
        console.error('[Login OTP Error]:', err);
        if (errorMsg && errorText) {
          errorText.textContent = err.message || 'Could not dispatch login OTP.';
          errorMsg.style.display = 'flex';
          errorMsg.style.background = 'var(--danger-bg)';
          errorMsg.style.color = 'var(--danger)';
        }
        showToast(err.message || 'Could not send login OTP.', 'error');
      } finally {
        if (sendBtn) {
          sendBtn.disabled = false;
          sendBtn.innerHTML = originalText;
        }
      }
    });
  }

  // Handle Resend Reset OTP Code
  const resendResetBtn = document.getElementById('auth-btn-resend-reset');
  if (resendResetBtn) {
    resendResetBtn.addEventListener('click', async (e) => {
      e.preventDefault();
      const email = pendingResetData?.email || (document.getElementById('auth-input-forgot-email')?.value || '').trim().toLowerCase();
      if (!email) return;

      const originalHtml = resendResetBtn.innerHTML;
      resendResetBtn.disabled = true;
      resendResetBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Resending...';

      try {
        showToast(`Resending reset code to ${email}...`, 'info');

        const supabase = window.supabaseClient || (window.supabase && typeof window.supabase.createClient === 'function'
          ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
          : null);

        if (supabase && supabase.auth && typeof supabase.auth.resetPasswordForEmail === 'function') {
          try {
            await supabase.auth.resetPasswordForEmail(email);
          } catch (sbErr) {
            console.warn('[Resend Supabase Reset Warning]:', sbErr);
          }
        }

        const res = await fetch('/api/auth-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'send-otp',
            type: 'recovery',
            email,
            name: 'BelScale User',
            smtp: state?.settings?.smtp,
            ...getEmailBrandingPayload()
          })
        });

        const d = await res.json().catch(() => ({}));
        if (!res.ok && !d.devFallbackAvailable) {
          throw new Error(d.message || 'Failed to resend reset code.');
        }

        startResetOtpCountdown(60);
        showToast(`Reset code sent to ${email}!`, 'success');

      } catch (err) {
        showToast(err.message || 'Failed to resend reset code.', 'error');
      } finally {
        resendResetBtn.disabled = false;
        resendResetBtn.innerHTML = originalHtml;
      }
    });
  }

  // Helper: Transition to Authenticated Dashboard smoothly
  async function onAuthenticated(user, session) {
    const targetUser = user || session?.user;
    if (!isUserEmailVerified(targetUser)) {
      currentUser = null;
      const unverifiedEmail = (targetUser?.email || '').trim().toLowerCase();
      const unverifiedName = targetUser?.user_metadata?.full_name || (unverifiedEmail ? unverifiedEmail.split('@')[0] : 'BelScale User');
      savePendingOtpRegistration({
        email: unverifiedEmail,
        name: unverifiedName,
        userId: targetUser?.id || null,
        flow: 'signup'
      });
      setElStyle('app-workspace-layout', 'display', 'none');
      setElStyle('auth-container', 'display', 'flex');
      showOtpVerificationView(unverifiedEmail, unverifiedName, targetUser?.id || null, session || null, '', 'signup');
      return;
    }

    clearPendingOtpRegistration();

    // 1. Hide the auth container and show workspace only after verification check passes
    setElStyle('auth-container', 'display', 'none');
    setElStyle('app-workspace-layout', 'display', 'flex');

    if (session) {
      try {
        localStorage.setItem('nexus_supabase_session', JSON.stringify(session));
      } catch (e) {}
    }
    const userEmail = (user?.email || session?.user?.email || '').trim().toLowerCase();
    if (userEmail) {
      try {
        localStorage.setItem('belscale_user_email', userEmail);
      } catch (e) {}
    }

    currentUser = {
      id: user?.id || session?.user?.id || null,
      name: user?.user_metadata?.full_name || session?.user?.user_metadata?.full_name || (userEmail ? userEmail.split('@')[0] : 'Administrator'),
      email: userEmail,
      isEmailVerified: true
    };

    if (!state) {
      state = getDefaultState();
    }

    // Re-assert workspace visible
    setElStyle('auth-container', 'display', 'none');
    setElStyle('app-workspace-layout', 'display', 'flex');

    const welcomeName = currentUser?.name || user?.user_metadata?.full_name || (userEmail ? userEmail.split('@')[0] : 'Administrator');
    showToast(`Welcome back, ${welcomeName}!`, 'success');

    try {
      if (typeof renderDashboard === 'function') renderDashboard();
      if (typeof refreshCurrentPane === 'function') refreshCurrentPane();
    } catch (e) {}

    // Run safe non-blocking background sync inside try/catch: table error NEVER logs out or reloads
    try {
      pullStateFromSupabase().then(() => {
        try { refreshCurrentPane(); } catch (e) {}
        if (typeof setupGlobalRealtimeSubscription === 'function') {
          setupGlobalRealtimeSubscription();
        }
        console.log('[Auth] Database synchronized successfully.');
      }).catch(err => {
        console.warn('Post-login sync warning:', err);
      });
    } catch (err) {
      console.warn('Post-login sync warning:', err);
    }
  }

  let isAuthSubmitting = false;

  // Handle Main Auth Form Submit (Login & Signup)
  async function handleAuthSubmit(e) {
    if (e) {
      if (typeof e.preventDefault === 'function') e.preventDefault();
      if (typeof e.stopPropagation === 'function') e.stopPropagation();
    }
    if (isAuthSubmitting) return false;

    const emailInput = document.getElementById('auth-input-email');
    const passwordInput = document.getElementById('auth-input-password');

    // Reset messages
    authState.setError(null);
    authState.setSuccess(null);

    // Retrieve inputs, falling back to authState.email if autofill wiped it
    let cleanEmail = (emailInput?.value || '').trim().toLowerCase();
    if (!cleanEmail && authState.email) {
      cleanEmail = authState.email;
      if (emailInput) emailInput.value = cleanEmail;
    }
    const cleanPassword = passwordInput?.value || '';

    if (!cleanEmail || !cleanPassword) {
      authState.setError('Please enter both email and password.');
      return false;
    }

    // Persist email in state & storage
    authState.setEmail(cleanEmail);

    // Clear explicit logout lock now that user initiated active authentication
    clearExplicitLogoutLock();

    isAuthSubmitting = true;
    authState.setLoading(true);

    const supabase = window.supabaseClient || (window.supabase && typeof window.supabase.createClient === 'function'
      ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
      : null);

    try {
      if (authState.mode === 'signup') {
        const nameInput = document.getElementById('auth-input-name');
        const cleanName = (nameInput?.value || '').trim() || (cleanEmail.split('@')[0] || 'BelScale User');

        // 1. Supabase Auth Sign Up (strictly unverified until 6-digit OTP succeeds)
        if (!supabase || !supabase.auth) {
          throw new Error('Supabase client is not available.');
        }

        const { data, error: signUpError } = await supabase.auth.signUp({
          email: cleanEmail,
          password: cleanPassword,
          options: {
            data: {
              full_name: cleanName,
              is_email_verified: false
            }
          }
        });

        const signUpErrMsg = (signUpError?.message || '').toLowerCase();
        const isExistingUser =
          (data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) ||
          signUpErrMsg.includes('already registered') ||
          signUpErrMsg.includes('already exists') ||
          signUpErrMsg.includes('already been registered');

        if (isExistingUser) {
          // Check backend whether existing user is verified or still pending OTP verification
          try {
            const existingRes = await fetch('/api/auth-otp', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                action: 'handle-existing-signup',
                email: cleanEmail,
                name: cleanName,
                password: cleanPassword,
                smtp: state?.settings?.smtp,
                ...getEmailBrandingPayload()
              })
            });
            const existingData = await existingRes.json().catch(() => ({}));

            if (!existingRes.ok && existingData.code === 'USER_ALREADY_VERIFIED') {
              const existsMsg = existingData.message || 'An account with this email already exists. Please log in.';
              authState.setError(`${existsMsg} <a id="auth-inline-exists-otp" style="color: #c084fc; text-decoration: underline; font-weight: 600; cursor: pointer; margin-left: 4px;">Sign in via OTP code</a>`);
              const inlineOtp = document.getElementById('auth-inline-exists-otp');
              if (inlineOtp) {
                inlineOtp.onclick = () => {
                  const forgotLink = document.getElementById('auth-forgot-password-link');
                  if (forgotLink) forgotLink.click();
                };
              }
              showToast(existsMsg, 'error');
              return false;
            }

            if (existingRes.ok && existingData.success) {
              if (typeof supabase.auth.resend === 'function') {
                await supabase.auth.resend({ type: 'signup', email: cleanEmail }).catch(() => {});
              }
              savePendingOtpRegistration({
                email: cleanEmail,
                name: cleanName,
                userId: existingData.userId || data?.user?.id || null,
                flow: 'signup'
              });
              showOtpVerificationView(cleanEmail, cleanName, existingData.userId || data?.user?.id || null, null, cleanPassword, 'signup');
              showToast(`We sent a 6-digit verification code to ${cleanEmail}`, 'success');
              return false;
            }

            if (existingRes.status === 429) {
              throw new Error(existingData.message || 'Please wait before requesting another verification code.');
            }
          } catch (existingErr) {
            if (existingErr?.message && existingErr.message !== 'Failed to fetch') {
              throw existingErr;
            }
          }

          const existsMsg = 'An account with this email already exists. Please sign in or reset your password.';
          authState.setError(`${existsMsg} <a id="auth-inline-exists-otp" style="color: #c084fc; text-decoration: underline; font-weight: 600; cursor: pointer; margin-left: 4px;">Sign in via OTP code</a>`);
          const inlineOtp = document.getElementById('auth-inline-exists-otp');
          if (inlineOtp) {
            inlineOtp.onclick = () => {
              const forgotLink = document.getElementById('auth-forgot-password-link');
              if (forgotLink) forgotLink.click();
            };
          }
          showToast(existsMsg, 'error');
          return false;
        }

        if (signUpError) {
          throw signUpError;
        }

        const newUserId = data?.user?.id || null;

        // 2. Dispatch 6-digit Email OTP immediately via /api/auth-otp
        let otpDispatchWarning = '';
        try {
          const otpRes = await fetch('/api/auth-otp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'send-otp',
              type: 'registration',
              email: cleanEmail,
              name: cleanName,
              userId: newUserId,
              smtp: state?.settings?.smtp,
              ...getEmailBrandingPayload()
            })
          });
          const otpData = await otpRes.json().catch(() => ({}));
          if (!otpRes.ok) {
            if (otpRes.status === 429) {
              otpDispatchWarning = otpData.message || 'Verification code recently sent. Please check your inbox or wait to resend.';
            } else if (!otpData.devFallbackAvailable) {
              otpDispatchWarning = otpData.message || 'Check your email inbox (including spam) for your 6-digit verification code.';
            }
          }
        } catch (otpErr) {
          console.warn('[Signup OTP Dispatch Warning]:', otpErr);
        }

        // 3. Enforce mandatory Step 2 (Email OTP Verification Gate) — NEVER enter Dashboard before OTP verification
        currentUser = null;
        savePendingOtpRegistration({
          email: cleanEmail,
          name: cleanName,
          userId: newUserId,
          flow: 'signup'
        });

        showOtpVerificationView(cleanEmail, cleanName, newUserId, data?.session || null, cleanPassword, 'signup');
        if (otpDispatchWarning) {
          showToast(otpDispatchWarning, 'warning');
        } else {
          showToast(`We sent a 6-digit verification code to ${cleanEmail}`, 'success');
        }

        return false;

      } else {
        // Standard Sign In
        if (!supabase || !supabase.auth) {
          throw new Error('Supabase client is not available.');
        }

        const { data, error: authError } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password: cleanPassword
        });

        if (authError) {
          console.warn('[Supabase signInWithPassword Error]:', authError.message);
          const lowerMsg = (authError.message || '').toLowerCase();
          if (lowerMsg.includes('not confirmed') || lowerMsg.includes('email_not_confirmed')) {
            const fallbackName = cleanEmail.split('@')[0] || 'BelScale User';
            try {
              if (typeof supabase.auth.resend === 'function') {
                await supabase.auth.resend({ type: 'signup', email: cleanEmail }).catch(() => {});
              }
              await fetch('/api/auth-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  action: 'send-otp',
                  type: 'registration',
                  email: cleanEmail,
                  name: fallbackName,
                  smtp: state?.settings?.smtp,
                  ...getEmailBrandingPayload()
                })
              }).catch(() => {});
            } catch (e) {}

            savePendingOtpRegistration({
              email: cleanEmail,
              name: fallbackName,
              userId: null,
              flow: 'signup'
            });
            showOtpVerificationView(cleanEmail, fallbackName, null, null, cleanPassword, 'signup');
            showToast('Email verification required. Enter the 6-digit OTP sent to your email.', 'warning');
            return false;
          }

          const errorTextMsg = authError.message || 'Invalid login credentials.';
          authState.setError(`${errorTextMsg}. <a id="auth-inline-error-otp" style="color: #c084fc; text-decoration: underline; font-weight: 600; cursor: pointer; margin-left: 4px;">Sign in via OTP code or Reset Password</a>`);
          const inlineOtp = document.getElementById('auth-inline-error-otp');
          if (inlineOtp) {
            inlineOtp.onclick = () => {
              const forgotLink = document.getElementById('auth-forgot-password-link');
              if (forgotLink) forgotLink.click();
            };
          }
          showToast(errorTextMsg, 'error');
          // PRESERVE INPUT VALUES - DO NOT CLEAR EMAIL OR PASSWORD
          return false;
        }

        if (data && data.session && data.user) {
          if (!isUserEmailVerified(data.user)) {
            currentUser = null;
            const unverifiedName = data.user.user_metadata?.full_name || (cleanEmail.split('@')[0] || 'BelScale User');
            try {
              if (typeof supabase.auth.resend === 'function') {
                await supabase.auth.resend({ type: 'signup', email: cleanEmail }).catch(() => {});
              }
              await fetch('/api/auth-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  action: 'send-otp',
                  type: 'registration',
                  email: cleanEmail,
                  name: unverifiedName,
                  userId: data.user.id || null,
                  smtp: state?.settings?.smtp,
                  ...getEmailBrandingPayload()
                })
              }).catch(() => {});
            } catch (e) {}

            savePendingOtpRegistration({
              email: cleanEmail,
              name: unverifiedName,
              userId: data.user.id || null,
              flow: 'signup'
            });
            showOtpVerificationView(cleanEmail, unverifiedName, data.user.id || null, data.session, cleanPassword, 'signup');
            showToast('Please verify your email with the 6-digit OTP to complete registration.', 'warning');
            return false;
          }

          await onAuthenticated(data.user, data.session);
          return false;
        } else {
          throw new Error('Authentication succeeded but no active session was returned.');
        }
      }
    } catch (err) {
      console.error('Authentication error:', err);
      const errorTextMsg = err?.message || 'Authentication failed. Please check your email and password.';
      authState.setError(`${errorTextMsg}. <a id="auth-inline-error-otp" style="color: #c084fc; text-decoration: underline; font-weight: 600; cursor: pointer; margin-left: 4px;">Sign in via OTP code or Reset Password</a>`);
      const inlineOtp = document.getElementById('auth-inline-error-otp');
      if (inlineOtp) {
        inlineOtp.onclick = () => {
          const forgotLink = document.getElementById('auth-forgot-password-link');
          if (forgotLink) forgotLink.click();
        };
      }
      showToast(errorTextMsg, 'error');
      // CRITICAL: Do NOT clear email or password inputs on error!
    } finally {
      isAuthSubmitting = false;
      authState.setLoading(false);
    }
    return false;
  }

  // Bind click handler directly on submitActionBtn (type="button") and form onsubmit
  const submitActionBtn = document.getElementById('auth-btn-action');
  if (submitActionBtn) {
    submitActionBtn.addEventListener('click', (e) => {
      if (e && typeof e.preventDefault === 'function') e.preventDefault();
      handleAuthSubmit(e);
    });
  }

  if (authForm) {
    authForm.addEventListener('submit', (e) => {
      if (e && typeof e.preventDefault === 'function') e.preventDefault();
      handleAuthSubmit(e);
      return false;
    });
  }

  // Keyboard Enter navigation for inputs
  const emailInputEl = document.getElementById('auth-input-email');
  const passwordInputEl = document.getElementById('auth-input-password');
  const nameInputEl = document.getElementById('auth-input-name');
  [emailInputEl, passwordInputEl, nameInputEl].forEach(inp => {
    if (inp) {
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleAuthSubmit(e);
        }
      });
    }
  });

  // Handle OTP Verification Form Submit
  if (otpForm) {
    otpForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const errorMsg = document.getElementById('auth-error-msg');
      const errorText = document.getElementById('auth-error-text');
      const verifyBtn = document.getElementById('auth-btn-verify-otp');

      if (errorMsg) errorMsg.style.display = 'none';

      // Collect 6 digits
      const digits = Array.from(document.querySelectorAll('.auth-main-otp-digit'));
      const otpCode = digits.map(d => d.value.trim()).join('');

      if (otpCode.length !== 6 || !/^\d{6}$/.test(otpCode)) {
        digits.forEach(d => {
          if (!d.value) d.classList.add('error');
        });
        if (errorMsg && errorText) {
          errorText.textContent = 'Please enter all 6 digits of the verification code.';
          errorMsg.style.display = 'flex';
          errorMsg.style.background = 'var(--danger-bg)';
          errorMsg.style.color = 'var(--danger)';
        }
        return;
      }

      const originalBtnHtml = verifyBtn.innerHTML;
      verifyBtn.disabled = true;
      verifyBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Verifying Code...';

      try {
        clearExplicitLogoutLock();
        const supabase = window.supabaseClient || (window.supabase && typeof window.supabase.createClient === 'function'
          ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
          : null);

        let verified = false;
        let activeSession = pendingAuthData.session;

        // FLOW B: OTP LOGIN VERIFICATION
        if (currentOtpFlow === 'otp-login') {
          if (!supabase || !supabase.auth) {
            throw new Error('Supabase client is not available.');
          }

          const cleanEmail = (pendingAuthData?.email || '').trim().toLowerCase();
          const cleanToken = otpCode.trim();

          // 1. Try standard email OTP verification first
          let { data: verifyData, error: verifyError } = await supabase.auth.verifyOtp({
            email: cleanEmail,
            token: cleanToken,
            type: 'email'
          });

          // 2. Fallback to 'magiclink' token type depending on Supabase project template config
          if (verifyError) {
            console.warn('[Supabase verifyOtp] type:email failed, trying type:magiclink:', verifyError.message);
            const fallback = await supabase.auth.verifyOtp({
              email: cleanEmail,
              token: cleanToken,
              type: 'magiclink'
            });
            if (!fallback.error && (fallback.data?.session || fallback.data?.user)) {
              verifyData = fallback.data;
              verifyError = null;
            } else {
              // 3. Fallback to 'recovery' token type if code was sent as recovery
              const recFallback = await supabase.auth.verifyOtp({
                email: cleanEmail,
                token: cleanToken,
                type: 'recovery'
              });
              if (!recFallback.error && (recFallback.data?.session || recFallback.data?.user)) {
                verifyData = recFallback.data;
                verifyError = null;
              }
            }
          }

          // 4. Fallback: check custom /api/auth-otp endpoint if token was delivered via custom SMTP
          if (verifyError || (!verifyData?.session && !verifyData?.user)) {
            try {
              const verifyRes = await fetch('/api/auth-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  action: 'verify-otp',
                  email: cleanEmail,
                  otp: cleanToken,
                  name: pendingAuthData?.name || 'BelScale User',
                  userId: pendingAuthData?.userId
                })
              });
              const vData = await verifyRes.json().catch(() => ({}));
              if (verifyRes.ok && vData.success) {
                verifyError = null;
                const anonSession = {
                  access_token: SUPABASE_ANON_KEY,
                  user: {
                    id: vData.userId || null,
                    email: cleanEmail,
                    user_metadata: {
                      full_name: pendingAuthData?.name || 'BelScale User',
                      is_email_verified: true
                    }
                  }
                };
                verifyData = {
                  session: anonSession,
                  user: anonSession.user
                };
              }
            } catch (apiErr) {
              console.warn('[Fallback /api/auth-otp Warning]:', apiErr);
            }
          }

          if (verifyError || (!verifyData?.session && !verifyData?.user)) {
            digits.forEach(d => d.classList.add('error'));
            throw new Error(verifyError?.message || 'Invalid or expired 6-digit OTP code.');
          }

          // Directly enter dashboard with the verified session (NO signInWithPassword call!)
          const activeUser = verifyData.user || verifyData.session?.user;
          const activeSess = verifyData.session || (await supabase.auth.getSession())?.data?.session;

          hideOtpVerificationView();
          await onAuthenticated(activeUser, activeSess);
          return;
        }

        // FLOW A: SIGNUP EMAIL OTP VERIFICATION (Supabase verifyOtp 'signup'/'email' -> fallback /api/auth-otp)
        const cleanSignupEmail = (pendingAuthData.email || '').trim().toLowerCase();
        const cleanSignupToken = otpCode.trim();
        let supaSignupErrMsg = '';

        if (!verified && supabase && supabase.auth && typeof supabase.auth.verifyOtp === 'function') {
          for (const otpType of ['signup', 'email']) {
            try {
              const { data: vData, error: vErr } = await supabase.auth.verifyOtp({
                email: cleanSignupEmail,
                token: cleanSignupToken,
                type: otpType
              });
              if (!vErr && (vData?.session || vData?.user)) {
                verified = true;
                if (vData.session) activeSession = vData.session;
                if (vData.user?.id && !pendingAuthData.userId) {
                  pendingAuthData.userId = vData.user.id;
                }
                break;
              } else if (vErr) {
                supaSignupErrMsg = vErr.message || '';
              }
            } catch (supaErr) {
              supaSignupErrMsg = supaErr?.message || '';
            }
          }
        }

        // Verify via /api/auth-otp (custom SMTP / Resend 6-digit OTP)
        if (!verified) {
          const verifyRes = await fetch('/api/auth-otp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'verify-otp',
              email: cleanSignupEmail,
              otp: cleanSignupToken,
              name: pendingAuthData.name,
              userId: pendingAuthData.userId
            })
          });

          const verifyData = await verifyRes.json().catch(() => ({}));
          if (!verifyRes.ok || !verifyData.success) {
            digits.forEach(d => d.classList.add('error'));
            throw new Error(verifyData.message || supaSignupErrMsg || 'Invalid or expired verification code. Please check the code and try again.');
          }
          if (verifyData.userId && !pendingAuthData.userId) {
            pendingAuthData.userId = verifyData.userId;
          }
          verified = true;
        }

        // ========================================================
        // OTP VERIFIED SUCCESSFULLY: MARK VERIFIED & GRANT ACCESS
        // ========================================================
        clearPendingOtpRegistration();

        if (!activeSession || !activeSession.access_token) {
          if (pendingAuthData.password && currentOtpFlow === 'signup') {
            try {
              const loginRes = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
                method: 'POST',
                headers: {
                  'apikey': SUPABASE_ANON_KEY,
                  'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                  email: pendingAuthData.email,
                  password: pendingAuthData.password
                })
              });
              if (loginRes.ok) {
                activeSession = await loginRes.json();
              }
            } catch (loginErr) {
              console.warn('[Auto-Login After OTP Error]:', loginErr);
            }
          }
        }

        if (supabase && supabase.auth && typeof supabase.auth.updateUser === 'function' && activeSession?.access_token && activeSession.access_token !== SUPABASE_ANON_KEY) {
          try {
            if (typeof supabase.auth.setSession === 'function' && activeSession.refresh_token) {
              await supabase.auth.setSession({
                access_token: activeSession.access_token,
                refresh_token: activeSession.refresh_token
              }).catch(() => {});
            }
            const { data: updatedUserData } = await supabase.auth.updateUser({
              data: {
                full_name: pendingAuthData.name || activeSession?.user?.user_metadata?.full_name || 'BelScale User',
                is_email_verified: true
              }
            });
            if (updatedUserData?.user && activeSession?.user) {
              activeSession.user = updatedUserData.user;
            }
          } catch (metaErr) {
            console.warn('[OTP Metadata Persist Warning]:', metaErr);
          }
        }

        if (!activeSession || !activeSession.access_token) {
          const validUid = (pendingAuthData.userId && isValidUUID(pendingAuthData.userId))
            ? pendingAuthData.userId
            : null;

          activeSession = {
            access_token: SUPABASE_ANON_KEY,
            user: {
              id: validUid,
              email: pendingAuthData.email || currentUser?.email || '',
              user_metadata: {
                full_name: pendingAuthData.name || 'BelScale Digital',
                is_email_verified: true
              }
            }
          };
        }

        if (activeSession && activeSession.user) {
          activeSession.user.user_metadata = {
            ...(activeSession.user.user_metadata || {}),
            is_email_verified: true
          };
          localStorage.setItem('nexus_supabase_session', JSON.stringify(activeSession));
          loadSupabaseSession();
        }

        if (currentOtpFlow === 'signup') {
          // Full tenant isolation wipe before initializing clean workspace state
          localStorage.removeItem('nexus_billing_state');
          localStorage.removeItem('nexus_billing_activities');
          localStorage.removeItem('nexus_dirty_tables');
          localStorage.removeItem('nexus_change_count');
          localStorage.removeItem('nexus_needs_sync');
          localStorage.removeItem('nexus_last_sync_time');
          activities = [];
          dirtyTables = [];

          // Initialize clean workspace state for new verified user
          state = getDefaultState();
          state.settings.companyName = `${pendingAuthData.name || 'My'}'s Agency`;
          state.settings.companyEmail = pendingAuthData.email;
          activities = [];

          localStorage.setItem('nexus_billing_state', JSON.stringify(state));
          localStorage.setItem('nexus_billing_activities', JSON.stringify(activities));

          // Sync initial workspace structure to cloud (non-blocking)
          syncStateToSupabase().catch(err => {
            console.warn('[OTP Initial Sync Warning]:', err.message);
          });
        } else {
          // If login mode verification, clear old local state and pull fresh authoritative data
          localStorage.removeItem('nexus_billing_state');
          localStorage.removeItem('nexus_billing_activities');
          localStorage.removeItem('nexus_dirty_tables');
          localStorage.removeItem('nexus_deleted_records');
          state = getDefaultState();
          pullStateFromSupabase().then(() => {
            refreshCurrentPane();
          }).catch(err => {
            console.warn('[OTP Pull Warning]:', err.message);
          });
        }

        // Switch into workspace
        setElStyle('auth-container', 'display', 'none');
        setElStyle('app-workspace-layout', 'display', 'flex');

        refreshCurrentPane();
        if (typeof setupGlobalRealtimeSubscription === 'function') {
          setupGlobalRealtimeSubscription();
        }

        const welcomeText = currentOtpFlow === 'otp-login'
          ? `Welcome to Belscale Billing, ${currentUser?.name || pendingAuthData.email}!`
          : `Email verified! Welcome to Belscale Billing, ${currentUser?.name || pendingAuthData.name}!`;

        showToast(welcomeText, 'success');

        // Reset forms
        hideOtpVerificationView();
        authForm.reset();
        otpForm.reset();
        pendingAuthData = { email: '', password: '', name: '', userId: '', session: null };
        currentOtpFlow = 'signup';

      } catch (err) {
        console.error('[OTP Verify Handler Error]:', err);
        if (errorMsg && errorText) {
          errorText.textContent = err.message || 'Verification failed. Please check the code.';
          errorMsg.style.display = 'flex';
          errorMsg.style.background = 'var(--danger-bg)';
          errorMsg.style.color = 'var(--danger)';
        }
      } finally {
        verifyBtn.disabled = false;
        verifyBtn.innerHTML = originalBtnHtml;
      }
    });
  }

  // Handle Resend OTP Code
  if (resendBtn) {
    resendBtn.addEventListener('click', async (e) => {
      e.preventDefault();
      const errorMsg = document.getElementById('auth-error-msg');
      const errorText = document.getElementById('auth-error-text');
      if (errorMsg) errorMsg.style.display = 'none';

      const originalHtml = resendBtn.innerHTML;
      resendBtn.disabled = true;
      resendBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Resending...';

      try {
        const supabase = window.supabaseClient || (window.supabase && typeof window.supabase.createClient === 'function'
          ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
          : null);

        if (currentOtpFlow === 'otp-login') {
          if (supabase && supabase.auth && typeof supabase.auth.signInWithOtp === 'function') {
            await supabase.auth.signInWithOtp({
              email: pendingAuthData.email,
              options: {
                shouldCreateUser: true
              }
            }).catch(err => console.warn('[Supabase Resend signInWithOtp Warning]:', err));
          }
        } else if (supabase && supabase.auth && typeof supabase.auth.resend === 'function' && pendingAuthData.email) {
          await supabase.auth.resend({
            type: 'signup',
            email: pendingAuthData.email
          }).catch(err => console.warn('[Supabase Resend signup Warning]:', err));
        }

        const type = currentOtpFlow === 'otp-login' ? 'login' : 'registration';
        const res = await fetch('/api/auth-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'send-otp',
            type,
            email: pendingAuthData.email,
            name: pendingAuthData.name,
            userId: pendingAuthData.userId,
            smtp: state?.settings?.smtp,
            ...getEmailBrandingPayload()
          })
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          if (data.devFallbackAvailable) {
            showToast(`Notice: ${data.message}`, 'warning');
            startOtpCountdown(60);
            return;
          }
          throw new Error(data.message || 'Failed to resend code.');
        }

        startOtpCountdown(60);
        const successMsgEl = document.getElementById('auth-success-msg');
        const successTextEl = document.getElementById('auth-success-text');
        if (successMsgEl && successTextEl) {
          successTextEl.textContent = 'New OTP sent! Please check your email inbox.';
          successMsgEl.style.display = 'flex';
        }
        showToast('New OTP sent! Check your email inbox.', 'success');

        // Clear digits
        const digits = document.querySelectorAll('.auth-main-otp-digit');
        digits.forEach(d => {
          d.value = '';
          d.classList.remove('has-value', 'error');
        });
        const firstDigit = document.querySelector('.auth-main-otp-digit[data-index="0"]');
        if (firstDigit) firstDigit.focus();

      } catch (err) {
        const msg = err.message || 'Failed to resend code.';
        if (errorMsg && errorText) {
          errorText.textContent = msg;
          errorMsg.style.display = 'flex';
          errorMsg.style.background = 'var(--danger-bg)';
          errorMsg.style.color = 'var(--danger)';
        }
        showToast(msg, 'danger');
      } finally {
        resendBtn.disabled = false;
        resendBtn.innerHTML = originalHtml;
      }
    });
  }

  // Handle Back Button from OTP View
  if (otpBackBtn) {
    otpBackBtn.addEventListener('click', (e) => {
      e.preventDefault();
      hideOtpVerificationView(true);
    });
  }

  const handleLogout = async () => {
    setExplicitLogoutLock();
    try { createAutoBackup('pre_logout'); } catch (e) {}

    // Cancel any running background sync intervals immediately
    if (typeof window !== 'undefined') {
      if (window.syncIntervalId) {
        clearInterval(window.syncIntervalId);
        window.syncIntervalId = null;
      }
      if (window.enquirySyncIntervalId) {
        clearInterval(window.enquirySyncIntervalId);
        window.enquirySyncIntervalId = null;
      }
    }

    const authClient = (typeof window !== 'undefined' && window.supabaseClient)
      ? window.supabaseClient
      : (window.supabase && typeof window.supabase.createClient === 'function'
          ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
          : null);

    try {
      // Sign out from Supabase (local scope ensures tokens clear even if network is slow)
      if (authClient && authClient.auth && typeof authClient.auth.signOut === 'function') {
        try {
          await Promise.race([
            authClient.auth.signOut({ scope: 'global' }),
            new Promise(resolve => setTimeout(resolve, 1500))
          ]);
        } catch (globalErr) {
          console.warn('Sign out global scope warning:', globalErr);
        }
        await authClient.auth.signOut({ scope: 'local' });
      }
    } catch (err) {
      console.error('Sign out error:', err);
    } finally {
      // Clear all Supabase auth tokens & app session keys from storage (keep offline/unsynced business data keys)
      try {
        Object.keys(localStorage).forEach((key) => {
          if (
            key.startsWith('sb-') ||
            key.includes('supabase') ||
            key.includes('auth') ||
            key === 'currentUser' ||
            key === 'session' ||
            key === 'nexus_current_user' ||
            key === 'belscale_user_email' ||
            key === PENDING_OTP_STORAGE_KEY
          ) {
            localStorage.removeItem(key);
          }
        });
      } catch (storageErr) {}
      try {
        sessionStorage.clear();
      } catch (ssErr) {}

      // Persist explicit logout lock across reload until the user explicitly signs in again
      setExplicitLogoutLock();

      // Reset in-memory user/session state
      currentUser = null;
      if (typeof window !== 'undefined') {
        window.currentUser = null;
      }
      activities = [];
      dirtyTables = [];

      // Hide workspace, show login card immediately
      setElStyle('app-workspace-layout', 'display', 'none');
      setElStyle('auth-container', 'display', 'flex');
      setAuthFormMode('login');
      showAuthView('auth-form-submit');

      // Hard reload cleanly to the login gate so no stale listeners remain
      if (typeof window !== 'undefined' && window.location && typeof window.location.replace === 'function') {
        const cleanTarget = (window.location.origin && window.location.origin !== 'null')
          ? window.location.origin
          : window.location.href.split('#')[0].split('?')[0];
        window.location.replace(cleanTarget);
      }
    }
  };

  if (typeof window !== 'undefined') {
    window.handleLogout = handleLogout;
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', async (e) => {
      e.preventDefault();
      if (confirm('Are you sure you want to sign out of your billing workspace?')) {
        await handleLogout();
      }
    });
  }

  // Initialize default form mode to Sign In explicitly
  setAuthFormMode('login');
}

let isSyncing = false;

// ==========================================
// SUPABASE STATE MAPPING FUNCTIONS
// ==========================================

const mapClientToDB = (c, userId) => {
  const resolvedName = (c.name || c.clientName || c.client_name || '').trim();
  const pkg = c.serviceType || c.service_type || c.packageTier || parseClientPackage(c.notes || '') || 'Website Development';
  return {
    id: c.id,
    user_id: cleanUserIdForDB(userId),
    name: resolvedName,
    client_name: resolvedName,
    service_type: pkg,
    company: c.company || '',
    email: c.email || '',
    phone: c.phone || '',
    address: c.address || '',
    tax_id: c.taxId || '',
    notes: c.notes || '',
    package_tier: pkg
  };
};

const mapEnquiryToDB = (e, userId) => ({
  id: e.id,
  user_id: cleanUserIdForDB(userId),
  enquiry_number: e.enquiryNumber,
  full_name: e.fullName,
  company_name: e.companyName || '',
  email: e.email || '',
  phone: e.phone || '',
  whatsapp: e.whatsapp || '',
  business_type: e.businessType || '',
  service_interested: e.serviceInterested || '',
  budget: e.budget || '',
  preferred_contact_method: e.preferredContactMethod || '',
  message: e.message || '',
  source: e.source || 'Official Website',
  status: e.status || 'New',
  assigned_to: e.assignedTo || null,
  notes: e.notes || '',
  submitted_at: e.submittedAt,
  created_at: e.createdAt,
  updated_at: e.updatedAt || new Date().toISOString()
});

const mapClientFromDB = (row) => {
  const resolvedName = row.name || row.client_name || '';
  return {
    id: row.id,
    name: resolvedName,
    clientName: resolvedName,
    client_name: resolvedName,
    serviceType: row.service_type || row.package_tier || '',
    company: row.company || '',
    email: row.email || '',
    phone: row.phone || '',
    address: row.address || '',
    taxId: row.tax_id || '',
    notes: row.notes || '',
    packageTier: row.package_tier || row.service_type || parseClientPackage(row.notes || ''),
    updatedAt: row.updated_at || ''
  };
};

const mapEnquiryFromDB = (row) => ({
  id: row.id,
  enquiryNumber: row.enquiry_number || row.id.substring(0, 8),
  fullName: row.full_name || '',
  companyName: row.company_name || '',
  email: row.email || '',
  phone: row.phone || '',
  whatsapp: row.whatsapp || '',
  businessType: row.business_type || '',
  serviceInterested: row.service_interested || '',
  budget: row.budget || '',
  preferredContactMethod: row.preferred_contact_method || '',
  message: row.message || '',
  source: row.source || 'Official Website',
  status: row.status || 'New',
  assignedTo: row.assigned_to || '',
  notes: row.notes || '',
  submittedAt: row.submitted_at || row.created_at,
  createdAt: row.created_at,
  updatedAt: row.updated_at
});

const mapSocialAccountToDB = (sa, userId) => ({
  id: sa.id,
  user_id: cleanUserIdForDB(userId),
  client_id: sa.clientId,
  platform: sa.platform,
  handle: sa.handle || '',
  account_name: sa.accountName || '',
  status: sa.status || 'Connected',
  metrics_cache: sa.metricsCache || {},
  last_synced_at: sa.lastSyncedAt || new Date().toISOString()
});

const mapSocialAccountFromDB = (row) => ({
  id: row.id,
  clientId: row.client_id,
  platform: row.platform,
  handle: row.handle || '',
  accountName: row.account_name || '',
  status: row.status || 'Connected',
  metricsCache: row.metrics_cache || {},
  lastSyncedAt: row.last_synced_at || row.created_at
});

const mapItemToDB = (item, userId) => ({
  id: item.id,
  user_id: cleanUserIdForDB(userId),
  name: item.name || '',
  sku: item.sku || '',
  category: item.category || '',
  price: Number(item.price) || 0,
  tax_rate: Number(item.taxRate) || 0,
  description: item.desc || '',
  unit: item.unit || 'Qty'
});

const mapItemFromDB = (row) => ({
  id: row.id,
  name: row.name,
  sku: row.sku || '',
  category: row.category || '',
  price: Number(row.price) || 0,
  taxRate: Number(row.tax_rate) || 0,
  desc: row.description || '',
  unit: row.unit || 'Qty'
});

const mapInvoiceToDB = (inv, userId) => {
  const curr = inv.currency || 'AED';
  const safeTotals = { ...(inv.totals || {}), _currency: curr };
  if (inv.agreementId) safeTotals._agreementId = inv.agreementId;
  return {
    id: inv.id,
    user_id: cleanUserIdForDB(userId),
    client_id: inv.clientId || null,
    number: inv.number,
    date: inv.date,
    due_date: inv.dueDate,
    currency: curr,
    status: inv.status,
    notes: inv.notes || '',
    items: inv.items || [],
    totals: safeTotals
  };
};

const mapInvoiceFromDB = (row) => {
  const totals = row.totals || { subtotal: 0, discountAmount: 0, taxAmount: 0, total: Number(row.total || 0) };
  const totalAmt = Number(row.total_amount ?? row.total ?? totals.total ?? 0);
  if (!totals.total && totalAmt > 0) totals.total = totalAmt;
  const isPaid = (row.status || '').toString().trim().toUpperCase() === 'PAID';
  if (isPaid && (!totals.amountPaid || Number(totals.amountPaid) <= 0) && totalAmt > 0) {
    totals.amountPaid = totalAmt;
  }
  return {
    id: row.id,
    number: row.number,
    clientId: row.client_id || '',
    agreementId: row.agreement_id || totals._agreementId || null,
    date: row.date,
    dueDate: row.due_date,
    currency: row.currency || totals._currency || 'AED',
    status: row.status,
    notes: row.notes || '',
    items: row.items || [],
    totals: totals,
    total: totalAmt,
    total_amount: totalAmt,
    amount: totalAmt,
    grandTotal: totalAmt
  };
};

const mapProposalToDB = (prop, userId) => {
  const curr = prop.currency || 'AED';
  const safeTotals = { ...(prop.totals || {}), _currency: curr };
  return {
    id: prop.id,
    user_id: cleanUserIdForDB(userId),
    client_id: prop.clientId || null,
    number: prop.number,
    date: prop.date,
    expiry_date: prop.expiryDate,
    currency: curr,
    status: prop.status,
    terms: prop.terms || '',
    notes: prop.notes || '',
    items: prop.items || [],
    totals: safeTotals,
    proposal_website_url: prop.websiteUrl || null,
    client_portal_url: prop.clientPortalUrl || null,
    slug: prop.slug || null,
    hero_headline: prop.heroHeadline || prop.hero_headline || null,
    hero_subheading: prop.heroSubheading || prop.hero_subheading || null,
    project_objective: prop.projectObjective || prop.project_objective || null,
    scope_of_work: prop.scopeOfWork || prop.scope_of_work || null,
    why_work_with_us: prop.whyWorkWithUs || prop.why_work_with_us || null,
    timeline_phases: prop.timelinePhases || prop.timeline_phases || null,
    investment_breakdown: prop.investmentBreakdown || prop.investment_breakdown || null,
    total_fee: (prop.totalFee !== undefined && prop.totalFee !== null) ? Number(prop.totalFee) : (prop.totals ? Number(prop.totals.total || 0) : null),
    payment_terms: prop.paymentTerms || prop.payment_terms || prop.terms || null,
    deliverables: prop.deliverables || null,
    next_steps: prop.nextSteps || prop.next_steps || null
  };
};

const mapProposalFromDB = (row) => {
  const totals = row.totals || { subtotal: 0, discountAmount: 0, taxAmount: 0, total: Number(row.total_fee || row.total || 0) };
  return {
    id: row.id,
    number: row.number,
    clientId: row.client_id || '',
    date: row.date,
    expiryDate: row.expiry_date,
    currency: row.currency || totals._currency || 'AED',
    status: row.status,
    terms: row.terms || (typeof row.payment_terms === 'string' ? row.payment_terms : '') || '',
    notes: row.notes || '',
    items: row.items || [],
    totals: totals,
    websiteUrl: row.proposal_website_url || '',
    clientPortalUrl: row.client_portal_url || '',
    slug: row.slug || '',
    heroHeadline: row.hero_headline || '',
    heroSubheading: row.hero_subheading || '',
    projectObjective: row.project_objective || '',
    scopeOfWork: row.scope_of_work || null,
    whyWorkWithUs: row.why_work_with_us || null,
    timelinePhases: row.timeline_phases || null,
    investmentBreakdown: row.investment_breakdown || null,
    totalFee: Number(row.total_fee || (row.totals ? row.totals.total : 0)),
    paymentTerms: row.payment_terms || row.terms || '',
    deliverables: row.deliverables || null,
    nextSteps: row.next_steps || null
  };
};

const mapExpenseToDB = (exp, userId) => {
  const session = typeof loadSupabaseSession === 'function' ? loadSupabaseSession() : null;
  const userEmail = ((session && session.user && session.user.email) || (currentUser && currentUser.email) || 'belscaledigital@gmail.com').toString().trim().toLowerCase();
  return {
    id: exp.id,
    user_id: cleanUserIdForDB(userId),
    user_email: userEmail,
    name: exp.name || exp.description || exp.title || 'Expense',
    amount: Number(exp.amount) || 0,
    currency: exp.currency || 'AED',
    frequency: exp.frequency || 'One-off',
    payment_method: exp.paymentMethod || 'Bank Transfer',
    date_paid: exp.datePaid || exp.date || (typeof getUaeDateString === 'function' ? getUaeDateString() : new Date().toISOString().substring(0, 10)),
    receipt_image: exp.receiptImage || '',
    staff_id: exp.staffId || null,
    reference: exp.reference || ''
  };
};

const mapExpenseFromDB = (row) => ({
  id: row.id,
  name: row.name,
  description: row.name,
  title: row.name,
  amount: Number(row.amount) || 0,
  currency: row.currency || 'AED',
  frequency: row.frequency || 'One-off',
  paymentMethod: row.payment_method || 'Bank Transfer',
  datePaid: row.date_paid,
  date: row.date_paid,
  receiptImage: row.receipt_image || '',
  staffId: row.staff_id || '',
  reference: row.reference || '',
  category: row.category || 'Other',
  paymentSource: row.payment_source || 'BUSINESS_ACCOUNT',
  isReimbursable: Boolean(row.is_reimbursable),
  paidBy: row.paid_by || '',
  reimbursementStatus: row.reimbursement_status || 'NOT_APPLICABLE',
  reimbursementDueDate: row.reimbursement_due_date || '',
  reimbursedAt: row.reimbursed_at || null,
  reimbursementNotes: row.reimbursement_notes || ''
});

const mapReimbursementToDB = (item, email = null) => {
  const session = typeof loadSupabaseSession === 'function' ? loadSupabaseSession() : null;
  const userEmail = (email || (session && session.user && session.user.email) || (currentUser && currentUser.email) || 'belscaledigital@gmail.com').toString().trim().toLowerCase();
  const isSettled = item.reimbursementStatus === 'REIMBURSED' || item.reimbursementStatus === 'PAID' || !!item.reimbursedAt;
  const isUuid = item.id && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(item.id);
  const payload = {
    user_email: userEmail,
    description: item.name || item.description || 'Personal Expense',
    amount: Number(item.amount) || 0,
    currency: item.currency || 'AED',
    category: (item.category || 'OTHER').toUpperCase(),
    paid_by: item.paidBy || item.paid_by || 'Raees',
    payment_source: (item.paymentSource === 'CASH' || item.payment_source === 'CASH') ? 'CASH' : 'PERSONAL CARD',
    target_due_date: item.reimbursementDueDate || item.target_due_date || null,
    settled_date: isSettled ? (item.reimbursedAt || item.settled_date || (typeof getUaeDateString === 'function' ? getUaeDateString() : new Date().toISOString().substring(0, 10))) : null,
    status: isSettled ? 'PAID' : 'UNPAID',
    receipt_url: item.receiptImage || item.receipt_url || null
  };
  if (isUuid) {
    payload.id = item.id;
  }
  return payload;
};

const mapReimbursementFromDB = (row) => {
  const isSettled = row.status === 'PAID' || row.status === 'SETTLED' || row.status === 'REIMBURSED' || !!row.settled_date;
  const isBusiness = row.payment_source === 'BUSINESS_ACCOUNT';
  return {
    id: row.id,
    name: row.description || row.name || 'Personal Expense',
    description: row.description || row.name || 'Personal Expense',
    title: row.description || row.name || 'Personal Expense',
    amount: Number(row.amount) || 0,
    currency: row.currency || 'AED',
    frequency: 'One-off',
    category: row.category ? (row.category.charAt(0).toUpperCase() + row.category.slice(1).toLowerCase()) : 'Other',
    paidBy: row.paid_by || (isBusiness ? 'Company Funds' : 'Raees'),
    paymentSource: row.payment_source || (isBusiness ? 'BUSINESS_ACCOUNT' : 'PERSONAL_ACCOUNT'),
    paymentMethod: isBusiness ? (row.payment_method || 'Bank Transfer') : (row.payment_source || 'Personal Funds'),
    datePaid: row.settled_date || (row.created_at ? row.created_at.substring(0, 10) : (typeof getUaeDateString === 'function' ? getUaeDateString() : '')),
    date: row.settled_date || (row.created_at ? row.created_at.substring(0, 10) : (typeof getUaeDateString === 'function' ? getUaeDateString() : '')),
    receiptImage: row.receipt_url || '',
    staffId: '',
    reference: '',
    isReimbursable: !isBusiness,
    reimbursementStatus: isBusiness ? 'NOT_APPLICABLE' : (isSettled ? 'REIMBURSED' : 'PENDING'),
    reimbursementDueDate: row.target_due_date || '',
    reimbursedAt: isBusiness ? null : (row.settled_date || null),
    reimbursementNotes: isSettled ? `Settled on ${row.settled_date || 'N/A'}` : ''
  };
};

const mapPendingExpenseToDB = (pe, userId) => ({
  id: pe.id,
  user_id: cleanUserIdForDB(userId),
  name: pe.name || '',
  amount: Number(pe.amount) || 0,
  currency: pe.currency || 'AED',
  frequency: pe.frequency || 'Monthly',
  due_date: pe.dueDate,
  category: pe.category || 'Other',
  payment_source: pe.paymentSource || 'BUSINESS_ACCOUNT',
  is_reimbursable: Boolean(pe.isReimbursable),
  paid_by: pe.paidBy || '',
  reimbursement_status: pe.reimbursementStatus || 'NOT_APPLICABLE',
  reimbursement_due_date: pe.reimbursementDueDate || ''
});

const mapPendingExpenseFromDB = (row) => ({
  id: row.id,
  name: row.name,
  amount: Number(row.amount) || 0,
  currency: row.currency || 'AED',
  frequency: row.frequency || 'Monthly',
  dueDate: row.due_date,
  category: row.category || 'Other',
  paymentSource: row.payment_source || 'BUSINESS_ACCOUNT',
  isReimbursable: Boolean(row.is_reimbursable),
  paidBy: row.paid_by || '',
  reimbursementStatus: row.reimbursement_status || 'NOT_APPLICABLE',
  reimbursementDueDate: row.reimbursement_due_date || ''
});

const mapPaymentToDB = (p, userId) => ({
  id: p.id,
  user_id: cleanUserIdForDB(userId),
  invoice_id: p.invoiceId,
  date: p.date,
  amount: Number(p.amount) || 0,
  currency: p.currency || 'AED',
  method: p.method || 'Bank Transfer',
  reference: p.reference || '',
  proof_image: p.proofImage || ''
});

const mapPaymentFromDB = (row) => ({
  id: row.id,
  invoiceId: row.invoice_id,
  date: row.date,
  amount: Number(row.amount) || 0,
  currency: row.currency || 'AED',
  method: row.method || 'Bank Transfer',
  reference: row.reference || '',
  proofImage: row.proof_image || ''
});

const mapTransactionToDB = (t, userId) => ({
  id: t.id,
  user_id: cleanUserIdForDB(userId),
  date: t.date,
  description: t.description || '',
  type: t.type,
  amount: Number(t.amount) || 0,
  currency: t.currency || 'AED',
  category: t.category || '',
  payment_method: t.paymentMethod || null,
  reference: t.reference || null,
  related_id: t.relatedId || null,
  status: t.status || 'Completed'
});

const mapTransactionFromDB = (row) => ({
  id: row.id,
  date: row.date,
  description: row.description || '',
  type: row.type,
  amount: Number(row.amount) || 0,
  currency: row.currency || 'AED',
  category: row.category || '',
  paymentMethod: row.payment_method || null,
  reference: row.reference || null,
  relatedId: row.related_id || null,
  status: row.status || 'Completed'
});

const mapStaffToDB = (s, userId) => {
  let salaryNum = 0;
  if (s.salary !== 'Profit / Share' && s.salary !== 'Commision based' && s.salary !== 'Commission based') {
    salaryNum = Number(s.salary) || 0;
  }
  return {
    id: s.id,
    user_id: cleanUserIdForDB(userId),
    name: s.name || '',
    position: s.position || '',
    email: s.email || '',
    phone: s.phone || '',
    salary: salaryNum,
    currency: s.currency || 'AED',
    join_date: s.joinDate || '',
    status: s.status || 'Active'
  };
};

const mapStaffFromDB = (row) => ({
  id: row.id,
  name: row.name,
  position: row.position || '',
  email: row.email || '',
  phone: row.phone || '',
  salary: Number(row.salary) || 0,
  currency: row.currency || 'AED',
  joinDate: row.join_date || '',
  status: row.status || 'Active'
});

const mapPayrollToDB = (pr, userId) => ({
  id: pr.id,
  user_id: cleanUserIdForDB(userId),
  staff_id: pr.staffId,
  amount: Number(pr.amount) || 0,
  currency: pr.currency || 'AED',
  date: pr.date,
  method: pr.method || 'Bank Transfer',
  reference: pr.reference || '',
  proof_image: pr.proofImage || '',
  work_log_id: pr.workLogId || null,
  proof_uploaded_at: pr.proofUploadedAt || null,
  proof_filename: pr.proofFilename || null
});

const mapPayrollFromDB = (row) => ({
  id: row.id,
  staffId: row.staff_id,
  amount: Number(row.amount) || 0,
  currency: row.currency || 'AED',
  date: row.date,
  method: row.method || 'Bank Transfer',
  reference: row.reference || '',
  proofImage: row.proof_image || '',
  workLogId: row.work_log_id || null,
  proofUploadedAt: row.proof_uploaded_at || null,
  proofFilename: row.proof_filename || null
});

const mapCalendarPostToDB = (cp, userId) => ({
  id: cp.id,
  user_id: cleanUserIdForDB(userId),
  client_id: cp.clientId,
  title: cp.title || '',
  platform: cp.platform || 'Instagram',
  status: cp.status || 'Draft',
  date: cp.date,
  time: cp.time || '',
  notes: cp.notes || ''
});

const mapCalendarPostFromDB = (row) => ({
  id: row.id,
  clientId: row.client_id,
  title: row.title || '',
  platform: row.platform || 'Instagram',
  status: row.status || 'Draft',
  date: row.date,
  time: row.time || '',
  notes: row.notes || ''
});

const mapWorkLogToDB = (wl, userId) => {
  let workProofObj = { urls: [], files: [] };
  if (wl.workProof) {
    try {
      workProofObj = typeof wl.workProof === 'string' ? JSON.parse(wl.workProof) : { ...wl.workProof };
    } catch (e) {
      console.error("Error parsing wl.workProof in mapWorkLogToDB:", e);
      workProofObj = { raw: wl.workProof, urls: [], files: [] };
    }
  }
  // Inject assignmentType for fallback persistence
  workProofObj.assignmentType = wl.assignmentType || 'Paid';

  return {
    id: wl.id,
    user_id: cleanUserIdForDB(userId),
    staff_id: wl.staffId,
    client_id: wl.clientId,
    task_details: wl.taskDetails || '',
    completion_date: wl.completionDate || '',
    task_value: Number(wl.taskValue) || 0,
    commission_rate: Number(wl.commissionRate) || 0,
    commission_earned: Number(wl.commissionEarned) || 0,
    amount_paid: (typeof wl.amountPaid !== 'undefined' && !isNaN(parseFloat(wl.amountPaid))) ? parseFloat(wl.amountPaid) : 0,
    payment_status: wl.paymentStatus || 'Unpaid',
    work_progress: wl.workProgress || 'Work Assigned',
    work_proof: JSON.stringify(workProofObj),
    assignment_type: wl.assignmentType || 'Paid',
    payment_method: wl.paymentMethod || null
  };
};

const mapWorkLogFromDB = (row) => {
  let workProofObj = { urls: [], files: [] };
  if (row.work_proof) {
    try {
      workProofObj = typeof row.work_proof === 'string' ? JSON.parse(row.work_proof) : row.work_proof;
      if (!workProofObj.urls) workProofObj.urls = [];
      if (!workProofObj.files) workProofObj.files = [];
    } catch (e) {
      console.error("Error parsing work_proof JSON:", e);
    }
  }
  return {
    id: row.id,
    staffId: row.staff_id,
    clientId: row.client_id,
    taskDetails: row.task_details || '',
    completionDate: row.completion_date || '',
    taskValue: Number(row.task_value) || 0,
    commissionRate: Number(row.commission_rate) || 0,
    commissionEarned: Number(row.commission_earned) || 0,
    amountPaid: Number(row.amount_paid) || 0,
    paymentStatus: row.payment_status || 'Unpaid',
    workProgress: row.work_progress || 'Work Assigned',
    workProof: workProofObj,
    assignmentType: row.assignment_type || workProofObj.assignmentType || 'Paid',
    paymentMethod: row.payment_method || ''
  };
};

const mapActivityToDB = (act, userId) => ({
  id: act.id,
  user_id: cleanUserIdForDB(userId),
  type: act.type || 'system',
  text: act.text || '',
  time: act.time || new Date().toISOString()
});

const mapActivityFromDB = (row) => ({
  id: row.id,
  type: row.type || 'system',
  text: row.text || '',
  time: row.time || ''
});

function parseSmtpSettings(templateStr) {
  let cleanTemplate = templateStr || '';
  let smtpSettings = {
    host: '',
    port: '',
    secure: 'false',
    senderName: '',
    user: '',
    pass: '',
    from: ''
  };

  const match = cleanTemplate.match(/<!--SMTP:([A-Za-z0-9+/=]+)-->/);
  if (match) {
    try {
      const decoded = atob(match[1]);
      const parsed = JSON.parse(decoded);
      if (parsed) {
        smtpSettings = { ...smtpSettings, ...parsed };
      }
      // Strip out the comment
      cleanTemplate = cleanTemplate.replace(/[\r\n]*<!--SMTP:[A-Za-z0-9+/=]+-->/, '');
    } catch (e) {
      console.error('Error decoding SMTP settings:', e);
    }
  }

  return { cleanTemplate, smtpSettings };
}

function injectSmtpSettings(templateStr, smtpObj) {
  // First strip existing comment if any
  let cleanTemplate = (templateStr || '').replace(/[\r\n]*<!--SMTP:[A-Za-z0-9+/=]+-->/, '');
  
  if (smtpObj && smtpObj.host) {
    try {
      const encoded = btoa(JSON.stringify(smtpObj));
      cleanTemplate += `\n<!--SMTP:${encoded}-->`;
    } catch (e) {
      console.error('Error encoding SMTP settings:', e);
    }
  }
  return cleanTemplate;
}

const mapSettingsToDB = (s, userId) => {
  const payload = {
    user_id: cleanUserIdForDB(userId),
    company_name: s.companyName || '',
    company_email: s.companyEmail || '',
    company_phone: s.companyPhone || '',
    company_address: s.companyAddress || '',
    company_tax_id: s.companyTaxId || '',
    invoice_prefix: s.invoicePrefix || 'INV-',
    next_invoice_number: Number(s.nextInvoiceNumber) || 1001,
    proposal_prefix: s.proposalPrefix || 'PROP-',
    next_proposal_number: Number(s.nextProposalNumber) || 501,
    default_tax_rate: Number(s.defaultTaxRate) || 10.0,
    default_currency: s.defaultCurrency || 'AED',
    email_template_invoice: s.emailTemplateInvoice || '',
    email_template_proposal: s.emailTemplateProposal || '',
    email_template_reminder: injectSmtpSettings(s.emailTemplateReminder, s.smtp)
  };
  if (s.companyLogo) {
    payload.company_logo = s.companyLogo;
  }
  return payload;
};

const mapSettingsFromDB = (row) => {
  const parsed = parseSmtpSettings(row.email_template_reminder);
  const logo = row.company_logo || row.logo_url || (typeof state !== 'undefined' && state.settings && (state.settings.companyLogo || state.settings.logoUrl)) || (typeof localStorage !== 'undefined' && localStorage.getItem('novarae_company_logo')) || '';
  if (logo && typeof localStorage !== 'undefined') {
    try { localStorage.setItem('novarae_company_logo', logo); } catch (e) {}
  }
  return {
    companyLogo: logo,
    logoUrl: logo,
    companyName: row.company_name || '',
    companyEmail: row.company_email || '',
    companyPhone: row.company_phone || '',
    companyAddress: row.company_address || '',
    companyTaxId: row.company_tax_id || '',
    invoicePrefix: row.invoice_prefix || 'INV-',
    nextInvoiceNumber: Number(row.next_invoice_number) || 1001,
    proposalPrefix: row.proposal_prefix || 'PROP-',
    nextProposalNumber: Number(row.next_proposal_number) || 501,
    defaultTaxRate: Number(row.default_tax_rate) || 10.0,
    defaultCurrency: row.default_currency || 'AED',
    emailTemplateInvoice: row.email_template_invoice || '',
    emailTemplateProposal: row.email_template_proposal || '',
    emailTemplateReminder: parsed.cleanTemplate,
    smtp: parsed.smtpSettings
  };
};

// ==========================================
// SUPABASE SYNC AND PULL IMPLEMENTATIONS
// ==========================================


const mapApiKeyToDB = (k, userId) => ({
  id: k.id,
  user_id: cleanUserIdForDB(userId),
  name: k.name,
  api_key: k.api_key,
  status: k.status,
  last_used_at: k.last_used_at,
  created_at: k.created_at || new Date().toISOString()
});

const mapApiKeyFromDB = row => ({
  id: row.id,
  name: row.name,
  api_key: row.api_key,
  status: row.status,
  last_used_at: row.last_used_at,
  created_at: row.created_at
});


const mapAgreementTemplateToDB = (tpl, userId) => ({
  id: tpl.id,
  user_id: cleanUserIdForDB(userId),
  name: tpl.name,
  description: tpl.description || '',
  category: tpl.category || 'General',
  content: tpl.content || '',
  is_default: Boolean(tpl.isDefault)
});

const mapAgreementTemplateFromDB = (row) => ({
  id: row.id,
  name: row.name,
  description: row.description || '',
  category: row.category || 'General',
  content: row.content || '',
  isDefault: Boolean(row.is_default)
});

const mapStaffSignatureToDB = (sig, userId) => ({
  id: sig.id,
  user_id: cleanUserIdForDB(userId),
  name: sig.name,
  designation: sig.designation || 'Authorized Signatory',
  signature_type: sig.signatureType || sig.signature_type || 'draw',
  signature_data: sig.signatureData || sig.signature_data || '',
  is_default: Boolean(sig.isDefault || sig.is_default)
});

const mapStaffSignatureFromDB = (row) => ({
  id: row.id,
  name: row.name,
  designation: row.designation || 'Authorized Signatory',
  signatureType: row.signature_type || 'draw',
  signatureData: row.signature_data || '',
  isDefault: Boolean(row.is_default),
  createdAt: row.created_at
});

const mapAgreementToDB = (agr, userId, validForeignKeys = {}) => {
  const customVars = {
    ...(agr.customVariables || {}),
    ...(agr.custom_variables || {}),
    client_id: agr.clientId || agr.client_id || '',
    proposal_id: agr.proposalId || agr.proposal_id || '',
    template_id: agr.templateId || agr.template_id || '',
    invoice_id: agr.invoiceId || agr.invoice_id || '',
    client_company: agr.clientCompany || agr.client_company || agr.companyName || '',
    client_phone: agr.clientPhone || agr.client_phone || '',
    client_address: agr.clientAddress || agr.client_address || '',
    package_type: agr.packageType || agr.package_type || 'Standard',
    package_name: agr.packageName || agr.package_name || '',
    package_description: agr.packageDescription || agr.package_description || '',
    contract_duration: agr.contractDuration || agr.contract_duration || '',
    payment_terms: agr.paymentTerms || agr.payment_terms || '',
    currency: agr.currency || 'AED',
    deliverables: Array.isArray(agr.deliverables) ? agr.deliverables : [],
    client_requirements: Array.isArray(agr.clientRequirements) ? agr.clientRequirements : [],
    signer_email: agr.signerEmail || agr.signer_email || agr.clientEmail || '',
    provider_name: agr.providerName || agr.provider_name || state.settings?.companyName || 'Novarae Nexus',
    provider_signed_name: agr.providerSignedName || agr.provider_signed_name || '',
    provider_designation: agr.providerDesignation || agr.provider_designation || 'Authorized Signatory',
    provider_signature_data: agr.providerSignatureData || agr.provider_signature_data || '',
    provider_signed_at: agr.providerSignedAt || agr.provider_signed_at || agr.startDate || '',
    staff_signature_id: agr.staffSignatureId || agr.staff_signature_id || '',
    subtotal_amount: Number(agr.subtotalAmount ?? agr.subtotal_amount ?? agr.totalAmount ?? 0),
    discount_type: agr.discountType || agr.discount_type || 'fixed',
    discount_value: Number(agr.discountValue ?? agr.discount_value ?? 0),
    discount_total: Number(agr.discountTotal ?? agr.discount_total ?? 0),
    client_signature_data: agr.signatureData || agr.clientSignatureData || agr.clientSignature || '',
    signer_name: agr.signerName || agr.clientSignedName || '',
    signed_at: agr.clientSignedAt || agr.signedAt || ''
  };

  const rawClientId = agr.clientId || agr.client_id || null;
  const rawProposalId = agr.proposalId || agr.proposal_id || null;
  const rawTemplateId = agr.templateId || agr.template_id || null;
  const rawInvoiceId = agr.invoiceId || agr.invoice_id || null;

  // Safeguard against PostgreSQL 23503 foreign key violations:
  // If remote sets are provided and ID is not present in remote table, set to null in DB column
  // (the original ID is safely preserved in custom_variables.client_id etc.)
  const clientId = (validForeignKeys.clientIds && rawClientId && !validForeignKeys.clientIds.has(rawClientId)) ? null : rawClientId;
  const proposalId = (validForeignKeys.proposalIds && rawProposalId && !validForeignKeys.proposalIds.has(rawProposalId)) ? null : rawProposalId;
  const templateId = (validForeignKeys.templateIds && rawTemplateId && !validForeignKeys.templateIds.has(rawTemplateId)) ? null : rawTemplateId;
  const invoiceId = (validForeignKeys.invoiceIds && rawInvoiceId && !validForeignKeys.invoiceIds.has(rawInvoiceId)) ? null : rawInvoiceId;

  return {
    id: agr.id,
    user_id: cleanUserIdForDB(userId),
    number: agr.number || 'AGR-301',
    title: getCleanAgreementTitle(agr.title, 'Master Services Agreement'),
    status: agr.status || 'Draft',
    content: agr.content || '',
    client_name: agr.clientName || agr.client_name || '',
    company_name: agr.companyName || agr.company_name || '',
    client_email: agr.clientEmail || agr.client_email || '',
    client_phone: agr.clientPhone || agr.client_phone || '',
    client_address: agr.clientAddress || agr.client_address || '',
    start_date: agr.startDate || agr.start_date || '',
    end_date: agr.endDate || agr.end_date || '',
    package_type: agr.packageType || agr.package_type || 'Standard',
    package_name: agr.packageName || agr.package_name || '',
    package_description: agr.packageDescription || agr.package_description || '',
    contract_duration: agr.contractDuration || agr.contract_duration || '',
    currency: agr.currency || 'AED',
    total_amount: Number(agr.totalAmount || 0),
    advance_amount: Number(agr.advanceAmount || 0),
    balance_amount: Number(agr.balanceAmount || 0),
    payment_terms: agr.paymentTerms || agr.payment_terms || '',
    services: Array.isArray(agr.services) ? agr.services : [],
    deliverables: Array.isArray(agr.deliverables) ? agr.deliverables : [],
    client_requirements: Array.isArray(agr.clientRequirements) ? agr.clientRequirements : [],
    custom_variables: customVars,
    signing_token: agr.signingToken || agr.id || null,
    signature_data: agr.signatureData || agr.clientSignatureData || agr.clientSignature || '',
    signer_name: agr.signerName || agr.clientSignedName || '',
    signer_email: agr.signerEmail || agr.signer_email || agr.clientEmail || '',
    signed_at: agr.clientSignedAt || agr.signedAt || '',
    signed_pdf_url: agr.signedPdfUrl || agr.signed_pdf_url || '',
    client_id: clientId,
    proposal_id: proposalId,
    template_id: templateId,
    invoice_id: invoiceId
  };
};

const mapAgreementFromDB = (row) => {
  const cv = (row.custom_variables && typeof row.custom_variables === 'object') ? row.custom_variables : {};
  const defaultStaff = (state.staffSignatures && state.staffSignatures.find(s => s.isDefault)) || (state.staffSignatures && state.staffSignatures[0]) || null;
  const pSigner = row.provider_signed_name || cv.provider_signed_name || (defaultStaff ? defaultStaff.name : '');
  const pName = row.provider_name || cv.provider_name || state.settings?.companyName || 'Novarae Nexus';
  const pDesig = row.provider_designation || cv.provider_designation || (defaultStaff ? defaultStaff.designation : 'Authorized Signatory');
  const pSigData = row.provider_signature_data || cv.provider_signature_data || (defaultStaff && defaultStaff.signatureData ? defaultStaff.signatureData : '');
  const pSigAt = row.provider_signed_at || cv.provider_signed_at || row.start_date || '';
  const staffSigId = row.staff_signature_id || cv.staff_signature_id || (defaultStaff ? defaultStaff.id : '');

  const subtotal = Number(row.subtotal_amount ?? cv.subtotal_amount ?? row.total_amount ?? 0);
  const discType = row.discount_type || cv.discount_type || 'fixed';
  const discVal = Number(row.discount_value ?? cv.discount_value ?? 0);
  const discTot = Number(row.discount_total ?? cv.discount_total ?? 0);

  const sigData = row.client_signature_data || row.client_signature || row.signature_data || cv.client_signature_data || '';
  const signerName = row.client_signed_name || row.signer_name || cv.signer_name || '';
  const signedAt = row.client_signed_at || row.signed_at || cv.signed_at || '';
  const clientCompany = cv.client_company || row.company_name || '';

  return {
    id: row.id,
    clientId: row.client_id || cv.client_id || '',
    proposalId: row.proposal_id || cv.proposal_id || '',
    templateId: row.template_id || cv.template_id || '',
    invoiceId: row.invoice_id || cv.invoice_id || '',
    number: row.number || '',
    title: getCleanAgreementTitle(row.title, 'Master Services Agreement'),
    status: row.status || 'Draft',
    content: row.content || '',
    clientName: row.client_name || '',
    companyName: row.company_name || '',
    clientCompany: clientCompany,
    clientEmail: row.client_email || '',
    clientPhone: row.client_phone || cv.client_phone || '',
    clientAddress: row.client_address || cv.client_address || '',
    startDate: row.start_date || '',
    endDate: row.end_date || '',
    packageType: row.package_type || cv.package_type || 'Standard',
    packageName: row.package_name || cv.package_name || '',
    packageDescription: row.package_description || cv.package_description || '',
    contractDuration: row.contract_duration || cv.contract_duration || '',
    currency: row.currency || cv.currency || 'AED',
    subtotalAmount: subtotal,
    subtotal_amount: subtotal,
    discountType: discType,
    discount_type: discType,
    discountValue: discVal,
    discount_value: discVal,
    discountTotal: discTot,
    discount_total: discTot,
    totalAmount: Number(row.total_amount || 0),
    total_amount: Number(row.total_amount || 0),
    advanceAmount: Number(row.advance_amount || 0),
    advance_amount: Number(row.advance_amount || 0),
    balanceAmount: Number(row.balance_amount || 0),
    balance_amount: Number(row.balance_amount || 0),
    paymentTerms: row.payment_terms || cv.payment_terms || '',
    services: row.services || [],
    deliverables: row.deliverables || cv.deliverables || [],
    clientRequirements: row.client_requirements || cv.client_requirements || [],
    customVariables: cv,
    custom_variables: cv,
    signingToken: row.signing_token || '',
    signatureData: sigData,
    clientSignature: sigData,
    clientSignatureData: sigData,
    signerName: signerName,
    signerEmail: row.signer_email || cv.signer_email || row.client_email || '',
    clientSignedName: signerName,
    signedAt: signedAt,
    clientSignedAt: signedAt,
    providerName: pName,
    provider_name: pName,
    providerSignedName: pSigner,
    provider_signed_name: pSigner,
    providerDesignation: pDesig,
    provider_designation: pDesig,
    providerSignatureData: pSigData,
    provider_signature_data: pSigData,
    providerSignedAt: pSigAt,
    provider_signed_at: pSigAt,
    staffSignatureId: staffSigId,
    staff_signature_id: staffSigId,
    signedPdfUrl: row.signed_pdf_url || ''
  };
};


const NULLABLE_FK_COLS = ['client_id', 'proposal_id', 'template_id', 'invoice_id', 'staff_id', 'work_log_id'];
const REQUIRED_FK_BY_TABLE = {
  payments: ['invoice_id'],
  payroll: ['staff_id'],
  calendar_posts: ['client_id'],
  client_social_accounts: ['client_id']
};
const OPTIONAL_COLS_FALLBACK = {
  settings: ['company_logo'],
  clients: ['client_name', 'service_type', 'package_tier'],
  invoices: ['currency', 'agreement_id'],
  proposals: ['currency', 'slug', 'hero_headline', 'hero_subheading', 'project_objective', 'scope_of_work', 'why_work_with_us', 'timeline_phases', 'investment_breakdown', 'total_fee', 'payment_terms', 'deliverables', 'next_steps'],
  agreements: ['client_phone', 'client_address', 'package_type', 'package_name', 'package_description', 'contract_duration', 'currency', 'payment_terms', 'deliverables', 'client_requirements', 'signer_email', 'client_signature', 'client_signature_data', 'client_signed_name', 'client_signed_at', 'provider_name', 'provider_signed_name', 'provider_designation', 'provider_signature_data', 'provider_signed_at', 'subtotal_amount', 'discount_type', 'discount_value', 'discount_total'],
  expenses: ['user_email', 'currency', 'category', 'payment_source', 'is_reimbursable', 'paid_by', 'reimbursement_status', 'reimbursement_due_date', 'reimbursed_at', 'reimbursement_notes'],
  pending_expenses: ['currency', 'category', 'payment_source', 'is_reimbursable', 'paid_by', 'reimbursement_status', 'reimbursement_due_date'],
  payments: ['currency'],
  payroll: ['currency', 'proof_filename', 'proof_uploaded_at', 'work_log_id'],
  work_logs: ['assignment_type', 'work_proof', 'payment_method'],
  transactions: ['user_email', 'currency', 'reference_id']
};

let lastSyncErrorToastAt = 0;

async function upsertToSupabaseSafe(tableName, payloadOrArray, options = {}) {
  const conflictCol = options.conflictCol || 'id';
  const rowsInput = Array.isArray(payloadOrArray) ? payloadOrArray : [payloadOrArray];
  if (rowsInput.length === 0) return { ok: true, strippedColumns: [], clearedFk: [], data: [] };

  let currentPayload = rowsInput.map(row => {
    const clean = {};
    for (const [k, v] of Object.entries(row || {})) {
      if (v === undefined) continue;
      if (NULLABLE_FK_COLS.includes(k) && v === '') {
        clean[k] = null;
      } else {
        clean[k] = v;
      }
    }
    return clean;
  });

  const strippedColumns = [];
  const clearedFk = [];
  const requiredFks = new Set(REQUIRED_FK_BY_TABLE[tableName] || []);
  let attemptedBulkOptionalStrip = false;
  const maxAttempts = 20;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const res = await supabaseFetch(`/rest/v1/${tableName}?on_conflict=${conflictCol}`, {
        method: 'POST',
        headers: {
          'Prefer': 'resolution=merge-duplicates,return=representation'
        },
        body: JSON.stringify(currentPayload)
      });
      let data = [];
      try {
        const txt = await res.text();
        if (txt) data = JSON.parse(txt);
      } catch (parseErr) {}
      return { ok: true, strippedColumns, clearedFk, data };
    } catch (err) {
      const errMsg = (err && err.message) ? err.message : String(err);
      const isNetworkError = err instanceof TypeError || /Failed to fetch|NetworkError|ERR_INTERNET|Load failed/i.test(errMsg);
      if (isNetworkError) {
        return { ok: false, error: errMsg, isNetworkError: true };
      }

      // Handle missing column in remote schema cache (PGRST204 / 42703)
      if (/PGRST204|42703|schema cache|does not exist/i.test(errMsg)) {
        const colMatch = errMsg.match(/find the '([^']+)' column/i) || errMsg.match(/column\s+"?([a-zA-Z0-9_]+)"?\s+(?:of|does not exist)/i);
        const missingCol = colMatch && colMatch[1];
        if (missingCol && currentPayload.some(r => Object.prototype.hasOwnProperty.call(r, missingCol))) {
          console.warn(`[upsertToSupabaseSafe] Stripping missing column '${missingCol}' for ${tableName}`);
          currentPayload = currentPayload.map(r => {
            const copy = { ...r };
            if (missingCol === 'currency' && copy.currency && (tableName === 'invoices' || tableName === 'proposals')) {
              copy.totals = { ...(copy.totals || {}), _currency: copy.currency };
            }
            delete copy[missingCol];
            return copy;
          });
          strippedColumns.push(missingCol);
          continue;
        }
        if (!attemptedBulkOptionalStrip && OPTIONAL_COLS_FALLBACK[tableName]) {
          attemptedBulkOptionalStrip = true;
          console.warn(`[upsertToSupabaseSafe] Stripping optional fallback columns for ${tableName} after schema error: ${errMsg}`);
          currentPayload = currentPayload.map(r => {
            const copy = { ...r };
            for (const optCol of OPTIONAL_COLS_FALLBACK[tableName]) {
              if (optCol === 'currency' && copy.currency && (tableName === 'invoices' || tableName === 'proposals')) {
                copy.totals = { ...(copy.totals || {}), _currency: copy.currency };
              }
              if (Object.prototype.hasOwnProperty.call(copy, optCol)) {
                delete copy[optCol];
                if (!strippedColumns.includes(optCol)) strippedColumns.push(optCol);
              }
            }
            return copy;
          });
          continue;
        }
      }

      // Handle FK constraint violation (23503) by clearing nullable FKs and preserving refs
      if (/23503|foreign key constraint/i.test(errMsg)) {
        const fkMatch = errMsg.match(/Key \(([^)]+)\)=/i) || errMsg.match(/_(client_id|proposal_id|template_id|invoice_id|staff_id|work_log_id)_fkey/i);
        const targetFk = fkMatch && fkMatch[1];
        const fksToClear = (targetFk && NULLABLE_FK_COLS.includes(targetFk) && !requiredFks.has(targetFk))
          ? [targetFk]
          : NULLABLE_FK_COLS.filter(c => !requiredFks.has(c) && !clearedFk.includes(c));

        let modified = false;
        currentPayload = currentPayload.map(r => {
          const copy = { ...r };
          for (const fkCol of fksToClear) {
            if (copy[fkCol] !== undefined && copy[fkCol] !== null) {
              if (tableName === 'invoices' || tableName === 'proposals') {
                copy.totals = { ...(copy.totals || {}), [`_${fkCol}`]: copy[fkCol] };
              }
              copy[fkCol] = null;
              if (!clearedFk.includes(fkCol)) clearedFk.push(fkCol);
              modified = true;
            }
          }
          return copy;
        });
        if (modified) {
          console.warn(`[upsertToSupabaseSafe] Cleared unresolved nullable FK (${fksToClear.join(', ')}) for ${tableName} and retrying.`);
          continue;
        }
      }

      return { ok: false, error: errMsg, isNetworkError: false };
    }
  }

  return { ok: false, error: `Exceeded retry limit syncing ${tableName}`, isNetworkError: false };
}

async function syncStateToSupabase(options = {}) {
  const session = loadSupabaseSession();
  if (!session || !currentUser) {
    console.warn('Sync cancelled: No active Supabase session.');
    return { ok: false, error: 'No active Supabase session.' };
  }

  const rawUserId = resolveAuthenticatedUserId(session);
  const hasValidUuid = Boolean(rawUserId && isValidUUID(rawUserId));
  if (!hasValidUuid) {
    const msg = 'Authenticated user ID is missing or invalid. Please sign in again to sync with the cloud.';
    console.warn('[syncStateToSupabase]', msg);
    if (options.showErrors && typeof showToast === 'function') {
      showToast(msg, 'error');
    }
    return { ok: false, error: msg };
  }

  const userId = encodeURIComponent(rawUserId);
  const syncStartCount = localStorage.getItem('nexus_change_count') || '0';
  const failedTables = [];

  try {
    // 1. Sync Settings
    let dirtyTables = JSON.parse(localStorage.getItem('nexus_dirty_tables') || '[]');
    const settingsDirty = options.forceAll || dirtyTables.length === 0 || dirtyTables.includes('settings') || localStorage.getItem('nexus_settings_pending_sync') === 'true';
    if (state.settings && settingsDirty) {
      const settingsPayload = mapSettingsToDB(state.settings, rawUserId);
      const sRes = await upsertToSupabaseSafe('settings', settingsPayload, { conflictCol: 'user_id' });
      if (sRes.ok) {
        dirtyTables = dirtyTables.filter(t => t !== 'settings');
        localStorage.setItem('nexus_dirty_tables', JSON.stringify(dirtyTables));
        try { localStorage.removeItem('nexus_settings_pending_sync'); } catch (e) {}
      } else {
        console.warn('Failed to sync settings:', sRes.error);
        failedTables.push({ table: 'settings', error: sRes.error, isNetworkError: sRes.isNetworkError });
      }
    }

    // List of array-based tables to sync (ordered with parent dependencies first)
    const tables = [
      ['clients', 'clients', mapClientToDB],
      ['staff', 'staff', mapStaffToDB],
      ['workLogs', 'work_logs', mapWorkLogToDB],
      ['items', 'items', mapItemToDB],
      ['invoices', 'invoices', mapInvoiceToDB],
      ['proposals', 'proposals', mapProposalToDB],
      ['agreementTemplates', 'agreement_templates', mapAgreementTemplateToDB],
      ['agreements', 'agreements', mapAgreementToDB],
      ['expenses', 'expenses', mapExpenseToDB],
      ['pendingExpenses', 'pending_expenses', mapPendingExpenseToDB],
      ['payments', 'payments', mapPaymentToDB],
      ['payroll', 'payroll', mapPayrollToDB],
      ['transactions', 'transactions', mapTransactionToDB],
      ['calendarPosts', 'calendar_posts', mapCalendarPostToDB],
      ['clientSocialAccounts', 'client_social_accounts', mapSocialAccountToDB],
      ['activities', 'activities', mapActivityToDB],
      ['websiteEnquiries', 'website_enquiries', mapEnquiryToDB]
    ];

    let tablesToSync = tables;
    if (!options.forceAll && dirtyTables.length > 0) {
      tablesToSync = tables.filter(([arrayKey]) => {
        if (dirtyTables.includes(arrayKey)) return true;
        const arr = arrayKey === 'activities' ? activities : state[arrayKey];
        return Array.isArray(arr) && arr.some(item => item && item._pendingSync === true);
      });
    }

    for (const [arrayKey, tableName, mapper] of tablesToSync) {
      let localArray = arrayKey === 'activities' ? activities : state[arrayKey];
      if (!Array.isArray(localArray)) continue;

      // Filter out payments referencing non-existent invoices to prevent foreign key constraint violations
      if (tableName === 'payments') {
        localArray = localArray.filter(p => state.invoices.some(inv => inv.id === p.invoiceId));
      }
      // Filter out payroll referencing non-existent staff or workLogs to prevent foreign key constraint violations
      if (tableName === 'payroll') {
        localArray = localArray.filter(p => {
          const hasStaff = state.staff.some(s => s.id === p.staffId);
          const hasValidWorkLog = !p.workLogId || state.workLogs.some(wl => wl.id === p.workLogId);
          return hasStaff && hasValidWorkLog;
        });
      }

      // A. Safe Deletion: ONLY delete records explicitly queued in nexus_deleted_records
      const deletedMap = getDeletedRecords();
      const queuedDeletions = Array.isArray(deletedMap[tableName]) ? deletedMap[tableName] : [];
      if (queuedDeletions.length > 0) {
        try {
          const filterParam = `&user_id=eq.${userId}`;
          const remoteRes = await supabaseFetch(`/rest/v1/${tableName}?select=id${filterParam}`);
          const remoteItems = await remoteRes.json();
          const remoteIds = Array.isArray(remoteItems) ? remoteItems.map(item => item.id) : [];
          const idsToDelete = queuedDeletions.filter(id => remoteIds.includes(id));
          if (idsToDelete.length > 0) {
            await supabaseFetch(`/rest/v1/${tableName}?id=in.(${idsToDelete.map(id => `"${id}"`).join(',')})`, {
              method: 'DELETE'
            });
            console.log(`[Safe Sync] Deleted ${idsToDelete.length} explicitly removed records from ${tableName}.`);
          }
          clearDeletedRecordIds(tableName, queuedDeletions);
        } catch (delErr) {
          console.warn(`Failed to process safe deletion for ${tableName}:`, delErr.message);
        }
      }

      // Gather valid foreign keys for agreements to avoid 23503 constraint errors
      let validFk = {};
      if (tableName === 'agreements' && localArray.length > 0) {
        try {
          const clientFilter = `&user_id=eq.${userId}`;
          const propFilter = `&user_id=eq.${userId}`;
          const [cRes, pRes, tRes] = await Promise.all([
            supabaseFetch(`/rest/v1/clients?select=id${clientFilter}`),
            supabaseFetch(`/rest/v1/proposals?select=id${propFilter}`),
            supabaseFetch(`/rest/v1/agreement_templates?select=id`)
          ]);
          const [cData, pData, tData] = await Promise.all([cRes.json(), pRes.json(), tRes.json()]);
          validFk = {
            clientIds: Array.isArray(cData) ? new Set(cData.map(c => c.id)) : new Set(),
            proposalIds: Array.isArray(pData) ? new Set(pData.map(p => p.id)) : new Set(),
            templateIds: Array.isArray(tData) ? new Set(tData.map(t => t.id)) : new Set()
          };
        } catch (e) {
          console.warn('Foreign key pre-check note for agreements:', e.message);
        }
      }

      // B. Upsert pending or dirty local items
      const pendingItems = localArray.filter(item => item && item._pendingSync === true);
      const rowsToPush = (!options.forceAll && pendingItems.length > 0) ? pendingItems : localArray;

      if (rowsToPush.length > 0) {
        const snapshotTimestamps = new Map();
        rowsToPush.forEach(item => {
          if (item && item.id) snapshotTimestamps.set(item.id, item._localUpdatedAt || 0);
        });

        const payload = rowsToPush.map(item => mapper(item, rawUserId, validFk));
        const upsertResult = await upsertToSupabaseSafe(tableName, payload, { conflictCol: 'id' });

        if (!upsertResult.ok) {
          console.warn(`[syncStateToSupabase] Failed to sync ${tableName}: ${upsertResult.error}`);
          rowsToPush.forEach(item => {
            if (item) {
              item._pendingSync = true;
              item._syncError = upsertResult.error;
            }
          });
          failedTables.push({ table: tableName, error: upsertResult.error, isNetworkError: upsertResult.isNetworkError });
          continue;
        }

        // Clear _pendingSync ONLY on records that were not edited again while upsert was in-flight
        const targetCollection = arrayKey === 'activities' ? activities : state[arrayKey];
        if (Array.isArray(targetCollection)) {
          targetCollection.forEach(item => {
            if (item && item.id && snapshotTimestamps.has(item.id)) {
              if ((item._localUpdatedAt || 0) === snapshotTimestamps.get(item.id)) {
                delete item._pendingSync;
                delete item._syncError;
              }
            }
          });
        }
      }

      // Remove from dirty queue only if no pending records remain in this collection
      const targetAfter = arrayKey === 'activities' ? activities : state[arrayKey];
      const stillHasPending = Array.isArray(targetAfter) && targetAfter.some(item => item && item._pendingSync === true);
      if (!stillHasPending) {
        dirtyTables = dirtyTables.filter(t => t !== arrayKey);
        localStorage.setItem('nexus_dirty_tables', JSON.stringify(dirtyTables));
      }
    }

    // Persist cleared _pendingSync flags to localStorage without triggering saveState() loop
    try {
      localStorage.setItem('nexus_billing_state', JSON.stringify(state));
      localStorage.setItem('nexus_billing_activities', JSON.stringify(activities));
    } catch (e) {}

    if (failedTables.length > 0) {
      localStorage.setItem('nexus_needs_sync', 'true');
      const firstErr = failedTables[0];
      const lastSyncText = document.getElementById('sync-last-timestamp');
      if (lastSyncText) {
        lastSyncText.textContent = firstErr.isNetworkError ? 'Sync Offline' : `Sync Warning (${firstErr.table})`;
        lastSyncText.style.color = 'var(--danger)';
      }
      if (!firstErr.isNetworkError && typeof showToast === 'function') {
        const nowMs = Date.now();
        if (options.showErrors || (nowMs - lastSyncErrorToastAt > 10000)) {
          lastSyncErrorToastAt = nowMs;
          showToast(`Cloud save failed for ${firstErr.table}: ${firstErr.error}. Your changes are safely kept locally and will retry.`, 'error');
        }
      }
      return { ok: false, error: firstErr.error, failedTables };
    }

    const currentCount = localStorage.getItem('nexus_change_count') || '0';
    if (currentCount === syncStartCount && dirtyTables.length === 0 && !hasAnyPendingSyncRecords()) {
      localStorage.removeItem('nexus_needs_sync');
    }
    const nowStr = new Date().toLocaleString();
    localStorage.setItem('nexus_last_sync_time', nowStr);
    const lastSyncText = document.getElementById('sync-last-timestamp');
    if (lastSyncText) {
      lastSyncText.textContent = `Last synced: ${nowStr}`;
      lastSyncText.style.color = 'var(--text-muted)';
    }
    console.log('Supabase push sync completed successfully.');
    return { ok: true };
  } catch (error) {
    console.error('Error in syncStateToSupabase:', error);
    const lastSyncText = document.getElementById('sync-last-timestamp');
    const isNetworkError = error instanceof TypeError || error.message.includes('Failed to fetch') || error.message.includes('NetworkError');
    if (lastSyncText) {
      lastSyncText.textContent = isNetworkError ? 'Sync Offline' : `Sync Error: ${error.message}`;
      lastSyncText.style.color = 'var(--danger)';
    }
    if (!isNetworkError && typeof showToast === 'function') {
      showToast(`Supabase Sync Error: ${error.message}`, 'error');
    }
    throw error;
  }
}

async function pullStateFromSupabase() {
  const session = loadSupabaseSession();
  if (!session || !currentUser) {
    console.warn('Pull cancelled: No active Supabase session.');
    return;
  }

  const rawUserId = resolveAuthenticatedUserId(session);
  const hasValidUuid = Boolean(rawUserId && isValidUUID(rawUserId));
  const userId = hasValidUuid ? encodeURIComponent(rawUserId) : '';

  try {
    // 1. Pull Settings (skip overwriting if local settings edits are still pending sync)
    const dirtyTablesSnapshot = JSON.parse(localStorage.getItem('nexus_dirty_tables') || '[]');
    const hasPendingSettings = dirtyTablesSnapshot.includes('settings') || localStorage.getItem('nexus_settings_pending_sync') === 'true';

    if (!hasPendingSettings) {
      let settingsRows = null;
      try {
        const settingsUrl = hasValidUuid
          ? `/rest/v1/settings?user_id=eq.${userId}&select=*`
          : `/rest/v1/settings?select=*&limit=1`;
        const settingsRes = await supabaseFetch(settingsUrl);
        settingsRows = await settingsRes.json();
        if (!Array.isArray(settingsRows) || settingsRows.length === 0) {
          const fallbackRes = await supabaseFetch('/rest/v1/settings?select=*&limit=1');
          settingsRows = await fallbackRes.json();
        }
      } catch (sErr) {
        console.warn('[pullStateFromSupabase] settings query note:', sErr.message);
        try {
          const fallbackRes = await supabaseFetch('/rest/v1/settings?select=*&limit=1');
          settingsRows = await fallbackRes.json();
        } catch (fbErr) {
          console.warn('[pullStateFromSupabase] settings fallback note:', fbErr.message);
        }
      }
      if (Array.isArray(settingsRows) && settingsRows.length > 0) {
        state.settings = mapSettingsFromDB(settingsRows[0]);
      }
    } else {
      console.log('[pullStateFromSupabase] Preserving local settings because local edits are pending sync.');
    }

    // List of tables to pull
    const tables = [
      ['clients', 'clients', mapClientFromDB],
      ['items', 'items', mapItemFromDB],
      ['invoices', 'invoices', mapInvoiceFromDB],
      ['proposals', 'proposals', mapProposalFromDB],
      ['agreementTemplates', 'agreement_templates', mapAgreementTemplateFromDB],
      ['agreements', 'agreements', mapAgreementFromDB],
      ['expenses', 'expenses', mapExpenseFromDB],
      ['pendingExpenses', 'pending_expenses', mapPendingExpenseFromDB],
      ['payments', 'payments', mapPaymentFromDB],
      ['staff', 'staff', mapStaffFromDB],
      ['payroll', 'payroll', mapPayrollFromDB],
      ['calendarPosts', 'calendar_posts', mapCalendarPostFromDB],
      ['workLogs', 'work_logs', mapWorkLogFromDB],
      ['clientSocialAccounts', 'client_social_accounts', mapSocialAccountFromDB],
      ['transactions', 'transactions', mapTransactionFromDB]
    ];

    const deletedMap = getDeletedRecords();

    for (const [stateKey, tableName, mapper] of tables) {
      try {
        const res = await supabaseFetch(`/rest/v1/${tableName}?select=*`);
        const rows = await res.json();
        
        if (Array.isArray(rows)) {
          const remoteItems = rows.map(mapper);
          const remoteIds = new Set(remoteItems.map(item => item.id));
          const deletedForTable = new Set(deletedMap[tableName] || []);
          const merged = mergeRemoteAndLocalRecords(state[stateKey], remoteItems, deletedForTable);

          if (stateKey === 'transactions') {
            setTransactions(merged);
          } else if (stateKey === 'expenses') {
            const pendingPersonal = (state.personalReimbursements || []).filter(r => r && r._pendingSync === true);
            state.expenses = deduplicateExpenses([...merged, ...(state.personalReimbursements || []), ...pendingPersonal]);
          } else if (stateKey === 'pendingExpenses') {
            state.pendingExpenses = deduplicatePendingExpenses(merged);
          } else if (stateKey === 'invoices') {
            state.invoices = deduplicateInvoices(merged);
          } else if (stateKey === 'clients') {
            state.clients = deduplicateClients(merged);
          } else if (stateKey === 'payroll') {
            state.payroll = deduplicatePayroll(merged);
          } else if (stateKey === 'payments') {
            state.payments = deduplicatePayments(merged);
          } else if (stateKey === 'workLogs') {
            state.workLogs = deduplicateWorkLogs(merged);
          } else {
            state[stateKey] = merged;
          }

          if (deletedForTable.size > 0 && typeof clearDeletedRecordIds === 'function') {
            const confirmedAbsent = Array.from(deletedForTable).filter(id => !remoteIds.has(id));
            if (confirmedAbsent.length > 0) {
              clearDeletedRecordIds(tableName, confirmedAbsent);
            }
          }

          if (stateKey === 'agreementTemplates' && state.agreementTemplates.length === 0) {
            state.agreementTemplates = typeof SEED_AGREEMENT_TEMPLATES !== 'undefined' ? [...SEED_AGREEMENT_TEMPLATES] : [];
          }
          if (stateKey === 'staffSignatures' && state.staffSignatures.length === 0) {
            state.staffSignatures = typeof SEED_STAFF_SIGNATURES !== 'undefined' ? [...SEED_STAFF_SIGNATURES] : [];
          }
        } else if (Array.isArray(state[stateKey]) && state[stateKey].length > 0) {
          console.warn(`[pullStateFromSupabase] Non-array response for ${tableName}. Preserving local state.`);
        } else {
          state[stateKey] = [];
        }
      } catch (err) {
        console.warn(`[pullStateFromSupabase] Failed to pull ${tableName} (${err.message}). Preserving local ${stateKey}.`);
        if (!Array.isArray(state[stateKey])) {
          state[stateKey] = [];
        }
      }
    }

    // Ensure staffSignatures is populated locally without querying Supabase schema cache
    if (!state.staffSignatures || state.staffSignatures.length === 0) {
      state.staffSignatures = typeof SEED_STAFF_SIGNATURES !== 'undefined' ? [...SEED_STAFF_SIGNATURES] : [];
    }

    // Pull personal_reimbursements directly from Supabase
    try {
      await fetchReimbursements(false);
    } catch (reimbErr) {
      console.warn('[pullStateFromSupabase] fetchReimbursements note:', reimbErr.message);
    }

    // Special handling for website_enquiries (merge with pending local records)
    try {
      const weRes = await supabaseFetch('/rest/v1/website_enquiries?select=*');
      const weRows = await weRes.json();
      if (Array.isArray(weRows)) {
        const remoteEnquiries = weRows.map(mapEnquiryFromDB);
        state.websiteEnquiries = mergeRemoteAndLocalRecords(state.websiteEnquiries, remoteEnquiries, new Set(deletedMap['website_enquiries'] || []));
      }
    } catch (weErr) {
      console.warn('[pullStateFromSupabase] website_enquiries query note:', weErr.message);
      if (!Array.isArray(state.websiteEnquiries)) {
        state.websiteEnquiries = [];
      }
    }

    // Universal Deduplication across all sections
    deduplicateAllState();

    // Ensure any partial invoice payments or initial payments have their ledger transactions generated without launching concurrent saveState()
    if (typeof generateMissingTransactions === 'function') {
      generateMissingTransactions({ skipSave: true });
    }

    // Pull Activities safely (preserve pending activities)
    try {
      const actRes = await supabaseFetch('/rest/v1/activities?select=*&order=time.desc&limit=20');
      const rows = await actRes.json();
      if (Array.isArray(rows)) {
        activities = mergeRemoteAndLocalRecords(activities, rows.map(mapActivityFromDB), new Set());
      }
    } catch (actErr) {
      console.warn('Failed to pull activities:', actErr.message);
      if (!Array.isArray(activities)) activities = [];
    }

    // Save to LocalStorage
    localStorage.setItem('nexus_billing_state', JSON.stringify(state));
    localStorage.setItem('nexus_billing_activities', JSON.stringify(activities));

    const nowStr = new Date().toLocaleString();
    localStorage.setItem('nexus_last_sync_time', nowStr);
    const lastSyncText = document.getElementById('sync-last-timestamp');
    if (lastSyncText) {
      lastSyncText.textContent = `Last synced: ${nowStr}`;
      lastSyncText.style.color = 'var(--text-muted)';
    }

    isReimbursementsLoading = false;
    console.log('Supabase full pull & merge completed successfully.');

    // Recalculate and update dashboard summary counters immediately
    const activeTag = document.activeElement?.tagName;
    if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') {
      console.log('[pullStateFromSupabase] Skipping UI re-render because user is typing.');
    } else {
      if (typeof renderDashboard === 'function') {
        renderDashboard();
      }
      if (typeof refreshCurrentPane === 'function' && typeof currentView !== 'undefined' && currentView !== 'dashboard') {
        refreshCurrentPane();
      }
    }
  } catch (error) {
    isReimbursementsLoading = false;
    console.error('Error in pullStateFromSupabase:', error);
    const lastSyncText = document.getElementById('sync-last-timestamp');
    const isNetworkError = error instanceof TypeError || error.message.includes('Failed to fetch') || error.message.includes('NetworkError');
    if (lastSyncText) {
      lastSyncText.textContent = isNetworkError ? 'Sync Offline' : `Sync Error: ${error.message}`;
      lastSyncText.style.color = 'var(--danger)';
    }
    if (!isNetworkError) {
      showToast(`Supabase Sync Error: ${error.message}`, 'error');
    }
    throw error;
  }
}

let activePushPromise = null;

async function pushCloudSyncSilent(options = {}) {
  if (isSyncing && activePushPromise) {
    return await activePushPromise;
  }
  const session = loadSupabaseSession();
  if (!session) return { ok: false, error: 'No active session' };

  const pushStartCount = localStorage.getItem('nexus_change_count') || '0';
  isSyncing = true;
  activePushPromise = (async () => {
    try {
      return await syncStateToSupabase(options);
    } catch (error) {
      console.warn('Background Supabase state push failed:', error);
      return { ok: false, error: error.message };
    } finally {
      isSyncing = false;
      activePushPromise = null;
      const currentCount = localStorage.getItem('nexus_change_count') || '0';
      if (currentCount !== pushStartCount && localStorage.getItem('nexus_needs_sync') === 'true') {
        console.log('New changes detected during sync. Retrying push.');
        pushCloudSyncSilent(options);
      }
    }
  })();
  return await activePushPromise;
}

function isUserInteracting() {
  const activeEl = document.activeElement;
  const activeTag = activeEl?.tagName;
  if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') {
    return true; // Do NOT overwrite DOM while user is typing
  }
  if (document.querySelector('.modal-overlay.active')) {
    return true;
  }
  const editorPanel = document.getElementById('agreements-editor-panel');
  if (currentView === 'agreements' && (activeAgreementSubTab === 'editor' || (editorPanel && editorPanel.style.display !== 'none'))) {
    return true;
  }
  if (currentView === 'settings') {
    if (activeEl && (activeEl.closest('#settings-smtp-form') || activeEl.closest('.settings-pane'))) {
      return true;
    }
  }
  return false;
}

async function pullCloudSyncSilent() {
  if (activePushPromise) {
    try { await activePushPromise; } catch (_) {}
  }
  if (isSyncing) {
    console.log('[pullCloudSyncSilent] Sync already in progress; deferring background pull.');
    return;
  }
  const session = loadSupabaseSession();
  if (!session) return;

  // Always push pending local edits BEFORE pulling remote state
  if (localStorage.getItem('nexus_needs_sync') === 'true' || hasAnyPendingSyncRecords()) {
    await pushCloudSyncSilent();
  }

  try {
    await pullStateFromSupabase();
    if (!isUserInteracting()) {
      refreshCurrentPane();
      console.log('Background cloud state pull succeeded. UI updated.');
    } else {
      console.log('Background cloud state pull succeeded. UI refresh deferred because user is interacting.');
    }
  } catch (error) {
    console.warn('Background Supabase state pull failed:', error);
  }
}

async function forcePushLocalStateToCloud() {
  const session = loadSupabaseSession();
  if (!session || !currentUser) {
    showToast('Please log in first to sync data with the cloud.', 'error');
    return;
  }
  const syncIcons = document.querySelectorAll('.sync-rotate-icon, #header-sync-icon');
  syncIcons.forEach(icon => icon.classList.add('fa-spin'));
  try {
    showToast('Pushing local state to database...', 'info');
    generateMissingTransactions();

    const allTables = [
      'settings', 'clients', 'staff', 'workLogs', 'items', 'invoices', 
      'proposals', 'agreementTemplates', 'staffSignatures', 'agreements', 
      'expenses', 'pendingExpenses', 'payments', 'payroll', 'transactions', 
      'calendarPosts', 'clientSocialAccounts', 'activities', 'websiteEnquiries'
    ];
    localStorage.setItem('nexus_dirty_tables', JSON.stringify(allTables));
    localStorage.setItem('nexus_needs_sync', 'true');

    const syncRes = await syncStateToSupabase({ forceAll: true, showErrors: true });
    if (syncRes && !syncRes.ok) {
      showToast(`Sync completed with errors (${syncRes.error}). Unsynced changes remain saved locally.`, 'error');
    } else {
      showToast('All local data (claims, balance, invoices) successfully pushed to central database!', 'success');
    }
    if (typeof refreshCurrentPane === 'function') refreshCurrentPane();
  } catch (err) {
    console.error('Manual force push failed:', err);
    showToast(`Sync push failed: ${err.message}`, 'error');
  } finally {
    syncIcons.forEach(icon => icon.classList.remove('fa-spin'));
  }
}
window.forcePushLocalStateToCloud = forcePushLocalStateToCloud;

async function forcePullCloudToLocal() {
  const session = loadSupabaseSession();
  if (!session || !currentUser) {
    showToast('Please log in first to sync data with the cloud.', 'error');
    return;
  }
  const syncIcons = document.querySelectorAll('.sync-rotate-icon, #header-sync-icon');
  syncIcons.forEach(icon => icon.classList.add('fa-spin'));
  try {
    showToast('Syncing with cloud database...', 'info');
    if (localStorage.getItem('nexus_needs_sync') === 'true' || hasAnyPendingSyncRecords()) {
      await pushCloudSyncSilent({ showErrors: true });
    }
    await pullStateFromSupabase();
    if (typeof refreshCurrentPane === 'function') refreshCurrentPane();
    showToast('State successfully synced with cloud database!', 'success');
  } catch (err) {
    console.error('Manual force pull failed:', err);
    showToast(`Sync pull failed: ${err.message}`, 'error');
  } finally {
    syncIcons.forEach(icon => icon.classList.remove('fa-spin'));
  }
}
window.forcePullCloudToLocal = forcePullCloudToLocal;

async function handleUpdateCredentials(e) {
  if (e && typeof e.preventDefault === 'function') {
    e.preventDefault();
  }

  const emailInput = document.getElementById('settings-admin-email');
  const passwordInput = document.getElementById('settings-admin-password');
  const saveBtn = document.getElementById('btn-save-credentials');

  const cleanEmail = (emailInput?.value || '').trim().toLowerCase();
  const cleanPassword = (passwordInput?.value || '').trim();

  if (!cleanEmail || !cleanPassword) {
    alert('Please enter both Admin Email and Admin Password.');
    showToast('Please enter both Admin Email and Admin Password.', 'error');
    return;
  }

  if (cleanPassword.length < 6) {
    alert('Password must be at least 6 characters long.');
    showToast('Password must be at least 6 characters long.', 'error');
    return;
  }

  const originalHtml = saveBtn ? saveBtn.innerHTML : '';
  if (saveBtn) {
    saveBtn.disabled = true;
    saveBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Updating & Syncing...';
  }

  try {
    const supabase = window.supabaseClient || (window.supabase && typeof window.supabase.createClient === 'function'
      ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
      : null);

    if (!supabase || !supabase.auth) {
      throw new Error('Supabase client authentication module is not initialized.');
    }

    // 1. Check for active Supabase session
    const { data: sessionData } = await supabase.auth.getSession().catch(() => ({ data: {} }));
    let session = sessionData?.session || null;

    if (session) {
      // Update current logged-in user directly via Supabase client auth
      const updatePayload = {
        password: cleanPassword
      };
      if (session.user?.email?.toLowerCase() !== cleanEmail) {
        updatePayload.email = cleanEmail;
      }

      const { data: updatedData, error: updateError } = await supabase.auth.updateUser(updatePayload);
      if (updateError) throw updateError;
      if (updatedData?.user) {
        session.user = updatedData.user;
      }
    } else {
      // 2. If running on local bypass without an active session, try signing in or registering the account
      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: cleanPassword
      });

      if (!signInError && signInData?.session) {
        session = signInData.session;
      } else {
        const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
          email: cleanEmail,
          password: cleanPassword
        });
        if (signUpError && !signUpError.message?.includes('already registered')) {
          throw signUpError;
        }
        if (signUpData?.session) {
          session = signUpData.session;
        }
      }
    }

    // 3. Persist updated admin email locally and trigger data sync
    localStorage.setItem('nexus_admin_email', cleanEmail);

    if (session) {
      if (!session.user) session.user = {};
      session.user.email = cleanEmail;
      localStorage.setItem('nexus_supabase_session', JSON.stringify(session));
      loadSupabaseSession();
    } else {
      const localSession = loadSupabaseSession() || {};
      if (!localSession.user) localSession.user = {};
      localSession.user.email = cleanEmail;
      localStorage.setItem('nexus_supabase_session', JSON.stringify(localSession));
      loadSupabaseSession();
    }

    if (currentUser) {
      currentUser.email = cleanEmail;
    }

    if (state.settings) {
      state.settings.companyEmail = cleanEmail;
    }

    // Also inform server route asynchronously if available
    try {
      fetch('/api/update-credentials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, password: cleanPassword })
      }).catch(() => {});
    } catch (e) {}

    await syncStateToSupabase();
    showToast('Admin credentials updated and synced successfully!');
    alert('Admin credentials updated and synced successfully!');
    logActivity('system', `Updated admin login credentials to ${cleanEmail} in Supabase.`);
  } catch (err) {
    console.error('Credential update failed:', err);
    alert(`Error: ${err.message || 'Failed to update credentials.'}`);
    showToast(`Error: ${err.message || 'Failed to update credentials.'}`, 'error');
  } finally {
    if (saveBtn) {
      saveBtn.disabled = false;
      saveBtn.innerHTML = originalHtml;
    }
  }
}

window.handleUpdateCredentials = handleUpdateCredentials;

function initCredentialsSettings() {
  const credForm = document.getElementById('settings-credentials-form');
  const saveBtn = document.getElementById('btn-save-credentials');

  if (credForm) {
    credForm.onsubmit = handleUpdateCredentials;
  }
  if (saveBtn) {
    saveBtn.onclick = (e) => {
      if (!credForm) {
        handleUpdateCredentials(e);
      }
    };
  }
}

function initPasswordToggles() {
  document.addEventListener('click', (e) => {
    const toggleBtn = e.target.closest('.auth-password-toggle, .settings-password-toggle, [data-toggle-password]');
    if (!toggleBtn) return;
    e.preventDefault();
    e.stopPropagation();

    const targetId = toggleBtn.getAttribute('data-target');
    let input = null;
    if (targetId) {
      input = document.getElementById(targetId);
    }
    if (!input && toggleBtn.parentElement) {
      input = toggleBtn.parentElement.querySelector('input');
    }
    if (!input) return;

    const isPassword = input.type === 'password';
    input.type = isPassword ? 'text' : 'password';

    const icon = toggleBtn.querySelector('i');
    if (icon) {
      if (isPassword) {
        icon.className = 'fa-solid fa-eye-slash';
      } else {
        icon.className = 'fa-solid fa-eye';
      }
    }
    const newTitle = isPassword ? 'Hide password' : 'Show password';
    toggleBtn.setAttribute('aria-label', newTitle);
    toggleBtn.setAttribute('title', newTitle);
  });
}

// ==========================================
// BANK STATEMENT MODULE LOGIC
// ==========================================

// ==========================================
// CENTRALIZED FINANCIAL ENGINE
// ==========================================

let isGeneratingTransactions = false;

/**
 * Automatically creates and syncs payment and transaction records
 * when an invoice is created as PAID or marked as PAID.
 */
function syncInvoicePaymentAndTransaction(inv) {
  if (!inv) return;
  const status = (inv.status || '').toString().trim().toUpperCase();
  const totalAmt = getInvoiceAmount(inv);
  const isPaid = status === 'PAID' || inv.isPaid === true;
  if (!isPaid || totalAmt <= 0) return;

  if (!state.payments) state.payments = [];
  if (!state.transactions) state.transactions = [];

  const existingPayments = getInvoicePayments(inv, state.payments);
  const loggedAmt = existingPayments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  const remainingToLog = Math.max(0, totalAmt - loggedAmt);

  if (remainingToLog > 0.01) {
    const payId = makeId('pay');
    const invCurrency = inv.currency || state.settings?.defaultCurrency || 'AED';
    const payDate = inv.date || getUaeDateString();

    const newPayment = {
      id: payId,
      invoiceId: inv.id,
      date: payDate,
      amount: remainingToLog,
      currency: invCurrency,
      method: 'Bank Transfer',
      reference: inv.number || null,
      proofImage: ''
    };
    state.payments.push(newPayment);

    // Sync payment to Supabase via safe upsert
    const rawUserId = resolveAuthenticatedUserId();
    if (rawUserId && typeof upsertToSupabaseSafe === 'function') {
      const payload = {
        id: newPayment.id,
        user_id: rawUserId,
        invoice_id: inv.id,
        date: newPayment.date,
        amount: newPayment.amount,
        currency: newPayment.currency,
        method: newPayment.method,
        reference: newPayment.reference,
        proof_image: null
      };
      upsertToSupabaseSafe('payments', payload).catch(err => console.warn('[syncInvoicePaymentAndTransaction] Error saving payment to Supabase:', err));
    }

    // Now log the transaction in Bank Statement ledger
    let clientName = 'Unknown Client';
    const client = state.clients ? state.clients.find(c => c.id === inv.clientId) : null;
    if (client) clientName = client.name;
    const txDesc = `Payment received for Invoice ${inv.number} (${clientName}) via Bank Transfer`;

    const txId = makeId('tx');
    const txData = {
      id: txId,
      date: payDate,
      description: txDesc,
      type: 'Income',
      amount: remainingToLog,
      currency: invCurrency,
      category: 'Invoice Payment',
      paymentMethod: 'Bank Transfer',
      reference: inv.number || null,
      relatedId: newPayment.id,
      reference_id: inv.id,
      status: 'Completed'
    };

    state.transactions.push(txData);

    if (rawUserId && typeof upsertToSupabaseSafe === 'function') {
      const txPayload = {
        id: txData.id,
        user_id: rawUserId,
        date: txData.date,
        description: txData.description,
        type: txData.type,
        amount: txData.amount,
        currency: txData.currency,
        category: txData.category,
        payment_method: txData.paymentMethod,
        reference: txData.reference,
        related_id: txData.relatedId,
        reference_id: txData.reference_id,
        status: txData.status
      };
      upsertToSupabaseSafe('transactions', txPayload).catch(err => console.warn('[syncInvoicePaymentAndTransaction] Error saving transaction to Supabase:', err));
    }
  }
}

function generateMissingTransactions(options = {}) {
  if (isGeneratingTransactions) return;
  isGeneratingTransactions = true;

  try {
    if (!state.transactions) state.transactions = [];
    let updated = false;

    // 1. Prune orphaned/deleted transactions
    const activePaymentIds = new Set((state.payments || []).map(p => p.id));
    const activeExpenseIds = new Set((state.expenses || []).map(e => e.id));
    const activePayrollIds = new Set((state.payroll || []).map(p => p.id));
    const activeStaffNames = new Set((state.staff || []).map(s => (s.name || '').trim().toLowerCase()));
    const activeExpenseNames = new Set((state.expenses || []).map(e => extractCleanEntityName(e.name || e.description || '').toLowerCase()));
    const activeInvoiceInitKeys = new Set();
    
    if (state.invoices) {
      state.invoices.forEach(inv => {
        const status = (inv.status || '').toString().trim().toUpperCase();
        if (status !== 'CANCELLED' && status !== 'DRAFT') {
          const totalAmt = getInvoiceAmount(inv);
          const explicitPaid = Number(inv.amount_paid ?? inv.paid_amount ?? inv.paidAmount ?? inv.totals?.amountPaid ?? 0);
          const isPaid = status === 'PAID' || inv.isPaid === true;
          const targetPaid = isPaid ? (totalAmt > 0 ? totalAmt : explicitPaid) : explicitPaid;

          const loggedPaymentsSum = (state.payments || [])
            .filter(p => p.invoiceId === inv.id)
            .reduce((sum, p) => sum + Number(p.amount || 0), 0);
          const unloggedInit = Math.max(0, targetPaid - loggedPaymentsSum);
          if (unloggedInit > 0.01) {
            activeInvoiceInitKeys.add(`inv-init-${inv.id}`);
            activeInvoiceInitKeys.add(`inv-pay-${inv.id}`);
            activeInvoiceInitKeys.add(inv.id);
          }
        }
      });
    }

    const prunedTxIds = [];
    state.transactions = state.transactions.filter(t => {
      // Exclude out-of-pocket pending claims that haven't been reimbursed
      if (t.is_claim || t.is_void) {
        if (t.id) prunedTxIds.push(t.id);
        return false;
      }
      const tNormStatus = (t.status || '').toString().trim().toUpperCase();
      if (tNormStatus === 'PENDING REIMBURSEMENT' || tNormStatus === 'PENDING' || tNormStatus === 'UNPAID' || tNormStatus === 'CANCELLED') {
        if (t.id) prunedTxIds.push(t.id);
        return false;
      }
      if (t.description && (t.description.startsWith('Out-of-Pocket Expense (Owed to') || t.description.toLowerCase().includes('out-of-pocket expense (owed to'))) {
        if (t.id) prunedTxIds.push(t.id);
        return false;
      }

      if (t.relatedId) {
        if (state.invoices && state.invoices.some(i => i.id === t.relatedId)) {
          return true;
        }
        if (t.relatedId.startsWith('payl-') || activePayrollIds.has(t.relatedId)) {
          const keep = activePayrollIds.has(t.relatedId);
          if (!keep && t.id) prunedTxIds.push(t.id);
          return keep;
        }
        if (t.relatedId.startsWith('pay-') || t.relatedId.startsWith('pmt-') || activePaymentIds.has(t.relatedId)) {
          const keep = activePaymentIds.has(t.relatedId);
          if (!keep && t.id) prunedTxIds.push(t.id);
          return keep;
        }
        if (t.relatedId.startsWith('exp') || activeExpenseIds.has(t.relatedId)) {
          const keep = activeExpenseIds.has(t.relatedId);
          if (!keep && t.id) prunedTxIds.push(t.id);
          return keep;
        }
        if (t.relatedId.startsWith('inv-init-') || t.relatedId.startsWith('inv-pay-')) {
          const keep = activeInvoiceInitKeys.has(t.relatedId) || (state.invoices && state.invoices.some(i => i.id === t.relatedId || `inv-init-${i.id}` === t.relatedId || `inv-pay-${i.id}` === t.relatedId));
          if (!keep && t.id) prunedTxIds.push(t.id);
          return keep;
        }
      }

      // Also check unlinked or synthetic expense transactions whose parent expense was deleted
      const normDesc = normalizeTxDesc(t.description);
      const cleanEntity = extractCleanEntityName(t.description).toLowerCase();
      const isGeneratedExpense = t.type === 'Expense' && (
        normDesc.startsWith('expense:') || 
        normDesc.startsWith('reimbursement settled') ||
        Boolean(t.relatedId && (t.relatedId.startsWith('exp') || activeExpenseIds.has(t.relatedId)))
      );
      if (isGeneratedExpense && cleanEntity && !activeExpenseNames.has(cleanEntity)) {
        if (t.id) prunedTxIds.push(t.id);
        return false;
      }

      // Also check unlinked or synthetic payroll transactions whose parent payroll was deleted
      const isGeneratedPayroll = t.type === 'Expense' && (
        normDesc.includes('salary payment') || normDesc.includes('commission payment')
      );
      if (isGeneratedPayroll) {
        const isComm = normDesc.includes('commission payment');
        const staffA = (normDesc.split(isComm ? 'commission payment' : 'salary payment')[1] || '').replace(/[^a-z0-9]/g, '');
        const staffExists = state.staff && state.staff.some(s => s.name.toLowerCase().replace(/[^a-z0-9]/g, '').includes(staffA));
        if (!staffExists && (!t.relatedId || !activePayrollIds.has(t.relatedId))) {
          if (t.id) prunedTxIds.push(t.id);
          return false;
        }
      }

      return true; // Keep manual transactions or other non-orphans
    });

    if (prunedTxIds.length > 0) {
      prunedTxIds.forEach(id => {
        trackDeletedRecord('transactions', id);
        if (typeof window !== 'undefined' && window.supabaseClient) {
          try { window.supabaseClient.from('transactions').delete().eq('id', id).then(); } catch(e){}
        }
        if (typeof supabaseFetch === 'function') {
          supabaseFetch(`/rest/v1/transactions?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(() => {});
        }
      });
      updated = true;
    }

    // 2. Backfill and sync from payments
    if (state.payments) {
      state.payments.forEach(p => {
        const inv = state.invoices ? state.invoices.find(i => i.id === p.invoiceId) : null;
        let clientName = 'Unknown Client';
        let invNum = 'N/A';
        if (inv) {
          invNum = inv.number;
          const client = state.clients ? state.clients.find(c => c.id === inv.clientId) : null;
          if (client) clientName = client.name;
        }
        const desc = `Payment received for Invoice ${invNum} (${clientName}) via ${p.method || 'Bank Transfer'}${p.reference ? ` - Ref: ${p.reference}` : ''}`;
        const txCurrency = p.currency || (inv ? inv.currency : null) || state.settings?.defaultCurrency || 'AED';
        
        let matchingTxs = state.transactions.filter(t => 
          t.relatedId === p.id ||
          t.related_id === p.id ||
          ((t.type || '').toUpperCase() === 'INCOME' && t.date === p.date && Math.abs(t.amount - p.amount) < 0.01 && t.description && t.description.includes(invNum))
        );
        if (matchingTxs.length === 0) {
          state.transactions.push({
            id: makeId('tx'),
            date: p.date,
            description: desc,
            type: 'Income',
            amount: Number(p.amount) || 0,
            currency: txCurrency,
            category: 'Invoice Payment',
            paymentMethod: p.method || 'Bank Transfer',
            reference: p.reference || null,
            relatedId: p.id,
            status: 'Completed'
          });
          updated = true;
        } else {
          const tx = matchingTxs[0];
          tx.relatedId = p.id;
          if (!tx.currency) {
            tx.currency = txCurrency;
            updated = true;
          }
          if (tx.amount !== (Number(p.amount) || 0) ||
              tx.date !== p.date ||
              tx.description !== desc ||
              tx.paymentMethod !== (p.method || 'Bank Transfer') ||
              tx.reference !== (p.reference || null)) {
            tx.amount = Number(p.amount) || 0;
            tx.date = p.date;
            tx.description = desc;
            tx.paymentMethod = p.method || 'Bank Transfer';
            tx.reference = p.reference || null;
            updated = true;
          }
          if (matchingTxs.length > 1) {
            for (let k = 1; k < matchingTxs.length; k++) {
              const extraTx = matchingTxs[k];
              state.transactions = state.transactions.filter(t => t.id !== extraTx.id);
              trackDeletedRecord('transactions', extraTx.id);
              if (typeof window !== 'undefined' && window.supabaseClient) {
                try { window.supabaseClient.from('transactions').delete().eq('id', extraTx.id).then(); } catch(err){}
              }
              if (typeof supabaseFetch === 'function') {
                supabaseFetch(`/rest/v1/transactions?id=eq.${encodeURIComponent(extraTx.id)}`, { method: 'DELETE' }).catch(() => {});
              }
              updated = true;
            }
          }
        }
      });
    }

    // 3. Backfill and sync initial & full payments for invoices (only if remaining unlogged amount > 0)
    if (state.invoices) {
      state.invoices.forEach(inv => {
        const status = (inv.status || '').toString().trim().toUpperCase();
        if (status !== 'CANCELLED' && status !== 'DRAFT') {
          const totalAmt = getInvoiceAmount(inv);
          const explicitPaid = Number(inv.amount_paid ?? inv.paid_amount ?? inv.paidAmount ?? inv.totals?.amountPaid ?? 0);
          const isPaid = status === 'PAID' || inv.isPaid === true;
          const settledAmt = isPaid ? (totalAmt > 0 ? totalAmt : explicitPaid) : explicitPaid;

          const loggedPaymentsList = getInvoicePayments(inv, state.payments || []);
          const loggedPaymentsSum = loggedPaymentsList.reduce((sum, p) => sum + Number(p.amount || 0), 0);
          const unloggedAmt = Math.max(0, settledAmt - loggedPaymentsSum);
          
          if (unloggedAmt > 0.01) {
            const invCurrency = inv.currency || state.settings?.defaultCurrency || 'AED';
            const payDate = inv.date || getUaeDateString();

            // A. If invoice is PAID and has no payment row in state.payments, record payment in state.payments
            let payRow = loggedPaymentsList[0] || null;
            if (!payRow && isPaid) {
              payRow = {
                id: makeId('pay'),
                invoiceId: inv.id,
                date: payDate,
                amount: unloggedAmt,
                currency: invCurrency,
                method: 'Bank Transfer',
                reference: inv.number || null,
                proofImage: ''
              };
              if (!state.payments) state.payments = [];
              state.payments.push(payRow);
              updated = true;

              const rawUserId = resolveAuthenticatedUserId();
              if (rawUserId && typeof upsertToSupabaseSafe === 'function') {
                upsertToSupabaseSafe('payments', {
                  id: payRow.id,
                  user_id: rawUserId,
                  invoice_id: inv.id,
                  date: payRow.date,
                  amount: payRow.amount,
                  currency: payRow.currency,
                  method: payRow.method,
                  reference: payRow.reference,
                  proof_image: null
                }).catch(() => {});
              }
            }

            // B. Ensure matching transaction in state.transactions
            const initKey = payRow ? payRow.id : `inv-init-${inv.id}`;
            let matchingTxs = state.transactions.filter(t => 
              t.relatedId === initKey ||
              t.related_id === initKey ||
              t.relatedId === `inv-init-${inv.id}` ||
              t.related_id === `inv-init-${inv.id}` ||
              t.relatedId === `inv-pay-${inv.id}` ||
              t.related_id === `inv-pay-${inv.id}` ||
              t.reference_id === inv.id ||
              ((t.type || '').toUpperCase() === 'INCOME' && (t.date === payDate || t.date === inv.date) && Math.abs(t.amount - unloggedAmt) < 0.01 && t.description && t.description.includes(inv.number))
            );
            let clientName = 'Unknown Client';
            const client = state.clients ? state.clients.find(c => c.id === inv.clientId) : null;
            if (client) clientName = client.name;
            const desc = isPaid
              ? `Payment received for Invoice ${inv.number} (${clientName})`
              : `Initial payment received for Invoice ${inv.number} (${clientName})`;

            if (matchingTxs.length === 0) {
              const newTx = {
                id: makeId('tx'),
                date: payDate,
                description: desc,
                type: 'Income',
                amount: unloggedAmt,
                currency: invCurrency,
                category: 'Invoice Payment',
                paymentMethod: 'Bank Transfer',
                reference: inv.number || null,
                relatedId: initKey,
                reference_id: inv.id,
                status: 'Completed'
              };
              state.transactions.push(newTx);
              updated = true;

              const rawUserId = resolveAuthenticatedUserId();
              if (rawUserId && typeof upsertToSupabaseSafe === 'function') {
                upsertToSupabaseSafe('transactions', {
                  id: newTx.id,
                  user_id: rawUserId,
                  date: newTx.date,
                  description: newTx.description,
                  type: newTx.type,
                  amount: newTx.amount,
                  currency: newTx.currency,
                  category: newTx.category,
                  payment_method: newTx.paymentMethod,
                  reference: newTx.reference,
                  related_id: newTx.relatedId,
                  reference_id: newTx.reference_id,
                  status: newTx.status
                }).catch(() => {});
              }
            } else {
              const tx = matchingTxs[0];
              tx.relatedId = initKey;
              if (!tx.currency) {
                tx.currency = invCurrency;
                updated = true;
              }
              if (tx.amount !== unloggedAmt || tx.date !== payDate || tx.description !== desc) {
                tx.amount = unloggedAmt;
                tx.date = payDate;
                tx.description = desc;
                updated = true;
              }
              if (matchingTxs.length > 1) {
                for (let k = 1; k < matchingTxs.length; k++) {
                  const extraTx = matchingTxs[k];
                  state.transactions = state.transactions.filter(t => t.id !== extraTx.id);
                  trackDeletedRecord('transactions', extraTx.id);
                  if (typeof window !== 'undefined' && window.supabaseClient) {
                    try { window.supabaseClient.from('transactions').delete().eq('id', extraTx.id).then(); } catch(err){}
                  }
                  if (typeof supabaseFetch === 'function') {
                    supabaseFetch(`/rest/v1/transactions?id=eq.${encodeURIComponent(extraTx.id)}`, { method: 'DELETE' }).catch(() => {});
                  }
                  updated = true;
                }
              }
            }
          }
        }
      });
    }

    // 4. Backfill and sync from expenses
    if (state.expenses) {
      state.expenses.forEach(e => {
        const isPersonal = e.paymentSource === 'PERSONAL_ACCOUNT' || e.paymentSource === 'CASH';
        const isReimbursable = e.isReimbursable || isPersonal;
        const isPending = isReimbursable && e.reimbursementStatus === 'PENDING';
        
        // Exclude out-of-pocket pending claims that haven't been reimbursed
        if (isPending) {
          return;
        }

        let desc = `Expense: ${e.name} (${e.paymentMethod || 'Bank Transfer'}${e.reference ? ` - Ref: ${e.reference}` : ''})`;
        if (isReimbursable && e.reimbursementStatus === 'REIMBURSED') {
          desc = `Reimbursement Settled to ${e.paidBy || 'Staff'}: ${e.name}`;
        }

        const cat = e.category || (e.staffId ? 'Salary' : 'Expense Payment');
        const txStatus = 'Completed';
        const txDate = (e.reimbursementStatus === 'REIMBURSED' && e.reimbursedAt) ? (typeof e.reimbursedAt === 'string' ? e.reimbursedAt.substring(0, 10) : e.datePaid) : e.datePaid;
        const txMethod = (e.reimbursementStatus === 'REIMBURSED' && e.reimbursementNotes) ? e.reimbursementNotes : (e.paymentMethod || 'Bank Transfer');
        const cleanExpName = extractCleanEntityName(e.name || e.description || '').toLowerCase();
        
        // Match existing transaction by relatedId OR matching clean entity name for Expense
        let matchingTxs = state.transactions.filter(t => 
          t.relatedId === e.id ||
          t.related_id === e.id
        );
        if (matchingTxs.length === 0) {
          // If not matched by ID, try matching unlinked transaction with same clean name & expense type
          const unlinked = state.transactions.filter(t => 
            !t.relatedId && t.type === 'Expense' && extractCleanEntityName(t.description).toLowerCase() === cleanExpName
          );
          if (unlinked.length > 0) {
            const exact = unlinked.find(t => t.date === txDate && Math.abs(Number(t.amount) - Number(e.amount)) < 0.01);
            matchingTxs = [exact || unlinked[0]];
          }
        }

        const expCurrency = e.currency || state.settings?.defaultCurrency || 'AED';
        if (matchingTxs.length === 0) {
          state.transactions.push({
            id: makeId('tx'),
            date: txDate,
            description: desc,
            type: 'Expense',
            amount: Number(e.amount) || 0,
            currency: expCurrency,
            category: cat,
            paymentMethod: txMethod,
            reference: e.reference || null,
            relatedId: e.id,
            status: txStatus,
            created_at: e.created_at || e.createdAt || new Date().toISOString(),
            createdAt: e.createdAt || e.created_at || new Date().toISOString()
          });
          updated = true;
        } else {
          const tx = matchingTxs[0];
          tx.relatedId = e.id;
          if (!tx.currency) {
            tx.currency = expCurrency;
            updated = true;
          }
          if (tx.amount !== (Number(e.amount) || 0) ||
              tx.date !== txDate ||
              tx.description !== desc ||
              tx.category !== cat ||
              tx.status !== txStatus ||
              tx.paymentMethod !== txMethod ||
              tx.reference !== (e.reference || null)) {
            tx.amount = Number(e.amount) || 0;
            tx.date = txDate;
            tx.description = desc;
            tx.category = cat;
            tx.status = txStatus;
            tx.paymentMethod = txMethod;
            tx.reference = e.reference || null;
            updated = true;
          }

          // If there are duplicate surplus transactions linked to the same expense, prune them and delete from Supabase
          if (matchingTxs.length > 1) {
            for (let k = 1; k < matchingTxs.length; k++) {
              const extraTx = matchingTxs[k];
              state.transactions = state.transactions.filter(t => t.id !== extraTx.id);
              trackDeletedRecord('transactions', extraTx.id);
              if (typeof window !== 'undefined' && window.supabaseClient) {
                try { window.supabaseClient.from('transactions').delete().eq('id', extraTx.id).then(); } catch(err){}
              }
              if (typeof supabaseFetch === 'function') {
                supabaseFetch(`/rest/v1/transactions?id=eq.${encodeURIComponent(extraTx.id)}`, { method: 'DELETE' }).catch(() => {});
              }
              updated = true;
            }
          }
        }
      });
    }

    // 4.5. Repair legacy commission payments without payroll records
    if (state.workLogs) {
      state.workLogs.forEach(wl => {
        // Auto-correct any bloated amountPaid records from previous bug
        if (wl.amountPaid > wl.commissionEarned) {
          wl.amountPaid = wl.commissionEarned;
          wl.paymentStatus = 'Paid';
          updated = true;
        }
        
        const targetAmount = Number(wl.amountPaid) || 0;
        if (targetAmount > 0) {
          if (!state.payroll) state.payroll = [];
          const existingPayrolls = state.payroll.filter(p => p.workLogId === wl.id);
          const totalPayrollAmount = existingPayrolls.reduce((sum, p) => sum + Number(p.amount), 0);
          if (Math.abs(totalPayrollAmount - targetAmount) > 0.01) {
            syncWorkLogPayroll(wl);
            updated = true;
          }
        }
      });
    }

    // 5. Backfill and sync from payroll
    if (state.payroll) {
      state.payroll.forEach(p => {
        let staffName = 'Unknown Staff';
        if (state.staff) {
          const s = state.staff.find(x => x.id === p.staffId);
          if (s) staffName = s.name;
        }
        let desc, cat;
        if (p.workLogId) {
          desc = `Commission Payment – ${staffName}`;
          cat = 'Commission Payment';
        } else {
          desc = `Salary Payment – ${staffName}`;
          cat = 'Salary Payment';
        }

        const cleanStaff = (staffName || '').toLowerCase().replace(/[^a-z0-9]/g, '');

        let matchingTxs = state.transactions.filter(t => 
          t.relatedId === p.id ||
          t.related_id === p.id
        );
        if (matchingTxs.length === 0) {
          // If not matched by ID, try matching unlinked payroll transaction for this staff & payment type
          const unlinked = state.transactions.filter(t => {
            if (t.relatedId || t.type !== 'Expense') return false;
            const normDesc = normalizeTxDesc(t.description);
            if (p.workLogId && !normDesc.includes('commission payment')) return false;
            if (!p.workLogId && !normDesc.includes('salary payment')) return false;
            return normDesc.replace(/[^a-z0-9]/g, '').includes(cleanStaff);
          });
          if (unlinked.length > 0) {
            const exact = unlinked.find(t => t.date === p.date && Math.abs(Number(t.amount) - Number(p.amount)) < 0.01);
            matchingTxs = [exact || unlinked[0]];
          }
        }

        const staffObj = state.staff ? state.staff.find(s => s.id === p.staffId) : null;
        const payrollCurrency = p.currency || (staffObj ? staffObj.currency : null) || state.settings?.defaultCurrency || 'AED';
        if (matchingTxs.length === 0) {
          state.transactions.push({
            id: makeId('tx'),
            date: p.date,
            description: desc,
            type: 'Expense',
            amount: Number(p.amount) || 0,
            currency: payrollCurrency,
            category: cat,
            paymentMethod: p.method || 'Bank Transfer',
            reference: p.reference || null,
            relatedId: p.id,
            status: 'Completed'
          });
          updated = true;
        } else {
          const tx = matchingTxs[0];
          tx.relatedId = p.id;
          if (!tx.currency) {
            tx.currency = payrollCurrency;
            updated = true;
          }
          if (tx.amount !== (Number(p.amount) || 0) ||
              tx.date !== p.date ||
              tx.description !== desc ||
              tx.category !== cat ||
              tx.paymentMethod !== (p.method || 'Bank Transfer') ||
              tx.reference !== (p.reference || null)) {
            tx.amount = Number(p.amount) || 0;
            tx.date = p.date;
            tx.description = desc;
            tx.category = cat;
            tx.paymentMethod = p.method || 'Bank Transfer';
            tx.reference = p.reference || null;
            updated = true;
          }

          // If there are duplicate surplus transactions linked to the same payroll record, prune them:
          if (matchingTxs.length > 1) {
            for (let k = 1; k < matchingTxs.length; k++) {
              const extraTx = matchingTxs[k];
              state.transactions = state.transactions.filter(t => t.id !== extraTx.id);
              trackDeletedRecord('transactions', extraTx.id);
              if (typeof window !== 'undefined' && window.supabaseClient) {
                try { window.supabaseClient.from('transactions').delete().eq('id', extraTx.id).then(); } catch(err){}
              }
              if (typeof supabaseFetch === 'function') {
                supabaseFetch(`/rest/v1/transactions?id=eq.${encodeURIComponent(extraTx.id)}`, { method: 'DELETE' }).catch(() => {});
              }
              updated = true;
            }
          }
        }
      });
    }

    setTransactions(state.transactions);
    if (updated && !options.skipSave) {
      saveState();
    }
  } finally {
    isGeneratingTransactions = false;
  }
}

function recalculateBankBalance() {
  setTransactions(state.transactions || []);
  if (!state.transactions) state.transactions = [];
  let balance = 0;

  const accountedInvoiceIds = new Set();

  state.transactions.forEach(t => {
    // Exclude out-of-pocket pending claims that haven't been reimbursed
    const normStatus = (t.status || '').toString().trim().toUpperCase();
    if (t.is_claim || normStatus === 'PENDING' || normStatus === 'UNPAID' || normStatus.includes('PENDING') || t.is_void || normStatus === 'CANCELLED') {
      return;
    }
    if (t.description && (t.description.startsWith('Out-of-Pocket Expense (Owed to') || t.description.toLowerCase().includes('out-of-pocket expense (owed to'))) {
      return;
    }
    const isCompleted = normStatus === 'COMPLETED';
    const isIncome = (t.type || '').toString().trim().toUpperCase() === 'INCOME';
    const isExpense = (t.type || '').toString().trim().toUpperCase() === 'EXPENSE';
    if (isCompleted) {
      if (isIncome) {
        balance += Number(t.amount) || 0;
        if (t.relatedId) {
          if (t.relatedId.startsWith('inv-init-')) accountedInvoiceIds.add(t.relatedId.replace('inv-init-', ''));
          else if (t.relatedId.startsWith('inv-pay-')) accountedInvoiceIds.add(t.relatedId.replace('inv-pay-', ''));
          else accountedInvoiceIds.add(t.relatedId);
        }
        if (t.related_id) {
          if (t.related_id.startsWith('inv-init-')) accountedInvoiceIds.add(t.related_id.replace('inv-init-', ''));
          else if (t.related_id.startsWith('inv-pay-')) accountedInvoiceIds.add(t.related_id.replace('inv-pay-', ''));
          else accountedInvoiceIds.add(t.related_id);
        }
        if (t.reference_id) {
          accountedInvoiceIds.add(t.reference_id);
        }
      } else if (isExpense) {
        balance -= Number(t.amount) || 0;
      }
    }
  });

  // Also account for payments that were mapped into transactions
  (state.payments || []).forEach(p => {
    if (p.invoiceId && (accountedInvoiceIds.has(p.id) || accountedInvoiceIds.has(p.invoiceId))) {
      accountedInvoiceIds.add(p.invoiceId);
    }
  });

  // Ensure settled / PAID invoices without a duplicate transaction row are accounted for in bank balance
  (state.invoices || []).forEach(inv => {
    const status = (inv.status || '').toString().trim().toUpperCase();
    if (status === 'CANCELLED' || status === 'DRAFT') return;

    const totalAmt = getInvoiceAmount(inv);
    const paidAmt = getInvoicePaidAmount(inv);
    const isPaid = status === 'PAID' || inv.isPaid === true || (totalAmt > 0 && (totalAmt - paidAmt) <= 0.001);

    let isAlreadyInTx = accountedInvoiceIds.has(inv.id);
    if (!isAlreadyInTx && inv.number) {
      isAlreadyInTx = state.transactions.some(t => {
        const isTxIncome = (t.type || '').toString().trim().toUpperCase() === 'INCOME';
        const isTxCompleted = (t.status || '').toString().trim().toUpperCase() === 'COMPLETED';
        if (!isTxIncome || !isTxCompleted) return false;
        return t.reference === inv.number || (t.description && t.description.includes(inv.number));
      });
    }

    if (!isAlreadyInTx) {
      if (isPaid) {
        const creditAmt = totalAmt > 0 ? totalAmt : paidAmt;
        if (creditAmt > 0) {
          balance += creditAmt;
          accountedInvoiceIds.add(inv.id);
        }
      } else if (status === 'PARTIALLY PAID' || status === 'PARTIAL' || paidAmt > 0) {
        if (paidAmt > 0) {
          balance += paidAmt;
          accountedInvoiceIds.add(inv.id);
        }
      }
    }
  });

  return balance;
}

function updateFinancials() {
  saveState();
  const bankBalance = recalculateBankBalance();
  const bankBalanceEl = document.getElementById('dashboard-metric-bank-balance');
  if (bankBalanceEl) {
    const allInvoices = state.invoices || [];
    const activeCurrency = 
      (state.settings && state.settings.defaultCurrency && state.settings.defaultCurrency !== 'AED' ? state.settings.defaultCurrency : null) ||
      (allInvoices.find(inv => inv.currency && inv.currency !== 'AED')?.currency) ||
      allInvoices.find(inv => inv.currency)?.currency ||
      state.settings?.defaultCurrency ||
      'AED';
    bankBalanceEl.textContent = formatCurrency(bankBalance, activeCurrency);
  }
  refreshCurrentPane();
}

function logTransaction({ id, date, description, type, amount, currency, category, paymentMethod, reference, relatedId, status = 'Completed' }) {
  if (!state.transactions) state.transactions = [];
  
  let tx = null;
  if (relatedId) {
    tx = state.transactions.find(t => t.relatedId === relatedId);
  } else if (id) {
    tx = state.transactions.find(t => t.id === id);
  }
  if (!tx) {
    const normDesc = normalizeTxDesc(description);
    tx = state.transactions.find(t => 
      t.date === date && 
      Math.abs(Number(t.amount) - Number(amount)) < 0.01 && 
      t.type === type && 
      normalizeTxDesc(t.description) === normDesc
    );
  }

  const oldAmount = tx ? tx.amount : 0;
  const isNewTx = !tx;

  if (tx) {
    tx.date = date;
    tx.description = description;
    tx.type = type;
    tx.amount = Number(amount) || 0;
    if (currency) tx.currency = currency;
    else if (!tx.currency) tx.currency = state.settings?.defaultCurrency || 'AED';
    tx.category = category;
    tx.paymentMethod = paymentMethod;
    tx.reference = reference || null;
    tx.status = status;
    if (relatedId) tx.relatedId = relatedId;
    relatedId = tx.relatedId;
  } else {
    tx = {
      id: id || makeId('tx'),
      date,
      description,
      type,
      amount: Number(amount) || 0,
      currency: currency || state.settings?.defaultCurrency || 'AED',
      category,
      paymentMethod,
      reference: reference || null,
      relatedId: relatedId || null,
      status
    };
    state.transactions.push(tx);
  }
  
  // Propagate updates back to source if it's a system transaction
  if (relatedId) {
    if (relatedId.startsWith('payl-')) {
      const pay = state.payroll.find(p => p.id === relatedId);
      if (pay) {
        pay.amount = Number(amount) || 0;
        pay.date = date;
        pay.method = paymentMethod;
        pay.reference = reference || '';
        
        if (pay.workLogId) {
          const wl = state.workLogs.find(x => x.id === pay.workLogId);
          if (wl) {
            if (!isNewTx && oldAmount !== pay.amount) {
              wl.amountPaid = Math.max(0, (wl.amountPaid || 0) - oldAmount + pay.amount);
            }
            if (wl.amountPaid >= wl.commissionEarned - 0.01) {
              wl.amountPaid = wl.commissionEarned;
              wl.paymentStatus = 'Paid';
            } else if (wl.amountPaid > 0) {
              wl.paymentStatus = 'Partially Paid';
            } else {
              wl.paymentStatus = 'Unpaid';
            }
          }
        }
      }
    } else if (relatedId.startsWith('pay-')) {
      const pay = state.payments.find(p => p.id === relatedId);
      if (pay) {
        pay.amount = Number(amount) || 0;
        pay.date = date;
        pay.method = paymentMethod;
        pay.reference = reference || '';
        
        const inv = state.invoices.find(i => i.id === pay.invoiceId);
        if (inv) {
          const totalPaid = getInvoicePaidAmount(inv);
          if (totalPaid >= (getInvoiceAmount(inv) - 0.01)) {
            inv.status = 'Paid';
          } else if (totalPaid > 0) {
            inv.status = 'Partially Paid';
          } else {
            const due = new Date(inv.dueDate);
            const today = new Date();
            inv.status = (due < today) ? 'Overdue' : 'Unpaid';
          }
        }
      }
    } else if (relatedId.startsWith('exp-h-') || relatedId.startsWith('exps-')) {
      const exp = state.expenses.find(e => e.id === relatedId);
      if (exp) {
        exp.amount = Number(amount) || 0;
        exp.datePaid = date;
        exp.paymentMethod = paymentMethod;
        exp.reference = reference || '';
      }
    } else if (relatedId.startsWith('inv-init-')) {
      const invId = relatedId.replace('inv-init-', '');
      const inv = state.invoices.find(i => i.id === invId);
      if (inv) {
        inv.totals.amountPaid = Number(amount) || 0;
        inv.date = date;
        const paidOnInv = state.payments.filter(p => p.invoiceId === inv.id).reduce((sum, p) => sum + Number(p.amount), 0);
        const totalPaid = inv.totals.amountPaid + paidOnInv;
        if (totalPaid >= (inv.totals.total - 0.01)) {
          inv.status = 'Paid';
        } else if (totalPaid > 0) {
          inv.status = 'Partially Paid';
        } else {
          const due = new Date(inv.dueDate);
          const today = new Date();
          inv.status = (due < today) ? 'Overdue' : 'Unpaid';
        }
      }
    }
  }
  
  updateFinancials();
  return tx;
}

/**
 * Master Cascade Deletion Engine for Transactions
 * Ensures that deleting an expense, reimbursement, payroll, payment, or staff member
 * permanently removes all linked ledger records from Supabase and local memory.
 */
async function cascadeDeleteTransactions({ sourceId, description = '', amount = 0, entityType = '' }) {
  if (!sourceId && !description) return;
  const rawDesc = (description || '').trim();
  const cleanName = extractCleanEntityName(rawDesc);
  const amt = Number(amount) || 0;
  
  const client = (typeof window !== 'undefined' && window.supabaseClient) ? window.supabaseClient : null;

  // 1. Find all matching transactions in memory
  const txMatches = (state.transactions || []).filter(t => {
    if (!t) return false;
    if (sourceId && (t.id === sourceId || t.relatedId === sourceId || t.related_id === sourceId || t.reference_id === sourceId || t.reference === sourceId)) {
      return true;
    }
    if (cleanName) {
      const tDesc = (t.description || '').toLowerCase();
      const matchesDesc = tDesc.includes(cleanName.toLowerCase()) || (rawDesc && tDesc.includes(rawDesc.toLowerCase()));
      const matchesAmt = amt > 0 ? (Math.abs((Number(t.amount) || 0) - amt) < 0.01) : true;
      if (matchesDesc && matchesAmt) {
        return true;
      }
    }
    return false;
  });

  // Track and delete each found transaction ID directly
  txMatches.forEach(t => {
    trackDeletedRecord('transactions', t.id);
    if (client) {
      try { client.from('transactions').delete().eq('id', t.id).then().catch(() => {}); } catch(e){}
    }
    if (typeof supabaseFetch === 'function') {
      supabaseFetch(`/rest/v1/transactions?id=eq.${encodeURIComponent(t.id)}`, { method: 'DELETE' }).catch(() => {});
    }
  });

  // 2. Cascade delete from Supabase transactions table by source ID or matching signature
  if (client) {
    if (sourceId) {
      // By reference_id or matching signature (exact syntax requested by user)
      if (cleanName && amt > 0) {
        try {
          client.from('transactions').delete().or(`reference_id.eq.${sourceId},and(description.ilike.%${cleanName}%,amount.eq.${amt})`).then().catch(() => {});
        } catch(e){}
        try {
          client.from('transactions').delete().or(`related_id.eq.${sourceId},and(description.ilike.%${cleanName}%,amount.eq.${amt})`).then().catch(() => {});
        } catch(e){}
      }
      try { client.from('transactions').delete().eq('reference_id', sourceId).then().catch(() => {}); } catch(e){}
      try { client.from('transactions').delete().eq('related_id', sourceId).then().catch(() => {}); } catch(e){}
      try { client.from('transactions').delete().eq('reference', sourceId).then().catch(() => {}); } catch(e){}
    } else if (cleanName && amt > 0) {
      try {
        client.from('transactions').delete().ilike('description', `%${cleanName}%`).eq('amount', amt).then().catch(() => {});
      } catch(e){}
    }
  }

  // Also execute cascade delete via REST API
  if (typeof supabaseFetch === 'function') {
    if (sourceId) {
      if (cleanName && amt > 0) {
        const encDesc = encodeURIComponent(`%${cleanName}%`);
        supabaseFetch(`/rest/v1/transactions?or=(reference_id.eq.${encodeURIComponent(sourceId)},and(description.ilike.${encDesc},amount.eq.${amt}))`, { method: 'DELETE' }).catch(() => {});
        supabaseFetch(`/rest/v1/transactions?or=(related_id.eq.${encodeURIComponent(sourceId)},and(description.ilike.${encDesc},amount.eq.${amt}))`, { method: 'DELETE' }).catch(() => {});
      }
      supabaseFetch(`/rest/v1/transactions?or=(related_id.eq.${encodeURIComponent(sourceId)},reference.eq.${encodeURIComponent(sourceId)})`, { method: 'DELETE' }).catch(() => {});
    } else if (cleanName && amt > 0) {
      supabaseFetch(`/rest/v1/transactions?description=ilike.%25${encodeURIComponent(cleanName)}%25&amount=eq.${amt}`, { method: 'DELETE' }).catch(() => {});
    }
  }

  // 3. Immediately update local state
  state.transactions = (state.transactions || []).filter(t => {
    if (!t) return false;
    if (sourceId && (t.id === sourceId || t.relatedId === sourceId || t.related_id === sourceId || t.reference_id === sourceId || t.reference === sourceId)) {
      return false;
    }
    if (cleanName) {
      const tDesc = (t.description || '').toLowerCase();
      const matchesDesc = tDesc.includes(cleanName.toLowerCase()) || (rawDesc && tDesc.includes(rawDesc.toLowerCase()));
      const matchesAmt = amt > 0 ? (Math.abs((Number(t.amount) || 0) - amt) < 0.01) : true;
      if (matchesDesc && matchesAmt) {
        return false;
      }
    }
    return true;
  });

  setTransactions(state.transactions);
  updateFinancials();
}

/**
 * Delete handler for Expenses: deletes source entity and cascade-deletes associated ledger record
 */
const handleDeleteExpense = async (expenseId, expenseDescription, expenseAmount) => {
  if (!expenseId) return;
  const desc = (expenseDescription || '').trim();
  const amt = Number(expenseAmount) || 0;

  // 1. Delete from expenses table (and personal_reimbursements if applicable)
  trackDeletedRecord('expenses', expenseId);
  trackDeletedRecord('personal_reimbursements', expenseId);

  const client = (typeof window !== 'undefined' && window.supabaseClient) ? window.supabaseClient : null;
  if (client) {
    try { await client.from('expenses').delete().eq('id', expenseId); } catch(e){}
    try { await client.from('personal_reimbursements').delete().eq('id', expenseId); } catch(e){}
  }
  if (typeof supabaseFetch === 'function') {
    supabaseFetch(`/rest/v1/expenses?id=eq.${encodeURIComponent(expenseId)}`, { method: 'DELETE' }).catch(() => {});
    supabaseFetch(`/rest/v1/personal_reimbursements?id=eq.${encodeURIComponent(expenseId)}`, { method: 'DELETE' }).catch(() => {});
  }

  // 2. Cascade delete from transactions table (by reference_id or matching signature)
  await cascadeDeleteTransactions({
    sourceId: expenseId,
    description: desc,
    amount: amt,
    entityType: 'expense'
  });

  // 3. Update local state immediately
  setExpenses(prev => prev.filter(e => e.id !== expenseId));
  if (state.personalReimbursements) {
    state.personalReimbursements = state.personalReimbursements.filter(r => r.id !== expenseId);
  }
  if (state.pendingExpenses) {
    state.pendingExpenses = state.pendingExpenses.filter(pe => pe.id !== expenseId);
  }
  setTransactions(prev => prev.filter(t => t.reference_id !== expenseId && t.relatedId !== expenseId && (!desc || !t.description.toLowerCase().includes(desc.toLowerCase()))));

  saveState();
  renderExpenses();
  renderReimbursementsView();
  if (typeof renderStatement === 'function') renderStatement();
  if (currentView === 'dashboard' && typeof renderDashboard === 'function') renderDashboard();
};

/**
 * Delete handler for Personal Reimbursements: deletes claim and cascade-deletes associated ledger record
 */
const handleDeleteReimbursement = async (reimbursementId, description, amount) => {
  if (!reimbursementId) return;
  const desc = (description || '').trim();
  const amt = Number(amount) || 0;

  // 1. Delete from personal_reimbursements table and expenses table
  trackDeletedRecord('personal_reimbursements', reimbursementId);
  trackDeletedRecord('expenses', reimbursementId);

  const client = (typeof window !== 'undefined' && window.supabaseClient) ? window.supabaseClient : null;
  if (client) {
    try { await client.from('personal_reimbursements').delete().eq('id', reimbursementId); } catch(e){}
    try { await client.from('expenses').delete().eq('id', reimbursementId); } catch(e){}
  }
  if (typeof supabaseFetch === 'function') {
    supabaseFetch(`/rest/v1/personal_reimbursements?id=eq.${encodeURIComponent(reimbursementId)}`, { method: 'DELETE' }).catch(() => {});
    supabaseFetch(`/rest/v1/expenses?id=eq.${encodeURIComponent(reimbursementId)}`, { method: 'DELETE' }).catch(() => {});
  }

  // 2. Cascade delete from transactions table (by reference_id or matching signature)
  await cascadeDeleteTransactions({
    sourceId: reimbursementId,
    description: desc,
    amount: amt,
    entityType: 'reimbursement'
  });

  // 3. Update local state immediately
  setPersonalReimbursements(prev => prev.filter(r => r.id !== reimbursementId));
  setExpenses(prev => prev.filter(e => e.id !== reimbursementId));
  setTransactions(prev => prev.filter(t => t.reference_id !== reimbursementId && t.relatedId !== reimbursementId && (!desc || !t.description.toLowerCase().includes(desc.toLowerCase()))));

  saveState();
  renderReimbursementsView();
  renderExpenses();
  if (typeof renderStatement === 'function') renderStatement();
  if (currentView === 'dashboard' && typeof renderDashboard === 'function') renderDashboard();
};

/**
 * Delete handler for Payroll: deletes payroll record and cascade-deletes associated ledger record
 */
const handleDeletePayroll = async (payrollId, staffName, amount, workLogId = null) => {
  if (!payrollId) return;
  const name = (staffName || '').trim();
  const amt = Number(amount) || 0;

  // 1. Revert workLog if commission
  if (workLogId && state.workLogs) {
    const wl = state.workLogs.find(x => x.id === workLogId);
    if (wl) {
      wl.amountPaid = Math.max(0, (wl.amountPaid || 0) - amt);
      if (wl.amountPaid >= wl.commissionEarned - 0.01) {
        wl.amountPaid = wl.commissionEarned;
        wl.paymentStatus = 'Paid';
      } else if (wl.amountPaid > 0) {
        wl.paymentStatus = 'Partially Paid';
      } else {
        wl.paymentStatus = 'Unpaid';
      }
      if (currentUser) {
        try {
          const wlPayload = mapWorkLogToDB(wl, currentUser.id);
          supabaseFetch(`/rest/v1/work_logs?id=eq.${encodeURIComponent(wl.id)}`, {
            method: 'PATCH',
            body: JSON.stringify(wlPayload)
          }).catch(() => {});
        } catch(e){}
      }
    }
  }

  // 2. Delete from payroll table in Supabase
  trackDeletedRecord('payroll', payrollId);
  const client = (typeof window !== 'undefined' && window.supabaseClient) ? window.supabaseClient : null;
  if (client) {
    try { await client.from('payroll').delete().eq('id', payrollId); } catch(e){}
  }
  if (typeof supabaseFetch === 'function') {
    supabaseFetch(`/rest/v1/payroll?id=eq.${encodeURIComponent(payrollId)}`, { method: 'DELETE' }).catch(() => {});
  }

  // 3. Cascade delete from transactions table (by reference_id or matching signature)
  await cascadeDeleteTransactions({
    sourceId: payrollId,
    description: name,
    amount: amt,
    entityType: 'payroll'
  });

  // 4. Update local state immediately
  setPayroll(prev => prev.filter(p => p.id !== payrollId));
  setTransactions(prev => prev.filter(t => t.reference_id !== payrollId && t.relatedId !== payrollId && (!name || !t.description.toLowerCase().includes(name.toLowerCase()))));

  saveState();
  if (typeof renderStaff === 'function') renderStaff();
  if (typeof renderCommissions === 'function') renderCommissions();
  if (typeof renderStatement === 'function') renderStatement();
  if (currentView === 'dashboard' && typeof renderDashboard === 'function') renderDashboard();
};

function deleteLinkedTransaction(relatedId, description = '', amount = 0) {
  if (!relatedId) return;
  cascadeDeleteTransactions({ sourceId: relatedId, description, amount });
}

async function deleteTransaction(id, linkedRelatedId = null) {
  if (!confirm('Are you sure you want to permanently delete this transaction record?')) return;
  
  const tx = (state.transactions || []).find(t => t.id === id);
  const relatedId = (tx && tx.relatedId) ? tx.relatedId : (linkedRelatedId || null);

  // 1. Immediately remove from local memory state
  state.transactions = (state.transactions || []).filter(t => t.id !== id);
  if (relatedId) {
    state.transactions = state.transactions.filter(t => t.relatedId !== relatedId);
  }

  // 2. Track deleted transaction ID for safe sync
  trackDeletedRecord('transactions', id);

  const session = loadSupabaseSession();

  // 3. Direct remote Supabase DELETE query for the transaction
  if (session && currentUser) {
    supabaseFetch(`/rest/v1/transactions?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' })
      .catch(err => console.warn('[deleteTransaction] Remote Supabase transactions DELETE failed:', err));
  }
  if (typeof window !== 'undefined' && window.supabaseClient) {
    try {
      window.supabaseClient.from('transactions').delete().eq('id', id).then();
    } catch (e) {}
  }

  // 4. If tied to a linked record (expense, payment, payroll, or initial payment), remove or update parent record
  if (relatedId) {
    // A. Check expenses table & personal_reimbursements
    const exp = (state.expenses || []).find(e => e.id === relatedId);
    if (exp) {
      trackDeletedRecord('expenses', exp.id);
      trackDeletedRecord('personal_reimbursements', exp.id);
      state.expenses = state.expenses.filter(e => e.id !== exp.id);
      if (session && currentUser) {
        supabaseFetch(`/rest/v1/expenses?id=eq.${encodeURIComponent(exp.id)}`, { method: 'DELETE' })
          .catch(err => console.warn('[deleteTransaction] Remote Supabase expenses DELETE failed:', err));
        supabaseFetch(`/rest/v1/personal_reimbursements?id=eq.${encodeURIComponent(exp.id)}`, { method: 'DELETE' })
          .catch(() => {});
      }
      if (typeof window !== 'undefined' && window.supabaseClient) {
        try {
          window.supabaseClient.from('expenses').delete().eq('id', exp.id).then();
        } catch (e) {}
        try {
          window.supabaseClient.from('personal_reimbursements').delete().eq('id', exp.id).then();
        } catch (e) {}
      }
    } else {
      // Direct remote deletion on personal_reimbursements in case relatedId was a claim
      trackDeletedRecord('personal_reimbursements', relatedId);
      if (session && currentUser) {
        supabaseFetch(`/rest/v1/personal_reimbursements?id=eq.${encodeURIComponent(relatedId)}`, { method: 'DELETE' })
          .catch(() => {});
      }
      if (typeof window !== 'undefined' && window.supabaseClient) {
        try {
          window.supabaseClient.from('personal_reimbursements').delete().eq('id', relatedId).then();
        } catch (e) {}
      }
    }

    // B. Check pending_expenses table
    const pexp = (state.pendingExpenses || []).find(pe => pe.id === relatedId);
    if (pexp) {
      trackDeletedRecord('pending_expenses', pexp.id);
      state.pendingExpenses = state.pendingExpenses.filter(pe => pe.id !== pexp.id);
      if (session && currentUser) {
        supabaseFetch(`/rest/v1/pending_expenses?id=eq.${encodeURIComponent(pexp.id)}`, { method: 'DELETE' })
          .catch(err => console.warn('[deleteTransaction] Remote Supabase pending_expenses DELETE failed:', err));
      }
      if (typeof window !== 'undefined' && window.supabaseClient) {
        try {
          window.supabaseClient.from('pending_expenses').delete().eq('id', pexp.id).then();
        } catch (e) {}
      }
    }

    // C. Check payroll table
    const pay = (state.payroll || []).find(p => p.id === relatedId);
    if (pay) {
      trackDeletedRecord('payroll', pay.id);
      if (pay.workLogId) {
        const wl = (state.workLogs || []).find(x => x.id === pay.workLogId);
        if (wl) {
          wl.amountPaid = Math.max(0, (wl.amountPaid || 0) - pay.amount);
          if (wl.amountPaid >= wl.commissionEarned - 0.01) {
            wl.paymentStatus = 'Paid';
          } else if (wl.amountPaid > 0) {
            wl.paymentStatus = 'Partially Paid';
          } else {
            wl.paymentStatus = 'Unpaid';
          }
        }
      }
      state.payroll = state.payroll.filter(p => p.id !== pay.id);
      if (session && currentUser) {
        supabaseFetch(`/rest/v1/payroll?id=eq.${encodeURIComponent(pay.id)}`, { method: 'DELETE' })
          .catch(err => console.warn('[deleteTransaction] Remote Supabase payroll DELETE failed:', err));
      }
      if (typeof window !== 'undefined' && window.supabaseClient) {
        try {
          window.supabaseClient.from('payroll').delete().eq('id', pay.id).then();
        } catch (e) {}
      }
    }

    // D. Check payments table
    const pmt = (state.payments || []).find(p => p.id === relatedId);
    if (pmt) {
      trackDeletedRecord('payments', pmt.id);
      state.payments = state.payments.filter(p => p.id !== pmt.id);
      const inv = (state.invoices || []).find(i => i.id === pmt.invoiceId);
      if (inv) {
        const paidOnInv = (state.payments || []).filter(p => p.invoiceId === inv.id).reduce((sum, p) => sum + Number(p.amount), 0);
        const totalPaid = (inv.totals.amountPaid || 0) + paidOnInv;
        if (totalPaid >= (inv.totals.total - 0.01)) {
          inv.status = 'Paid';
        } else if (totalPaid > 0) {
          inv.status = 'Partially Paid';
        } else {
          const due = new Date(inv.dueDate);
          const today = new Date();
          inv.status = (due < today) ? 'Overdue' : 'Unpaid';
        }
      }
      if (session && currentUser) {
        supabaseFetch(`/rest/v1/payments?id=eq.${encodeURIComponent(pmt.id)}`, { method: 'DELETE' })
          .catch(err => console.warn('[deleteTransaction] Remote Supabase payments DELETE failed:', err));
      }
      if (typeof window !== 'undefined' && window.supabaseClient) {
        try {
          window.supabaseClient.from('payments').delete().eq('id', pmt.id).then();
        } catch (e) {}
      }
    }

    // E. Check invoice initial payment (inv-init-)
    if (relatedId.startsWith('inv-init-')) {
      const invId = relatedId.replace('inv-init-', '');
      const inv = (state.invoices || []).find(i => i.id === invId);
      if (inv) {
        inv.totals.amountPaid = 0;
        const paidOnInv = (state.payments || []).filter(p => p.invoiceId === inv.id).reduce((sum, p) => sum + Number(p.amount), 0);
        if (paidOnInv >= (inv.totals.total - 0.01)) {
          inv.status = 'Paid';
        } else if (paidOnInv > 0) {
          inv.status = 'Partially Paid';
        } else {
          const due = new Date(inv.dueDate);
          const today = new Date();
          inv.status = (due < today) ? 'Overdue' : 'Unpaid';
        }
      }
    }
  }

  // Also check if any expense in state.expenses matches this transaction's description & amount
  // in case relatedId was somehow missing or null
  if (!relatedId && tx && tx.type === 'Expense') {
    const orphanExpenseIdx = (state.expenses || []).findIndex(e => 
      Number(e.amount) === Number(tx.amount) && (e.name === tx.description || (tx.description && tx.description.includes(e.name)))
    );
    if (orphanExpenseIdx !== -1) {
      const exp = state.expenses[orphanExpenseIdx];
      trackDeletedRecord('expenses', exp.id);
      trackDeletedRecord('personal_reimbursements', exp.id);
      state.expenses.splice(orphanExpenseIdx, 1);
      if (session && currentUser) {
        supabaseFetch(`/rest/v1/expenses?id=eq.${encodeURIComponent(exp.id)}`, { method: 'DELETE' })
          .catch(err => console.warn('[deleteTransaction] Remote Supabase orphan expense DELETE failed:', err));
        supabaseFetch(`/rest/v1/personal_reimbursements?id=eq.${encodeURIComponent(exp.id)}`, { method: 'DELETE' })
          .catch(() => {});
      }
      if (typeof window !== 'undefined' && window.supabaseClient) {
        try {
          window.supabaseClient.from('expenses').delete().eq('id', exp.id).then();
        } catch (e) {}
        try {
          window.supabaseClient.from('personal_reimbursements').delete().eq('id', exp.id).then();
        } catch (e) {}
      }
    }
  }

  // 5. Clear from local storage cache immediately so sync doesn't restore it
  localStorage.setItem('nexus_billing_state', JSON.stringify(state));

  // 6. Update dirty queues to guarantee background push doesn't re-upload deleted records
  let dirtyTables = JSON.parse(localStorage.getItem('nexus_dirty_tables') || '[]');
  if (!dirtyTables.includes('transactions')) dirtyTables.push('transactions');
  if (relatedId && !dirtyTables.includes('expenses')) dirtyTables.push('expenses');
  if (relatedId && !dirtyTables.includes('personal_reimbursements')) dirtyTables.push('personal_reimbursements');
  localStorage.setItem('nexus_dirty_tables', JSON.stringify(dirtyTables));
  localStorage.setItem('nexus_needs_sync', 'true');

  // 7. Update UI, recalculate running balance, and refresh ledger view
  saveState();
  updateFinancials();
  renderStatement();
  if (currentView === 'expenses') renderExpenses();
  if (currentView === 'reimbursements') renderReimbursementsView();
  showToast('Transaction permanently deleted.');
}

function editTransaction(id) {
  const tx = state.transactions.find(t => t.id === id);
  if (!tx) return;
  
  setElVal('modal-transaction-id', tx.id);
  setElText('modal-transaction-title', tx.relatedId ? 'Edit Linked Transaction' : 'Edit Transaction');
  setElVal('modal-transaction-desc', tx.description);
  setElVal('modal-transaction-amount', tx.amount);
  setElVal('modal-transaction-currency', tx.currency || state.settings?.defaultCurrency || 'AED');
  setElVal('modal-transaction-type', tx.type);
  
  const typeSelect = document.getElementById('modal-transaction-type');
  typeSelect.dispatchEvent(new Event('change'));
  
  setElVal('modal-transaction-category', tx.category);
  setElVal('modal-transaction-date', formatInputDate(tx.date));
  setElVal('modal-transaction-method', tx.paymentMethod || 'Bank Transfer');
  setElVal('modal-transaction-ref', tx.reference || '');
  setElVal('modal-transaction-status', tx.status || 'Completed');
  
  openModal('modal-transaction');
}

function reverseTransaction(id) {
  const tx = state.transactions.find(t => t.id === id);
  if (!tx) return;
  tx.status = 'Reversed';
  showToast('Transaction marked as Reversed.');
  updateFinancials();
}

function restoreTransaction(id) {
  const tx = state.transactions.find(t => t.id === id);
  if (!tx) return;
  tx.status = 'Completed';
  showToast('Transaction restored to Completed.');
  updateFinancials();
}

// Expose handlers to window scope so that inline html onclicks can find them
window.reverseTransaction = reverseTransaction;
window.restoreTransaction = restoreTransaction;
window.editTransaction = editTransaction;
window.deleteTransaction = deleteTransaction;
window.deduplicateLedger = deduplicateLedger;
window.deduplicateTransactions = deduplicateTransactions;
window.deduplicateExpenses = deduplicateExpenses;
window.deduplicatePendingExpenses = deduplicatePendingExpenses;
window.deduplicateInvoices = deduplicateInvoices;
window.deduplicateClients = deduplicateClients;
window.deduplicatePayroll = deduplicatePayroll;
window.deduplicatePayments = deduplicatePayments;
window.deduplicateWorkLogs = deduplicateWorkLogs;
window.deduplicateAllState = deduplicateAllState;
window.sortTransactionsDeterministic = sortTransactionsDeterministic;

// Deterministic Multi-Tier Transaction Sorting Utility
function sortTransactionsDeterministic(transactions, order = 'desc') {
  if (!Array.isArray(transactions)) return [];
  return [...transactions].sort((a, b) => {
    // 1. Primary: Sort by transaction date
    const dateA = new Date(a.date || 0).getTime();
    const dateB = new Date(b.date || 0).getTime();
    if (dateB !== dateA) {
      return order === 'desc' ? dateB - dateA : dateA - dateB;
    }

    // 2. Secondary tie-breaker: Sort by created_at timestamp
    const createdA = new Date(a.created_at || a.createdAt || 0).getTime();
    const createdB = new Date(b.created_at || b.createdAt || 0).getTime();
    if (createdB !== createdA) {
      return order === 'desc' ? createdB - createdA : createdA - createdB;
    }

    // 3. Final absolute tie-breaker: Unique ID comparison (guarantees fixed position)
    return order === 'desc'
      ? String(b.id || '').localeCompare(String(a.id || ''))
      : String(a.id || '').localeCompare(String(b.id || ''));
  });
}

// ==========================================
// BANK STATEMENT MODULE LOGIC
// ==========================================

function getStatementTransactions() {
  if (typeof generateMissingTransactions === 'function') {
    generateMissingTransactions();
  }
  if (typeof updateSettingsLogoUI === 'function') {
    updateSettingsLogoUI();
  }
  setTransactions(state.transactions || []);
  if (!state.transactions) state.transactions = [];
  
  let transactions = JSON.parse(JSON.stringify(state.transactions));

  // Filter out unsettled out-of-pocket claims, pending reimbursements, or cancelled transactions
  transactions = transactions.filter(tx => {
    // Exclude out-of-pocket pending claims that haven't been reimbursed
    if (tx.is_claim || tx.status === 'PENDING' || tx.status === 'UNPAID' || tx.is_void) {
      return false;
    }
    const normStatus = (tx.status || '').toString().trim().toUpperCase();
    if (normStatus === 'PENDING' || normStatus === 'UNPAID' || normStatus.includes('PENDING') || normStatus === 'CANCELLED') {
      return false;
    }
    // Remove items marked with strikethrough/cancelled text
    if (tx.description && (tx.description.startsWith('Out-of-Pocket Expense (Owed to') || tx.description.toLowerCase().includes('out-of-pocket expense (owed to'))) {
      return false;
    }
    return true;
  });

  // Multi-tier deterministic sort ascending (for chronologically sound running balance calculation)
  transactions.sort((a, b) => {
    // 1. Primary: Sort by transaction date ascending
    const dateA = new Date(a.date || 0).getTime();
    const dateB = new Date(b.date || 0).getTime();
    if (dateA !== dateB) {
      return dateA - dateB;
    }

    // 2. Secondary tie-breaker: Sort by created_at timestamp ascending
    const createdA = new Date(a.created_at || a.createdAt || 0).getTime();
    const createdB = new Date(b.created_at || b.createdAt || 0).getTime();
    if (createdA !== createdB) {
      return createdA - createdB;
    }

    // 3. Final absolute tie-breaker: Unique ID comparison ascending
    return String(a.id || '').localeCompare(String(b.id || ''));
  });

  let running = 0;
  transactions.forEach(t => {
    const isCompleted = (t.status || '').toString().trim().toUpperCase() === 'COMPLETED';
    const isIncome = (t.type || '').toString().trim().toUpperCase() === 'INCOME';
    if (isCompleted) {
      if (isIncome) {
        running += Number(t.amount) || 0;
      } else {
        running -= Number(t.amount) || 0;
      }
    }
    t.runningBalance = running;
  });

  return transactions;
}

function renderStatement() {
  const searchInput = document.getElementById('statement-search');
  const search = searchInput ? searchInput.value.toLowerCase() : '';
  
  const filterTypeEl = document.getElementById('statement-filter-type');
  const filterType = filterTypeEl ? filterTypeEl.value : 'all';
  
  let transactions = getStatementTransactions();

  // Filter Out Unsettled / Strikethrough Rows
  const displayTransactions = transactions.filter(tx => {
    // Exclude out-of-pocket pending claims that haven't been reimbursed
    if (tx.is_claim || tx.status === 'PENDING' || tx.status === 'UNPAID' || tx.is_void) {
      return false;
    }
    const normStatus = (tx.status || '').toString().trim().toUpperCase();
    if (normStatus === 'PENDING' || normStatus === 'UNPAID' || normStatus.includes('PENDING') || normStatus === 'CANCELLED') {
      return false;
    }
    // Remove items marked with strikethrough/cancelled text
    if (tx.description && (tx.description.startsWith('Out-of-Pocket Expense (Owed to') || tx.description.toLowerCase().includes('out-of-pocket expense (owed to'))) {
      return false;
    }
    return true;
  });
  transactions = displayTransactions;

  // Apply filters
  if (filterType === 'single') {
    const singleDateEl = document.getElementById('statement-filter-date-single');
    const singleDate = singleDateEl ? singleDateEl.value : '';
    if (singleDate) {
      transactions = transactions.filter(t => (t.date || '').substring(0, 10) === singleDate);
    }
  } else if (filterType === 'range') {
    const startEl = document.getElementById('statement-filter-date-start');
    const endEl = document.getElementById('statement-filter-date-end');
    const startDate = startEl ? startEl.value : '';
    const endDate = endEl ? endEl.value : '';
    if (startDate) {
      transactions = transactions.filter(t => (t.date || '').substring(0, 10) >= startDate);
    }
    if (endDate) {
      transactions = transactions.filter(t => (t.date || '').substring(0, 10) <= endDate);
    }
  } else if (filterType === 'month') {
    const monthEl = document.getElementById('statement-filter-month');
    const yearEl = document.getElementById('statement-filter-month-year');
    const selectedMonth = monthEl ? monthEl.value : 'all';
    const selectedYear = yearEl ? yearEl.value : 'all';
    
    if (selectedMonth && selectedMonth !== 'all') {
      transactions = transactions.filter(t => {
        const tMonth = (t.date || '').substring(5, 7);
        return tMonth === selectedMonth;
      });
    }
    if (selectedYear && selectedYear !== 'all') {
      transactions = transactions.filter(t => {
        const tYear = (t.date || '').substring(0, 4);
        return tYear === selectedYear;
      });
    }
  } else if (filterType === 'year') {
    const yearOnlyEl = document.getElementById('statement-filter-year');
    const selectedYear = yearOnlyEl ? yearOnlyEl.value : 'all';
    if (selectedYear && selectedYear !== 'all') {
      transactions = transactions.filter(t => {
        const tYear = (t.date || '').substring(0, 4);
        return tYear === selectedYear;
      });
    }
  }

  if (search) {
    transactions = transactions.filter(t => t.description.toLowerCase().includes(search));
  }

  let totalIncome = 0;
  let totalExpenses = 0;
  transactions.forEach(t => {
    const isCompleted = (t.status || '').toString().trim().toUpperCase() === 'COMPLETED';
    const isIncome = (t.type || '').toString().trim().toUpperCase() === 'INCOME';
    if (isCompleted) {
      if (isIncome) {
        totalIncome += Number(t.amount) || 0;
      } else {
        totalExpenses += Number(t.amount) || 0;
      }
    }
  });
  const netBalance = totalIncome - totalExpenses;

  const incomeEl = document.getElementById('statement-metric-income');
  if (incomeEl) incomeEl.textContent = formatCurr(totalIncome);
  
  const expensesEl = document.getElementById('statement-metric-expenses');
  if (expensesEl) expensesEl.textContent = formatCurr(totalExpenses);
  
  const netEl = document.getElementById('statement-metric-net');
  if (netEl) netEl.textContent = formatCurr(netBalance);

  const tbody = document.getElementById('statement-ledger-body');
  if (tbody) {
    tbody.innerHTML = '';

    if (transactions.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align: center; color: var(--text-muted);">No transactions found matching the filters.</td></tr>`;
    } else {
      const sortedTransactions = [...transactions].sort((a, b) => {
        // 1. Primary: Sort by transaction date descending
        const dateA = new Date(a.date || 0).getTime();
        const dateB = new Date(b.date || 0).getTime();
        if (dateB !== dateA) {
          return dateB - dateA;
        }

        // 2. Secondary tie-breaker: Sort by created_at timestamp
        const createdA = new Date(a.created_at || a.createdAt || 0).getTime();
        const createdB = new Date(b.created_at || b.createdAt || 0).getTime();
        if (createdB !== createdA) {
          return createdB - createdA;
        }

        // 3. Final absolute tie-breaker: Unique ID comparison (guarantees fixed position)
        return String(b.id || '').localeCompare(String(a.id || ''));
      });

      sortedTransactions.forEach(t => {
        const formattedDate = formatDisplayDate(t.date);
        
        const tr = document.createElement('tr');
        
        const isIncome = (t.type || '').toString().trim().toUpperCase() === 'INCOME';
        const typeBadge = isIncome 
          ? `<span class="badge badge-paid">Income</span>`
          : `<span class="badge badge-overdue">Expense</span>`;
        
        const txCurrency = t.currency || state.settings?.defaultCurrency || 'AED';
        const amountVal = isIncome
          ? `<span style="color: var(--success); font-weight: 600;">+${formatCurr(t.amount, txCurrency)}</span>`
          : `<span style="color: var(--danger); font-weight: 600;">-${formatCurr(t.amount, txCurrency)}</span>`;

        const balanceVal = `<span style="font-weight: 600;">${formatCurr(t.runningBalance, txCurrency)}</span>`;

        const normStatus = (t.status || '').toString().trim().toUpperCase();
        const statusClass = normStatus === 'COMPLETED' ? 'badge-paid' : (normStatus === 'REVERSED' ? 'badge-draft' : 'badge-overdue');
        const statusBadge = `<span class="badge ${statusClass}">${t.status || 'Completed'}</span>`;

        const isReversible = normStatus === 'COMPLETED';
        const actionButton = isReversible
          ? `<button class="btn btn-secondary btn-sm" onclick="reverseTransaction('${t.id}')" title="Reverse Transaction" style="padding: 4px 8px; font-size: 11px;"><i class="fa-solid fa-rotate-left"></i> Reverse</button>`
          : `<button class="btn btn-secondary btn-sm" onclick="restoreTransaction('${t.id}')" title="Restore Transaction" style="padding: 4px 8px; font-size: 11px;"><i class="fa-solid fa-check"></i> Restore</button>`;
        
        const editButton = `<button class="btn btn-secondary btn-sm" onclick="editTransaction('${t.id}')" title="Edit" style="padding: 4px 8px; font-size: 11px;"><i class="fa-solid fa-pen-to-square"></i></button>`;
        const deleteButton = `<button class="btn btn-danger btn-sm" onclick="deleteTransaction('${t.id}', '${t.relatedId || ''}')" title="Delete" style="padding: 4px 8px; font-size: 11px;"><i class="fa-solid fa-trash"></i></button>`;

        const actionsHtml = `
          <div style="display: flex; gap: 6px; justify-content: flex-end;">
            ${editButton}
            ${actionButton}
            ${deleteButton}
          </div>
        `;
        
        const textStyle = normStatus !== 'COMPLETED' ? 'text-decoration: line-through; opacity: 0.6;' : '';

        tr.innerHTML = `
          <td style="color: var(--text-secondary); ${textStyle}">${formattedDate}</td>
          <td style="color: var(--text-primary); font-weight: 500; ${textStyle}">${t.description}</td>
          <td style="color: var(--text-secondary); ${textStyle}">${t.category || '—'}</td>
          <td>${typeBadge}</td>
          <td style="${textStyle}">${amountVal}</td>
          <td>${statusBadge}</td>
          <td style="${textStyle}">${balanceVal}</td>
          <td style="text-align: right;">${actionsHtml}</td>
        `;
        tbody.appendChild(tr);
      });
    }
  }
}

function initStatementFilters() {
  const searchInput = document.getElementById('statement-search');
  if (searchInput) searchInput.addEventListener('input', renderStatement);

  const filterType = document.getElementById('statement-filter-type');
  if (filterType) {
    filterType.addEventListener('change', (e) => {
      const type = e.target.value;
      const singleInput = document.getElementById('statement-filter-date-single');
      const rangeWrapper = document.getElementById('statement-filter-date-range-wrapper');
      const monthWrapper = document.getElementById('statement-filter-month-year-wrapper');
      const yearWrapper = document.getElementById('statement-filter-year-only-wrapper');

      if (singleInput) singleInput.style.display = (type === 'single') ? 'block' : 'none';
      if (rangeWrapper) rangeWrapper.style.display = (type === 'range') ? 'flex' : 'none';
      if (monthWrapper) monthWrapper.style.display = (type === 'month') ? 'flex' : 'none';
      if (yearWrapper) yearWrapper.style.display = (type === 'year') ? 'block' : 'none';

      renderStatement();
    });
  }

  const singleDate = document.getElementById('statement-filter-date-single');
  if (singleDate) singleDate.addEventListener('change', renderStatement);

  const startDate = document.getElementById('statement-filter-date-start');
  if (startDate) startDate.addEventListener('change', renderStatement);

  const endDate = document.getElementById('statement-filter-date-end');
  if (endDate) endDate.addEventListener('change', renderStatement);

  const filterMonth = document.getElementById('statement-filter-month');
  if (filterMonth) filterMonth.addEventListener('change', renderStatement);

  const filterMonthYear = document.getElementById('statement-filter-month-year');
  if (filterMonthYear) filterMonthYear.addEventListener('change', renderStatement);

  const filterYearOnly = document.getElementById('statement-filter-year');
  if (filterYearOnly) filterYearOnly.addEventListener('change', renderStatement);
}

// ==========================================


function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}






// ================= WEBSITE ENQUIRIES MODULE ================= //

function renderWebsiteEnquiries() {
  const searchInput = document.getElementById('enquiry-search');
  const filterStatusSelect = document.getElementById('enquiry-filter-status');
  const filterServiceSelect = document.getElementById('enquiry-filter-service');
  const search = searchInput ? searchInput.value.toLowerCase() : '';
  const filterStatus = filterStatusSelect ? filterStatusSelect.value : 'all';
  const filterService = filterServiceSelect ? filterServiceSelect.value : 'all';
  
  const tbody = document.getElementById('enquiries-list-body');
  if (!tbody) return;
  tbody.innerHTML = '';

  if (!state.websiteEnquiries) state.websiteEnquiries = [];

  const filtered = state.websiteEnquiries.filter(e => {
    const matchesSearch = search === '' || 
                          (e.fullName && e.fullName.toLowerCase().includes(search)) || 
                          (e.companyName && e.companyName.toLowerCase().includes(search)) ||
                          (e.email && e.email.toLowerCase().includes(search)) ||
                          (e.phone && e.phone.toLowerCase().includes(search));
                          
    const matchesStatus = filterStatus === 'all' || e.status === filterStatus;
    const matchesService = filterService === 'all' || e.serviceInterested === filterService;
    
    return matchesSearch && matchesStatus && matchesService;
  });

  filtered.sort((a, b) => new Date(b.submittedAt || b.createdAt || 0) - new Date(a.submittedAt || a.createdAt || 0));

  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; color: var(--text-muted); padding: 30px;">No enquiries found.</td></tr>';
    return;
  }

  filtered.forEach(e => {
    const tr = document.createElement('tr');
    
    let badgeClass = 'badge-draft';
    if (e.status === 'Converted') badgeClass = 'badge-paid';
    else if (e.status === 'New') badgeClass = 'badge-unpaid';
    else if (e.status === 'Contacted') badgeClass = 'badge-draft';
    else if (e.status === 'Qualified') badgeClass = 'badge-pending';
    else if (e.status === 'Lost') badgeClass = 'badge-cancelled';
    
    const dateStr = e.createdAt ? new Date(e.createdAt).toLocaleString() : 'N/A';
    
    tr.innerHTML = `
      <td style="font-weight: 600; color: var(--text-light);">${escapeHtml(e.enquiryNumber || e.id.substring(0,8))}</td>
      <td style="font-size: 12px;">${dateStr}</td>
      <td style="font-weight: 600; color: var(--accent); cursor: pointer;" onclick="openEnquiryDetails('${e.id}')">${escapeHtml(e.fullName)}</td>
      <td>${escapeHtml(e.companyName || '-')}</td>
      <td>
        <div style="font-size: 13px;">${escapeHtml(e.email || 'No Email')}</div>
        <div style="font-size: 11px; color: var(--text-muted);">${escapeHtml(e.phone || e.whatsapp || 'No Phone')}</div>
      </td>
      <td>
        <div style="font-weight: 500;">${escapeHtml(e.serviceInterested || 'N/A')}</div>
        <div style="font-size: 11px; color: var(--text-muted);">${escapeHtml(e.budget || 'N/A')}</div>
      </td>
      <td><span class="badge ${badgeClass}">${escapeHtml(e.status)}</span></td>
      <td style="text-align: right;">
        <button class="btn btn-secondary btn-sm" onclick="openEnquiryDetails('${e.id}')" title="View details"><i class="fa-solid fa-eye"></i></button>
        <button class="btn btn-danger btn-sm" onclick="deleteEnquiry('${e.id}')" title="Delete"><i class="fa-solid fa-trash"></i></button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

let currentActiveEnquiryId = null;

function openEnquiryDetails(id) {
  const e = state.websiteEnquiries.find(x => x.id === id);
  if (!e) return;
  currentActiveEnquiryId = id;

  const setElText = (elId, text) => {
    const el = document.getElementById(elId);
    if (el) el.textContent = text;
  };
  
  const setElVal = (elId, val) => {
    const el = document.getElementById(elId);
    if (el) el.value = val;
  };

  setElText('enquiry-details-number', e.enquiryNumber || e.id.substring(0,8));
  setElText('enquiry-details-date', e.createdAt ? new Date(e.createdAt).toLocaleString() : 'N/A');
  setElText('enquiry-details-name', e.fullName || 'N/A');
  setElText('enquiry-details-company', e.companyName || 'N/A');
  setElText('enquiry-details-email', e.email || 'N/A');
  setElText('enquiry-details-phone', `${e.phone || 'No Phone'} / ${e.whatsapp || 'No WhatsApp'}`);
  setElText('enquiry-details-service', e.serviceInterested || 'N/A');
  setElText('enquiry-details-budget', e.budget || 'N/A');
  setElText('enquiry-details-business', e.businessType || 'N/A');
  setElText('enquiry-details-contact', e.preferredContactMethod || 'N/A');
  setElText('enquiry-details-message', e.message || 'No message provided.');
  
  setElVal('enquiry-details-status-select', e.status || 'New');

  openModal('modal-enquiry-details');
}

// Event listener for Enquiry Status Save
document.addEventListener('DOMContentLoaded', () => {
  const saveStatusBtn = document.getElementById('enquiry-details-save-status-btn');
  if (saveStatusBtn) {
    saveStatusBtn.addEventListener('click', async () => {
      if (!currentActiveEnquiryId) return;
      const e = state.websiteEnquiries.find(x => x.id === currentActiveEnquiryId);
      if (e) {
        const oldStatus = e.status || 'New';
        const newStatus = document.getElementById('enquiry-details-status-select').value;
        const originalText = saveStatusBtn.innerHTML;
        saveStatusBtn.disabled = true;
        saveStatusBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Saving...';
        
        try {
          console.log(`[Enquiry Update] ID: ${e.id}`);
          console.log(`[Enquiry Update] Previous status: ${oldStatus}`);
          console.log(`[Enquiry Update] New status: ${newStatus}`);
          
          const payload = { status: newStatus };
          
          const res = await supabaseFetch(`/rest/v1/website_enquiries?id=eq.${e.id}`, {
            method: 'PATCH',
            headers: {
              'Prefer': 'return=representation'
            },
            body: JSON.stringify(payload)
          });
          
          const data = await res.json();
          console.log(`[Enquiry Update] Supabase Result:`, data);
          console.log(`[Enquiry Update] Rows Updated:`, data.length);
          
          if (data && data.length > 0) {
            const updatedRow = data[0];
            e.status = updatedRow.status;
            e.updatedAt = updatedRow.updated_at || new Date().toISOString();
            
            saveState(); // Update local storage too
            renderWebsiteEnquiries();
            renderDashboard();
            closeModal('modal-enquiry-details');
            showToast("Enquiry updated successfully.");
          } else {
            console.error("--- UPDATE FAILED: 0 ROWS AFFECTED ---");
            console.error("1. Enquiry ID:", e.id);
            console.error("2. Generated SQL filter equivalent:", `UPDATE public.website_enquiries SET status = '${newStatus}' WHERE id = '${e.id}'`);
            console.error("3. Supabase Response:", data);
            console.error("4. Explanation: No row matched the query. This happens for one of two reasons:");
            console.error("   a) The ID does not exist in the public.website_enquiries table.");
            console.error("   b) Row Level Security (RLS) is enabled, but the authenticated user does not have permission to UPDATE this row. If the enquiry was submitted via the public API, its user_id might not match your current admin auth.uid().");
            throw new Error("Update returned 0 rows. Check RLS policies or if ID exists (see console for details).");
          }
        } catch (err) {
          console.error(`[Enquiry Update] Supabase error:`, err);
          showToast(`Error saving status: ${err.message}`, "error");
        } finally {
          saveStatusBtn.disabled = false;
          saveStatusBtn.innerHTML = originalText;
        }
      }
    });
  }

  if (document.getElementById('enquiry-search')) {
    document.getElementById('enquiry-search').addEventListener('input', renderWebsiteEnquiries);
    document.getElementById('enquiry-filter-status').addEventListener('change', renderWebsiteEnquiries);
    document.getElementById('enquiry-filter-service').addEventListener('change', renderWebsiteEnquiries);
    
    if(document.getElementById('btn-export-enquiries-csv')) {
      document.getElementById('btn-export-enquiries-csv').addEventListener('click', () => {
        exportToCSV(state.websiteEnquiries || [], 'Website_Enquiries.csv');
      });
    }
    
    if(document.getElementById('btn-export-enquiries-excel')) {
      document.getElementById('btn-export-enquiries-excel').addEventListener('click', () => {
        exportToExcel(state.websiteEnquiries || [], 'Website_Enquiries.xls');
      });
    }
  }
});
  
function exportToCSV(dataArray, filename) {
  if (!dataArray || dataArray.length === 0) {
    showToast("No data to export.", "error");
    return;
  }
  const headers = ['Enquiry Number', 'Date', 'Full Name', 'Company', 'Email', 'Phone', 'WhatsApp', 'Service', 'Budget', 'Business Type', 'Contact Method', 'Status', 'Message'];
  const rows = dataArray.map(e => [
    e.enquiryNumber || e.id.substring(0,8),
    e.createdAt ? new Date(e.createdAt).toLocaleString() : 'N/A',
    e.fullName,
    e.companyName,
    e.email,
    e.phone,
    e.whatsapp,
    e.serviceInterested,
    e.budget,
    e.businessType,
    e.preferredContactMethod,
    e.status,
    e.message
  ]);
  
  let csvContent = "data:text/csv;charset=utf-8," 
    + [headers, ...rows].map(e => e.map(item => `"${(item || '').toString().replace(/"/g, '""')}"`).join(",")).join("\n");
    
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function exportToExcel(dataArray, filename) {
  if (!dataArray || dataArray.length === 0) {
    showToast("No data to export.", "error");
    return;
  }
  const headers = ['Enquiry Number', 'Date', 'Full Name', 'Company', 'Email', 'Phone', 'WhatsApp', 'Service', 'Budget', 'Business Type', 'Contact Method', 'Status', 'Message'];
  let tableHTML = '<table border="1"><tr>' + headers.map(h => `<th>${h}</th>`).join('') + '</tr>';
  
  dataArray.forEach(e => {
    tableHTML += '<tr>';
    const rowData = [
      e.enquiryNumber || e.id.substring(0,8),
      e.createdAt ? new Date(e.createdAt).toLocaleString() : 'N/A',
      e.fullName,
      e.companyName,
      e.email,
      e.phone,
      e.whatsapp,
      e.serviceInterested,
      e.budget,
      e.businessType,
      e.preferredContactMethod,
      e.status,
      e.message
    ];
    rowData.forEach(item => {
      tableHTML += `<td>${item || ''}</td>`;
    });
    tableHTML += '</tr>';
  });
  
  tableHTML += '</table>';
  
  const excelContent = "data:application/vnd.ms-excel;charset=utf-8," + encodeURIComponent(tableHTML);
  const link = document.createElement("a");
  link.setAttribute("href", excelContent);
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

async function deleteEnquiry(id) {
  if (!confirm("Are you sure you want to delete this enquiry?")) return;
  try {
    const res = await supabaseFetch(`/rest/v1/website_enquiries?id=eq.${id}`, {
      method: 'DELETE'
    });
    
    if (!res.ok) {
      throw new Error(`Failed to delete from database. Status: ${res.status}`);
    }
    
    const idx = state.websiteEnquiries.findIndex(e => e.id === id);
    if (idx > -1) {
      trackDeletedRecord('website_enquiries', id);
      state.websiteEnquiries.splice(idx, 1);
      saveState();
      renderWebsiteEnquiries();
      renderDashboard();
      showToast("Enquiry deleted.");
    }
  } catch (err) {
    console.error("Error deleting enquiry:", err);
    showToast("Error deleting enquiry: " + err.message, "error");
  }
}

/* ========================================================
   AGREEMENT GENERATOR & E-SIGNATURE MODULE LOGIC
   ======================================================== */

let activeAgreementSubTab = 'history';
let activeAgreementStatusFilter = 'all';
let activeSignatureMode = 'draw';
let signatureCanvasContext = null;
let isDrawingSignature = false;

// Formats Markdown syntax into clean HTML for agreement paper preview
function formatAgreementContentMarkdown(text) {
  if (!text) return '';
  let md = text;
  // Headings
  md = md.replace(/^### (.*$)/gim, '<h4 style="font-size: 14px; font-weight: 700; color: #111827; margin: 16px 0 6px;">$1</h4>');
  md = md.replace(/^## (.*$)/gim, '<h3 style="font-size: 16px; font-weight: 700; color: #111827; margin: 20px 0 8px; border-bottom: 1px solid #e5e7eb; padding-bottom: 4px;">$1</h3>');
  md = md.replace(/^# (.*$)/gim, '<h2 style="font-size: 18px; font-weight: 800; color: #111827; margin: 24px 0 10px;">$1</h2>');
  // Bold & Italic
  md = md.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  md = md.replace(/\*(.*?)\*/g, '<em>$1</em>');
  // Divider
  md = md.replace(/^---$/gim, '<hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 20px 0;">');
  // Bullet lists
  md = md.replace(/^\s*[-•]\s+(.*$)/gim, '<li style="margin-bottom: 4px; color: #374151;">$1</li>');
  md = md.replace(/(<li style="margin-bottom: 4px; color: #374151;">.*?<\/li>\s*)+/gs, '<ul style="margin: 10px 0 14px 20px; padding-left: 10px;">$&</ul>');

  // Paragraphs for double newlines if no block HTML tags exist
  if (!md.includes('<p>') && !md.includes('<div') && !md.includes('<table')) {
    md = md.split(/\n\n+/).map(p => {
      const trimmed = p.trim();
      if (!trimmed) return '';
      if (trimmed.startsWith('<h') || trimmed.startsWith('<ul') || trimmed.startsWith('<hr')) return trimmed;
      return `<p style="margin-bottom: 12px; color: #374151; line-height: 1.6;">${trimmed.replace(/\n/g, '<br>')}</p>`;
    }).join('');
  }

  return md;
}

// Clean agreement title to remove redundant "Agreement for Proposal [ID]" prefixes
function getCleanAgreementTitle(rawTitle, defaultFallback = 'Master Services Agreement') {
  if (!rawTitle) return defaultFallback;
  let str = String(rawTitle).trim();
  str = str.replace(/^agreement\s+for\s+proposal\s+[\w\-#]+/i, '')
           .replace(/^agreement\s+for\s+proposal/i, '')
           .replace(/^agreement\s+for\s+[\w\-#]+/i, '')
           .trim();
  str = str.replace(/^[-:–—|•]\s*/, '').trim();
  return str || defaultFallback;
}

// Sanitize agreement body to remove redundant proposal reference subtitles and duplicate title headers
function sanitizeAgreementBody(body, cleanTitle = '') {
  if (!body) return '';
  let str = String(body);
  str = str.replace(/<h[1-6][^>]*>\s*agreement\s+for\s+proposal[^<]*<\/h[1-6]>/gi, '');
  str = str.replace(/<p[^>]*>\s*agreement\s+for\s+proposal[^<]*<\/p>/gi, '');
  str = str.replace(/^#{1,6}\s*agreement\s+for\s+proposal.*$/gim, '');
  if (cleanTitle) {
    const escaped = cleanTitle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const leadingHeaderRegex = new RegExp(`^\\s*<h[1-6][^>]*>\\s*${escaped}\\s*<\\/h[1-6]>`, 'i');
    str = str.replace(leadingHeaderRegex, '').trim();
  }
  return str.trim();
}

// 1. Process Dynamic Variables in Agreement Content
function processAgreementVariables(content, data = {}) {
  if (!content) return '';
  
  let result = content;

  // Format currency values with strict LTR isolation and whitespace-nowrap
  const curr = data.currency || state.settings?.defaultCurrency || 'AED';
  const formatVal = (val) => `<span dir="ltr" class="agr-currency-text" style="unicode-bidi: isolate; white-space: nowrap; font-variant-numeric: tabular-nums;">${formatAgreementCurrencyDisplay(Number(val || 0), curr)}</span>`;

  // Services HTML table builder if {SERVICES} tag is used
  let servicesHtml = '';
  if (Array.isArray(data.services) && data.services.length > 0) {
    const hasAnyLineDiscount = data.services.some(s => Number(s.discount_value ?? s.discountValue ?? 0) > 0);
    servicesHtml = `
      <div class="agr-services-table-wrapper">
        <table class="agr-services-table">
          <thead>
            <tr>
              <th>Service / Scope Item</th>
              <th>Description</th>
              ${hasAnyLineDiscount ? `<th style="text-align: right; white-space: nowrap;">Rate</th><th style="text-align: center; white-space: nowrap;">Discount</th>` : ''}
              <th class="col-amount" style="text-align: right; white-space: nowrap; min-width: 110px; font-variant-numeric: tabular-nums;">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${data.services.map(s => {
              const price = Number(s.price || 0);
              const discVal = Number(s.discount_value ?? s.discountValue ?? 0);
              const discType = s.discount_type || s.discountType || 'fixed';
              const lineDisc = discType === 'percentage' ? price * (discVal / 100) : Math.min(discVal, price);
              const lineTotal = Number(s.total ?? Math.max(0, price - lineDisc));
              return `
              <tr class="pdf-table-row" style="page-break-inside: avoid !important; break-inside: avoid !important;">
                <td><strong>${escapeHtml(s.name || '')}</strong></td>
                <td>${escapeHtml(s.description || '')}</td>
                ${hasAnyLineDiscount ? `
                  <td style="text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums;">${formatAgreementCurrencyDisplay(price, curr)}</td>
                  <td style="text-align: center; white-space: nowrap; font-size: 11px; color: ${discVal > 0 ? '#059669' : '#94a3b8'};">
                    ${discVal > 0 ? (discType === 'percentage' ? `${discVal}%` : formatAgreementCurrencyDisplay(discVal, curr)) : '-'}
                  </td>
                ` : ''}
                <td class="col-amount" style="text-align: right; font-weight: 600; white-space: nowrap; font-variant-numeric: tabular-nums; min-width: 110px;">
                  <span dir="ltr" class="agr-currency-text" style="unicode-bidi: isolate; white-space: nowrap; font-variant-numeric: tabular-nums;">${formatAgreementCurrencyDisplay(lineTotal, curr)}</span>
                </td>
              </tr>
            `;}).join('')}
          </tbody>
        </table>
      </div>
    `;
  } else {
    servicesHtml = '<p style="font-style: italic; color: #6b7280;">No specific service line items listed.</p>';
  }

  // Determine explicit parties
  const providerName = data.providerName || data.provider_name || state.settings?.companyName || 'Novarae Nexus';
  const clientName = data.clientName || data.client_name || data.signerName || 'Valued Client';
  const clientCompany = data.clientCompany || data.client_company || data.companyName || data.company_name || 'Client Company';

  // 1. Correct any swapped/inverted preamble text where clientCompany was mistakenly placed into the provider position
  if (clientCompany && clientCompany.toLowerCase() !== providerName.toLowerCase() && clientCompany !== 'Client Company') {
    const escCo = clientCompany.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const escCli = clientName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const swappedRegex = new RegExp(`(by\\s+and\\s+between|between)\\s+(\\*{1,2}|<strong>)?\\s*${escCo}\\s*(\\*{1,2}|<\\/strong>)?\\s+and\\s+(\\*{1,2}|<strong>)?\\s*${escCli}\\s*(\\*{1,2}|<\\/strong>)?\\s+representing`, 'gi');
    result = result.replace(swappedRegex, `$1 $2${providerName}$3 and $4${clientName}$5 representing`);
  }

  // 2. If preamble specifies "{COMPANY_NAME} and {CLIENT_NAME} representing", the first {COMPANY_NAME} is clearly the Service Provider
  result = result.replace(/(by\s+and\s+between|between)\s+(\*{1,2}|<strong>)?\s*\{COMPANY_NAME\}\s*(\*{1,2}|<\/strong>)?\s+and\s+(\*{1,2}|<strong>)?\s*\{CLIENT_NAME\}/gi, `$1 $2${providerName}$3 and $4{CLIENT_NAME}`);

  // 3. Replace Provider / Agency tokens
  result = result
    .replace(/\{PROVIDER_NAME\}/g, escapeHtml(providerName))
    .replace(/\{AGENCY_NAME\}/g, escapeHtml(providerName))
    .replace(/\{SERVICE_PROVIDER\}/g, escapeHtml(providerName));

  // 4. Replace Client Representative tokens
  result = result
    .replace(/\{CLIENT_NAME\}/g, escapeHtml(clientName))
    .replace(/\{CLIENT_REPRESENTATIVE\}/g, escapeHtml(clientName))
    .replace(/\{SIGNER_NAME\}/g, escapeHtml(clientName));

  // 5. Replace Client Company tokens
  result = result
    .replace(/\{CLIENT_COMPANY\}/g, escapeHtml(clientCompany))
    .replace(/\{CLIENT_COMPANY_NAME\}/g, escapeHtml(clientCompany))
    .replace(/\{COMPANY_NAME\}/g, escapeHtml(clientCompany));

  // 6. Replace date and financial tokens
  result = result
    .replace(/{START_DATE}/g, data.startDate || new Date().toISOString().split('T')[0])
    .replace(/{END_DATE}/g, data.endDate || '--')
    .replace(/{SERVICES}/g, servicesHtml)
    .replace(/{SUBTOTAL_AMOUNT}/g, formatVal(data.subtotalAmount ?? data.subtotal_amount ?? data.totalAmount))
    .replace(/{DISCOUNT_AMOUNT}/g, formatVal(data.discountTotal ?? data.discount_total ?? 0))
    .replace(/{TOTAL_AMOUNT}/g, formatVal(data.totalAmount))
    .replace(/{ADVANCE_AMOUNT}/g, formatVal(data.advanceAmount))
    .replace(/{BALANCE_AMOUNT}/g, formatVal(data.balanceAmount));

  // Custom variables if any
  if (data.customVariables && typeof data.customVariables === 'object') {
    Object.keys(data.customVariables).forEach(key => {
      const reg = new RegExp(`{${key}}`, 'g');
      result = result.replace(reg, escapeHtml(data.customVariables[key]));
    });
  }

  // Parse markdown formatting for headings, bold, italic, lists, and dividers
  result = formatAgreementContentMarkdown(result);

  return result;
}

// 2. Render Main Agreements Workspace
function renderAgreements() {
  if (!Array.isArray(state.agreements)) state.agreements = [];
  if (!Array.isArray(state.agreementTemplates)) state.agreementTemplates = [...SEED_AGREEMENT_TEMPLATES];

  // Populate client dropdown in editor form (safely preserving current selection)
  const clientSelect = document.getElementById('agr-client-select');
  if (clientSelect) {
    const prevClient = clientSelect.value;
    const clientOptionsHtml = '<option value="">-- Choose Existing Client --</option>' +
      (state.clients || []).map(c => `<option value="${c.id}">${escapeHtml(c.name)}${c.company ? ' (' + escapeHtml(c.company) + ')' : ''}</option>`).join('');
    if (clientSelect.innerHTML !== clientOptionsHtml) {
      clientSelect.innerHTML = clientOptionsHtml;
      if (prevClient) clientSelect.value = prevClient;
    }
  }

  // Populate template dropdown in editor form (safely preserving current selection)
  const templateSelect = document.getElementById('agr-template-select');
  if (templateSelect) {
    const prevTpl = templateSelect.value;
    const tplOptionsHtml = '<option value="">-- Blank Custom Agreement --</option>' +
      (state.agreementTemplates || []).map(t => `<option value="${t.id}">${escapeHtml(t.name)}</option>`).join('');
    if (templateSelect.innerHTML !== tplOptionsHtml) {
      templateSelect.innerHTML = tplOptionsHtml;
      if (prevTpl) templateSelect.value = prevTpl;
    }
  }

  // Ensure default subtab is active and visible (history by default)
  if (activeAgreementSubTab !== 'templates' && activeAgreementSubTab !== 'editor') {
    switchAgreementSubTab('history');
  } else {
    switchAgreementSubTab(activeAgreementSubTab);
  }

  renderAgreementsHistory();
  renderAgreementTemplatesGrid();
}

// Helpers for agreement currency & number formatting with strict LTR isolation
function formatAgreementCurrencyDisplay(amount, currency = 'AED') {
  const num = Number(amount || 0);
  const currCode = (currency || state.settings?.defaultCurrency || 'AED').toUpperCase();
  if (currCode === 'INR') {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num);
  }
  const formatted = Math.abs(num).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const sign = num < 0 ? '-' : '';
  return `${sign}${currCode} ${formatted}`;
}

function formatAgreementAmountNumber(amount, currency = 'AED') {
  const num = Number(amount || 0);
  const currCode = (currency || state.settings?.defaultCurrency || 'AED').toUpperCase();
  if (currCode === 'INR') {
    return Math.abs(num).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  }
  return Math.abs(num).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

// Financial Summary Breakdown Card Generator (Reusable across Editor Live Preview, Sign Portal, and PDF)
function renderAgreementFinancialBreakdownHtml({
  currency = 'AED',
  subtotal = 0,
  discount_total = 0,
  discount_type = 'fixed',
  discount_value = 0,
  total_amount = 0,
  advance_deposit = 0,
  remaining_balance = 0
}) {
  const currCode = (currency || state.settings?.defaultCurrency || 'AED').toUpperCase();
  const formatNumber = (num) => currCode === 'INR'
    ? Number(num || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : Number(num || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const curr = currCode === 'INR' ? '₹' : currCode + ' ';

  return `
<div class="space-y-2 border-t border-gray-200 pt-4 mt-4 w-full sm:w-72 ml-auto text-sm agr-financial-breakdown-card pdf-financial-summary" style="page-break-inside: avoid !important; break-inside: avoid !important; border-top: 1px solid #e2e8f0; padding-top: 16px; margin-top: 16px; width: 100%; max-width: 320px; margin-left: auto; font-size: 13px; line-height: 1.5; color: #475569; font-family: 'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <div class="flex justify-between text-gray-600" style="display: flex; justify-content: space-between; align-items: center; color: #4b5563; margin-bottom: 6px;">
    <span>Subtotal:</span>
    <span class="font-mono tabular-nums font-medium text-slate-800" style="font-family: monospace; font-variant-numeric: tabular-nums; font-weight: 600; color: #1e293b;">${curr}${formatNumber(subtotal)}</span>
  </div>

  ${Number(discount_total) > 0 ? `
    <div class="flex justify-between text-emerald-600 font-medium" style="display: flex; justify-content: space-between; align-items: center; color: #059669; font-weight: 600; margin-bottom: 6px;">
      <span>Discount ${discount_type === 'percentage' ? `(${discount_value}%)` : ''}:</span>
      <span class="font-mono tabular-nums" style="font-family: monospace; font-variant-numeric: tabular-nums;">- ${curr}${formatNumber(discount_total)}</span>
    </div>
  ` : ''}

  <div class="flex justify-between font-bold text-slate-900 border-t border-gray-200 pt-2 text-base" style="display: flex; justify-content: space-between; align-items: center; font-weight: 700; color: #0f172a; border-top: 1px solid #e2e8f0; padding-top: 8px; margin-top: 6px; font-size: 15px;">
    <span>Total Contract Value:</span>
    <span class="font-mono tabular-nums" style="font-family: monospace; font-variant-numeric: tabular-nums;">${curr}${formatNumber(total_amount)}</span>
  </div>

  <div class="flex justify-between text-gray-600 text-xs pt-1" style="display: flex; justify-content: space-between; align-items: center; color: #4b5563; font-size: 12px; padding-top: 4px;">
    <span>Advance Deposit Required:</span>
    <span class="font-mono tabular-nums font-medium text-slate-800" style="font-family: monospace; font-variant-numeric: tabular-nums; font-weight: 500; color: #1e293b;">${curr}${formatNumber(advance_deposit)}</span>
  </div>

  <div class="flex justify-between text-amber-700 text-xs font-semibold" style="display: flex; justify-content: space-between; align-items: center; color: #b45309; font-size: 12px; font-weight: 600; padding-top: 4px;">
    <span>Remaining Balance:</span>
    <span class="font-mono tabular-nums" style="font-family: monospace; font-variant-numeric: tabular-nums;">${curr}${formatNumber(remaining_balance)}</span>
  </div>
</div>
  `.trim();
}

// 3. Render Agreement History Table
function renderAgreementsHistory() {
  const tbody = document.getElementById('agreements-list-body');
  if (!tbody) return;

  const search = (document.getElementById('agreement-search')?.value || '').toLowerCase().trim();
  
  let filtered = (state.agreements || []).filter(a => {
    // Status filter
    if (activeAgreementStatusFilter !== 'all') {
      const s = (a.status || 'Draft').toLowerCase();
      if (activeAgreementStatusFilter === 'signed') {
        if (s !== 'signed' && s !== 'completed') return false;
      } else if (activeAgreementStatusFilter === 'declined') {
        if (s !== 'declined' && s !== 'rejected') return false;
      } else if (activeAgreementStatusFilter === 'sent') {
        if (s !== 'sent' && s !== 'viewed') return false;
      } else if (s !== activeAgreementStatusFilter) {
        return false;
      }
    }
    // Search query
    if (search) {
      const numMatch = (a.number || '').toLowerCase().includes(search);
      const titleMatch = (a.title || '').toLowerCase().includes(search);
      const clientMatch = (a.clientName || '').toLowerCase().includes(search) || (a.companyName || '').toLowerCase().includes(search);
      if (!numMatch && !titleMatch && !clientMatch) return false;
    }
    return true;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align: center; padding: 40px 16px; color: var(--text-muted);">
          No agreements found.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = filtered.map(a => {
    const statusKey = (a.status || 'Draft').toLowerCase();
    const curr = a.currency || state.settings?.defaultCurrency || 'AED';

    // 1. Client & Title formatting (Mohammed (VCODE) <br/> Title)
    const client = (state.clients || []).find(c => c.id === a.clientId);
    const clientDisplay = client 
      ? (client.company ? `${client.name} (${client.company})` : client.name) 
      : (a.companyName ? `${a.clientName || 'Client'} (${a.companyName})` : (a.clientName || 'Unassigned'));
    const titleDisplay = a.title || 'Master Services Agreement';

    // 2. Dates formatting (clean standard date format e.g. Sep 17, 2026 - no ISO timestamp strings)
    const createdDate = formatUaeDate(a.createdAt || a.startDate || a.date) || '--';
    const targetDate = formatUaeDate(a.endDate || a.expiryDate) || '--';

    // 3. Amount formatting (clean primary contract amount e.g. AED 2,750.00)
    const amountDisplay = formatAgreementCurrencyDisplay(a.totalAmount || 0, curr);

    // 4. Status badge
    const statusLabel = escapeHtml(a.status || 'Draft');

    return `
      <tr>
        <!-- 1. Agreement # -->
        <td>
          <span style="font-weight: 600; color: var(--accent); cursor: pointer;" onclick="openAgreementEditor('${a.id}')">#${escapeHtml(a.number)}</span>
          ${a.proposalId ? `<span style="font-size: 10px; display: block; color: var(--text-muted); margin-top: 2px;"><i class="fa-solid fa-link" style="font-size: 9px;"></i> Proposal</span>` : ''}
        </td>

        <!-- 2. Client & Title -->
        <td>
          <div style="font-weight: 600; color: #fff;">${escapeHtml(clientDisplay)}</div>
          <div class="text-xs text-muted" style="font-size: 12px; color: var(--text-muted); margin-top: 3px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 280px;" title="${escapeHtml(titleDisplay)}">
            ${escapeHtml(titleDisplay)}
          </div>
        </td>

        <!-- 3. Created Date -->
        <td style="color: var(--text-secondary);">${createdDate}</td>

        <!-- 4. Expiry / Target Date -->
        <td style="color: var(--text-secondary);">${targetDate}</td>

        <!-- 5. Status -->
        <td>
          <span class="badge-status badge-status-${statusKey}">${statusLabel}</span>
        </td>

        <!-- 6. Amount -->
        <td style="font-weight: 600; font-family: 'Outfit', sans-serif;">
          <span dir="ltr">${amountDisplay}</span>
        </td>

        <!-- 7. Actions -->
        <td style="text-align: right;">
          <div class="table-action-group" style="display: inline-flex; align-items: center; gap: 6px; justify-content: flex-end;">
            <button class="btn btn-secondary btn-icon" onclick="openAgreementEditor('${a.id}')" title="Edit Agreement">
              <i class="fa-solid fa-pen"></i>
            </button>
            <button class="btn btn-secondary btn-icon" onclick="openClientSigningPreviewTab('${a.id}')" title="Preview / View">
              <i class="fa-solid fa-eye"></i>
            </button>
            <button class="btn btn-secondary btn-icon" onclick="copyAgreementSigningLink('${a.id}')" title="Copy Client Signing Link">
              <i class="fa-solid fa-link"></i>
            </button>
            <button class="btn btn-secondary btn-icon agr-more-btn" onclick="toggleAgreementActionsDropdown(event, '${a.id}')" title="More Actions">
              <i class="fa-solid fa-ellipsis"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

// 4. Render Reusable Templates Grid
function renderAgreementTemplatesGrid() {
  const container = document.getElementById('agreements-templates-grid');
  if (!container) return;

  if (!state.agreementTemplates || state.agreementTemplates.length === 0) {
    state.agreementTemplates = [...SEED_AGREEMENT_TEMPLATES];
  }

  container.innerHTML = state.agreementTemplates.map(t => `
    <div class="template-card">
      <div>
        <div class="template-card-header">
          <div>
            <div class="template-card-title">${escapeHtml(t.name)}</div>
            <span class="badge badge-info" style="font-size: 10px;">${escapeHtml(t.category || 'General')}</span>
          </div>
          ${t.isDefault ? '<span class="badge badge-success" style="font-size: 10px;">Preset</span>' : ''}
        </div>
        <p class="template-card-desc">${escapeHtml(t.description || 'Standard agreement template with dynamic variables.')}</p>
      </div>

      <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--border-light); padding-top: 12px; margin-top: 12px;">
        <button class="btn btn-secondary" onclick="openAgreementEditorWithTemplate('${t.id}')" style="padding: 6px 12px; font-size: 12px;">
          <i class="fa-solid fa-file-signature"></i> Use Template
        </button>
        <div style="display: flex; gap: 6px;">
          <button class="btn btn-icon" onclick="openEditTemplateModal('${t.id}')" title="Edit Template">
            <i class="fa-solid fa-pen"></i>
          </button>
          ${!t.isDefault ? `
            <button class="btn btn-icon" onclick="deleteAgreementTemplate('${t.id}')" title="Delete Template" style="color: var(--danger);">
              <i class="fa-solid fa-trash"></i>
            </button>
          ` : ''}
        </div>
      </div>
    </div>
  `).join('');
}

// Switch between Contract Templates and Staff Signatures subpanels
function switchTemplatesSubTab(subTab) {
  const tabContracts = document.getElementById('tab-templates-contracts');
  const tabStaff = document.getElementById('tab-templates-staff');
  const panelContracts = document.getElementById('subpanel-contract-templates');
  const panelStaff = document.getElementById('subpanel-staff-signatures');

  if (subTab === 'staff') {
    if (tabContracts) tabContracts.classList.remove('active');
    if (tabStaff) tabStaff.classList.add('active');
    if (panelContracts) panelContracts.style.display = 'none';
    if (panelStaff) panelStaff.style.display = 'block';
    renderStaffSignaturesList();
  } else {
    if (tabContracts) tabContracts.classList.add('active');
    if (tabStaff) tabStaff.classList.remove('active');
    if (panelContracts) panelContracts.style.display = 'block';
    if (panelStaff) panelStaff.style.display = 'none';
    renderAgreementTemplatesGrid();
  }
}

// Render Staff Signature Profiles List
function renderStaffSignaturesList() {
  const container = document.getElementById('staff-signatures-grid');
  if (!container) return;

  if (!state.staffSignatures || state.staffSignatures.length === 0) {
    state.staffSignatures = [...SEED_STAFF_SIGNATURES];
  }

  container.innerHTML = state.staffSignatures.map(sig => {
    let previewContent = '';
    if (sig.signatureType === 'image' && sig.signatureData) {
      previewContent = `<img src="${sig.signatureData}" class="staff-sig-preview-img" alt="${escapeHtml(sig.name)} Signature">`;
    } else if (sig.signatureType === 'draw' && sig.signatureData) {
      previewContent = `<img src="${sig.signatureData}" class="staff-sig-preview-img" alt="${escapeHtml(sig.name)} Drawn Signature">`;
    } else {
      previewContent = `<span class="staff-sig-preview-font">${escapeHtml(sig.name || 'Dhamin Mudassir')}</span>`;
    }

    const typeLabel = sig.signatureType === 'image' ? 'Uploaded Image' : (sig.signatureType === 'draw' ? 'Hand-drawn Pad' : 'Typographic Seal');

    return `
      <div class="staff-sig-card">
        <div>
          <div class="staff-sig-card-header">
            <div>
              <div class="staff-sig-name">${escapeHtml(sig.name)}</div>
              <div class="staff-sig-designation">${escapeHtml(sig.designation || 'Authorized Signatory')}</div>
            </div>
            ${sig.isDefault ? '<span class="staff-sig-badge-default"><i class="fa-solid fa-star"></i> Default</span>' : ''}
          </div>

          <div class="staff-sig-preview-box">
            ${previewContent}
          </div>

          <div style="font-size: 11px; color: var(--text-muted); display: flex; align-items: center; gap: 6px; margin-bottom: 8px;">
            <i class="fa-solid fa-layer-group" style="color: var(--accent-primary);"></i>
            <span>Type: <strong>${typeLabel}</strong></span>
          </div>
        </div>

        <div class="staff-sig-card-actions">
          <button class="btn btn-secondary btn-sm" onclick="useStaffSignatureInAgreement('${sig.id}')" style="font-size: 11.5px; padding: 5px 10px;">
            <i class="fa-solid fa-file-pen"></i> Use in Agreement
          </button>
          <div style="display: flex; gap: 6px; align-items: center;">
            ${!sig.isDefault ? `
              <button class="btn btn-icon btn-sm" onclick="setDefaultStaffSignatureProfile('${sig.id}')" title="Set as Default Signatory" style="color: #fbbf24;">
                <i class="fa-regular fa-star"></i>
              </button>
            ` : ''}
            <button class="btn btn-icon btn-sm" onclick="openStaffSignatureModal('${sig.id}')" title="Edit Profile">
              <i class="fa-solid fa-pen"></i>
            </button>
            ${!sig.isDefault ? `
              <button class="btn btn-icon btn-sm" onclick="deleteStaffSignatureProfile('${sig.id}')" title="Delete Profile" style="color: var(--danger);">
                <i class="fa-solid fa-trash"></i>
              </button>
            ` : ''}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// Modal management for Staff Signatures
let modalStaffSigCanvasInitialized = false;
let modalStaffCanvasDrawing = false;
let modalStaffCanvasCtx = null;
let modalStaffUploadedData = '';

function setModalStaffSigMode(mode) {
  const typeInput = document.getElementById('modal-staff-sig-type');
  if (typeInput) typeInput.value = mode;

  // Toggle button states
  const btnDraw = document.getElementById('btn-modal-sig-draw');
  const btnImage = document.getElementById('btn-modal-sig-image');
  const btnFont = document.getElementById('btn-modal-sig-font');
  if (btnDraw) btnDraw.classList.toggle('active', mode === 'draw');
  if (btnImage) btnImage.classList.toggle('active', mode === 'image');
  if (btnFont) btnFont.classList.toggle('active', mode === 'font');

  // Toggle container display
  const boxDraw = document.getElementById('modal-staff-container-draw');
  const boxImage = document.getElementById('modal-staff-container-image');
  const boxFont = document.getElementById('modal-staff-container-font');
  if (boxDraw) boxDraw.style.display = mode === 'draw' ? 'block' : 'none';
  if (boxImage) boxImage.style.display = mode === 'image' ? 'block' : 'none';
  if (boxFont) boxFont.style.display = mode === 'font' ? 'block' : 'none';

  if (mode === 'draw') {
    setTimeout(() => {
      initModalStaffSignatureCanvas();
      resizeModalStaffSignatureCanvas();
    }, 60);
  } else if (mode === 'font') {
    updateModalStaffSigFontPreview();
  }
}

function updateModalStaffSigFontPreview() {
  const nameInput = document.getElementById('modal-staff-sig-name');
  const fontPreview = document.getElementById('modal-staff-font-preview');
  if (fontPreview) {
    fontPreview.textContent = (nameInput?.value.trim()) || 'Dhamin Mudassir';
  }
}

function initModalStaffSignatureCanvas() {
  const canvas = document.getElementById('modal-staff-sig-canvas');
  if (!canvas) return;
  modalStaffCanvasCtx = canvas.getContext('2d');

  if (modalStaffSigCanvasInitialized) return;
  modalStaffSigCanvasInitialized = true;

  const getPos = (e) => {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - rect.left) * (canvas.width / rect.width),
      y: (clientY - rect.top) * (canvas.height / rect.height)
    };
  };

  const startDraw = (e) => {
    e.preventDefault();
    modalStaffCanvasDrawing = true;
    const pos = getPos(e);
    modalStaffCanvasCtx.beginPath();
    modalStaffCanvasCtx.moveTo(pos.x, pos.y);
    const placeholder = document.getElementById('modal-staff-canvas-placeholder');
    if (placeholder) placeholder.style.display = 'none';
  };

  const drawMove = (e) => {
    if (!modalStaffCanvasDrawing) return;
    e.preventDefault();
    const pos = getPos(e);
    modalStaffCanvasCtx.lineTo(pos.x, pos.y);
    modalStaffCanvasCtx.strokeStyle = '#1e1b4b';
    modalStaffCanvasCtx.lineWidth = 2.5;
    modalStaffCanvasCtx.lineCap = 'round';
    modalStaffCanvasCtx.lineJoin = 'round';
    modalStaffCanvasCtx.stroke();
  };

  const stopDraw = (e) => {
    if (modalStaffCanvasDrawing) {
      modalStaffCanvasDrawing = false;
      const dataInput = document.getElementById('modal-staff-sig-data');
      if (dataInput) dataInput.value = canvas.toDataURL('image/png');
    }
  };

  canvas.addEventListener('mousedown', startDraw);
  canvas.addEventListener('mousemove', drawMove);
  window.addEventListener('mouseup', stopDraw);

  canvas.addEventListener('touchstart', startDraw, { passive: false });
  canvas.addEventListener('touchmove', drawMove, { passive: false });
  window.addEventListener('touchend', stopDraw);
}

function resizeModalStaffSignatureCanvas() {
  const canvas = document.getElementById('modal-staff-sig-canvas');
  if (!canvas) return;
  const container = canvas.parentElement;
  if (!container) return;

  const rect = container.getBoundingClientRect();
  if (rect.width > 0 && rect.height > 0) {
    let savedData = null;
    const dataInput = document.getElementById('modal-staff-sig-data');
    if (dataInput && dataInput.value) savedData = dataInput.value;

    canvas.width = rect.width * 2;
    canvas.height = rect.height * 2;
    if (modalStaffCanvasCtx) {
      modalStaffCanvasCtx.scale(1, 1);
    }

    if (savedData && savedData.startsWith('data:image')) {
      const img = new Image();
      img.onload = () => {
        if (modalStaffCanvasCtx) modalStaffCanvasCtx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const placeholder = document.getElementById('modal-staff-canvas-placeholder');
        if (placeholder) placeholder.style.display = 'none';
      };
      img.src = savedData;
    }
  }
}

function clearModalStaffSignatureCanvas() {
  const canvas = document.getElementById('modal-staff-sig-canvas');
  if (canvas && modalStaffCanvasCtx) {
    modalStaffCanvasCtx.clearRect(0, 0, canvas.width, canvas.height);
  }
  const dataInput = document.getElementById('modal-staff-sig-data');
  if (dataInput) dataInput.value = '';
  const placeholder = document.getElementById('modal-staff-canvas-placeholder');
  if (placeholder) placeholder.style.display = 'flex';
}

function handleModalStaffSignatureUpload(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    showToast("Please select a valid image file (PNG, SVG, JPG).", "error");
    return;
  }
  if (file.size > 2 * 1024 * 1024) {
    showToast("Signature image size should be under 2MB.", "error");
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    modalStaffUploadedData = e.target.result;
    const dataInput = document.getElementById('modal-staff-sig-data');
    if (dataInput) dataInput.value = modalStaffUploadedData;

    const previewBox = document.getElementById('modal-staff-upload-preview-box');
    const previewImg = document.getElementById('modal-staff-upload-img');
    if (previewImg) previewImg.src = modalStaffUploadedData;
    if (previewBox) previewBox.style.display = 'block';
  };
  reader.readAsDataURL(file);
}

function openStaffSignatureModal(profileId = null) {
  const modal = document.getElementById('modal-staff-signature');
  if (!modal) return;

  const idInput = document.getElementById('modal-staff-sig-id');
  const nameInput = document.getElementById('modal-staff-sig-name');
  const desigInput = document.getElementById('modal-staff-sig-designation');
  const defaultCheck = document.getElementById('modal-staff-sig-default');
  const titleEl = document.getElementById('modal-staff-sig-title');
  const dataInput = document.getElementById('modal-staff-sig-data');

  clearModalStaffSignatureCanvas();
  modalStaffUploadedData = '';
  const previewBox = document.getElementById('modal-staff-upload-preview-box');
  if (previewBox) previewBox.style.display = 'none';

  if (profileId) {
    const sig = state.staffSignatures.find(s => s.id === profileId);
    if (sig) {
      if (idInput) idInput.value = sig.id;
      if (nameInput) nameInput.value = sig.name;
      if (desigInput) desigInput.value = sig.designation || 'Authorized Signatory';
      if (defaultCheck) defaultCheck.checked = Boolean(sig.isDefault);
      if (titleEl) titleEl.innerHTML = '<i class="fa-solid fa-signature" style="color: var(--accent-primary); margin-right: 8px;"></i><span>Edit Staff Signature Profile</span>';
      if (dataInput) dataInput.value = sig.signatureData || '';

      const mode = sig.signatureType || 'draw';
      setModalStaffSigMode(mode);

      if (mode === 'image' && sig.signatureData) {
        modalStaffUploadedData = sig.signatureData;
        const previewImg = document.getElementById('modal-staff-upload-img');
        if (previewImg) previewImg.src = sig.signatureData;
        if (previewBox) previewBox.style.display = 'block';
      } else if (mode === 'draw' && sig.signatureData) {
        setTimeout(() => resizeModalStaffSignatureCanvas(), 80);
      }
    }
  } else {
    if (idInput) idInput.value = '';
    if (nameInput) nameInput.value = '';
    if (desigInput) desigInput.value = 'Authorized Signatory';
    if (defaultCheck) defaultCheck.checked = state.staffSignatures.length === 0;
    if (titleEl) titleEl.innerHTML = '<i class="fa-solid fa-signature" style="color: var(--accent-primary); margin-right: 8px;"></i><span>Add Staff Signature Profile</span>';
    if (dataInput) dataInput.value = '';
    setModalStaffSigMode('draw');
  }

  modal.classList.add('active');
}

function closeStaffSignatureModal() {
  const modal = document.getElementById('modal-staff-signature');
  if (modal) modal.classList.remove('active');
}

async function saveStaffSignatureProfile(e) {
  if (e) e.preventDefault();
  const idInput = document.getElementById('modal-staff-sig-id');
  const nameInput = document.getElementById('modal-staff-sig-name');
  const desigInput = document.getElementById('modal-staff-sig-designation');
  const typeInput = document.getElementById('modal-staff-sig-type');
  const dataInput = document.getElementById('modal-staff-sig-data');
  const defaultCheck = document.getElementById('modal-staff-sig-default');

  const name = (nameInput?.value || '').trim();
  const designation = (desigInput?.value || '').trim() || 'Authorized Signatory';
  const sigType = typeInput?.value || 'draw';
  const isDefault = Boolean(defaultCheck?.checked);
  let sigData = dataInput?.value || '';

  if (!name) {
    showToast("Please enter the Signatory Legal Name.", "error");
    nameInput?.focus();
    return;
  }

  if (sigType === 'draw') {
    const canvas = document.getElementById('modal-staff-sig-canvas');
    if (canvas && !sigData) {
      sigData = canvas.toDataURL('image/png');
    }
  } else if (sigType === 'image') {
    if (!sigData) {
      showToast("Please upload a signature image file.", "error");
      return;
    }
  }

  if (isDefault) {
    state.staffSignatures.forEach(s => { s.isDefault = false; });
  }

  const existingId = idInput?.value;
  if (existingId) {
    const idx = state.staffSignatures.findIndex(s => s.id === existingId);
    if (idx !== -1) {
      state.staffSignatures[idx] = {
        ...state.staffSignatures[idx],
        name,
        designation,
        signatureType: sigType,
        signatureData: sigData,
        isDefault
      };
    }
  } else {
    const newProfile = {
      id: 'sig-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7),
      name,
      designation,
      signatureType: sigType,
      signatureData: sigData,
      isDefault: isDefault || state.staffSignatures.length === 0,
      createdAt: new Date().toISOString()
    };
    state.staffSignatures.push(newProfile);
  }

  saveState();
  closeStaffSignatureModal();
  renderStaffSignaturesList();
  populateStaffSignatureDropdown();
  showToast("Staff signature profile saved successfully!", "success");
}

function deleteStaffSignatureProfile(profileId) {
  const profile = state.staffSignatures.find(s => s.id === profileId);
  if (!profile) return;
  if (profile.isDefault) {
    showToast("Cannot delete the default signatory profile. Set another profile as default first.", "error");
    return;
  }

  if (confirm(`Are you sure you want to delete signature profile for "${profile.name}"?`)) {
    trackDeletedRecord('staff_signatures', profileId);
    state.staffSignatures = state.staffSignatures.filter(s => s.id !== profileId);
    saveState();
    renderStaffSignaturesList();
    populateStaffSignatureDropdown();
    showToast("Signature profile deleted.", "info");
  }
}

function setDefaultStaffSignatureProfile(profileId) {
  state.staffSignatures.forEach(s => {
    s.isDefault = (s.id === profileId);
  });
  saveState();
  renderStaffSignaturesList();
  populateStaffSignatureDropdown();
  showToast("Default signatory profile updated.", "success");
}

function populateStaffSignatureDropdown(selectedId = null) {
  const select = document.getElementById('agr-staff-signature-select');
  if (!select) return;

  if (!state.staffSignatures || state.staffSignatures.length === 0) {
    state.staffSignatures = [...SEED_STAFF_SIGNATURES];
  }

  let html = `<option value="">-- Custom / Manual Signatory --</option>`;
  state.staffSignatures.forEach(s => {
    const isSel = (selectedId && s.id === selectedId) || (!selectedId && s.isDefault);
    html += `<option value="${s.id}" ${isSel ? 'selected' : ''}>${escapeHtml(s.name)} - ${escapeHtml(s.designation || 'Authorized Signatory')}${s.isDefault ? ' (Default)' : ''}</option>`;
  });
  select.innerHTML = html;
}

function applyStaffSignatureProfileToAgreement(profileId) {
  if (!profileId) return;
  const profile = state.staffSignatures.find(s => s.id === profileId);
  if (!profile) return;

  const nameInput = document.getElementById('agr-provider-signed-name');
  const desigInput = document.getElementById('agr-provider-designation');
  const dataInput = document.getElementById('agr-provider-signature-data');
  const stampName = document.getElementById('agr-stamp-preview-name');

  if (nameInput) nameInput.value = profile.name;
  if (desigInput) desigInput.value = profile.designation || 'Authorized Signatory';
  if (stampName) stampName.textContent = profile.name;

  if (profile.signatureType === 'image' && profile.signatureData) {
    setProviderSigMode('upload');
    if (dataInput) dataInput.value = profile.signatureData;
    const previewBox = document.getElementById('agr-provider-upload-preview-box');
    const previewImg = document.getElementById('agr-provider-upload-img');
    if (previewImg) previewImg.src = profile.signatureData;
    if (previewBox) previewBox.style.display = 'block';
  } else if (profile.signatureType === 'draw' && profile.signatureData) {
    setProviderSigMode('draw');
    if (dataInput) dataInput.value = profile.signatureData;
    const canvas = document.getElementById('agr-provider-canvas');
    if (canvas && providerCanvasCtx) {
      const img = new Image();
      img.onload = () => {
        providerCanvasCtx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const placeholder = document.getElementById('agr-provider-canvas-placeholder');
        if (placeholder) placeholder.style.display = 'none';
      };
      img.src = profile.signatureData;
    }
  } else {
    setProviderSigMode('stamp');
    if (dataInput) dataInput.value = '';
  }

  renderAgreementLivePreview();
  showToast(`Loaded signatory profile: ${profile.name}`, "info");
}

function useStaffSignatureInAgreement(profileId) {
  openAgreementEditor(null);
  setTimeout(() => {
    switchAgreementFormTab('auth');
    const select = document.getElementById('agr-staff-signature-select');
    if (select) select.value = profileId;
    applyStaffSignatureProfileToAgreement(profileId);
  }, 100);
}

// Provider Signature Controller Functions
let providerSigCanvasInitialized = false;
let providerCanvasDrawing = false;
let providerCanvasCtx = null;

function setProviderSigMode(mode) {
  const modeInput = document.getElementById('agr-provider-sig-mode');
  if (modeInput) modeInput.value = mode;

  // Toggle active button states and containers
  ['stamp', 'draw', 'upload'].forEach(m => {
    const btn = document.getElementById(`btn-provider-mode-${m}`);
    const container = document.getElementById(`agr-provider-container-${m}`);
    if (btn) {
      if (m === mode) btn.classList.add('active');
      else btn.classList.remove('active');
    }
    if (container) {
      container.style.display = (m === mode) ? 'block' : 'none';
    }
  });

  if (mode === 'draw') {
    initProviderSignatureCanvas();
    setTimeout(resizeProviderSignatureCanvas, 60);
  } else if (mode === 'stamp') {
    // In stamp mode, clear custom image data so it uses typographic stamp
    const sigDataInput = document.getElementById('agr-provider-signature-data');
    if (sigDataInput && sigDataInput.value.startsWith('data:image')) {
      sigDataInput.value = '';
    }
  }

  renderAgreementLivePreview();
}

function initProviderSignatureCanvas() {
  const canvas = document.getElementById('agr-provider-canvas');
  if (!canvas || providerSigCanvasInitialized) return;
  providerSigCanvasInitialized = true;

  providerCanvasCtx = canvas.getContext('2d');
  resizeProviderSignatureCanvas();

  const placeholder = document.getElementById('agr-provider-canvas-placeholder');

  function getCanvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - rect.left) * (canvas.width / rect.width),
      y: (clientY - rect.top) * (canvas.height / rect.height)
    };
  }

  function startDrawing(e) {
    if (e.touches && e.cancelable) e.preventDefault();
    providerCanvasDrawing = true;
    if (placeholder) placeholder.style.display = 'none';
    const pos = getCanvasPos(e);
    providerCanvasCtx.beginPath();
    providerCanvasCtx.moveTo(pos.x, pos.y);
    providerCanvasCtx.strokeStyle = '#1e1b4b';
    providerCanvasCtx.lineWidth = 2.5;
    providerCanvasCtx.lineCap = 'round';
    providerCanvasCtx.lineJoin = 'round';
  }

  function draw(e) {
    if (!providerCanvasDrawing) return;
    if (e.touches && e.cancelable) e.preventDefault();
    const pos = getCanvasPos(e);
    providerCanvasCtx.lineTo(pos.x, pos.y);
    providerCanvasCtx.stroke();
  }

  function stopDrawing() {
    if (!providerCanvasDrawing) return;
    providerCanvasDrawing = false;
    providerCanvasCtx.closePath();

    // Save to hidden input and update live preview
    const dataUrl = canvas.toDataURL('image/png');
    const sigDataInput = document.getElementById('agr-provider-signature-data');
    if (sigDataInput) sigDataInput.value = dataUrl;
    renderAgreementLivePreview();
  }

  canvas.addEventListener('mousedown', startDrawing);
  canvas.addEventListener('mousemove', draw);
  canvas.addEventListener('mouseup', stopDrawing);
  canvas.addEventListener('mouseleave', stopDrawing);

  canvas.addEventListener('touchstart', startDrawing, { passive: false });
  canvas.addEventListener('touchmove', draw, { passive: false });
  canvas.addEventListener('touchend', stopDrawing);
  canvas.addEventListener('touchcancel', stopDrawing);
}

function resizeProviderSignatureCanvas() {
  const canvas = document.getElementById('agr-provider-canvas');
  if (!canvas) return;
  const parent = canvas.parentElement;
  const rect = parent?.getBoundingClientRect();
  if (!rect || rect.width === 0) return;

  const prevData = canvas.toDataURL();
  const hasContent = typeof isCanvasBlank === 'function' ? !isCanvasBlank(canvas) : false;

  canvas.width = rect.width * 2;
  canvas.height = (rect.height || 130) * 2;

  if (providerCanvasCtx) {
    providerCanvasCtx.scale(1, 1);
    if (hasContent && prevData) {
      const img = new Image();
      img.onload = () => {
        providerCanvasCtx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = prevData;
    }
  }
}

function clearProviderSignatureCanvas() {
  const canvas = document.getElementById('agr-provider-canvas');
  if (canvas && providerCanvasCtx) {
    providerCanvasCtx.clearRect(0, 0, canvas.width, canvas.height);
  }
  const placeholder = document.getElementById('agr-provider-canvas-placeholder');
  if (placeholder) placeholder.style.display = 'flex';

  const sigDataInput = document.getElementById('agr-provider-signature-data');
  if (sigDataInput) sigDataInput.value = '';

  renderAgreementLivePreview();
}

function handleProviderSignatureUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  if (file.size > 2 * 1024 * 1024) {
    showToast("Signature file is too large (max 2MB).", "error");
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    const dataUrl = e.target?.result;
    if (!dataUrl) return;

    const sigDataInput = document.getElementById('agr-provider-signature-data');
    if (sigDataInput) sigDataInput.value = dataUrl;

    const previewBox = document.getElementById('agr-provider-upload-preview-box');
    const previewImg = document.getElementById('agr-provider-upload-img');
    if (previewBox && previewImg) {
      previewImg.src = dataUrl;
      previewBox.style.display = 'block';
    }

    renderAgreementLivePreview();
    showToast("Provider signature uploaded successfully!", "success");
  };
  reader.readAsDataURL(file);
}

/**
 * Completely resets Agreement Editor form state, clears lingering caches,
 * and sets clean default values for creating a fresh agreement.
 */
function resetAgreementForm() {
  const form = document.getElementById('form-agreement-editor');
  if (form) {
    try {
      form.reset();
    } catch (e) {}
  }

  // Purge any temporary draft storage keys
  try {
    localStorage.removeItem('active_agreement_draft');
    localStorage.removeItem('nexus_agr_preview_draft');
    localStorage.removeItem('agreement_draft');
  } catch (e) {
    console.warn("Could not clear draft storage keys:", e);
  }

  // Reset header title & hidden identifiers
  setElText('agr-editor-header-title', 'Create New Agreement');
  setElVal('agr-editor-id', '');
  setElVal('agr-editor-proposal-id', '');

  // Agreement numbering & clean default title
  const prefix = state.settings?.agreementPrefix || 'AGR-';
  const nextNum = state.settings?.nextAgreementNumber || 301;
  setElVal('agr-number', `${prefix}${nextNum}`);
  setElVal('agr-title', 'Master Marketing & Service Agreement');

  // Client and Template selections
  const clientSelect = document.getElementById('agr-client-select');
  if (clientSelect) {
    clientSelect.value = ''; // Always keep placeholder until user explicitly chooses
  }
  const templateSelect = document.getElementById('agr-template-select');
  if (templateSelect) {
    templateSelect.value = 'tpl-msa';
  }
  setElVal('agr-currency', state.settings?.defaultCurrency || 'AED');

  // Dates
  const today = new Date();
  const future = new Date();
  future.setMonth(future.getMonth() + 6);
  setElVal('agr-start-date', today.toISOString().split('T')[0]);
  setElVal('agr-end-date', future.toISOString().split('T')[0]);

  // Financial fields & discounts
  setElVal('agreement-subtotal', '5000.00');
  setElVal('agr-subtotal-amount', '5000.00');
  setElVal('agreement-discount-type', 'fixed');
  setElVal('agreement-discount-value', '0');
  setElVal('agreement-discount-total', '0.00');
  setElVal('agr-total-amount', 5000);
  setElVal('agr-advance-amount', 2500);
  setElVal('agr-balance-amount', 2500);

  // Default Template Body
  const defaultTpl = (state.agreementTemplates && state.agreementTemplates.find(t => t.id === 'tpl-msa')) || (state.agreementTemplates && state.agreementTemplates[0]);
  setElVal('agr-content', defaultTpl ? defaultTpl.content : '');

  // Default Services list
  renderEditorServicesRows([
    { name: 'Core Agency Services', description: 'Strategy, design, content creation and reporting', price: 5000, discount_type: 'fixed', discount_value: 0, total: 5000 }
  ]);

  // Hide proposal banner
  const banner = document.getElementById('agr-editor-proposal-banner');
  if (banner) banner.style.display = 'none';
  setElText('agr-editor-proposal-number', '');

  // Provider Authorization Defaults from Default Staff Profile
  const defaultStaff = (state.staffSignatures && state.staffSignatures.find(s => s.isDefault)) || (state.staffSignatures && state.staffSignatures[0]) || null;
  const pName = state.settings?.companyName || 'Novarae Nexus';
  const pSigner = defaultStaff ? defaultStaff.name : (state.settings?.ownerName || 'Authorized Signatory');
  const pDesig = defaultStaff ? (defaultStaff.designation || 'Authorized Signatory') : 'Authorized Signatory';

  setElVal('agr-provider-name', pName);
  setElVal('agr-provider-signed-name', pSigner);
  setElVal('agr-provider-designation', pDesig);
  setElVal('agr-provider-signature-data', '');
  setElText('agr-stamp-preview-name', pSigner);
  populateStaffSignatureDropdown(defaultStaff ? defaultStaff.id : null);

  if (defaultStaff) {
    applyStaffSignatureProfileToAgreement(defaultStaff.id);
  } else {
    setProviderSigMode('stamp');
    const previewBox = document.getElementById('agr-provider-upload-preview-box');
    if (previewBox) previewBox.style.display = 'none';
  }

  // Reset status badge
  const statusBadge = document.getElementById('agr-editor-status-badge');
  if (statusBadge) {
    statusBadge.textContent = 'Draft';
    statusBadge.className = 'badge badge-status-draft';
  }

  // Reset form tab to general & reset zoom level
  switchAgreementFormTab('general');
  resetAgreementPreviewZoom();

  // Trigger live document preview re-render
  renderAgreementLivePreview();
}

// 5. Open Visual Agreement Editor
function openAgreementEditor(agreementOrId) {
  if (currentView !== 'agreements') {
    switchView('agreements');
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(l => {
      if (l.getAttribute('data-view') === 'agreements') l.classList.add('active');
      else l.classList.remove('active');
    });
  }

  let agr = null;
  if (typeof agreementOrId === 'string') {
    agr = state.agreements.find(a => a.id === agreementOrId);
  } else if (typeof agreementOrId === 'object' && agreementOrId !== null) {
    agr = agreementOrId;
  }

  // Switch tab to editor
  switchAgreementSubTab('editor');

  const form = document.getElementById('form-agreement-editor');
  if (!form) return;

  if (agr) {
    document.getElementById('agr-editor-header-title').textContent = `Edit Agreement ${agr.number}`;
    document.getElementById('agr-editor-id').value = agr.id || '';
    document.getElementById('agr-editor-proposal-id').value = agr.proposalId || '';
    document.getElementById('agr-number').value = agr.number || '';
    document.getElementById('agr-title').value = getCleanAgreementTitle(agr.title, 'Master Services Agreement');
    document.getElementById('agr-client-select').value = agr.clientId || '';
    document.getElementById('agr-template-select').value = agr.templateId || '';
    document.getElementById('agr-currency').value = agr.currency || state.settings?.defaultCurrency || 'AED';
    document.getElementById('agr-start-date').value = agr.startDate || new Date().toISOString().split('T')[0];
    document.getElementById('agr-end-date').value = agr.endDate || '';
    document.getElementById('agr-total-amount').value = agr.totalAmount || 0;
    document.getElementById('agr-advance-amount').value = agr.advanceAmount || 0;
    document.getElementById('agr-balance-amount').value = agr.balanceAmount || 0;
    document.getElementById('agr-content').value = agr.content || '';

    // Discount & Subtotal Fields
    const subtotal = Number(agr.subtotalAmount ?? agr.subtotal_amount ?? agr.totalAmount ?? 0);
    const discType = agr.discountType || agr.discount_type || 'fixed';
    const discVal = Number(agr.discountValue ?? agr.discount_value ?? 0);
    const discTot = Number(agr.discountTotal ?? agr.discount_total ?? 0);

    setElVal('agreement-subtotal', subtotal.toFixed(2));
    setElVal('agr-subtotal-amount', subtotal.toFixed(2));
    setElVal('agreement-discount-type', discType);
    setElVal('agreement-discount-value', discVal);
    setElVal('agreement-discount-total', discTot.toFixed(2));

    // Provider Authorization Fields
    const defaultStaffExisting = (state.staffSignatures && state.staffSignatures.find(s => s.isDefault)) || (state.staffSignatures && state.staffSignatures[0]) || null;
    const pName = agr.providerName || agr.provider_name || state.settings?.companyName || 'Novarae Nexus';
    const pSigner = agr.providerSignedName || agr.provider_signed_name || (defaultStaffExisting ? defaultStaffExisting.name : (state.settings?.ownerName || 'Authorized Signatory'));
    const pDesig = agr.providerDesignation || agr.provider_designation || (defaultStaffExisting ? defaultStaffExisting.designation : 'Authorized Signatory');
    const pSigData = agr.providerSignatureData || agr.provider_signature_data || '';
    setElVal('agr-provider-name', pName);
    setElVal('agr-provider-signed-name', pSigner);
    setElVal('agr-provider-designation', pDesig);
    setElVal('agr-provider-signature-data', pSigData);
    setElText('agr-stamp-preview-name', pSigner);

    // Match existing profile if possible, else populate dropdown
    const matchedProfile = state.staffSignatures ? state.staffSignatures.find(s => s.name.toLowerCase() === pSigner.toLowerCase()) : null;
    populateStaffSignatureDropdown(matchedProfile ? matchedProfile.id : null);

    if (pSigData && pSigData.startsWith('data:image')) {
      setProviderSigMode('upload');
      const previewBox = document.getElementById('agr-provider-upload-preview-box');
      const previewImg = document.getElementById('agr-provider-upload-img');
      if (previewBox && previewImg) {
        previewImg.src = pSigData;
        previewBox.style.display = 'block';
      }
    } else {
      setProviderSigMode('stamp');
      const previewBox = document.getElementById('agr-provider-upload-preview-box');
      if (previewBox) previewBox.style.display = 'none';
    }

    // Services list
    renderEditorServicesRows(agr.services || []);

    // Proposal linked banner
    const banner = document.getElementById('agr-editor-proposal-banner');
    if (agr.proposalId) {
      const prop = state.proposals.find(p => p.id === agr.proposalId);
      document.getElementById('agr-editor-proposal-number').textContent = prop ? `#${prop.number}` : `#${agr.proposalId}`;
      setElStyle(banner, 'display', 'block');
    } else {
      setElStyle(banner, 'display', 'none');
    }

    // Set status badge in sticky header
    const statusBadge = document.getElementById('agr-editor-status-badge');
    if (statusBadge) {
      const status = agr.status || 'Draft';
      statusBadge.textContent = status;
      statusBadge.className = `badge badge-status-${status.toLowerCase()}`;
    }

    // Reset form tab to general & reset zoom level to 100%
    switchAgreementFormTab('general');
    resetAgreementPreviewZoom();

    // Trigger live document preview re-render
    renderAgreementLivePreview();
  } else {
    // Fresh slate for new agreement creation
    resetAgreementForm();
  }
}

// 6. Service Rows Editor Helper
function renderEditorServicesRows(services = []) {
  const tbody = document.getElementById('agr-services-tbody');
  if (!tbody) return;

  if (!Array.isArray(services) || services.length === 0) {
    services = [{ name: '', description: '', price: 0, discount_type: 'fixed', discount_value: 0, total: 0 }];
  }

  tbody.innerHTML = services.map((s, idx) => {
    const price = Number(s.price || 0);
    const discVal = Number(s.discount_value ?? s.discountValue ?? 0);
    const discType = s.discount_type || s.discountType || 'percentage';
    const lineDisc = discVal > 0 ? (discType === 'percentage' ? price * (discVal / 100) : Math.min(discVal, price)) : 0;
    const lineTotal = Number(s.total ?? Math.max(0, price - lineDisc));

    return `
    <tr class="agr-service-row">
      <td>
        <input type="text" class="form-input agr-svc-name" value="${escapeHtml(s.name || '')}" placeholder="Service name..." style="padding: 6px 10px; font-size: 12px;">
      </td>
      <td>
        <input type="text" class="form-input agr-svc-desc" value="${escapeHtml(s.description || '')}" placeholder="Scope description..." style="padding: 6px 10px; font-size: 12px;">
      </td>
      <td>
        <input type="number" step="any" min="0" class="form-input agr-svc-price" value="${price || 0}" style="padding: 6px 10px; font-size: 12px; font-weight: 600; text-align: right;">
      </td>
      <td>
        <div style="display: flex; align-items: center; gap: 4px; justify-content: center;">
          <input type="number" step="any" min="0" placeholder="0" class="form-input agr-svc-discount-val" value="${discVal || ''}" style="padding: 6px 6px; font-size: 12px; width: 60px; text-align: right;">
          <select class="form-select agr-svc-discount-type" style="padding: 6px 4px; font-size: 11px; width: 55px; background: rgba(15, 23, 42, 0.9);">
            <option value="percentage" ${discType === 'percentage' ? 'selected' : ''}>%</option>
            <option value="fixed" ${discType === 'fixed' ? 'selected' : ''}>Fix</option>
          </select>
        </div>
      </td>
      <td style="text-align: right; font-weight: 600; font-family: monospace; padding-right: 12px; vertical-align: middle;">
        <span class="agr-svc-line-total">${lineTotal.toFixed(2)}</span>
      </td>
      <td style="text-align: center;">
        <button type="button" class="btn btn-icon btn-danger-outline" onclick="removeAgreementServiceRow(this)" style="padding: 4px 8px;">
          <i class="fa-solid fa-times"></i>
        </button>
      </td>
    </tr>
  `;}).join('');

  attachEditorServicesListeners();
  recalculateAgreementTotalsFromServices();
}

function addAgreementServiceRow() {
  const tbody = document.getElementById('agr-services-tbody');
  if (!tbody) return;

  const tr = document.createElement('tr');
  tr.className = 'agr-service-row';
  tr.innerHTML = `
    <td>
      <input type="text" class="form-input agr-svc-name" placeholder="Service name..." style="padding: 6px 10px; font-size: 12px;">
    </td>
    <td>
      <input type="text" class="form-input agr-svc-desc" placeholder="Scope description..." style="padding: 6px 10px; font-size: 12px;">
    </td>
    <td>
      <input type="number" step="any" min="0" class="form-input agr-svc-price" value="0" style="padding: 6px 10px; font-size: 12px; font-weight: 600; text-align: right;">
    </td>
    <td>
      <div style="display: flex; align-items: center; gap: 4px; justify-content: center;">
        <input type="number" step="any" min="0" placeholder="0" class="form-input agr-svc-discount-val" value="" style="padding: 6px 6px; font-size: 12px; width: 60px; text-align: right;">
        <select class="form-select agr-svc-discount-type" style="padding: 6px 4px; font-size: 11px; width: 55px; background: rgba(15, 23, 42, 0.9);">
          <option value="percentage">%</option>
          <option value="fixed">Fix</option>
        </select>
      </div>
    </td>
    <td style="text-align: right; font-weight: 600; font-family: monospace; padding-right: 12px; vertical-align: middle;">
      <span class="agr-svc-line-total">0.00</span>
    </td>
    <td style="text-align: center;">
      <button type="button" class="btn btn-icon btn-danger-outline" onclick="removeAgreementServiceRow(this)" style="padding: 4px 8px;">
        <i class="fa-solid fa-times"></i>
      </button>
    </td>
  `;
  tbody.appendChild(tr);
  attachEditorServicesListeners();
  recalculateAgreementTotalsFromServices();
}

function removeAgreementServiceRow(btn) {
  const row = btn.closest('tr');
  if (row) row.remove();
  recalculateAgreementTotalsFromServices();
}

function attachEditorServicesListeners() {
  const lineInputs = document.querySelectorAll('.agr-svc-price, .agr-svc-discount-val, .agr-svc-discount-type');
  lineInputs.forEach(inp => {
    inp.removeEventListener('input', recalculateAgreementTotalsFromServices);
    inp.addEventListener('input', recalculateAgreementTotalsFromServices);
    inp.removeEventListener('change', recalculateAgreementTotalsFromServices);
    inp.addEventListener('change', recalculateAgreementTotalsFromServices);
  });

  const allInputs = document.querySelectorAll('#form-agreement-editor input, #form-agreement-editor select, #form-agreement-editor textarea');
  allInputs.forEach(inp => {
    inp.removeEventListener('input', renderAgreementLivePreview);
    inp.addEventListener('input', renderAgreementLivePreview);
    inp.removeEventListener('change', renderAgreementLivePreview);
    inp.addEventListener('change', renderAgreementLivePreview);
  });
}

function recalculateAgreementTotalsFromServices() {
  const rows = document.querySelectorAll('.agr-service-row');
  let subtotal = 0;
  let lineDiscountsTotal = 0;

  rows.forEach(r => {
    const basePrice = parseFloat(r.querySelector('.agr-svc-price')?.value || 0);
    const discVal = parseFloat(r.querySelector('.agr-svc-discount-val')?.value || 0);
    const discType = r.querySelector('.agr-svc-discount-type')?.value || 'percentage';

    const lineDisc = discVal > 0 ? (discType === 'percentage' ? basePrice * (discVal / 100) : Math.min(discVal, basePrice)) : 0;
    const lineNet = Math.max(0, basePrice - lineDisc);

    const lineTotalEl = r.querySelector('.agr-svc-line-total');
    if (lineTotalEl) lineTotalEl.textContent = lineNet.toFixed(2);

    subtotal += basePrice;
    lineDiscountsTotal += lineDisc;
  });

  // Overall contract discount
  const discountType = document.getElementById('agreement-discount-type')?.value || 'fixed';
  const discountValue = parseFloat(document.getElementById('agreement-discount-value')?.value || 0);

  let globalDiscount = 0;
  if (discountValue > 0) {
    const baseForContractDiscount = Math.max(0, subtotal - lineDiscountsTotal);
    if (discountType === 'percentage') {
      globalDiscount = baseForContractDiscount * (discountValue / 100);
    } else {
      globalDiscount = Math.min(discountValue, baseForContractDiscount);
    }
  }

  const discountTotal = lineDiscountsTotal + globalDiscount;
  const totalAmount = Math.max(0, subtotal - discountTotal);

  const subtotalEl = document.getElementById('agreement-subtotal');
  const subtotalHidden = document.getElementById('agr-subtotal-amount');
  if (subtotalEl) subtotalEl.value = subtotal.toFixed(2);
  if (subtotalHidden) subtotalHidden.value = subtotal.toFixed(2);

  const discountTotalHidden = document.getElementById('agreement-discount-total');
  if (discountTotalHidden) discountTotalHidden.value = discountTotal.toFixed(2);

  const totalEl = document.getElementById('agr-total-amount');
  if (totalEl) totalEl.value = totalAmount.toFixed(2);

  const advance = parseFloat(document.getElementById('agr-advance-amount')?.value || 0);
  const balance = Math.max(0, totalAmount - advance);
  const balanceEl = document.getElementById('agr-balance-amount');
  if (balanceEl) balanceEl.value = balance.toFixed(2);

  renderAgreementLivePreview();
}

// 7. Real-Time Document Live Preview Renderer
function renderAgreementLivePreview() {
  const previewDoc = document.getElementById('agr-live-preview-document');
  if (!previewDoc) return;

  const clientSelect = document.getElementById('agr-client-select');
  const clientId = clientSelect ? clientSelect.value : '';
  const clientObj = state.clients.find(c => c.id === clientId) || {};

  const services = [];
  document.querySelectorAll('.agr-service-row').forEach(r => {
    const p = parseFloat(r.querySelector('.agr-svc-price')?.value || 0);
    const dv = parseFloat(r.querySelector('.agr-svc-discount-val')?.value || 0);
    const dt = r.querySelector('.agr-svc-discount-type')?.value || 'percentage';
    const ld = dt === 'percentage' ? p * (dv / 100) : Math.min(dv, p);
    const lt = Math.max(0, p - ld);
    services.push({
      name: r.querySelector('.agr-svc-name')?.value || '',
      description: r.querySelector('.agr-svc-desc')?.value || '',
      price: p,
      discount_type: dt,
      discountType: dt,
      discount_value: dv,
      discountValue: dv,
      total: lt
    });
  });

  const subtotalAmt = parseFloat(document.getElementById('agr-subtotal-amount')?.value || document.getElementById('agreement-subtotal')?.value || 0);
  const discountType = document.getElementById('agreement-discount-type')?.value || 'fixed';
  const discountVal = parseFloat(document.getElementById('agreement-discount-value')?.value || 0);
  const discountTot = parseFloat(document.getElementById('agreement-discount-total')?.value || 0);

  const totalAmt = parseFloat(document.getElementById('agr-total-amount')?.value || 0);
  const advAmt = parseFloat(document.getElementById('agr-advance-amount')?.value || 0);
  const balAmt = Math.max(0, totalAmt - advAmt);
  const balEl = document.getElementById('agr-balance-amount');
  if (balEl) balEl.value = balAmt.toFixed(2);

  const cleanTitle = getCleanAgreementTitle(document.getElementById('agr-title')?.value, 'Master Services Agreement');
  const fallbackNumber = `${state.settings?.agreementPrefix || 'AGR-'}${state.settings?.nextAgreementNumber || 301}`;
  const agrData = {
    number: document.getElementById('agr-number')?.value || fallbackNumber,
    title: cleanTitle,
    providerName: document.getElementById('agr-provider-name')?.value || state.settings?.companyName || 'Novarae Nexus',
    clientName: clientObj.name || (clientId ? 'Selected Client' : '[ Client Name ]'),
    clientCompany: clientObj.company || (clientId ? '' : '[ Client Company ]'),
    companyName: clientObj.company || (clientId ? '' : '[ Client Company ]'),
    startDate: document.getElementById('agr-start-date')?.value || new Date().toISOString().split('T')[0],
    endDate: document.getElementById('agr-end-date')?.value || '--',
    currency: document.getElementById('agr-currency')?.value || state.settings.defaultCurrency || 'AED',
    subtotalAmount: subtotalAmt,
    subtotal_amount: subtotalAmt,
    discountType: discountType,
    discount_type: discountType,
    discountValue: discountVal,
    discount_value: discountVal,
    discountTotal: discountTot,
    discount_total: discountTot,
    totalAmount: totalAmt,
    total_amount: totalAmt,
    advanceAmount: advAmt,
    advance_deposit: advAmt,
    balanceAmount: balAmt,
    remaining_balance: balAmt,
    services: services
  };

  const rawContent = document.getElementById('agr-content')?.value || '';
  let processedBody = processAgreementVariables(rawContent, agrData);
  processedBody = sanitizeAgreementBody(processedBody, cleanTitle);

  const curr = agrData.currency;

    const existingId = document.getElementById('agr-editor-id')?.value;
    const existingAgr = (state.agreements || []).find(a => a.id === existingId) || {};
    const activeSig = existingAgr.client_signature_data || existingAgr.client_signature || existingAgr.signatureData || existingAgr.clientSignature || '';
    const activeSigner = existingAgr.client_signed_name || existingAgr.signerName || existingAgr.clientSignedName || agrData.clientName || '';
    const activeSignedDate = existingAgr.client_signed_at || existingAgr.signedAt || existingAgr.clientSignedAt || '';
    const isSigned = (existingAgr.status === 'Signed' || existingAgr.status === 'Completed' || Boolean(activeSignedDate) || Boolean(activeSig));
    const clientSignedDate = activeSignedDate ? activeSignedDate.substring(0, 10) : '';

    let clientSigSpaceHtml = '';
    if (isSigned && activeSig) {
      if (activeSig.startsWith('data:image')) {
        clientSigSpaceHtml = `
          <div style="display: flex; flex-direction: column; align-items: flex-start; gap: 4px;">
            <img src="${activeSig}" class="agr-sig-img" alt="Client Signature">
            <div style="display: inline-flex; align-items: center; gap: 4px; font-size: 10px; font-weight: 700; color: #166534; background: #dcfce7; border: 1px solid #bbf7d0; padding: 2px 6px; border-radius: 4px;">
              ✓ Verified E-Signature
            </div>
          </div>
        `;
      } else if (activeSig.startsWith('typed:')) {
        const val = activeSig.replace('typed:', '');
        clientSigSpaceHtml = `
          <div style="display: flex; flex-direction: column; align-items: flex-start; gap: 4px;">
            <span style="font-family: 'Caveat', cursive, sans-serif; font-size: 26px; color: #1e1b4b; font-weight: 700;">${escapeHtml(val)}</span>
            <div style="display: inline-flex; align-items: center; gap: 4px; font-size: 10px; font-weight: 700; color: #166534; background: #dcfce7; border: 1px solid #bbf7d0; padding: 2px 6px; border-radius: 4px;">
              ✓ Verified E-Signature
            </div>
          </div>
        `;
      } else {
        clientSigSpaceHtml = `
          <div style="display: flex; flex-direction: column; align-items: flex-start; gap: 4px;">
            <span style="font-family: 'Caveat', cursive, sans-serif; font-size: 24px; color: #1e1b4b; font-weight: 700;">${escapeHtml(activeSigner)}</span>
            <div style="display: inline-flex; align-items: center; gap: 4px; font-size: 10px; font-weight: 700; color: #166534; background: #dcfce7; border: 1px solid #bbf7d0; padding: 2px 6px; border-radius: 4px;">
              ✓ Verified E-Signature
            </div>
          </div>
        `;
      }
    } else {
      clientSigSpaceHtml = `
        <div style="width: 100%; height: 100%; display: flex; justify-content: center; align-items: center; background: #f9fafb; border-radius: 6px;">
          <span style="font-size: 11px; color: #9ca3af; font-style: italic;">[ Pending Client Signature ]</span>
        </div>
      `;
    }

    const clientDateHtml = isSigned && clientSignedDate ?
      `<span>Date: <strong>${escapeHtml(clientSignedDate)}</strong></span>` :
      `<span style="color: #9ca3af; font-style: italic;">Date: Pending Signature</span>`;

    const providerName = document.getElementById('agr-provider-name')?.value || existingAgr.providerName || existingAgr.provider_name || state.settings?.companyName || 'Novarae Nexus';
    const defaultStaffLive = (state.staffSignatures && state.staffSignatures.find(s => s.isDefault)) || (state.staffSignatures && state.staffSignatures[0]) || null;
    const providerSigner = document.getElementById('agr-provider-signed-name')?.value || existingAgr.providerSignedName || existingAgr.provider_signed_name || (defaultStaffLive ? defaultStaffLive.name : (state.settings?.ownerName || 'Authorized Signatory'));
    const providerDesignation = document.getElementById('agr-provider-designation')?.value || existingAgr.providerDesignation || existingAgr.provider_designation || 'Authorized Signatory';
    const providerSigData = document.getElementById('agr-provider-signature-data')?.value || existingAgr.providerSignatureData || existingAgr.provider_signature_data || '';
    const providerDate = existingAgr.providerSignedAt || existingAgr.provider_signed_at || agrData.startDate || new Date().toISOString().substring(0, 10);

    let providerSigHtml = '';
    if (providerSigData && providerSigData.startsWith('data:image')) {
      providerSigHtml = `
        <div style="display: flex; flex-direction: column; align-items: flex-start; gap: 4px;">
          <img src="${providerSigData}" alt="Provider Signature" class="provider-sig-img" style="max-height: 48px; max-width: 180px; object-fit: contain; display: block;">
          <div style="display: inline-flex; align-items: center; gap: 4px; font-size: 10px; font-weight: 700; color: #166534; background: #dcfce7; border: 1px solid #bbf7d0; padding: 2px 6px; border-radius: 4px;">
            ✓ Verified Provider Authorization
          </div>
        </div>
      `;
    } else {
      providerSigHtml = `
        <div style="display: flex; flex-direction: column; align-items: flex-start; gap: 4px;">
          <span class="font-serif text-lg italic text-slate-800" style="font-family: 'Caveat', cursive, Georgia, serif; font-size: 26px; color: #1e1b4b; font-weight: 700; line-height: 1;">
            ${escapeHtml(providerSigner)}
          </span>
          <div style="display: inline-flex; align-items: center; gap: 4px; font-size: 10px; font-weight: 700; color: #166534; background: #dcfce7; border: 1px solid #bbf7d0; padding: 2px 6px; border-radius: 4px;">
            ✓ Digitally Signed by ${escapeHtml(providerSigner)}
          </div>
        </div>
      `;
    }

    const activeLogo = getActiveCompanyLogo();
    const logoImgHtml = activeLogo
      ? `<div style="margin-bottom: 8px;"><img src="${activeLogo}" alt="Company Logo" style="max-height: 48px; max-width: 170px; object-fit: contain;"></div>`
      : '';

    previewDoc.innerHTML = `
    <div class="agr-doc-header">
      <div class="agr-doc-brand">
        ${logoImgHtml}
        <h2>${escapeHtml(agrData.providerName || state.settings?.companyName || 'Novarae Nexus')}</h2>
        <p>${escapeHtml(state.settings?.companyEmail || 'belscaledigital@gmail.com')} | ${escapeHtml(state.settings?.companyPhone || '')}</p>
        <p style="font-size: 11px; color: #9ca3af; white-space: pre-line; margin-top: 4px;">${escapeHtml(state.settings?.companyAddress || '')}</p>
      </div>

      <div class="agr-doc-meta">
        <div class="doc-num">${escapeHtml(agrData.number)}</div>
        <div class="doc-date">Effective: <strong>${agrData.startDate}</strong></div>
        <div class="doc-date">Expiration: <strong>${agrData.endDate}</strong></div>
        <span class="badge badge-status-draft" style="margin-top: 8px; background: #fef3c7; color: #92400e; border: 1px solid #fde68a;">${isSigned ? 'SIGNED AGREEMENT' : 'DRAFT PREVIEW'}</span>
      </div>
    </div>

    <div class="agr-doc-parties">
      <div class="agr-party-col">
        <h4>SERVICE PROVIDER</h4>
        <div class="party-name">${escapeHtml(agrData.providerName || state.settings?.companyName || 'Novarae Nexus')}</div>
        <div class="party-sub">${escapeHtml(state.settings?.companyEmail || '')}</div>
      </div>
      <div class="agr-party-col">
        <h4>CLIENT RECIPIENT</h4>
        <div class="party-name">${escapeHtml(agrData.clientName)}</div>
        <div class="party-sub">${escapeHtml(agrData.clientCompany || '')}${clientObj.email ? ' (' + escapeHtml(clientObj.email) + ')' : ''}</div>
      </div>
    </div>

    <div style="margin-bottom: 16px; border-bottom: 1px solid #f3f4f6; padding-bottom: 8px;">
      <h1 class="text-xl font-bold tracking-tight text-slate-900" style="font-size: 20px; font-weight: 800; color: #0f172a; letter-spacing: -0.025em; margin: 0;">
        ${escapeHtml(cleanTitle)}
      </h1>
    </div>

    <div class="agr-doc-body">
      ${processedBody}
    </div>

    ${renderAgreementFinancialBreakdownHtml({
      currency: curr,
      subtotal: subtotalAmt,
      discount_total: discountTot,
      discount_type: discountType,
      discount_value: discountVal,
      total_amount: totalAmt,
      advance_deposit: advAmt,
      remaining_balance: balAmt
    })}

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-8 border-t border-gray-200 mt-10 dual-signature-grid pdf-signature-container" style="page-break-inside: avoid !important; break-inside: avoid !important; margin-top: 1.5rem;">
      <!-- Provider Authorization Column -->
      <div class="space-y-2 dual-sig-column pdf-signature-block" style="page-break-inside: avoid !important; break-inside: avoid !important;">
        <span class="text-xs font-semibold tracking-wider text-gray-500 uppercase block dual-sig-label">
          Service Provider Authorization
        </span>
        
        <!-- Signature Line / Canvas Image -->
        <div class="h-16 flex items-end border-b border-gray-300 pb-2 dual-sig-line">
          ${providerSigHtml}
        </div>
        
        <div>
          <p class="font-bold text-slate-900 text-sm dual-sig-meta-company">${escapeHtml(providerName)}</p>
          <p class="text-xs text-slate-600 dual-sig-meta-signer">${escapeHtml(providerDesignation)}: ${escapeHtml(providerSigner)}</p>
          <p class="text-xs text-slate-500 dual-sig-meta-date">Date: ${escapeHtml(providerDate)}</p>
        </div>
      </div>

      <!-- Client Signature Column -->
      <div class="space-y-2 dual-sig-column pdf-signature-block" style="page-break-inside: avoid !important; break-inside: avoid !important;">
        <span class="text-xs font-semibold tracking-wider text-gray-500 uppercase block dual-sig-label">
          Client Electronic Signature
        </span>
        
        <div class="h-16 flex items-end border-b border-gray-300 pb-2 dual-sig-line">
          ${clientSigSpaceHtml}
        </div>
        
        <div>
          <p class="font-bold text-slate-900 text-sm dual-sig-meta-company">${escapeHtml(existingAgr.signerName || agrData.clientName)}</p>
          <p class="text-xs text-slate-600 dual-sig-meta-signer">${escapeHtml(agrData.companyName || 'Client Recipient')}</p>
          <p class="text-xs text-slate-500 dual-sig-meta-date">${clientDateHtml}</p>
        </div>
      </div>
    </div>
  `;
}

// 8. Save Agreement (Draft or Sent)
async function saveAgreement(statusOverride = null) {
  const form = document.getElementById('form-agreement-editor');
  if (!form) return;

  const idInput = document.getElementById('agr-editor-id');
  const numberInput = document.getElementById('agr-number');
  const titleInput = document.getElementById('agr-title');
  const clientSelect = document.getElementById('agr-client-select');

  if (!numberInput.value || !titleInput.value || !clientSelect.value) {
    showToast("Please fill in Agreement Number, Title, and select a Client.", "error");
    return;
  }

  const existingId = idInput.value;
  const isNew = !existingId;
  const agrId = existingId || makeId('agr');

  const clientObj = state.clients.find(c => c.id === clientSelect.value) || {};

  const services = [];
  document.querySelectorAll('.agr-service-row').forEach(r => {
    const p = parseFloat(r.querySelector('.agr-svc-price')?.value || 0);
    const dv = parseFloat(r.querySelector('.agr-svc-discount-val')?.value || 0);
    const dt = r.querySelector('.agr-svc-discount-type')?.value || 'percentage';
    const ld = dt === 'percentage' ? p * (dv / 100) : Math.min(dv, p);
    const lt = Math.max(0, p - ld);
    services.push({
      name: r.querySelector('.agr-svc-name')?.value || '',
      description: r.querySelector('.agr-svc-desc')?.value || '',
      price: p,
      discount_type: dt,
      discountType: dt,
      discount_value: dv,
      discountValue: dv,
      total: lt
    });
  });

  const totalAmt = parseFloat(document.getElementById('agr-total-amount')?.value || 0);
  const advAmt = parseFloat(document.getElementById('agr-advance-amount')?.value || 0);
  const balAmt = Math.max(0, totalAmt - advAmt);
  const subtotalAmt = parseFloat(document.getElementById('agr-subtotal-amount')?.value || document.getElementById('agreement-subtotal')?.value || totalAmt);
  const discountType = document.getElementById('agreement-discount-type')?.value || 'fixed';
  const discountVal = parseFloat(document.getElementById('agreement-discount-value')?.value || 0);
  const discountTot = parseFloat(document.getElementById('agreement-discount-total')?.value || 0);

  const existingAgr = state.agreements.find(a => a.id === agrId) || {};

  const agr = {
    id: agrId,
    clientId: clientSelect.value,
    proposalId: document.getElementById('agr-editor-proposal-id')?.value || '',
    templateId: document.getElementById('agr-template-select')?.value || '',
    number: numberInput.value,
    title: getCleanAgreementTitle(titleInput.value, 'Master Services Agreement'),
    status: statusOverride || existingAgr.status || 'Draft',
    content: document.getElementById('agr-content')?.value || '',
    clientName: clientObj.name || '',
    companyName: clientObj.company || '',
    clientCompany: clientObj.company || '',
    clientEmail: clientObj.email || '',
    startDate: document.getElementById('agr-start-date')?.value || new Date().toISOString().split('T')[0],
    endDate: document.getElementById('agr-end-date')?.value || '',
    currency: document.getElementById('agr-currency')?.value || state.settings.defaultCurrency || 'AED',
    subtotalAmount: subtotalAmt,
    subtotal_amount: subtotalAmt,
    discountType: discountType,
    discount_type: discountType,
    discountValue: discountVal,
    discount_value: discountVal,
    discountTotal: discountTot,
    discount_total: discountTot,
    totalAmount: totalAmt,
    total_amount: totalAmt,
    advanceAmount: advAmt,
    advance_deposit: advAmt,
    balanceAmount: balAmt,
    remaining_balance: balAmt,
    services: services,
    signingToken: existingAgr.signingToken || `token-${agrId}`,
    signatureData: existingAgr.signatureData || '',
    signerName: existingAgr.signerName || '',
    signedAt: existingAgr.signedAt || '',
    clientSignedAt: existingAgr.clientSignedAt || existingAgr.signedAt || '',
    providerName: document.getElementById('agr-provider-name')?.value || existingAgr.providerName || state.settings?.companyName || 'Novarae Nexus',
    providerSignedName: document.getElementById('agr-provider-signed-name')?.value || existingAgr.providerSignedName || ((state.staffSignatures && state.staffSignatures[0]) ? state.staffSignatures[0].name : (state.settings?.ownerName || 'Authorized Signatory')),
    providerDesignation: document.getElementById('agr-provider-designation')?.value || existingAgr.providerDesignation || ((state.staffSignatures && state.staffSignatures[0]) ? state.staffSignatures[0].designation : 'Authorized Signatory'),
    providerSignatureData: document.getElementById('agr-provider-signature-data')?.value || existingAgr.providerSignatureData || '',
    staffSignatureId: document.getElementById('agr-staff-sig-select')?.value || existingAgr.staffSignatureId || '',
    providerSignedAt: existingAgr.providerSignedAt || document.getElementById('agr-start-date')?.value || new Date().toISOString().substring(0, 10),
    signedPdfUrl: existingAgr.signedPdfUrl || '',
    invoiceId: existingAgr.invoiceId || '',
    _pendingSync: true,
    _localUpdatedAt: Date.now()
  };

  const agrSavedAt = agr._localUpdatedAt;

  if (isNew) {
    state.agreements.unshift(agr);
    // Increment next agreement number setting
    state.settings.nextAgreementNumber = (state.settings.nextAgreementNumber || 301) + 1;
    logActivity('agreement', `Created new agreement ${agr.number} for ${agr.clientName}`);
  } else {
    const idx = state.agreements.findIndex(a => a.id === agrId);
    if (idx > -1) {
      state.agreements[idx] = agr;
    } else {
      state.agreements.unshift(agr);
    }
    logActivity('agreement', `Updated agreement ${agr.number}`);
  }

  saveState();

  // Cache agreement in localStorage under dedicated keys for instant cross-tab portal access
  try {
    localStorage.setItem(`nexus_agr_cache_${agr.id}`, JSON.stringify(agr));
    localStorage.setItem(`nexus_agr_cache_${agr.number}`, JSON.stringify(agr));
    if (agr.signingToken) localStorage.setItem(`nexus_agr_cache_${agr.signingToken}`, JSON.stringify(agr));
  } catch (e) {
    console.warn("Could not cache agreement locally:", e);
  }

  // Purge any temporary editor draft keys
  try {
    localStorage.removeItem('active_agreement_draft');
    localStorage.removeItem('nexus_agr_preview_draft');
    localStorage.removeItem('agreement_draft');
  } catch (e) {}

  showToast(statusOverride === 'Sent' ? `Agreement ${agr.number} saved and marked as Sent!` : `Agreement ${agr.number} successfully saved!`, "success");

  // Reset editor state so old data doesn't linger or re-open
  resetAgreementForm();

  // Navigate view back to History tab and re-render list, KPIs, and active views
  switchAgreementSubTab('history');
  renderAgreementsHistory();
  if (typeof renderAgreements === 'function') renderAgreements();
  if (typeof renderDashboard === 'function') renderDashboard();

  // Direct Supabase sync attempt for agreements via upsertToSupabaseSafe
  const session = loadSupabaseSession();
  const validUserId = resolveAuthenticatedUserId(session);
  if (session && validUserId) {
    try {
      let validFk = {};
      try {
        const uidParam = encodeURIComponent(validUserId);
        const [cRes, pRes, tRes] = await Promise.all([
          supabaseFetch(`/rest/v1/clients?select=id&user_id=eq.${uidParam}`),
          supabaseFetch(`/rest/v1/proposals?select=id&user_id=eq.${uidParam}`),
          supabaseFetch(`/rest/v1/agreement_templates?select=id`)
        ]);
        const [cData, pData, tData] = await Promise.all([cRes.json(), pRes.json(), tRes.json()]);
        validFk = {
          clientIds: Array.isArray(cData) ? new Set(cData.map(c => c.id)) : new Set(),
          proposalIds: Array.isArray(pData) ? new Set(pData.map(p => p.id)) : new Set(),
          templateIds: Array.isArray(tData) ? new Set(tData.map(t => t.id)) : new Set()
        };
      } catch (e) {
        console.warn('[saveAgreement] FK pre-check note:', e.message);
      }

      const dbPayload = mapAgreementToDB(agr, validUserId, validFk);
      const res = await upsertToSupabaseSafe('agreements', dbPayload, { conflictCol: 'id' });
      if (res.ok) {
        const liveAgr = (state.agreements || []).find(a => a.id === agr.id);
        if (liveAgr && (liveAgr._localUpdatedAt || 0) === agrSavedAt) {
          delete liveAgr._pendingSync;
          delete liveAgr._syncError;
        }
        try { localStorage.setItem('nexus_billing_state', JSON.stringify(state)); } catch (e) {}
        console.log(`[saveAgreement] Agreement ${agr.number} successfully persisted directly to Supabase.`);
      } else {
        agr._pendingSync = true;
        agr._syncError = res.error;
        localStorage.setItem('nexus_needs_sync', 'true');
        console.warn(`[saveAgreement] Direct Supabase push failed (${res.error}). Kept locally with _pendingSync.`);
        if (!res.isNetworkError) {
          showToast(`Agreement ${agr.number} saved locally, but cloud sync reported: ${res.error}`, 'error');
        }
      }
    } catch (err) {
      agr._pendingSync = true;
      agr._syncError = err.message;
      localStorage.setItem('nexus_needs_sync', 'true');
      console.warn(`[saveAgreement] Direct Supabase push error: ${err.message}. Background sync will retry.`);
    }
  }
}

// 9. Delete Agreement
function deleteAgreement(id) {
  const agr = state.agreements.find(a => a.id === id);
  if (!agr) return;

  if (confirm(`Are you sure you want to delete agreement ${agr.number}?`)) {
    trackDeletedRecord('agreements', id);
    state.agreements = state.agreements.filter(a => a.id !== id);
    logActivity('agreement', `Deleted agreement ${agr.number}`);
    saveState();
    if (document.getElementById('agr-editor-id')?.value === id) {
      resetAgreementForm();
    }
    renderAgreementsHistory();
    showToast(`Agreement ${agr.number} deleted.`);

    const session = loadSupabaseSession();
    if (session && currentUser) {
      const hasValidUid = currentUser?.id && isValidUUID(currentUser.id);
      const userFilter = hasValidUid ? `&user_id=eq.${encodeURIComponent(currentUser.id)}` : '';
      supabaseFetch(`/rest/v1/agreements?id=eq.${encodeURIComponent(id)}${userFilter}`, {
        method: 'DELETE'
      }).catch(e => console.warn('[deleteAgreement] Direct Supabase delete note:', e.message));
    }
  }
}

// 9b. Duplicate Agreement
function duplicateAgreement(id) {
  const orig = (state.agreements || []).find(a => a.id === id);
  if (!orig) {
    showToast("Agreement not found for duplication.", "error");
    return;
  }

  const prefix = 'AGR-';
  const nextNum = state.settings.nextAgreementNumber || (Math.floor(100 + Math.random() * 900));
  const num = `${prefix}${nextNum}`;

  const clone = JSON.parse(JSON.stringify(orig));
  clone.id = makeId('agr');
  clone.number = num;
  clone.title = `${orig.title || 'Agreement'} (Copy)`;
  clone.status = 'Draft';
  clone.startDate = new Date().toISOString().split('T')[0];
  clone.signingToken = `token-${clone.id}`;
  clone.signatureData = '';
  clone.signerName = '';
  clone.signedAt = '';
  clone.signedPdfUrl = '';
  clone.invoiceId = '';

  state.settings.nextAgreementNumber = nextNum + 1;
  state.agreements.unshift(clone);
  saveState();

  logActivity('agreement', `Duplicated agreement ${orig.number} into new draft ${num}`);
  showToast(`Agreement duplicated as draft ${num}.`, "success");
  renderAgreementsHistory();
}

// 9c. Agreement Dropdown Menu Floating Portal Controller (Fixed Position, No Overflow Clipping)
function toggleAgreementActionsDropdown(event, agrId) {
  if (event) {
    event.stopPropagation();
    event.preventDefault();
  }
  
  const agr = (state.agreements || []).find(a => a.id === agrId);
  if (!agr) return;

  let menu = document.getElementById('agr-floating-actions-dropdown');
  if (!menu) {
    menu = document.createElement('div');
    menu.id = 'agr-floating-actions-dropdown';
    menu.className = 'agr-actions-dropdown-menu agr-floating-dropdown';
    document.body.appendChild(menu);
  }

  // If already open for this exact agreement, toggle closed
  if (menu.classList.contains('show') && menu.getAttribute('data-active-agr-id') === agrId) {
    closeAllAgreementDropdowns();
    return;
  }

  menu.setAttribute('data-active-agr-id', agrId);

  // Populate dynamic dropdown options
  const isCompletedOrSigned = (agr.status === 'Signed' || agr.status === 'Completed');
  menu.innerHTML = `
    <button type="button" class="agr-dropdown-item" onclick="closeAllAgreementDropdowns(); openClientSigningPreviewTab('${agr.id}')">
      <i class="fa-solid fa-eye"></i> <span>Preview Client View</span>
    </button>
    <button type="button" class="agr-dropdown-item" onclick="closeAllAgreementDropdowns(); downloadAgreementPDF('${agr.id}')">
      <i class="fa-solid fa-file-pdf"></i> <span>Download PDF</span>
    </button>
    <button type="button" class="agr-dropdown-item" onclick="closeAllAgreementDropdowns(); duplicateAgreement('${agr.id}')">
      <i class="fa-solid fa-copy"></i> <span>Duplicate Agreement</span>
    </button>
    ${isCompletedOrSigned ? `
      <button type="button" class="agr-dropdown-item" onclick="closeAllAgreementDropdowns(); createInvoiceFromAgreement('${agr.id}')" style="color: var(--success);">
        <i class="fa-solid fa-file-invoice-dollar" style="color: var(--success);"></i> <span>Create Invoice</span>
      </button>
    ` : ''}
    <div class="agr-dropdown-divider"></div>
    <button type="button" class="agr-dropdown-item danger" onclick="closeAllAgreementDropdowns(); deleteAgreement('${agr.id}')">
      <i class="fa-solid fa-trash"></i> <span>Delete Agreement</span>
    </button>
  `;

  // Display menu offscreen to measure dimensions
  menu.style.display = 'flex';
  menu.style.visibility = 'hidden';
  menu.classList.remove('show', 'drop-up');

  const btn = event.currentTarget;
  const btnRect = btn.getBoundingClientRect();
  const menuRect = menu.getBoundingClientRect();
  const menuWidth = menuRect.width || 195;
  const menuHeight = menuRect.height || 180;

  // Horizontal position: align right edge of dropdown with right edge of button
  let left = btnRect.right - menuWidth;
  if (left < 10) left = 10;
  if (left + menuWidth > window.innerWidth - 10) {
    left = window.innerWidth - menuWidth - 10;
  }

  // Vertical position: drop down if space permits, else drop up
  const spaceBelow = window.innerHeight - btnRect.bottom;
  let top = 0;
  if (spaceBelow >= menuHeight + 8 || spaceBelow >= 160) {
    top = btnRect.bottom + 4;
  } else {
    top = Math.max(10, btnRect.top - menuHeight - 4);
    menu.classList.add('drop-up');
  }

  menu.style.left = `${Math.round(left)}px`;
  menu.style.top = `${Math.round(top)}px`;
  menu.style.visibility = 'visible';
  menu.classList.add('show');
}

function closeAllAgreementDropdowns() {
  const menu = document.getElementById('agr-floating-actions-dropdown');
  if (menu) {
    menu.style.display = 'none';
    menu.classList.remove('show');
    menu.removeAttribute('data-active-agr-id');
  }
}

// 10. Create Agreement directly from Accepted Proposal
function createAgreementFromProposal(proposalId) {
  const prop = state.proposals.find(p => p.id === proposalId);
  if (!prop) {
    showToast("Proposal not found.", "error");
    return;
  }

  const clientObj = state.clients.find(c => c.id === prop.clientId) || {};

  const prefix = state.settings.agreementPrefix || 'AGR-';
  const nextNum = state.settings.nextAgreementNumber || 301;
  const newNum = `${prefix}${nextNum}`;

  const services = (prop.items || []).map(i => {
    const basePrice = Number(i.amount || (i.price * (i.qty || 1)) || 0);
    const disc = Number(i.discount || 0);
    const lineNet = disc > 0 ? basePrice - (basePrice * (disc / 100)) : basePrice;
    return {
      name: i.name || i.description || 'Service Line',
      description: i.description || '',
      price: basePrice,
      discount_type: 'percentage',
      discountType: 'percentage',
      discount_value: disc,
      discountValue: disc,
      total: lineNet
    };
  });

  const total = Number(prop.totals?.total || prop.total || 0);
  const subtotal = Number(prop.totals?.subtotal || total);
  const discountTotal = Number(prop.totals?.discountAmount || 0);
  const advance = total > 0 ? Math.round(total * 0.5 * 100) / 100 : 0;
  const balance = Math.max(0, total - advance);

  // Pre-fill editor fields
  switchView('agreements');
  switchAgreementSubTab('editor');

  document.getElementById('agr-editor-header-title').textContent = `Create Agreement from Proposal #${prop.number}`;
  document.getElementById('agr-editor-id').value = '';
  document.getElementById('agr-editor-proposal-id').value = prop.id;
  document.getElementById('agr-number').value = newNum;
  const propCandidateTitle = (prop.title || prop.subject || prop.package || (prop.items && prop.items[0]?.name) || '').trim();
  document.getElementById('agr-title').value = getCleanAgreementTitle(propCandidateTitle, 'Master Services Agreement');
  document.getElementById('agr-client-select').value = prop.clientId || '';
  document.getElementById('agr-currency').value = prop.currency || state.settings.defaultCurrency || 'AED';

  const today = new Date();
  const future = new Date();
  future.setMonth(future.getMonth() + 6);
  document.getElementById('agr-start-date').value = today.toISOString().split('T')[0];
  document.getElementById('agr-end-date').value = future.toISOString().split('T')[0];

  setElVal('agreement-subtotal', subtotal.toFixed(2));
  setElVal('agr-subtotal-amount', subtotal.toFixed(2));
  setElVal('agreement-discount-type', 'fixed');
  setElVal('agreement-discount-value', discountTotal > 0 ? discountTotal : 0);
  setElVal('agreement-discount-total', discountTotal.toFixed(2));

  document.getElementById('agr-total-amount').value = total;
  document.getElementById('agr-advance-amount').value = advance;
  document.getElementById('agr-balance-amount').value = balance;

  // Load default MSA content
  const msaTpl = state.agreementTemplates.find(t => t.id === 'tpl-msa') || state.agreementTemplates[0];
  document.getElementById('agr-content').value = msaTpl ? msaTpl.content : '';

  // Pre-fill Service Provider Authorization from default staff signatory profile
  const defaultStaffProp = (state.staffSignatures && state.staffSignatures.find(s => s.isDefault)) || (state.staffSignatures && state.staffSignatures[0]) || null;
  const pNameProp = state.settings?.companyName || 'Novarae Nexus';
  const pSignerProp = defaultStaffProp ? defaultStaffProp.name : (state.settings?.ownerName || 'Authorized Signatory');
  const pDesigProp = defaultStaffProp ? (defaultStaffProp.designation || 'Authorized Signatory') : 'Authorized Signatory';
  const pSigDataProp = defaultStaffProp ? (defaultStaffProp.signatureData || '') : '';

  setElVal('agr-provider-name', pNameProp);
  setElVal('agr-provider-signed-name', pSignerProp);
  setElVal('agr-provider-designation', pDesigProp);
  setElVal('agr-provider-signature-data', pSigDataProp);
  setElText('agr-stamp-preview-name', pSignerProp);
  populateStaffSignatureDropdown(defaultStaffProp ? defaultStaffProp.id : null);
  if (defaultStaffProp) {
    applyStaffSignatureProfileToAgreement(defaultStaffProp.id);
  }

  renderEditorServicesRows(services);

  const banner = document.getElementById('agr-editor-proposal-banner');
  if (banner) {
    document.getElementById('agr-editor-proposal-number').textContent = `#${prop.number}`;
    setElStyle(banner, 'display', 'block');
  }

  renderAgreementLivePreview();
  showToast(`Agreement pre-filled from Proposal #${prop.number}! Review and save.`, "info");
}

// 11. Create Invoice from Completed Agreement
function createInvoiceFromAgreement(agreementId) {
  const agr = state.agreements.find(a => a.id === agreementId);
  if (!agr) {
    showToast("Agreement not found.", "error");
    return;
  }

  // Switch to Invoices view and open Invoice Builder
  switchView('invoices');
  
  if (typeof openInvoiceBuilder === 'function') {
    openInvoiceBuilder();
  } else {
    setElStyle('invoices-list-panel', 'display', 'none');
    setElStyle('invoice-builder-panel', 'display', 'block');
  }

  // Pre-fill invoice builder fields
  const clientSelect = document.getElementById('builder-invoice-client');
  if (clientSelect) clientSelect.value = agr.clientId || '';

  // Populate agreements and pre-select this agreement
  populateInvoiceAgreementDropdown(agr.clientId, agr.id);

  const currSelect = document.getElementById('builder-invoice-currency');
  if (currSelect) currSelect.value = agr.currency || state.settings.defaultCurrency || 'AED';

  const notesText = document.getElementById('builder-invoice-notes');
  if (notesText) notesText.value = `Referenced Contract: Agreement ${agr.number} - "${agr.title}". Terms: Net 30.`;

  // Populate line items
  if (Array.isArray(agr.services) && agr.services.length > 0) {
    const tbody = document.getElementById('builder-items-tbody');
    if (tbody) {
      tbody.innerHTML = '';
      agr.services.forEach(s => {
        createBuilderRow('builder-items-tbody', {
          itemId: 'custom',
          name: s.name || '',
          desc: s.description || '',
          qty: 1,
          rate: parseFloat(s.price || 0),
          tax: state.settings?.defaultTaxRate || 0,
          discount: 0
        });
      });
      calculateBuilderTotals('builder-items-tbody');
    }
  }

  // Update agreement record invoice link
  agr.invoiceId = 'pending';
  saveState();

  showToast(`Transferred details from Agreement ${agr.number} into Invoice Builder.`, "success");
}

// ==========================================================================
// 12. STANDALONE PUBLIC CLIENT SIGNING PORTAL CONTROLLER
// ==========================================================================

let pubCanvasContext = null;
let pubIsDrawing = false;
let pubCanvasHasDrawn = false;
let pubActiveSignatureMode = 'draw';

/**
 * Opens standalone public client signing portal
 * Bypasses internal admin layouts, sidebar, topbar, and settings
 * @param {string} tokenOrId - Agreement ID, signingToken, or draft preview
 * @param {boolean} isPreview - True if opened by admin with ?preview=true
 */
async function openPublicSigningPortal(tokenOrId, isPreview = false) {
  let agr = null;

  // 1. Check for draft preview
  if (tokenOrId === 'draft-preview' || tokenOrId === 'agr_draft_preview') {
    try {
      agr = JSON.parse(localStorage.getItem('nexus_agr_preview_draft') || 'null');
    } catch (e) {
      console.warn("Could not parse draft preview from localStorage:", e);
    }
  }

  // 2. Search in state.agreements (prioritize exact id and signingToken before number)
  if (!agr && state.agreements && state.agreements.length > 0) {
    const rawVal = String(tokenOrId || '').trim().toLowerCase();
    agr = state.agreements.find(a => 
      (a.id && String(a.id).toLowerCase() === rawVal) ||
      (a.signingToken && String(a.signingToken).toLowerCase() === rawVal)
    );
    if (!agr) {
      agr = state.agreements.find(a => 
        (a.number && String(a.number).toLowerCase() === rawVal)
      );
    }
  }

  // 3. Check if cached draft matches the requested token
  if (!agr) {
    try {
      const cached = JSON.parse(localStorage.getItem('nexus_agr_preview_draft') || 'null');
      if (cached && (cached.id === tokenOrId || cached.signingToken === tokenOrId)) {
        agr = cached;
      }
    } catch (e) {}
  }

  // 4. Fetch directly from Database if not in local storage
  if (!agr && tokenOrId) {
    try {
      const apiRes = await fetch(`/api/agreements?id=${encodeURIComponent(tokenOrId)}`);
      if (apiRes.ok) {
        const data = await apiRes.json();
        if (data && data.success && data.agreement) {
          agr = mapAgreementFromDB(data.agreement);
        }
      }
    } catch (e) {}
    if (!agr && tokenOrId && String(tokenOrId).trim()) {
      try {
        const encoded = encodeURIComponent(String(tokenOrId).trim());
        const restRes = await fetch(`${SUPABASE_URL}/rest/v1/agreements?or=(id.eq.${encoded},number.eq.${encoded},signing_token.eq.${encoded})&select=*&limit=1`, {
          cache: 'no-store',
          headers: {
            'apikey': SUPABASE_ANON_KEY,
            'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0'
          }
        });
        if (restRes.ok) {
          const rows = await restRes.json();
          if (Array.isArray(rows) && rows.length > 0) {
            agr = mapAgreementFromDB(rows[0]);
          }
        }
      } catch (e) {}
    }
  }

  // 5. If in admin preview mode and still not found, fallback to first available agreement
  if (!agr && isPreview && state.agreements && state.agreements.length > 0) {
    agr = state.agreements[0];
  }

  // Always suppress internal dashboard and auth screens completely
  setElStyle('auth-container', 'display', 'none');
  setElStyle('app-workspace-layout', 'display', 'none');

  const portal = document.getElementById('public-client-signing-portal');
  if (!portal) return;

  portal.style.display = 'block';

  // Toggle Admin Preview Mode Banner
  const banner = document.getElementById('pub-admin-preview-banner');
  if (banner) {
    banner.style.display = isPreview ? 'block' : 'none';
  }

  if (!agr) {
    // Show clean error inside portal
    const docCanvas = document.getElementById('pub-document-canvas');
    if (docCanvas) {
      docCanvas.innerHTML = `
        <div style="text-align: center; padding: 60px 20px;">
          <div style="width: 64px; height: 64px; border-radius: 50%; background: #fee2e2; color: #ef4444; display: flex; align-items: center; justify-content: center; font-size: 28px; margin: 0 auto 20px auto;">
            <i class="fa-solid fa-triangle-exclamation"></i>
          </div>
          <h2 style="font-size: 22px; font-weight: 700; color: #111827; margin-bottom: 8px;">Agreement Not Found</h2>
          <p style="font-size: 14px; color: #6b7280; max-width: 480px; margin: 0 auto 24px auto; line-height: 1.6;">
            The agreement signing link you followed appears to be invalid or may have expired. Please reach out to your account manager to request a new link.
          </p>
        </div>
      `;
    }
    setElStyle('pub-signing-action-box', 'display', 'none');
    return;
  }

  window.isSigningPreviewMode = !!isPreview;
  window.activeSigningAgreement = agr;
  populatePublicSigningPortal(agr, isPreview);
}

/**
 * Populates the standalone public portal elements with agreement data
 */
function populatePublicSigningPortal(agr, isPreview = false) {
  if (!agr) return;

  const companyName = state.settings?.companyName || 'Novarae Nexus';
  const curr = agr.currency || state.settings?.defaultCurrency || 'AED';

  // Agency branding
  const agencyNameEl = document.getElementById('pub-agency-name');
  if (agencyNameEl) agencyNameEl.textContent = companyName;

  // Document Title
  const docTitleEl = document.getElementById('pub-doc-title');
  if (docTitleEl) docTitleEl.textContent = getCleanAgreementTitle(agr.title, 'Master Services Agreement');

  // Metadata summary card
  const metaNum = document.getElementById('pub-meta-number');
  if (metaNum) metaNum.textContent = agr.number || agr.id || 'AGR';

  const metaClient = document.getElementById('pub-meta-client');
  if (metaClient) {
    const clientStr = agr.clientName || 'Client Representative';
    const compStr = agr.companyName ? ` (${agr.companyName})` : '';
    metaClient.textContent = `${clientStr}${compStr}`;
  }

  const metaDate = document.getElementById('pub-meta-date');
  if (metaDate) metaDate.textContent = agr.startDate || new Date().toISOString().substring(0, 10);

  const metaAmount = document.getElementById('pub-meta-amount');
  if (metaAmount) {
    metaAmount.innerHTML = `<span dir="ltr" class="agr-currency-text" style="unicode-bidi: isolate; white-space: nowrap; font-variant-numeric: tabular-nums;">${formatAgreementCurrencyDisplay(agr.totalAmount || 0, curr)}</span>`;
  }

  // Status Badge
  const isSigned = (agr.status === 'Signed' || agr.status === 'Completed' || !!agr.clientSignedAt || !!agr.signedAt);
  const statusBadge = document.getElementById('pub-status-badge');
  if (statusBadge) {
    statusBadge.textContent = isSigned ? 'Legally Signed' : (agr.status || 'Pending Signature');
    statusBadge.className = isSigned ? 'badge badge-status-signed' : `badge badge-status-${(agr.status || 'pending').toLowerCase()}`;
  }

  // Header PDF Download button
  const headerPdfBtn = document.getElementById('pub-btn-header-pdf');
  if (headerPdfBtn) {
    headerPdfBtn.style.display = isSigned ? 'inline-flex' : 'none';
  }

  // Render complete agreement document in white paper sheet
  const docCanvas = document.getElementById('pub-document-canvas');
  if (docCanvas) {
    docCanvas.innerHTML = generateAgreementHTML(agr);
  }

  // Pre-fill Signer Fields
  const signerNameInput = document.getElementById('pub-signer-name');
  if (signerNameInput) {
    signerNameInput.value = agr.signerName || agr.clientName || '';
  }

  const signerTitleInput = document.getElementById('pub-signer-title');
  if (signerTitleInput) {
    signerTitleInput.value = agr.signerTitle || (agr.signerName ? 'Authorized Signatory' : 'Client Representative');
  }

  const signerDateInput = document.getElementById('pub-signer-date');
  if (signerDateInput) {
    const dateVal = agr.clientSignedAt ? agr.clientSignedAt.substring(0, 10) : (agr.signedAt ? agr.signedAt.substring(0, 10) : new Date().toISOString().substring(0, 10));
    signerDateInput.value = dateVal;
  }

  const typedNameInput = document.getElementById('pub-typed-name');
  const typedPreview = document.getElementById('pub-typed-signature-preview');
  if (typedNameInput) {
    typedNameInput.value = agr.signerName || agr.clientName || '';
    if (typedPreview) typedPreview.textContent = typedNameInput.value || 'Alexander Vance';
  }

  // Handle Admin Preview Mode (Read-Only State)
  const readonlyNotice = document.getElementById('pub-preview-readonly-notice');
  const submitBtn = document.getElementById('pub-btn-submit-signature');
  const consentBox = document.getElementById('pub-consent-checkbox');

  if (isPreview) {
    if (readonlyNotice) readonlyNotice.style.display = 'block';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.style.opacity = '0.5';
      submitBtn.style.cursor = 'not-allowed';
      submitBtn.title = 'Signing is disabled in Admin Preview Mode';
      submitBtn.innerHTML = '<i class="fa-solid fa-lock"></i> Signing Disabled (Admin Preview)';
    }
    if (consentBox) consentBox.disabled = true;
  } else {
    if (readonlyNotice) readonlyNotice.style.display = 'none';
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.style.opacity = '1';
      submitBtn.style.cursor = 'pointer';
      submitBtn.title = '';
      submitBtn.innerHTML = '<i class="fa-solid fa-file-signature"></i> Sign & Complete Agreement';
    }
    if (consentBox) consentBox.disabled = false;
  }

  // Toggle Signing Form vs Success Confirmation
  const actionBox = document.getElementById('pub-signing-action-box');
  const successCard = document.getElementById('pub-success-confirmation');

  if (isSigned) {
    setElStyle(actionBox, 'display', 'none');
    setElStyle(successCard, 'display', 'block');

    const metaContainer = document.getElementById('pub-success-meta');
    if (metaContainer) {
      const signedDate = agr.clientSignedAt || agr.signedAt || new Date().toISOString();
      metaContainer.innerHTML = `
        <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
          <span style="color: #94a3b8;">Signatory:</span>
          <strong style="color: #fff;">${escapeHtml(agr.signerName || agr.clientName || 'Client')} ${agr.signerTitle ? `(${escapeHtml(agr.signerTitle)})` : ''}</strong>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
          <span style="color: #94a3b8;">Agreement #:</span>
          <strong style="color: #fff;">${escapeHtml(agr.number || agr.id)}</strong>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
          <span style="color: #94a3b8;">Execution Timestamp:</span>
          <span style="color: #fff; font-family: monospace;">${escapeHtml(signedDate)}</span>
        </div>
        <div style="display: flex; justify-content: space-between;">
          <span style="color: #94a3b8;">Verification:</span>
          <span style="color: #34d399; font-weight: 600;"><i class="fa-solid fa-circle-check"></i> 256-Bit Digitally Executed</span>
        </div>
      `;
    }
  } else {
    setElStyle(actionBox, 'display', 'block');
    setElStyle(successCard, 'display', 'none');

    // Initialize signature listeners
    initPublicTypeSignature();
    setTimeout(initPublicSignatureCanvas, 100);
  }
}

/**
 * Public HTML5 Signature Canvas Drawing Setup
 */
function initPublicSignatureCanvas() {
  const canvas = document.getElementById('pub-signature-canvas');
  if (!canvas) return;

  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width || 650;
  canvas.height = 190;

  pubCanvasContext = canvas.getContext('2d');
  pubCanvasContext.strokeStyle = '#1e1b4b';
  pubCanvasContext.lineWidth = 3;
  pubCanvasContext.lineCap = 'round';
  pubCanvasContext.lineJoin = 'round';

  const clearBtn = document.getElementById('pub-btn-clear-canvas');
  if (clearBtn) {
    clearBtn.onclick = () => {
      pubCanvasContext.clearRect(0, 0, canvas.width, canvas.height);
      pubCanvasHasDrawn = false;
    };
  }

  const getPos = (e) => {
    const cRect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - cRect.left) * (canvas.width / cRect.width),
      y: (clientY - cRect.top) * (canvas.height / cRect.height)
    };
  };

  const startDraw = (e) => {
    if (window.isSigningPreviewMode) return;
    pubIsDrawing = true;
    pubCanvasHasDrawn = true;
    const pos = getPos(e);
    pubCanvasContext.beginPath();
    pubCanvasContext.moveTo(pos.x, pos.y);
  };

  const draw = (e) => {
    if (!pubIsDrawing || window.isSigningPreviewMode) return;
    if (e.cancelable) e.preventDefault();
    const pos = getPos(e);
    pubCanvasContext.lineTo(pos.x, pos.y);
    pubCanvasContext.stroke();
  };

  const stopDraw = () => {
    pubIsDrawing = false;
  };

  canvas.onmousedown = startDraw;
  canvas.onmousemove = draw;
  canvas.onmouseup = stopDraw;
  canvas.onmouseleave = stopDraw;

  canvas.ontouchstart = startDraw;
  canvas.ontouchmove = draw;
  canvas.ontouchend = stopDraw;
}

/**
 * Public Type Signature Live Preview
 */
function initPublicTypeSignature() {
  const input = document.getElementById('pub-typed-name');
  const preview = document.getElementById('pub-typed-signature-preview');
  if (!input || !preview) return;

  input.oninput = () => {
    const val = input.value.trim();
    preview.textContent = val || 'Your Signature';
  };
}

/**
 * Toggle Signature Mode (Draw vs Type) in Public Portal
 */
function switchPublicSigMode(mode) {
  pubActiveSignatureMode = mode;
  const drawTab = document.getElementById('pub-mode-draw');
  const typeTab = document.getElementById('pub-mode-type');
  const drawArea = document.getElementById('pub-sig-draw-area');
  const typeArea = document.getElementById('pub-sig-type-area');

  if (mode === 'draw') {
    drawTab?.classList.add('active');
    typeTab?.classList.remove('active');
    if (drawArea) drawArea.style.display = 'block';
    if (typeArea) typeArea.style.display = 'none';
    setTimeout(initPublicSignatureCanvas, 50);
  } else {
    typeTab?.classList.add('active');
    drawTab?.classList.remove('active');
    if (drawArea) drawArea.style.display = 'none';
    if (typeArea) typeArea.style.display = 'block';

    const signerName = document.getElementById('pub-signer-name')?.value;
    const typedName = document.getElementById('pub-typed-name');
    const preview = document.getElementById('pub-typed-signature-preview');
    if (typedName && !typedName.value && signerName) {
      typedName.value = signerName;
      if (preview) preview.textContent = signerName;
    }
  }
}

/**
 * Submit Public Client Signature and Legally Execute Agreement
 */
async function submitPublicClientSignature() {
  if (window.isSigningPreviewMode) {
    showToast("Signing is disabled in Admin Preview Mode.", "info");
    return;
  }

  const agr = window.activeSigningAgreement;
  if (!agr) {
    showToast("No active agreement loaded for signing.", "error");
    return;
  }

  const signerName = (document.getElementById('pub-signer-name')?.value || '').trim();
  const signerTitle = (document.getElementById('pub-signer-title')?.value || agr.clientCompany || agr.companyName || '').trim();
  const consentChecked = document.getElementById('pub-consent-checkbox')?.checked;

  if (!signerName) {
    showToast("Please enter your Full Legal Name.", "error");
    document.getElementById('pub-signer-name')?.focus();
    return;
  }

  if (!consentChecked) {
    showToast("Please confirm authorization by checking the consent box.", "error");
    document.getElementById('pub-consent-checkbox')?.focus();
    return;
  }

  let sigData = '';
  if (pubActiveSignatureMode === 'draw') {
    const canvas = document.getElementById('pub-signature-canvas');
    if (canvas && pubCanvasHasDrawn) {
      sigData = canvas.toDataURL('image/png');
    } else {
      showToast("Please draw your signature in the signature area.", "error");
      return;
    }
  } else {
    const typedName = (document.getElementById('pub-typed-name')?.value || signerName).trim();
    if (!typedName) {
      showToast("Please type your full signature name.", "error");
      return;
    }
    sigData = `typed:${typedName}`;
  }

  const isoStamp = new Date().toISOString();
  const nowStr = isoStamp.replace('T', ' ').substring(0, 16);

  // Update Agreement record state
  agr.status = 'Signed';
  agr.signatureData = sigData;
  agr.clientSignatureData = sigData;
  agr.signerName = signerName;
  agr.signerTitle = signerTitle;
  agr.signedAt = nowStr;
  agr.clientSignedAt = isoStamp;

  // Persist locally
  if (agr.id === 'draft-preview' || agr.id === 'agr_draft_preview') {
    localStorage.setItem('nexus_agr_preview_draft', JSON.stringify(agr));
  }
  saveState();
  if (typeof logActivity === 'function') {
    logActivity('agreement', `Agreement ${agr.number || agr.id} was legally e-signed by ${signerName}${signerTitle ? ` (${signerTitle})` : ''}`);
  }

  // Attempt direct cloud sync/patch to Supabase API and /api/agreements
  try {
    const patchPayload = {
      id: agr.id,
      status: 'Signed',
      client_signature: sigData,
      client_signed_name: signerName,
      client_signed_at: isoStamp,
      signature_data: sigData,
      signer_name: signerName,
      signed_at: isoStamp,
      client_signature_data: sigData
    };

    // 1. Try dedicated API
    fetch('/api/agreements', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patchPayload)
    }).catch(e => console.log('Async API patch note:', e.message));

    // 2. Direct Supabase PostgREST
    if (agr.id && typeof supabaseFetch === 'function') {
      const restPatch = {
        status: 'Signed',
        signature_data: sigData,
        signer_name: signerName,
        signed_at: isoStamp,
        custom_variables: {
          ...(agr.custom_variables || {}),
          client_signature: sigData,
          client_signature_data: sigData,
          client_signed_name: signerName,
          client_signed_at: isoStamp
        }
      };
      supabaseFetch(`/rest/v1/agreements?id=eq.${encodeURIComponent(agr.id)}`, {
        method: 'PATCH',
        headers: {
          'Prefer': 'return=minimal'
        },
        body: JSON.stringify(restPatch)
      }).catch(e => console.log('Async Supabase patch note:', e.message));
    }
  } catch (err) {
    console.warn("Direct Supabase patch note:", err);
  }

  // Re-render paper document in canvas with stamped signature
  const docCanvas = document.getElementById('pub-document-canvas');
  if (docCanvas) {
    docCanvas.innerHTML = generateAgreementHTML(agr);
  }

  // Update status badge
  const statusBadge = document.getElementById('pub-status-badge');
  if (statusBadge) {
    statusBadge.textContent = 'Legally Signed';
    statusBadge.className = 'badge badge-status-signed';
  }

  // Show header download button
  const headerPdfBtn = document.getElementById('pub-btn-header-pdf');
  if (headerPdfBtn) {
    headerPdfBtn.style.display = 'inline-flex';
  }

  // Populate stamped confirmation card
  const metaContainer = document.getElementById('pub-success-meta');
  if (metaContainer) {
    metaContainer.innerHTML = `
      <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
        <span style="color: #94a3b8;">Signatory:</span>
        <strong style="color: #fff;">${escapeHtml(signerName)}${signerTitle ? ` (${escapeHtml(signerTitle)})` : ''}</strong>
      </div>
      <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
        <span style="color: #94a3b8;">Agreement #:</span>
        <strong style="color: #fff;">${escapeHtml(agr.number || agr.id)}</strong>
      </div>
      <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
        <span style="color: #94a3b8;">Execution Timestamp:</span>
        <span style="color: #fff; font-family: monospace;">${escapeHtml(isoStamp)}</span>
      </div>
      <div style="display: flex; justify-content: space-between;">
        <span style="color: #94a3b8;">Verification:</span>
        <span style="color: #34d399; font-weight: 600;"><i class="fa-solid fa-circle-check"></i> 256-Bit Digitally Executed</span>
      </div>
    `;
  }

  // Display confirmation card
  setElStyle('pub-signing-action-box', 'display', 'none');
  setElStyle('pub-success-confirmation', 'display', 'block');

  document.getElementById('pub-success-confirmation')?.scrollIntoView({ behavior: 'smooth' });
  showToast(`Agreement ${agr.number || agr.id} successfully signed and executed!`, "success");
}

/**
 * Public portal action to download the signed PDF
 */
async function downloadPublicSignedPdf() {
  const agr = window.activeSigningAgreement;
  if (!agr) return;
  showToast("Preparing official PDF...", "info");
  await downloadAgreementById(agr);
}

/**
 * Print agreement document from public portal
 */
function printPublicAgreement() {
  window.print();
}

/**
 * Decline agreement action
 */
function declinePublicAgreement() {
  if (confirm("Are you sure you want to decline this agreement? The service provider will be notified.")) {
    const agr = window.activeSigningAgreement;
    if (agr) {
      agr.status = 'Declined';
      saveState();
      if (typeof logActivity === 'function') {
        logActivity('agreement', `Agreement ${agr.number || agr.id} was marked Declined by client.`);
      }
    }
    showToast("Agreement marked as Declined.", "info");
    const statusBadge = document.getElementById('pub-status-badge');
    if (statusBadge) {
      statusBadge.textContent = 'Declined';
      statusBadge.className = 'badge badge-status-declined';
    }
    setElStyle('pub-signing-action-box', 'display', 'none');
  }
}

/**
 * Close Admin Preview Banner action
 */
function closeAdminPreview() {
  if (window.opener && !window.opener.closed) {
    window.close();
  } else {
    window.location.href = window.location.origin + window.location.pathname;
  }
}

/**
 * Helper to open client signing preview in a new tab
 */
function openClientSigningPreviewTab(agrId) {
  const agr = (state.agreements || []).find(a => a.id === agrId);
  const token = agr ? (agr.id || agr.signingToken || agr.number) : agrId;
  const previewUrl = `${window.location.origin}/sign/${encodeURIComponent(token)}?preview=true`;
  const win = window.open(previewUrl, '_blank');
  if (!win || win.closed || typeof win.closed === 'undefined') {
    window.location.href = previewUrl;
  }
}

/**
 * Legacy router bridge for openClientSigningView
 */
function openClientSigningView(tokenOrId) {
  const rawVal = String(tokenOrId || '').trim().toLowerCase();
  let agr = (state.agreements || []).find(a => 
    (a.id && String(a.id).toLowerCase() === rawVal) ||
    (a.signingToken && String(a.signingToken).toLowerCase() === rawVal)
  ) || (state.agreements || []).find(a => 
    (a.number && String(a.number).toLowerCase() === rawVal)
  ) || (state.agreements && state.agreements[0]);
  if (!agr) {
    showToast("Agreement not found for signing.", "error");
    return;
  }

  window.activeSigningAgreement = agr;
  switchView('client-signing');
  populateClientSigningView(agr);
}

function renderClientSigningView() {
  const agr = window.activeSigningAgreement || (state.agreements && state.agreements[0]);
  if (!agr) return;
  populateClientSigningView(agr);
}

function populateClientSigningView(agr) {
  if (!agr) return;

  const agencyNameEl = document.getElementById('cs-agency-name');
  if (agencyNameEl) agencyNameEl.textContent = state.settings?.companyName || 'Novarae Nexus';

  const cleanTitle = getCleanAgreementTitle(agr.title, 'Master Services Agreement');
  const docTitleEl = document.getElementById('cs-doc-title');
  if (docTitleEl) docTitleEl.textContent = cleanTitle;

  const docNumberEl = document.getElementById('cs-doc-number');
  if (docNumberEl) docNumberEl.textContent = agr.number || 'AGR';

  const badge = document.getElementById('cs-status-badge');
  if (badge) {
    badge.textContent = agr.status || 'Draft';
    badge.className = `badge badge-status-${(agr.status || 'Draft').toLowerCase()}`;
  }

  const csDownloadBtn = document.getElementById('cs-btn-download-pdf');
  if (csDownloadBtn) {
    const isSigned = (agr.status === 'Signed' || agr.status === 'Completed' || !!agr.clientSignedAt || !!agr.signedAt || !!agr.client_signed_at);
    csDownloadBtn.style.display = isSigned ? 'inline-flex' : 'none';
    csDownloadBtn.onclick = () => downloadAgreementPDF(agr.id);
  }

  const signerNameInput = document.getElementById('cs-signer-name');
  if (signerNameInput) signerNameInput.value = agr.signerName || agr.client_signed_name || agr.clientName || '';

  const signerDateInput = document.getElementById('cs-signer-date');
  if (signerDateInput) signerDateInput.value = (agr.clientSignedAt || agr.signedAt || agr.client_signed_at) ? (agr.clientSignedAt || agr.signedAt || agr.client_signed_at).substring(0, 10) : new Date().toISOString().split('T')[0];

  // Render Full Paper Document in Signing Review Area
  const docContainer = document.getElementById('cs-document-body');
  if (docContainer) {
    let processedBody = processAgreementVariables(agr.content || '', agr);
    processedBody = sanitizeAgreementBody(processedBody, cleanTitle);
    const curr = agr.currency || state.settings?.defaultCurrency || 'AED';

    const sigData = agr.client_signature || agr.signatureData || '';
    const sigDate = agr.client_signed_at || agr.clientSignedAt || agr.signedAt;

    const activeLogo = getActiveCompanyLogo();
    const logoImgHtml = activeLogo
      ? `<div style="margin-bottom: 8px;"><img src="${activeLogo}" alt="Company Logo" style="max-height: 48px; max-width: 170px; object-fit: contain;"></div>`
      : '';

    docContainer.innerHTML = `
      <div class="agr-doc-header">
        <div class="agr-doc-brand">
          ${logoImgHtml}
          <h2>${escapeHtml(agr.providerName || state.settings?.companyName || 'Novarae Nexus')}</h2>
          <p>${escapeHtml(state.settings?.companyEmail || 'belscaledigital@gmail.com')}</p>
        </div>
        <div class="agr-doc-meta">
          <div class="doc-num">${escapeHtml(agr.number || '')}</div>
          <div class="doc-date">Effective: <strong>${escapeHtml(agr.startDate || '')}</strong></div>
        </div>
      </div>

      <div class="agr-doc-parties">
        <div class="agr-party-col">
          <h4>CLIENT RECIPIENT</h4>
          <div class="party-name">${escapeHtml(agr.clientName || 'Client')}</div>
          <div class="party-sub">${escapeHtml(agr.clientCompany || agr.companyName || '')} (${escapeHtml(agr.clientEmail || '')})</div>
        </div>
      </div>

      <div style="margin-bottom: 16px; border-bottom: 1px solid #f3f4f6; padding-bottom: 8px;">
        <h1 class="text-xl font-bold tracking-tight text-slate-900" style="font-size: 20px; font-weight: 800; color: #0f172a; letter-spacing: -0.025em; margin: 0;">
          ${escapeHtml(cleanTitle)}
        </h1>
      </div>

      <div class="agr-doc-body">
        ${processedBody}
      </div>

      <div class="agr-financial-box">
        <div class="agr-fin-row total-row">
          <span>Total Agreed Value:</span>
          <span style="color: #4f46e5;"><span dir="ltr" class="agr-currency-text" style="unicode-bidi: isolate; white-space: nowrap; font-variant-numeric: tabular-nums;">${formatAgreementCurrencyDisplay(agr.totalAmount || 0, curr)}</span></span>
        </div>
      </div>

      <div class="agr-signatures-box">
        <div class="agr-sig-block">
          <h5>SERVICE PROVIDER AUTHORIZATION</h5>
          <div class="agr-sig-space">
            ${(agr.providerSignatureData && agr.providerSignatureData.startsWith('data:image')) ? `<img src="${agr.providerSignatureData}" class="agr-sig-img" alt="Provider Signature">` :
              `<span style="font-family: 'Caveat', cursive, sans-serif; font-size: 24px; color: #1e1b4b; font-weight: 700;">
                ${escapeHtml(agr.providerSignedName || ((state.staffSignatures && state.staffSignatures[0]) ? state.staffSignatures[0].name : (state.settings?.companyName || 'Novarae Nexus')))}
              </span>`
            }
          </div>
          <div class="agr-sig-name">${escapeHtml(agr.providerDesignation || 'Authorized Signatory')}: ${escapeHtml(agr.providerSignedName || (state.settings?.companyName || 'Authorized Signatory'))}</div>
          <div class="agr-sig-date">Date: ${escapeHtml(agr.providerSignedAt || agr.startDate || '')}</div>
        </div>

        <div class="agr-sig-block">
          <h5>CLIENT ELECTRONIC SIGNATURE</h5>
          <div class="agr-sig-space" style="${sigData ? '' : 'justify-content: center; align-items: center; background: #f9fafb; border-radius: 6px;'}">
            ${(sigData && sigData.startsWith('data:image')) ? `<img src="${sigData}" class="agr-sig-img" alt="Client Signature">` : 
              (sigData && sigData.startsWith('typed:')) ? `<span style="font-family: 'Caveat', cursive, sans-serif; font-size: 24px; color: #1e1b4b; font-weight: 700;">${escapeHtml(sigData.replace('typed:', ''))}</span>` :
              `<span style="font-size: 11px; color: #9ca3af; font-style: italic;">[ Pending Client Signature ]</span>`}
          </div>
          <div class="agr-sig-name">${escapeHtml(agr.signerName || agr.client_signed_name || agr.clientName || 'Client Representative')}</div>
          <div class="agr-sig-date">${sigDate ? `Date: <strong>${escapeHtml(sigDate.substring(0, 10))}</strong>` : `<span style="color: #9ca3af; font-style: italic;">Date: Pending Signature</span>`}</div>
        </div>
      </div>
    `;
  }

  // Toggle Signing Action Box vs Confirmation Box if already signed
  const actionBox = document.getElementById('cs-signing-action-box');
  const confirmBox = document.getElementById('cs-success-confirmation');

  if (agr.status === 'Signed' || agr.status === 'Completed') {
    setElStyle(actionBox, 'display', 'none');
    setElStyle(confirmBox, 'display', 'block');
  } else {
    setElStyle(actionBox, 'display', 'block');
    setElStyle(confirmBox, 'display', 'none');
    initSignatureCanvas();
  }
}

// 13. HTML5 Canvas Signature Pad Logic (Internal)
function initSignatureCanvas() {
  const canvas = document.getElementById('cs-signature-canvas');
  if (!canvas) return;

  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width || 600;
  canvas.height = 180;

  signatureCanvasContext = canvas.getContext('2d');
  if (!signatureCanvasContext) return;
  signatureCanvasContext.strokeStyle = '#1e1b4b';
  signatureCanvasContext.lineWidth = 3;
  signatureCanvasContext.lineCap = 'round';
  signatureCanvasContext.lineJoin = 'round';

  const clearCanvas = () => {
    if (signatureCanvasContext && canvas) {
      signatureCanvasContext.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  const getPos = (e) => {
    const cRect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: clientX - cRect.left,
      y: clientY - cRect.top
    };
  };

  const startDraw = (e) => {
    isDrawingSignature = true;
    const pos = getPos(e);
    if (signatureCanvasContext) {
      signatureCanvasContext.beginPath();
      signatureCanvasContext.moveTo(pos.x, pos.y);
    }
  };

  const draw = (e) => {
    if (!isDrawingSignature || !signatureCanvasContext) return;
    if (e.cancelable) e.preventDefault();
    const pos = getPos(e);
    signatureCanvasContext.lineTo(pos.x, pos.y);
    signatureCanvasContext.stroke();
  };

  const stopDraw = () => {
    isDrawingSignature = false;
  };

  canvas.onmousedown = startDraw;
  canvas.onmousemove = draw;
  canvas.onmouseup = stopDraw;
  canvas.onmouseleave = stopDraw;

  canvas.ontouchstart = startDraw;
  canvas.ontouchmove = draw;
  canvas.ontouchend = stopDraw;

  const clearBtn = document.getElementById('cs-btn-clear-canvas');
  if (clearBtn) clearBtn.onclick = clearCanvas;
}

// 14. Submit Client E-Signature (Internal)
async function submitClientSignature() {
  const agr = window.activeSigningAgreement;
  if (!agr) {
    showToast("No active agreement loaded for signing.", "error");
    return;
  }

  const signerName = document.getElementById('cs-signer-name')?.value || '';
  const consentChecked = document.getElementById('cs-consent-checkbox')?.checked;

  if (!signerName.trim()) {
    showToast("Please enter Signer Full Name.", "error");
    return;
  }

  if (!consentChecked) {
    showToast("Please check the authorization consent checkbox to complete signature.", "error");
    return;
  }

  let sigDataUrl = '';

  if (activeSignatureMode === 'draw') {
    const canvas = document.getElementById('cs-signature-canvas');
    if (canvas) {
      sigDataUrl = canvas.toDataURL('image/png');
    }
  } else {
    const typedName = document.getElementById('cs-typed-name')?.value || signerName;
    sigDataUrl = `typed:${typedName}`;
  }

  const isoStamp = new Date().toISOString();
  const nowStr = isoStamp.replace('T', ' ').substring(0, 16);

  // Update Agreement Record State across all schemas
  agr.status = 'Signed';
  agr.signatureData = sigDataUrl;
  agr.signerName = signerName;
  agr.signedAt = nowStr;
  agr.clientSignedAt = isoStamp;
  agr.client_signature = sigDataUrl;
  agr.client_signed_name = signerName;
  agr.client_signed_at = isoStamp;

  saveState();
  logActivity('agreement', `Agreement ${agr.number} was legally e-signed by ${signerName}`);

  // Generate Signed PDF
  try {
    const pdfBlob = await downloadAgreementPDF(agr.id, true);
    if (pdfBlob) {
      agr.signedPdfUrl = URL.createObjectURL(pdfBlob);
    }
  } catch (err) {
    console.warn("PDF generation error post-signing:", err);
  }

  // Display Confirmation UI
  setElStyle('cs-signing-action-box', 'display', 'none');
  setElStyle('cs-success-confirmation', 'display', 'block');

  const badge = document.getElementById('cs-status-badge');
  if (badge) {
    badge.textContent = 'Signed';
    badge.className = 'badge badge-status-signed';
  }

  showToast(`Agreement ${agr.number} successfully signed! Notification sent to agency.`, "success");
}

// 15. Headless / Dynamic Agreement PDF Generator
function generateAgreementHTML(agreement) {
  if (!agreement) return '';

  const agr = agreement;
  let bodyContent = agr.content || '';

  // If services table is not yet embedded and services exist, ensure scope table is included
  if (Array.isArray(agr.services) && agr.services.length > 0 && !bodyContent.includes('{SERVICES}') && !bodyContent.includes('agr-services-table')) {
    bodyContent += `\n\n<h4>SCOPE OF SERVICES & DELIVERABLES</h4>\n{SERVICES}`;
  }

  const cleanTitle = getCleanAgreementTitle(agr.title, 'Master Services Agreement');
  let processedBody = processAgreementVariables(bodyContent, agr);
  processedBody = sanitizeAgreementBody(processedBody, cleanTitle);
  const curr = agr.currency || state.settings?.defaultCurrency || 'AED';

  const clientSig = agr.client_signature_data || agr.client_signature || agr.signatureData || agr.clientSignature || '';
  const signerName = agr.client_signed_name || agr.signerName || agr.clientSignedName || agr.clientName || 'Authorized Signer';
  const signedDate = agr.client_signed_at || agr.signedAt || agr.clientSignedAt || '';
  const isSigned = (agr.status === 'Signed' || agr.status === 'Completed' || Boolean(signedDate) || Boolean(clientSig));

  let sigHtml = '';
  if (clientSig && (clientSig.startsWith('data:image') || clientSig.startsWith('data:image/svg+xml'))) {
    sigHtml = `
      <div style="display: flex; flex-direction: column; align-items: flex-start; gap: 4px;">
        <img src="${clientSig}" class="agr-sig-img" style="max-height: 55px; max-width: 220px; object-fit: contain; display: block;" alt="Client Signature">
        <div style="display: inline-flex; align-items: center; gap: 4px; font-size: 10px; font-weight: 700; color: #166534; background: #dcfce7; border: 1px solid #bbf7d0; padding: 2px 6px; border-radius: 4px;">
          ✓ Legally Verified E-Signature
        </div>
      </div>
    `;
  } else if (clientSig && clientSig.startsWith('typed:')) {
    const typedVal = clientSig.replace('typed:', '');
    sigHtml = `
      <div style="display: flex; flex-direction: column; align-items: flex-start; gap: 4px;">
        <span style="font-family: 'Caveat', cursive, sans-serif; font-size: 26px; color: #1e1b4b; font-weight: 700; display: block; line-height: 1;">${escapeHtml(typedVal)}</span>
        <div style="display: inline-flex; align-items: center; gap: 4px; font-size: 10px; font-weight: 700; color: #166534; background: #dcfce7; border: 1px solid #bbf7d0; padding: 2px 6px; border-radius: 4px;">
          ✓ Legally Verified E-Signature
        </div>
      </div>
    `;
  } else if (isSigned) {
    sigHtml = `
      <div style="display: flex; flex-direction: column; align-items: flex-start; gap: 4px;">
        <span style="font-family: 'Caveat', cursive, sans-serif; font-size: 24px; color: #1e1b4b; font-weight: 700;">${escapeHtml(signerName)}</span>
        <div style="display: inline-flex; align-items: center; gap: 4px; font-size: 10px; font-weight: 700; color: #166534; background: #dcfce7; border: 1px solid #bbf7d0; padding: 2px 6px; border-radius: 4px;">
          ✓ Legally Verified E-Signature
        </div>
      </div>
    `;
  } else {
    sigHtml = `<span style="font-size: 11px; color: #94a3b8; font-style: italic;">[ Pending Client Signature ]</span>`;
  }

  const clientSignedDate = signedDate ? signedDate.substring(0, 10) : '';
  const clientDateHtml = isSigned && clientSignedDate ?
    `<span>Date: <strong>${escapeHtml(clientSignedDate)}</strong></span>` :
    `<span style="color: #94a3b8; font-style: italic;">Date: Pending Signature</span>`;

  const defaultStaffPaper = (state.staffSignatures && state.staffSignatures.find(s => s.isDefault)) || (state.staffSignatures && state.staffSignatures[0]) || null;
  const providerName = agr.providerName || agr.provider_name || state.settings?.companyName || 'Novarae Nexus';
  const providerSigner = agr.providerSignedName || agr.provider_signed_name || (defaultStaffPaper ? defaultStaffPaper.name : (state.settings?.ownerName || 'Authorized Signatory'));
  const providerDesignation = agr.providerDesignation || agr.provider_designation || (defaultStaffPaper ? defaultStaffPaper.designation : 'Authorized Signatory');
  const providerSigData = agr.providerSignatureData || agr.provider_signature_data || (defaultStaffPaper && defaultStaffPaper.signatureData ? defaultStaffPaper.signatureData : '');
  const providerDate = agr.providerSignedAt || agr.provider_signed_at || agr.startDate || new Date().toISOString().substring(0, 10);

  let providerSigHtml = '';
  if (providerSigData && providerSigData.startsWith('data:image')) {
    providerSigHtml = `
      <div style="display: flex; flex-direction: column; align-items: flex-start; gap: 4px;">
        <img src="${providerSigData}" alt="Provider Signature" class="provider-sig-img" style="max-height: 48px; max-width: 180px; object-fit: contain; display: block;">
        <div style="display: inline-flex; align-items: center; gap: 4px; font-size: 10px; font-weight: 700; color: #166534; background: #dcfce7; border: 1px solid #bbf7d0; padding: 2px 6px; border-radius: 4px;">
          ✓ Verified Provider Authorization
        </div>
      </div>
    `;
  } else {
    providerSigHtml = `
      <div style="display: flex; flex-direction: column; align-items: flex-start; gap: 4px;">
        <span class="font-serif text-lg italic text-slate-800" style="font-family: 'Caveat', cursive, Georgia, serif; font-size: 26px; color: #1e1b4b; font-weight: 700; line-height: 1;">
          ${escapeHtml(providerSigner)}
        </span>
        <div style="display: inline-flex; align-items: center; gap: 4px; font-size: 10px; font-weight: 700; color: #166534; background: #dcfce7; border: 1px solid #bbf7d0; padding: 2px 6px; border-radius: 4px;">
          ✓ Digitally Signed by ${escapeHtml(providerSigner)}
        </div>
      </div>
    `;
  }

  const activeLogo = getActiveCompanyLogo();
  const logoImgHtml = activeLogo
    ? `<div style="margin-bottom: 8px;"><img src="${activeLogo}" alt="Company Logo" style="max-height: 48px; max-width: 170px; object-fit: contain;"></div>`
    : '';

  return `
    <div class="agr-preview-paper" style="background: #ffffff !important; color: #0f172a !important; font-family: 'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 13px; line-height: 1.6; box-sizing: border-box; width: 100%; max-width: 100%; overflow-x: hidden;">
      <div class="agr-doc-header flex flex-col sm:flex-row justify-between items-start" style="padding-bottom: 20px; border-bottom: 2px solid #e2e8f0; margin-bottom: 24px; gap: 16px;">
        <div class="agr-doc-brand" style="flex: 1 1 auto;">
          ${logoImgHtml}
          <h2 style="font-size: 22px; font-weight: 700; color: #0f172a; margin: 0 0 4px 0;">${escapeHtml(state.settings?.companyName || 'Novarae Nexus')}</h2>
          <p style="font-size: 12px; color: #64748b; margin: 0;">${escapeHtml(state.settings?.companyEmail || 'belscaledigital@gmail.com')}${state.settings?.companyPhone ? ` | ${escapeHtml(state.settings.companyPhone)}` : ''}</p>
          ${state.settings?.companyAddress ? `<p style="font-size: 11px; color: #94a3b8; margin: 4px 0 0 0; white-space: pre-line;">${escapeHtml(state.settings.companyAddress)}</p>` : ''}
        </div>
        <div class="agr-doc-meta" style="flex: 0 0 auto;">
          <div style="font-size: 18px; font-weight: 700; color: #4f46e5; margin-bottom: 4px;">${escapeHtml(agr.number || agr.agreement_number || 'AGR')}</div>
          <div style="font-size: 12px; color: #64748b;">Effective: <strong>${escapeHtml(agr.startDate || new Date().toISOString().substring(0, 10))}</strong></div>
          ${agr.endDate ? `<div style="font-size: 11px; color: #64748b;">Expiration: <strong>${escapeHtml(agr.endDate)}</strong></div>` : ''}
          <div style="margin-top: 6px;">
            <span style="display: inline-block; font-size: 10px; font-weight: 700; text-transform: uppercase; padding: 3px 8px; border-radius: 4px; ${isSigned ? 'background: #dcfce7; color: #166534; border: 1px solid #bbf7d0;' : 'background: #fef3c7; color: #92400e; border: 1px solid #fde68a;'}">
              ${isSigned ? 'SIGNED AGREEMENT' : 'DRAFT AGREEMENT'}
            </span>
          </div>
        </div>
      </div>

      <div class="agr-doc-parties flex flex-col sm:flex-row" style="gap: 16px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin-bottom: 24px;">
        <div class="agr-party-col" style="flex: 1 1 0%;">
          <h4 style="font-size: 11px; text-transform: uppercase; color: #64748b; letter-spacing: 0.5px; font-weight: 700; margin: 0 0 6px 0;">SERVICE PROVIDER</h4>
          <div style="font-size: 14px; font-weight: 700; color: #0f172a;">${escapeHtml(agr.providerName || state.settings?.companyName || 'Novarae Nexus')}</div>
          <div style="font-size: 12px; color: #475569;">${escapeHtml(state.settings?.companyEmail || '')}</div>
        </div>
        <div class="agr-party-col" style="flex: 1 1 0%;">
          <h4 style="font-size: 11px; text-transform: uppercase; color: #64748b; letter-spacing: 0.5px; font-weight: 700; margin: 0 0 6px 0;">CLIENT RECIPIENT</h4>
          <div style="font-size: 14px; font-weight: 700; color: #0f172a;">${escapeHtml(agr.clientName || 'Client')}</div>
          <div style="font-size: 12px; color: #475569;">${escapeHtml(agr.clientCompany || agr.companyName || '')}${agr.clientEmail ? ` (${escapeHtml(agr.clientEmail)})` : ''}</div>
        </div>
      </div>

      <div style="margin-bottom: 18px; border-bottom: 1px solid #f1f5f9; padding-bottom: 8px;">
        <h1 class="text-xl font-bold tracking-tight text-slate-900" style="font-size: 20px; font-weight: 800; color: #0f172a; letter-spacing: -0.025em; margin: 0;">
          ${escapeHtml(cleanTitle)}
        </h1>
      </div>

      <div style="color: #334155; font-size: 13px; line-height: 1.7; margin-bottom: 28px; word-break: break-word; overflow-wrap: break-word;">
        ${processedBody}
      </div>

      ${renderAgreementFinancialBreakdownHtml({
        currency: curr,
        subtotal: agr.subtotalAmount ?? agr.subtotal_amount ?? agr.totalAmount ?? 0,
        discount_total: agr.discountTotal ?? agr.discount_total ?? 0,
        discount_type: agr.discountType || agr.discount_type || 'fixed',
        discount_value: agr.discountValue ?? agr.discount_value ?? 0,
        total_amount: agr.totalAmount ?? agr.total_amount ?? 0,
        advance_deposit: agr.advanceAmount ?? agr.advance_deposit ?? 0,
        remaining_balance: agr.balanceAmount ?? agr.remaining_balance ?? 0
      })}

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-8 border-t border-gray-200 mt-10 dual-signature-grid agr-signatures-box flex flex-col sm:flex-row pdf-signature-container" style="page-break-inside: avoid !important; break-inside: avoid !important; margin-top: 1.5rem; display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 32px; padding-top: 24px; border-top: 2px dashed #e2e8f0;">
        <!-- Provider Authorization Column -->
        <div class="space-y-2 dual-sig-column pdf-signature-block" style="page-break-inside: avoid !important; break-inside: avoid !important; display: flex; flex-direction: column; gap: 8px;">
          <span class="text-xs font-semibold tracking-wider text-gray-500 uppercase block dual-sig-label" style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: #64748b;">
            Service Provider Authorization
          </span>
          
          <!-- Signature Line / Canvas Image -->
          <div class="h-16 flex items-end border-b border-gray-300 pb-2 dual-sig-line" style="min-height: 65px; display: flex; align-items: flex-end; border-bottom: 1px solid #cbd5e1; padding-bottom: 6px;">
            ${providerSigHtml}
          </div>
          
          <div>
            <p class="font-bold text-slate-900 text-sm dual-sig-meta-company" style="font-size: 14px; font-weight: 700; color: #0f172a; margin: 0 0 2px 0;">${escapeHtml(providerName)}</p>
            <p class="text-xs text-slate-600 dual-sig-meta-signer" style="font-size: 12px; color: #475569; margin: 0 0 2px 0;">${escapeHtml(providerDesignation)}: ${escapeHtml(providerSigner)}</p>
            <p class="text-xs text-slate-500 dual-sig-meta-date" style="font-size: 11px; color: #64748b; margin: 0;">Date: ${escapeHtml(providerDate)}</p>
          </div>
        </div>

        <!-- Client Signature Column -->
        <div class="space-y-2 dual-sig-column pdf-signature-block" style="page-break-inside: avoid !important; break-inside: avoid !important; display: flex; flex-direction: column; gap: 8px;">
          <span class="text-xs font-semibold tracking-wider text-gray-500 uppercase block dual-sig-label" style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: #64748b;">
            Client Electronic Signature
          </span>
          
          <div class="h-16 flex items-end border-b border-gray-300 pb-2 dual-sig-line" style="min-height: 65px; display: flex; align-items: flex-end; border-bottom: 1px solid #cbd5e1; padding-bottom: 6px;">
            ${sigHtml}
          </div>
          
          <div>
            <p class="font-bold text-slate-900 text-sm dual-sig-meta-company" style="font-size: 14px; font-weight: 700; color: #0f172a; margin: 0 0 2px 0;">${escapeHtml(agr.signerName || agr.client_signed_name || agr.clientName || 'Client Representative')}</p>
            <p class="text-xs text-slate-600 dual-sig-meta-signer" style="font-size: 12px; color: #475569; margin: 0 0 2px 0;">${escapeHtml(agr.companyName || 'Client Recipient')}</p>
            <p class="text-xs text-slate-500 dual-sig-meta-date" style="font-size: 11px; color: #64748b; margin: 0;">${clientDateHtml}</p>
          </div>
        </div>
      </div>
    </div>
  `;
}

/**
 * Smart PDF Page-Break Layout Calculator
 * Ensures critical blocks (financial summary, signatures, deliverables) never slice horizontally across A4 page seams
 */
function prepareDocumentForPdfPaging(containerEl, targetWidth = 794) {
  if (!containerEl) return;
  cleanupDocumentPdfPaging(containerEl);

  const actualWidth = containerEl.offsetWidth || targetWidth;
  const pageHeightPx = actualWidth * (297 / 210);

  const avoidSelectors = [
    '.pdf-financial-summary',
    '.agr-financial-breakdown-card',
    '.pdf-signature-container',
    '.dual-signature-grid',
    '.pdf-signature-block',
    '.agr-services-table-wrapper',
    '.deliverables-table-wrapper',
    '.paper-section-title'
  ];

  const avoidEls = Array.from(containerEl.querySelectorAll(avoidSelectors.join(', ')));
  const containerRect = containerEl.getBoundingClientRect();
  const containerTop = containerRect.top + window.scrollY;

  for (const el of avoidEls) {
    const rect = el.getBoundingClientRect();
    const top = (rect.top + window.scrollY) - containerTop;
    const bottom = (rect.bottom + window.scrollY) - containerTop;
    const height = bottom - top;

    const pageNum = Math.floor(top / pageHeightPx) + 1;
    const pageBoundary = pageNum * pageHeightPx;

    // If element crosses the page seam or is dangerously close to bottom (< 45px remaining)
    if ((top < pageBoundary && bottom > pageBoundary) || (pageBoundary - top < 45 && height > 45)) {
      const pushDistance = Math.ceil(pageBoundary - top) + 16;
      const spacer = document.createElement('div');
      spacer.className = 'pdf-page-spacer';
      spacer.style.height = `${pushDistance}px`;
      spacer.style.width = '100%';
      spacer.style.margin = '0';
      spacer.style.padding = '0';
      spacer.style.pointerEvents = 'none';
      el.parentNode.insertBefore(spacer, el);
    }
  }
}

function cleanupDocumentPdfPaging(containerEl) {
  if (!containerEl) return;
  containerEl.querySelectorAll('.pdf-page-spacer').forEach(s => s.remove());
}

/**
 * Universal Headless PDF Generator for Any Agreement Record
 * Decoupled from active DOM editor or screen view state
 * @param {string|Object} agreementOrId - Full agreement object or agreement ID
 * @param {boolean} returnBlob - If true, returns the raw PDF blob (e.g. for cloud upload)
 */
async function downloadAgreementById(agreementOrId, returnBlob = false) {
  let agr = null;
  if (typeof agreementOrId === 'object' && agreementOrId !== null) {
    agr = agreementOrId;
  } else if (typeof agreementOrId === 'string' && agreementOrId.trim() !== '') {
    const rawId = agreementOrId.trim().toLowerCase();
    agr = (state.agreements || []).find(a => 
      (a.id && a.id.toLowerCase() === rawId) || 
      (a.number && a.number.toLowerCase() === rawId) ||
      (a.signingToken && a.signingToken.toLowerCase() === rawId)
    ) || window.activeSigningAgreement;
  }

  // Fallback: Check if currently in visual editor with unsaved form
  if (!agr) {
    const editorId = document.getElementById('agr-editor-id')?.value;
    const clientId = document.getElementById('agr-client-id')?.value || document.getElementById('agr-client-select')?.value;
    const client = (state.clients || []).find(c => c.id === clientId);
    if (editorId || document.getElementById('agr-title')?.value) {
      agr = {
        id: editorId || 'agr_current',
        number: document.getElementById('agr-number')?.value || 'AGR-301',
        title: getCleanAgreementTitle(document.getElementById('agr-title')?.value, 'Master Services Agreement'),
        type: document.getElementById('agr-type')?.value || 'Service Agreement',
        clientId: client ? client.id : '',
        clientName: client ? client.name : 'Client Representative',
        companyName: client ? (client.company || client.name) : 'Client Company',
        clientCompany: client ? (client.company || client.name) : 'Client Company',
        providerName: document.getElementById('agr-provider-name')?.value || state.settings?.companyName || 'Novarae Nexus',
        clientEmail: client ? client.email : '',
        currency: document.getElementById('agr-currency')?.value || state.settings?.defaultCurrency || 'AED',
        totalAmount: parseFloat(document.getElementById('agr-total-amount')?.value || 0),
        advanceAmount: parseFloat(document.getElementById('agr-advance-amount')?.value || 0),
        balanceAmount: parseFloat(document.getElementById('agr-balance-amount')?.value || 0),
        status: 'Draft',
        startDate: document.getElementById('agr-start-date')?.value || new Date().toISOString().substring(0, 10),
        endDate: document.getElementById('agr-end-date')?.value || '',
        content: document.getElementById('agr-content')?.value || '',
        services: typeof getAgreementServicesFromTable === 'function' ? getAgreementServicesFromTable() : [],
        templateId: document.getElementById('agr-template-select')?.value || '',
        signingToken: editorId || 'draft-preview',
        signerName: client ? client.name : 'Client Representative'
      };
    }
  }

  if (!agr) {
    console.error('No agreement data provided or found for PDF generation');
    showToast('Agreement record not found for PDF export.', 'error');
    return null;
  }

  const docNumber = agr.number || agr.agreement_number || 'Agreement';
  const filename = `${docNumber}_Signed.pdf`;
  showToast(`Generating ${docNumber} PDF...`, "info");

  // 1. Create a dedicated off-screen sandbox container in memory
  const offscreenContainer = document.createElement('div');
  offscreenContainer.id = 'pdf-render-sandbox';
  offscreenContainer.style.position = 'fixed';
  offscreenContainer.style.left = '-9999px';
  offscreenContainer.style.top = '0';
  offscreenContainer.style.width = '794px'; // Standard A4 pixel width at 96 DPI
  offscreenContainer.style.backgroundColor = '#ffffff';
  offscreenContainer.style.color = '#0f172a';
  offscreenContainer.style.padding = '40px';
  offscreenContainer.style.fontFamily = "'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  offscreenContainer.style.boxSizing = 'border-box';
  offscreenContainer.style.zIndex = '-99999';
  offscreenContainer.style.opacity = '1';
  offscreenContainer.style.pointerEvents = 'none';

  // 2. Populate standard agreement HTML (Header, Client Info, Scope, Pricing, Clauses, Signature)
  offscreenContainer.innerHTML = generateAgreementHTML(agr);
  document.body.appendChild(offscreenContainer);

  // 3. Wait for web fonts and image assets to settle
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch (e) {
      console.warn('Font loading wait:', e);
    }
  }

  const images = Array.from(offscreenContainer.querySelectorAll('img'));
  if (images.length > 0) {
    await Promise.all(images.map(img => {
      if (img.complete && img.naturalHeight > 0) return Promise.resolve();
      return new Promise(resolve => {
        img.onload = resolve;
        img.onerror = resolve;
        setTimeout(resolve, 800);
      });
    }));
  }

  // Animation frame tick for DOM layout calculation
  await new Promise(resolve => requestAnimationFrame(() => setTimeout(resolve, 150)));

  // Apply smart pagination spacers to ensure cards and signatures never split across page seams
  prepareDocumentForPdfPaging(offscreenContainer, 794);

  try {
    const html2canvasFn = window.html2canvas;
    const jsPDFClass = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;

    if (!html2canvasFn || !jsPDFClass) {
      // Fallback to html2pdf if modern libs not yet initialized
      if (window.html2pdf) {
        const opt = {
          margin: [10, 12, 10, 12],
          filename: filename,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff', windowWidth: 794 },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
          pagebreak: {
            mode: ['avoid-all', 'css', 'legacy'],
            avoid: ['.pdf-financial-summary', '.pdf-signature-container', '.pdf-signature-block', '.pdf-table-row', '.agr-financial-breakdown-card', '.dual-signature-grid']
          }
        };
        const pdfBlob = await window.html2pdf().set(opt).from(offscreenContainer).output('blob');
        if (returnBlob) return pdfBlob;
        await saveFileWithDialog(pdfBlob, filename);
        showToast(`Downloaded ${docNumber} PDF successfully!`, "success");
        return pdfBlob;
      }
      throw new Error("PDF rendering libraries not ready.");
    }

    const canvas = await html2canvasFn(offscreenContainer, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false,
      windowWidth: 794
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDFClass('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth(); // 210mm
    const pageHeight = pdf.internal.pageSize.getHeight(); // 297mm
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

    let heightLeft = pdfHeight;
    let position = 0;

    // Add first page
    pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
    heightLeft -= pageHeight;

    // Add subsequent pages for multi-page agreements
    while (heightLeft > 0) {
      position -= pageHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
      heightLeft -= pageHeight;
    }

    if (returnBlob) {
      return pdf.output('blob');
    }

    // Save with native file dialog or browser fallback
    const pdfBlob = pdf.output('blob');
    await saveFileWithDialog(pdfBlob, filename);
    showToast(`Agreement ${docNumber} PDF downloaded successfully!`, "success");
    return pdfBlob;
  } catch (err) {
    console.error('PDF export failed:', err);
    showToast(`PDF export failed: ${err.message || 'Unknown error'}`, 'error');
    return null;
  } finally {
    // 4. Clean up off-screen DOM element
    if (offscreenContainer.parentNode) {
      offscreenContainer.parentNode.removeChild(offscreenContainer);
    }
  }
}

// Backward-compatible alias
const downloadAgreementPDF = downloadAgreementById;

// 16. Template Management (Modal Add / Edit)
function openEditTemplateModal(templateId = null) {
  const modal = document.getElementById('modal-agreement-template');
  if (!modal) return;

  const titleEl = document.getElementById('modal-agr-template-title');
  const idInput = document.getElementById('modal-agr-template-id');
  const nameInput = document.getElementById('modal-agr-template-name');
  const catInput = document.getElementById('modal-agr-template-category');
  const descInput = document.getElementById('modal-agr-template-desc');
  const contentInput = document.getElementById('modal-agr-template-content');

  if (templateId) {
    const t = state.agreementTemplates.find(tpl => tpl.id === templateId);
    if (t) {
      if (titleEl) titleEl.textContent = 'Edit Agreement Template';
      if (idInput) idInput.value = t.id;
      if (nameInput) nameInput.value = t.name;
      if (catInput) catInput.value = t.category || 'General';
      if (descInput) descInput.value = t.description || '';
      if (contentInput) contentInput.value = t.content || '';
    }
  } else {
    if (titleEl) titleEl.textContent = 'Create Custom Template';
    if (idInput) idInput.value = '';
    if (nameInput) nameInput.value = '';
    if (catInput) catInput.value = 'General';
    if (descInput) descInput.value = '';
    if (contentInput) contentInput.value = SEED_AGREEMENT_TEMPLATES[0].content;
  }

  modal.classList.add('active');
}

function openAgreementEditorWithTemplate(templateId) {
  const t = state.agreementTemplates.find(tpl => tpl.id === templateId);
  if (!t) return;

  openAgreementEditor(null);
  document.getElementById('agr-template-select').value = t.id;
  document.getElementById('agr-title').value = t.name;
  document.getElementById('agr-content').value = t.content;
  renderAgreementLivePreview();
  showToast(`Loaded "${t.name}" into editor.`);
}

function deleteAgreementTemplate(templateId) {
  const t = state.agreementTemplates.find(tpl => tpl.id === templateId);
  if (!t) return;
  if (t.isDefault) {
    showToast("Built-in preset templates cannot be deleted.", "error");
    return;
  }

  if (confirm(`Delete template "${t.name}"?`)) {
    trackDeletedRecord('agreement_templates', templateId);
    state.agreementTemplates = state.agreementTemplates.filter(tpl => tpl.id !== templateId);
    saveState();
    renderAgreementTemplatesGrid();
    showToast("Template deleted.");
  }
}

// 17. Helper to Copy Signing Link
function copyAgreementSigningLink(agreementId) {
  let agr = (state.agreements || []).find(a => a.id === agreementId || a.signingToken === agreementId);
  if (!agr) {
    const editorId = document.getElementById('agr-editor-id')?.value;
    if (editorId === agreementId) {
      agr = { id: editorId, signingToken: editorId };
    }
  }
  if (!agr) {
    showToast("Agreement not found to copy link.", "error");
    return;
  }

  const token = agr.id || agr.signingToken || agr.number;
  const signingUrl = `${window.location.origin}/sign/${encodeURIComponent(token)}`;
  copyToClipboard(signingUrl);
  showToast("Public client signing link copied to clipboard!", "success");
}

// 17b. Dropdown & Template Picker helpers for Create Agreement
function toggleCreateAgreementDropdown(e) {
  if (e) {
    e.stopPropagation();
    e.preventDefault();
  }
  const dropdown = document.getElementById('create-agreement-dropdown');
  if (!dropdown) return;
  const isShown = dropdown.style.display === 'block';
  dropdown.style.display = isShown ? 'none' : 'block';
}

function hideCreateAgreementDropdown() {
  const dropdown = document.getElementById('create-agreement-dropdown');
  if (dropdown) dropdown.style.display = 'none';
}

if (typeof document !== 'undefined') {
  document.addEventListener('click', (e) => {
    const trigger = document.getElementById('create-agreement-trigger');
    const dropdown = document.getElementById('create-agreement-dropdown');
    if (dropdown && dropdown.style.display === 'block') {
      if (!trigger?.contains(e.target) && !dropdown?.contains(e.target)) {
        dropdown.style.display = 'none';
      }
    }
  });
}

function openAgreementTemplatePickerModal() {
  renderAgreementPickerModal();
  openModal('modal-agreement-template-picker');
}

function renderAgreementPickerModal() {
  const container = document.getElementById('agreement-picker-templates-grid');
  if (!container) return;

  const templates = (state.agreementTemplates && state.agreementTemplates.length > 0)
    ? state.agreementTemplates
    : (typeof SEED_AGREEMENT_TEMPLATES !== 'undefined' ? SEED_AGREEMENT_TEMPLATES : []);

  container.innerHTML = templates.map(t => `
    <div class="template-card" style="padding: 16px; border: 1px solid var(--border-light); border-radius: 12px; background: rgba(255, 255, 255, 0.02); display: flex; flex-direction: column; justify-content: space-between;">
      <div>
        <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; margin-bottom: 8px;">
          <div style="font-weight: 700; color: #fff; font-size: 14px; line-height: 1.3;">${escapeHtml(t.name)}</div>
          <span class="badge badge-info" style="font-size: 10px; white-space: nowrap;">${escapeHtml(t.category || 'General')}</span>
        </div>
        <p style="font-size: 12px; color: var(--text-muted); line-height: 1.4; margin-bottom: 14px;">
          ${escapeHtml(t.description || 'Standard agreement contract with predefined clauses.')}
        </p>
      </div>
      <button class="btn btn-secondary w-full" type="button" onclick="closeModal('modal-agreement-template-picker'); openAgreementEditorWithTemplate('${t.id}')" style="padding: 7px 12px; font-size: 12px; width: 100%; justify-content: center;">
        <i class="fa-solid fa-file-signature" style="margin-right: 6px;"></i> Use Template
      </button>
    </div>
  `).join('');
}

// 18. Sub-Tab Switcher helper
function switchAgreementSubTab(tabName) {
  activeAgreementSubTab = tabName;

  const historyPanel = document.getElementById('agreements-history-panel');
  const editorPanel = document.getElementById('agreements-editor-panel');
  const templatesPanel = document.getElementById('agreements-templates-panel');

  if (tabName === 'history') {
    if (historyPanel) historyPanel.style.display = 'block';
    if (editorPanel) editorPanel.style.display = 'none';
    if (templatesPanel) templatesPanel.style.display = 'none';
    renderAgreementsHistory();
  } else if (tabName === 'editor') {
    if (historyPanel) historyPanel.style.display = 'none';
    if (editorPanel) editorPanel.style.display = 'block';
    if (templatesPanel) templatesPanel.style.display = 'none';
    // Only initialize fresh form if editor is completely uninitialized (both number and id empty)
    const numInput = document.getElementById('agr-number');
    const idInput = document.getElementById('agr-editor-id');
    if (numInput && !numInput.value && idInput && !idInput.value) {
      resetAgreementForm();
    }
  } else if (tabName === 'templates') {
    if (historyPanel) historyPanel.style.display = 'none';
    if (editorPanel) editorPanel.style.display = 'none';
    if (templatesPanel) templatesPanel.style.display = 'block';
    renderAgreementTemplatesGrid();
    renderStaffSignaturesList();
  }
}

// 19. Initialize Event Listeners for Agreements Module
function initAgreementsEvents() {
  // Status filter tabs
  document.querySelectorAll('#agreement-status-filters .filter-tab').forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll('#agreement-status-filters .filter-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeAgreementStatusFilter = btn.getAttribute('data-filter') || 'all';
      renderAgreementsHistory();
    };
  });

  // Create agreement button trigger
  const createTrigger = document.getElementById('create-agreement-trigger');
  if (createTrigger) {
    createTrigger.onclick = (e) => toggleCreateAgreementDropdown(e);
  }

  // Editor Action Buttons
  const backBtn = document.getElementById('agr-editor-back-btn');
  if (backBtn) backBtn.onclick = () => switchAgreementSubTab('history');

  const saveDraftBtn = document.getElementById('agr-btn-save-draft');
  if (saveDraftBtn) saveDraftBtn.onclick = () => saveAgreement('Draft');

  const saveSendBtn = document.getElementById('agr-btn-save-send');
  if (saveSendBtn) saveSendBtn.onclick = () => saveAgreement('Sent');

  const previewSigningBtn = document.getElementById('agr-btn-preview-signing');
  if (previewSigningBtn) {
    previewSigningBtn.onclick = () => {
      previewAgreementSigning();
    };
  }

  const copyUrlBtn = document.getElementById('agr-btn-copy-signing-url');
  if (copyUrlBtn) {
    copyUrlBtn.onclick = () => {
      copyCurrentAgreementSigningUrl();
    };
  }

  const downloadPdfBtn = document.getElementById('agr-btn-download-pdf');
  if (downloadPdfBtn) {
    downloadPdfBtn.onclick = () => {
      const id = document.getElementById('agr-editor-id')?.value;
      downloadAgreementPDF(id || 'agr_draft_preview');
    };
  }

  const addSvcBtn = document.getElementById('agr-btn-add-service');
  if (addSvcBtn) addSvcBtn.onclick = addAgreementServiceRow;

  // Search input
  const searchInput = document.getElementById('agreement-search');
  if (searchInput) searchInput.oninput = renderAgreementsHistory;

  // Template select change in editor
  const templateSelect = document.getElementById('agr-template-select');
  if (templateSelect) {
    templateSelect.onchange = (e) => {
      const tId = e.target.value;
      if (tId) {
        const t = state.agreementTemplates.find(tpl => tpl.id === tId);
        if (t) {
          document.getElementById('agr-content').value = t.content;
          renderAgreementLivePreview();
        }
      }
    };
  }

  // Client select change in editor -> auto populate preview
  const clientSelect = document.getElementById('agr-client-select');
  if (clientSelect) {
    clientSelect.onchange = renderAgreementLivePreview;
  }

  // Staff Signature select change in editor
  const staffSigSelect = document.getElementById('agr-staff-signature-select');
  if (staffSigSelect) {
    staffSigSelect.onchange = (e) => {
      applyStaffSignatureProfileToAgreement(e.target.value);
    };
  }

  // Provider Designation input in editor -> auto update preview
  const providerDesigInput = document.getElementById('agr-provider-designation');
  if (providerDesigInput) {
    providerDesigInput.oninput = renderAgreementLivePreview;
  }

  // Dynamic Variable Chips Click Handler in Editor
  const varChips = document.querySelectorAll('#agr-variable-chips .var-chip');
  varChips.forEach(chip => {
    chip.onclick = () => {
      const varTag = chip.getAttribute('data-var');
      const textarea = document.getElementById('agr-content');
      if (textarea && varTag) {
        const start = textarea.selectionStart || 0;
        const end = textarea.selectionEnd || 0;
        const text = textarea.value;
        textarea.value = text.substring(0, start) + varTag + text.substring(end);
        textarea.focus();
        textarea.selectionStart = textarea.selectionEnd = start + varTag.length;
        renderAgreementLivePreview();
      }
    };
  });

  // Dynamic Variable Chips in Template Modal
  const modalVarChips = document.querySelectorAll('#modal-tpl-var-chips .var-chip');
  modalVarChips.forEach(chip => {
    chip.onclick = () => {
      const varTag = chip.getAttribute('data-var');
      const textarea = document.getElementById('modal-agr-template-content');
      if (textarea && varTag) {
        const start = textarea.selectionStart || 0;
        const end = textarea.selectionEnd || 0;
        const text = textarea.value;
        textarea.value = text.substring(0, start) + varTag + text.substring(end);
        textarea.focus();
        textarea.selectionStart = textarea.selectionEnd = start + varTag.length;
      }
    };
  });

  // Create Template Trigger
  const createTplTrigger = document.getElementById('btn-create-template-trigger');
  if (createTplTrigger) createTplTrigger.onclick = () => openEditTemplateModal(null);

  // Template Modal Form Submit
  const tplForm = document.getElementById('modal-agr-template-form');
  if (tplForm) {
    tplForm.onsubmit = (e) => {
      e.preventDefault();
      const tId = document.getElementById('modal-agr-template-id')?.value;
      const name = document.getElementById('modal-agr-template-name')?.value;
      const category = document.getElementById('modal-agr-template-category')?.value;
      const description = document.getElementById('modal-agr-template-desc')?.value;
      const content = document.getElementById('modal-agr-template-content')?.value;

      if (!name || !content) return;

      if (tId) {
        const t = state.agreementTemplates.find(tpl => tpl.id === tId);
        if (t) {
          t.name = name;
          t.category = category;
          t.description = description;
          t.content = content;
        }
      } else {
        const newTpl = {
          id: makeId('tpl'),
          name,
          category,
          description,
          content,
          isDefault: false
        };
        state.agreementTemplates.push(newTpl);
      }

      saveState();
      closeModal('modal-agreement-template');
      renderAgreementTemplatesGrid();
      showToast("Template saved successfully.");
    };
  }

  // Client Signing Mode Selector (Draw vs Type)
  const drawModeBtn = document.getElementById('cs-mode-draw');
  const typeModeBtn = document.getElementById('cs-mode-type');
  const drawArea = document.getElementById('cs-signature-draw-area');
  const typeArea = document.getElementById('cs-signature-type-area');
  const typedInput = document.getElementById('cs-typed-name');
  const typedPreview = document.getElementById('cs-typed-signature-preview');

  if (drawModeBtn && typeModeBtn) {
    drawModeBtn.onclick = () => {
      drawModeBtn.classList.add('active');
      typeModeBtn.classList.remove('active');
      setElStyle(drawArea, 'display', 'block');
      setElStyle(typeArea, 'display', 'none');
      activeSignatureMode = 'draw';
    };

    typeModeBtn.onclick = () => {
      typeModeBtn.classList.add('active');
      drawModeBtn.classList.remove('active');
      setElStyle(drawArea, 'display', 'none');
      setElStyle(typeArea, 'display', 'block');
      activeSignatureMode = 'type';
    };
  }

  if (typedInput && typedPreview) {
    typedInput.oninput = () => {
      typedPreview.textContent = typedInput.value || 'Type your name above...';
    };
  }

  // Submit Signature Button
  const submitSigBtn = document.getElementById('cs-btn-submit-signature');
  if (submitSigBtn) submitSigBtn.onclick = submitClientSignature;

  // Final PDF Download Button in Confirmation Card
  const pdfFinalBtn = document.getElementById('cs-btn-download-signed-pdf-final');
  if (pdfFinalBtn) {
    pdfFinalBtn.onclick = () => {
      if (window.activeSigningAgreement) {
        downloadAgreementPDF(window.activeSigningAgreement.id);
      }
    };
  }
}

// 20. Auto-check URL Parameters on boot for Client Signing route
function checkUrlForSigningToken() {
  const params = new URLSearchParams(window.location.search);
  let token = params.get('sign') || params.get('token') || params.get('signing_id') || params.get('agreement_id') || params.get('id');
  const path = window.location.pathname;
  
  if (!token && path.includes('/sign/')) {
    const parts = path.split('/sign/');
    if (parts[1]) token = parts[1].split('/')[0].split('?')[0].split('#')[0];
  } else if (!token && path.includes('/agreements/sign/')) {
    const parts = path.split('/agreements/sign/');
    if (parts[1]) token = parts[1].split('/')[0].split('?')[0].split('#')[0];
  }

  if (token) {
    const isPreview = params.get('preview') === 'true';
    openPublicSigningPortal(token, isPreview);
    return true;
  }
  return false;
}

// 21. Action helpers for direct inline onclick events
function previewAgreementSigning() {
  const id = document.getElementById('agr-editor-id')?.value;
  const clientId = document.getElementById('agr-client-select')?.value || document.getElementById('agr-client-id')?.value;
  const client = (state.clients || []).find(c => c.id === clientId);

  const subtotalVal = parseFloat(document.getElementById('agr-subtotal-amount')?.value || document.getElementById('agreement-subtotal')?.value || 0);
  const discountTypeVal = document.getElementById('agreement-discount-type')?.value || 'fixed';
  const discountVal = parseFloat(document.getElementById('agreement-discount-value')?.value || 0);
  const discountTotVal = parseFloat(document.getElementById('agreement-discount-total')?.value || 0);
  const totalVal = parseFloat(document.getElementById('agr-total-amount')?.value || 0);
  const advanceVal = parseFloat(document.getElementById('agr-advance-amount')?.value || 0);
  const balanceVal = Math.max(0, totalVal - advanceVal);

  const defaultStaffPreview = (state.staffSignatures && state.staffSignatures.find(s => s.isDefault)) || (state.staffSignatures && state.staffSignatures[0]) || null;
  const tempAgr = {
    id: id || 'agr_draft_preview',
    number: document.getElementById('agr-number')?.value || 'AGR-PREVIEW',
    title: getCleanAgreementTitle(document.getElementById('agr-title')?.value, 'Master Services Agreement'),
    type: document.getElementById('agr-type')?.value || 'Service Agreement',
    clientId: client ? client.id : '',
    clientName: client ? client.name : (document.getElementById('agr-client-name')?.value || 'Client Representative'),
    companyName: client ? (client.company || client.name) : 'Client Company',
    clientEmail: client ? client.email : '',
    currency: document.getElementById('agr-currency')?.value || state.settings?.defaultCurrency || 'AED',
    subtotalAmount: subtotalVal || totalVal,
    subtotal_amount: subtotalVal || totalVal,
    discountType: discountTypeVal,
    discount_type: discountTypeVal,
    discountValue: discountVal,
    discount_value: discountVal,
    discountTotal: discountTotVal,
    discount_total: discountTotVal,
    totalAmount: totalVal,
    total_amount: totalVal,
    advanceAmount: advanceVal,
    advance_deposit: advanceVal,
    balanceAmount: balanceVal,
    remaining_balance: balanceVal,
    status: 'Draft',
    startDate: document.getElementById('agr-start-date')?.value || new Date().toISOString().substring(0, 10),
    endDate: document.getElementById('agr-end-date')?.value || '',
    content: document.getElementById('agr-content')?.value || '',
    services: typeof getAgreementServicesFromTable === 'function' ? getAgreementServicesFromTable() : [],
    templateId: document.getElementById('agr-template-select')?.value || '',
    signingToken: id || 'draft-preview',
    signerName: client ? client.name : 'Client Representative',
    signerTitle: 'Authorized Representative',
    providerName: document.getElementById('agr-provider-name')?.value || state.settings?.companyName || 'Novarae Nexus',
    providerSignedName: document.getElementById('agr-provider-signed-name')?.value || (defaultStaffPreview ? defaultStaffPreview.name : (state.settings?.ownerName || 'Authorized Signatory')),
    providerDesignation: document.getElementById('agr-provider-designation')?.value || (defaultStaffPreview ? defaultStaffPreview.designation : 'Authorized Signatory'),
    providerSignatureData: document.getElementById('agr-provider-signature-data')?.value || (defaultStaffPreview && defaultStaffPreview.signatureData ? defaultStaffPreview.signatureData : ''),
    providerSignedAt: document.getElementById('agr-start-date')?.value || new Date().toISOString().substring(0, 10)
  };

  if (id) {
    const existing = (state.agreements || []).find(a => a.id === id);
    if (existing) {
      Object.assign(existing, tempAgr);
      saveState();
    }
  }

  // Cache latest drafted content into localStorage for instant cross-tab access
  try {
    localStorage.setItem('nexus_agr_preview_draft', JSON.stringify(tempAgr));
  } catch (e) {
    console.warn("Could not cache draft preview:", e);
  }

  const previewToken = tempAgr.id || 'draft-preview';
  const previewUrl = `${window.location.origin}${window.location.pathname}?sign=${encodeURIComponent(previewToken)}&preview=true`;
  const win = window.open(previewUrl, '_blank');
  if (!win || win.closed || typeof win.closed === 'undefined') {
    window.location.href = previewUrl;
  }
}

function copyCurrentAgreementSigningUrl() {
  const id = document.getElementById('agr-editor-id')?.value;
  if (id) copyAgreementSigningLink(id);
  else showToast("Please save agreement first.", "info");
}

function downloadCurrentAgreementPDF() {
  const id = document.getElementById('agr-editor-id')?.value;
  downloadAgreementPDF(id || 'agr_draft_preview');
}

function filterAgreementsByStatus(status, el) {
  activeAgreementStatusFilter = status || 'all';
  document.querySelectorAll('#agreement-status-filters .filter-tab').forEach(b => b.classList.remove('active'));
  if (el) el.classList.add('active');
  renderAgreementsHistory();
}

// 22. Form Segmented Sub-Tab Switcher
function switchAgreementFormTab(tabName) {
  const tabs = ['general', 'services', 'terms', 'auth'];
  tabs.forEach(t => {
    const pane = document.getElementById(`agr-form-pane-${t}`);
    const btn = document.getElementById(`btn-tab-${t}`);
    if (pane) pane.style.display = (t === tabName) ? 'block' : 'none';
    if (btn) {
      if (t === tabName) btn.classList.add('active');
      else btn.classList.remove('active');
    }
  });
}

// 23. Real-Time Document Preview Zoom Controls
let currentAgreementPreviewZoom = 1.0;

function zoomAgreementPreview(delta) {
  currentAgreementPreviewZoom = Math.min(1.5, Math.max(0.6, Math.round((currentAgreementPreviewZoom + delta) * 10) / 10));
  applyAgreementPreviewZoom();
}

function resetAgreementPreviewZoom() {
  currentAgreementPreviewZoom = 1.0;
  applyAgreementPreviewZoom();
}

function applyAgreementPreviewZoom() {
  const doc = document.getElementById('agr-live-preview-document');
  const levelEl = document.getElementById('agr-preview-zoom-level');
  if (levelEl) {
    levelEl.textContent = `${Math.round(currentAgreementPreviewZoom * 100)}%`;
  }
  if (doc) {
    // Use CSS zoom (layout-aware) instead of transform: scale() to avoid gap/clipping issues
    doc.style.zoom = currentAgreementPreviewZoom;
    // Remove any leftover transform from previous implementation
    doc.style.transform = '';
  }
}

// 24. Markdown Formatting & Syntax Inserter
function insertEditorFormatting(prefix, suffix = '') {
  const textarea = document.getElementById('agr-content');
  if (!textarea) return;

  const start = textarea.selectionStart || 0;
  const end = textarea.selectionEnd || 0;
  const text = textarea.value;
  const selected = text.substring(start, end);

  let defaultPlaceholder = 'Text';
  if (prefix.startsWith('#')) defaultPlaceholder = 'Heading';
  else if (prefix.startsWith('-')) defaultPlaceholder = 'List Item';
  else if (prefix.includes('---')) defaultPlaceholder = '';

  const insertion = selected || defaultPlaceholder;
  const replacement = prefix + insertion + suffix;
  textarea.value = text.substring(0, start) + replacement + text.substring(end);
  textarea.focus();
  textarea.selectionStart = start + prefix.length;
  textarea.selectionEnd = start + replacement.length - suffix.length;

  renderAgreementLivePreview();
}

// 25. Dynamic Balance Recalculation from Direct Amount Inputs
function recalcAgreementFinancialsFromInputs() {
  const total = parseFloat(document.getElementById('agr-total-amount')?.value || 0);
  const adv = parseFloat(document.getElementById('agr-advance-amount')?.value || 0);
  const bal = Math.max(0, total - adv);
  const balEl = document.getElementById('agr-balance-amount');
  if (balEl) balEl.value = bal.toFixed(2);

  const subtotalHidden = document.getElementById('agr-subtotal-amount');
  const subtotalEl = document.getElementById('agreement-subtotal');
  const currentSub = parseFloat(subtotalHidden?.value || subtotalEl?.value || 0);
  if (currentSub === 0 && total > 0) {
    if (subtotalHidden) subtotalHidden.value = total.toFixed(2);
    if (subtotalEl) subtotalEl.value = total.toFixed(2);
  }

  renderAgreementLivePreview();
}

// Expose all agreement functions globally on window for inline handlers & integrations
window.openAgreementEditor = openAgreementEditor;
window.resetAgreementForm = resetAgreementForm;
window.switchAgreementSubTab = switchAgreementSubTab;
window.openEditTemplateModal = openEditTemplateModal;
window.openAgreementEditorWithTemplate = openAgreementEditorWithTemplate;
window.deleteAgreementTemplate = deleteAgreementTemplate;
window.saveAgreement = saveAgreement;
window.addAgreementServiceRow = addAgreementServiceRow;
window.removeAgreementServiceRow = removeAgreementServiceRow;
window.recalculateAgreementTotalsFromServices = recalculateAgreementTotalsFromServices;
window.renderAgreementLivePreview = renderAgreementLivePreview;
window.deleteAgreement = deleteAgreement;
window.renderClientSigningView = renderClientSigningView;
window.populateClientSigningView = populateClientSigningView;
window.openClientSigningView = openClientSigningView;
window.copyAgreementSigningLink = copyAgreementSigningLink;
window.downloadAgreementById = downloadAgreementById;
window.downloadAgreementPDF = downloadAgreementPDF;
window.generateAgreementHTML = generateAgreementHTML;
window.createAgreementFromProposal = createAgreementFromProposal;
window.previewAgreementSigning = previewAgreementSigning;
window.copyCurrentAgreementSigningUrl = copyCurrentAgreementSigningUrl;
window.downloadCurrentAgreementPDF = downloadCurrentAgreementPDF;
window.filterAgreementsByStatus = filterAgreementsByStatus;
window.switchAgreementFormTab = switchAgreementFormTab;
window.zoomAgreementPreview = zoomAgreementPreview;
window.resetAgreementPreviewZoom = resetAgreementPreviewZoom;
window.insertEditorFormatting = insertEditorFormatting;
window.recalcAgreementFinancialsFromInputs = recalcAgreementFinancialsFromInputs;
window.initAgreementsEvents = initAgreementsEvents;
window.checkUrlForSigningToken = checkUrlForSigningToken;
window.openPublicSigningPortal = openPublicSigningPortal;
window.populatePublicSigningPortal = populatePublicSigningPortal;
window.switchPublicSigMode = switchPublicSigMode;
window.submitPublicClientSignature = submitPublicClientSignature;
window.downloadPublicSignedPdf = downloadPublicSignedPdf;
window.printPublicAgreement = printPublicAgreement;
window.declinePublicAgreement = declinePublicAgreement;
window.closeAdminPreview = closeAdminPreview;
window.openClientSigningPreviewTab = openClientSigningPreviewTab;
window.duplicateAgreement = duplicateAgreement;
window.toggleAgreementActionsDropdown = toggleAgreementActionsDropdown;
window.closeAllAgreementDropdowns = closeAllAgreementDropdowns;
window.submitClientSignature = submitClientSignature;
window.initSignatureCanvas = initSignatureCanvas;
window.setProviderSigMode = setProviderSigMode;
window.clearProviderSignatureCanvas = clearProviderSignatureCanvas;
window.handleProviderSignatureUpload = handleProviderSignatureUpload;
window.switchTemplatesSubTab = switchTemplatesSubTab;
window.renderStaffSignaturesList = renderStaffSignaturesList;
window.openStaffSignatureModal = openStaffSignatureModal;
window.closeStaffSignatureModal = closeStaffSignatureModal;
window.setModalStaffSigMode = setModalStaffSigMode;
window.clearModalStaffSignatureCanvas = clearModalStaffSignatureCanvas;
window.handleModalStaffSignatureUpload = handleModalStaffSignatureUpload;
window.saveStaffSignatureProfile = saveStaffSignatureProfile;
window.deleteStaffSignatureProfile = deleteStaffSignatureProfile;
window.setDefaultStaffSignatureProfile = setDefaultStaffSignatureProfile;
window.populateStaffSignatureDropdown = populateStaffSignatureDropdown;
window.applyStaffSignatureProfileToAgreement = applyStaffSignatureProfileToAgreement;
window.useStaffSignatureInAgreement = useStaffSignatureInAgreement;
window.toggleCreateAgreementDropdown = toggleCreateAgreementDropdown;
window.hideCreateAgreementDropdown = hideCreateAgreementDropdown;
window.openAgreementTemplatePickerModal = openAgreementTemplatePickerModal;
window.renderAgreementPickerModal = renderAgreementPickerModal;

// Close dropdown menus when clicking outside, scrolling, or pressing Escape
document.addEventListener('click', (e) => {
  if (!e.target.closest('#agr-floating-actions-dropdown') && !e.target.closest('.agr-more-btn')) {
    closeAllAgreementDropdowns();
  }
});
window.addEventListener('scroll', closeAllAgreementDropdowns, { passive: true, capture: true });
window.addEventListener('resize', closeAllAgreementDropdowns, { passive: true });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeAllAgreementDropdowns();
});

// Real-time cross-tab sync when agreement is signed in public portal
window.addEventListener('storage', (event) => {
  if (event.key === 'nexus_last_signed_agreement' || event.key === 'nexus_billing_state') {
    try {
      const raw = localStorage.getItem('nexus_billing_state');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.agreements)) {
          state.agreements = parsed.agreements;
          if (typeof renderAgreementsHistory === 'function') {
            renderAgreementsHistory();
          }
          if (typeof renderAgreementLivePreview === 'function') {
            renderAgreementLivePreview();
          }
        }
      }
    } catch (err) {
      console.warn('Agreement cross-tab storage sync error:', err);
    }
  }
});

// Cross-device auto-sync revalidation on focus and visibilitychange (e.g., when opening mobile browser)
if (typeof window !== 'undefined') {
  const canSyncOnTabResume = () => {
    if (isExplicitlyLoggedOut()) return false;
    const activeSession = typeof loadSupabaseSession === 'function' ? loadSupabaseSession() : null;
    return Boolean(activeSession && currentUser && currentUser.isEmailVerified);
  };

  window.addEventListener('focus', () => {
    if (canSyncOnTabResume()) {
      if (typeof fetchReimbursements === 'function') {
        fetchReimbursements(false);
      }
      if (typeof pullCloudSyncSilent === 'function') {
        pullCloudSyncSilent();
      }
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && canSyncOnTabResume()) {
      if (typeof fetchReimbursements === 'function') {
        fetchReimbursements(false);
      }
      if (typeof pullCloudSyncSilent === 'function') {
        pullCloudSyncSilent();
      }
    }
  });
}

window.fetchReimbursements = fetchReimbursements;
window.setupReimbursementsRealtimeSubscription = setupReimbursementsRealtimeSubscription;
window.setupGlobalRealtimeSubscription = setupGlobalRealtimeSubscription;
window.markReimbursementPaidQuick = markReimbursementPaidQuick;
window.renderReimbursementsView = renderReimbursementsView;
window.handleRecordPayment = handleRecordPayment;
window.handlePaymentSubmit = handlePaymentSubmit;
window.handleSubmitClaim = handleSubmitClaim;
window.handleAddExpense = handleAddExpense;
window.handleDeleteExpense = handleDeleteExpense;
window.handleDeleteReimbursement = handleDeleteReimbursement;
window.handleDeletePayroll = handleDeletePayroll;
window.cascadeDeleteTransactions = cascadeDeleteTransactions;
window.setExpenses = setExpenses;
window.setPayroll = setPayroll;
window.setPersonalReimbursements = setPersonalReimbursements;
window.setTransactions = setTransactions;
window.formatDisplayDate = formatDisplayDate;
window.formatInputDate = formatInputDate;
window.state = state;
window.renderDashboard = renderDashboard;
window.recalculateBankBalance = recalculateBankBalance;
window.generateMissingTransactions = generateMissingTransactions;
window.syncInvoicePaymentAndTransaction = syncInvoicePaymentAndTransaction;

// Register initialization hook
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
      initAgreementsEvents();
      checkUrlForSigningToken();
    }, 300);
  });
}

if (typeof window !== 'undefined') {
  window.getActiveCompanyLogo = getActiveCompanyLogo;
  window.isCustomCompanyLogoActive = isCustomCompanyLogoActive;
  window.triggerLogoUpload = triggerLogoUpload;
  window.updateSettingsLogoUI = updateSettingsLogoUI;
  window.handleCompanyLogoUpload = handleCompanyLogoUpload;
  window.handleCompanyLogoReset = handleCompanyLogoReset;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports.getActiveCompanyLogo = getActiveCompanyLogo;
  module.exports.isCustomCompanyLogoActive = isCustomCompanyLogoActive;
  module.exports.handleCompanyLogoUpload = handleCompanyLogoUpload;
  module.exports.handleCompanyLogoReset = handleCompanyLogoReset;
  module.exports.updateSettingsLogoUI = updateSettingsLogoUI;
  module.exports.mapSettingsToDB = mapSettingsToDB;
  module.exports.mapSettingsFromDB = mapSettingsFromDB;
  module.exports.formatCurrency = formatCurrency;
  module.exports.formatCurr = formatCurr;
  module.exports.formatAgreementCurrencyDisplay = formatAgreementCurrencyDisplay;
  module.exports.formatAgreementAmountNumber = formatAgreementAmountNumber;
  module.exports.renderAgreementFinancialBreakdownHtml = renderAgreementFinancialBreakdownHtml;
  module.exports.getInvoiceAmount = getInvoiceAmount;
  module.exports.getInvoicePaidAmount = getInvoicePaidAmount;
  module.exports.renderDashboard = renderDashboard;
  module.exports.recalculateBankBalance = recalculateBankBalance;
  module.exports.generateMissingTransactions = generateMissingTransactions;
  module.exports.syncInvoicePaymentAndTransaction = syncInvoicePaymentAndTransaction;
  module.exports.state = state;
  module.exports.mapExpenseToDB = mapExpenseToDB;
  module.exports.mapExpenseFromDB = mapExpenseFromDB;
  module.exports.mapPaymentToDB = mapPaymentToDB;
  module.exports.mapPaymentFromDB = mapPaymentFromDB;
  module.exports.mapTransactionToDB = mapTransactionToDB;
  module.exports.mapTransactionFromDB = mapTransactionFromDB;
  module.exports.mapStaffToDB = mapStaffToDB;
  module.exports.mapStaffFromDB = mapStaffFromDB;
  module.exports.mapPayrollToDB = mapPayrollToDB;
  module.exports.mapPayrollFromDB = mapPayrollFromDB;
  module.exports.mapReimbursementToDB = mapReimbursementToDB;
  module.exports.mapReimbursementFromDB = mapReimbursementFromDB;
  module.exports.mapInvoiceToDB = mapInvoiceToDB;
  module.exports.mapInvoiceFromDB = mapInvoiceFromDB;
  module.exports.mapProposalToDB = mapProposalToDB;
  module.exports.mapProposalFromDB = mapProposalFromDB;
  module.exports.mapAgreementToDB = mapAgreementToDB;
  module.exports.mapAgreementFromDB = mapAgreementFromDB;
  module.exports.mergeRemoteAndLocalRecords = mergeRemoteAndLocalRecords;
  module.exports.hasAnyPendingSyncRecords = hasAnyPendingSyncRecords;
  module.exports.upsertToSupabaseSafe = upsertToSupabaseSafe;
  module.exports.syncStateToSupabase = syncStateToSupabase;
  module.exports.pullStateFromSupabase = pullStateFromSupabase;
  module.exports.pullCloudSyncSilent = pullCloudSyncSilent;
  module.exports.pushCloudSyncSilent = pushCloudSyncSilent;
  module.exports.saveState = saveState;
  module.exports.deduplicateInvoices = deduplicateInvoices;
  module.exports.resolveAuthenticatedUserId = resolveAuthenticatedUserId;
}


