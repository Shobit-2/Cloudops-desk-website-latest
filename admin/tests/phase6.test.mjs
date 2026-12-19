// Phase 6: Bing Webmaster Tools (free) and competitor sitemaps, including SSRF protection on competitor fetches.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import zlib from 'node:zlib';
import { installMocks, mockState } from './mocks.mjs';

installMocks();
const ORIGIN = 'https://admin.cloudopsdesk.in';
let sql, cookie, csrf;
const call = async (path, method = 'GET', body, { auth = true } = {}) => {
  const { GET, POST } = await import('../api/router.js');
  const h = new Headers({ origin: ORIGIN, 'x-forwarded-for': '192.0.2.62', ...(auth ? { cookie, 'x-csrf-token': csrf } : {}) });
  const r = await (method === 'GET' ? GET : POST)(new Request(`${ORIGIN}/api/${path}`, { method, headers: h, body: body ? JSON.stringify(body) : undefined }));
  return { status: r.status, body: await r.json().catch(() => null) };
};
const urlset = (urls) => `<?xml version="1.0"?><urlset>${urls.map(([u, m]) => `<url><loc>${u}</loc>${m ? `<lastmod>${m}</lastmod>` : ''}</url>`).join('')}</urlset>`;

before(async () => {
  const { db, ensureSchema } = await import('../lib/db.js');
  sql = db();
  await sql`DROP SCHEMA public CASCADE`; await sql`CREATE SCHEMA public`;
  await ensureSchema();
  const { POST } = await import('../api/router.js');
  const res = await POST(new Request(`${ORIGIN}/api/auth/login`, { method: 'POST', headers: { origin: ORIGIN, 'x-forwarded-for': '192.0.2.62' }, body: JSON.stringify({ username: 'admin', password: 'correct-horse-battery' }) }));
  cookie = res.headers.get('set-cookie').split(';')[0]; csrf = (await res.json()).csrf;
  const { setResolverForTests } = await import('../lib/competitors.js');
  setResolverForTests(async (h) => [{ address: h.startsWith('internal.') ? '10.0.0.5' : h.startsWith('meta.') ? '169.254.169.254' : '93.184.216.34', family: 4 }]);
});
after(async () => { delete process.env.BING_WEBMASTER_API_KEY; await sql.end(); });

test('Phase 6 endpoints need a session', async () => {
  for (const p of ['data/bing', 'data/bing?view=links', 'data/competitors']) assert.equal((await call(p, 'GET', null, { auth: false })).status, 401);
  assert.equal((await call('data/competitors', 'POST', { action: 'check' }, { auth: false })).status, 401);
});

test('Bing: skipped without a key; actual figures stored; a bad key is a permission error without leaking the key', async () => {
  const { runSource } = await import('../lib/sync.js');
  const { bingDate } = await import('../lib/sources/bing.js');
  assert.equal(bingDate('/Date(1316156400000-0700)/'), '2011-09-16');
  assert.equal(bingDate('/Date(1316156400000)/'), '2011-09-16');
  assert.equal(bingDate('junk'), null);
  delete process.env.BING_WEBMASTER_API_KEY;
  assert.equal((await runSource('bing', 'test', Date.now() + 50_000)).status, 'skipped');
  assert.equal((await call('data/bing')).body.configured, false);

  process.env.BING_WEBMASTER_API_KEY = 'bing-secret-key-123';
  const r = await runSource('bing', 'test', Date.now() + 50_000);
  assert.equal(r.status, 'ok', r.detail);
  const b = (await call('data/bing?days=28')).body;
  assert.equal(b.configured, true);
  const [t] = await sql`SELECT sum(impressions)::int AS i, sum(clicks)::int AS c FROM bing_site_daily WHERE date BETWEEN ${b.window.start} AND ${b.window.end}`;
  assert.equal(b.current.impressions, t.i); assert.equal(b.current.clicks, t.c);
  assert.equal(b.series.length, 28);
  const q = b.queries.find((x) => x.key === 'devops job support');
  assert.ok(q.impressions > 0 && q.position === 5);
  assert.equal(b.queries.find((x) => x.key === 'cloudopsdesk').clicks, b.queries.find((x) => x.key === 'cloudopsdesk').clicks);
  assert.ok(b.latestCrawl.in_index === 80);
  assert.ok(/8 of 8 search rows stored \(weeks \d{4}-\d\d-\d\d to /.test(r.detail), r.detail);
  // Live bug (19 Dec 2026): weekly rows dated after the last daily total were stored but never shown.
  mockState.bingWeekAhead = true;
  try {
    await sql`DELETE FROM bing_query_stats`; await sql`DELETE FROM bing_page_stats`;
    assert.equal((await runSource('bing', 'test', Date.now() + 50_000)).status, 'ok');
    const ahead = (await call('data/bing?days=7')).body;
    assert.ok(ahead.queriesRange.end > ahead.window.end, 'the weekly rows are dated after the daily window');
    assert.deepEqual(ahead.queries.map((x) => x.key).sort(), ['cloudopsdesk', 'devops job support']);
    assert.equal(ahead.pages.length, 2);
  } finally { mockState.bingWeekAhead = false; }
  const l = (await call('data/bing?view=links')).body;
  assert.equal(l.linkedPages, 3, 'both pages of GetLinkCounts read');
  assert.equal(l.total, 11);
  assert.ok(mockState.bingCalls.filter((m) => m === 'GetLinkCounts').length >= 2);

  mockState.bingBadKey = true;
  try {
    const bad = await runSource('bing', 'test', Date.now() + 50_000);
    assert.equal(bad.status, 'error');
    assert.match(bad.detail, /^\[permission\] Bing .*InvalidApiKey/);
    assert.ok(!bad.detail.includes('bing-secret-key-123'), 'key never in messages');
    const [run] = await sql`SELECT detail FROM sync_runs WHERE source = 'bing' ORDER BY id DESC LIMIT 1`;
    assert.ok(!run.detail.includes('bing-secret-key-123'));
  } finally { mockState.bingBadKey = false; }
  assert.equal((await call('data/bing?view=links')).body.linkedPages, 3, 'a failed run keeps the last good snapshot');
});

test('competitor input: domains only, public addresses only', async () => {
  const { cleanDomain, isPublicIp } = await import('../lib/competitors.js');
  assert.equal(cleanDomain('https://www.Example.com/path?x').domain, 'www.example.com');
  for (const bad of ['', '127.0.0.1', 'localhost', 'exa mple.com', 'http://[::1]/', 'x'.repeat(300) + '.com']) assert.ok(cleanDomain(bad).error, bad);
  for (const ip of ['10.1.2.3', '127.0.0.1', '169.254.169.254', '172.16.0.1', '192.168.1.1', '100.64.0.1', '0.0.0.0', '::1', 'fd00::1', 'fe80::1', '::ffff:10.0.0.1']) assert.equal(isPublicIp(ip), false, ip);
  for (const ip of ['93.184.216.34', '8.8.8.8', '2606:4700::1111']) assert.equal(isPublicIp(ip), true, ip);
  for (const competitor of [{ domain: '10.0.0.1' }, { domain: 'cloudopsdesk.in' }, { domain: 'www.cloudopsdesk.in' }, { domain: 'ok.example', name: 'x'.repeat(101) }]) {
    assert.equal((await call('data/competitors', 'POST', { action: 'create', competitor })).status, 400, JSON.stringify(competitor));
  }
});

test('competitor sitemaps: baseline, new pages, removed pages, failures and SSRF refusals', async () => {
  const A = 'https://rival.example';
  mockState.competitorSites['rival.example'] = {
    '/robots.txt': 'User-agent: *\nSitemap: https://rival.example/sitemap_index.xml\n',
    '/sitemap_index.xml': '<sitemapindex><sitemap><loc>https://rival.example/pages.xml</loc></sitemap><sitemap><loc>https://rival.example/blog.xml.gz</loc></sitemap><sitemap><loc>https://other.example/x.xml</loc></sitemap></sitemapindex>',
    '/pages.xml': urlset([[`${A}/`, '2026-12-01'], [`${A}/devops-support`, '2026-12-10'], ['https://elsewhere.example/x']]),
    '/blog.xml.gz': zlib.gzipSync(urlset([[`${A}/blog/k8s`, '2026-12-15T10:00:00+00:00']])),
  };
  const c = await call('data/competitors', 'POST', { action: 'create', competitor: { domain: 'https://rival.example/', name: 'Rival' } });
  assert.equal(c.status, 200);
  assert.equal((await call('data/competitors', 'POST', { action: 'create', competitor: { domain: 'rival.example' } })).status, 409);
  let run = (await call('data/competitors', 'POST', { action: 'check' })).body;
  assert.equal(run.status, 'ok', run.detail);
  let o = (await call('data/competitors')).body.competitors.find((x) => x.id === c.body.id);
  assert.equal(o.pages, 3, 'only pages on the competitor\'s own domain');
  assert.equal(o.new_pages, 0, 'the first check is the baseline, not "new"');
  assert.equal(o.last_error, null);
  const pages = (await call(`data/competitors?id=${c.body.id}`)).body.pages;
  assert.equal(pages[0].url, `${A}/blog/k8s`); assert.equal(pages[0].lastmod, '2026-12-15');

  // A day later: one page added, one removed.
  await sql`UPDATE competitors SET baseline_at = baseline_at - interval '1 day'`;
  await sql`UPDATE competitor_pages SET first_seen = first_seen - 1, last_seen = last_seen - 1`;
  mockState.competitorSites['rival.example']['/pages.xml'] = urlset([[`${A}/`], [`${A}/aws-support`, '2026-12-18']]);
  run = (await call('data/competitors', 'POST', { action: 'check' })).body;
  assert.match(run.detail, /1 new pages/);
  const all = (await call('data/competitors')).body;
  o = all.competitors.find((x) => x.id === c.body.id);
  assert.equal(o.new_pages, 1); assert.equal(o.removed, 1); assert.equal(o.pages, 3);
  assert.deepEqual(all.newPages.map((p) => p.url), [`${A}/aws-support`]);

  // A failed check records the error and does not make every page look removed.
  mockState.competitorSites['rival.example']['/robots.txt'] = 'User-agent: *\n';
  delete mockState.competitorSites['rival.example']['/sitemap_index.xml'];
  run = (await call('data/competitors', 'POST', { action: 'check' })).body;
  o = (await call('data/competitors')).body.competitors.find((x) => x.id === c.body.id);
  assert.match(o.last_error, /no pages found/);
  assert.equal(o.removed, 1, 'still measured against the last successful check');

  // SSRF: a domain resolving to a private address, and a redirect to the cloud metadata address, are refused.
  mockState.competitorSites['internal.example'] = { '/robots.txt': 'Sitemap: https://internal.example/s.xml', '/s.xml': urlset([['https://internal.example/a']]) };
  mockState.competitorSites['redir.example'] = { '/robots.txt': { status: 302, location: 'http://169.254.169.254/latest/meta-data/' }, '/sitemap.xml': { status: 302, location: 'https://meta.example/sitemap.xml' }, '/sitemap_index.xml': { status: 404 } };
  mockState.competitorSites['meta.example'] = { '/sitemap.xml': urlset([['https://meta.example/a']]) };
  const i = (await call('data/competitors', 'POST', { action: 'create', competitor: { domain: 'internal.example' } })).body.id;
  const r = (await call('data/competitors', 'POST', { action: 'create', competitor: { domain: 'redir.example' } })).body.id;
  await call('data/competitors', 'POST', { action: 'check' });
  const list = (await call('data/competitors')).body.competitors;
  assert.match(list.find((x) => x.id === i).last_error, /public address/);
  assert.match(list.find((x) => x.id === r).last_error, /no pages found/);
  assert.equal(list.find((x) => x.id === r).pages, 0);

  assert.equal((await call('data/competitors', 'POST', { action: 'delete', id: c.body.id })).status, 200);
  const [{ n }] = await sql`SELECT count(*)::int AS n FROM competitor_pages WHERE competitor_id = ${c.body.id}`;
  assert.equal(n, 0, 'pages deleted with the competitor');
});
