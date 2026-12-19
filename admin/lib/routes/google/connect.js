// POST: returns the Google consent URL. The browser then navigates there.
import { requireSession } from '../../auth.js';
import { oauthAvailable, startAuth } from '../../googleOauth.js';
import { fail, json, safe } from '../../http.js';

export const POST = safe(async (request) => {
  const s = await requireSession(request, { write: true });
  if (s instanceof Response) return s;
  if (!oauthAvailable()) return fail(400, 'Set GOOGLE_OAUTH_CLIENT_ID, GOOGLE_OAUTH_CLIENT_SECRET and AI_KEYS_SECRET in Vercel first.');
  const { url, setCookie } = await startAuth(request);
  return json({ url }, 200, { 'set-cookie': setCookie });
});
