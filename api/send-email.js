const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');
const { authenticateRequest } = require('./auth');

module.exports = async (req, res) => {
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

    const { smtp, to, subject, body, attachments } = req.body;

    if (!smtp || !smtp.host || !smtp.port || !smtp.user || !smtp.pass) {
      return res.status(400).json({ error: 'Missing SMTP configuration settings.' });
    }

    if (!to || !subject || !body) {
      return res.status(400).json({ error: 'Missing required email fields (to, subject, body).' });
    }

    // 2. Configure SMTP Transporter
    const portNum = parseInt(smtp.port, 10);
    // Secure should be true for 465 (Implicit SSL), false for 587/25 (STARTTLS)
    let secure = smtp.secure === true || smtp.secure === 'true';
    if (portNum === 465) secure = true;
    if (portNum === 587 || portNum === 25) secure = false;

    const transporter = nodemailer.createTransport({
      host: smtp.host,
      port: portNum,
      secure: secure,
      auth: {
        user: smtp.user,
        pass: smtp.pass
      },
      tls: {
        // Do not fail on invalid certs
        rejectUnauthorized: false
      }
    });

    // 2.5 Verify connection and credentials before sending
    try {
      await transporter.verify();
    } catch (verifyError) {
      console.error('SMTP Verification failed:', verifyError);
      let errorMsg = verifyError.message;
      if (verifyError.code === 'EAUTH') {
        const isGmail = smtp.host.toLowerCase().includes('gmail.com');
        errorMsg = 'Authentication Failed. Please check your SMTP username and password.';
        if (isGmail) {
          errorMsg += ' For Gmail, ensure you have 2-Step Verification enabled and are using a generated 16-character App Password (not your regular login password).';
        }
      } else if (verifyError.code === 'ECONNREFUSED' || verifyError.code === 'ETIMEDOUT') {
        errorMsg = `Connection to SMTP server failed (Port ${portNum}). Please verify the Host and Port settings, and check your firewall/network.`;
      } else if (verifyError.code === 'ESOCKET') {
        errorMsg = 'Socket Error: Secure connection failed. If using Port 587, try setting Encryption to None/STARTTLS.';
      }
      return res.status(400).json({ error: errorMsg, details: verifyError.response || verifyError.code });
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

    // 4. Setup Mail Options
    const senderName = 'Novarae Nexus';
    const fromAddress = smtp.from || smtp.user;

    // Attach official logo if present
    const logoPath = path.join(process.cwd(), 'Novarae Nexus with tagline wt bck.png');
    if (fs.existsSync(logoPath)) {
      mailAttachments.push({
        filename: 'logo.png',
        content: fs.readFileSync(logoPath),
        cid: 'logo'
      });
    }

    const htmlBody = body.replace(/\n/g, '<br>');
    const emailHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body {
      margin: 0;
      padding: 0;
      background-color: #0a0b10;
      font-family: 'Inter', 'Outfit', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      color: #f3f4f6;
      -webkit-font-smoothing: antialiased;
    }
    .email-container {
      max-width: 600px;
      margin: 0 auto;
      background-color: #11131c;
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 16px;
      overflow: hidden;
      margin-top: 20px;
      margin-bottom: 20px;
      box-shadow: 0 16px 48px -8px rgba(0, 0, 0, 0.8);
    }
    .email-header {
      background: linear-gradient(135deg, #181924 0%, #11131c 100%);
      padding: 30px 40px;
      text-align: center;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }
    .email-header img {
      max-height: 55px;
      max-width: 100%;
      height: auto;
      object-fit: contain;
    }
    .email-body {
      padding: 40px;
      font-size: 15px;
      line-height: 1.6;
      color: #e5e7eb;
    }
    .email-footer {
      background-color: #0b0c12;
      padding: 30px 40px;
      text-align: center;
      font-size: 12px;
      color: #9ca3af;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
    }
    .email-footer a {
      color: #7c4dff;
      text-decoration: none;
    }
    @media only screen and (max-width: 600px) {
      .email-container {
        margin-top: 0;
        margin-bottom: 0;
        border-radius: 0;
        border-left: none;
        border-right: none;
      }
      .email-header, .email-body, .email-footer {
        padding: 24px;
      }
    }
  </style>
</head>
<body>
  <div class="email-container">
    <div class="email-header">
      <img src="cid:logo" alt="Novarae Nexus">
    </div>
    <div class="email-body">
      ${htmlBody}
    </div>
    <div class="email-footer">
      <p>This is an automated notification from <strong>Novarae Nexus</strong>.</p>
      <p>&copy; ${new Date().getFullYear()} Novarae Nexus. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
    `;

    const mailOptions = {
      from: `"${senderName}" <${fromAddress}>`,
      to: to,
      subject: subject,
      text: body,
      html: emailHtml,
      attachments: mailAttachments
    };

    // 5. Send Email
    await transporter.sendMail(mailOptions);

    return res.status(200).json({ status: 'success', message: 'Email sent successfully!' });
  } catch (error) {
    console.error('Nodemailer error:', error);
    return res.status(500).json({ error: `SMTP Dispatch Error: ${error.message}` });
  }
};
