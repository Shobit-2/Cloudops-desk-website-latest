// URL Inspection API → url_inspections (Google's own index status per URL).
// Quota: 2,000 inspections/day and 600/minute per property. The site has about 100 sitemap URLs, so every run checks
// all of them (up to MAX_URLS): new sitemap URLs first, then failed checks, then the least recently checked. Requests
// run CONCURRENCY at a time; at the time budget the run stops cleanly and the next run continues in the same order.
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

// Google takes about 8 s per inspection (measured live, 19 Dec 2026), so the work is waiting, not load: 20 calls in
// flight check ~95 URLs in under 40 s. Starts are paced to at most 8 per second (480/minute, under the 600/minute
// limit) in case Google answers faster.
const CONCURRENCY = 20;
const MIN_START_GAP_MS = 125;
const MAX_URLS = 500; // well under the 2,000/day quota, leaving room for re-checks and a second run the same day
const CATCH_UP_FRESH_MS = 6 * 3600_000; // the catch-up run skips URLs checked successfully in the last 6 hours
// Google's daily quota and its per-minute limit both answer 429; only the daily one means every further call fails.
const dailyQuota = (e) => /per day|daily/i.test(e.message);

// URL Inspection's coverage text for a URL Google has no record of.
export const UNKNOWN_COVERAGE = 'URL is unknown to Google';

export async function inspect(url, deadline) {
  // One retry after a 3 s back-off for 429/5xx; then the caller records the failure with its reason.
  const j = await googlePost('URL Inspection', 'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect',
    { inspectionUrl: url, siteUrl: process.env.GSC_SITE_URL }, { retries: 1, backoffMs: 3000, deadline });
  const s = j.inspectionResult?.indexStatusResult || {};
  return {
    verdict: s.verdict || null, coverage: s.coverageState || null, indexing_state: s.indexingState || null,
    robots_state: s.robotsTxtState || null, page_fetch: s.pageFetchState || null, last_crawl: s.lastCrawlTime || null,
    google_canonical: s.googleCanonical || null, user_canonical: s.userCanonical || null,
  };
}

// Order for a full pass: never checked (new sitemap URLs) first, then URLs whose latest check failed, then by oldest
// successful check. Exported for tests.
export function inspectionQueue(urls, history, { now = Date.now(), freshMs = 0 } = {}) {
  const rank = (u) => {
    const h = history.get(urlKey(u) || u);
    if (!h) return [0, 0];
    // A failed check, or Google's API answering "URL is unknown to Google" for a URL it reported before: re-check
    // first (the API sometimes disagrees with Search Console; the next answer usually corrects it).
    if ((h.failedAt && (!h.okAt || h.failedAt > h.okAt)) || h.apiUnknown) return [1, h.okAt || 0];
    return [2, h.okAt];
  };
  return urls
    .map((u, i) => ({ u, i, r: rank(u) }))
    .filter(({ r }) => !(freshMs && r[0] === 2 && now - r[1] < freshMs))
    .sort((a, b) => a.r[0] - b.r[0] || a.r[1] - b.r[1] || a.i - b.i)
    .map(({ u }) => u);
}

// trigger 'catch-up' (second daily cron): only URLs not checked successfully in the last few hours, i.e. what the
// main run did not reach or failed on. Every other run is a full pass over the sitemap.
export async function syncInspection({ deadline, urls: only, trigger } = {}) {
  const sql = db();
  const urls = only || (await sitemapUrls());
  // Rows are stored under the shared page key (urlKey), so they join with the crawler's rows; the exact URL is inspected.
  const inSitemap = new Set((only ? await sitemapUrls().catch(() => []) : urls).map((u) => urlKey(u)));
  const history = new Map();
  for (const r of await sql`SELECT url, max(checked_at) FILTER (WHERE error IS NULL) AS ok_at, max(checked_at) FILTER (WHERE error IS NOT NULL) AS failed_at,
      (array_agg(coverage ORDER BY checked_at DESC) FILTER (WHERE error IS NULL))[1] = ${UNKNOWN_COVERAGE}
        AND bool_or(error IS NULL AND coverage IS NOT NULL AND coverage <> ${UNKNOWN_COVERAGE}) AS api_unknown
    FROM url_inspections GROUP BY url`) history.set(r.url, { okAt: r.ok_at?.getTime() || 0, failedAt: r.failed_at?.getTime() || 0, apiUnknown: Boolean(r.api_unknown) });
  const isNew = (u) => !history.has(urlKey(u) || u);
  const ordered = only ? [...urls] : inspectionQueue(urls, history, { freshMs: trigger === 'catch-up' ? CATCH_UP_FRESH_MS : 0 });
  const queue = ordered.slice(0, MAX_URLS);
  const total = queue.length, overCap = ordered.length - queue.length, newCount = queue.filter(isNew).length;
  let done = 0, failed = 0, limited = 0, permissionError = null, quotaError = null, busyMs = 0, pauseUntil = 0, nextStart = 0, slowest = 0;
  // A call that cannot finish before the deadline would be cut off and wasted: don't start it.
  const timeLeftFor = () => deadline - 3000 - Date.now() > Math.max(slowest, done ? busyMs / done : 0);
  const record = (url, e) => sql`INSERT INTO url_inspections (url, in_sitemap, error) VALUES (${url}, ${inSitemap.has(url)}, ${e.message})`;
  const worker = async () => {
    while (queue.length && timeLeftFor() && !permissionError && !quotaError) {
      // After a per-minute 429 every worker waits a moment instead of hammering the limit.
      if (pauseUntil > Date.now()) { await new Promise((r) => setTimeout(r, Math.min(pauseUntil, deadline - 3000) - Date.now())); continue; }
      // Pace starts (claimed synchronously, so workers never start in the same slot).
      const wait = nextStart - Date.now();
      nextStart = Math.max(nextStart, Date.now()) + MIN_START_GAP_MS;
      if (wait > 0) { await new Promise((r) => setTimeout(r, wait)); if (!timeLeftFor()) return; }
      if (!queue.length) return;
      const loc = queue.shift();
      const url = urlKey(loc) || loc;
      const t0 = Date.now();
      try {
        const r = await inspect(loc, deadline - 2000);
        await sql`INSERT INTO url_inspections ${sql({ url, in_sitemap: inSitemap.has(url), ...r })}`;
        done++;
      } catch (e) {
        if (e.kind === 'permission') { permissionError = e; return; }
        if (e.status === 504 && Date.now() >= deadline - 3000) { queue.unshift(loc); return; } // cut by the time budget: not a failed check
        failed++;
        // Recorded as a failed check with Google's reason (shown as "Check failed"), never left as "not checked".
        await record(url, e);
        if (e.kind === 'rate_limit') {
          limited++;
          if (dailyQuota(e)) { quotaError = e; return; } // every further call today would fail too: stop
          pauseUntil = Date.now() + 2000;
        }
      } finally { const ms = Date.now() - t0; busyMs += ms; slowest = Math.max(slowest * 0.8, ms); }
    }
  };
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  if (permissionError) throw permissionError;
  await sql`DELETE FROM url_inspections WHERE checked_at < now() - interval '400 days'`;
  if (quotaError && !done) throw quotaError;
  const attempted = done + failed;
  const parts = [`checked ${attempted} of ${total}`];
  if (newCount) parts.push(`${newCount} new in the sitemap`);
  parts.push(`${done} ok`, `${failed} failed${limited ? ` (${limited} rate-limited by Google)` : ''}`);
  if (queue.length) parts.push(`${queue.length} left for the next run (time limit)`);
  if (overCap) parts.push(`${overCap} over the ${MAX_URLS}-URL cap, next run`);
  const avg = attempted ? busyMs / attempted : 0;
  if (attempted) parts.push(`about ${avg < 1000 ? `${Math.round(avg)} ms` : `${(avg / 1000).toFixed(1)} s`} per check`);
  // Not every URL reached: a partial run ("Partial sync"), not a plain success.
  const warning = quotaError ? 'Stopped: Google daily quota reached' : queue.length ? 'Not every URL was checked before the time limit'
    : overCap ? `More than ${MAX_URLS} sitemap URLs` : null;
  return { rows: done, detail: parts.join(', '), ...(warning ? { warning } : {}) };
}
