async function run() {
  console.log('Triggering migration...');
  const res = await fetch('https://belscaledigital-invoice-web.vercel.app/api/migrate');
  console.log(res.status);
  console.log(await res.text());
}
run();
