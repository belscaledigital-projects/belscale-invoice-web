const nodemailer = require('nodemailer');
const { authenticateRequest } = require('./auth');
const { escapeHtml, resolveEmailLogo, buildBrandedEmailHtml } = require('./email-template');

module.exports = async (req, res) => {
  // Prevent all caching across Vercel serverless / edge / browser
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.setHeader('Surrogate-Control', 'no-store');
  res.setHeader('CDN-Cache-Control', 'no-store');
  res.setHeader('Vercel-CDN-Cache-Control', 'no-store');

  // Enable CORS
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization, X-Api-Key'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed. Use POST.' });
  }

  try {
    // 1. Authenticate Request using shared middleware
    const isAuthenticated = await authenticateRequest(req, res);
    if (!isAuthenticated) {
      // The middleware already sent the 401 response, so we just abort here.
      return;
    }

    const logStep = (phase, details = {}) => {
      console.log(JSON.stringify({
        timestamp: new Date().toISOString(),
        phase,
        ...details
      }));
    };

    let { smtp, to, subject, body, attachments, isTest, testOnly, companyName, companyLogo, subtitle } = req.body;

    // 1.5 Environment Variable Fallback & Sanitization
    smtp = smtp || {};
    const finalSmtp = {
      host: (smtp.host || process.env.SMTP_HOST || '').trim(),
      port: (smtp.port || process.env.SMTP_PORT || '587').toString().trim(),
      user: (smtp.user || smtp.username || process.env.SMTP_USER || '').trim(),
      pass: (smtp.pass || smtp.password || process.env.SMTP_PASS || '').trim(),
      secure: smtp.secure !== undefined ? (smtp.secure === true || smtp.secure === 'true') : (process.env.SMTP_SECURE === 'true'),
      senderName: (smtp.senderName || smtp.sender_name || 'BelScale Digital').trim(),
      from: (smtp.from || smtp.fromEmail || smtp.from_email || process.env.SMTP_FROM || smtp.user || smtp.username || process.env.SMTP_USER || '').trim()
    };

    // If host is Gmail and a 16-character App Password has internal spaces, remove them
    if (finalSmtp.host.toLowerCase().includes('gmail.com') && finalSmtp.pass.includes(' ') && finalSmtp.pass.replace(/\s+/g, '').length === 16) {
      finalSmtp.pass = finalSmtp.pass.replace(/\s+/g, '');
    }

    if (!finalSmtp.host || !finalSmtp.port || !finalSmtp.user || !finalSmtp.pass) {
      logStep('CONFIG_ERROR', { error: 'Missing configuration', config: { host: !!finalSmtp.host, port: !!finalSmtp.port, user: !!finalSmtp.user, pass: !!finalSmtp.pass } });
      return res.status(400).json({ error: 'Missing SMTP configuration settings (host, port, user, or password).' });
    }

    logStep('CONFIG_LOADED', { host: finalSmtp.host, port: finalSmtp.port });

    // 2. Configure SMTP Transporter
    const portNum = parseInt(finalSmtp.port, 10) || 587;
    // Secure should be true for 465 (Implicit SSL), false for 587/25 (STARTTLS)
    let secure = finalSmtp.secure === true;
    if (portNum === 465) secure = true;
    if (portNum === 587 || portNum === 25) secure = false;

    const transportOptions = {
      host: finalSmtp.host,
      port: portNum,
      secure: secure,
      auth: {
        user: finalSmtp.user,
        pass: finalSmtp.pass
      },
      tls: {
        // Do not fail on invalid certs
        rejectUnauthorized: false
      },
      logger: true, // Enable built-in nodemailer logger for debugging
      debug: true // Include SMTP traffic in the logs
    };

    // Use STARTTLS for Port 587
    if (portNum === 587) {
      transportOptions.requireTLS = true;
    }

    const transporter = nodemailer.createTransport(transportOptions);

    logStep('TRANSPORT_CREATED', { secure, port: portNum });

    // Helper for retry
    const verifyWithRetry = async (retries = 1) => {
      for (let attempt = 1; attempt <= retries + 1; attempt++) {
        try {
          logStep('VERIFY_ATTEMPT', { attempt });
          await transporter.verify();
          logStep('VERIFY_SUCCESS');
          return;
        } catch (error) {
          logStep('VERIFY_FAILED', { attempt, errorCode: error.code, message: error.message, command: error.command, response: error.response });
          if (attempt === retries + 1) {
            throw error;
          }
          await new Promise(res => setTimeout(res, 1000)); // wait 1s before retry
        }
      }
    };

    // 2.5 Verify connection and credentials before sending
    try {
      await verifyWithRetry(1);
    } catch (verifyError) {
      let errorMsg = verifyError.message;
      if (verifyError.code === 'EAUTH') {
        const isGmail = finalSmtp.host.toLowerCase().includes('gmail.com');
        errorMsg = 'Authentication Failed. Please check your SMTP username and password.';
        if (isGmail) {
          errorMsg += ' For Gmail, ensure you have 2-Step Verification enabled and are using a generated 16-character App Password (not your regular login password).';
        }
      } else if (verifyError.code === 'ECONNREFUSED' || verifyError.code === 'ETIMEDOUT') {
        errorMsg = `Connection to SMTP server failed (Port ${portNum}). Please verify the Host and Port settings, and check your firewall/network.`;
      } else if (verifyError.code === 'ESOCKET') {
        errorMsg = 'Socket Error: Secure connection failed. If using Port 587, try setting Encryption to None/STARTTLS.';
      }
      return res.status(400).json({ 
        error: errorMsg, 
        details: verifyError.response || verifyError.code,
        rawError: { code: verifyError.code, command: verifyError.command, response: verifyError.response }
      });
    }

    // 2.8 If pure verification test requested without message payload, return early success
    if ((isTest || testOnly) && (!to || !subject || !body)) {
      logStep('TEST_VERIFIED_ONLY');
      return res.status(200).json({ status: 'success', message: 'SMTP connection verified successfully!' });
    }

    if (!to || !subject || !body) {
      logStep('VALIDATION_ERROR', { error: 'Missing required email fields' });
      return res.status(400).json({ error: 'Missing required email fields (to, subject, body).' });
    }

    // 3. Map Attachments if present
    const mailAttachments = [];
    if (Array.isArray(attachments)) {
      attachments.forEach(att => {
        if (att.content && att.filename) {
          // Extract clean base64 data if it is a Data URL
          let base64Data = att.content;
          if (base64Data.includes(',')) {
            base64Data = base64Data.split(',')[1];
          }
          mailAttachments.push({
            filename: att.filename,
            content: Buffer.from(base64Data, 'base64'),
            contentType: att.contentType || undefined
          });
        }
      });
    }

    // 4. Setup Mail Options & Gmail-Safe Branding Header
    const senderName = finalSmtp.senderName || 'BelScale Digital';
    const resolvedCompanyName = (companyName && String(companyName).trim())
      ? String(companyName).trim()
      : senderName;
    const fromAddress = finalSmtp.from;

    // Attach uploaded custom logo via inline CID if base64 raster, or use HTTPS URL; omit <img> if none
    const logoInfo = resolveEmailLogo(companyLogo);
    if (logoInfo.hasLogo && logoInfo.nodemailerAttachment) {
      mailAttachments.push(logoInfo.nodemailerAttachment);
    }

    const htmlBody = `<div style="color: #e5e7eb; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 15px; line-height: 1.65;">${escapeHtml(body).replace(/\r?\n/g, '<br>')}</div>`;
    const emailHtml = buildBrandedEmailHtml({
      companyName: resolvedCompanyName,
      subtitle: subtitle || '',
      logoSrc: logoInfo.src,
      bodyHtml: htmlBody,
      title: subject || resolvedCompanyName
    });

    const mailOptions = {
      from: `"${senderName}" <${fromAddress}>`,
      to: to,
      subject: subject,
      text: body,
      html: emailHtml,
      attachments: mailAttachments
    };

    // 5. Send Email with Retry
    const sendWithRetry = async (retries = 1) => {
      for (let attempt = 1; attempt <= retries + 1; attempt++) {
        try {
          logStep('SEND_ATTEMPT', { attempt, to });
          await transporter.sendMail(mailOptions);
          logStep('SEND_SUCCESS');
          return;
        } catch (error) {
          logStep('SEND_FAILED', { attempt, errorCode: error.code, message: error.message, command: error.command, response: error.response });
          if (attempt === retries + 1) {
            throw error;
          }
          await new Promise(res => setTimeout(res, 1000));
        }
      }
    };

    await sendWithRetry(1);

    logStep('RESPONSE_OK', { status: 'success' });
    return res.status(200).json({ status: 'success', message: 'Email sent successfully!' });
  } catch (error) {
    console.error('Nodemailer error:', error);
    // Determine if it was a configuration error that got bubbled, or a dispatch error
    const statusCode = error.code === 'EAUTH' ? 401 : 500;
    return res.status(statusCode).json({ 
      error: `SMTP Error: ${error.message}`,
      rawError: { code: error.code, command: error.command, response: error.response }
    });
  }
};
