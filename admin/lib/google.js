// Google service-account auth (signed JWT → access token) with no dependencies, plus a fetch wrapper
// that retries rate-limit and server errors with backoff.
import crypto from 'node:crypto';

const SCOPES = [
  'https://www.googleapis.com/auth/webmasters.readonly',
  'https://www.googleapis.com/auth/analytics.readonly',
].join(' ');

let cached = null;

export const googleConfigured = () => Boolean(process.env.GSC_CLIENT_EMAIL && process.env.GSC_PRIVATE_KEY);

async function accessToken() {
  if (cached && cached.exp > Date.now() + 60_000) return cached.value;
  if (!googleConfigured()) throw new Error('GSC_CLIENT_EMAIL / GSC_PRIVATE_KEY not set');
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
  cached = { value: j.access_token, exp: Date.now() + j.expires_in * 1000 };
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
