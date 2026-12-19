import { login } from '../../lib/auth.js';
import { fail, json, readJson, safe } from '../../lib/http.js';

export const POST = safe(async (request) => {
  if (request.headers.get('origin') !== new URL(request.url).origin) return fail(403, 'Cross-origin login blocked.');
  const body = await readJson(request, 4096).catch(() => ({}));
  const r = await login(request, { username: String(body.username || ''), password: String(body.password || '') });
  if (r.status !== 200) return fail(r.status, r.error);
  return json({ ok: true, csrf: r.csrf }, 200, { 'set-cookie': r.setCookie });
});
