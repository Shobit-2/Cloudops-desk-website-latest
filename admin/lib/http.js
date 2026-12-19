// Shared response helpers. Every admin response is private and never indexed.
export const SECURITY_HEADERS = {
  'cache-control': 'private, no-store, max-age=0',
  'x-robots-tag': 'noindex, nofollow',
  'referrer-policy': 'no-referrer',
  'x-content-type-options': 'nosniff',
};

export const json = (data, status = 200, extra = {}) =>
  new Response(JSON.stringify(data), { status, headers: { ...SECURITY_HEADERS, 'content-type': 'application/json; charset=utf-8', ...extra } });

export const fail = (status, message, extra = {}) => json({ error: message }, status, extra);

// Request body as a JSON object. Bad input is a 400 with a plain message, never a 500.
export const badRequest = (message) => Object.assign(new Error(message), { status: 400, expose: true });
export async function readJson(request, maxBytes = 64 * 1024) {
  const text = await request.text();
  if (Buffer.byteLength(text) > maxBytes) throw badRequest('Request too large.');
  let v;
  try { v = text ? JSON.parse(text) : {}; } catch { throw badRequest('Invalid JSON.'); }
  if (v === null || typeof v !== 'object' || Array.isArray(v)) throw badRequest('Expected a JSON object.');
  return v;
}

// Message safe to show in the browser: Google/upstream errors (they carry a kind) are explained as is;
// anything else (database, code) is logged and replaced with a generic message (audit COD-007).
export const publicMessage = (e) => {
  if (e?.kind) return e.message;
  console.error(`[admin] ${e?.message}`);
  return 'Unexpected error. See the Vercel function logs.';
};

// Own-property lookup, so names like "constructor" or "__proto__" are never treated as valid keys.
export const has = (obj, key) => typeof key === 'string' && Object.hasOwn(obj, key);

// Vercel overwrites x-forwarded-for with the real client address (a client-sent value is not passed through).
export const clientIp = (request) => (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';

export function cookie(request, name) {
  const raw = request.headers.get('cookie') || '';
  for (const part of raw.split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim());
  }
  return null;
}

// Wraps a handler so unexpected errors return a generic 500 without leaking details to the browser.
export const safe = (fn) => async (request) => {
  try { return await fn(request); }
  catch (e) {
    if (e.expose) return fail(e.status, e.message);
    console.error(`[admin] ${new URL(request.url).pathname}: ${e.message}`); return fail(500, 'Server error. See the Vercel function logs.'); }
};
