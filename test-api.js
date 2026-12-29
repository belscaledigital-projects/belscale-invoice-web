fetch('https://belscaledigital-invoice-web.vercel.app/api/enquiry', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer nn_live_4d69079b5c5052915af349b294e6d16f627c84be7aa0a79c'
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
