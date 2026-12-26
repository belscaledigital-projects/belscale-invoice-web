const crypto = require('crypto');

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://oygjuqdudgruljzprvji.supabase.co';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'sb_publishable_WKM4r-D3BH6EpyFA04nhXg_ujq9xQar';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

/**
 * Resolve the server-configured admin password for Proposal or Client Portal controls.
 * Reads exclusively from environment variables so secrets are never hardcoded in client bundles.
 */
function getExpectedPortalPassword(kind = 'portal') {
  const candidates = kind === 'proposal'
    ? [process.env.PROPOSAL_PASSWORD, process.env.PORTAL_PASSWORD, process.env.ADMIN_PORTAL_PASSWORD]
    : [process.env.PORTAL_PASSWORD, process.env.PROPOSAL_PASSWORD, process.env.ADMIN_PORTAL_PASSWORD];
  for (const val of candidates) {
    if (typeof val === 'string' && val.length > 0) {
      return val;
    }
  }
  return '';
}

/**
 * Strict, case-sensitive constant-time string equality check.
 */
function timingSafeEqualsExact(provided, expected) {
  if (typeof provided !== 'string' || typeof expected !== 'string' || !expected) {
    return false;
  }
  const bufA = Buffer.from(provided, 'utf8');
  const bufB = Buffer.from(expected, 'utf8');
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Verify an authenticated Supabase user JWT sent from the billing workspace dashboard.
 */
async function hasValidAdminSupabaseJwt(req) {
  const authHeader = (req && req.headers && req.headers.authorization) || '';
  if (!authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.substring(7).trim();
  if (!token || token.split('.').length !== 3) return false;
  try {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: {
        'apikey': SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${token}`
      }
    });
    return res.ok;
  } catch (e) {
    return false;
  }
}

/**
 * Authorize admin mutation via case-sensitive env password OR authenticated user JWT.
 */
async function isAuthorizedAdmin(req, password, kind = 'portal', options = {}) {
  const expected = getExpectedPortalPassword(kind);
  if (timingSafeEqualsExact(password, expected)) {
    return true;
  }
  if (options.passwordOnly) {
    return false;
  }
  return hasValidAdminSupabaseJwt(req);
}

module.exports = {
  getExpectedPortalPassword,
  timingSafeEqualsExact,
  hasValidAdminSupabaseJwt,
  isAuthorizedAdmin
};
