// Regression tests for the fixes from docs/audit/ADMIN_ENGINEERING_AUDIT_2026-12-19.md (COD-### ids).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

import { installMocks, mockState } from './mocks.mjs';
installMocks();

const ORIGIN = 'https://admin.cloudopsdesk.in';
const call = async (file, method, { body, rawBody, cookie, csrf, origin = ORIGIN, query = '', ip = '198.51.100.20' } = {}) => {
  const mod = await import('../api/router.js');
  const h = new Headers({ 'x-forwarded-for': ip });
  if (origin) h.set('origin', origin);
  if (cookie) h.set('cookie', cookie);
  if (csrf) h.set('x-csrf-token', csrf);
  const r = await mod[method](new Request(`${ORIGIN}/api/${file}${query}`, { method, headers: h, body: rawBody ?? (body ? JSON.stringify(body) : undefined) }));
  return { status: r.status, headers: r.headers, body: await r.json().catch(() => null) };
};
const login = async (ip = '198.51.100.20', password = 'correct-horse-battery') => {
  const r = await call('auth/login', 'POST', { body: { username: 'admin', password }, ip });
  return r.status === 200 ? { status: 200, cookie: r.headers.get('set-cookie').split(';')[0], csrf: r.body.csrf } : { status: r.status };
};
const day = (o) => new Date(Date.now() - o * 864e5).toISOString().slice(0, 10);

let sql;
before(async () => {
  const { db, ensureSchema } = await import('../lib/db.js');
  sql = db();
  await sql`DROP SCHEMA public CASCADE`; await sql`CREATE SCHEMA public`;
  await ensureSchema();
});
after(async () => { await sql.end(); });

test('COD-001/002/003: failures elsewhere never lock out the right password; per-network limit is race-free; bad bodies are 400', async () => {
  // 25 failures from 25 different addresses (more than the old global cap of 20).
  await Promise.all(Array.from({ length: 25 }, (_, i) => call('auth/login', 'POST', { body: { username: 'admin', password: 'x' }, ip: `203.0.113.${i + 1}` })));
  assert.equal((await login('192.0.2.200')).status, 200, 'owner still gets in');

  // Parallel wrong guesses from one address: never more than 5 are compared.
  await sql`DELETE FROM login_attempts`;
  const burst = await Promise.all(Array.from({ length: 12 }, () => call('auth/login', 'POST', { body: { username: 'admin', password: 'x' }, ip: '192.0.2.77' })));
  const seq = [];
  for (let i = 0; i < 8; i++) seq.push(await call('auth/login', 'POST', { body: { username: 'admin', password: 'x' }, ip: '192.0.2.77' }));
  const compared = [...burst, ...seq].filter((r) => r.status === 401).length;
  assert.ok(compared <= 5, `at most 5 guesses compared per 15 minutes (got ${compared})`);
  assert.equal(seq.at(-1).status, 429);
  assert.equal((await login('192.0.2.77')).status, 429, 'that network stays blocked, even with the right password');

  // IPv6: one /64 is one bucket.
  const { ipBucket } = await import('../lib/auth.js');
  assert.equal(ipBucket('2001:db8:1:2:aaaa::1'), ipBucket('2001:db8:1:2:ffff:1:2:3'));
  assert.notEqual(ipBucket('2001:db8:1:2::1'), ipBucket('2001:db8:1:3::1'));
  assert.equal(ipBucket('203.0.113.9'), '203.0.113.9');

  // Malformed or non-object bodies: 400, not a counted failure.
  await sql`DELETE FROM login_attempts`;
  for (const rawBody of ['{bad', 'null', '[1]', 'x'.repeat(5000)]) assert.equal((await call('auth/login', 'POST', { rawBody, ip: '192.0.2.90' })).status, 400);
  assert.equal((await sql`SELECT count(*)::int AS n FROM login_attempts`)[0].n, 0);
});

test('COD-009: changing ADMIN_PASSWORD ends existing sessions', async () => {
  const s = await login('192.0.2.201');
  assert.equal((await call('integrations', 'GET', { cookie: s.cookie })).status, 200);
  const old = process.env.ADMIN_PASSWORD;
  process.env.ADMIN_PASSWORD = 'a-brand-new-password-123';
  try { assert.equal((await call('integrations', 'GET', { cookie: s.cookie })).status, 401); }
  finally { process.env.ADMIN_PASSWORD = old; }
});

test('COD-005: prototype names are not valid keys', async () => {
  const s = await login('192.0.2.202');
  for (const bad of ['constructor', '__proto__', 'toString']) {
    assert.equal((await call('ai/run', 'POST', { body: { task: bad }, cookie: s.cookie, csrf: s.csrf })).status, 400);
    assert.equal((await call('sync', 'POST', { query: `?source=${bad}`, cookie: s.cookie, csrf: s.csrf })).status, 400);
    assert.equal((await call('ai/test', 'POST', { query: `?provider=${bad}`, cookie: s.cookie, csrf: s.csrf })).status, 400);
  }
  assert.equal((await call('ai/run', 'POST', { rawBody: 'null', cookie: s.cookie, csrf: s.csrf })).status, 400, 'a null body is a 400, not a 500');
});

test('COD-019: robots.txt follows RFC 9309', async () => {
  const { robotsRules, blockedBy } = await import('../lib/sources/crawl.js');
  const u = (p) => `https://cloudopsdesk.in${p}`;
  let r = robotsRules('User-agent: *\nDisallow: /\nAllow: /blog\n');
  assert.equal(blockedBy(u('/blog/post'), r), null, 'longer Allow wins');
  assert.equal(blockedBy(u('/about'), r), '/');
  r = robotsRules('User-agent: *\nDisallow: /*?\nDisallow: /*.pdf$\n');
  assert.equal(blockedBy(u('/job-support'), r), null, 'wildcard is not a prefix of everything');
  assert.equal(blockedBy(u('/a?b=1'), r), '/*?');
  assert.equal(blockedBy(u('/x.pdf'), r), '/*.pdf$');
  assert.equal(blockedBy(u('/x.pdfa'), r), null, '$ anchors the end');
  r = robotsRules('User-agent: *\nDisallow: /\n\nUser-agent: Googlebot\nDisallow: /private\n');
  assert.equal(blockedBy(u('/job-support'), r), null, 'Googlebot uses only its own group');
  assert.equal(blockedBy(u('/private/x'), r), '/private');
  r = robotsRules('User-agent: *\nDisallow: /p\nAllow: /p\n');
  assert.equal(blockedBy(u('/p'), r), null, 'Allow wins a tie');
});

test('COD-006/020: sitemap index, entities and foreign hosts', async () => {
  const { parseSitemap } = await import('../lib/sources/inspection.js');
  const idx = parseSitemap('<?xml version="1.0"?><sitemapindex><sitemap><loc>https://cloudopsdesk.in/s1.xml</loc></sitemap></sitemapindex>');
  assert.equal(idx.index, true);
  const set = parseSitemap('<urlset><url><loc> <![CDATA[https://cloudopsdesk.in/a?x=1&y=2]]> </loc></url><url><loc>https://cloudopsdesk.in/b?x=1&amp;y=2</loc></url></urlset>');
  assert.deepEqual(set.locs, ['https://cloudopsdesk.in/a?x=1&y=2', 'https://cloudopsdesk.in/b?x=1&y=2']);
});

test('COD-010/011/014/023/037: complete days, coverage-aware comparison, re-sync removes dropped rows, filled series', async () => {
  const { runSource } = await import('../lib/sync.js');
  const { search, traffic, fillDays } = await import('../lib/queries.js');
  assert.equal((await runSource('gsc', 'test', Date.now() + 50_000)).status, 'ok');
  assert.equal((await runSource('ga', 'test', Date.now() + 50_000)).status, 'ok');

  // GA stops at yesterday: the mock returns today too, which must not be stored.
  const [{ max }] = await sql`SELECT max(date)::text AS max FROM ga_daily`;
  assert.ok(max < day(0), `GA stored up to ${max}, today is ${day(0)}`);

  // Mock GSC data covers days 3..62 ago: 28 d compares fully, 90 d has no full previous period.
  const s28 = await search(28);
  assert.equal(s28.window.comparable, true);
  assert.ok(s28.previous.clicks > 0);
  const s90 = await search(90);
  assert.equal(s90.window.comparable, false);
  assert.equal(s90.previous.clicks, null, 'no comparison with partial history');
  assert.ok(s90.pages.every((p) => p.prev_impressions === null));
  assert.equal(s90.series.length, 90, 'one point per day');
  assert.ok(s90.series.some((d) => d.clicks === null), 'days before the data are unknown, not zero');
  const t90 = await traffic(90);
  assert.equal(t90.previous.sessions, null);
  assert.ok(!('users' in t90.platforms[0]), 'no summed users in breakdowns (COD-016)');

  // fillDays: known gaps are 0, days before the first stored day are null.
  const filled = fillDays([{ date: '2026-12-03', clicks: 4 }], { start: '2026-12-01', end: '2026-12-04', first: '2026-12-02' }, ['clicks'], ['ctr']);
  assert.deepEqual(filled.map((d) => d.clicks), [null, 0, 4, 0]);

  // A search Google no longer returns for re-synced days disappears.
  const before = (await sql`SELECT count(*)::int AS n FROM gsc_query_daily WHERE query = 'devops job support' AND date >= ${day(8)}`)[0].n;
  assert.ok(before > 0);
  mockState.gscDropQuery = 'devops job support';
  try { await runSource('gsc', 'test', Date.now() + 50_000); } finally { mockState.gscDropQuery = null; }
  assert.equal((await sql`SELECT count(*)::int AS n FROM gsc_query_daily WHERE query = 'devops job support' AND date >= ${day(7)}`)[0].n, 0);
  assert.ok((await sql`SELECT count(*)::int AS n FROM gsc_query_daily WHERE query = 'devops job support'`)[0].n > 0, 'older days untouched');
});

test('COD-018: a page filter alone uses page totals', async () => {
  const { search } = await import('../lib/queries.js');
  const all = await search(28);
  const home = all.pages.find((p) => p.key === 'https://cloudopsdesk.in/');
  const f = await search(28, { page: 'https://cloudopsdesk.in/' });
  assert.equal(f.current.impressions, home.impressions, 'page totals, not page x search rows; "/" is the homepage only (DA-10)');
});

test('COD-012: a failed or rate-limited check keeps the last good result; the daily quota stops the run', async () => {
  const { runSource } = await import('../lib/sync.js');
  const { indexing } = await import('../lib/queries.js');
  await runSource('inspection', 'test', Date.now() + 50_000);
  const ok = (await indexing()).urls.find((u) => u.url === 'https://cloudopsdesk.in/job-support');
  assert.equal(ok.verdict, 'PASS');
  const rowsBefore = (await sql`SELECT count(*)::int AS n FROM url_inspections`)[0].n;
  mockState.inspectionQuota = true;
  let r;
  try { r = await runSource('inspection', 'test', Date.now() + 50_000); } finally { mockState.inspectionQuota = false; }
  assert.equal(r.status, 'error');
  assert.match(r.detail, /quota|429|Quota/i);
  // The URLs that got the daily-quota answer are recorded as failed checks with Google's reason (shown as "Check
  // failed", not "not checked"); the run stops instead of calling Google for every remaining URL.
  const quotaRows = await sql`SELECT error FROM url_inspections WHERE error IS NOT NULL`;
  assert.ok(quotaRows.length >= 1 && quotaRows.length <= 8, `${quotaRows.length} failed rows`);
  assert.ok(quotaRows.every((q) => /per day/.test(q.error)));
  assert.equal((await indexing()).urls.find((u) => u.url === 'https://cloudopsdesk.in/job-support').verdict, 'PASS', 'last good result kept');
  await sql`DELETE FROM url_inspections WHERE error IS NOT NULL`;
  assert.equal((await sql`SELECT count(*)::int AS n FROM url_inspections`)[0].n, rowsBefore);
  // A plain failure after a success is shown beside the good verdict, not instead of it.
  await sql`INSERT INTO url_inspections (url, in_sitemap, error) VALUES ('https://cloudopsdesk.in/job-support', true, 'boom')`;
  const after = (await indexing()).urls.find((u) => u.url === 'https://cloudopsdesk.in/job-support');
  assert.equal(after.verdict, 'PASS');
  assert.equal(after.error, null);
  assert.equal(after.last_error, 'boom');
});

test('COD-013/008: a run killed at the time limit is closed; a running source is not started twice', async () => {
  const { runSource } = await import('../lib/sync.js');
  await sql`INSERT INTO sync_runs (source, trigger, started_at) VALUES ('devto', 'cron', now() - interval '10 minutes')`;
  await runSource('devto', 'test', Date.now() + 50_000);
  const stale = await sql`SELECT status, detail FROM sync_runs WHERE trigger = 'cron' AND source = 'devto'`;
  assert.equal(stale[0].status, 'error');
  assert.match(stale[0].detail, /time limit/);
  await sql`INSERT INTO sync_runs (source, trigger) VALUES ('devto', 'manual')`; // running right now
  const r = await runSource('devto', 'test', Date.now() + 50_000);
  assert.equal(r.status, 'skipped');
  await sql`UPDATE sync_runs SET status = 'ok' WHERE status = 'running'`;
});

test('COD-015/021: issues are resolved only when re-checked; canonical compared exactly', async () => {
  const { syncCrawl } = await import('../lib/sources/crawl.js');
  await syncCrawl({ deadline: Date.now() + 50_000 });
  // An open issue on a page whose fetch now fails must stay open.
  await sql`INSERT INTO audit_issues (key, rule, severity, url, detail) VALUES ('k-title', 'title_long', 'warning', 'https://cloudopsdesk.in/job-support', 'x')`;
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url, opt) => (String(url) === 'https://cloudopsdesk.in/job-support' ? Promise.reject(Object.assign(new Error('timed out'), { name: 'TimeoutError' })) : realFetch(url, opt));
  try { await syncCrawl({ deadline: Date.now() + 50_000 }); } finally { globalThis.fetch = realFetch; }
  assert.equal((await sql`SELECT status FROM audit_issues WHERE key = 'k-title'`)[0].status, 'open');
  // Once the page loads again (and the rule no longer applies), it resolves.
  await syncCrawl({ deadline: Date.now() + 50_000 });
  assert.equal((await sql`SELECT status FROM audit_issues WHERE key = 'k-title'`)[0].status, 'resolved');
});

test('COD-022: leads without a matching session or page view still count in breakdowns', async () => {
  const { runSource } = await import('../lib/sync.js');
  const { traffic } = await import('../lib/queries.js');
  mockState.gaOrphanLead = true;
  try { assert.equal((await runSource('ga', 'test', Date.now() + 50_000)).status, 'ok'); } finally { mockState.gaOrphanLead = false; }
  const t = await traffic(7);
  const sum = (rows) => rows.reduce((a, r) => a + r.leads, 0);
  assert.equal(sum(t.platforms), t.current.leads, 'platform leads add up to the total');
  assert.equal(sum(t.pages), t.current.leads, 'page leads add up to the total');
  assert.equal(t.platforms.find((p) => p.platform === 'AI assistants').leads, 1);
});
