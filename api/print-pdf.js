const ALLOWED_SUPABASE_BASE = (process.env.SUPABASE_URL || 'https://oygjuqdudgruljzprvji.supabase.co').replace(/\/+$/, '');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const rawUrl = String((req.query && req.query.url) || '').trim();
  if (!rawUrl) {
    return res.status(400).json({ error: 'Missing url parameter' });
  }

  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch (e) {
    return res.status(400).json({ error: 'Invalid url parameter' });
  }

  const expectedHost = new URL(ALLOWED_SUPABASE_BASE).host;
  if (parsed.protocol !== 'https:' || parsed.host !== expectedHost || !parsed.pathname.startsWith('/storage/v1/object/')) {
    return res.status(403).json({ error: 'Forbidden origin' });
  }

  try {
    const upstream = await fetch(parsed.toString());
    if (!upstream.ok) {
      return res.status(upstream.status).json({ error: `Upstream returned ${upstream.status}` });
    }
    const arrayBuf = await upstream.arrayBuffer();
    const buf = Buffer.from(arrayBuf);
    const upstreamType = upstream.headers.get('content-type') || '';
    const rawName = decodeURIComponent(parsed.pathname.split('/').pop() || 'document.pdf').replace(/["\r\n]/g, '');
    const isPdf = upstreamType.toLowerCase().includes('pdf') || rawName.toLowerCase().endsWith('.pdf');
    const isDownload = String((req.query && req.query.download) || '') === '1';

    res.setHeader('Content-Type', isPdf ? 'application/pdf' : (upstreamType || 'application/octet-stream'));
    res.setHeader('Content-Disposition', `${isDownload ? 'attachment' : 'inline'}; filename="${rawName}"`);
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    return res.status(200).send(buf);
  } catch (err) {
    return res.status(502).json({ error: err.message || 'Failed to fetch PDF document' });
  }
};
