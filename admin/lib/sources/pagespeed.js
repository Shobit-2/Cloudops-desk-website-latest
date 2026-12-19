// PageSpeed Insights (Lighthouse lab data, plus Chrome UX Report field data when Google has enough visits).
// Each test takes 10-30 s, so the daily run checks a few pages: never-tested pages first, then the oldest.
import { plural } from '../text.js';
import { db } from '../db.js';
import { SITE, sitemapUrls } from './inspection.js';

export const pagespeedConfigured = () => Boolean(process.env.PAGESPEED_API_KEY);

export async function runPsi(url, strategy = 'mobile', timeoutMs = 45_000) {
  const q = new URLSearchParams({ url, strategy, category: 'performance', key: process.env.PAGESPEED_API_KEY });
  const r = await fetch(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${q}`, { signal: AbortSignal.timeout(timeoutMs) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const e = new Error(`PageSpeed ${r.status}: ${j.error?.message || 'error'}`);
    e.kind = r.status === 400 && /key/i.test(j.error?.message || '') || r.status === 403 ? 'permission' : r.status === 429 ? 'rate_limit' : 'error';
    throw e;
  }
  const a = j.lighthouseResult?.audits || {};
  const num = (k) => (a[k]?.numericValue == null ? null : a[k].numericValue);
  const le = j.loadingExperience;
  const field = le && !le.origin_fallback && le.metrics ? le.metrics : null; // page-level field data only
  const score = j.lighthouseResult?.categories?.performance?.score;
  return {
    score: score == null ? null : Math.round(score * 100),
    lcp_ms: num('largest-contentful-paint') == null ? null : Math.round(num('largest-contentful-paint')),
    cls: num('cumulative-layout-shift'), tbt_ms: num('total-blocking-time') == null ? null : Math.round(num('total-blocking-time')),
    fcp_ms: num('first-contentful-paint') == null ? null : Math.round(num('first-contentful-paint')),
    si_ms: num('speed-index') == null ? null : Math.round(num('speed-index')),
    field_lcp_ms: field?.LARGEST_CONTENTFUL_PAINT_MS?.percentile ?? null,
    field_inp_ms: field?.INTERACTION_TO_NEXT_PAINT?.percentile ?? null,
    field_cls: field?.CUMULATIVE_LAYOUT_SHIFT_SCORE?.percentile == null ? null : field.CUMULATIVE_LAYOUT_SHIFT_SCORE.percentile / 100,
    field_category: field ? le.overall_category || null : null,
  };
}

export async function syncPagespeed({ deadline = Date.now() + 50_000, urls: only } = {}) {
  const sql = db();
  const urls = only || (await sitemapUrls());
  const last = new Map((await sql`SELECT DISTINCT ON (url) url, checked_at FROM psi_results WHERE strategy = 'mobile' AND error IS NULL ORDER BY url, checked_at DESC`).map((r) => [r.url, r.checked_at.getTime()]));
  const home = `${SITE}/`;
  const queue = [...urls].sort((a, b) => (last.get(a) || (a === home || a === SITE ? -1 : 0)) - (last.get(b) || (b === home || b === SITE ? -1 : 0)));
  let done = 0, failed = 0, fatal = null;
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (queue.length && !fatal && deadline - Date.now() > 20_000) {
      const url = queue.shift();
      try {
        const r = await runPsi(url, 'mobile', Math.min(45_000, deadline - Date.now() - 2000));
        await sql`INSERT INTO psi_results ${sql({ url, strategy: 'mobile', ...r })}`;
        done++;
      } catch (e) {
        if (e.kind === 'permission' || e.kind === 'rate_limit') { fatal = e; queue.unshift(url); return; }
        failed++;
        await sql`INSERT INTO psi_results (url, strategy, error) VALUES (${url}, 'mobile', ${e.name === 'TimeoutError' ? 'timed out' : e.message})`;
      }
    }
  }));
  await sql`DELETE FROM psi_results WHERE checked_at < now() - interval '400 days'`;
  if (fatal && !done) throw fatal;
  return { rows: done, detail: `${plural(done, 'pages')} tested (mobile), ${failed} failed, ${queue.length} waiting for the next runs${fatal ? `; stopped: ${fatal.message}` : ''}` };
}
