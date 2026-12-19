// Google account sign-in (OAuth) as an alternative to the service account.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { installMocks, mockState } from './mocks.mjs';

installMocks();
const ORIGIN = 'https://admin.cloudopsdesk.in';
let sql, cookie, csrf;
const call = async (path, method = 'GET', body, headers = {}) => {
  const { GET, POST } = await import('../api/router.js');
  const h = new Headers({ origin: ORIGIN, 'x-forwarded-for': '192.0.2.55', ...(cookie ? { cookie } : {}), ...(csrf ? { 'x-csrf-token': csrf } : {}), ...headers });
  const r = await (method === 'GET' ? GET : POST)(new Request(`${ORIGIN}/api/${path}`, { method, headers: h, body: body ? JSON.stringify(body) : undefined }));
  const set = r.headers.get('set-cookie') || '';
  if (set.startsWith('__Host-cod_oauth=')) oauthCookie = set.split(';')[0];
  return { status: r.status, location: r.headers.get('location'), body: await r.json().catch(() => null) };
};
let oauthCookie = null; // the binding cookie from the last "connect", sent back by the same browser
// Google's redirect back: a cross-site navigation, so no session cookie and no origin header.
const callback = async (qs, { sameBrowser = true } = {}) => {
  const { GET } = await import('../api/router.js');
  const r = await GET(new Request(`${ORIGIN}/api/google/callback?${qs}`, { headers: sameBrowser && oauthCookie ? { cookie: oauthCookie } : {} }));
  return r.headers.get('location');
};

before(async () => {
  const { db, ensureSchema } = await import('../lib/db.js');
  sql = db();
  await sql`DROP SCHEMA public CASCADE`; await sql`CREATE SCHEMA public`;
  await ensureSchema();
  const { POST } = await import('../api/router.js');
  const res = await POST(new Request(`${ORIGIN}/api/auth/login`, { method: 'POST', headers: { origin: ORIGIN, 'x-forwarded-for': '192.0.2.55' }, body: JSON.stringify({ username: 'admin', password: 'correct-horse-battery' }) }));
  cookie = res.headers.get('set-cookie').split(';')[0]; csrf = (await res.json()).csrf;
});
after(async () => { await sql.end(); });

test('without OAuth client env, connect is refused and the service account stays in use', async () => {
  delete process.env.GOOGLE_OAUTH_CLIENT_ID; delete process.env.GOOGLE_OAUTH_CLIENT_SECRET;
  assert.equal((await call('google/connect', 'POST')).status, 400);
  const g = (await call('integrations')).body.google;
  assert.equal(g.mode, 'service_account'); assert.equal(g.oauthAvailable, false);
  assert.equal(g.redirectUri, `${ORIGIN}/api/google/callback`);
  assert.equal(await callback('state=x&code=y'), '/#/integrations?google=not_configured');
});

test('connect needs a session and CSRF; consent URL is read-only, offline, PKCE', async () => {
  process.env.GOOGLE_OAUTH_CLIENT_ID = 'cid.apps.googleusercontent.com'; process.env.GOOGLE_OAUTH_CLIENT_SECRET = 'csecret';
  process.env.AI_KEYS_SECRET ||= 'a'.repeat(64);
  const saved = cookie; cookie = undefined;
  assert.equal((await call('google/connect', 'POST')).status, 401);
  cookie = saved;
  assert.equal((await call('google/connect', 'POST', null, { 'x-csrf-token': 'wrong' })).status, 403);
  const r = await call('google/connect', 'POST');
  assert.equal(r.status, 200);
  const u = new URL(r.body.url);
  assert.equal(u.origin + u.pathname, 'https://accounts.google.com/o/oauth2/v2/auth');
  const p = u.searchParams;
  assert.equal(p.get('redirect_uri'), `${ORIGIN}/api/google/callback`);
  assert.equal(p.get('access_type'), 'offline'); assert.equal(p.get('code_challenge_method'), 'S256');
  assert.ok(p.get('state').length >= 40);
  const scopes = p.get('scope').split(' ');
  assert.ok(scopes.every((s) => !s.startsWith('https://') || s.endsWith('.readonly')), 'read-only scopes only');
});

test('callback: bad or reused state is rejected; good one stores an encrypted token', async () => {
  assert.equal(await callback('state=forged&code=good-code'), '/#/integrations?google=expired');
  assert.equal(await callback('error=access_denied'), '/#/integrations?google=denied');
  const state = new URL((await call('google/connect', 'POST')).body.url).searchParams.get('state');
  assert.equal(await callback(`state=${state}&code=bad-code`), '/#/integrations?google=error');
  assert.equal(await callback(`state=${state}&code=good-code`), '/#/integrations?google=expired', 'state is single-use even after a failure');
  // A consent link finished in another browser (no binding cookie) is refused (audit COD-004).
  const leaked = new URL((await call('google/connect', 'POST')).body.url).searchParams.get('state');
  assert.equal(await callback(`state=${leaked}&code=good-code`, { sameBrowser: false }), '/#/integrations?google=other_browser');
  const url2 = new URL((await call('google/connect', 'POST')).body.url);
  mockState.oauth.calls = [];
  assert.equal(await callback(`state=${url2.searchParams.get('state')}&code=good-code`), '/#/integrations?google=connected');
  const ex = mockState.oauth.calls.find((c) => c.grant === 'authorization_code');
  assert.ok(ex.verifier && ex.verifier.length >= 43); assert.equal(ex.redirect, `${ORIGIN}/api/google/callback`);
  const [row] = await sql`SELECT * FROM google_oauth`;
  assert.equal(row.email, 'owner@example.com');
  assert.ok(!JSON.stringify(row).includes('user-refresh-token-secret'), 'token is not stored in plain text');
  const integ = await call('integrations');
  assert.equal(integ.body.google.mode, 'account'); assert.equal(integ.body.google.account.email, 'owner@example.com');
  assert.ok(!JSON.stringify(integ.body).includes('user-refresh-token-secret'), 'token never sent to the browser');
});

test('syncs use the connected account; revoked access is reported as a permission problem', async () => {
  mockState.oauth.calls = [];
  const r = await call('sync?source=gsc', 'POST');
  assert.equal(r.body.results[0].status, 'ok', r.body.results[0].detail);
  assert.ok(mockState.oauth.calls.some((c) => c.grant === 'refresh_token' && c.token === 'user-refresh-token-secret'));
  const { resetGoogleToken } = await import('../lib/google.js');
  resetGoogleToken(); mockState.oauth.revoked = true;
  const bad = await call('sync?source=ga', 'POST');
  assert.equal(bad.body.results[0].status, 'error'); assert.match(bad.body.results[0].detail, /permission.*Reconnect/);
  mockState.oauth.revoked = false;
});

test('missing scopes are refused and the token revoked; disconnect revokes and falls back', async () => {
  mockState.oauth.scope = 'openid https://www.googleapis.com/auth/webmasters.readonly';
  mockState.oauth.calls = [];
  const state = new URL((await call('google/connect', 'POST')).body.url).searchParams.get('state');
  assert.equal(await callback(`state=${state}&code=good-code`), '/#/integrations?google=scopes');
  assert.ok(mockState.oauth.calls.some((c) => c.grant === 'revoke'));
  mockState.oauth.scope = null;
  mockState.oauth.calls = [];
  assert.equal((await call('google/disconnect', 'POST', null, { 'x-csrf-token': 'wrong' })).status, 403);
  assert.equal((await call('google/disconnect', 'POST')).status, 200);
  assert.ok(mockState.oauth.calls.some((c) => c.grant === 'revoke' && c.token === 'user-refresh-token-secret'));
  assert.equal((await sql`SELECT count(*)::int AS n FROM google_oauth`)[0].n, 0);
  assert.equal((await call('integrations')).body.google.mode, 'service_account');
  delete process.env.GOOGLE_OAUTH_CLIENT_ID; delete process.env.GOOGLE_OAUTH_CLIENT_SECRET;
});

test('a token cached before connecting is not reused after another instance connects', async () => {
  process.env.GOOGLE_OAUTH_CLIENT_ID = 'cid.apps.googleusercontent.com'; process.env.GOOGLE_OAUTH_CLIENT_SECRET = 'csecret';
  const { resetGoogleToken } = await import('../lib/google.js');
  resetGoogleToken();
  mockState.oauth.calls = [];
  await call('sync?source=gsc', 'POST'); // service account token now cached
  assert.ok(!mockState.oauth.calls.some((c) => c.grant === 'refresh_token'));
  // Simulate the connect finishing in a different function instance: no resetGoogleToken() here.
  const state = new URL((await call('google/connect', 'POST')).body.url).searchParams.get('state');
  const { finishAuth } = await import('../lib/googleOauth.js');
  await finishAuth(new Request(`${ORIGIN}/api/google/callback`, { headers: { cookie: oauthCookie } }), { state, code: 'good-code' });
  mockState.oauth.calls = [];
  await call('sync?source=gsc', 'POST');
  assert.ok(mockState.oauth.calls.some((c) => c.grant === 'refresh_token'), 'switched to the user token without waiting for expiry');
  await call('google/disconnect', 'POST');
  delete process.env.GOOGLE_OAUTH_CLIENT_ID; delete process.env.GOOGLE_OAUTH_CLIENT_SECRET;
});
