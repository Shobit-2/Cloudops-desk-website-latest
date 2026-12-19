// URL Inspection API → url_inspections (Google's own index status per URL).
// Quota: 2,000 inspections/day and 600/minute per property. Each run checks the least recently checked URLs first
// and stops before the time budget runs out, so a large site is covered over several runs.
import { db } from '../db.js';
import { googlePost } from '../google.js';
import { gscConfigured } from './gsc.js';

export const SITE = process.env.SITE_URL || 'https://cloudopsdesk.in';
export const inspectionConfigured = gscConfigured;

export async function sitemapUrls() {
  const r = await fetch(`${SITE}/sitemap.xml`, { headers: { 'user-agent': 'cloudopsdesk-admin/1.0' } });
  if (!r.ok) throw new Error(`sitemap.xml returned ${r.status}`);
  return [...(await r.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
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
  const last = new Map((await sql`SELECT DISTINCT ON (url) url, checked_at FROM url_inspections ORDER BY url, checked_at DESC`).map((r) => [r.url, r.checked_at.getTime()]));
  const queue = [...urls].sort((a, b) => (last.get(a) || 0) - (last.get(b) || 0));
  let done = 0, failed = 0, permissionError = null;
  const worker = async () => {
    while (queue.length && Date.now() < deadline - 3000 && !permissionError) {
      const url = queue.shift();
      try {
        const r = await inspect(url);
        await sql`INSERT INTO url_inspections ${sql({ url, in_sitemap: inSitemap.has(url), ...r })}`;
        done++;
      } catch (e) {
        if (e.kind === 'permission') { permissionError = e; return; }
        failed++;
        await sql`INSERT INTO url_inspections (url, in_sitemap, error) VALUES (${url}, ${inSitemap.has(url)}, ${e.message})`;
      }
    }
  };
  await Promise.all(Array.from({ length: 5 }, worker));
  if (permissionError) throw permissionError;
  return { rows: done, detail: `${done} checked, ${failed} failed, ${queue.length} left for the next run` };
}
