const dotenv = require('dotenv');
dotenv.config({ path: '.env.production' });

async function testEnquiry() {
  console.log('Sending test enquiry to Production Vercel URL...');
  try {
    const res = await fetch('https://belscaledigital-invoice-web.vercel.app/api/enquiry', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.NEXUS_API_SECRET}`
      },
      body: JSON.stringify({
        name: 'Test Lead via AI',
        company: 'AI Solutions Inc',
        email: 'ai.test.' + Date.now() + '@example.com',
        phone: '+15550009999',
        whatsapp: '+15550009999',
        businessType: 'Software',
        serviceInterested: 'Web Development',
        budget: '$5,000 - $10,000',
        preferredContact: 'Email',
        message: 'This is an automated test lead from the CRM fix.',
        source: 'Official Website'
      })
    });
    
    const text = await res.text();
    console.log(`Status: ${res.status}`);
    console.log(`Response: ${text}`);
  } catch (err) {
    console.error('Fetch error:', err);
  }
}

testEnquiry();
