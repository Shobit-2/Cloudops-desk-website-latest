// IndexNow: after the crawl, new and changed pages are sent once; unchanged pages, noindex pages and pages that point
// their canonical elsewhere are not. Runs against the fake site in mocks.mjs; IndexNow itself is mocked.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { installMocks, mockState, SITE_PAGES } from './mocks.mjs';

installMocks();
const ORIGIN = 'https://admin.cloudopsdesk.in';
const S = 'https://cloudopsdesk.in';
let sql, cookie, csrf;
const call = async (path, method = 'GET', body, headers = {}) => {
  const { GET, POST } = await import('../api/router.js');
  const h = new Headers({ origin: ORIGIN, 'x-forwarded-for': '192.0.2.45', cookie, ...(csrf ? { 'x-csrf-token': csrf } : {}), ...headers });
  const r = await (method === 'GET' ? GET : POST)(new Request(`${ORIGIN}/api/${path}`, { method, headers: h, body: body ? JSON.stringify(body) : undefined }));
  return { status: r.status, body: await r.json().catch(() => null) };
};
const run = async (source) => (await call(`sync?source=${source}`, 'POST')).body.results[0];
const sent = () => mockState.indexnowCalls.at(-1)?.urlList.map((u) => u.replace(S, '')).sort();

before(async () => {
  const { db, ensureSchema } = await import('../lib/db.js');
  sql = db();
  await sql`DROP SCHEMA public CASCADE`; await sql`CREATE SCHEMA public`;
  await ensureSchema();
  const { POST } = await import('../api/router.js');
  const res = await POST(new Request(`${ORIGIN}/api/auth/login`, { method: 'POST', headers: { origin: ORIGIN, 'x-forwarded-for': '192.0.2.45' }, body: JSON.stringify({ username: 'admin', password: 'correct-horse-battery' }) }));
  cookie = res.headers.get('set-cookie').split(';')[0]; csrf = (await res.json()).csrf;
});
after(async () => { await sql.end(); });

test('before any crawl there is nothing to send', async () => {
  const r = await run('indexnow');
  assert.equal(r.status, 'warning'); assert.match(r.detail, /run the site crawl first/);
  assert.equal(mockState.indexnowCalls.length, 0);
});

test('first run sends every indexable page with the key; noindex, canonical-elsewhere and redirects are left out', async () => {
  assert.equal((await run('crawl')).status, 'ok');
  const r = await run('indexnow');
  assert.equal(r.status, 'ok', r.detail);
  const body = mockState.indexnowCalls.at(-1);
  assert.equal(body.host, 'cloudopsdesk.in');
  assert.equal(body.key, '81044102e012914c7eb2aaac9703caf4');
  assert.equal(body.keyLocation, `${S}/81044102e012914c7eb2aaac9703caf4.txt`);
  const list = sent();
  assert.ok(list.includes('/') && list.includes('/job-support'), list.join(','));
  for (const p of ['/careers', '/salesforce-job-support', '/old-page', '/extra']) assert.ok(!list.includes(p), `${p} must not be sent`);
  assert.match(r.detail, new RegExp(`^${list.length} pages? sent \\(${list.length} new, 0 changed\\)`));
});

test('unchanged pages are not sent again, even when build asset names change', async () => {
  const before = mockState.indexnowCalls.length;
  const home = SITE_PAGES[`${S}/`].body;
  SITE_PAGES[`${S}/`].body = home.replace('</head>', '<script type="module" src="/assets/index-NEWHASH.js"></script><link rel="stylesheet" href="/assets/index-NEWHASH.css"></head>');
  try {
    await run('crawl');
    const r = await run('indexnow');
    assert.equal(r.status, 'ok'); assert.match(r.detail, /^nothing new or changed/);
    assert.equal(mockState.indexnowCalls.length, before);
  } finally { SITE_PAGES[`${S}/`].body = home; }
});

test('a page whose text changes is sent on its own', async () => {
  const home = SITE_PAGES[`${S}/`].body;
  SITE_PAGES[`${S}/`].body = home.replace('<h1>', '<p>New section about Kubernetes job support.</p><h1>');
  try {
    await run('crawl');
    const r = await run('indexnow');
    assert.equal(r.status, 'ok', r.detail);
    assert.deepEqual(sent(), ['/']);
    assert.match(r.detail, /^1 page sent \(0 new, 1 changed\)/);
  } finally { SITE_PAGES[`${S}/`].body = home; }
});

test('a refused submission records nothing, so the next run sends the pages again', async () => {
  const home = SITE_PAGES[`${S}/`].body;
  SITE_PAGES[`${S}/`].body = home.replace('<h1>', '<p>Another change.</p><h1>');
  try {
    await run('crawl');
    mockState.indexnowStatus = 403;
    const bad = await run('indexnow');
    assert.equal(bad.status, 'error'); assert.match(bad.detail || bad.error, /403 \(key not valid\)/);
    mockState.indexnowStatus = 202;
    const ok = await run('indexnow');
    assert.equal(ok.status, 'ok'); assert.deepEqual(sent(), ['/']); assert.match(ok.detail, /IndexNow 202/);
  } finally { SITE_PAGES[`${S}/`].body = home; mockState.indexnowStatus = 200; }
});

test('a missing key file stops the run before anything is sent', async () => {
  const home = SITE_PAGES[`${S}/`].body;
  SITE_PAGES[`${S}/`].body = home.replace('<h1>', '<p>Third change.</p><h1>');
  try {
    await run('crawl');
    mockState.indexnowKeyMissing = true;
    const before = mockState.indexnowCalls.length;
    const r = await run('indexnow');
    assert.equal(r.status, 'error'); assert.match(r.detail || r.error, /key file .* is not live/);
    assert.equal(mockState.indexnowCalls.length, before);
  } finally { SITE_PAGES[`${S}/`].body = home; mockState.indexnowKeyMissing = false; }
});
