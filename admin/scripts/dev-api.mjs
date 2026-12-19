// Local API server for development: maps /api/<path> to api/<path>.js and calls its GET/POST export,
// the same way Vercel does. Use with `npm run dev` (Vite proxies /api here).
// Reads the repo-root .env (same variable names as Vercel), then admin/.env.local for local overrides.
import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.env.API_PORT || 3010);

http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${port}`);
  const file = path.join(root, `${url.pathname.replace(/\/$/, '')}.js`);
  if (!url.pathname.startsWith('/api/') || !file.startsWith(path.join(root, 'api')) || !fs.existsSync(file)) {
    res.writeHead(404).end('Not found');
    return;
  }
  const mod = await import(pathToFileURL(file).href);
  const handler = mod[req.method];
  if (!handler) { res.writeHead(405).end(); return; }
  const body = ['GET', 'HEAD'].includes(req.method) ? undefined : await new Promise((r) => { const c = []; req.on('data', (d) => c.push(d)); req.on('end', () => r(Buffer.concat(c))); });
  // Vite's proxy forwards the browser's Origin; present the request as same-origin, as it is behind Vercel.
  const headers = new Headers(Object.entries(req.headers).flatMap(([k, v]) => (Array.isArray(v) ? v.map((x) => [k, x]) : [[k, v]])));
  const origin = headers.get('origin') || `http://localhost:${port}`;
  const response = await handler(new Request(new URL(url.pathname + url.search, origin), { method: req.method, headers, body }));
  res.writeHead(response.status, Object.fromEntries(response.headers));
  res.end(Buffer.from(await response.arrayBuffer()));
}).listen(port, () => console.log(`admin API on http://localhost:${port}`));
