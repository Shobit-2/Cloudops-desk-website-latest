// Own crawler for the technical audit. Fetches every sitemap page at its exact sitemap URL (no redirects followed, so
// status codes are real), parses the prerendered HTML, checks internal and external links and images, reads
// robots.txt and the sitemap's lastmod values, and turns the findings into issues that persist across runs:
// new -> open, gone -> resolved, user can ignore. Only what this run actually checked can be resolved (audit COD-015,
// CR-01, CR-02): a fetch that failed or a target that could not be verified is "not checked", never "fixed".
import { plural } from '../text.js';
import crypto from 'node:crypto';
import { db } from '../db.js';
import { SITE, readSitemap, urlKey } from './inspection.js';

const UA = 'cloudopsdesk-admin-audit/1.0 (+https://admin.cloudopsdesk.in)';
const HOST = new URL(SITE).host;
const ROBOTS_URL = `${SITE}/robots.txt`;
const SITEMAP_URL = `${SITE}/sitemap.xml`;

// severity: error (hurts indexing or users), warning (likely costs rankings or clicks), notice (worth a look)
export const RULES = {
  http_error: { severity: 'error', title: 'Sitemap page returns an error', fix: 'Fix the page or remove it from the sitemap.' },
  fetch_failed: { severity: 'error', title: 'Page could not be fetched', fix: 'Check that the page loads; it may be timing out.' },
  redirect_in_sitemap: { severity: 'error', title: 'Sitemap URL redirects', fix: 'List the final URL in the sitemap instead.' },
  noindex: { severity: 'error', title: 'Sitemap page is set to noindex', fix: 'Remove noindex, or remove the page from the sitemap.' },
  robots_blocked: { severity: 'error', title: 'robots.txt blocks a sitemap page', fix: 'Remove the Disallow rule or the page from the sitemap.' },
  robots_unreachable: { severity: 'error', title: 'robots.txt could not be read', fix: 'Google treats a robots.txt that answers 5xx (or times out) as "disallow everything" and stops crawling. Make /robots.txt answer 200 (or 404 if you have none).' },
  sitemap_foreign_url: { severity: 'error', title: 'Sitemap lists a URL on another host', fix: 'List only URLs of this site (same host and protocol) in the sitemap.' },
  viewport_missing: { severity: 'error', title: 'No mobile viewport tag', fix: 'Add <meta name="viewport" content="width=device-width, initial-scale=1">.' },
  title_missing: { severity: 'error', title: 'Missing title', fix: 'Add a unique, descriptive <title>.' },
  broken_link: { severity: 'error', title: 'Broken internal link', fix: 'Point the link to a page that exists, or add a redirect.' },
  broken_image: { severity: 'error', title: 'Broken image', fix: 'Fix the image path or remove the image.' },
  schema_invalid: { severity: 'error', title: 'Structured data is not valid JSON', fix: 'Fix the JSON-LD block so it parses.' },
  canonical_other: { severity: 'warning', title: 'Canonical points to another URL', fix: 'If this page should rank, make the canonical point to itself.' },
  canonical_missing: { severity: 'warning', title: 'No canonical tag', fix: 'Add <link rel="canonical"> pointing to the page itself.' },
  canonical_multiple: { severity: 'warning', title: 'More than one canonical tag', fix: 'Keep exactly one <link rel="canonical">. Google ignores conflicting canonicals.' },
  title_long: { severity: 'warning', title: 'Title longer than 60 characters', fix: 'Shorten it so Google does not cut it off.' },
  title_duplicate: { severity: 'warning', title: 'Same title as other pages', fix: 'Give each page its own title.' },
  title_multiple: { severity: 'warning', title: 'More than one <title> tag', fix: 'Keep exactly one <title> in the <head>.' },
  desc_missing: { severity: 'warning', title: 'Missing meta description', fix: 'Add a 70–160 character description that matches the search intent.' },
  desc_duplicate: { severity: 'warning', title: 'Same meta description as other pages', fix: 'Write a unique description for each page.' },
  desc_multiple: { severity: 'warning', title: 'More than one meta description', fix: 'Keep exactly one <meta name="description">.' },
  h1_missing: { severity: 'warning', title: 'No H1 heading', fix: 'Add one H1 that states the page topic.' },
  img_no_alt: { severity: 'warning', title: 'Images without alt text', fix: 'Add alt text (or alt="" for decorative images).' },
  orphan: { severity: 'warning', title: 'No internal links point here', fix: 'Link to this page from related pages.' },
  external_image_broken: { severity: 'warning', title: 'Broken external image', fix: 'The image on another site does not load. Host the image on this site, or use a working (versioned) URL.' },
  external_link_broken: { severity: 'warning', title: 'Broken external link', fix: 'Update the link to a working page or remove it.' },
  title_short: { severity: 'notice', title: 'Title shorter than 30 characters', fix: 'Use the space to describe the page and its main search.' },
  desc_long: { severity: 'notice', title: 'Meta description longer than 160 characters', fix: 'Shorten it so it is not cut off.' },
  desc_short: { severity: 'notice', title: 'Meta description shorter than 70 characters', fix: 'Expand it to describe the page.' },
  h1_multiple: { severity: 'notice', title: 'More than one H1', fix: 'Keep one H1 and use H2 for sections.' },
  thin_content: { severity: 'notice', title: 'Fewer than 300 words', fix: 'Check whether the page answers the search fully.' },
  img_no_size: { severity: 'notice', title: 'Images without width and height', fix: 'Set width and height to avoid layout shift (CLS).' },
  link_to_redirect: { severity: 'notice', title: 'Internal link goes through a redirect', fix: 'Link straight to the final URL.' },
  schema_missing: { severity: 'notice', title: 'No structured data', fix: 'Add relevant JSON-LD (e.g. Service, Article, FAQPage) only if it matches visible content.' },
  og_image_missing: { severity: 'notice', title: 'No og:image for link previews', fix: 'Add an og:image so shares on LinkedIn and WhatsApp show a picture.' },
  lang_missing: { severity: 'notice', title: 'No lang attribute on <html>', fix: 'Add lang="en".' },
  slow_response: { severity: 'notice', title: 'Server response slower than 1.5 s', fix: 'Check caching for this page.' },
  not_in_sitemap: { severity: 'notice', title: 'Linked page missing from the sitemap', fix: 'Add it to the sitemap if it should be indexed.' },
  sitemap_lastmod_future: { severity: 'notice', title: 'Sitemap lastmod is in the future', fix: 'Set <lastmod> to the date the page content last changed.' },
  sitemap_lastmod_same: { severity: 'notice', title: 'Sitemap lastmod is the same date for most pages', fix: 'This is usually the build date, not when each page changed; Google then stops trusting lastmod. Use the real last-change date per page, or leave lastmod out.' },
};
const SITE_RULES = new Set(['title_duplicate', 'desc_duplicate', 'orphan', 'not_in_sitemap']);
const SITEMAP_RULES = new Set(['sitemap_foreign_url', 'sitemap_lastmod_future', 'sitemap_lastmod_same']);
const FETCH_RULES = new Set(['http_error', 'fetch_failed', 'redirect_in_sitemap']);

const decode = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&nbsp;/g, ' ');
const attrs = (tag) => {
  const out = {};
  for (const m of tag.matchAll(/([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/g)) out[m[1].toLowerCase()] = decode(m[3] ?? m[4] ?? m[5] ?? '');
  const bare = tag.replace(/"[^"]*"|'[^']*'/g, '""'); // so words inside attribute values are not read as attributes
  for (const m of bare.matchAll(/\s([a-zA-Z-]+)(?=[\s>/])(?!\s*=)/g)) if (!(m[1].toLowerCase() in out)) out[m[1].toLowerCase()] = '';
  return out;
};
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'gi'))].map((m) => attrs(m[0]));
const stripTags = (s) => decode(s.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

// Kept for callers that only need a matching key; see urlKey in inspection.js.
export const normalize = (href, base) => urlKey(href, base);
const exactUrl = (href, base) => { try { const x = new URL(href, base); if (!/^https?:$/.test(x.protocol)) return null; x.hash = ''; return x.toString(); } catch { return null; } };
const isInternal = (u) => { try { const h = new URL(u).host; return h === HOST || h === `www.${HOST}`; } catch { return false; } };

// Robots directives that apply to Google (audit CR-07). Meta: robots + googlebot. "none" = noindex, nofollow.
// X-Robots-Tag may name a crawler ("bingbot: noindex"): such directives apply only to that crawler.
const VALUE_DIRECTIVES = new Set(['max-snippet', 'max-image-preview', 'max-video-preview', 'unavailable_after', 'indexifembedded']);
export function googleNoindex(meta, xRobots) {
  const dirs = String(meta || '').split(',').map((d) => d.trim().toLowerCase());
  let agent = null;
  for (let part of String(xRobots || '').split(',')) {
    part = part.trim().toLowerCase();
    const m = part.match(/^([a-z0-9_-]+)\s*:\s*(.*)$/);
    if (m && !VALUE_DIRECTIVES.has(m[1])) { agent = m[1]; part = m[2].trim(); }
    if (agent === null || agent === 'googlebot') dirs.push(part);
  }
  return dirs.some((d) => d === 'noindex' || d === 'none');
}

export function parsePage(html, url) {
  const self = urlKey(url);
  // Comments, scripts, styles, inline SVG (its <title>), <template> and <noscript> are not part of what is read (CR-08).
  const doc = html.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<(script|style|noscript|svg|template)\b[\s\S]*?<\/\1>/gi, ' ');
  const metas = tags(doc, 'meta');
  const metaAll = (k, attr = 'name') => metas.filter((m) => (m[attr] || '').toLowerCase() === k).map((m) => m.content ?? '');
  const links = tags(doc, 'link');
  const titles = [...doc.matchAll(/<title[^>]*>([\s\S]*?)<\/title>/gi)].map((m) => stripTags(m[1]));
  const descs = metaAll('description');
  const canonicals = links.filter((l) => (l.rel || '').toLowerCase().split(/\s+/).includes('canonical')).map((l) => l.href || '');
  const h1s = [...doc.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => stripTags(m[1]));
  const body = doc.match(/<body[^>]*>([\s\S]*)<\/body>/i)?.[1] || doc;
  // The page's own content: <main> when the page has one, otherwise the body without the site header, menus and footer.
  // Words and "links in" are counted here, so the menu and footer (on every page) don't inflate them.
  const main = body.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? body.replace(/<(header|nav|footer)\b[\s\S]*?<\/\1>/gi, ' ');
  const text = stripTags(main);
  const internal = new Set(), external = new Set(); let externalCount = 0;
  const href = (a) => (a.href && !/^(mailto:|tel:|javascript:|#|sms:|whatsapp:)/i.test(a.href) ? exactUrl(a.href, url) : null);
  for (const a of tags(doc, 'a')) {
    const n = href(a);
    if (!n) continue;
    if (isInternal(n)) { if (urlKey(n) !== self) internal.add(n); } else { external.add(n); externalCount++; }
  }
  const contentLinks = new Set();
  for (const a of tags(main, 'a')) { const n = href(a); if (n && isInternal(n) && urlKey(n) !== self) contentLinks.add(n); }
  const imgs = tags(doc, 'img');
  const images = new Set(), externalImages = new Set();
  for (const i of imgs) {
    const n = i.src && !i.src.startsWith('data:') ? exactUrl(i.src, url) : null;
    if (n) (isInternal(n) ? images : externalImages).add(n);
  }
  const schemaTypes = new Set(); let schemaErrors = 0;
  // type may be unquoted (minifiers): <script type=application/ld+json>
  for (const m of html.replace(/<!--[\s\S]*?-->/g, ' ').matchAll(/<script\b[^>]*\btype\s*=\s*["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const walk = (o) => { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') { [].concat(o['@type'] || []).forEach((t) => schemaTypes.add(String(t))); if (o['@graph']) walk(o['@graph']); } };
      walk(JSON.parse(m[1]));
    } catch { schemaErrors++; }
  }
  return {
    title: titles.length ? titles[0] : null, title_count: titles.length,
    // An empty first description must not hide a real second one; both are flagged as multiple anyway.
    description: descs.length ? (descs.find((d) => d.trim()) ?? descs[0]) : null, desc_count: descs.length,
    canonical: canonicals[0] || null, canonical_count: canonicals.length, canonicals,
    robots: [...metaAll('robots'), ...metaAll('googlebot')].filter(Boolean).join(', ') || null,
    h1_count: h1s.length, h1: h1s[0] || null,
    words: text ? text.split(' ').length : 0,
    // What a search engine would see change: title, description, canonical, H1 and the main text. Build asset names
    // (which change on every deploy) are not part of it, so an unchanged page keeps its fingerprint.
    content_hash: crypto.createHash('sha1').update([titles[0] ?? '', descs[0] ?? '', canonicals[0] ?? '', h1s.join(' | '), text].join('\n')).digest('hex'),
    internal: [...internal], contentLinks: [...contentLinks], internal_links: internal.size, external_links: externalCount,
    externalUrls: [...external],
    images: imgs.length, images_no_alt: imgs.filter((i) => !('alt' in i)).length,
    images_no_size: imgs.filter((i) => !('width' in i && 'height' in i)).length, imageUrls: [...images],
    external_images: externalImages.size, externalImageUrls: [...externalImages],
    schema_types: [...schemaTypes], schema_errors: schemaErrors,
    og_image: metaAll('og:image', 'property').some(Boolean),
    lang: html.match(/<html\b[^>]*\blang\s*=\s*["']?([^"'\s>]+)/i)?.[1] || null,
    viewport: metaAll('viewport').length > 0,
  };
}

async function get(url, method = 'GET') {
  const t0 = Date.now();
  const r = await fetch(url, { method, redirect: 'manual', headers: { 'user-agent': UA }, signal: AbortSignal.timeout(15_000) });
  return { r, ms: Date.now() - t0 };
}

// robots.txt per RFC 9309 (audit COD-019): Googlebot obeys only its most specific group ("googlebot" if present,
// else "*"); within it the longest matching rule wins, Allow wins a tie, "*" matches anything and "$" anchors the end.
export function robotsRules(txt) {
  const groups = []; let cur = null, lastWasAgent = false;
  for (const raw of txt.replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const m = raw.replace(/#.*/, '').trim().match(/^([a-z-]+)\s*:\s*(.*)$/i);
    if (!m) continue;
    const [k, v] = [m[1].toLowerCase(), m[2].trim()];
    if (k === 'user-agent') {
      if (!lastWasAgent) { cur = { agents: [], rules: [] }; groups.push(cur); }
      cur.agents.push(v.toLowerCase());
      lastWasAgent = true;
    } else {
      lastWasAgent = false;
      if (cur && (k === 'allow' || k === 'disallow') && v) cur.rules.push({ allow: k === 'allow', path: v });
    }
  }
  const pick = (name) => groups.filter((g) => g.agents.includes(name)).flatMap((g) => g.rules);
  const own = pick('googlebot');
  return own.length || groups.some((g) => g.agents.includes('googlebot')) ? own : pick('*');
}
// RFC 9309 2.2.2: compare percent-encoded forms. Non-ASCII is encoded, %xx hex is upper-cased, and encoded
// unreserved characters are decoded, so "/café", "/caf%C3%A9" and "/caf%c3%a9" are the same path (SYNC-05).
const pctNorm = (s) => s
  .replace(/[^\x00-\x7F]+/g, (c) => encodeURIComponent(c))
  .replace(/%([0-9a-fA-F]{2})/g, (m, h) => { const ch = String.fromCharCode(parseInt(h, 16)); return /[A-Za-z0-9\-._~]/.test(ch) ? ch : `%${h.toUpperCase()}`; });
// "$" is an anchor only at the end of a rule; anywhere else it is a literal character (SYNC-05).
const ruleRegex = (path) => {
  const anchored = path.endsWith('$');
  const body = (anchored ? path.slice(0, -1) : path).replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*');
  return new RegExp(`^${body}${anchored ? '$' : ''}`);
};
export function blockedBy(url, rules) {
  const u = new URL(url);
  const p = pctNorm(u.pathname + u.search);
  let best = null;
  for (const r of rules) {
    const rp = pctNorm(r.path);
    if (!ruleRegex(rp).test(p)) continue;
    const len = rp.length;
    if (!best || len > best.len || (len === best.len && r.allow && !best.allow)) best = { ...r, len };
  }
  return best && !best.allow ? best.path : null;
}

const keyOf = (rule, url, part = '') => crypto.createHash('sha1').update(`${rule}|${url}|${part}`).digest('hex');

async function pool(items, n, deadline, fn) {
  const queue = [...items]; let done = 0;
  await Promise.all(Array.from({ length: n }, async () => {
    while (queue.length && Date.now() < deadline - 2000) { await fn(queue.shift()); done++; }
  }));
  return { done, left: queue.length };
}

// External links and images (CR-06): HEAD, falling back to GET; 8 s timeout; at most EXT_CAP per run, 2 at a time per
// host. Returns { status } | { status: null, error } (network error: broken) | { unknown } (not verifiable).
const EXT_CAP = 150;
const EXT_BUDGET_MS = 12_000;
async function checkExternal(url) {
  const opt = (method) => ({ method, redirect: 'follow', headers: { 'user-agent': UA, accept: '*/*' }, signal: AbortSignal.timeout(8_000) });
  let r;
  try { r = await fetch(url, opt('HEAD')); }
  catch (e) { if (e.name === 'TimeoutError') return { unknown: 'timed out after 8 s' }; }
  try {
    if (!r || r.status >= 400) { await r?.body?.cancel(); r = await fetch(url, opt('GET')); }
    await r.body?.cancel();
    return { status: r.status };
  } catch (e) {
    if (e.name === 'TimeoutError') return { unknown: 'timed out after 8 s' };
    return { status: null, error: e.cause?.code || e.message };
  }
}
// Answers that mean "this site refuses automated checks", not "broken". Images are rarely bot-protected, so a 401/403
// image is reported (the homepage's 403 CDN logo was a real defect).
const notVerifiable = (status, image) => status === 429 || status === 999 || (!image && (status === 401 || status === 403));
async function checkExternals(urls, deadline) {
  const out = new Map();
  const byHost = new Map();
  for (const u of urls) { const h = new URL(u).host; if (!byHost.has(h)) byHost.set(h, []); byHost.get(h).push(u); }
  await pool([...byHost.values()], 4, deadline, (list) => pool(list, 2, deadline, async (u) => out.set(u, await checkExternal(u))));
  return out;
}

const chunks = (arr, n) => Array.from({ length: Math.ceil(arr.length / n) }, (_, i) => arr.slice(i * n, i * n + n));

// Crawls the whole sitemap, or only `only` (single-page re-check). Returns { rows, detail, timing }.
export async function syncCrawl({ deadline = Date.now() + 50_000, only = null, trigger = 'cron' } = {}) {
  const sql = db();
  const t0 = Date.now();
  let sitemap;
  try { sitemap = await readSitemap(); }
  catch (e) {
    // An unreadable or empty sitemap is a failed run: nothing is deleted or resolved (CR-02, SYNC-03).
    const detail = `Sitemap could not be read: ${e.message}. Nothing was changed; the previous results are kept.`;
    await sql`INSERT INTO crawl_runs (trigger, scope, status, finished_at, pages, detail) VALUES (${trigger}, ${only ? 'page' : 'full'}, 'error', now(), 0, ${detail})`;
    throw new Error(detail);
  }
  const sitemapByKey = new Map(sitemap.pages.map((p) => [p.key, p]));
  let targets = sitemap.pages;
  if (only) {
    const t = sitemapByKey.get(urlKey(only));
    if (!t) throw new Error('Only sitemap pages can be re-checked.');
    targets = [t];
  }
  const [{ id: runId }] = await sql`INSERT INTO crawl_runs (trigger, scope) VALUES (${trigger}, ${only ? 'page' : 'full'}) RETURNING id`;
  const found = []; // { rule, url, detail, part }
  const add = (rule, url, detail = null, part = '') => found.push({ rule, url, detail, part });
  const unknown = new Set(); // issue keys this run could not evaluate (target not checked): never resolved

  // robots.txt (RFC 9309 2.3.1): 200 = rules; 4xx = no rules (everything allowed); 5xx, 429 or no answer = unreachable,
  // which Google treats as "disallow all". Then robots_blocked is not evaluated at all, and the condition is reported.
  let robots = [], robotsState = only ? 'skipped' : 'ok', robotsNote = null;
  if (!only) {
    try {
      const r = await fetch(ROBOTS_URL, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(10_000) });
      if (r.ok) robots = robotsRules(await r.text());
      else { await r.body?.cancel(); if (r.status >= 500 || r.status === 429) { robotsState = 'unreachable'; robotsNote = `HTTP ${r.status}`; } }
    } catch (e) { robotsState = 'unreachable'; robotsNote = e.name === 'TimeoutError' ? 'timed out after 10 s' : e.message; }
    if (robotsState === 'unreachable') add('robots_unreachable', ROBOTS_URL, `${robotsNote}: Google treats this as "disallow all"; robots.txt rules were not checked`);
  }

  const pages = new Map(); // page key -> row
  const crawled = await pool(targets, 6, deadline, async (t) => {
    const row = { url: t.key, fetch_url: t.loc, lastmod: t.lastmod, run_id: runId, in_sitemap: true, checked_at: new Date() };
    try {
      const { r, ms } = await get(t.loc); // the exact sitemap URL (CR-04)
      Object.assign(row, { status: r.status, ms, x_robots: r.headers.get('x-robots-tag') });
      if (r.status >= 300 && r.status < 400) row.redirect_to = exactUrl(r.headers.get('location') || '', t.loc);
      if (r.status === 200 && /html/i.test(r.headers.get('content-type') || 'text/html')) {
        const html = await r.text();
        row.bytes = Buffer.byteLength(html);
        const { internal, contentLinks, imageUrls, externalUrls, externalImageUrls, canonicals, ...cols } = parsePage(html, t.loc);
        Object.assign(row, cols, { links: internal, contentLinks, imageUrls, externalUrls, externalImageUrls, canonicals });
      } else await r.body?.cancel();
    } catch (e) { row.error = e.name === 'TimeoutError' ? 'timed out after 15 s' : e.message; }
    pages.set(t.key, row);
  });
  const fetched = (k) => { const p = pages.get(k); return Boolean(p && !p.error && p.status === 200 && p.title !== undefined); };
  const failed = [...pages.values()].filter((p) => p.error);

  // Per-page rules
  for (const p of pages.values()) {
    const u = p.url;
    if (p.error) { add('fetch_failed', u, p.error); continue; }
    if (p.status >= 400) { add('http_error', u, `HTTP ${p.status}`); continue; }
    if (p.status >= 300) { add('redirect_in_sitemap', u, `${p.fetch_url}: ${p.status} → ${p.redirect_to || '?'}`); continue; }
    if (!fetched(u)) continue;
    if (googleNoindex(p.robots, p.x_robots)) add('noindex', u, [p.robots, p.x_robots && `X-Robots-Tag: ${p.x_robots}`].filter(Boolean).join('; '));
    if (!p.viewport) add('viewport_missing', u);
    if (!p.title) add('title_missing', u);
    else if (p.title.length > 60) add('title_long', u, `${p.title.length} characters: ${p.title}`);
    else if (p.title.length < 30) add('title_short', u, `${p.title.length} characters: ${p.title}`);
    if (p.title_count > 1) add('title_multiple', u, `${p.title_count} <title> tags`);
    if (!p.description) add('desc_missing', u);
    else if (p.description.length > 160) add('desc_long', u, `${p.description.length} characters`);
    else if (p.description.length < 70) add('desc_short', u, `${p.description.length} characters`);
    if (p.desc_count > 1) add('desc_multiple', u, `${p.desc_count} description tags`);
    if (!p.canonical) add('canonical_missing', u);
    // Compared exactly with the URL that was fetched (audit COD-021, CR-04): www and trailing-slash variants differ.
    else if (exactUrl(p.canonical, p.fetch_url) !== p.fetch_url) add('canonical_other', u, `canonical: ${p.canonical}`);
    if (p.canonical_count > 1) {
      const distinct = new Set(p.canonicals.map((c) => exactUrl(c, p.fetch_url)));
      add('canonical_multiple', u, `${p.canonical_count} canonical tags${distinct.size > 1 ? ` pointing to different URLs (${[...distinct].join(', ')}); Google ignores them all` : ''}`);
    }
    if (p.h1_count === 0) add('h1_missing', u); else if (p.h1_count > 1) add('h1_multiple', u, `${p.h1_count} H1 headings`);
    if (p.words < 300) add('thin_content', u, `${plural(p.words, 'words')}`);
    if (p.images_no_alt) add('img_no_alt', u, `${p.images_no_alt} of ${p.images} images`);
    if (p.images_no_size) add('img_no_size', u, `${p.images_no_size} of ${p.images} images`);
    if (p.schema_errors) add('schema_invalid', u, `${p.schema_errors} JSON-LD block(s) do not parse`);
    else if (!p.schema_types.length) add('schema_missing', u);
    if (!p.og_image) add('og_image_missing', u);
    if (!p.lang) add('lang_missing', u);
    if (p.ms > 1500) add('slow_response', u, `${p.ms} ms`);
  }

  // Link and image targets (exact URLs). Sitemap pages already fetched are reused; a page whose own fetch failed is
  // "not checked" (CR-01): links to it are neither broken nor fine, and it is not fetched a second time.
  const linkTargets = new Map(), imageTargets = new Map(), extLinks = new Map(), extImages = new Map(); // target -> Set(source key)
  const collect = (map, list, src) => { for (const t of list || []) { if (!map.has(t)) map.set(t, new Set()); map.get(t).add(src); } };
  for (const p of pages.values()) {
    collect(linkTargets, p.links, p.url); collect(imageTargets, p.imageUrls, p.url);
    collect(extLinks, p.externalUrls, p.url); collect(extImages, p.externalImageUrls, p.url);
  }
  const statusOf = new Map();
  const failedUrls = new Set(failed.map((p) => p.fetch_url));
  for (const p of pages.values()) if (!p.error) statusOf.set(p.fetch_url, { status: p.status, to: p.redirect_to, noindex: googleNoindex(p.robots, p.x_robots) });
  const allTargets = [...new Set([...linkTargets.keys(), ...imageTargets.keys()])].filter((u) => !statusOf.has(u) && !failedUrls.has(u));
  const toCheck = allTargets.slice(0, 400);
  const ASSET = /\.(pdf|jpe?g|png|webp|avif|svg|gif|ico|xml|txt|css|js|woff2?)$/i;
  // External targets: images first (a broken image is visible), then links; capped per run.
  const extAll = [...new Set([...extImages.keys(), ...extLinks.keys()])];
  const extToCheck = extAll.slice(0, EXT_CAP);
  let internalUnknown = 0;
  const [linkPool, extStatus] = await Promise.all([
    pool(toCheck, 8, deadline, async (url) => {
      try {
        // Pages get a GET so their robots tag can be read (a noindex page is meant to stay out of the sitemap).
        let { r } = await get(url, ASSET.test(url) ? 'HEAD' : 'GET');
        if (r.status === 405) ({ r } = await get(url));
        let robotsMeta = null;
        if (r.status === 200 && /html/i.test(r.headers.get('content-type') || '')) robotsMeta = parsePage(await r.text(), url).robots;
        else await r.body?.cancel();
        statusOf.set(url, { status: r.status, noindex: googleNoindex(robotsMeta, r.headers.get('x-robots-tag')), to: r.status >= 300 && r.status < 400 ? exactUrl(r.headers.get('location') || '', url) : null });
      } catch { internalUnknown++; /* not checked: no issue, nothing resolved (CR-01) */ }
    }),
    checkExternals(extToCheck, Math.min(deadline - 3000, Date.now() + EXT_BUDGET_MS)),
  ]);

  for (const [target, sources] of linkTargets) {
    const s = statusOf.get(target);
    if (!s) { for (const src of sources) { unknown.add(keyOf('broken_link', src, target)); unknown.add(keyOf('link_to_redirect', src, target)); } continue; }
    for (const src of sources) {
      if (s.status >= 400) add('broken_link', src, `${target} → HTTP ${s.status}`, target);
      else if (s.status >= 300) add('link_to_redirect', src, `${target} → ${s.to || 'redirect'}`, target);
    }
    if (!only && s.status === 200 && !s.noindex && !sitemapByKey.has(urlKey(target)) && !ASSET.test(target)) add('not_in_sitemap', urlKey(target), `linked from ${plural(sources.size, 'pages')}`);
  }
  for (const [target, sources] of imageTargets) {
    const s = statusOf.get(target);
    if (!s) { for (const src of sources) unknown.add(keyOf('broken_image', src, target)); continue; }
    if (s.status >= 400) for (const src of sources) add('broken_image', src, `${target} → HTTP ${s.status}`, target);
  }
  let extBroken = 0, extUnknown = 0;
  for (const [map, rule, image] of [[extImages, 'external_image_broken', true], [extLinks, 'external_link_broken', false]]) {
    for (const [target, sources] of map) {
      const s = extStatus.get(target);
      if (!s || s.unknown || (s.status != null && notVerifiable(s.status, image))) {
        if (s) extUnknown++;
        for (const src of sources) unknown.add(keyOf(rule, src, target));
        continue;
      }
      if (s.status == null || s.status >= 400) { extBroken++; for (const src of sources) add(rule, src, `${target} → ${s.status ? `HTTP ${s.status}` : s.error}`, target); }
    }
  }

  // Site-wide rules need every sitemap page fetched: a failed or missing page would hide duplicates and inlinks (CR-02).
  const complete = !only && crawled.left === 0 && failed.length === 0;
  if (complete) {
    // inlinks: from anywhere on other pages (menus included; a page linked only from the menu is not an orphan).
    // content_inlinks: from other pages' main content only. Counted per page key, so /x and /x/ count for the same page.
    const inlinks = new Map(), contentIn = new Map();
    for (const p of pages.values()) {
      for (const k of new Set((p.links || []).map((l) => urlKey(l)))) inlinks.set(k, (inlinks.get(k) || 0) + 1);
      for (const k of new Set((p.contentLinks || []).map((l) => urlKey(l)))) contentIn.set(k, (contentIn.get(k) || 0) + 1);
    }
    for (const p of pages.values()) {
      p.inlinks = inlinks.get(p.url) || 0;
      p.content_inlinks = contentIn.get(p.url) || 0;
      if (p.status === 200 && p.inlinks === 0 && new URL(p.url).pathname !== '/') add('orphan', p.url);
    }
    for (const [field, rule] of [['title', 'title_duplicate'], ['description', 'desc_duplicate']]) {
      const by = new Map();
      for (const p of pages.values()) if (p.status === 200 && p[field]) { const k = p[field].trim().toLowerCase(); if (!by.has(k)) by.set(k, []); by.get(k).push(p.url); }
      for (const urls of by.values()) if (urls.length > 1) for (const u of urls) add(rule, u, `shared with ${urls.filter((x) => x !== u).map((x) => new URL(x).pathname).join(', ')}`);
    }
  }
  if (!only && robotsState === 'ok') for (const t of sitemap.pages) { const r = blockedBy(t.loc, robots); if (r) add('robots_blocked', t.key, `Disallow: ${r}`); }
  if (!only) {
    for (const loc of sitemap.foreign) add('sitemap_foreign_url', loc, 'listed in the sitemap but not a URL of this site');
    // lastmod quality (CR-11): future dates, and one date shared by most pages (= the build date).
    const now = Date.now(), byDate = new Map();
    for (const t of sitemap.pages) {
      if (!t.lastmod) continue;
      const ts = Date.parse(t.lastmod);
      if (Number.isNaN(ts)) continue;
      if (ts > now + 864e5) add('sitemap_lastmod_future', t.key, `lastmod ${t.lastmod}`);
      const d = new Date(ts).toISOString().slice(0, 10);
      byDate.set(d, (byDate.get(d) || 0) + 1);
    }
    const dated = [...byDate.values()].reduce((a, b) => a + b, 0);
    const [topDate, topN] = [...byDate].sort((a, b) => b[1] - a[1])[0] || [];
    if (dated >= 10 && topN / dated >= 0.7) add('sitemap_lastmod_same', SITEMAP_URL, `${topN} of ${dated} pages have lastmod ${topDate}`);
  }

  // Issues: what was found, de-duplicated by key.
  const issueRows = [], seen = new Set();
  for (const f of found) {
    const key = keyOf(f.rule, f.url, f.part);
    if (seen.has(key)) continue;
    seen.add(key);
    issueRows.push({ key, rule: f.rule, severity: RULES[f.rule].severity, url: f.url, detail: f.detail });
  }
  // Resolve only what this run actually re-evaluated (audit COD-015, CR-01, CR-02).
  const evaluated = (i) => {
    if (unknown.has(i.key)) return false; // its target could not be checked this run
    if (i.rule === 'robots_unreachable') return !only;
    if (i.rule === 'robots_blocked') return !only && robotsState === 'ok';
    if (SITEMAP_RULES.has(i.rule)) return !only;
    if (SITE_RULES.has(i.rule)) return complete && (i.rule !== 'not_in_sitemap' || (!linkPool.left && allTargets.length === toCheck.length && !internalUnknown));
    const k = urlKey(i.url);
    if (!only && !sitemapByKey.has(k)) return true; // the page left the sitemap (which was read fine): its page findings are gone
    if (FETCH_RULES.has(i.rule)) return pages.has(k);
    return fetched(k); // page, link, image and external rules need the page itself
  };

  // Store pages (latest state per URL), then issues: a handful of statements, not one per row (CR-03).
  const cols = ['url', 'fetch_url', 'run_id', 'checked_at', 'status', 'redirect_to', 'ms', 'bytes', 'title', 'title_count', 'description', 'desc_count',
    'canonical', 'canonical_count', 'robots', 'x_robots', 'h1_count', 'h1', 'words', 'internal_links', 'external_links', 'external_images', 'inlinks', 'content_inlinks',
    'images', 'images_no_alt', 'images_no_size', 'schema_types', 'schema_errors', 'og_image', 'lang', 'viewport', 'lastmod', 'in_sitemap', 'error', 'content_hash'];
  const updateCols = cols.filter((c) => c !== 'url' && ((c !== 'inlinks' && c !== 'content_inlinks') || complete));
  const rows = [...pages.values()].map((p) => Object.fromEntries(cols.map((c) => [c, p[c] ?? null])));
  const dbStart = Date.now();
  let resolved = 0;
  await sql.begin(async (tx) => {
    const set = tx.unsafe(updateCols.map((c) => `${c} = EXCLUDED.${c}`).join(', '));
    for (const part of chunks(rows, 200)) await tx`INSERT INTO crawl_pages ${tx(part, ...cols)} ON CONFLICT (url) DO UPDATE SET ${set}`;
    // Pages dropped from the sitemap. Safe on any full crawl: the sitemap was read and is not empty.
    if (!only) await tx`DELETE FROM crawl_pages WHERE NOT (url = ANY(${[...sitemapByKey.keys()]}::text[]))`;
    for (const part of chunks(issueRows, 500)) {
      await tx`INSERT INTO audit_issues ${tx(part, 'key', 'rule', 'severity', 'url', 'detail')}
        ON CONFLICT (key) DO UPDATE SET last_seen = now(), detail = EXCLUDED.detail, severity = EXCLUDED.severity,
          status = CASE WHEN audit_issues.status = 'resolved' THEN 'open' ELSE audit_issues.status END,
          resolved_at = CASE WHEN audit_issues.status = 'resolved' THEN NULL ELSE audit_issues.resolved_at END`;
    }
    const openRows = await tx`SELECT key, rule, url FROM audit_issues WHERE status = 'open'`;
    const toResolve = openRows.filter((i) => !seen.has(i.key) && evaluated(i)).map((i) => i.key);
    if (toResolve.length) await tx`UPDATE audit_issues SET status = 'resolved', resolved_at = now() WHERE key = ANY(${toResolve}::text[])`;
    resolved = toResolve.length;
  });
  const dbMs = Date.now() - dbStart;

  const extChecked = extToCheck.filter((u) => extStatus.has(u)).length;
  const notes = [
    `${plural(pages.size, 'pages')}`,
    failed.length && `${failed.length} could not be fetched`,
    crawled.left && `${crawled.left} not reached (time limit)`,
    `${linkPool.done} other internal link and image targets checked${linkPool.left ? ` (${linkPool.left} skipped)` : ''}${internalUnknown ? ` (${internalUnknown} did not answer)` : ''}`,
    `${extChecked} of ${extAll.length} external links and images checked (${extBroken} broken${extUnknown ? `, ${extUnknown} could not be verified` : ''})`,
    robotsState === 'unreachable' && `robots.txt unreachable (${robotsNote}): robots rules not checked`,
    !only && !complete && 'site-wide checks (duplicates, orphans, links in) skipped: not every page was fetched',
    `${plural(issueRows.length, 'issues')}`,
  ].filter(Boolean);
  const detail = notes.join(', ');
  await sql`UPDATE crawl_runs SET finished_at = now(), pages = ${pages.size}, links_checked = ${linkPool.done + extChecked},
    status = ${crawled.left || failed.length ? 'partial' : 'ok'}, detail = ${detail} WHERE id = ${runId}`;
  await sql`DELETE FROM crawl_runs WHERE started_at < now() - interval '90 days'`;
  return { rows: pages.size, detail, timing: { totalMs: Date.now() - t0, dbMs, resolved } };
}
