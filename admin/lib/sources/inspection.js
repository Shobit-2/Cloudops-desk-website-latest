// URL Inspection API → url_inspections (Google's own index status per URL).
// Quota: 2,000 inspections/day and 600/minute per property. Each run checks the least recently checked URLs first
// and stops before the time budget runs out, so a large site is covered over several runs.
import { db } from '../db.js';
import { googlePost } from '../google.js';
import { gscConfigured } from './gsc.js';

export const SITE = process.env.SITE_URL || 'https://cloudopsdesk.in';
export const inspectionConfigured = gscConfigured;

// One key per page, shared by the crawler and URL Inspection so the same page is one row (audit COD-020, CR-09):
// http/https and www/apex variants of this site map to the site's own origin, the fragment is dropped and a trailing
// slash is removed. Used only for matching and de-duplication: the crawler fetches the exact sitemap URL (CR-04).
export function urlKey(href, base = SITE) {
  let u;
  try { u = new URL(href, base); } catch { return null; }
  if (!/^https?:$/.test(u.protocol)) return null;
  u.hash = '';
  const site = new URL(SITE);
  if (u.host === site.host || u.host === `www.${site.host}`) { u.protocol = site.protocol; u.host = site.host; }
  if (u.pathname.length > 1) u.pathname = u.pathname.replace(/\/+$/, '') || '/';
  return u.toString();
}
const ownKey = (k) => { try { return new URL(k).host === new URL(SITE).host; } catch { return false; } };

// Sitemap reading. Follows a sitemap index (up to 20 files); decodes XML entities and CDATA; every fetch has a
// timeout (audit COD-006, COD-020).
const xmlText = (v) => v.trim().replace(/^<!\[CDATA\[([\s\S]*)\]\]>$/, '$1').trim()
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
export function parseSitemap(xml) {
  const index = /<sitemapindex[\s>]/i.test(xml);
  const entries = [];
  for (const m of xml.matchAll(/<(url|sitemap)\b[^>]*>([\s\S]*?)<\/\1>/gi)) {
    const loc = m[2].match(/<loc>([\s\S]*?)<\/loc>/i);
    if (!loc) continue;
    const lastmod = m[2].match(/<lastmod>([\s\S]*?)<\/lastmod>/i);
    entries.push({ loc: xmlText(loc[1]), lastmod: lastmod ? xmlText(lastmod[1]) : null });
  }
  if (!entries.length) for (const m of xml.matchAll(/<loc>([\s\S]*?)<\/loc>/gi)) entries.push({ loc: xmlText(m[1]), lastmod: null });
  return { index, valid: index || /<urlset[\s>]/i.test(xml), locs: entries.map((e) => e.loc), entries };
}

// The whole sitemap: { pages: [{ loc, key, lastmod }], foreign: [loc] }. Throws when a file does not answer 200, is
// not a sitemap, or the sitemap lists no page of this site (audit CR-02/SYNC-03): an empty or broken sitemap must
// never be read as "the site has no pages".
export async function readSitemap() {
  const queue = [`${SITE}/sitemap.xml`], seen = new Set(), byKey = new Map(), foreign = [];
  while (queue.length && seen.size < 20) {
    const file = queue.shift();
    if (seen.has(file)) continue;
    seen.add(file);
    const name = new URL(file).pathname;
    const r = await fetch(file, { headers: { 'user-agent': 'cloudopsdesk-admin/1.0' }, signal: AbortSignal.timeout(15_000) });
    if (!r.ok) throw new Error(`${name} returned HTTP ${r.status}`);
    const x = parseSitemap(await r.text());
    if (!x.valid) throw new Error(`${name} is not a sitemap (no <urlset> or <sitemapindex>)`);
    for (const e of x.entries) {
      const key = urlKey(e.loc);
      // www and http variants are kept (normalised to this site); other hosts are reported, not silently dropped (CR-09).
      if (!key || !ownKey(key)) { foreign.push(e.loc); continue; }
      if (x.index) queue.push(e.loc);
      else if (!byKey.has(key)) byKey.set(key, { loc: e.loc, key, lastmod: e.lastmod });
    }
  }
  if (!byKey.size) throw new Error('the sitemap lists no pages of this site');
  return { pages: [...byKey.values()], foreign };
}
// Exact sitemap URLs of this site (one per page key).
export async function sitemapUrls() {
  return (await readSitemap()).pages.map((p) => p.loc);
}

export async function inspect(url) {
  const j = await googlePost('URL Inspection', 'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect', { inspectionUrl: url, siteUrl: process.env.GSC_SITE_URL });
  const s = j.inspectionResult?.indexStatusResult || {};
  return {
    verdict: s.verdict || null, coverage: s.coverageState || null, indexing_state: s.indexingState || null,
    robots_state: s.robotsTxtState || null, page_fetch: s.pageFetchState || null, last_crawl: s.lastCrawlTime || null,
    google_canonical: s.googleCanonical || null, user_canonical: s.userCanonical || null,
  };
}

export async function syncInspection({ deadline, urls: only } = {}) {
  const sql = db();
  const urls = only || (await sitemapUrls());
  // Rows are stored under the shared page key (urlKey), so they join with the crawler's rows; the exact URL is inspected.
  const inSitemap = new Set((only ? await sitemapUrls().catch(() => []) : urls).map((u) => urlKey(u)));
  // Queue by last *successful* check, so a URL whose check failed is retried first.
  const last = new Map((await sql`SELECT DISTINCT ON (url) url, checked_at FROM url_inspections WHERE error IS NULL ORDER BY url, checked_at DESC`).map((r) => [r.url, r.checked_at.getTime()]));
  const queue = [...urls].sort((a, b) => (last.get(urlKey(a)) || 0) - (last.get(urlKey(b)) || 0));
  let done = 0, failed = 0, permissionError = null, quotaError = null;
  const worker = async () => {
    while (queue.length && Date.now() < deadline - 3000 && !permissionError && !quotaError) {
      const loc = queue.shift();
      const url = urlKey(loc) || loc;
      try {
        const r = await inspect(loc);
        await sql`INSERT INTO url_inspections ${sql({ url, in_sitemap: inSitemap.has(url), ...r })}`;
        done++;
      } catch (e) {
        if (e.kind === 'permission') { permissionError = e; return; }
        // Daily quota reached: every further call would fail too (audit COD-012). Put the URL back and stop.
        if (e.kind === 'rate_limit') { quotaError = e; queue.unshift(loc); return; }
        failed++;
        await sql`INSERT INTO url_inspections (url, in_sitemap, error) VALUES (${url}, ${inSitemap.has(url)}, ${e.message})`;
      }
    }
  };
  await Promise.all(Array.from({ length: 5 }, worker));
  if (permissionError) throw permissionError;
  await sql`DELETE FROM url_inspections WHERE checked_at < now() - interval '400 days'`;
  if (quotaError && !done) throw quotaError;
  return { rows: done, detail: `${done} checked, ${failed} failed, ${queue.length} left for the next run${quotaError ? '; stopped: Google quota reached' : ''}` };
}
