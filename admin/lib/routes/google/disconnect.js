import { requireSession } from '../../auth.js';
import { disconnect } from '../../googleOauth.js';
import { resetGoogleToken } from '../../google.js';
import { json, safe } from '../../http.js';

export const POST = safe(async (request) => {
  const s = await requireSession(request, { write: true });
  if (s instanceof Response) return s;
  await disconnect();
  resetGoogleToken();
  return json({ ok: true });
});
