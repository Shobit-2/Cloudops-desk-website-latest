import { login } from '../../auth.js';
import { fail, json, readJson, safe } from '../../http.js';

export const POST = safe(async (request) => {
  if (request.headers.get('origin') !== new URL(request.url).origin) return fail(403, 'Cross-origin login blocked.');
  // Malformed bodies get a 400 and are not counted as failed logins (audit COD-003).
  const body = await readJson(request, 4096);
  const r = await login(request, { username: String(body.username || ''), password: String(body.password || '') });
  if (r.status !== 200) return fail(r.status, r.error);
  return json({ ok: true, csrf: r.csrf }, 200, { 'set-cookie': r.setCookie });
});
