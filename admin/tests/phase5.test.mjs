// Phase 5: GA4 breakdowns, SEO funnel, keyword groups and reports. Every figure is checked against the stored rows.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { installMocks, mockState } from './mocks.mjs';

installMocks();
const ORIGIN = 'https://admin.cloudopsdesk.in';
let sql, cookie, csrf;
const call = async (path, { auth = true } = {}) => {
  const { GET } = await import('../api/router.js');
  const h = new Headers({ origin: ORIGIN, 'x-forwarded-for': '192.0.2.61', ...(auth ? { cookie, 'x-csrf-token': csrf } : {}) });
  const r = await GET(new Request(`${ORIGIN}/api/${path}`, { headers: h }));
  return { status: r.status, body: await r.json().catch(() => null) };
};

before(async () => {
  const { db, ensureSchema } = await import('../lib/db.js');
  sql = db();
  await sql`DROP SCHEMA public CASCADE`; await sql`CREATE SCHEMA public`;
  await ensureSchema();
  const { POST } = await import('../api/router.js');
  const res = await POST(new Request(`${ORIGIN}/api/auth/login`, { method: 'POST', headers: { origin: ORIGIN, 'x-forwarded-for': '192.0.2.61' }, body: JSON.stringify({ username: 'admin', password: 'correct-horse-battery' }) }));
  cookie = res.headers.get('set-cookie').split(';')[0]; csrf = (await res.json()).csrf;
  const { runSource } = await import('../lib/sync.js');
  for (const k of ['gsc', 'ga']) assert.equal((await runSource(k, 'test', Date.now() + 50_000)).status, 'ok', k);
});
after(async () => { await sql.end(); });

test('Phase 5 endpoints need a session and validate their input', async () => {
  for (const p of ['data/traffic-more', 'data/keywords', 'data/report']) assert.equal((await call(p, { auth: false })).status, 401);
  assert.equal((await call('data/keywords?country=india')).status, 400);
  assert.equal((await call('data/keywords?country=IND')).status, 400);
  assert.equal((await call('data/report?type=year')).status, 400);
  assert.equal((await call('data/report?type=week&start=2026-12-16')).status, 400, 'a Wednesday is not the start of a week');
  assert.equal((await call('data/report?type=month&start=2026-13-01')).status, 400);
  assert.equal((await call('data/report?type=week&start=2020-01-06')).status, 404, 'no data that far back');
});

test('GA breakdowns add up to the daily totals; lead method and service come from GA', async () => {
  const r = (await call('data/traffic-more?days=28')).body;
  const { start, end } = r.window;
  const [t] = await sql`SELECT sum(sessions)::int AS s, sum(leads)::int AS l FROM ga_daily WHERE date BETWEEN ${start} AND ${end}`;
  for (const dim of ['channel', 'country', 'device', 'landing']) {
    const d = r.dims[dim];
    assert.equal(d.available, true, dim);
    assert.equal(d.rows.reduce((s, x) => s + x.sessions, 0), t.s, `${dim} sessions`);
    assert.equal(d.rows.reduce((s, x) => s + x.leads, 0), t.l, `${dim} leads`);
  }
  const org = r.dims.channel.rows.find((x) => x.value === 'Organic Search');
  assert.equal(org.engagementRate, 3 / 4);
  assert.equal(org.avgEngagementSec, 30);
  assert.equal(r.dims.method.rows[0].value, 'whatsapp');
  assert.equal(r.dims.method.rows[0].sessions, null, 'method is a lead breakdown: no sessions');
  assert.equal(r.dims.service.rows.reduce((s, x) => s + x.leads, 0), t.l);
  assert.ok(Array.isArray(r.ai));
});

test('custom dimensions not registered in GA: shown as unavailable, the main GA sync still succeeds', async () => {
  mockState.gaNoCustomDims = true;
  try {
    await sql`DELETE FROM ga_dim_daily WHERE dim IN ('method', 'service')`;
    const { runSource } = await import('../lib/sync.js');
    const run = await runSource('ga', 'test', Date.now() + 50_000);
    assert.equal(run.status, 'ok');
    assert.match(run.detail, /method \(not registered in GA\), service \(not registered in GA\)/);
    const r = (await call('data/traffic-more?days=28')).body;
    assert.equal(r.dims.method.available, false); assert.equal(r.dims.method.missing, true);
    assert.deepEqual(r.dims.method.rows, [], 'no rows, not zero leads');
    assert.equal(r.dims.channel.available, true);
  } finally { mockState.gaNoCustomDims = false; }
  const { runSource } = await import('../lib/sync.js');
  await sql`DELETE FROM ga_dim_daily`;
  assert.equal((await runSource('ga', 'test', Date.now() + 50_000)).status, 'ok');
  assert.equal((await call('data/traffic-more?days=28')).body.dims.method.available, true);
});

test('SEO funnel uses the same dates in Search Console and Analytics', async () => {
  const f = (await call('data/traffic-more?days=7')).body.funnel;
  assert.equal(f.available, true);
  const [g] = await sql`SELECT max(date)::text AS m FROM gsc_site_daily`;
  const [a] = await sql`SELECT max(date)::text AS m FROM ga_dim_daily`;
  assert.equal(f.end, g.m < a.m ? g.m : a.m);
  const [s] = await sql`SELECT sum(impressions)::int AS i, sum(clicks)::int AS c FROM gsc_site_daily WHERE date BETWEEN ${f.start} AND ${f.end}`;
  const [o] = await sql`SELECT sum(sessions)::int AS s, sum(leads)::int AS l FROM ga_dim_daily WHERE dim = 'channel' AND value = 'Organic Search' AND date BETWEEN ${f.start} AND ${f.end}`;
  assert.equal(f.impressions, s.i); assert.equal(f.clicks, s.c);
  assert.equal(f.organicSessions, o.s); assert.equal(f.organicLeads, o.l);
  assert.equal(f.complete, true);
  // Search Console ends 3 days ago, so 28 days start 30 days ago: before the GA mock's 29 days of data.
  assert.equal((await call('data/traffic-more?days=28')).body.funnel.complete, false, 'Analytics does not cover the first days');
});

test('keyword groups: visible rules, real totals, per country', async () => {
  const { groupsOf } = await import('../lib/keywords.js');
  assert.deepEqual(groupsOf('aws devops job support'), ['devops', 'aws', 'career']);
  assert.deepEqual(groupsOf('remote devops jobs'), ['devops', 'remote-devops']);
  assert.deepEqual(groupsOf('az-400 exam'), ['azure', 'training']);
  assert.ok(!groupsOf('devsecops support').includes('devops'));
  // Found uncategorised in live data (19 Dec 2026).
  assert.deepEqual(groupsOf('jenkins error'), ['devops']);
  assert.deepEqual(groupsOf('hashicorp terraform associate'), ['devops', 'training']);
  assert.deepEqual(groupsOf('cloud ops engineer'), ['cloud-engineer']);
  assert.deepEqual(groupsOf('workday support services'), ['career']);
  const { BRAND } = await import('../lib/keywords.js');
  assert.ok(BRAND.test('cloudops reviews') && !BRAND.test('cloud ops engineer'));
  const all = (await call('data/keywords?days=28')).body;
  assert.equal(all.groups.length, 14);
  const dev = all.groups.find((g) => g.id === 'devops');
  const [d] = await sql`SELECT sum(impressions)::int AS i FROM gsc_query_daily WHERE query ~ 'devops' AND date BETWEEN ${all.window.start} AND ${all.window.end}`;
  assert.equal(dev.impressions, d.i);
  assert.ok(dev.rule.includes('dev'));
  const usa = (await call('data/keywords?days=28&country=usa')).body;
  assert.equal(usa.country, 'usa');
  assert.ok(usa.countries.some((c) => c.country === 'usa'));
  const [u] = await sql`SELECT sum(impressions)::int AS i FROM gsc_query_country_daily WHERE country = 'usa' AND query = 'devops job support' AND date BETWEEN ${usa.window.start} AND ${usa.window.end}`;
  assert.equal(usa.groups.find((g) => g.id === 'devops').impressions, u.i);
  assert.equal(usa.groups.find((g) => g.id === 'aws').queries, 0, 'aws devops job support was only searched in gbr');
  const ind = (await call('data/keywords?days=28&country=ind')).body;
  assert.equal(ind.brand.queries, 1);
  assert.equal(ind.uncategorised.top[0].query, 'random words');
  assert.ok(dev.weekly.length >= 4 && dev.weekly.every((x) => x.position > 0));
});

test('reports: period maths, totals from stored rows, no comparison without data', async () => {
  const { periodStart, nextStart } = await import('../lib/reports.js');
  assert.equal(periodStart('week', '2026-12-16'), '2026-12-14');
  assert.equal(periodStart('week', '2026-12-14'), '2026-12-14');
  assert.equal(periodStart('month', '2026-12-16'), '2026-12-01');
  assert.equal(periodStart('quarter', '2026-12-16'), '2026-10-01');
  assert.equal(nextStart('month', '2026-12-01'), '2027-01-01');
  assert.equal(nextStart('quarter', '2026-10-01'), '2027-01-01');
  const def = (await call('data/report?type=week')).body;
  assert.ok(def.periods[0].inProgress);
  const wk = def.periods[2];
  const r = (await call(`data/report?type=week&start=${wk.start}`)).body.report;
  const [g] = await sql`SELECT sum(clicks)::int AS c, sum(impressions)::int AS i FROM gsc_site_daily WHERE date BETWEEN ${r.start} AND ${r.end}`;
  const [a] = await sql`SELECT sum(sessions)::int AS s, sum(leads)::int AS l FROM ga_daily WHERE date BETWEEN ${r.start} AND ${r.end}`;
  assert.equal(r.search.current.clicks, g.c); assert.equal(r.search.current.impressions, g.i);
  assert.equal(r.traffic.current.sessions, a.s); assert.equal(r.traffic.current.leads, a.l);
  assert.equal(r.coverage.gsc.complete, true);
  assert.equal(r.compared.gsc, true);
  assert.ok(r.search.previous.clicks > 0);
  assert.equal(r.topQueries[0].prev_impressions != null, true);
  // Current week: data stops before Sunday, so the previous week is cut to the same number of days.
  // (Early in a week Search Console has no data for it yet; then use the month, which always has some.)
  let cw = def.report;
  if (!cw.coverage.gsc.has) cw = (await call('data/report?type=month')).body.report;
  if (!cw.coverage.gsc.has || cw.coverage.gsc.from !== cw.start) cw = (await call(`data/report?type=week&start=${def.periods[1].start}`)).body.report;
  assert.equal(cw.prevRange.gsc.cut, cw.coverage.gsc.to < cw.end);
  const days = (Date.parse(cw.coverage.gsc.to) - Date.parse(cw.start)) / 864e5 + 1;
  if (cw.prevRange.gsc.cut) assert.equal(cw.prevRange.gsc.days, days);
  const [pc] = await sql`SELECT sum(clicks)::int AS c FROM gsc_site_daily WHERE date BETWEEN ${cw.prevRange.gsc.start} AND ${cw.prevRange.gsc.end}`;
  assert.equal(cw.search.previous.clicks, pc.c, 'previous = same number of days');
  assert.equal(cw.search.previous.days, cw.prevRange.gsc.days);
  assert.equal(r.prevRange.gsc.cut, false, 'a full past week compares with the full week before');
  const q = (await call('data/report?type=quarter')).body.report;
  assert.equal(q.compared.gsc, false, 'no Search Console data for the previous quarter');
  assert.equal(q.search.previous, null, 'missing comparison is null, not zero');
  assert.equal(q.topQueries[0].prev_clicks, null);
  assert.equal(q.coverage.gsc.complete, false, 'quarter only partly covered');
});
