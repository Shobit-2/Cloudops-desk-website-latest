import { logout, requireSession } from '../../auth.js';
import { json, safe } from '../../http.js';

export const POST = safe(async (request) => {
  const s = await requireSession(request, { write: true });
  if (s instanceof Response) return s;
  return json({ ok: true }, 200, { 'set-cookie': await logout(request) });
});
