// End-to-end tests of the API handlers against a real Postgres (DATABASE_URL) with Google/dev.to mocked.
// Run: docker run -d --name cod-admin-pg -e POSTGRES_PASSWORD=test -e POSTGRES_DB=admin -p 55432:5432 postgres:16-alpine
//      DATABASE_URL=postgres://postgres:test@localhost:55432/admin npm test
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

import { installMocks, mockState } from './mocks.mjs';
installMocks();

const ORIGIN = 'https://admin.cloudopsdesk.in';
const call = async (file, method, { body, cookie, csrf, origin = ORIGIN, query = '', headers = {} } = {}) => {
  const mod = await import('../api/router.js');
  const h = new Headers({ 'x-forwarded-for': '203.0.113.9', ...headers });
  if (origin) h.set('origin', origin);
  if (cookie) h.set('cookie', cookie);
  if (csrf) h.set('x-csrf-token', csrf);
  const r = await mod[method](new Request(`${ORIGIN}/api/${file}${query}`, { method, headers: h, body: body ? JSON.stringify(body) : undefined }));
  return { status: r.status, headers: r.headers, body: await r.json().catch(() => null) };
};

let sql;
before(async () => {
  const { db, ensureSchema } = await import('../lib/db.js');
  sql = db();
  await sql`DROP SCHEMA public CASCADE`; await sql`CREATE SCHEMA public`;
  await ensureSchema();
});
after(async () => { await sql.end(); });

let cookie, csrf;

test('data endpoints refuse without a session', async () => {
  assert.equal((await call('data/search', 'GET')).status, 401);
  assert.equal((await call('integrations', 'GET')).status, 401);
});

test('login rejects wrong password, cross-origin, and sets a secure cookie on success', async () => {
  assert.equal((await call('auth/login', 'POST', { body: { username: 'admin', password: 'nope' } })).status, 401);
  assert.equal((await call('auth/login', 'POST', { body: { username: 'admin', password: 'correct-horse-battery' }, origin: 'https://evil.example' })).status, 403);
  const r = await call('auth/login', 'POST', { body: { username: 'admin', password: 'correct-horse-battery' } });
  assert.equal(r.status, 200);
  const sc = r.headers.get('set-cookie');
  assert.match(sc, /HttpOnly/); assert.match(sc, /Secure/); assert.match(sc, /SameSite=Strict/); assert.match(sc, /^__Host-/);
  cookie = sc.split(';')[0]; csrf = r.body.csrf;
  const me = await call('auth/me', 'GET', { cookie });
  assert.equal(me.body.signedIn, true);
  const [{ n }] = await sql`SELECT count(*)::int AS n FROM sessions WHERE id_hash = ${cookie.split('=')[1]}`;
  assert.equal(n, 0, 'raw session id must not be stored');
});

test('writes need the CSRF token and same origin', async () => {
  assert.equal((await call('sync', 'POST', { cookie, query: '?source=devto' })).status, 403);
  assert.equal((await call('sync', 'POST', { cookie, csrf, query: '?source=devto', origin: 'https://evil.example' })).status, 403);
  const ok = await call('sync', 'POST', { cookie, csrf, query: '?source=devto' });
  assert.equal(ok.status, 200); assert.equal(ok.body.results[0].status, 'ok');
});

test('cron needs the secret and syncs every data source; URL Inspection has its own cron', async () => {
  assert.equal((await call('cron/sync', 'GET', { origin: null })).status, 401);
  const r = await call('cron/sync', 'GET', { origin: null, headers: { authorization: 'Bearer cron-secret' } });
  assert.equal(r.status, 200);
  assert.deepEqual(r.body.results.map((x) => `${x.source}:${x.status}`), ['gsc:ok', 'ga:ok', 'bing:skipped', 'devto:ok'], JSON.stringify(r.body)); // bing: no key in tests
  assert.equal((await call('cron/inspection', 'GET', { origin: null })).status, 401);
  const i = await call('cron/inspection', 'GET', { origin: null, headers: { authorization: 'Bearer cron-secret' } });
  assert.deepEqual(i.body.results.map((x) => `${x.source}:${x.status}`), ['inspection:ok'], JSON.stringify(i.body));
  assert.equal((await call('cron/inspection-catch-up', 'GET', { origin: null, headers: { authorization: 'Bearer cron-secret' } })).status, 200);
});

test('re-running a sync over the same days succeeds (idempotent)', async () => {
  for (const src of ['ga', 'gsc', 'devto']) {
    const r = await call('sync', 'POST', { cookie, csrf, query: `?source=${src}` });
    assert.equal(r.body.results[0].status, 'ok', `${src}: ${r.body.results[0].detail}`);
  }
});

test('search totals come from site rows, not the sum of pages', async () => {
  const r = await call('data/search', 'GET', { cookie, query: '?days=28' });
  assert.equal(r.status, 200);
  assert.equal(r.body.current.impressions, 28 * 100);
  assert.equal(r.body.current.clicks, 56);
  assert.equal(r.body.previous.impressions, 28 * 100);
  assert.equal(r.body.pages.length, 2);
  assert.equal(r.body.pages[0].key, 'https://cloudopsdesk.in/job-support');
});

test('search filters: country/device use the breakdown, page/search text use page x search rows', async () => {
  const q = async (qs) => (await call('data/search', 'GET', { cookie, query: `?days=28${qs}` })).body;
  const ind = await q('&country=ind');
  assert.equal(ind.mode, 'segment'); assert.equal(ind.current.impressions, 28 * 70); assert.equal(ind.current.clicks, 28); assert.equal(ind.pages, null);
  const indMobile = await q('&country=ind&device=MOBILE');
  assert.equal(indMobile.current.impressions, 28 * 50);
  assert.equal(ind.countries[0].key, 'ind'); assert.equal(ind.devices.find((d) => d.key === 'DESKTOP').impressions, 28 * 50);
  const cloud = await q('&query=cloud%20job');
  assert.equal(cloud.mode, 'text'); assert.equal(cloud.current.impressions, 28 * 60, 'a search filter alone reads search totals (audit DA-02)'); assert.equal(cloud.basis.totals, 'search'); assert.equal(cloud.pages.length, 2); assert.equal(cloud.queries.length, 1);
  const pageOnly = await q('&page=/job-support');
  assert.deepEqual(pageOnly.queries.map((x) => x.key).sort(), ['cloud job support', 'devops job support']);
  assert.equal((await q('&query=100%25')).current.impressions, null, 'LIKE wildcards are matched literally; no rows means no data, not zero');
  const bad = await q('&country=IND%27--&device=watch');
  assert.equal(bad.mode, 'all', 'invalid filters are ignored');
});

test('opportunities: each finder uses real rows and its documented threshold', async () => {
  const r = await call('data/opportunities', 'GET', { cookie, query: '?days=28' });
  assert.equal(r.status, 200);
  const o = r.body;
  assert.equal(o.hasPrev, true);
  assert.deepEqual(o.striking.map((x) => `${x.query} @ ${x.page.replace('https://cloudopsdesk.in', '')}`), ['devops job support @ /job-support', 'cloud job support @ /job-support', 'cloud job support @ /'], 'page+search pairs at positions 5-20 with 10+ impressions');
  assert.equal(o.lowCtr.length, 1); assert.equal(o.lowCtr[0].query, 'job support online');
  assert.equal(o.lowCtr[0].peer_ctr, 0.5); assert.equal(o.lowCtr[0].missed_clicks, 56);
  assert.equal(o.cannibal.length, 1); assert.equal(o.cannibal[0].query, 'cloud job support'); assert.equal(o.cannibal[0].pages.length, 2);
  assert.deepEqual(o.declining.queries.map((x) => x.key), ['salesforce job support']);
  assert.deepEqual(o.rising.queries.map((x) => x.key), ['aws job support']);
  assert.deepEqual(o.fresh.map((x) => x.key), ['aws job support']);
  assert.deepEqual(o.lost.map((x) => x.key), ['gcp job support']);
  assert.equal(o.declining.pages.length, 0, 'flat pages are not flagged');
});

test('24 hours: Search Console by the hour, ending at the latest hour Google reported', async () => {
  const r = (await call('data/search', 'GET', { cookie, query: '?days=1' })).body;
  assert.equal(r.hourly, true);
  assert.equal(r.series.length, 24);
  assert.equal(r.current.impressions, 240); assert.equal(r.current.clicks, 24); assert.equal(r.previous.impressions, 240);
  assert.equal(new Date(r.window.end).getTime(), Math.floor(Date.now() / 36e5) * 36e5 - 3 * 36e5, 'latest reported hour, not now');
  assert.deepEqual(r.pages.map((p) => [p.key.replace('https://cloudopsdesk.in', ''), p.impressions]), [['/', 144], ['/job-support', 96]]);
  assert.equal(r.queries[0].impressions, 168);
  const opp = await call('data/opportunities', 'GET', { cookie, query: '?days=1' });
  assert.equal(opp.status, 200); assert.equal(opp.body.window.end && opp.body.hasPrev !== undefined, true, '24 h is not offered there; falls back to 7 days');
});

test('24 hours: Analytics by the hour in the property time zone; empty hours are zero, not missing', async () => {
  const r = (await call('data/traffic', 'GET', { cookie, query: '?days=1' })).body;
  assert.equal(r.hourly, true); assert.equal(r.timeZone, 'Asia/Kolkata');
  assert.equal(r.series.length, 24);
  const end = new Date(r.window.end).getTime();
  assert.ok(end + 36e5 <= Date.now() && Date.now() < end + 2 * 36e5, 'last bucket is the last complete hour, not the one in progress');
  assert.equal(new Date(end).getUTCMinutes(), 30, 'IST hours start at :30 UTC');
  assert.equal(r.current.sessions, 44); assert.equal(r.current.leads, 1); assert.equal(r.previous.leads, 1);
  assert.equal(r.series.filter((h) => h.sessions === 0).length, 2);
  assert.equal(r.series.at(-1).sessions, 2, 'the last hour (IST key) maps back to the right UTC hour');
  assert.equal(r.platforms[0].platform, 'Google'); assert.equal(r.platforms[0].sessions, 22); assert.equal(r.platforms[0].leads, 1);
  assert.equal(r.pages[0].views, 66);
  assert.equal(r.live.users, 3);
});

test('traffic: platforms, leads and realtime total without double counting', async () => {
  const r = await call('data/traffic', 'GET', { cookie, query: '?days=7' });
  assert.equal(r.status, 200);
  assert.equal(r.body.live.users, 3);
  assert.equal(r.body.current.leads, 7);
  const li = r.body.platforms.find((p) => p.platform === 'LinkedIn');
  assert.equal(li.sessions, 28);
});

test('indexing: latest status per URL, single re-check', async () => {
  const r = await call('data/indexing', 'GET', { cookie });
  assert.equal(r.body.urls.length, 3);
  assert.equal(r.body.urls.find((u) => u.url.includes('salesforce')).verdict, 'NEUTRAL');
  assert.equal((await call('data/indexing', 'POST', { cookie, csrf, body: { url: 'https://evil.example/' } })).status, 400);
  const one = await call('data/indexing', 'POST', { cookie, csrf, body: { url: 'https://cloudopsdesk.in/job-support' } });
  assert.equal(one.status, 200); assert.equal(one.body.verdict, 'PASS');
});

test('permission errors are recorded as such', async () => {
  mockState.permissionDenied = true;
  const r = await call('sync', 'POST', { cookie, csrf, query: '?source=gsc' });
  mockState.permissionDenied = false;
  assert.equal(r.body.results[0].status, 'error');
  assert.match(r.body.results[0].detail, /^\[permission\]/);
  const i = await call('integrations', 'GET', { cookie });
  const gsc = i.body.sources.find((s) => s.key === 'gsc');
  assert.ok(gsc.lastOk); assert.match(gsc.lastError.detail, /permission/);
});

test('logout ends the session; repeated failures are rate limited', async () => {
  assert.equal((await call('auth/logout', 'POST', { cookie, csrf })).status, 200);
  assert.equal((await call('data/search', 'GET', { cookie })).status, 401);
  let last;
  for (let i = 0; i < 6; i++) last = await call('auth/login', 'POST', { body: { username: 'admin', password: 'wrong' } });
  assert.equal(last.status, 429);
});

test('router: Vercel rewrite form, unknown paths, wrong methods, function count', async () => {
  const { GET, POST } = await import('../api/router.js');
  // In production vercel.json rewrites /api/auth/me to /api/router?__path=auth/me
  const viaRewrite = await GET(new Request(`${ORIGIN}/api/router?__path=auth%2Fme`));
  assert.equal(viaRewrite.status, 200);
  assert.equal((await viaRewrite.json()).signedIn, false);
  const cron = await GET(new Request(`${ORIGIN}/api/router?__path=cron/sync`));
  assert.equal(cron.status, 401, 'cron through the router still needs the secret');
  assert.equal((await GET(new Request(`${ORIGIN}/api/router`))).status, 404);
  assert.equal((await GET(new Request(`${ORIGIN}/api/nope`))).status, 404);
  assert.equal((await GET(new Request(`${ORIGIN}/api/router?__path=constructor`))).status, 404);
  const wrong = await GET(new Request(`${ORIGIN}/api/auth/login`));
  assert.equal(wrong.status, 405); assert.equal(wrong.headers.get('allow'), 'POST');
  assert.equal((await POST(new Request(`${ORIGIN}/api/data/search`, { method: 'POST', headers: { origin: ORIGIN } }))).status, 405);
  const fs = await import('node:fs');
  const fns = fs.readdirSync(new URL('../api/', import.meta.url), { recursive: true }).filter((f) => /\.(m?js|ts)$/.test(f));
  assert.ok(fns.length <= 12, `Vercel Hobby allows 12 functions; found ${fns.length}`);
  assert.deepEqual(fns, ['router.js']);
});
