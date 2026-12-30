// Technical audit: crawler rules, issue lifecycle, re-check, PageSpeed. Runs against a fake site (mocks.mjs).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { installMocks, mockState, SITE_PAGES } from './mocks.mjs';

installMocks();
const ORIGIN = 'https://admin.cloudopsdesk.in';
const S = 'https://cloudopsdesk.in';
let sql, cookie, csrf;
const call = async (path, method = 'GET', body, headers = {}) => {
  const { GET, POST } = await import('../api/router.js');
  const h = new Headers({ origin: ORIGIN, 'x-forwarded-for': '192.0.2.44', cookie, ...(csrf ? { 'x-csrf-token': csrf } : {}), ...headers });
  const r = await (method === 'GET' ? GET : POST)(new Request(`${ORIGIN}/api/${path}`, { method, headers: h, body: body ? JSON.stringify(body) : undefined }));
  return { status: r.status, body: await r.json().catch(() => null) };
};
const open = async () => (await call('data/audit')).body.issues.filter((i) => i.status === 'open');
const has = (list, rule, path) => list.some((i) => i.rule === rule && i.url === `${S}${path}`);

before(async () => {
  const { db, ensureSchema } = await import('../lib/db.js');
  sql = db();
  await sql`DROP SCHEMA public CASCADE`; await sql`CREATE SCHEMA public`;
  await ensureSchema();
  const { POST } = await import('../api/router.js');
  const res = await POST(new Request(`${ORIGIN}/api/auth/login`, { method: 'POST', headers: { origin: ORIGIN, 'x-forwarded-for': '192.0.2.44' }, body: JSON.stringify({ username: 'admin', password: 'correct-horse-battery' }) }));
  cookie = res.headers.get('set-cookie').split(';')[0]; csrf = (await res.json()).csrf;
});
after(async () => { await sql.end(); });

test('full crawl finds each deliberate problem, and nothing on correct pages', async () => {
  const r = await call('sync?source=crawl', 'POST');
  assert.equal(r.body.results[0].status, 'ok', r.body.results[0].detail);
  const o = await open();
  // job-support: bare page
  for (const rule of ['viewport_missing', 'title_short', 'desc_short', 'canonical_missing', 'thin_content', 'schema_missing', 'og_image_missing', 'lang_missing']) assert.ok(has(o, rule, '/job-support'), rule);
  // home
  assert.ok(o.some((i) => i.rule === 'broken_link' && i.url === `${S}/` && i.detail.includes('/missing') && i.detail.includes('404')));
  assert.ok(o.some((i) => i.rule === 'link_to_redirect' && i.detail.includes('/old-page')));
  assert.ok(o.some((i) => i.rule === 'broken_image' && i.detail.includes('/img/broken.png')));
  assert.ok(has(o, 'not_in_sitemap', '/extra'));
  assert.ok(!o.some((i) => i.url === `${S}/careers`), 'noindex page outside the sitemap is intentional');
  // salesforce
  for (const rule of ['canonical_other', 'img_no_alt', 'img_no_size', 'orphan', 'robots_blocked']) assert.ok(has(o, rule, '/salesforce-job-support'), rule);
  assert.ok(has(o, 'title_duplicate', '/') && has(o, 'title_duplicate', '/salesforce-job-support'));
  // precision: correct things are not flagged
  assert.ok(!has(o, 'orphan', '/job-support'));
  assert.ok(!has(o, 'canonical_other', '/'));
  assert.ok(!o.some((i) => i.rule === 'broken_link' && i.detail.includes('linkedin')), 'external links are not crawled');
  assert.ok(!o.some((i) => i.rule === 'robots_blocked' && i.url.endsWith('/careers')), 'GPTBot rules do not apply to Google');
  const a = (await call('data/audit')).body;
  assert.equal(a.summary.pages, 3);
  assert.equal(a.summary.healthy, 0, 'every sitemap page has at least one error in the fake site');
  assert.equal(a.pages.find((p) => p.url === `${S}/job-support`).inlinks, 1);
  assert.equal(a.pages.find((p) => p.url === `${S}/job-support`).content_inlinks, 1, 'the mock site has no menu, so content links equal all links');
  assert.ok(a.rules.broken_link.fix);
});

test('fixed problems resolve on the next crawl; ignored ones stay ignored; returning ones reopen', async () => {
  const before = await open();
  const dup = before.find((i) => i.rule === 'img_no_size');
  assert.equal((await call('data/audit', 'POST', { action: 'ignore', key: dup.key })).body.status, 'ignored');
  SITE_PAGES[`${S}/missing`] = { body: '<html><head><meta name="robots" content="noindex"></head></html>' };
  await call('sync?source=crawl', 'POST');
  let all = (await call('data/audit')).body.issues;
  assert.equal(all.find((i) => i.rule === 'broken_link').status, 'resolved');
  assert.equal(all.find((i) => i.key === dup.key).status, 'ignored');
  delete SITE_PAGES[`${S}/missing`];
  await call('sync?source=crawl', 'POST');
  all = (await call('data/audit')).body.issues;
  assert.equal(all.find((i) => i.rule === 'broken_link').status, 'open', 'reopened when it comes back');
  assert.equal((await call('data/audit', 'POST', { action: 'reopen', key: dup.key })).body.status, 'open');
});

test('single-page re-check updates only that page and leaves site-wide issues alone', async () => {
  const home = `${S}/`;
  const saved = SITE_PAGES[home];
  SITE_PAGES[home] = { body: saved.body.replace('<a href="/missing">link</a>', '') };
  const r = await call('data/audit', 'POST', { action: 'recheck', url: home });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  const all = (await call('data/audit')).body.issues;
  assert.equal(all.find((i) => i.rule === 'broken_link').status, 'resolved');
  assert.equal(all.find((i) => i.rule === 'title_duplicate' && i.url === home).status, 'open', 'site-wide rules need a full crawl');
  assert.equal(all.find((i) => i.rule === 'thin_content').status, 'open', 'other pages untouched');
  SITE_PAGES[home] = saved;
  assert.equal((await call('data/audit', 'POST', { action: 'recheck', url: 'http://169.254.169.254/' })).status, 400);
  assert.equal((await call('data/audit', 'POST', { action: 'recheck', url: `${S}/extra` })).status, 400, 'sitemap pages only');
  assert.equal((await call('data/audit', 'POST', { action: 'ignore', key: "x' OR 1=1" })).status, 400);
});

test('indexing view joins crawler status with Google data', async () => {
  const ix = (await call('data/indexing')).body;
  const sf = ix.urls.find((u) => u.url === `${S}/salesforce-job-support`);
  assert.equal(sf.http_status, 200);
  assert.equal(sf.page_canonical, `${S}/job-support`);
});

test('PageSpeed: skipped without a key; with a key stores lab and page-level field data; bad key is reported', async () => {
  delete process.env.PAGESPEED_API_KEY;
  assert.equal((await call('sync?source=pagespeed', 'POST')).body.results[0].status, 'skipped');
  process.env.PAGESPEED_API_KEY = 'psi-test-key';
  const r = await call('sync?source=pagespeed', 'POST');
  assert.equal(r.body.results[0].status, 'ok', r.body.results[0].detail);
  const psi = (await call('data/audit')).body.psi;
  const home = psi.find((p) => p.url === `${S}/`);
  assert.equal(home.score, 93); assert.equal(home.lcp_ms, 2100); assert.equal(home.field_lcp_ms, 1900); assert.equal(home.field_category, 'FAST');
  const other = psi.find((p) => p.url !== `${S}/`);
  assert.equal(other.field_lcp_ms, null, 'origin-level field data is not shown as page data');
  mockState.psi = 'badkey';
  const bad = await call('sync?source=pagespeed', 'POST');
  assert.equal(bad.body.results[0].status, 'error'); assert.match(bad.body.results[0].detail, /permission/);
  mockState.psi = 'ok'; delete process.env.PAGESPEED_API_KEY;
});

test('audit cron runs crawler, tasks and competitors; PageSpeed has its own cron', async () => {
  assert.equal((await call('cron/audit', 'GET', null, { origin: '' })).status, 401);
  const r = await call('cron/audit', 'GET', null, { authorization: 'Bearer cron-secret' });
  assert.equal(r.status, 200);
  assert.deepEqual(r.body.results.map((x) => `${x.source}:${x.status}`), ['crawl:ok', 'indexnow:ok', 'tasks:ok', 'competitors:ok']);
  assert.equal((await call('cron/pagespeed', 'GET', null, { origin: '' })).status, 401);
  const p = await call('cron/pagespeed', 'GET', null, { authorization: 'Bearer cron-secret' });
  assert.equal(p.status, 200);
  assert.deepEqual(p.body.results.map((x) => x.source), ['pagespeed']);
  // "Run audit now" still includes PageSpeed.
  const m = await call('sync?source=audit', 'POST');
  assert.deepEqual(m.body.results.map((x) => x.source), ['crawl', 'indexnow', 'tasks', 'competitors', 'pagespeed']);
});
