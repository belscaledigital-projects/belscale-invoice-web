const { supabaseFetch, authenticateRequest } = require('./auth');

module.exports = async (req, res) => {
  // Prevent all caching across Vercel serverless / edge / browser
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.setHeader('Surrogate-Control', 'no-store');
  res.setHeader('CDN-Cache-Control', 'no-store');
  res.setHeader('Vercel-CDN-Cache-Control', 'no-store');

  // Set CORS headers
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization, X-Api-Key'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method Not Allowed. Use POST.' });
  }

  try {
    // 1. Authenticate Request using shared middleware
    const authResult = await authenticateRequest(req, res);
    if (!authResult) {
      // The middleware already sent the 401 response, so we just abort here.
      return;


    // 2. Parse and Validate Input Fields
    console.log("Incoming Enquiry Payload:", req.body);
    const {
      name,
      company,
      email,
      phone,
      whatsapp,
      businessType,
      serviceInterested,
      budget,
      preferredContact,
      message,
      source
    } = req.body || {};

    if (!name) {
      return res.status(400).json({ success: false, message: 'Missing required field: name.' });
    }

    if (!email && !phone) {
      return res.status(400).json({ success: false, message: 'At least one contact method (email or phone) is required.' });
    }

    // Resolve account ID: Use existing configured account/workspace identification mechanism
    let accountId = process.env.ACCOUNT_ID || process.env.ADMIN_USER_ID;
    
    if (!accountId) {
      throw new Error('No administrator account/workspace profile identifier found in server configuration (ACCOUNT_ID).');
    }

    // 3. Create Website Enquiry
    const enquiryId = 'we-' + Math.random().toString(36).substr(2, 9);
    const enquiryNumber = 'WE-' + Math.floor(1000 + Math.random() * 9000);
    const currentTime = new Date().toISOString();

    console.log(`[API] Attempting to insert website enquiry into Supabase (account_id: ${accountId}, email: ${email})`);

    let insertedRow = null;
    try {
      insertedRow = await supabaseFetch('/rest/v1/website_enquiries', {
        method: 'POST',
        headers: {
          'Prefer': 'return=representation'
        },
        body: JSON.stringify({
          id: enquiryId,
          account_id: accountId,
          enquiry_number: enquiryNumber,
          full_name: name,
          company_name: company || '',
          email: email || '',
          phone: phone || '',
          whatsapp: whatsapp || '',
          business_type: businessType || '',
          service_interested: serviceInterested || '',
          budget: budget || '',
          preferred_contact_method: preferredContact || '',
          message: message || '',
          source: source || 'Official Website',
          status: 'New',
          assigned_to: null,
          notes: '',
          submitted_at: currentTime,
          created_at: currentTime,
          updated_at: currentTime
        })
      });
      console.log(`[API] Database insert successful. Inserted row data:`, insertedRow);
    } catch (insertError) {
      console.error('[API] Exact Database Insert Error for website_enquiries:', insertError.message);
      return res.status(500).json({ success: false, message: `Database Insert Failed: ${insertError.message}` });
    }

    // 4. Add details to activities history
    const activityId = 'act-' + Date.now() + Math.random().toString(36).substr(2, 4);
    const activityText = `New Website Enquiry received from ${name} (${company || 'No Company'}): Interested in ${serviceInterested || 'N/A'}`;
    
    try {
      await supabaseFetch('/rest/v1/activities', {
        method: 'POST',
        body: JSON.stringify({
          id: activityId,
          account_id: accountId,
          type: 'client',
          text: activityText,
          time: currentTime.replace('T', ' ').substring(0, 16)
        })
      });
      console.log(`[API] Activity history logged successfully.`);
    } catch (activityError) {
      console.error('[API] Failed to log activity:', activityError.message);
      // We do not fail the request if activity logging fails
    }
    
    // 5. Send Email Notification
    if (process.env.SMTP_HOST && process.env.SMTP_USER) {
      try {
        const nodemailer = require('nodemailer');
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: parseInt(process.env.SMTP_PORT) || 587,
          secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          },
        });

        const mailOptions = {
          from: process.env.SMTP_FROM || process.env.SMTP_USER,
          to: process.env.SMTP_TO || process.env.SMTP_USER,
          subject: `New Website Enquiry: ${name} (${serviceInterested || 'N/A'})`,
          html: `
            <h2>New Website Enquiry Received</h2>
            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Company:</strong> ${company || 'N/A'}</p>
            <p><strong>Email:</strong> ${email || 'N/A'}</p>
            <p><strong>Phone:</strong> ${phone || 'N/A'}</p>
            <p><strong>Whatsapp:</strong> ${whatsapp || 'N/A'}</p>
            <p><strong>Preferred Contact:</strong> ${preferredContact || 'N/A'}</p>
            <p><strong>Business Type:</strong> ${businessType || 'N/A'}</p>
            <p><strong>Budget:</strong> ${budget || 'N/A'}</p>
            <p><strong>Service Interested:</strong> ${serviceInterested || 'N/A'}</p>
            <p><strong>Source:</strong> ${source || 'Official Website'}</p>
            <hr>
            <h3>Message:</h3>
            <p>${message ? message.replace(/\n/g, '<br>') : 'No message provided.'}</p>
          `
        };

        await transporter.sendMail(mailOptions);
        console.log(`[API] Email notification sent successfully.`);
      } catch (emailError) {
        console.error('[API] Failed to send email notification:', emailError.message);
      }
    } else {
      console.log(`[API] Email notification skipped (SMTP credentials not configured).`);
    }

    console.log(`[API] Sending success response to client.`);
    return res.status(200).json({ 
      success: true, 
      message: 'Website enquiry saved successfully.',
      data: insertedRow
    });

  } catch (err) {
    console.error('[API] Uncaught API integration operation error:', err);
    return res.status(500).json({ success: false, message: `Internal Server Error: ${err.message}` });
  }
};
