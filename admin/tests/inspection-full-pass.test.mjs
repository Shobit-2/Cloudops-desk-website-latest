// URL Inspection covers the whole sitemap each run: 95 URLs in one run, clean stop at the time budget and resume,
// new sitemap URLs first, 429 handling. Google is mocked (mocks.mjs); nothing leaves the machine.
import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { installMocks, mockState } from './mocks.mjs';

installMocks();
const S = 'https://cloudopsdesk.in';
let sql, runSource, inspectionQueue;
const paths = (n, prefix = 'p') => Array.from({ length: n }, (_, i) => `${S}/${prefix}${i}`);
const sitemap = (urls) => `<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>${u}</loc></url>`).join('')}</urlset>`;
const stored = async () => (await sql`SELECT count(DISTINCT url)::int AS n FROM url_inspections WHERE error IS NULL`)[0].n;

before(async () => {
  const { db, ensureSchema } = await import('../lib/db.js');
  sql = db();
  await sql`DROP SCHEMA public CASCADE`; await sql`CREATE SCHEMA public`;
  await ensureSchema();
  ({ runSource } = await import('../lib/sync.js'));
  ({ inspectionQueue } = await import('../lib/sources/inspection.js'));
});
beforeEach(async () => {
  await sql`TRUNCATE url_inspections, sync_runs`;
  Object.assign(mockState, { sitemap: sitemap(paths(95)), inspection429: 0, inspectionDelayMs: 20, inspectionCalls: [], inspectionLog: [], inspectionQuota: false });
});
after(async () => { Object.assign(mockState, { sitemap: null, inspection429: 0, inspectionDelayMs: 0 }); await sql.end(); });

test('all 95 sitemap URLs are inspected in one run', async () => {
  const r = await runSource('inspection', 'manual', Date.now() + 50_000);
  assert.equal(r.status, 'ok', r.detail);
  assert.match(r.detail, /^checked 95 of 95, 95 new in the sitemap, 95 ok, 0 failed/);
  assert.equal(await stored(), 95);
  assert.equal(mockState.inspectionCalls.length, 95, 'each URL inspected once');
  // The catch-up run finds nothing left to do.
  const c = await runSource('inspection', 'catch-up', Date.now() + 50_000);
  assert.match(c.detail, /^checked 0 of 0/);
});

test('a run cut by the time budget stops cleanly and the next run continues with the unchecked URLs', async () => {
  mockState.inspectionDelayMs = 400;
  const first = await runSource('inspection', 'cron', Date.now() + 4_500); // workers stop 3 s before the deadline
  assert.equal(first.status, 'warning', first.detail);
  assert.match(first.detail, /left for the next run/);
  const done = await stored();
  assert.ok(done > 0 && done < 95, `${done} checked in the short run`);
  const checked = new Set((await sql`SELECT url FROM url_inspections`).map((r) => r.url));

  mockState.inspectionDelayMs = 5; mockState.inspectionCalls = [];
  const catchUp = await runSource('inspection', 'catch-up', Date.now() + 50_000);
  assert.equal(catchUp.status, 'ok', catchUp.detail);
  assert.equal(mockState.inspectionCalls.length, 95 - done, 'catch-up checks only what the first run did not reach');
  assert.ok(mockState.inspectionCalls.every((u) => !checked.has(u)));
  assert.equal(await stored(), 95);
});

test('new sitemap URLs are inspected before older ones are re-checked', async () => {
  await runSource('inspection', 'cron', Date.now() + 50_000);
  const fresh = paths(3, 'new');
  mockState.sitemap = sitemap([...paths(95), ...fresh]);
  mockState.inspectionCalls = [];
  const r = await runSource('inspection', 'cron', Date.now() + 50_000);
  assert.match(r.detail, /^checked 98 of 98, 3 new in the sitemap/);
  assert.deepEqual(mockState.inspectionCalls.slice(0, 8).filter((u) => fresh.includes(u)).sort(), fresh, 'new URLs are among the first calls');
  // Ordering itself: new, then failed, then oldest success.
  const h = new Map([[`${S}/a`, { okAt: 3000, failedAt: 0 }], [`${S}/b`, { okAt: 1000, failedAt: 0 }], [`${S}/c`, { okAt: 2000, failedAt: 5000 }]]);
  assert.deepEqual(inspectionQueue([`${S}/a`, `${S}/b`, `${S}/c`, `${S}/d`], h), [`${S}/d`, `${S}/c`, `${S}/b`, `${S}/a`]);
  assert.deepEqual(inspectionQueue([`${S}/a`, `${S}/b`, `${S}/d`], h, { now: 4000, freshMs: 2000 }), [`${S}/d`, `${S}/b`], 'catch-up skips recent successes');
});

test('429: one retry after a back-off, then recorded as a failed check with the reason', async () => {
  // A single per-minute 429: the retry succeeds, nothing fails.
  mockState.inspection429 = 1;
  const ok = await runSource('inspection', 'manual', Date.now() + 50_000);
  assert.match(ok.detail, /95 ok, 0 failed/);
  assert.equal(mockState.inspectionCalls.length, 96);

  // A URL that keeps answering 429: tried twice, then stored as a failed check (not "not checked").
  await sql`TRUNCATE url_inspections`;
  mockState.inspection429 = '/p7'; mockState.inspectionCalls = []; mockState.inspectionDelayMs = 1;
  const r = await runSource('inspection', 'manual', Date.now() + 50_000);
  const hits = mockState.inspectionCalls.filter((u) => u.endsWith('/p7'));
  const failing = [...new Set(hits)];
  assert.equal(hits.length, failing.length * 2, 'each rate-limited URL is retried exactly once');
  assert.match(r.detail, new RegExp(`${failing.length} failed \\(${failing.length} rate-limited by Google\\)`));
  const rows = await sql`SELECT url, error FROM url_inspections WHERE error IS NOT NULL`;
  assert.deepEqual(rows.map((x) => x.url).sort(), failing.sort());
  assert.ok(rows.every((x) => /429: Rate limit exceeded/.test(x.error)));
  const { indexing } = await import('../lib/queries.js');
  const u = (await indexing()).urls.find((x) => x.url === `${S}/p7`);
  assert.equal(u.verdict, null); assert.match(u.error, /429/, 'shown as a failed check');
  assert.equal(await stored(), 95 - failing.length);
});

test('slow Google answers: 20 calls in flight, at most 8 starts per second, no call started that cannot finish', async () => {
  mockState.inspectionDelayMs = 3000; // ~8 s live; still long enough that pacing (125 ms) lets 20 be in flight
  const t = Date.now();
  const r = await runSource('inspection', 'manual', Date.now() + 20_000);
  const log = mockState.inspectionLog;
  let peak = 0;
  for (const [s] of log) peak = Math.max(peak, log.filter(([a, b]) => a <= s && b > s).length);
  assert.equal(peak, 20, 'calls in flight');
  // Paced at one start per 125 ms: 8 per second (timer jitter can fit a 9th into one window), far under 600/minute.
  for (const [s] of log) assert.ok(log.filter(([a]) => a >= s && a < s + 1000).length <= 9, 'starts per second');
  const starts = log.map(([a]) => a).sort((a, b) => a - b);
  assert.ok((starts.length - 1) / ((starts.at(-1) - starts[0]) / 1000) <= 8.2, 'average start rate');
  // Every started call finished in time (none cut off and wasted); the rest is left for the next run.
  assert.equal(mockState.inspectionCalls.length, r.rows, r.detail);
  assert.equal((await sql`SELECT count(*)::int AS n FROM url_inspections WHERE error IS NOT NULL`)[0].n, 0);
  assert.ok(Date.now() - t < 19_000);
  assert.match(r.detail, /left for the next run|checked 95 of 95/);
});
