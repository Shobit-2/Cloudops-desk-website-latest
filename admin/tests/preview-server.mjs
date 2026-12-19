// Local preview with mocked data: serves dist/ and the API on one origin (like Vercel), after a full sync.
// DATABASE_URL=postgres://postgres:test@localhost:55432/admin node tests/preview-server.mjs
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { installMocks } from './mocks.mjs';

installMocks();
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const { runAll } = await import('../lib/sync.js');
console.log(JSON.stringify(await runAll('manual')));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.txt': 'text/plain' };
http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost:4300');
  if (url.pathname.startsWith('/api/')) {
    // PREVIEW_DELAY_MS simulates a slow network/database to check the loading states.
    if (process.env.PREVIEW_DELAY_MS && url.pathname.startsWith('/api/data/')) await new Promise((r) => setTimeout(r, Number(process.env.PREVIEW_DELAY_MS)));
    const file = path.join(root, 'api', 'router.js');
    const mod = await import(pathToFileURL(file).href);
    const body = ['GET', 'HEAD'].includes(req.method) ? undefined : await new Promise((r) => { const c = []; req.on('data', (d) => c.push(d)); req.on('end', () => r(Buffer.concat(c))); });
    const headers = new Headers(Object.entries(req.headers));
    const r = await mod[req.method](new Request(`http://${req.headers.host}${url.pathname}${url.search}`, { method: req.method, headers, body }));
    // Local http: drop "Secure" handling issues by passing cookies through unchanged (Chrome allows Secure on localhost).
    const h = Object.fromEntries(r.headers);
    res.writeHead(r.status, h);
    return res.end(Buffer.from(await r.arrayBuffer()));
  }
  let f = path.join(root, 'dist', url.pathname);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(root, 'dist', 'index.html');
  res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(4300, () => console.log('preview on http://localhost:4300'));
