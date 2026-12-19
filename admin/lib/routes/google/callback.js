// GET from Google after consent. The session cookie is SameSite=Strict, so it is not sent on this cross-site
// redirect; the one-time state (created only for a signed-in admin, single use, 10 minutes) authorises it, and it
// must arrive in the same browser that started the flow (SameSite=Lax binding cookie).
import { clearBindCookie, finishAuth, oauthAvailable } from '../../googleOauth.js';
import { resetGoogleToken } from '../../google.js';
import { SECURITY_HEADERS, safe } from '../../http.js';

const back = (result) => new Response(null, { status: 303, headers: { ...SECURITY_HEADERS, location: `/#/integrations?google=${result}`, 'set-cookie': clearBindCookie() } });

export const GET = safe(async (request) => {
  const q = new URL(request.url).searchParams;
  if (!oauthAvailable()) return back('not_configured');
  if (q.get('error')) return back(q.get('error') === 'access_denied' ? 'denied' : 'error');
  try {
    await finishAuth(request, { state: q.get('state'), code: q.get('code') });
    resetGoogleToken();
    return back('connected');
  } catch (e) {
    return back(['expired', 'invalid', 'scopes', 'no_refresh_token', 'other_browser'].includes(e.code) ? e.code : 'error');
  }
});
