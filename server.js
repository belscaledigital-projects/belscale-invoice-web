const http = require('http');
const fs = require('fs');
const path = require('path');

let agreementsApi;
try {
  agreementsApi = require('./api/agreements.js');
} catch (e) {
  console.warn('Could not load api/agreements.js:', e.message);
}

const rootDir = __dirname;
const PORT = process.env.PORT || 3000;

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.ico': 'image/x-icon'
};

const server = http.createServer(async (req, res) => {
  const parsed = new URL(req.url, `http://${req.headers.host || 'localhost:' + PORT}`);

  // 1. API: /api/agreements
  if (parsed.pathname === '/api/agreements' && agreementsApi) {
    req.query = Object.fromEntries(parsed.searchParams.entries());
    let body = '';
    req.on('data', c => { body += c; });
    req.on('end', async () => {
      try { req.body = body ? JSON.parse(body) : {}; } catch (e) { req.body = body; }
      res.status = function(code) { this.statusCode = code; return this; };
      res.json = function(data) {
        this.setHeader('Content-Type', 'application/json');
        this.end(JSON.stringify(data));
        return this;
      };
      try {
        await agreementsApi(req, res);
      } catch (err) {
        console.error('API Error:', err);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

  // 2. Route rewrites: /sign/:id -> sign.html
  if (parsed.pathname.startsWith('/sign') || parsed.pathname.startsWith('/agreements/sign')) {
    const filePath = path.join(rootDir, 'sign.html');
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    fs.createReadStream(filePath).pipe(res);
    return;
  }

  // 3. Static files
  let reqPath = parsed.pathname === '/' ? '/index.html' : parsed.pathname;
  const filePath = path.join(rootDir, decodeURIComponent(reqPath));

  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  } else {
    // 404 fallback to index.html for SPA if not API
    const fallbackPath = path.join(rootDir, 'index.html');
    if (fs.existsSync(fallbackPath)) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      fs.createReadStream(fallbackPath).pipe(res);
    } else {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not Found');
    }
  }
});

server.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
