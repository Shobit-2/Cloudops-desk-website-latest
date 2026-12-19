// Google auth for Search Console and Analytics, plus a fetch wrapper that retries rate-limit and server errors.
// Two ways in: the owner's Google account connected with OAuth (preferred when connected), or a service account
// (signed JWT). No dependencies.
import crypto from 'node:crypto';
import { oauthAvailable, refreshToken } from './googleOauth.js';

const SCOPES = [
  'https://www.googleapis.com/auth/webmasters.readonly',
  'https://www.googleapis.com/auth/analytics.readonly',
].join(' ');

let cached = null;

export const serviceAccountConfigured = () => Boolean(process.env.GSC_CLIENT_EMAIL && process.env.GSC_PRIVATE_KEY);
export const googleConfigured = () => serviceAccountConfigured() || oauthAvailable();
export const resetGoogleToken = () => { cached = null; };

// The cache is keyed by which credential produced the token, so another function instance connecting or
// disconnecting the Google account takes effect on the next call instead of when the cached token expires.
async function accessToken() {
  const refresh = oauthAvailable() ? await refreshToken() : null;
  const who = refresh ? `user:${crypto.createHash('sha256').update(refresh).digest('hex')}` : 'service_account';
  if (cached && cached.who === who && cached.exp > Date.now() + 60_000) return cached.value;
  if (refresh) return userAccessToken(refresh, who);
  if (!serviceAccountConfigured()) throw new ApiError('Google', 401, 'no Google account connected. Integrations → Connect Google account');
  const key = process.env.GSC_PRIVATE_KEY.replace(/\\n/g, '\n');
  const now = Math.floor(Date.now() / 1000);
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const unsigned = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({ iss: process.env.GSC_CLIENT_EMAIL, scope: SCOPES, aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 })}`;
  const signature = crypto.createSign('RSA-SHA256').update(unsigned).sign(key).toString('base64url');
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${unsigned}.${signature}` }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new ApiError('Google auth', r.status, j.error_description || j.error || 'failed');
  cached = { who, value: j.access_token, exp: Date.now() + j.expires_in * 1000 };
  return cached.value;
}

async function userAccessToken(refresh, who) {
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: refresh, client_id: process.env.GOOGLE_OAUTH_CLIENT_ID, client_secret: process.env.GOOGLE_OAUTH_CLIENT_SECRET }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    // invalid_grant: the user revoked access, changed password, or the app is still in "Testing" (tokens expire after 7 days).
    throw new ApiError('Google sign-in', j.error === 'invalid_grant' ? 401 : r.status, j.error === 'invalid_grant' ? 'access expired or was revoked. Reconnect the Google account in Integrations' : j.error_description || j.error || 'failed');
  }
  cached = { who, value: j.access_token, exp: Date.now() + j.expires_in * 1000 };
  return cached.value;
}

export class ApiError extends Error {
  constructor(api, status, message) {
    super(`${api} ${status}: ${message}`);
    this.api = api;
    this.status = status;
    // 401/403 mean missing permission, which the UI shows differently from empty data.
    this.kind = status === 401 || status === 403 ? 'permission' : status === 429 ? 'rate_limit' : 'error';
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function googlePost(api, url, body, { retries = 3 } = {}) {
  for (let attempt = 0; ; attempt++) {
    const r = await fetch(url, {
      method: 'POST',
      headers: { authorization: `Bearer ${await accessToken()}`, 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(30_000), // a hung Google call can't use up the whole function time
    });
    if ((r.status === 429 || r.status >= 500) && attempt < retries) {
      await sleep(1000 * 2 ** attempt + Math.random() * 300);
      continue;
    }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new ApiError(api, r.status, j.error?.message || 'error');
    return j;
  }
}
