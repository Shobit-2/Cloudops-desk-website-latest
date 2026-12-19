// Read model for the Bing page and the Backlinks page. Actual Bing data; missing data stays null, never zero.
import { db, ensureSchema } from './db.js';
import { bingConfigured } from './sources/bing.js';
import { fillDays, window } from './queries.js';
import { addDays, today } from './dates.js';

export async function bingOverview(days) {
  await ensureSchema();
  const sql = db();
  const configured = bingConfigured();
  const w = await window('bing_site_daily', days);
  if (!w) return { configured, empty: true };
  const totals = async (a, b) => {
    const [r] = await sql`SELECT sum(impressions)::int AS impressions, sum(clicks)::int AS clicks, count(*)::int AS days FROM bing_site_daily WHERE date BETWEEN ${a} AND ${b}`;
    return { ...r, ctr: r.impressions ? r.clicks / r.impressions : null };
  };
  // Query and page stats are weekly rows in Bing, dated by week, and that date can be later than the last day of the
  // daily site totals (found live 19 Dec 2026: 2 query rows stored, none shown). So each table gets its own period:
  // the same number of days, ending at its latest week. The range is returned so the page can state it.
  const stats = async (table, col) => {
    const [r] = await sql`SELECT max(date)::text AS last FROM ${sql(table)} WHERE date <= ${today()}`;
    if (!r.last) return { range: null, rows: [] };
    const start = addDays(r.last, -(days - 1));
    const rows = await sql`SELECT ${sql(col)} AS key, sum(impressions)::int AS impressions, sum(clicks)::int AS clicks,
      sum(impr_position * impressions) / nullif(sum(impressions) FILTER (WHERE impr_position IS NOT NULL), 0) AS position
      FROM ${sql(table)} WHERE date BETWEEN ${start} AND ${r.last} GROUP BY 1 ORDER BY 2 DESC LIMIT 500`;
    return { range: { start, end: r.last }, rows };
  };
  const [current, previous, series, queries, pages, crawl, [latestCrawl], [synced]] = await Promise.all([
    totals(w.start, w.end), w.comparable ? totals(w.prevStart, w.prevEnd) : null,
    sql`SELECT date::text, impressions, clicks FROM bing_site_daily WHERE date BETWEEN ${w.start} AND ${w.end} ORDER BY date`,
    stats('bing_query_stats', 'query'), stats('bing_page_stats', 'page'),
    sql`SELECT date::text, crawled, errors, in_index, in_links, code_4xx, code_5xx, blocked_robots FROM bing_crawl_daily
      WHERE date BETWEEN ${w.start} AND ${w.end} ORDER BY date`,
    // The latest crawl is read without the traffic window, like the Backlinks page (audit DA-13): crawl rows can be a
    // day ahead of the site traffic rows, and both pages must show the same latest day.
    sql`SELECT date::text, crawled, errors, in_index, in_links, code_4xx, code_5xx, blocked_robots FROM bing_crawl_daily
      WHERE date <= ${today()} ORDER BY date DESC LIMIT 1`,
    sql`SELECT max(synced_at) AS at FROM bing_site_daily`,
  ]);
  const num = (rows) => rows.map((r) => ({ ...r, position: r.position == null ? null : Number(r.position) }));
  return {
    configured, window: w, current, previous, syncedAt: synced.at,
    series: fillDays(series, w, ['impressions', 'clicks']),
    queries: num(queries.rows), pages: num(pages.rows), queriesRange: queries.range, pagesRange: pages.range, crawl, latestCrawl: latestCrawl || null,
  };
}

export async function backlinks() {
  await ensureSchema();
  const sql = db();
  const [links, [meta], [latest]] = await Promise.all([
    sql`SELECT url, count FROM bing_links ORDER BY count DESC, url`,
    sql`SELECT max(synced_at) AS at, sum(count)::int AS total, count(*)::int AS pages FROM bing_links`,
    sql`SELECT date::text, in_links FROM bing_crawl_daily WHERE in_links IS NOT NULL AND date <= ${today()} ORDER BY date DESC LIMIT 1`,
  ]);
  return { configured: bingConfigured(), links, syncedAt: meta.at, total: meta.pages ? meta.total : null, linkedPages: meta.pages, crawlInLinks: latest || null };
}
