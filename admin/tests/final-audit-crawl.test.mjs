// Regression tests for the crawler findings of docs/audit/final-audit-2026-12-19 (CR-01..CR-13, SYNC-03, SYNC-05).
// Runs the real crawl.js against the fake site in mocks.mjs; nothing leaves the machine.
import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { installMocks, mockState, SITE_PAGES } from './mocks.mjs';

installMocks();
const S = 'https://cloudopsdesk.in';
let sql, crawl;
const ORIGINAL = { ...SITE_PAGES };
const timeout = () => Promise.reject(Object.assign(new Error('The operation was aborted due to timeout'), { name: 'TimeoutError' }));
const withFetch = async (fail, fn) => {
  const real = globalThis.fetch;
  globalThis.fetch = async (url, opt) => (fail(String(url), opt) ? timeout() : real(url, opt));
  try { return await fn(); } finally { globalThis.fetch = real; }
};
const issues = async () => sql`SELECT key, rule, url, detail, status FROM audit_issues`;
const openRule = (list, rule, path) => list.find((i) => i.rule === rule && i.url === `${S}${path}` && i.status === 'open');
const urlset = (entries) => `<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries.map((e) => (typeof e === 'string' ? `<url><loc>${e}</loc></url>` : `<url><loc>${e.loc}</loc>${e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : ''}</url>`)).join('')}</urlset>`;
const page = ({ title, canonical, links = [], extra = '', head = '' }) => `<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width">
<title>${title}</title><meta name="description" content="${'A description that is long enough to pass the length check for this page. '.repeat(1)}">
<link rel="canonical" href="${canonical}"><meta property="og:image" content="${S}/og.png">${head}
<script type="application/ld+json">{"@type":"WebPage"}</script></head><body><main><h1>${title}</h1><p>${'word '.repeat(350)}</p>
${links.map((l) => `<a href="${l}">x</a>`).join(' ')}${extra}</main></body></html>`;

before(async () => {
  const { db, ensureSchema } = await import('../lib/db.js');
  sql = db();
  await sql`DROP SCHEMA public CASCADE`; await sql`CREATE SCHEMA public`;
  await ensureSchema();
  crawl = (await import('../lib/sources/crawl.js')).syncCrawl;
});
beforeEach(async () => {
  await sql`TRUNCATE crawl_pages, audit_issues, crawl_runs`;
  for (const k of Object.keys(SITE_PAGES)) delete SITE_PAGES[k];
  Object.assign(SITE_PAGES, ORIGINAL);
  mockState.sitemap = null; mockState.external = {}; mockState.externalCalls = [];
});
after(async () => { mockState.sitemap = null; await sql.end(); });

test('CR-01: a timed-out page creates no broken links or orphans and keeps inlinks', async () => {
  await crawl();
  const inlinksBefore = (await sql`SELECT inlinks FROM crawl_pages WHERE url = ${`${S}/job-support`}`)[0].inlinks;
  assert.equal(inlinksBefore, 1);
  const r = await withFetch((u) => u === `${S}/`, () => crawl());
  const all = await issues();
  assert.ok(openRule(all, 'fetch_failed', '/'));
  assert.ok(!all.some((i) => i.rule === 'broken_link' && /undefined|\/ →/.test(i.detail || '') && i.status === 'open' && i.detail.startsWith(`${S}/ `)), 'no broken link to the failed page');
  assert.ok(!all.some((i) => i.rule === 'broken_link' && i.url !== `${S}/` && i.status === 'open'), 'pages linking to / get no broken_link');
  assert.ok(!openRule(all, 'orphan', '/job-support'), 'not an orphan: its only linker failed');
  assert.equal((await sql`SELECT inlinks FROM crawl_pages WHERE url = ${`${S}/job-support`}`)[0].inlinks, 1, 'inlinks not overwritten');
  assert.match(r.detail, /1 could not be fetched/);
  assert.match(r.detail, /site-wide checks .* skipped/);
  assert.equal((await sql`SELECT status FROM crawl_runs ORDER BY id DESC LIMIT 1`)[0].status, 'partial');
});

test('CR-01: an internal link target that does not answer is "not checked": no issue, existing issue stays open', async () => {
  await crawl();
  const broken = (await issues()).find((i) => i.rule === 'broken_link' && i.detail.includes('/missing'));
  assert.equal(broken.status, 'open');
  await withFetch((u) => u === `${S}/missing`, () => crawl());
  assert.equal((await sql`SELECT status FROM audit_issues WHERE key = ${broken.key}`)[0].status, 'open', 'not resolved: target unverified');
});

test('CR-02: a failed partner keeps duplicate issues open; site rules are not resolved by a partial crawl', async () => {
  await crawl();
  let all = await issues();
  assert.ok(openRule(all, 'title_duplicate', '/') && openRule(all, 'title_duplicate', '/salesforce-job-support'));
  assert.ok(openRule(all, 'orphan', '/salesforce-job-support'));
  await withFetch((u) => u === `${S}/salesforce-job-support`, () => crawl());
  all = await issues();
  assert.ok(openRule(all, 'title_duplicate', '/'), 'still open');
  assert.ok(openRule(all, 'title_duplicate', '/salesforce-job-support'), 'still open');
  assert.ok(openRule(all, 'orphan', '/salesforce-job-support'), 'still open');
});

test('CR-02/SYNC-03: an empty, non-200 or non-XML sitemap aborts without deleting pages or resolving issues', async () => {
  await crawl();
  const pagesBefore = (await sql`SELECT count(*)::int AS n FROM crawl_pages`)[0].n;
  const openBefore = (await sql`SELECT count(*)::int AS n FROM audit_issues WHERE status = 'open'`)[0].n;
  assert.equal(pagesBefore, 3);
  for (const sm of ['<?xml version="1.0"?><urlset></urlset>', { status: 503 }, '<!doctype html><html><body><div id="root"></div></body></html>', urlset(['https://other.example/a'])]) {
    mockState.sitemap = sm;
    await assert.rejects(crawl(), /Sitemap could not be read/);
  }
  mockState.sitemap = null;
  assert.equal((await sql`SELECT count(*)::int AS n FROM crawl_pages`)[0].n, pagesBefore);
  assert.equal((await sql`SELECT count(*)::int AS n FROM audit_issues WHERE status = 'open'`)[0].n, openBefore);
  const runs = await sql`SELECT status, detail FROM crawl_runs WHERE status = 'error'`;
  assert.equal(runs.length, 4, 'each failed attempt is recorded');
});

test('SYNC-03/CR-10: robots.txt 5xx or no answer = unreachable: reported, robots_blocked neither raised nor resolved', async () => {
  await crawl();
  assert.ok(openRule(await issues(), 'robots_blocked', '/salesforce-job-support'));
  const robots = SITE_PAGES[`${S}/robots.txt`];
  SITE_PAGES[`${S}/robots.txt`] = { status: 503, body: 'down', type: 'text/plain' };
  const r = await crawl();
  let all = await issues();
  assert.ok(openRule(all, 'robots_blocked', '/salesforce-job-support'), 'not resolved');
  assert.ok(all.find((i) => i.rule === 'robots_unreachable' && i.status === 'open' && /503/.test(i.detail)));
  assert.match(r.detail, /robots\.txt unreachable \(HTTP 503\)/);
  await withFetch((u) => u.endsWith('/robots.txt'), () => crawl());
  assert.ok(openRule(await issues(), 'robots_blocked', '/salesforce-job-support'), 'timeout: still not resolved');
  // 404 = no robots.txt = everything allowed (RFC 9309): now it is resolved, and so is the unreachable issue.
  delete SITE_PAGES[`${S}/robots.txt`];
  await crawl();
  all = await issues();
  assert.equal(all.find((i) => i.rule === 'robots_blocked').status, 'resolved');
  assert.equal(all.find((i) => i.rule === 'robots_unreachable').status, 'resolved');
  SITE_PAGES[`${S}/robots.txt`] = robots;
});

test('CR-03: a 100-page crawl writes in a few statements (DB phase well under a couple of seconds)', async () => {
  const urls = [`${S}/`];
  for (let i = 0; i < 99; i++) urls.push(`${S}/p${i}`);
  SITE_PAGES[`${S}/`] = { body: page({ title: 'Home page of the fake site for the timing test', canonical: `${S}/`, links: urls.slice(1).map((u) => new URL(u).pathname) }) };
  for (let i = 0; i < 99; i++) SITE_PAGES[urls[i + 1]] = { body: page({ title: `Fake page number ${i} with a unique title here`, canonical: urls[i + 1], links: ['/', '/nope'] }) };
  mockState.sitemap = urlset(urls);
  const r = await crawl();
  assert.equal(r.rows, 100);
  assert.equal((await sql`SELECT count(*)::int AS n FROM crawl_pages`)[0].n, 100);
  assert.equal((await sql`SELECT count(*)::int AS n FROM audit_issues WHERE rule = 'broken_link' AND status = 'open'`)[0].n, 99);
  assert.ok(r.timing.dbMs < 2000, `DB phase took ${r.timing.dbMs} ms`);
  // Second run: same data, everything an update.
  const r2 = await crawl();
  assert.ok(r2.timing.dbMs < 2000, `DB phase took ${r2.timing.dbMs} ms`);
});

test('CR-04: the exact sitemap URL is fetched; a slash URL that redirects is flagged; a slash-style site is clean', async () => {
  SITE_PAGES[`${S}/blog`] = { body: page({ title: 'The blog of the fake site, all posts listed', canonical: `${S}/blog`, links: ['/'] }) };
  SITE_PAGES[`${S}/blog/`] = { status: 308, location: '/blog' };
  SITE_PAGES[`${S}/c/`] = { body: page({ title: 'A slash-style page that links to itself fine', canonical: `${S}/c/`, links: ['/', '/c/'] }) };
  SITE_PAGES[`${S}/c`] = { status: 308, location: '/c/' };
  SITE_PAGES[`${S}/`] = { body: page({ title: 'Home page of the fake site for slash tests', canonical: `${S}/`, links: ['/c/', '/blog'] }) };
  mockState.sitemap = urlset([`${S}/`, `${S}/blog/`, `${S}/c/`]);
  await crawl();
  const all = await issues();
  const red = openRule(all, 'redirect_in_sitemap', '/blog');
  assert.ok(red, 'sitemap /blog/ redirects');
  assert.match(red.detail, /\/blog\/: 308 → https:\/\/cloudopsdesk\.in\/blog$/);
  assert.ok(!openRule(all, 'redirect_in_sitemap', '/c'), 'slash-style URL fetched exactly: no false redirect');
  assert.ok(!openRule(all, 'canonical_other', '/c'));
  assert.ok(!all.some((i) => i.rule === 'link_to_redirect' && i.status === 'open'), 'links to /c/ do not go through a redirect');
  const c = (await sql`SELECT url, fetch_url, status FROM crawl_pages WHERE url = ${`${S}/c`}`)[0];
  assert.deepEqual([c.fetch_url, c.status], [`${S}/c/`, 200]);
});

test('CR-06: external images and links are checked (HEAD, GET fallback) and reported as warnings; unverifiable ones are not', async () => {
  const img = 'https://cdn.jsdelivr.net/gh/devicons/aws.svg';
  const ok = 'https://docs.example.org/ok', gone = 'https://docs.example.org/gone', headless = 'https://docs.example.org/head-405';
  const li = 'https://www.linkedin.com/company/cloudopsdesk', dead = 'https://ext.example.com/dns', slow = 'https://ext.example.com/slow';
  Object.assign(mockState.external, { [img]: 403, [gone]: 404, [headless]: { head: 405, get: 200 }, [li]: 999, [dead]: 'error', [slow]: 'timeout' });
  SITE_PAGES[`${S}/`] = { body: page({ title: 'Home page of the fake site with external links', canonical: `${S}/`, links: ['/job-support', ok, gone, headless, li, dead, slow], extra: `<img src="${img}" alt="AWS" width="1" height="1">` }) };
  const r = await crawl();
  let all = await issues();
  const eimg = all.find((i) => i.rule === 'external_image_broken');
  assert.ok(eimg && eimg.status === 'open' && /403/.test(eimg.detail) && eimg.url === `${S}/`);
  const el = all.filter((i) => i.rule === 'external_link_broken' && i.status === 'open').map((i) => i.detail).sort();
  assert.equal(el.length, 2, el.join('\n'));
  assert.ok(el.some((d) => d.includes(gone) && d.includes('404')));
  assert.ok(el.some((d) => d.includes(dead) && d.includes('ENOTFOUND')));
  assert.ok(mockState.externalCalls.includes(`GET ${headless}`), 'GET fallback after a 405 HEAD');
  assert.match(r.detail, /7 of 7 external links and images checked \(3 broken, 2 could not be verified\)/);
  // Only checked targets resolve: the timed-out link's issue (seeded open) stays open; external fixes never touch internal issues.
  const { createHash } = await import('node:crypto');
  const slowKey = createHash('sha1').update(`external_link_broken|${S}/|${slow}`).digest('hex');
  await sql`INSERT INTO audit_issues (key, rule, severity, url, detail) VALUES (${slowKey}, 'external_link_broken', 'warning', ${`${S}/`}, 'old')`;
  const brokenInternal = all.find((i) => i.rule === 'broken_link' && i.status === 'open');
  mockState.external[gone] = 200; mockState.external[img] = 200;
  await crawl();
  all = await issues();
  assert.equal(all.find((i) => i.key === slowKey).status, 'open');
  assert.equal(all.find((i) => i.rule === 'external_image_broken').status, 'resolved');
  assert.equal(all.find((i) => i.rule === 'external_link_broken' && i.detail.includes(gone)).status, 'resolved');
  if (brokenInternal) assert.equal(all.find((i) => i.key === brokenInternal.key).status, brokenInternal.status);
});

test('CR-07: robots "none" is noindex; a bot-scoped X-Robots-Tag only counts for Googlebot', async () => {
  const { googleNoindex } = await import('../lib/sources/crawl.js');
  const cases = [
    [['none', null], true], [['noindex, follow', null], true], [['index, follow', null], false], [['NoIndex', null], true],
    [[null, 'noindex'], true], [[null, 'bingbot: noindex'], false], [[null, 'googlebot: noindex'], true], [[null, 'otherbot: noindex, nofollow'], false],
    [[null, 'bingbot: noindex, googlebot: none'], true], [[null, 'max-snippet: 20, noindex'], true], [[null, 'unavailable_after: 2030-01-01'], false],
    [['nofollow', 'bingbot: none'], false],
  ];
  for (const [[meta, x], want] of cases) assert.equal(googleNoindex(meta, x), want, `${meta} | ${x}`);
});

test('CR-08: all titles, descriptions and canonicals are read; unquoted JSON-LD type; no H1 inside <noscript>', async () => {
  const { parsePage } = await import('../lib/sources/crawl.js');
  const p = parsePage(`<html lang=en><head><title>One</title><title>Two</title><meta name="description" content=""><meta name="description" content="Real description">
    <link rel="canonical" href="${S}/a"><link rel="canonical" href="${S}/b"><script type=application/ld+json>{"@type":"FAQPage"}</script></head>
    <body><svg><title>icon</title></svg><noscript><h1>Enable JS</h1></noscript><template><h1>t</h1></template><h1>Real</h1></body></html>`, `${S}/a`);
  assert.equal(p.title_count, 2);
  assert.equal(p.title, 'One');
  assert.equal(p.desc_count, 2);
  assert.equal(p.description, 'Real description', 'an empty first description does not hide the second');
  assert.equal(p.canonical_count, 2);
  assert.deepEqual(p.schema_types, ['FAQPage']);
  assert.equal(p.h1_count, 1);
  assert.equal(p.lang, 'en');
  const bad = parsePage('<script type=application/ld+json>{oops</script>', `${S}/x`);
  assert.equal(bad.schema_errors, 1);
  // End to end: the rules fire.
  SITE_PAGES[`${S}/`] = { body: page({ title: 'Home page of the fake site with two canonical tags', canonical: `${S}/`, links: ['/job-support'], head: `<link rel="canonical" href="${S}/other"><title>Second title here</title><meta name="description" content="x">` }) };
  await crawl();
  const all = await issues();
  assert.match(openRule(all, 'canonical_multiple', '/').detail, /different URLs/);
  assert.ok(openRule(all, 'title_multiple', '/'));
  assert.ok(openRule(all, 'desc_multiple', '/'));
});

test('CR-09: www and http sitemap URLs are kept (one key per page, shared with URL Inspection); other hosts are reported', async () => {
  const { urlKey, sitemapUrls } = await import('../lib/sources/inspection.js');
  for (const v of [`${S}/d`, `${S}/d/`, 'https://www.cloudopsdesk.in/d', 'http://cloudopsdesk.in/d#x', 'HTTPS://CloudOpsDesk.in/d']) assert.equal(urlKey(v), `${S}/d`, v);
  assert.equal(urlKey(`${S}/`), `${S}/`);
  assert.equal(urlKey('https://other.example/d'), 'https://other.example/d');
  SITE_PAGES[`${S}/d`] = { body: page({ title: 'Page D of the fake site, reached via www', canonical: `${S}/d`, links: ['/'] }) };
  mockState.sitemap = urlset([`${S}/`, 'https://www.cloudopsdesk.in/d', 'https://elsewhere.example/x']);
  assert.deepEqual(await sitemapUrls(), [`${S}/`, 'https://www.cloudopsdesk.in/d']);
  await crawl();
  const all = await issues();
  assert.match(openRule(all, 'redirect_in_sitemap', '/d').detail, /www\.cloudopsdesk\.in\/d: 308 → https:\/\/cloudopsdesk\.in\/d/);
  assert.ok(all.find((i) => i.rule === 'sitemap_foreign_url' && i.url === 'https://elsewhere.example/x' && i.status === 'open'));
  // URL Inspection stores the same key, so the Indexing view has one row for the page.
  const { syncInspection } = await import('../lib/sources/inspection.js');
  await sql`TRUNCATE url_inspections`;
  await syncInspection({ deadline: Date.now() + 20_000 });
  const rows = (await sql`SELECT url FROM url_inspections ORDER BY url`).map((r) => r.url);
  assert.deepEqual(rows, [`${S}/`, `${S}/d`]);
  const pages = (await sql`SELECT url FROM crawl_pages ORDER BY url`).map((r) => r.url);
  assert.deepEqual(pages, rows);
});

test('CR-11: sitemap lastmod in the future and one date for most pages are notices', async () => {
  const urls = [`${S}/`, `${S}/job-support`, `${S}/salesforce-job-support`];
  for (let i = 0; i < 9; i++) { urls.push(`${S}/l${i}`); SITE_PAGES[`${S}/l${i}`] = { body: page({ title: `Lastmod test page number ${i} of the fake site`, canonical: `${S}/l${i}`, links: ['/'] }) }; }
  mockState.sitemap = urlset(urls.map((loc, i) => ({ loc, lastmod: i === 0 ? '2099-01-01' : '2026-12-19' })));
  await crawl();
  const all = await issues();
  assert.ok(openRule(all, 'sitemap_lastmod_future', '/'));
  assert.match(all.find((i) => i.rule === 'sitemap_lastmod_same').detail, /11 of 12 pages have lastmod 2026-12-19/);
  // Real per-page dates: both resolve.
  mockState.sitemap = urlset(urls.map((loc, i) => ({ loc, lastmod: `2026-11-${String(i + 1).padStart(2, '0')}` })));
  await crawl();
  const after = await issues();
  assert.equal(after.find((i) => i.rule === 'sitemap_lastmod_same').status, 'resolved');
  assert.equal(after.find((i) => i.rule === 'sitemap_lastmod_future').status, 'resolved');
});

test('CR-13: the audit API returns the columns the rules use', async () => {
  await crawl();
  const { audit } = await import('../lib/queries.js');
  const a = await audit();
  const home = a.pages.find((p) => p.url === `${S}/`);
  for (const k of ['og_image', 'lang', 'viewport', 'images_no_size', 'bytes', 'x_robots', 'external_links', 'external_images', 'schema_errors', 'fetch_url', 'title_count', 'desc_count', 'canonical_count', 'lastmod']) assert.ok(k in home, k);
  assert.equal(home.og_image, true); assert.equal(home.lang, 'en'); assert.equal(home.viewport, true);
  assert.ok(home.bytes > 0);
});

test('SYNC-05: robots.txt matching, table-driven (RFC 9309)', async () => {
  const { robotsRules, blockedBy } = await import('../lib/sources/crawl.js');
  const u = (p) => `${S}${p}`;
  const table = [
    // [robots.txt, path, expected blocking rule or null]
    ['User-agent: *\nDisallow: /a$b\n', '/a$b', '/a$b'], // "$" mid-path is a literal
    ['User-agent: *\nDisallow: /a$b\n', '/a', null],
    ['User-agent: *\nDisallow: /a$\n', '/a', '/a$'], // "$" at the end anchors
    ['User-agent: *\nDisallow: /a$\n', '/ab', null],
    ['User-agent: *\nDisallow: /café\n', '/caf%C3%A9', '/café'], // non-ASCII rule vs percent-encoded URL
    ['User-agent: *\nDisallow: /caf%c3%a9\n', '/café', '/caf%c3%a9'], // lower-case hex
    ['User-agent: *\nDisallow: /%7Euser\n', '/~user/x', '/%7Euser'], // encoded unreserved char
    ['User-agent: *\nDisallow: /a%2Fb\n', '/a/b', null], // encoded "/" (reserved) stays distinct
    ['User-agent: *\nDisallow: /\nAllow: /blog\n', '/blog/post', null],
    ['User-agent: *\nDisallow: /*.pdf$\n', '/x.pdf', '/*.pdf$'],
    ['User-agent: *\nDisallow: /*.pdf$\n', '/x.pdfa', null],
    ['\uFEFFUser-agent: *\nDisallow: /p\n', '/p', '/p'],
    ['User-agent: *\nDisallow: /p\nAllow: /p\n', '/p', null],
  ];
  for (const [txt, path, want] of table) assert.equal(blockedBy(u(path), robotsRules(txt)), want, `${JSON.stringify(txt)} ${path}`);
});
