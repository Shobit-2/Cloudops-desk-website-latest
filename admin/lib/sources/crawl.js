// Own crawler for the technical audit. Fetches every sitemap page (no redirects followed, so status codes are
// real), parses the prerendered HTML, checks internal links and images, reads robots.txt, and turns the findings
// into issues that persist across runs: new -> open, gone -> resolved, user can ignore.
import { plural } from '../text.js';
import crypto from 'node:crypto';
import { db } from '../db.js';
import { SITE, sitemapUrls } from './inspection.js';

const UA = 'cloudopsdesk-admin-audit/1.0 (+https://admin.cloudopsdesk.in)';
const HOST = new URL(SITE).host;

// severity: error (hurts indexing or users), warning (likely costs rankings or clicks), notice (worth a look)
export const RULES = {
  http_error: { severity: 'error', title: 'Sitemap page returns an error', fix: 'Fix the page or remove it from the sitemap.' },
  fetch_failed: { severity: 'error', title: 'Page could not be fetched', fix: 'Check that the page loads; it may be timing out.' },
  redirect_in_sitemap: { severity: 'error', title: 'Sitemap URL redirects', fix: 'List the final URL in the sitemap instead.' },
  noindex: { severity: 'error', title: 'Sitemap page is set to noindex', fix: 'Remove noindex, or remove the page from the sitemap.' },
  robots_blocked: { severity: 'error', title: 'robots.txt blocks a sitemap page', fix: 'Remove the Disallow rule or the page from the sitemap.' },
  viewport_missing: { severity: 'error', title: 'No mobile viewport tag', fix: 'Add <meta name="viewport" content="width=device-width, initial-scale=1">.' },
  title_missing: { severity: 'error', title: 'Missing title', fix: 'Add a unique, descriptive <title>.' },
  broken_link: { severity: 'error', title: 'Broken internal link', fix: 'Point the link to a page that exists, or add a redirect.' },
  broken_image: { severity: 'error', title: 'Broken image', fix: 'Fix the image path or remove the image.' },
  schema_invalid: { severity: 'error', title: 'Structured data is not valid JSON', fix: 'Fix the JSON-LD block so it parses.' },
  canonical_other: { severity: 'warning', title: 'Canonical points to another URL', fix: 'If this page should rank, make the canonical point to itself.' },
  canonical_missing: { severity: 'warning', title: 'No canonical tag', fix: 'Add <link rel="canonical"> pointing to the page itself.' },
  title_long: { severity: 'warning', title: 'Title longer than 60 characters', fix: 'Shorten it so Google does not cut it off.' },
  title_duplicate: { severity: 'warning', title: 'Same title as other pages', fix: 'Give each page its own title.' },
  desc_missing: { severity: 'warning', title: 'Missing meta description', fix: 'Add a 70–160 character description that matches the search intent.' },
  desc_duplicate: { severity: 'warning', title: 'Same meta description as other pages', fix: 'Write a unique description for each page.' },
  h1_missing: { severity: 'warning', title: 'No H1 heading', fix: 'Add one H1 that states the page topic.' },
  img_no_alt: { severity: 'warning', title: 'Images without alt text', fix: 'Add alt text (or alt="" for decorative images).' },
  orphan: { severity: 'warning', title: 'No internal links point here', fix: 'Link to this page from related pages.' },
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
};
const SITE_RULES = new Set(['title_duplicate', 'desc_duplicate', 'orphan', 'not_in_sitemap', 'robots_blocked']);
const FETCH_RULES = new Set(['http_error', 'fetch_failed', 'redirect_in_sitemap']);
const LINK_RULES = new Set(['broken_link', 'link_to_redirect', 'broken_image']);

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

export function normalize(href, base) {
  let u;
  try { u = new URL(href, base); } catch { return null; }
  if (!/^https?:$/.test(u.protocol)) return null;
  u.hash = '';
  if (u.host === `www.${HOST}`) u.host = HOST;
  if (u.pathname.length > 1) u.pathname = u.pathname.replace(/\/+$/, '');
  return u.toString();
}
const exactUrl = (href, base) => { try { const x = new URL(href, base); x.hash = ''; return x.toString(); } catch { return null; } };
const isInternal = (u) => { try { return new URL(u).host === HOST; } catch { return false; } };

export function parsePage(html, url) {
  const metas = tags(html, 'meta');
  const meta = (k, attr = 'name') => metas.find((m) => (m[attr] || '').toLowerCase() === k)?.content;
  const links = tags(html, 'link');
  const titleM = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const h1s = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => stripTags(m[1]));
  const body = (html.match(/<body[^>]*>([\s\S]*)<\/body>/i)?.[1] || html).replace(/<(script|style|noscript|svg|template)\b[\s\S]*?<\/\1>/gi, ' ');
  // The page's own content: <main> when the page has one, otherwise the body without the site header, menus and footer.
  // Words and "links in" are counted here, so the menu and footer (on every page) don't inflate them.
  const main = body.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? body.replace(/<(header|nav|footer)\b[\s\S]*?<\/\1>/gi, ' ');
  const text = stripTags(main);
  const internal = new Set(); let external = 0;
  for (const a of tags(html, 'a')) {
    if (!a.href || /^(mailto:|tel:|javascript:|#|sms:|whatsapp:)/i.test(a.href)) continue;
    const n = normalize(a.href, url);
    if (!n) continue;
    if (isInternal(n)) { if (n !== url) internal.add(n); } else external++;
  }
  const contentLinks = new Set();
  for (const a of tags(main, 'a')) { const n = a.href && normalize(a.href, url); if (n && isInternal(n) && n !== url) contentLinks.add(n); }
  const imgs = tags(html, 'img');
  const images = new Set();
  for (const i of imgs) { const n = i.src && !i.src.startsWith('data:') ? normalize(i.src, url) : null; if (n && isInternal(n)) images.add(n); }
  const schemaTypes = new Set(); let schemaErrors = 0;
  for (const m of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const walk = (o) => { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') { [].concat(o['@type'] || []).forEach((t) => schemaTypes.add(String(t))); if (o['@graph']) walk(o['@graph']); } };
      walk(JSON.parse(m[1]));
    } catch { schemaErrors++; }
  }
  return {
    title: titleM ? stripTags(titleM[1]) : null,
    description: meta('description') ?? null,
    canonical: links.find((l) => (l.rel || '').toLowerCase().split(/\s+/).includes('canonical'))?.href || null,
    robots: [meta('robots'), meta('googlebot')].filter(Boolean).join(', ') || null,
    h1_count: h1s.length, h1: h1s[0] || null,
    words: text ? text.split(' ').length : 0,
    internal: [...internal], contentLinks: [...contentLinks], internal_links: internal.size, external_links: external,
    images: imgs.length, images_no_alt: imgs.filter((i) => !('alt' in i)).length,
    images_no_size: imgs.filter((i) => !('width' in i && 'height' in i)).length, imageUrls: [...images],
    schema_types: [...schemaTypes], schema_errors: schemaErrors,
    og_image: Boolean(meta('og:image', 'property')),
    lang: html.match(/<html\b[^>]*\blang=["']([^"']+)["']/i)?.[1] || null,
    viewport: Boolean(meta('viewport')),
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
  for (const raw of txt.split(/\r?\n/)) {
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
const ruleRegex = (path) => new RegExp(`^${path.replace(/[.+?^{}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\\?\$$/, '$')}`);
export function blockedBy(url, rules) {
  const u = new URL(url);
  const p = u.pathname + u.search;
  let best = null;
  for (const r of rules) {
    if (!ruleRegex(r.path).test(p)) continue;
    const len = r.path.length;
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

// Crawls the whole sitemap, or only `only` (single-page re-check). Returns { rows, detail }.
export async function syncCrawl({ deadline = Date.now() + 50_000, only = null, trigger = 'cron' } = {}) {
  const sql = db();
  const sitemap = await sitemapUrls();
  const sitemapSet = new Set(sitemap.map((u) => normalize(u, SITE)));
  const targets = only ? [normalize(only, SITE)] : [...sitemapSet];
  const [{ id: runId }] = await sql`INSERT INTO crawl_runs (trigger, scope) VALUES (${trigger}, ${only ? 'page' : 'full'}) RETURNING id`;
  const found = []; // { rule, url, detail, part }
  const add = (rule, url, detail = null, part = '') => found.push({ rule, url, detail, part });

  let robots = [];
  if (!only) {
    try { const r = await fetch(`${SITE}/robots.txt`, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(10_000) }); if (r.ok) robots = robotsRules(await r.text()); } catch { /* treated as no rules */ }
  }

  const pages = new Map();
  const crawled = await pool(targets, 6, deadline, async (url) => {
    const row = { url, run_id: runId, in_sitemap: sitemapSet.has(url), checked_at: new Date() };
    try {
      const { r, ms } = await get(url);
      Object.assign(row, { status: r.status, ms, x_robots: r.headers.get('x-robots-tag') });
      if (r.status >= 300 && r.status < 400) row.redirect_to = normalize(r.headers.get('location') || '', url);
      if (r.status === 200 && /html/i.test(r.headers.get('content-type') || 'text/html')) {
        const html = await r.text();
        row.bytes = Buffer.byteLength(html);
        const p = parsePage(html, url);
        const { internal, contentLinks, imageUrls, ...cols } = p;
        Object.assign(row, cols, { links: internal, contentLinks, imageUrls });
      } else await r.body?.cancel();
    } catch (e) { row.error = e.name === 'TimeoutError' ? 'timed out after 15 s' : e.message; }
    pages.set(url, row);
  });

  // Per-page rules
  for (const p of pages.values()) {
    const u = p.url;
    if (p.error) { add('fetch_failed', u, p.error); continue; }
    if (p.status >= 400) { add('http_error', u, `HTTP ${p.status}`); continue; }
    if (p.status >= 300) { if (p.in_sitemap) add('redirect_in_sitemap', u, `${p.status} → ${p.redirect_to || '?'}`); continue; }
    if (p.status !== 200 || p.title === undefined) continue;
    if (/noindex/i.test(`${p.robots || ''} ${p.x_robots || ''}`)) add('noindex', u, p.robots || p.x_robots);
    if (!p.viewport) add('viewport_missing', u);
    if (!p.title) add('title_missing', u);
    else if (p.title.length > 60) add('title_long', u, `${p.title.length} characters: ${p.title}`);
    else if (p.title.length < 30) add('title_short', u, `${p.title.length} characters: ${p.title}`);
    if (!p.description) add('desc_missing', u);
    else if (p.description.length > 160) add('desc_long', u, `${p.description.length} characters`);
    else if (p.description.length < 70) add('desc_short', u, `${p.description.length} characters`);
    if (!p.canonical) add('canonical_missing', u);
    // Compared exactly (audit COD-021): Google treats www and trailing-slash variants as different URLs.
    else if (exactUrl(p.canonical, u) !== u) add('canonical_other', u, `canonical: ${p.canonical}`);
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

  // Link and image targets: sitemap pages already fetched; everything else is checked once.
  const linkTargets = new Map(); // target -> Set(source)
  const imageTargets = new Map();
  for (const p of pages.values()) {
    for (const l of p.links || []) { if (!linkTargets.has(l)) linkTargets.set(l, new Set()); linkTargets.get(l).add(p.url); }
    for (const i of p.imageUrls || []) { if (!imageTargets.has(i)) imageTargets.set(i, new Set()); imageTargets.get(i).add(p.url); }
  }
  const statusOf = new Map([...pages.values()].map((p) => [p.url, { status: p.status, to: p.redirect_to }]));
  const allTargets = [...new Set([...linkTargets.keys(), ...imageTargets.keys()])].filter((u) => !statusOf.has(u));
  const toCheckAll = allTargets.length;
  const toCheck = allTargets.slice(0, 400);
  const ASSET = /\.(pdf|jpe?g|png|webp|avif|svg|gif|ico|xml|txt|css|js|woff2?)$/i;
  const linkPool = await pool(toCheck, 8, deadline, async (url) => {
    try {
      // Pages get a GET so their robots tag can be read (a noindex page is meant to stay out of the sitemap).
      let { r } = await get(url, ASSET.test(url) ? 'HEAD' : 'GET');
      if (r.status === 405) ({ r } = await get(url));
      let noindex = /noindex/i.test(r.headers.get('x-robots-tag') || '');
      if (r.status === 200 && /html/i.test(r.headers.get('content-type') || '')) noindex ||= /noindex/i.test(parsePage(await r.text(), url).robots || '');
      else await r.body?.cancel();
      statusOf.set(url, { status: r.status, noindex, to: r.status >= 300 && r.status < 400 ? normalize(r.headers.get('location') || '', url) : null });
    } catch (e) { statusOf.set(url, { status: null, error: e.message }); }
  });
  for (const [target, sources] of linkTargets) {
    const s = statusOf.get(target);
    if (!s) continue;
    for (const src of sources) {
      if (s.status == null || s.status >= 400) add('broken_link', src, `${target} → ${s.status ? `HTTP ${s.status}` : s.error}`, target);
      else if (s.status >= 300) add('link_to_redirect', src, `${target} → ${s.to || 'redirect'}`, target);
    }
    if (!only && s.status === 200 && !s.noindex && !sitemapSet.has(target) && !ASSET.test(target)) add('not_in_sitemap', target, `linked from ${sources.size} page(s)`);
  }
  for (const [target, sources] of imageTargets) {
    const s = statusOf.get(target);
    if (s && (s.status == null || s.status >= 400)) for (const src of sources) add('broken_image', src, `${target} → ${s.status ? `HTTP ${s.status}` : s.error}`, target);
  }

  const complete = !only && crawled.left === 0;
  // Site-wide rules need the whole crawl.
  if (complete) {
    // inlinks: from anywhere on other pages (menus included; a page linked only from the menu is not an orphan).
    // content_inlinks: from other pages' main content only, which shows how well a page is linked within the text.
    const inlinks = new Map(), contentIn = new Map();
    for (const p of pages.values()) {
      for (const l of p.links || []) inlinks.set(l, (inlinks.get(l) || 0) + 1);
      for (const l of p.contentLinks || []) contentIn.set(l, (contentIn.get(l) || 0) + 1);
    }
    for (const p of pages.values()) {
      p.inlinks = inlinks.get(p.url) || 0;
      p.content_inlinks = contentIn.get(p.url) || 0;
      if (p.status === 200 && p.in_sitemap && p.inlinks === 0 && new URL(p.url).pathname !== '/') add('orphan', p.url);
    }
    for (const [field, rule] of [['title', 'title_duplicate'], ['description', 'desc_duplicate']]) {
      const by = new Map();
      for (const p of pages.values()) if (p.status === 200 && p[field]) { const k = p[field].trim().toLowerCase(); if (!by.has(k)) by.set(k, []); by.get(k).push(p.url); }
      for (const urls of by.values()) if (urls.length > 1) for (const u of urls) add(rule, u, `shared with ${urls.filter((x) => x !== u).map((x) => new URL(x).pathname).join(', ')}`);
    }
    for (const u of sitemapSet) { const r = blockedBy(u, robots); if (r) add('robots_blocked', u, `Disallow: ${r}`); }
  }

  // Store pages (latest state per URL).
  const cols = ['url', 'run_id', 'checked_at', 'status', 'redirect_to', 'ms', 'bytes', 'title', 'description', 'canonical', 'robots', 'x_robots', 'h1_count', 'h1', 'words',
    'internal_links', 'external_links', 'inlinks', 'content_inlinks', 'images', 'images_no_alt', 'images_no_size', 'schema_types', 'schema_errors', 'og_image', 'lang', 'viewport', 'in_sitemap', 'error'];
  const rows = [...pages.values()].map((p) => Object.fromEntries(cols.map((c) => [c, p[c] ?? null])));
  await sql.begin(async (tx) => {
    for (const row of rows) {
      await tx`INSERT INTO crawl_pages ${tx(row, ...cols)} ON CONFLICT (url) DO UPDATE SET ${tx(row, ...cols.filter((c) => c !== 'url' && ((c !== 'inlinks' && c !== 'content_inlinks') || complete)))}`;
    }
    if (complete) await tx`DELETE FROM crawl_pages WHERE run_id <> ${runId}`; // pages dropped from the sitemap

    // Issues: upsert what was found; resolve what was checked but not found again.
    const seen = new Set();
    for (const f of found) {
      const key = keyOf(f.rule, f.url, f.part);
      if (seen.has(key)) continue;
      seen.add(key);
      await tx`INSERT INTO audit_issues (key, rule, severity, url, detail) VALUES (${key}, ${f.rule}, ${RULES[f.rule].severity}, ${f.url}, ${f.detail})
        ON CONFLICT (key) DO UPDATE SET last_seen = now(), detail = EXCLUDED.detail, severity = EXCLUDED.severity,
          status = CASE WHEN audit_issues.status = 'resolved' THEN 'open' ELSE audit_issues.status END,
          resolved_at = CASE WHEN audit_issues.status = 'resolved' THEN NULL ELSE audit_issues.resolved_at END`;
    }
    // Resolve only what this run actually re-evaluated (audit COD-015): page rules need a successful fetch,
    // link and image rules need every target of that page checked, site rules need a complete crawl.
    const openRows = await tx`SELECT key, rule, url FROM audit_issues WHERE status = 'open'`;
    const fetched = (u) => { const p = pages.get(u); return p && !p.error && p.status === 200; };
    const linksChecked = (u) => [...(pages.get(u)?.links || []), ...(pages.get(u)?.imageUrls || [])].every((t) => statusOf.has(t));
    const allLinksChecked = !linkPool.left && toCheckAll === toCheck.length;
    const evaluated = (i) => {
      if (SITE_RULES.has(i.rule)) return complete && (i.rule !== 'not_in_sitemap' || allLinksChecked);
      if (FETCH_RULES.has(i.rule)) return pages.has(i.url);
      if (LINK_RULES.has(i.rule)) return fetched(i.url) && linksChecked(i.url);
      return fetched(i.url);
    };
    const toResolve = openRows.filter((i) => !seen.has(i.key) && evaluated(i)).map((i) => i.key);
    if (toResolve.length) await tx`UPDATE audit_issues SET status = 'resolved', resolved_at = now() WHERE key IN ${tx(toResolve)}`;
  });

  const detail = `${plural(pages.size, 'pages')}${crawled.left ? `, ${crawled.left} not reached (time limit)` : ''}, ${toCheck.length} other link and image targets checked (pages themselves are fetched separately; external links are not checked)${linkPool.left ? ` (${linkPool.left} skipped)` : ''}, ${plural(new Set(found.map((f) => keyOf(f.rule, f.url, f.part))).size, 'issues')}`;
  await sql`UPDATE crawl_runs SET finished_at = now(), pages = ${pages.size}, links_checked = ${linkPool.done}, status = ${crawled.left ? 'partial' : 'ok'}, detail = ${detail} WHERE id = ${runId}`;
  await sql`DELETE FROM crawl_runs WHERE started_at < now() - interval '90 days'`;
  return { rows: pages.size, detail };
}
