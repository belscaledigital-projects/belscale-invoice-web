fetch('https://novaraenexus-invoice-web.vercel.app/api/enquiry', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer nexus_enquiry_sec_key_2026_xyz'
  },
  body: JSON.stringify({
    name: 'John Integration Tester',
    email: 'test.integration@example.com',
    serviceInterested: 'SEO Optimization',
    message: 'Testing the CRM integration!'
  })
})
.then(res => res.json().then(data => ({ status: res.status, data })))
.then(console.log)
.catch(console.error);
