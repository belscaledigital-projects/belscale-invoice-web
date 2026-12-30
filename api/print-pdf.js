const ALLOWED_SUPABASE_BASE = (process.env.SUPABASE_URL || 'https://oygjuqdudgruljzprvji.supabase.co').replace(/\/+$/, '');

function isBlockedPrivateHost(hostname) {
  const h = String(hostname || '').toLowerCase();
  if (!h || h === 'localhost' || h === '0.0.0.0' || h === '::1' || h.endsWith('.local') || h.endsWith('.internal')) return true;
  if (/^127\./.test(h) || /^10\./.test(h) || /^192\.168\./.test(h) || /^169\.254\./.test(h)) return true;
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(h)) return true;
  return false;
}

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const rawUrl = String((req.query && req.query.url) || '').trim();
  if (!rawUrl) {
    return res.status(400).send('Missing url');
  }

  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch (e) {
    return res.status(400).send('Invalid url');
  }

  const supabaseHost = new URL(ALLOWED_SUPABASE_BASE).host;
  const isSupabaseHost = parsed.host === supabaseHost;
  if (parsed.protocol !== 'https:' || (!isSupabaseHost && isBlockedPrivateHost(parsed.hostname))) {
    return res.status(403).send('Forbidden origin');
  }

  try {
    const upstream = await fetch(parsed.toString());
    if (!upstream.ok) {
      return res.status(upstream.status).send('Failed to fetch PDF');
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
    return res.status(500).send('Error loading document');
  }
};
