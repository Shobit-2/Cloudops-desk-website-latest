// Regression tests for the sync and security fixes from docs/audit/final-audit-2026-12-19 (SYNC-01/02/04/06/07,
// SEC-01/02/03, DA-06). SEC-04 (sign-out in the UI) has no DOM harness here; it is covered by the build only.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

import { installMocks, mockState } from './mocks.mjs';
installMocks();

const ORIGIN = 'https://admin.cloudopsdesk.in';
const call = async (file, method, { body, cookie, csrf, ip = '198.51.100.40' } = {}) => {
  const mod = await import('../api/router.js');
  const h = new Headers({ 'x-forwarded-for': ip, origin: ORIGIN });
  if (cookie) h.set('cookie', cookie);
  if (csrf) h.set('x-csrf-token', csrf);
  const r = await mod[method](new Request(`${ORIGIN}/api/${file}`, { method, headers: h, body: body ? JSON.stringify(body) : undefined }));
  return { status: r.status, body: await r.json().catch(() => null) };
};
const login = async (ip = '198.51.100.40', password = 'correct-horse-battery') => {
  const mod = await import('../api/router.js');
  const r = await mod.POST(new Request(`${ORIGIN}/api/auth/login`, { method: 'POST', headers: { 'x-forwarded-for': ip, origin: ORIGIN }, body: JSON.stringify({ username: 'admin', password }) }));
  const j = await r.json();
  return r.status === 200 ? { status: 200, cookie: r.headers.get('set-cookie').split(';')[0], csrf: j.csrf } : { status: r.status };
};
const day = (o) => new Date(Date.now() - o * 864e5).toISOString().slice(0, 10);

// Temporarily replaces fetch for URLs matching `match`; everything else goes to the mocks.
async function withFetch(match, handler, fn) {
  const prev = globalThis.fetch;
  globalThis.fetch = async (url, opt = {}) => (match(String(url), opt) ? handler(String(url), opt) : prev(url, opt));
  try { return await fn(); } finally { globalThis.fetch = prev; }
}
// A request that never answers until its AbortSignal fires.
const hang = (url, opt) => new Promise((_, reject) => {
  opt.signal?.addEventListener('abort', () => reject(opt.signal.reason || Object.assign(new Error('aborted'), { name: 'TimeoutError' })));
});

let sql;
before(async () => {
  const { db, ensureSchema } = await import('../lib/db.js');
  sql = db();
  await sql`DROP SCHEMA public CASCADE`; await sql`CREATE SCHEMA public`;
  await ensureSchema();
});
after(async () => { await sql.end(); });

const counts = async (tables) => Object.fromEntries(await Promise.all(tables.map(async (t) => [t, (await sql`SELECT count(*)::int AS n FROM ${sql(t)}`)[0].n])));

test('SYNC-01: an empty 200 answer from Search Console never deletes history and is not reported "ok"', async () => {
  const { runSource, SOURCES } = await import('../lib/sync.js');
  const { TABLES } = await import('../lib/sources/gsc.js');
  assert.equal((await runSource('gsc', 'test', Date.now() + 50_000)).status, 'ok');
  const tables = TABLES.map((t) => t[0]);
  const before = await counts(tables);
  assert.ok(before.gsc_site_daily > 0);
  for (const empty of [{ rows: [] }, {}]) {
    for (let run = 0; run < 3; run++) {
      const r = await withFetch((u, o) => u.includes('searchAnalytics') && !/hourly/.test(o.body || ''), () => Response.json(empty), () => runSource('gsc', 'test', Date.now() + 50_000));
      assert.equal(r.status, 'warning', JSON.stringify(r));
      assert.match(r.detail, /stored data kept/);
      assert.deepEqual(await counts(tables), before, 'no stored row removed, run after run');
    }
  }
  const [last] = await sql`SELECT status FROM sync_runs WHERE source = 'gsc' ORDER BY id DESC LIMIT 1`;
  assert.equal(last.status, 'warning');
  assert.ok(SOURCES.gsc);
  // Data returned again: the run is "ok" again.
  assert.equal((await runSource('gsc', 'test', Date.now() + 50_000)).status, 'ok');
});

test('SYNC-01: an empty Analytics answer keeps daily, source, page and breakdown rows', async () => {
  const { runSource } = await import('../lib/sync.js');
  assert.equal((await runSource('ga', 'test', Date.now() + 50_000)).status, 'ok');
  const tables = ['ga_daily', 'ga_source_daily', 'ga_page_daily', 'ga_dim_daily'];
  const before = await counts(tables);
  for (const empty of [{ rows: [], rowCount: 0 }, {}]) {
    const r = await withFetch((u) => u.includes(':runReport'), () => Response.json(empty), () => runSource('ga', 'test', Date.now() + 50_000));
    assert.equal(r.status, 'warning');
    assert.deepEqual(await counts(tables), before);
  }
  assert.equal((await runSource('ga', 'test', Date.now() + 50_000)).status, 'ok');
});

test('SYNC-01: a malformed or empty Bing links answer keeps the backlinks snapshot', async () => {
  const { runSource } = await import('../lib/sync.js');
  process.env.BING_WEBMASTER_API_KEY = 'bing-key';
  try {
    assert.equal((await runSource('bing', 'test', Date.now() + 50_000)).status, 'ok');
    const links = (await counts(['bing_links'])).bing_links;
    assert.equal(links, 3);
    for (const bad of [{ d: null }, {}, { d: { TotalPages: 0, Links: [] } }, { d: { Links: [] } }]) {
      const r = await withFetch((u) => u.includes('/GetLinkCounts'), () => Response.json(bad), () => runSource('bing', 'test', Date.now() + 50_000));
      assert.equal(r.status, 'warning', JSON.stringify(bad));
      assert.equal((await counts(['bing_links'])).bing_links, links, JSON.stringify(bad));
    }
    // Every stats call empty: nothing is deleted, and the run says so.
    const before = await counts(['bing_site_daily', 'bing_query_stats', 'bing_page_stats', 'bing_crawl_daily', 'bing_links']);
    const r = await withFetch((u) => u.includes('ssl.bing.com'), () => Response.json({ d: [] }), () => runSource('bing', 'test', Date.now() + 50_000));
    assert.equal(r.status, 'warning');
    assert.deepEqual(await counts(['bing_site_daily', 'bing_query_stats', 'bing_page_stats', 'bing_crawl_daily', 'bing_links']), before);
  } finally { delete process.env.BING_WEBMASTER_API_KEY; }
});

test('SYNC-02: concurrent starts of one source run it once; single-page re-checks respect the claim', async () => {
  const { runSource } = await import('../lib/sync.js');
  await sql`UPDATE sync_runs SET status = 'ok' WHERE status = 'running'`;
  const startId = (await sql`SELECT coalesce(max(id), 0)::int AS m FROM sync_runs`)[0].m;
  const results = await withFetch((u) => u.includes('dev.to/api'), async () => { await new Promise((r) => setTimeout(r, 150)); return Response.json([]); },
    () => Promise.all(Array.from({ length: 8 }, () => runSource('devto', 'test', Date.now() + 50_000))));
  assert.equal(results.filter((r) => r.status === 'ok').length, 1, JSON.stringify(results.map((r) => r.status)));
  assert.equal(results.filter((r) => r.status === 'skipped').length, 7);
  assert.equal((await sql`SELECT count(*)::int AS n FROM sync_runs WHERE source = 'devto' AND id > ${startId}`)[0].n, 1, 'one run row');

  const s = await login();
  // A full crawl is running: a single-page re-check waits (409) instead of running beside it.
  const [{ id }] = await sql`INSERT INTO sync_runs (source, trigger) VALUES ('crawl', 'cron') RETURNING id`;
  const busy = await call('data/audit', 'POST', { ...s, body: { action: 'recheck', url: 'https://cloudopsdesk.in/job-support' } });
  assert.equal(busy.status, 409);
  // The daily index check is running: re-inspecting a URL waits too.
  const [{ id: id2 }] = await sql`INSERT INTO sync_runs (source, trigger) VALUES ('inspection', 'cron') RETURNING id`;
  assert.equal((await call('data/indexing', 'POST', { ...s, body: { url: 'https://cloudopsdesk.in/job-support' } })).status, 409);
  await sql`UPDATE sync_runs SET status = 'ok', finished_at = now() WHERE id IN (${id}, ${id2})`;
  // Idle: the re-checks run, and leave no row that would count as the source's last sync.
  const before = (await sql`SELECT count(*)::int AS n FROM sync_runs`)[0].n;
  assert.equal((await call('data/indexing', 'POST', { ...s, body: { url: 'https://cloudopsdesk.in/job-support' } })).status, 200);
  assert.equal((await call('data/audit', 'POST', { ...s, body: { action: 'recheck', url: 'https://cloudopsdesk.in/job-support' } })).status, 200);
  assert.equal((await sql`SELECT count(*)::int AS n FROM sync_runs`)[0].n, before);
  // Two clicks on the same URL at once: one inspection.
  let inspections = 0;
  const two = await withFetch((u) => u.includes('urlInspection'), async (u, o) => { inspections++; await new Promise((r) => setTimeout(r, 150)); return Response.json({ inspectionResult: { indexStatusResult: { verdict: 'PASS', coverageState: 'Submitted and indexed' } } }); },
    () => Promise.all([0, 1].map(() => call('data/indexing', 'POST', { ...s, body: { url: 'https://cloudopsdesk.in/' } }))));
  assert.deepEqual(two.map((r) => r.status).sort(), [200, 409]);
  assert.equal(inspections, 1);
});

test('SYNC-04: dev.to and the Google token endpoint time out; GA stops at the time budget and says so', async () => {
  const { runSource, runAll } = await import('../lib/sync.js');
  await sql`UPDATE sync_runs SET status = 'ok' WHERE status = 'running'`;
  let t = Date.now();
  const r = await withFetch((u) => u.includes('dev.to/api'), hang, () => runSource('devto', 'test', Date.now() + 2500));
  assert.equal(r.status, 'error');
  assert.match(r.detail, /timed out/);
  assert.ok(Date.now() - t < 5000, 'returned within the budget');

  const { resetGoogleToken, googlePost } = await import('../lib/google.js');
  resetGoogleToken();
  t = Date.now();
  await assert.rejects(withFetch((u) => u.includes('oauth2.googleapis.com/token'), hang, () => googlePost('Search Console', 'https://searchconsole.googleapis.com/x', {})), /timed out/);
  assert.ok(Date.now() - t < 13_000);
  resetGoogleToken();

  // 8 s left at the start: the main reports run, every breakdown waits for the next run, and the run is partial.
  const g = await runSource('ga', 'test', Date.now() + 8_000);
  assert.equal(g.status, 'warning');
  assert.match(g.detail, /time budget reached: breakdowns channel, country/);

  // A group that runs out of time records the sources it did not start.
  const out = await withFetch((u) => u.includes('dev.to/api'), async () => { await new Promise((res) => setTimeout(res, 800)); return Response.json([]); },
    () => runAll('test', 5_600, ['devto', 'competitors', 'tasks']));
  assert.deepEqual(out.map((x) => x.status), ['ok', 'skipped', 'skipped']);
  assert.equal(out[1].detail, 'not started: time limit reached after dev.to');
  const [row] = await sql`SELECT status, detail FROM sync_runs WHERE source = 'competitors' ORDER BY id DESC LIMIT 1`;
  assert.deepEqual(row, { status: 'skipped', detail: 'not started: time limit reached after dev.to' });
});

test('SYNC-06: Search Console backfill progress is saved for chunks with no data', async () => {
  const { syncGsc, TABLES } = await import('../lib/sources/gsc.js');
  for (const [t] of TABLES) await sql`DELETE FROM ${sql(t)}`;
  await sql`DELETE FROM app_state WHERE key LIKE 'gsc_backfill:%'`;
  let calls = 0;
  const empty = () => withFetch((u, o) => u.includes('searchAnalytics') && !/hourly/.test(o.body || ''), () => { calls++; return Response.json({ rows: [] }); }, () => syncGsc({ deadline: Date.now() + 50_000 }));
  const first = await empty();
  assert.equal(first.warning, undefined, 'nothing stored, nothing kept: not a warning');
  assert.ok(calls >= TABLES.length * 8, `first run walks the whole backfill (${calls} calls)`);
  calls = 0;
  await empty();
  assert.equal(calls, TABLES.length, 'second run reads only the latest days, once per table');
  const [c] = await sql`SELECT value->>'next' AS next FROM app_state WHERE key = 'gsc_backfill:gsc_site_daily'`;
  assert.equal(c.next, day(4));
});

test('SYNC-07 / SEC-01: IDN domains accepted; every non-public address form refused', async () => {
  const { cleanDomain, isPublicIp } = await import('../lib/competitors.js');
  for (const [input, out] of [['пример.рф', 'xn--e1afmkfd.xn--p1ai'], ['xn--e1afmkfd.xn--p1ai', 'xn--e1afmkfd.xn--p1ai'], ['https://münchen.de/x', 'xn--mnchen-3ya.de'], ['Example.COM.', 'example.com'], ['shop.example.co.uk', 'shop.example.co.uk']]) {
    assert.equal(cleanDomain(input).domain, out, input);
  }
  for (const bad of ['127.0.0.1', '2130706433', '0x7f.1', '0177.0.0.1', '[::1]', 'http://[::ffff:127.0.0.1]/', 'localhost', 'exa mple.com']) assert.ok(cleanDomain(bad).error, bad);

  const PRIVATE = [
    '::', '::1', '0:0:0:0:0:0:0:1', '::ffff:127.0.0.1', '::ffff:7f00:1', '0:0:0:0:0:ffff:7f00:1', '::ffff:10.0.0.1', '::127.0.0.1', '::a00:1',
    '64:ff9b::a00:1', '64:ff9b::7f00:1', '64:ff9b:1::1', 'fc00::1', 'fd12:3456::1', 'fe80::1', 'febf::1', 'fe80::1%eth0', 'fec0::1', 'ff02::1', 'ff0e::1',
    '2001:db8::1', '2001:db8:ffff::1', '100::1', '2002:7f00:1::1', '2002:a9fe:a9fe::1', '2001::1',
    '0.0.0.0', '0.1.2.3', '10.1.2.3', '100.64.0.1', '100.127.255.254', '127.0.0.1', '169.254.169.254', '172.16.0.1', '172.31.255.255',
    '192.0.0.1', '192.0.2.1', '192.88.99.1', '192.168.1.1', '198.18.0.1', '198.19.255.255', '198.51.100.1', '203.0.113.1', '224.0.0.1', '240.0.0.1', '255.255.255.255',
    '2130706433', '0x7f000001', '0x7f.0.0.1', '0177.0.0.1', '127.1', '', 'not-an-ip',
  ];
  for (const ip of PRIVATE) assert.equal(isPublicIp(ip), false, ip);
  for (const ip of ['8.8.8.8', '93.184.216.34', '100.63.255.255', '100.128.0.1', '172.32.0.1', '198.20.0.1', '223.255.255.254', '2606:4700::1111', '2a00:1450:4001::1', '2001:4860:4860::8888']) assert.equal(isPublicIp(ip), true, ip);
});

test('SEC-02: an IPv4-mapped IPv6 client is limited as its own IPv4 address, and the right password still gets in', async () => {
  const { ipBucket } = await import('../lib/auth.js');
  assert.equal(ipBucket('::ffff:203.0.113.9'), '203.0.113.9');
  assert.equal(ipBucket('::ffff:cb00:7109'), '203.0.113.9');
  assert.equal(ipBucket('0:0:0:0:0:ffff:203.0.113.9'), '203.0.113.9');
  assert.notEqual(ipBucket('::ffff:203.0.113.9'), ipBucket('::ffff:198.51.100.7'));
  assert.equal(ipBucket('2001:db8:1:2::1'), '2001:db8:1:2::/64');
  await sql`DELETE FROM login_attempts`;
  for (let i = 0; i < 6; i++) await login('::ffff:203.0.113.9', 'wrong');
  assert.equal((await login('::ffff:203.0.113.9', 'wrong')).status, 429);
  assert.equal((await login('::ffff:198.51.100.7')).status, 200, 'another IPv4 client behind the same mapping is not blocked');
});

test('SEC-03: impossible due and planned dates are refused with a clear message', async () => {
  const s = await login('198.51.100.41');
  for (const d of ['2026-02-31', '2026-02-29', '2026-04-31', '2026-13-01', '2026-00-10']) {
    const t = await call('data/tasks', 'POST', { ...s, body: { action: 'create', task: { title: `T ${d}`, due_date: d } } });
    assert.equal(t.status, 400, d);
    assert.match(t.body.error, /does not exist|YYYY-MM-DD/);
    const c = await call('data/content', 'POST', { ...s, body: { action: 'create', item: { title: `C ${d}`, planned_date: d } } });
    assert.equal(c.status, 400, d);
  }
  assert.match((await call('data/tasks', 'POST', { ...s, body: { action: 'create', task: { title: 'x', due_date: '2026-02-30' } } })).body.error, /2026-02-30 does not exist/);
  assert.equal((await call('data/tasks', 'POST', { ...s, body: { action: 'create', task: { title: 'Leap', due_date: '2028-02-29' } } })).status, 200);
  assert.equal((await call('data/content', 'POST', { ...s, body: { action: 'create', item: { title: 'Leap', planned_date: '2028-02-29' } } })).status, 200);
});

test('DA-06: a breakdown that missed several days is refilled from its own last day, and shown incomplete until then', async () => {
  const { runSource } = await import('../lib/sync.js');
  const { trafficMore } = await import('../lib/trafficMore.js');
  await sql`UPDATE sync_runs SET status = 'ok' WHERE status = 'running'`;
  assert.equal((await runSource('ga', 'test', Date.now() + 50_000)).status, 'ok');
  // Landing failed on the last 7 runs while the other breakdowns succeeded.
  await sql`DELETE FROM ga_dim_daily WHERE dim = 'landing' AND date >= ${day(7)}`;
  const holey = await trafficMore(28);
  assert.equal(holey.dims.landing.complete, false);
  assert.equal(holey.dims.landing.missingDays.days, 7);
  assert.equal(holey.dims.channel.complete, true);

  assert.equal((await runSource('ga', 'test', Date.now() + 50_000)).status, 'ok');
  const sums = await sql`SELECT dim, sum(sessions)::int AS s FROM ga_dim_daily WHERE date BETWEEN ${day(28)} AND ${day(1)} AND dim IN ('channel', 'landing', 'country', 'device') GROUP BY dim`;
  const [{ total }] = await sql`SELECT sum(sessions)::int AS total FROM ga_daily WHERE date BETWEEN ${day(28)} AND ${day(1)}`;
  for (const r of sums) assert.equal(r.s, total, `${r.dim} adds up to the daily total`);
  const fixed = await trafficMore(28);
  assert.equal(fixed.dims.landing.complete, true);
  assert.equal(fixed.dims.landing.missingDays, null);
});
