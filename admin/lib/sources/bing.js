// Bing Webmaster Tools (free) → bing_site_daily, bing_query_stats, bing_page_stats, bing_crawl_daily, bing_links.
// Actual data from Bing. Search stats per query and page are weekly in Bing; site totals and crawl stats are daily.
// Inbound links are what Bing knows about: a partial view, not a complete backlink index.
// Docs: https://learn.microsoft.com/en-us/bingwebmaster/ (JSON endpoints, API key in the query string).
import { db } from '../db.js';

export const bingConfigured = () => Boolean(process.env.BING_WEBMASTER_API_KEY);
const siteUrl = () => process.env.BING_SITE_URL || 'https://cloudopsdesk.in/';
const BASE = 'https://ssl.bing.com/webmaster/api.svc/json/';

// "/Date(1316156400000-0700)/" → "2011-09-16" (the day in the offset Bing states).
export function bingDate(v) {
  const m = /\/Date\((-?\d+)([+-]\d{4})?\)\//.exec(String(v || ''));
  if (!m) return null;
  let ms = Number(m[1]);
  if (m[2]) { const sign = m[2][0] === '-' ? -1 : 1; ms += sign * (Number(m[2].slice(1, 3)) * 60 + Number(m[2].slice(3))) * 60000; }
  return new Date(ms).toISOString().slice(0, 10);
}

export async function bingCall(method, params = {}) {
  const key = process.env.BING_WEBMASTER_API_KEY;
  const q = new URLSearchParams({ apikey: key, siteUrl: siteUrl(), ...params });
  let r;
  try { r = await fetch(`${BASE}${method}?${q}`, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(30_000) }); }
  catch (e) { throw new Error(`Bing ${method}: ${e.name === 'TimeoutError' ? 'timed out' : 'request failed'}`); }
  const j = await r.json().catch(() => null);
  if (!r.ok) {
    // Never echo the request URL: it contains the API key.
    const msg = j?.Message || `HTTP ${r.status}`;
    const err = new Error(`Bing ${method}: ${msg}${/InvalidApiKey/i.test(msg) ? ' (check BING_WEBMASTER_API_KEY)' : /NotAuthorized|NotVerified|SiteNotFound/i.test(msg) ? ` (is ${siteUrl()} verified in Bing Webmaster Tools?)` : ''}`);
    err.kind = /InvalidApiKey|NotAuthorized/i.test(msg) || r.status === 401 || r.status === 403 ? 'permission' : 'error';
    throw err;
  }
  return j?.d ?? j;
}

const arr = (v) => (Array.isArray(v) ? v : []);

async function replace(sql, table, rows, cols, keys) {
  if (!rows.length) return 0;
  const seen = new Set();
  const unique = rows.filter((r) => { const k = keys.map((c) => r[c]).join('\u0000'); if (seen.has(k)) return false; seen.add(k); return true; });
  const updates = cols.filter((c) => !keys.includes(c));
  for (let i = 0; i < unique.length; i += 1000) {
    await sql`INSERT INTO ${sql(table)} ${sql(unique.slice(i, i + 1000), ...cols)}
      ON CONFLICT (${sql(keys)}) DO UPDATE SET ${sql.unsafe(updates.map((c) => `${c} = EXCLUDED.${c}`).join(', '))}`;
  }
  return unique.length;
}

export async function syncBing({ deadline = Date.now() + 50_000 } = {}) {
  const sql = db();
  const [traffic, queries, pages, crawl] = await Promise.all([
    bingCall('GetRankAndTrafficStats'), bingCall('GetQueryStats'), bingCall('GetPageStats'), bingCall('GetCrawlStats'),
  ]);
  const stat = (key) => (r) => ({ date: bingDate(r.Date), [key]: String(r.Query || '').trim(), impressions: r.Impressions ?? 0, clicks: r.Clicks ?? 0,
    impr_position: r.AvgImpressionPosition > 0 ? r.AvgImpressionPosition : null, click_position: r.AvgClickPosition > 0 ? r.AvgClickPosition : null });
  let rows = 0;
  rows += await replace(sql, 'bing_site_daily', arr(traffic).map((r) => ({ date: bingDate(r.Date), impressions: r.Impressions ?? 0, clicks: r.Clicks ?? 0 })).filter((r) => r.date),
    ['date', 'impressions', 'clicks'], ['date']);
  const queryRows = arr(queries).map(stat('query')).filter((r) => r.date && r.query);
  const pageRows = arr(pages).map(stat('page')).filter((r) => r.date && r.page);
  rows += await replace(sql, 'bing_query_stats', queryRows, ['date', 'query', 'impressions', 'clicks', 'impr_position', 'click_position'], ['date', 'query']);
  rows += await replace(sql, 'bing_page_stats', pageRows, ['date', 'page', 'impressions', 'clicks', 'impr_position', 'click_position'], ['date', 'page']);
  rows += await replace(sql, 'bing_crawl_daily', arr(crawl).map((r) => ({
    date: bingDate(r.Date), crawled: r.CrawledPages ?? null, errors: r.CrawlErrors ?? null, in_index: r.InIndex ?? null, in_links: r.InLinks ?? null,
    code_4xx: r.Code4xx ?? null, code_5xx: r.Code5xx ?? null, blocked_robots: r.BlockedByRobotsTxt ?? null,
  })).filter((r) => r.date), ['date', 'crawled', 'errors', 'in_index', 'in_links', 'code_4xx', 'code_5xx', 'blocked_robots'], ['date']);

  // Inbound links per page of this site (current snapshot), paginated. The snapshot is replaced only after a complete,
  // well-formed read that lists at least one page (audit SYNC-01): a malformed or empty answer keeps the stored links.
  const links = [];
  let pagesRead = 0, total = 1, malformed = false;
  for (let page = 0; page < total && page < 20; page++) {
    if (Date.now() > deadline - 5000) break;
    const j = await bingCall('GetLinkCounts', { page: String(page) });
    if (!j || typeof j.TotalPages !== 'number' || !Array.isArray(j.Links)) { malformed = true; break; }
    total = j.TotalPages; pagesRead++;
    for (const l of j.Links) if (l?.Url) links.push({ url: l.Url, count: l.Count ?? 0 });
  }
  const complete = !malformed && pagesRead > 0 && pagesRead >= Math.min(total, 20);
  const [{ n: storedLinks }] = await sql`SELECT count(*)::int AS n FROM bing_links`;
  let linksWarning = null;
  if (complete && links.length) {
    // Complete read: replace the snapshot (pages Bing no longer lists drop out).
    await sql.begin(async (tx) => {
      await tx`DELETE FROM bing_links`;
      for (let i = 0; i < links.length; i += 1000) await tx`INSERT INTO bing_links ${tx(links.slice(i, i + 1000).map((l) => ({ ...l })), 'url', 'count')} ON CONFLICT (url) DO UPDATE SET count = EXCLUDED.count, synced_at = now()`;
    });
    rows += links.length;
  } else if (storedLinks && (malformed || (complete && !links.length))) {
    linksWarning = `Bing ${malformed ? 'sent an unreadable' : 'returned an empty'} inbound-links answer; the ${storedLinks} stored linked pages were kept`;
  }
  // Stats are upserted (never deleted), so an empty answer cannot remove history; it is still flagged when that table
  // already has data, because then Bing should have sent rows.
  const empty = [];
  for (const [label, v, table] of [['site totals', traffic, 'bing_site_daily'], ['searches', queries, 'bing_query_stats'], ['pages', pages, 'bing_page_stats'], ['crawl stats', crawl, 'bing_crawl_daily']]) {
    if (arr(v).length) continue;
    const [{ n }] = await sql`SELECT count(*)::int AS n FROM ${sql(table)}`;
    if (n) empty.push(label);
  }
  const warning = [empty.length ? `Bing returned no ${empty.join(', ')}; stored data kept` : null, linksWarning].filter(Boolean).join('; ');
  const dates = arr(traffic).map((r) => bingDate(r.Date)).filter(Boolean).sort();
  // Say what was stored (not just received), with the weekly rows' own dates, so a gap is visible on Integrations.
  const span = (list) => { const d = list.map((r) => r.date).sort(); return d.length ? ` (weeks ${d[0]} to ${d.at(-1)})` : ''; };
  return { rows, detail: `${dates[0] || '?'} to ${dates.at(-1) || '?'} · ${queryRows.length} of ${arr(queries).length} search rows stored${span(queryRows)}, ${pageRows.length} of ${arr(pages).length} page rows stored${span(pageRows)}, ${links.length} linked pages`,
    ...(warning ? { warning } : {}) };
}
