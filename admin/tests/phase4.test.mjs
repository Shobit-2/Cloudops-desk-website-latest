// Phase 4: tasks (manual and automatic), content inventory, content ideas and content calendar.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { installMocks } from './mocks.mjs';

installMocks();
const ORIGIN = 'https://admin.cloudopsdesk.in';
const S = 'https://cloudopsdesk.in';
let sql, cookie, csrf;
const call = async (path, method = 'GET', body, { auth = true } = {}) => {
  const { GET, POST } = await import('../api/router.js');
  const h = new Headers({ origin: ORIGIN, 'x-forwarded-for': '192.0.2.60', ...(auth ? { cookie, 'x-csrf-token': csrf } : {}) });
  const r = await (method === 'GET' ? GET : POST)(new Request(`${ORIGIN}/api/${path}`, { method, headers: h, body: body ? JSON.stringify(body) : undefined }));
  return { status: r.status, body: await r.json().catch(() => null) };
};
const day = (o) => new Date(Date.now() - o * 864e5).toISOString().slice(0, 10);
const tasks = async () => (await call('data/tasks')).body;

before(async () => {
  const { db, ensureSchema } = await import('../lib/db.js');
  sql = db();
  await sql`DROP SCHEMA public CASCADE`; await sql`CREATE SCHEMA public`;
  await ensureSchema();
  const { POST } = await import('../api/router.js');
  const res = await POST(new Request(`${ORIGIN}/api/auth/login`, { method: 'POST', headers: { origin: ORIGIN, 'x-forwarded-for': '192.0.2.60' }, body: JSON.stringify({ username: 'admin', password: 'correct-horse-battery' }) }));
  cookie = res.headers.get('set-cookie').split(';')[0]; csrf = (await res.json()).csrf;
  const { runSource } = await import('../lib/sync.js');
  for (const k of ['gsc', 'ga', 'inspection', 'crawl']) assert.equal((await runSource(k, 'test', Date.now() + 50_000)).status, 'ok', k);
});
after(async () => { await sql.end(); });

test('every Phase 4 endpoint needs a session; writes need CSRF', async () => {
  for (const p of ['data/tasks', 'data/content', 'data/content?view=ideas', 'data/content?view=calendar']) assert.equal((await call(p, 'GET', null, { auth: false })).status, 401);
  const { POST } = await import('../api/router.js');
  const r = await POST(new Request(`${ORIGIN}/api/data/tasks`, { method: 'POST', headers: { origin: ORIGIN, cookie }, body: JSON.stringify({ action: 'refresh' }) }));
  assert.equal(r.status, 403);
});

test('automatic tasks: one per audit rule and per non-indexed page, no duplicates, closed and reopened with the finding', async () => {
  const r = await call('data/tasks', 'POST', { action: 'refresh' });
  assert.equal(r.status, 200);
  let t = await tasks();
  const auto = t.tasks.filter((x) => x.source !== 'manual');
  const rules = await sql`SELECT DISTINCT rule FROM audit_issues WHERE status = 'open' AND severity IN ('error', 'warning')`;
  assert.equal(auto.filter((x) => x.source === 'audit').length, rules.length, 'one task per rule with open errors or warnings');
  assert.ok(auto.some((x) => x.origin_key === 'audit:broken_link' && x.priority === 'high'));
  assert.ok(!auto.some((x) => x.origin_key === 'audit:thin_content'), 'notices do not become tasks');
  const idx = auto.find((x) => x.origin_key === `index:${S}/salesforce-job-support`);
  assert.ok(idx && /Discovered - currently not indexed/.test(idx.detail), 'non-indexed page from URL Inspection');

  await call('data/tasks', 'POST', { action: 'refresh' });
  assert.equal((await tasks()).tasks.filter((x) => x.source !== 'manual').length, auto.length, 'running again does not duplicate');

  // Finding disappears: the task closes itself. Finding returns: it reopens.
  await sql`UPDATE audit_issues SET status = 'resolved' WHERE rule = 'broken_link'`;
  await call('data/tasks', 'POST', { action: 'refresh' });
  let bl = (await tasks()).tasks.find((x) => x.origin_key === 'audit:broken_link');
  assert.equal(bl.status, 'done'); assert.equal(bl.auto_closed, true); assert.equal(bl.finding_open, false);
  await sql`UPDATE audit_issues SET status = 'open' WHERE rule = 'broken_link'`;
  await call('data/tasks', 'POST', { action: 'refresh' });
  bl = (await tasks()).tasks.find((x) => x.origin_key === 'audit:broken_link');
  assert.equal(bl.status, 'backlog'); assert.equal(bl.auto_closed, false);

  // Closed by hand while the finding is still there: it stays closed, and the list shows the finding is still open.
  await call('data/tasks', 'POST', { action: 'update', id: bl.id, task: { status: 'done' } });
  await call('data/tasks', 'POST', { action: 'refresh' });
  bl = (await tasks()).tasks.find((x) => x.origin_key === 'audit:broken_link');
  assert.equal(bl.status, 'done'); assert.equal(bl.finding_open, true);

  // Automatic tasks cannot be deleted (they would come back); they are completed instead.
  assert.equal((await call('data/tasks', 'POST', { action: 'delete', id: bl.id })).status, 400);
});

test('manual tasks: validation, statuses, overdue and due-this-week counts', async () => {
  const bad = [{ title: '' }, { title: 'x'.repeat(201) }, { title: 'a', status: 'nope' }, { title: 'a', priority: 'urgent' },
    { title: 'a', due_date: '19/12/2026' }, { title: 'a', url: 'javascript:alert(1)' }, { title: 'a', origin_key: 'audit:x' }];
  for (const task of bad) assert.equal((await call('data/tasks', 'POST', { action: 'create', task })).status, 400, JSON.stringify(task));
  const before = (await tasks()).counts;
  const a = await call('data/tasks', 'POST', { action: 'create', task: { title: 'Rewrite the home page intro', due_date: day(3), priority: 'high' } });
  const b = await call('data/tasks', 'POST', { action: 'create', task: { title: 'Add FAQ schema', due_date: day(-3), url: `${S}/job-support` } });
  assert.equal(a.status, 200); assert.equal(b.status, 200);
  let t = await tasks();
  assert.equal(t.counts.overdue, before.overdue + 1);
  assert.equal(t.counts.dueWeek, before.dueWeek + 1);
  assert.equal(t.tasks.find((x) => x.id === a.body.id).source, 'manual');
  assert.equal((await call('data/tasks', 'POST', { action: 'update', id: a.body.id, task: { status: 'in_progress' } })).status, 200);
  assert.equal((await call('data/tasks', 'POST', { action: 'update', id: a.body.id, task: { status: 'done' } })).status, 200);
  t = await tasks();
  const done = t.tasks.find((x) => x.id === a.body.id);
  assert.equal(done.status, 'done'); assert.ok(done.completed_at);
  assert.equal(t.counts.overdue, before.overdue, 'completed tasks are not overdue');
  assert.equal((await call('data/tasks', 'POST', { action: 'update', id: 999999, task: { title: 'x' } })).status, 404);
  assert.equal((await call('data/tasks', 'POST', { action: 'delete', id: b.body.id })).status, 200);
});

test('content inventory: one row per sitemap page with real figures; unknown checks are null, not passed', async () => {
  const r = await call('data/content');
  assert.equal(r.status, 200);
  const pages = r.body.pages;
  const sitemap = await sql`SELECT count(*)::int AS n FROM crawl_pages WHERE in_sitemap`;
  assert.equal(pages.length, sitemap[0].n);
  const home = pages.find((p) => p.path === '/');
  const [g] = await sql`SELECT sum(impressions)::int AS i FROM gsc_page_daily WHERE page = ${`${S}/`} AND date BETWEEN ${r.body.window.gsc.start} AND ${r.body.window.gsc.end}`;
  assert.equal(home.impressions, g.i, 'impressions straight from stored Search Console rows');
  const js = pages.find((p) => p.path === '/job-support');
  const check = (p, id) => p.checks.find((c) => c.id === id);
  assert.equal(check(js, 'title').ok, false, '"Online Job Support" is under 30 characters');
  assert.equal(check(js, 'words').ok, false);
  assert.equal(check(js, 'indexed').ok, true);
  assert.equal(home.top_query, 'cloudopsdesk');
  assert.equal(check(home, 'query').ok, true, 'home title contains its top search');
  assert.ok(js.failing >= 2);
  const sf = pages.find((p) => p.path === '/salesforce-job-support');
  assert.equal(sf.top_query, null, 'no Search Console searches for this page');
  assert.equal(check(sf, 'query').ok, null, 'no data: not passed, not failed');
});

test('inventory adds up URL variants of one page and ignores operator searches and one-off searches', async () => {
  const d = day(5);
  await sql`INSERT INTO gsc_page_daily (date, page, clicks, impressions, ctr, position) VALUES (${d}, 'http://cloudopsdesk.in/', 2, 47, 0.04, 30)`;
  await sql`INSERT INTO gsc_page_query_daily (date, page, query, clicks, impressions, ctr, position)
    VALUES (${d}, ${`${S}/job-support`}, '(intitle:workday) -"stock price" site:.in', 0, 9999, 0, 50),
           (${d}, ${`${S}/salesforce-job-support`}, 'salesforce admin help', 0, 3, 0, 40)`;
  const r = (await call('data/content')).body;
  const home = r.pages.find((p) => p.path === '/');
  const [g] = await sql`SELECT sum(impressions)::int AS i FROM gsc_page_daily WHERE page IN (${`${S}/`}, 'http://cloudopsdesk.in/') AND date BETWEEN ${r.window.gsc.start} AND ${r.window.gsc.end}`;
  assert.equal(home.impressions, g.i, 'http and https home page are one page');
  const js = r.pages.find((p) => p.path === '/job-support');
  assert.ok(!/intitle/.test(js.top_query || ''), 'operator searches are not a top search');
  const sf = r.pages.find((p) => p.path === '/salesforce-job-support');
  assert.equal(sf.top_query, 'salesforce admin help');
  const qc = sf.checks.find((c) => c.id === 'query');
  assert.equal(qc.ok, null, '3 impressions: too few to judge');
  assert.match(qc.detail, /too few to judge/);
  await sql`DELETE FROM gsc_page_daily WHERE page = 'http://cloudopsdesk.in/'`;
  await sql`DELETE FROM gsc_page_query_daily WHERE query IN ('(intitle:workday) -"stock price" site:.in', 'salesforce admin help')`;
});

test('content ideas follow their stated rules; added ideas are marked', async () => {
  const r = await call('data/content?view=ideas');
  assert.equal(r.status, 200);
  const gap = r.body.gaps.find((g) => g.query === 'gcp job support');
  assert.ok(gap, 'search with 10+ impressions and no page better than position 20');
  assert.ok(gap.impressions >= 10 && gap.position > 20);
  assert.ok(!r.body.gaps.some((g) => g.query === 'salesforce job support'), 'position 9: not a gap');
  assert.equal(gap.added, false);
  const add = await call('data/content', 'POST', { action: 'create', item: { title: 'GCP job support page', target_query: gap.query, origin_key: gap.origin_key } });
  assert.equal(add.status, 200);
  assert.equal((await call('data/content', 'POST', { action: 'create', item: { title: 'again', origin_key: gap.origin_key } })).status, 409);
  assert.equal((await call('data/content?view=ideas')).body.gaps.find((g) => g.query === 'gcp job support').added, true);
});

test('content calendar: statuses from Idea to Optimization required, validation, update and delete', async () => {
  for (const item of [{ title: '' }, { title: 'a', status: 'live' }, { title: 'a', planned_date: 'soon' }, { title: 'a', url: 'ftp://x' }, { title: 'a', origin_key: 'check:x' }]) {
    assert.equal((await call('data/content', 'POST', { action: 'create', item })).status, 400, JSON.stringify(item));
  }
  const c = await call('data/content', 'POST', { action: 'create', item: { title: 'Refresh /job-support', url: `${S}/job-support`, status: 'optimize', planned_date: day(-10) } });
  assert.equal(c.status, 200);
  const cal = (await call('data/content?view=calendar')).body;
  assert.deepEqual(cal.statuses, ['idea', 'planned', 'writing', 'review', 'published', 'optimize']);
  assert.equal(cal.items.find((i) => i.id === c.body.id).status, 'optimize');
  assert.equal((await call('data/content', 'POST', { action: 'update', id: c.body.id, item: { status: 'published' } })).status, 200);
  assert.equal((await call('data/content?view=calendar')).body.items.find((i) => i.id === c.body.id).status, 'published');
  assert.equal((await call('data/content', 'POST', { action: 'delete', id: c.body.id })).status, 200);
  assert.equal((await call('data/content', 'POST', { action: 'delete', id: c.body.id })).status, 404);
});
