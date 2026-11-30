const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const PUBLIC_DIR = path.join(__dirname, 'public');

let visits = 0;

const STATIC_ROUTES = {
  '/': { file: 'index.html', contentType: 'text/html; charset=utf-8', countVisit: true },
  '/style.css': { file: 'style.css', contentType: 'text/css; charset=utf-8', countVisit: false },
  '/app.js': { file: 'app.js', contentType: 'application/javascript; charset=utf-8', countVisit: false },
};

/**
 * Send a JSON HTTP response.
 * @param {http.ServerResponse} res
 * @param {number} statusCode
 * @param {Record<string, unknown>} payload
 */
function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

/**
 * Serve a static asset from the public directory.
 * @param {http.ServerResponse} res
 * @param {{ file: string, contentType: string }} route
 */
function serveStatic(res, route) {
  const filePath = path.join(PUBLIC_DIR, route.file);
  fs.readFile(filePath, (err, data) => {
    if (err) {
      sendJson(res, 500, { error: 'Impossible de lire le fichier statique' });
      return;
    }
    res.writeHead(200, { 'Content-Type': route.contentType });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  if (urlPath === '/health') {
    sendJson(res, 200, {
      status: 'ok',
      timestamp: new Date().toISOString(),
    });
    return;
  }

  if (urlPath === '/api/status') {
    visits += 1;
    sendJson(res, 200, {
      app: 'test-coolify',
      version: '1.0.0',
      status: 'online',
      hostname: os.hostname(),
      nodeVersion: process.version,
      platform: `${os.platform()} (${os.arch()})`,
      uptimeSeconds: Math.floor(process.uptime()),
      serverTime: new Date().toISOString(),
      visits,
      coolify: {
        branch: process.env.COOLIFY_BRANCH || null,
        url: process.env.COOLIFY_URL || null,
        commit: process.env.SOURCE_COMMIT ? process.env.SOURCE_COMMIT.slice(0, 7) : null,
      },
    });
    return;
  }

  const staticRoute = STATIC_ROUTES[urlPath];
  if (staticRoute) {
    if (staticRoute.countVisit) {
      visits += 1;
    }
    serveStatic(res, staticRoute);
    return;
  }

  sendJson(res, 404, { error: 'Not found' });
});

server.listen(PORT, HOST, () => {
  console.log(`test-coolify listening on http://${HOST}:${PORT}`);
});
