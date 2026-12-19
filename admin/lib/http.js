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

export async function readJson(request, maxBytes = 64 * 1024) {
  const text = await request.text();
  if (text.length > maxBytes) throw new Error('Request too large');
  try { return text ? JSON.parse(text) : {}; } catch { throw new Error('Invalid JSON'); }
}

// Vercel sets x-forwarded-for; the first address is the client.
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
  catch (e) { console.error(`[admin] ${new URL(request.url).pathname}: ${e.message}`); return fail(500, 'Server error. See the Vercel function logs.'); }
};
