// URL Inspection API → url_inspections (Google's own index status per URL).
// Quota: 2,000 inspections/day and 600/minute per property. Each run checks the least recently checked URLs first
// and stops before the time budget runs out, so a large site is covered over several runs.
import { db } from '../db.js';
import { googlePost } from '../google.js';
import { gscConfigured } from './gsc.js';

export const SITE = process.env.SITE_URL || 'https://cloudopsdesk.in';
export const inspectionConfigured = gscConfigured;

// Sitemap URLs on this site only. Follows a sitemap index (up to 20 files); decodes XML entities and CDATA;
// every fetch has a timeout (audit COD-006, COD-020).
const xmlText = (v) => v.trim().replace(/^<!\[CDATA\[([\s\S]*)\]\]>$/, '$1').trim()
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
export function parseSitemap(xml) {
  return { index: /<sitemapindex[\s>]/i.test(xml), locs: [...xml.matchAll(/<loc>([\s\S]*?)<\/loc>/gi)].map((m) => xmlText(m[1])) };
}
export async function sitemapUrls() {
  const host = new URL(SITE).host;
  const own = (u) => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) && x.host === host; } catch { return false; } };
  const queue = [`${SITE}/sitemap.xml`], seen = new Set(), out = new Set();
  while (queue.length && seen.size < 20) {
    const file = queue.shift();
    if (seen.has(file)) continue;
    seen.add(file);
    const r = await fetch(file, { headers: { 'user-agent': 'cloudopsdesk-admin/1.0' }, signal: AbortSignal.timeout(15_000) });
    if (!r.ok) throw new Error(`${new URL(file).pathname} returned ${r.status}`);
    const { index, locs } = parseSitemap(await r.text());
    for (const u of locs.filter(own)) (index ? queue.push(u) : out.add(u));
  }
  return [...out];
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
  const inSitemap = new Set(only ? await sitemapUrls().catch(() => []) : urls);
  // Queue by last *successful* check, so a URL whose check failed is retried first.
  const last = new Map((await sql`SELECT DISTINCT ON (url) url, checked_at FROM url_inspections WHERE error IS NULL ORDER BY url, checked_at DESC`).map((r) => [r.url, r.checked_at.getTime()]));
  const queue = [...urls].sort((a, b) => (last.get(a) || 0) - (last.get(b) || 0));
  let done = 0, failed = 0, permissionError = null, quotaError = null;
  const worker = async () => {
    while (queue.length && Date.now() < deadline - 3000 && !permissionError && !quotaError) {
      const url = queue.shift();
      try {
        const r = await inspect(url);
        await sql`INSERT INTO url_inspections ${sql({ url, in_sitemap: inSitemap.has(url), ...r })}`;
        done++;
      } catch (e) {
        if (e.kind === 'permission') { permissionError = e; return; }
        // Daily quota reached: every further call would fail too (audit COD-012). Put the URL back and stop.
        if (e.kind === 'rate_limit') { quotaError = e; queue.unshift(url); return; }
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
