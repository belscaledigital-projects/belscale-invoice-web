const crypto = require('crypto');
const nodemailer = require('nodemailer');

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://oygjuqdudgruljzprvji.supabase.co';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'sb_publishable_WKM4r-D3BH6EpyFA04nhXg_ujq9xQar';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const NEXUS_SALT = process.env.NEXUS_API_SECRET || process.env.CRM_API_KEY || 'nexus_otp_salt_2026';

// In-memory fallback cache for high availability
global._nexus_otp_cache = global._nexus_otp_cache || new Map();

/**
 * Shared Supabase REST Fetch helper
 */
async function supabaseRestFetch(path, options = {}) {
  const key = SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY;
  const url = `${SUPABASE_URL}${path}`;
  const headers = {
    'apikey': key,
    'Authorization': `Bearer ${key}`,
    'Content-Type': 'application/json',
    'Prefer': 'return=representation',
    ...options.headers
  };
  const res = await fetch(url, { ...options, headers });
  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Supabase REST error (${res.status}): ${errorText}`);
  }
  if (res.status === 204) return null;
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

/**
 * Hash an OTP string with server-side salt
 */
function hashOtp(otp) {
  return crypto.createHash('sha256').update(String(otp) + NEXUS_SALT).digest('hex');
}

/**
 * Resolve SMTP Configuration from Environment Variables or Request Body
 */
function resolveSmtpConfig(customSmtp = {}) {
  const host = customSmtp.host || process.env.SMTP_HOST || process.env.MAIL_HOST || process.env.EMAIL_HOST;
  const port = parseInt(customSmtp.port || process.env.SMTP_PORT || process.env.MAIL_PORT || process.env.EMAIL_PORT || '587', 10);
  const user = customSmtp.user || process.env.SMTP_USER || process.env.MAIL_USER || process.env.EMAIL_USER || process.env.SMTP_USERNAME;
  const pass = customSmtp.pass || process.env.SMTP_PASS || process.env.SMTP_PASSWORD || process.env.MAIL_PASS || process.env.EMAIL_PASSWORD;
  const secureEnv = customSmtp.secure !== undefined ? customSmtp.secure : (process.env.SMTP_SECURE || process.env.MAIL_SECURE);
  const from = customSmtp.from || process.env.SMTP_FROM || process.env.FROM_EMAIL || process.env.MAIL_FROM || process.env.EMAIL_FROM || user;

  let secure = secureEnv === true || secureEnv === 'true';
  if (port === 465) secure = true;
  if (port === 587 || port === 25) secure = false;

  return {
    host,
    port,
    user,
    pass,
    secure,
    from: from || user || 'belscaledigital@gmail.com',
    senderName: customSmtp.senderName || 'BelScale Digital',
    isConfigured: !!(host && user && pass)
  };
}

/**
 * Generate Branded HTML Email Content
 */
function buildOtpEmailHtml(displayName, otp, type = 'registration') {
  let subTitle = 'Billing & Invoicing Workspace';
  let bodyText = `Thank you for creating an account with BelScale Digital. To complete your registration and activate your workspace, please enter the 6-digit verification code below:`;
  let noticeText = `If you did not sign up for a BelScale Digital workspace, please disregard this email. Never share this code with anyone.`;

  if (type === 'recovery' || type === 'reset') {
    subTitle = 'Password Reset Request';
    bodyText = `We received a request to reset your password for BelScale Digital. To set a new password, please enter the 6-digit verification code below:`;
    noticeText = `If you did not request a password reset, please secure your account immediately or ignore this email. Never share this code with anyone.`;
  } else if (type === 'login' || type === 'otp-login') {
    subTitle = 'One-Time Login Code';
    bodyText = `Here is your 6-digit one-time code to sign into your BelScale Digital workspace. Enter this code below to access your dashboard:`;
    noticeText = `If you did not attempt to sign in to BelScale Digital, please ignore this email. Never share this code with anyone.`;
  }

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Your BelScale Digital Verification Code</title>
  <style>
    body {
      margin: 0;
      padding: 0;
      background-color: #0c0d14;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #e5e7eb;
    }
    .wrapper {
      max-width: 560px;
      margin: 30px auto;
      background: #131520;
      border: 1px solid rgba(168, 85, 247, 0.2);
      border-radius: 18px;
      overflow: hidden;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.6);
    }
    .header {
      background: linear-gradient(135deg, #1f1435 0%, #131520 100%);
      padding: 32px 32px 24px;
      text-align: center;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }
    .brand-title {
      font-size: 22px;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: #ffffff;
      margin: 0 0 6px 0;
    }
    .brand-sub {
      font-size: 13px;
      color: #a855f7;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      margin: 0;
      font-weight: 600;
    }
    .content {
      padding: 36px 32px;
    }
    .greeting {
      font-size: 16px;
      color: #ffffff;
      margin-bottom: 16px;
    }
    .text {
      font-size: 14px;
      line-height: 1.6;
      color: #9ca3af;
      margin-bottom: 24px;
    }
    .otp-card {
      background: rgba(168, 85, 247, 0.08);
      border: 1.5px dashed rgba(168, 85, 247, 0.4);
      border-radius: 14px;
      padding: 24px 16px;
      text-align: center;
      margin: 28px 0;
    }
    .otp-code {
      font-family: 'Courier New', Courier, monospace;
      font-size: 38px;
      font-weight: 800;
      letter-spacing: 12px;
      color: #c084fc;
      margin: 0;
      text-shadow: 0 0 20px rgba(192, 132, 252, 0.4);
    }
    .otp-meta {
      font-size: 12px;
      color: #94a3b8;
      margin-top: 10px;
    }
    .footer {
      background: #0e0f17;
      padding: 20px 32px;
      text-align: center;
      font-size: 12px;
      color: #64748b;
      border-top: 1px solid rgba(255, 255, 255, 0.06);
    }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="header">
      <h1 class="brand-title">BelScale Digital</h1>
      <p class="brand-sub">${subTitle}</p>
    </div>
    <div class="content">
      <div class="greeting">Hello, <b>${displayName}</b></div>
      <p class="text">
        ${bodyText}
      </p>

      <div class="otp-card">
        <div class="otp-code">${otp}</div>
        <div class="otp-meta">This code will expire in <b>10 minutes</b></div>
      </div>

      <p class="text" style="font-size: 13px; color: #64748b; margin-bottom: 0;">
        ${noticeText}
      </p>
    </div>
    <div class="footer">
      &copy; ${new Date().getFullYear()} BelScale Digital. All rights reserved.
    </div>
  </div>
</body>
</html>
`;
}

/**
 * Dispatch Email via Resend REST API or Nodemailer SMTP
 */
async function dispatchEmail(email, name, otp, customSmtp = {}, type = 'registration') {
  const displayName = name ? name.trim() : 'BelScale User';
  const htmlContent = buildOtpEmailHtml(displayName, otp, type);
  let emailSubject = `Your BelScale Digital Verification Code: ${otp}`;
  let textContent = `Your BelScale Digital 6-digit verification code is: ${otp}. It will expire in 10 minutes.`;

  if (type === 'recovery' || type === 'reset') {
    emailSubject = `Your BelScale Digital Password Reset Code: ${otp}`;
    textContent = `Your BelScale Digital 6-digit password reset code is: ${otp}. It will expire in 10 minutes.`;
  } else if (type === 'login' || type === 'otp-login') {
    emailSubject = `Your BelScale Digital Login Code: ${otp}`;
    textContent = `Your BelScale Digital 6-digit login code is: ${otp}. It will expire in 10 minutes.`;
  }

  // 1. Try Resend API if RESEND_API_KEY is configured
  const resendApiKey = process.env.RESEND_API_KEY;
  if (resendApiKey) {
    console.log("Sending OTP to:", email, "(via Resend API)");
    const fromResend = process.env.RESEND_FROM || process.env.FROM_EMAIL || 'BelScale Digital <onboarding@resend.dev>';
    const resendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: fromResend,
        to: [email],
        subject: emailSubject,
        html: htmlContent,
        text: textContent
      })
    });

    const resendData = await resendRes.json();
    if (!resendRes.ok) {
      throw new Error(`Resend API Error: ${resendData.message || JSON.stringify(resendData)}`);
    }
    console.log("Email send result:", resendData);
    return { service: 'resend', result: resendData };
  }

  // 2. Try Nodemailer SMTP
  const smtpConfig = resolveSmtpConfig(customSmtp);

  if (!smtpConfig.isConfigured) {
    const missing = [];
    if (!smtpConfig.host) missing.push('SMTP_HOST');
    if (!smtpConfig.user) missing.push('SMTP_USER');
    if (!smtpConfig.pass) missing.push('SMTP_PASS');
    throw new Error(`Missing SMTP configuration: [${missing.join(', ')}]. Please configure these in Vercel environment variables or your settings.`);
  }

  const transporter = nodemailer.createTransport({
    host: smtpConfig.host,
    port: smtpConfig.port,
    secure: smtpConfig.secure,
    auth: {
      user: smtpConfig.user,
      pass: smtpConfig.pass
    },
    tls: { rejectUnauthorized: false }
  });

  console.log("Sending OTP to:", email);
  console.log("SMTP Config used:", { host: smtpConfig.host, port: smtpConfig.port, secure: smtpConfig.secure, user: smtpConfig.user });

  // Await transport.sendMail properly
  const sendResult = await transporter.sendMail({
    from: `"${smtpConfig.senderName}" <${smtpConfig.from}>`,
    to: email,
    subject: emailSubject,
    html: htmlContent,
    text: textContent
  });

  console.log("Email send result:", sendResult);
  return { service: 'smtp', result: sendResult };
}

module.exports = async (req, res) => {
  // Prevent all caching across Vercel serverless / edge / browser
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.setHeader('Surrogate-Control', 'no-store');
  res.setHeader('CDN-Cache-Control', 'no-store');
  res.setHeader('Vercel-CDN-Cache-Control', 'no-store');

  // CORS configuration
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization, X-Api-Key'
  );

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method Not Allowed. Use POST.' });
  }

  try {
    const { action, email, otp, name, userId, smtp, type, newPassword } = req.body || {};

    if (!email || typeof email !== 'string') {
      return res.status(400).json({ success: false, message: 'Valid email address is required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // ========================================================
    // ACTION: SEND OTP
    // ========================================================
    if (action === 'send-otp') {
      const now = Date.now();
      const existingCache = global._nexus_otp_cache.get(normalizedEmail);

      // Rate limiting: allow at most one request every 60 seconds
      if (existingCache && (now - existingCache.lastRequested) < 60000) {
        const waitSeconds = Math.ceil((60000 - (now - existingCache.lastRequested)) / 1000);
        return res.status(429).json({
          success: false,
          message: `Please wait ${waitSeconds}s before requesting a new verification code.`,
          retryAfter: waitSeconds
        });
      }

      // Generate secure 6-digit OTP
      const otpCode = crypto.randomInt(100000, 1000000).toString();
      const otpHash = hashOtp(otpCode);
      const expiresAt = new Date(now + 10 * 60 * 1000).toISOString(); // 10 minutes

      // Print Safety Console Fallback for Local Development & Vercel Logs
      console.log(`[DEV OTP FALLBACK] ------------------------`);
      console.log(`OTP for ${normalizedEmail}: ${otpCode}`);
      console.log(`------------------------------------------`);

      // Store in Memory Cache
      global._nexus_otp_cache.set(normalizedEmail, {
        otpHash,
        expiresAt: new Date(expiresAt).getTime(),
        attempts: 0,
        lastRequested: now
      });

      // Attempt to persist to Supabase Database (if table is created)
      try {
        await supabaseRestFetch(`/rest/v1/email_otp_tokens?email=eq.${encodeURIComponent(normalizedEmail)}`, {
          method: 'DELETE'
        }).catch(() => {});

        await supabaseRestFetch('/rest/v1/email_otp_tokens', {
          method: 'POST',
          body: JSON.stringify({
            email: normalizedEmail,
            otp_hash: otpHash,
            expires_at: expiresAt,
            attempts: 0
          })
        }).catch(err => {
          console.warn('[OTP DB Insert Warning]:', err.message);
        });
      } catch (dbErr) {
        console.warn('[OTP DB Warning]:', dbErr.message);
      }

      // Dispatch Email via SMTP or Resend
      let emailSendResult = null;
      try {
        emailSendResult = await dispatchEmail(normalizedEmail, name, otpCode, smtp, type);
      } catch (error) {
        console.error("Email send failed with error:", error);

        // Check if DEV fallback is requested or allowed
        const isDevFallback = process.env.NODE_ENV !== 'production' || !process.env.SMTP_HOST;
        
        return res.status(500).json({
          success: false,
          error: error.code || 'EMAIL_SEND_FAILED',
          message: `Email dispatch failed: ${error.message}`,
          devFallbackAvailable: isDevFallback,
          hint: 'Check server logs for [DEV OTP FALLBACK] or configure SMTP credentials.'
        });
      }

      // Only return 200 when email was genuinely dispatched!
      return res.status(200).json({
        success: true,
        message: '6-digit verification code sent to your email.',
        service: emailSendResult.service,
        expiresInSeconds: 600
      });
    }

    // ========================================================
    // ACTION: HANDLE EXISTING SIGNUP (Unverified Retry vs Already Verified)
    // ========================================================
    if (action === 'handle-existing-signup') {
      const { password } = req.body || {};

      let existingProfile = null;
      let existingUserId = userId || null;
      let isVerified = false;

      // 1. Check profiles table in Supabase
      try {
        const rows = await supabaseRestFetch(`/rest/v1/profiles?email=eq.${encodeURIComponent(normalizedEmail)}&limit=1`);
        if (Array.isArray(rows) && rows.length > 0) {
          existingProfile = rows[0];
          existingUserId = existingProfile.id;
          isVerified = existingProfile.is_email_verified === true;
        }
      } catch (profErr) {
        console.warn('[Check Existing User] Profile fetch error:', profErr.message);
      }

      // 2. If Service Role Key is available, check Supabase Auth directly
      if (SUPABASE_SERVICE_ROLE_KEY) {
        try {
          if (existingUserId) {
            const adminUserRes = await fetch(`${SUPABASE_URL}/auth/v1/admin/users/${existingUserId}`, {
              headers: {
                'apikey': SUPABASE_SERVICE_ROLE_KEY,
                'Authorization': `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`
              }
            });
            if (adminUserRes.ok) {
              const adminUserData = await adminUserRes.json();
              if (adminUserData && (adminUserData.email_confirmed_at || adminUserData.user_metadata?.is_email_verified === true)) {
                isVerified = true;
              }
            }
          } else {
            const listRes = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
              headers: {
                'apikey': SUPABASE_SERVICE_ROLE_KEY,
                'Authorization': `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`
              }
            });
            if (listRes.ok) {
              const listData = await listRes.json();
              const usersList = listData.users || listData;
              if (Array.isArray(usersList)) {
                const matched = usersList.find(u => (u.email || '').toLowerCase() === normalizedEmail);
                if (matched) {
                  existingUserId = matched.id;
                  if (matched.email_confirmed_at || matched.user_metadata?.is_email_verified === true) {
                    isVerified = true;
                  }
                }
              }
            }
          }
        } catch (adminErr) {
          console.warn('[Check Existing User] Admin API check error:', adminErr.message);
        }
      }

      // ----------------------------------------------------
      // Scenario A: The account is already verified -> Block signup
      // ----------------------------------------------------
      if (isVerified) {
        console.log(`[Signup Check] User ${normalizedEmail} is ALREADY VERIFIED. Rejecting re-signup.`);
        return res.status(400).json({
          success: false,
          isAlreadyVerified: true,
          error: "USER_ALREADY_VERIFIED",
          message: "An account with this email already exists. Please log in."
        });
      }

      // ----------------------------------------------------
      // Scenario B: The account exists but was NEVER verified -> Allow retry
      // ----------------------------------------------------
      console.log(`[Signup Check] User ${normalizedEmail} exists but is UNVERIFIED. Allowing retry and refreshing OTP...`);

      // 1. Update existing unverified user details (new password, full_name)
      if (SUPABASE_SERVICE_ROLE_KEY && existingUserId && password) {
        try {
          await fetch(`${SUPABASE_URL}/auth/v1/admin/users/${existingUserId}`, {
            method: 'PUT',
            headers: {
              'apikey': SUPABASE_SERVICE_ROLE_KEY,
              'Authorization': `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              password: password,
              user_metadata: {
                full_name: name || existingProfile?.full_name || 'Nexus User',
                is_email_verified: false
              }
            })
          });
          console.log(`[Signup Check] Updated password and metadata for unverified user ${existingUserId}`);
        } catch (updateErr) {
          console.warn('[Signup Check] Failed to update user in Supabase Auth Admin:', updateErr.message);
        }
      }

      // Also update profiles full_name if profile exists
      if (existingUserId && name) {
        await supabaseRestFetch(`/rest/v1/profiles?id=eq.${encodeURIComponent(existingUserId)}`, {
          method: 'PATCH',
          body: JSON.stringify({ full_name: name })
        }).catch(() => {});
      }

      // 2. Invalidate any old expired OTP tokens for this email
      global._nexus_otp_cache.delete(normalizedEmail);
      try {
        await supabaseRestFetch(`/rest/v1/email_otp_tokens?email=eq.${encodeURIComponent(normalizedEmail)}`, {
          method: 'DELETE'
        }).catch(() => {});
      } catch (delErr) {
        console.warn('[Signup Check] Error deleting old tokens:', delErr.message);
      }

      // 3. Generate a fresh 6-digit OTP and send it via email
      const newOtp = crypto.randomInt(100000, 1000000).toString();
      const otpHash = hashOtp(newOtp);
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

      console.log(`[DEV OTP FALLBACK] ------------------------`);
      console.log(`OTP for ${normalizedEmail} (Unverified Retry): ${newOtp}`);
      console.log(`------------------------------------------`);

      // Store in Cache & DB
      global._nexus_otp_cache.set(normalizedEmail, {
        otpHash,
        expiresAt: new Date(expiresAt).getTime(),
        attempts: 0,
        lastRequested: Date.now()
      });

      try {
        await supabaseRestFetch('/rest/v1/email_otp_tokens', {
          method: 'POST',
          body: JSON.stringify({
            email: normalizedEmail,
            otp_hash: otpHash,
            expires_at: expiresAt,
            attempts: 0
          })
        }).catch(() => {});
      } catch (dbErr) {}

      // Dispatch Email
      try {
        await dispatchEmail(normalizedEmail, name || existingProfile?.full_name, newOtp, smtp);
      } catch (mailErr) {
        console.error("Email send failed with error:", mailErr);
        const isDevFallback = process.env.NODE_ENV !== 'production' || !process.env.SMTP_HOST;
        return res.status(500).json({
          success: false,
          error: 'EMAIL_SEND_FAILED',
          message: `Email dispatch failed: ${mailErr.message}`,
          devFallbackAvailable: isDevFallback,
          userId: existingUserId,
          hint: 'Check server logs for [DEV OTP FALLBACK].'
        });
      }

      // 4. Return success so the frontend redirects to the OTP input screen
      return res.status(200).json({
        success: true,
        requiresVerification: true,
        email: normalizedEmail,
        userId: existingUserId,
        message: "A new verification code has been sent to your email."
      });
    }

    // ========================================================
    // ACTION: VERIFY OTP
    // ========================================================
    if (action === 'verify-otp') {
      const cleanOtp = (otp || '').toString().trim();
      if (!cleanOtp || cleanOtp.length !== 6 || !/^\d{6}$/.test(cleanOtp)) {
        return res.status(400).json({ success: false, message: 'Please provide a valid 6-digit numeric verification code.' });
      }

      let tokenRecord = null;

      // 1. Check database first
      try {
        const rows = await supabaseRestFetch(
          `/rest/v1/email_otp_tokens?email=eq.${encodeURIComponent(normalizedEmail)}&order=created_at.desc&limit=1`
        );
        if (Array.isArray(rows) && rows.length > 0) {
          tokenRecord = {
            id: rows[0].id,
            otpHash: rows[0].otp_hash,
            expiresAt: new Date(rows[0].expires_at).getTime(),
            attempts: parseInt(rows[0].attempts || 0, 10),
            source: 'db'
          };
        }
      } catch (err) {
        console.warn('[OTP Verify DB Warning]: Reading from remote DB failed, checking memory cache:', err.message);
      }

      // 2. Fall back to memory cache if DB returned no record
      if (!tokenRecord) {
        const cached = global._nexus_otp_cache.get(normalizedEmail);
        if (cached) {
          tokenRecord = {
            otpHash: cached.otpHash,
            expiresAt: cached.expiresAt,
            attempts: cached.attempts,
            source: 'cache'
          };
        }
      }

      if (!tokenRecord) {
        return res.status(400).json({
          success: false,
          message: 'No verification code found for this email, or code has expired. Please request a new code.'
        });
      }

      // Check Expiration
      if (Date.now() > tokenRecord.expiresAt) {
        global._nexus_otp_cache.delete(normalizedEmail);
        return res.status(400).json({
          success: false,
          message: 'Verification code has expired. Please request a new code.'
        });
      }

      // Check Attempts Limit (Max 5)
      if (tokenRecord.attempts >= 5) {
        global._nexus_otp_cache.delete(normalizedEmail);
        if (tokenRecord.id) {
          await supabaseRestFetch(`/rest/v1/email_otp_tokens?id=eq.${encodeURIComponent(tokenRecord.id)}`, {
            method: 'DELETE'
          }).catch(() => {});
        }
        return res.status(400).json({
          success: false,
          message: 'Too many incorrect attempts. For security, please request a new verification code.'
        });
      }

      // Compare Hashes
      const submittedHash = hashOtp(cleanOtp);
      if (submittedHash !== tokenRecord.otpHash) {
        const newAttempts = tokenRecord.attempts + 1;
        const attemptsLeft = Math.max(0, 5 - newAttempts);

        // Update attempts in DB & Cache
        if (tokenRecord.id) {
          await supabaseRestFetch(`/rest/v1/email_otp_tokens?id=eq.${encodeURIComponent(tokenRecord.id)}`, {
            method: 'PATCH',
            body: JSON.stringify({ attempts: newAttempts })
          }).catch(() => {});
        }
        const cached = global._nexus_otp_cache.get(normalizedEmail);
        if (cached) {
          cached.attempts = newAttempts;
        }

        return res.status(400).json({
          success: false,
          message: attemptsLeft > 0 
            ? `Incorrect verification code. ${attemptsLeft} attempt${attemptsLeft === 1 ? '' : 's'} remaining.`
            : 'Too many incorrect attempts. Please request a new code.',
          attemptsRemaining: attemptsLeft
        });
      }

      // ========================================================
      // OTP VERIFIED SUCCESSFULLY: CLEANUP & ACTIVATE
      // ========================================================
      global._nexus_otp_cache.delete(normalizedEmail);
      if (tokenRecord.id) {
        await supabaseRestFetch(`/rest/v1/email_otp_tokens?id=eq.${encodeURIComponent(tokenRecord.id)}`, {
          method: 'DELETE'
        }).catch(() => {});
      }

      // Update User Verification Status in Profiles
      let effectiveUserId = userId || null;
      if (!effectiveUserId && SUPABASE_SERVICE_ROLE_KEY) {
        try {
          const listRes = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
            headers: {
              'apikey': SUPABASE_SERVICE_ROLE_KEY,
              'Authorization': `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`
            }
          });
          if (listRes.ok) {
            const listData = await listRes.json();
            const usersList = listData.users || listData;
            if (Array.isArray(usersList)) {
              const matched = usersList.find(u => (u.email || '').toLowerCase() === normalizedEmail);
              if (matched) effectiveUserId = matched.id;
            }
          }
        } catch (adminSearchErr) {
          console.warn('[OTP Verify User Search Warning]:', adminSearchErr.message);
        }
      }

      try {
        const profileUpdateUrl = effectiveUserId 
          ? `/rest/v1/profiles?id=eq.${encodeURIComponent(effectiveUserId)}`
          : `/rest/v1/profiles?email=eq.${encodeURIComponent(normalizedEmail)}`;

        await supabaseRestFetch(profileUpdateUrl, {
          method: 'PATCH',
          body: JSON.stringify({ is_email_verified: true })
        }).catch(err => {
          console.warn('[OTP Profile Update Warning]: Could not update profile verification status:', err.message);
        });
      } catch (profErr) {
        console.warn('[OTP Profile Update Error]:', profErr.message);
      }

      // Update Supabase Auth user metadata / confirmation / password if Service Role Key is available
      if (SUPABASE_SERVICE_ROLE_KEY) {
        try {
          const updatePayload = {
            email_confirm: true,
            user_metadata: { is_email_verified: true, full_name: name || 'BelScale Digital' }
          };
          if (newPassword && String(newPassword).trim().length >= 6) {
            updatePayload.password = String(newPassword).trim();
          }

          if (effectiveUserId) {
            const adminUrl = `${SUPABASE_URL}/auth/v1/admin/users/${effectiveUserId}`;
            await fetch(adminUrl, {
              method: 'PUT',
              headers: {
                'apikey': SUPABASE_SERVICE_ROLE_KEY,
                'Authorization': `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
                'Content-Type': 'application/json'
              },
              body: JSON.stringify(updatePayload)
            });
            console.log(`[OTP Admin Sync] Updated user ${effectiveUserId} with password and verification.`);
          } else if (newPassword && String(newPassword).trim().length >= 6) {
            const createRes = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
              method: 'POST',
              headers: {
                'apikey': SUPABASE_SERVICE_ROLE_KEY,
                'Authorization': `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                email: normalizedEmail,
                password: String(newPassword).trim(),
                email_confirm: true,
                user_metadata: { is_email_verified: true, full_name: name || 'BelScale Digital' }
              })
            });
            const cData = await createRes.json().catch(() => ({}));
            effectiveUserId = cData.id || cData.user?.id;
            console.log(`[OTP Admin Sync] Created user ${effectiveUserId} with password and verification.`);
          }
        } catch (adminErr) {
          console.warn('[OTP Admin User Confirmation Warning]:', adminErr.message);
        }
      }

      return res.status(200).json({
        success: true,
        message: newPassword ? 'Password updated and verified successfully!' : 'Email verified successfully! You may now access your workspace.',
        isEmailVerified: true
      });
    }

    return res.status(400).json({ success: false, message: `Unsupported action: '${action}'. Use 'send-otp', 'verify-otp', or 'handle-existing-signup'.` });

  } catch (error) {
    console.error('[OTP Endpoint Error]:', error);
    return res.status(500).json({
      success: false,
      message: `Internal server error during OTP processing: ${error.message}`
    });
  }
};
