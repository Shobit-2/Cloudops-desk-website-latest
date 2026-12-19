// Regression tests for the data-accuracy findings of docs/audit/final-audit-2026-12-19/A_DATA_ACCURACY.md (DA-xx, CR-12).
import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

import { installMocks } from './mocks.mjs';
installMocks();

const day = (o) => new Date(Date.now() - o * 864e5).toISOString().slice(0, 10);
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i); // day offsets a..b (1 = yesterday)
const TABLES = ['gsc_site_daily', 'gsc_page_daily', 'gsc_query_daily', 'gsc_page_query_daily', 'gsc_query_country_daily', 'gsc_segment_daily',
  'ga_daily', 'ga_dim_daily', 'ga_page_daily', 'ga_source_daily', 'bing_site_daily', 'bing_crawl_daily', 'bing_links', 'crawl_pages', 'url_inspections'];

let sql;
before(async () => {
  const { db, ensureSchema } = await import('../lib/db.js');
  sql = db();
  await sql`DROP SCHEMA public CASCADE`; await sql`CREATE SCHEMA public`;
  await ensureSchema();
});
beforeEach(async () => { await sql`TRUNCATE ${sql(TABLES)}`; });
after(async () => { await sql.end(); });

const site = (offsets, impressions = 100) => sql`INSERT INTO gsc_site_daily ${sql(offsets.map((o) => ({ date: day(o), clicks: 1, impressions, ctr: 0.01, position: 10 })))}`;
const ins = (table, rows) => sql`INSERT INTO ${sql(table)} ${sql(rows.map((r) => ({ ctr: r.impressions ? r.clicks / r.impressions : 0, ...r })))}`;
const gaDays = (offsets, sessions = 10) => sql`INSERT INTO ga_daily ${sql(offsets.map((o) => ({ date: day(o), users: sessions, new_users: 1, sessions, engaged_sessions: 1, page_views: 20, leads: 0 })))}`;

test('DA-01: keyword group previous totals include searches that disappeared', async () => {
  const { keywordGroups } = await import('../lib/keywords.js');
  await site(range(1, 14));
  await ins('gsc_query_daily', [
    ...range(1, 14).map((o) => ({ date: day(o), query: 'devops training', clicks: 1, impressions: 10, position: 8 })),
    ...range(8, 14).map((o) => ({ date: day(o), query: 'devops job support', clicks: 2, impressions: 40, position: 6 })),
  ]);
  const k = await keywordGroups(7);
  assert.equal(k.window.comparable, true);
  const g = k.groups.find((x) => x.id === 'devops');
  assert.equal(g.prev_impressions, 70 + 280, 'all searches of the previous period');
  assert.equal(g.prev_clicks, 7 + 14);
  assert.equal(g.queries, 1, 'only searches with impressions now are counted');
  assert.deepEqual(g.top.map((r) => r.query), ['devops training']);
});

test('DA-01/DA-08/DA-12: report channels list channels lost this period; channels compared on their own coverage', async () => {
  const { buildReport, periodStart } = await import('../lib/reports.js');
  const { addDays, today } = await import('../lib/dates.js');
  const start = addDays(periodStart('week', today()), -7);
  const prevStart = addDays(start, -7);
  const dates = range(0, 13).map((i) => addDays(prevStart, i));
  await sql`INSERT INTO ga_daily ${sql(dates.map((date) => ({ date, users: 5, new_users: 1, sessions: 5, engaged_sessions: 1, page_views: 9, leads: 0 })))}`;
  await sql`INSERT INTO ga_dim_daily ${sql([
    ...dates.map((date) => ({ date, dim: 'channel', value: 'Organic Search', sessions: 4, engaged_sessions: 1, engagement_seconds: 1, leads: 0 })),
    ...dates.slice(0, 7).map((date) => ({ date, dim: 'channel', value: 'Paid Search', sessions: 1, engaged_sessions: 0, engagement_seconds: 0, leads: 0 })),
  ])}`;
  const r = await buildReport('week', start);
  assert.equal(r.compared.ga, true); assert.equal(r.compared.channels, true);
  const paid = r.channels.find((c) => c.key === 'Paid Search');
  assert.deepEqual([paid.sessions, paid.prev_sessions], [0, 7], 'a channel only in the previous week is listed with 0 now');
  assert.equal(r.channels.reduce((s, c) => s + c.prev_sessions, 0), r.traffic.previous.sessions, 'previous channels add up to the previous total');

  // Channel rows that start inside the previous week: GA totals are compared, channels are not (no false "new").
  await sql`DELETE FROM ga_dim_daily WHERE date < ${addDays(prevStart, 2)}`;
  const r2 = await buildReport('week', start);
  assert.equal(r2.compared.ga, true); assert.equal(r2.compared.channels, false);
  assert.ok(r2.channels.every((c) => c.prev_sessions === null));

  // A previous-week day without a row is a day with no visits, not a gap: still compared.
  await sql`DELETE FROM ga_daily WHERE date = ${addDays(prevStart, 3)}`;
  assert.equal((await buildReport('week', start)).compared.ga, true);
});

test('DA-02: a search filter alone counts each search once, not once per page', async () => {
  const { search } = await import('../lib/queries.js');
  await site(range(1, 7));
  await ins('gsc_query_daily', range(1, 7).map((o) => ({ date: day(o), query: 'devops support', clicks: 1, impressions: 10, position: 3 })));
  await ins('gsc_page_query_daily', range(1, 7).flatMap((o) => [
    { date: day(o), page: 'https://cloudopsdesk.in/a', query: 'devops support', clicks: 1, impressions: 10, position: 3 },
    { date: day(o), page: 'https://cloudopsdesk.in/b', query: 'devops support', clicks: 0, impressions: 10, position: 9 },
  ]));
  const q = await search(7, { query: 'devops' });
  assert.equal(q.current.impressions, 70, 'equals the Searches row, not 140');
  assert.equal(q.current.position, 3);
  assert.deepEqual(q.basis, { totals: 'search', pages: 'page × search', queries: 'search' });
  const both = await search(7, { query: 'devops', page: '/a' });
  assert.equal(both.basis.totals, 'page × search', 'page + search can only use page x search rows, and says so');
});

test('DA-03: without a comparison, rows that exist only in the hidden previous period are left out', async () => {
  const { search } = await import('../lib/queries.js');
  await site(range(1, 10)); // previous 7 days only partly stored: not comparable
  await ins('gsc_query_daily', [
    ...range(1, 7).map((o) => ({ date: day(o), query: 'now', clicks: 0, impressions: 1, position: 5 })),
    ...range(8, 10).map((o) => ({ date: day(o), query: 'only before', clicks: 0, impressions: 50, position: 5 })),
  ]);
  await ins('gsc_page_daily', range(8, 10).map((o) => ({ date: day(o), page: 'https://cloudopsdesk.in/old', clicks: 0, impressions: 50, position: 5 })));
  const s = await search(7);
  assert.equal(s.window.comparable, false);
  assert.deepEqual(s.queries.map((r) => r.key), ['now']);
  assert.deepEqual(s.pages, []);
});

test('DA-05: operator searches are excluded in SQL by the same rule as JS ("\\s" survives)', async () => {
  const { contentIdeas } = await import('../lib/content.js');
  const { OPERATOR } = await import('../lib/keywords.js');
  await site(range(1, 90));
  const qs = ['devops -jobs', 'aws-devops', 'cross-browser testing', 'class-a', 'intitle:devops'];
  await ins('gsc_query_daily', qs.map((query) => ({ date: day(2), query, clicks: 0, impressions: 20, position: 40 })));
  const gaps = (await contentIdeas()).gaps.map((g) => g.query).sort();
  assert.deepEqual(gaps, qs.filter((q) => !OPERATOR.test(q)).sort());
  assert.deepEqual(gaps, ['aws-devops', 'class-a', 'cross-browser testing']);
});

test('DA-08: a breakdown that starts later is not compared (no "previous 0")', async () => {
  const { trafficMore } = await import('../lib/trafficMore.js');
  await gaDays(range(1, 14));
  await sql`INSERT INTO ga_dim_daily ${sql([
    ...range(1, 14).map((o) => ({ date: day(o), dim: 'channel', value: 'Direct', sessions: 10, engaged_sessions: 1, engagement_seconds: 1, leads: 0 })),
    ...range(1, 3).map((o) => ({ date: day(o), dim: 'method', value: 'whatsapp', sessions: null, engaged_sessions: null, engagement_seconds: null, leads: 1 })),
  ])}`;
  const t = await trafficMore(7);
  assert.equal(t.window.comparable, true);
  assert.equal(t.dims.channel.comparable, true); assert.equal(t.dims.channel.rows[0].prev_sessions, 70);
  assert.equal(t.dims.method.comparable, false); assert.equal(t.dims.method.rows[0].prev_leads, null);
});

test('DA-09: 24-hour platform sessions are returned with their sum and flagged when above the total', async () => {
  const { traffic24 } = await import('../lib/live24.js');
  const t = await traffic24();
  assert.equal(t.platformSessions, t.platforms.reduce((s, p) => s + p.sessions, 0));
  assert.equal(t.platformsExceedTotal, t.platformSessions > t.current.sessions);
});

test('DA-10: the page filter matches the path only; http and https rows are one page', async () => {
  const { search } = await import('../lib/queries.js');
  await site(range(1, 7));
  await ins('gsc_page_daily', range(1, 7).flatMap((o) => [
    { date: day(o), page: 'https://cloudopsdesk.in/', clicks: 1, impressions: 30, position: 4 },
    { date: day(o), page: 'http://cloudopsdesk.in/', clicks: 0, impressions: 10, position: 8 },
    { date: day(o), page: 'https://cloudopsdesk.in/job-support', clicks: 0, impressions: 5, position: 9 },
  ]));
  assert.equal((await search(7, { page: 'cloudopsdesk' })).current.impressions, null, 'the host is not matched');
  assert.equal((await search(7, { page: 'https' })).current.impressions, null);
  assert.equal((await search(7, { page: '/' })).current.impressions, 7 * 40, '"/" is the homepage, not every page');
  assert.equal((await search(7, { page: 'cloudopsdesk.in/job-support' })).current.impressions, 35);
  const all = await search(7);
  const home = all.pages.filter((p) => /cloudopsdesk\.in\/$/.test(p.key));
  assert.equal(home.length, 1);
  assert.equal(home[0].key, 'https://cloudopsdesk.in/');
  assert.equal(home[0].impressions, 280); assert.equal(home[0].variants.length, 2);
  assert.equal(home[0].position, 5, 'weighted by impressions');
});

test('DA-11: content inventory shows 0 for a page with no rows in a covered window, null without data', async () => {
  const { contentInventory } = await import('../lib/content.js');
  await sql`INSERT INTO crawl_pages (url, run_id, status, title, in_sitemap) VALUES ('https://cloudopsdesk.in/quiet', 1, 200, 'Quiet page', true)`;
  let p = (await contentInventory()).pages[0];
  assert.equal(p.impressions, null); assert.equal(p.views, null, 'no source data at all: unavailable');
  await site(range(1, 28));
  await ins('gsc_page_daily', [{ date: day(1), page: 'https://cloudopsdesk.in/other', clicks: 0, impressions: 3, position: 9 }]);
  await sql`INSERT INTO ga_page_daily ${sql([{ date: day(1), page: '/other', views: 2, users: 1, leads: 0 }])}`;
  p = (await contentInventory()).pages[0];
  assert.deepEqual([p.impressions, p.clicks, p.views, p.leads, p.position], [0, 0, 0, 0, null]);
});

test('DA-12: a future-dated row does not move the window; days without rows do not block the comparison', async () => {
  const { window } = await import('../lib/queries.js');
  await site(range(1, 14));
  await sql`INSERT INTO gsc_site_daily ${sql([{ date: day(-30), clicks: 0, impressions: 1, ctr: 0, position: 1 }])}`;
  const w = await window('gsc_site_daily', 7);
  assert.equal(w.end, day(1)); assert.equal(w.comparable, true);
  // Days without rows (no impressions) inside the previous period do not block the comparison.
  await sql`DELETE FROM gsc_site_daily WHERE date IN ${sql([day(9), day(11)])}`;
  assert.equal((await window('gsc_site_daily', 7)).comparable, true);
  assert.equal((await window('gsc_query_daily', 7)), null);
});

test('DA-13: Bing latest crawl and Backlinks show the same latest day', async () => {
  const { bingOverview, backlinks } = await import('../lib/bingData.js');
  await sql`INSERT INTO bing_site_daily ${sql(range(2, 8).map((o) => ({ date: day(o), impressions: 5, clicks: 1 })))}`;
  await sql`INSERT INTO bing_crawl_daily ${sql(range(1, 8).map((o) => ({ date: day(o), crawled: o, errors: 0, in_index: 50, in_links: 10 + o, code_4xx: 0, code_5xx: 0, blocked_robots: 0 })))}`;
  const [b, l] = await Promise.all([bingOverview(7), backlinks()]);
  assert.equal(b.latestCrawl.date, day(1));
  assert.equal(l.crawlInLinks.date, b.latestCrawl.date);
});

test('DA-15: the funnel states each source\'s day', async () => {
  const { funnel } = await import('../lib/trafficMore.js');
  await site(range(1, 7));
  await sql`INSERT INTO ga_dim_daily ${sql(range(1, 7).map((o) => ({ date: day(o), dim: 'channel', value: 'Organic Search', sessions: 1, engaged_sessions: 1, engagement_seconds: 1, leads: 0 })))}`;
  const f = await funnel(7);
  assert.deepEqual(f.timeZones, { gsc: 'America/Los_Angeles', ga: 'Asia/Kolkata' });
});

test('CR-12: title check keeps 2-letter terms and matches plurals', async () => {
  const { words } = await import('../lib/content.js');
  assert.deepEqual(words('AI ML BI QA courses'), ['ai', 'ml', 'bi', 'qa', 'course']);
  assert.deepEqual(words('devops in the cloud'), ['devop', 'cloud'], 'stopwords dropped; stemming is the same for search and title');
  assert.deepEqual(words('AWS certifications classes'), ['aws', 'certification', 'class']);
  assert.deepEqual(words('Certification Class'), ['certification', 'class']);
});
