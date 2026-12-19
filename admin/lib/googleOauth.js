// "Sign in with Google" for the data sources: the owner's Google account grants read-only access to
// Search Console and Analytics. Authorization code flow with PKCE and a one-time server-side state.
// Only the refresh token is kept (encrypted); the Google password never reaches this app.
import crypto from 'node:crypto';
import { db, ensureSchema } from './db.js';
import { seal, open, secretboxAvailable } from './secretbox.js';
import { cookie } from './http.js';

export const OAUTH_SCOPES = [
  'openid', 'email',
  'https://www.googleapis.com/auth/webmasters.readonly',
  'https://www.googleapis.com/auth/analytics.readonly',
];
const AAD = 'google_oauth';
const STATE_TTL_MIN = 10;

export const oauthAvailable = () => Boolean(process.env.GOOGLE_OAUTH_CLIENT_ID && process.env.GOOGLE_OAUTH_CLIENT_SECRET && secretboxAvailable());
export const redirectUri = (request) => `${new URL(request.url).origin}/api/google/callback`;
const sha = (v) => crypto.createHash('sha256').update(v).digest('hex');

// The consent flow is bound to the browser that started it (audit COD-004): a random value goes into a short-lived
// cookie and its hash into the state row. A leaked consent link opened in another browser can't connect an account.
// SameSite=Lax (not Strict) because Google's redirect back is a cross-site top-level navigation.
export const BIND_COOKIE = '__Host-cod_oauth';
const bindCookie = (value, maxAge) => `${BIND_COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
export const clearBindCookie = () => bindCookie('', 0);

// Returns { url, setCookie }.
export async function startAuth(request) {
  await ensureSchema();
  const state = crypto.randomBytes(32).toString('base64url');
  const verifier = crypto.randomBytes(48).toString('base64url');
  const binding = crypto.randomBytes(24).toString('base64url');
  const sql = db();
  await sql`DELETE FROM google_oauth_states WHERE created_at < now() - make_interval(mins => ${STATE_TTL_MIN})`;
  await sql`INSERT INTO google_oauth_states (state_hash, verifier, binding) VALUES (${sha(state)}, ${verifier}, ${sha(binding)})`;
  const u = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  u.search = new URLSearchParams({
    client_id: process.env.GOOGLE_OAUTH_CLIENT_ID, redirect_uri: redirectUri(request), response_type: 'code',
    scope: OAUTH_SCOPES.join(' '), access_type: 'offline', prompt: 'consent', include_granted_scopes: 'false',
    state, code_challenge: crypto.createHash('sha256').update(verifier).digest('base64url'), code_challenge_method: 'S256',
  }).toString();
  return { url: u.toString(), setCookie: bindCookie(binding, STATE_TTL_MIN * 60) };
}

// Returns { email } or throws Error with a short code in .code.
export async function finishAuth(request, { state, code }) {
  await ensureSchema();
  const sql = db();
  const fail = (c) => Object.assign(new Error(c), { code: c });
  if (!state || !code || state.length > 200 || code.length > 2000) throw fail('invalid');
  const [row] = await sql`DELETE FROM google_oauth_states WHERE state_hash = ${sha(state)}
    AND created_at > now() - make_interval(mins => ${STATE_TTL_MIN}) RETURNING verifier, binding`;
  if (!row) throw fail('expired');
  const bound = cookie(request, BIND_COOKIE);
  if (!bound || !row.binding || sha(bound) !== row.binding) throw fail('other_browser');
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'authorization_code', code, code_verifier: row.verifier, redirect_uri: redirectUri(request),
      client_id: process.env.GOOGLE_OAUTH_CLIENT_ID, client_secret: process.env.GOOGLE_OAUTH_CLIENT_SECRET }),
    signal: AbortSignal.timeout(10_000), // a hung token endpoint must not use up the function's time (audit SYNC-04)
  }).catch(() => { throw fail('exchange'); });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.refresh_token) throw fail(r.ok ? 'no_refresh_token' : 'exchange');
  const granted = (j.scope || '').split(' ');
  const missing = OAUTH_SCOPES.filter((s) => s.startsWith('https://') && !granted.includes(s));
  if (missing.length) {
    await revoke(j.refresh_token);
    throw fail('scopes');
  }
  // The id_token comes straight from Google's token endpoint over TLS, so its payload can be read without re-verifying.
  let email = null;
  try { email = JSON.parse(Buffer.from(j.id_token.split('.')[1], 'base64url').toString()).email || null; } catch { /* email is display-only */ }
  const box = seal(AAD, j.refresh_token);
  await sql`INSERT INTO google_oauth (id, email, scopes, ciphertext, iv, tag) VALUES (1, ${email}, ${j.scope || ''}, ${box.ciphertext}, ${box.iv}, ${box.tag})
    ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email, scopes = EXCLUDED.scopes, ciphertext = EXCLUDED.ciphertext, iv = EXCLUDED.iv, tag = EXCLUDED.tag, connected_at = now()`;
  return { email };
}

async function revoke(token) {
  await fetch('https://oauth2.googleapis.com/revoke', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ token }), signal: AbortSignal.timeout(10_000) }).catch(() => {});
}

// { email, connectedAt } or null. Never returns the token.
export async function connection() {
  await ensureSchema();
  const [row] = await db()`SELECT email, connected_at FROM google_oauth WHERE id = 1`;
  return row ? { email: row.email, connectedAt: row.connected_at } : null;
}

export async function refreshToken() {
  await ensureSchema();
  const [row] = await db()`SELECT * FROM google_oauth WHERE id = 1`;
  if (!row || !secretboxAvailable()) return null;
  try { return open(AAD, row); } catch { console.error('[google] stored Google token could not be decrypted (AI_KEYS_SECRET changed?)'); return null; }
}

export async function disconnect() {
  const token = await refreshToken();
  if (token) await revoke(token);
  await db()`DELETE FROM google_oauth WHERE id = 1`;
}
