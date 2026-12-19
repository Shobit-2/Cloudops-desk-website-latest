// Read models for the dashboard pages. Everything reads from the database (filled by the daily sync),
// except GA realtime. Periods end on the latest synced day of each source, so a sync delay never looks like a drop.
import { db, ensureSchema } from './db.js';
import { addDays } from './dates.js';

export const PERIODS = [7, 28, 90, 180, 365];
export const periodFrom = (url) => {
  const d = Number(new URL(url).searchParams.get('days'));
  return PERIODS.includes(d) ? d : 28;
};

async function window(table, days) {
  const [{ max }] = await db()`SELECT max(date)::text AS max FROM ${db()(table)}`;
  if (!max) return null;
  const end = max;
  const start = addDays(end, -(days - 1));
  return { start, end, prevStart: addDays(start, -days), prevEnd: addDays(start, -1) };
}

const n = (v) => (v == null ? null : Number(v));

// ---------- Search Console ----------
export async function search(days) {
  await ensureSchema();
  const sql = db();
  const w = await window('gsc_site_daily', days);
  if (!w) return { empty: true };
  const totals = async (a, b) => {
    const [r] = await sql`SELECT sum(clicks)::int AS clicks, sum(impressions)::int AS impressions,
      sum(position * impressions) / nullif(sum(impressions), 0) AS position, count(*)::int AS days
      FROM gsc_site_daily WHERE date BETWEEN ${a} AND ${b}`;
    return { clicks: n(r.clicks), impressions: n(r.impressions), ctr: r.impressions ? r.clicks / r.impressions : null, position: n(r.position), days: r.days };
  };
  const [current, previous, series, pages, queries, lastSync] = await Promise.all([
    totals(w.start, w.end),
    totals(w.prevStart, w.prevEnd),
    sql`SELECT date::text, clicks, impressions, ctr, position FROM gsc_site_daily WHERE date BETWEEN ${w.start} AND ${w.end} ORDER BY date`,
    grouped('gsc_page_daily', 'page', w),
    grouped('gsc_query_daily', 'query', w),
    sql`SELECT max(synced_at) AS at FROM gsc_site_daily`,
  ]);
  return { window: w, current, previous, series, pages, queries, syncedAt: lastSync[0].at };
}

async function grouped(table, col, w) {
  const sql = db();
  return sql`
    WITH cur AS (
      SELECT ${sql(col)} AS key, sum(clicks)::int AS clicks, sum(impressions)::int AS impressions,
        sum(position * impressions) / nullif(sum(impressions), 0) AS position
      FROM ${sql(table)} WHERE date BETWEEN ${w.start} AND ${w.end} GROUP BY 1),
    prev AS (
      SELECT ${sql(col)} AS key, sum(clicks)::int AS clicks, sum(impressions)::int AS impressions,
        sum(position * impressions) / nullif(sum(impressions), 0) AS position
      FROM ${sql(table)} WHERE date BETWEEN ${w.prevStart} AND ${w.prevEnd} GROUP BY 1)
    SELECT coalesce(cur.key, prev.key) AS key,
      cur.clicks, cur.impressions, cur.clicks::float / nullif(cur.impressions, 0) AS ctr, cur.position,
      prev.clicks AS prev_clicks, prev.impressions AS prev_impressions, prev.position AS prev_position
    FROM cur FULL OUTER JOIN prev ON cur.key = prev.key
    ORDER BY cur.impressions DESC NULLS LAST
    LIMIT 2000`;
}

// ---------- Analytics ----------
const PLATFORMS = [
  ['LinkedIn', /linkedin|lnkd\.in/i], ['Facebook', /facebook|^fb$|fb\.com/i], ['Instagram', /instagram/i],
  ['dev.to', /dev\.to/i], ['Hashnode', /hashnode/i], ['Quora', /quora/i], ['YouTube', /youtube|youtu\.be/i],
  ['WhatsApp', /whatsapp|wa\.me/i], ['AI assistants', /chatgpt|openai|perplexity|claude\.ai|gemini|copilot|you\.com/i],
  ['Google', /^google$/i], ['Bing', /^bing$/i], ['DuckDuckGo', /duckduckgo/i], ['Direct', /^\(direct\)$/i],
];
export const platformOf = (source) => (PLATFORMS.find(([, re]) => re.test(source)) || ['Other'])[0];

export async function traffic(days) {
  await ensureSchema();
  const sql = db();
  const w = await window('ga_daily', days);
  if (!w) return { empty: true };
  const totals = async (a, b) => {
    const [r] = await sql`SELECT sum(sessions)::int AS sessions, sum(engaged_sessions)::int AS engaged, sum(new_users)::int AS new_users,
      sum(page_views)::int AS page_views, sum(leads)::int AS leads, count(*)::int AS days
      FROM ga_daily WHERE date BETWEEN ${a} AND ${b}`;
    return { ...r, engagementRate: r.sessions ? r.engaged / r.sessions : null };
  };
  const [current, previous, series, sources, pages, lastSync] = await Promise.all([
    totals(w.start, w.end),
    totals(w.prevStart, w.prevEnd),
    sql`SELECT date::text, users, new_users, sessions, engaged_sessions, page_views, leads FROM ga_daily WHERE date BETWEEN ${w.start} AND ${w.end} ORDER BY date`,
    sql`SELECT source, medium, sum(sessions)::int AS sessions, sum(users)::int AS users, sum(engaged_sessions)::int AS engaged, sum(leads)::int AS leads
      FROM ga_source_daily WHERE date BETWEEN ${w.start} AND ${w.end} GROUP BY 1, 2`,
    sql`SELECT page, sum(views)::int AS views, sum(users)::int AS users, sum(leads)::int AS leads
      FROM ga_page_daily WHERE date BETWEEN ${w.start} AND ${w.end} GROUP BY 1 ORDER BY 2 DESC LIMIT 200`,
    sql`SELECT max(synced_at) AS at FROM ga_daily`,
  ]);
  const byPlatform = new Map();
  for (const s of sources) {
    const name = platformOf(s.source);
    const p = byPlatform.get(name) || { platform: name, sessions: 0, users: 0, engaged: 0, leads: 0, sources: new Set() };
    p.sessions += s.sessions; p.users += s.users; p.engaged += s.engaged; p.leads += s.leads; p.sources.add(`${s.source} / ${s.medium}`);
    byPlatform.set(name, p);
  }
  const platforms = [...byPlatform.values()].map((p) => ({ ...p, sources: [...p.sources] })).sort((a, b) => b.sessions - a.sessions);
  return { window: w, current, previous, series, platforms, pages, syncedAt: lastSync[0].at };
}

// ---------- Indexing ----------
export async function indexing() {
  await ensureSchema();
  const sql = db();
  const [rows, pages] = await Promise.all([
    sql`SELECT DISTINCT ON (url) url, checked_at, verdict, coverage, indexing_state, robots_state, page_fetch,
      last_crawl, google_canonical, user_canonical, in_sitemap, error
      FROM url_inspections ORDER BY url, checked_at DESC`,
    sql`SELECT url, status, redirect_to, canonical, robots, x_robots, in_sitemap, checked_at FROM crawl_pages`,
  ]);
  // Every sitemap URL the crawler knows, joined with Google's view of it (if inspected yet).
  const byUrl = new Map(rows.map((r) => [r.url, { ...r }]));
  for (const p of pages) {
    const r = byUrl.get(p.url) || { url: p.url, in_sitemap: p.in_sitemap };
    r.http_status = p.status; r.redirect_to = p.redirect_to; r.page_canonical = p.canonical;
    r.noindex = /noindex/i.test(`${p.robots || ''} ${p.x_robots || ''}`); r.crawled_at = p.checked_at;
    byUrl.set(p.url, r);
  }
  return { urls: [...byUrl.values()], inspected: rows.length, siteUrl: process.env.GSC_SITE_URL || null };
}

// ---------- Technical audit ----------
export async function audit() {
  await ensureSchema();
  const sql = db();
  const [runs, pages, issues, psi] = await Promise.all([
    sql`SELECT * FROM crawl_runs WHERE status <> 'running' OR started_at > now() - interval '5 minutes' ORDER BY started_at DESC LIMIT 10`,
    sql`SELECT url, status, redirect_to, ms, bytes, title, description, canonical, robots, h1_count, h1, words, internal_links, inlinks,
      images, images_no_alt, schema_types, in_sitemap, error, checked_at FROM crawl_pages ORDER BY url`,
    sql`SELECT key, rule, severity, url, detail, first_seen, last_seen, status, resolved_at, ignored_at FROM audit_issues
      WHERE status <> 'resolved' OR resolved_at > now() - interval '30 days' ORDER BY last_seen DESC`,
    sql`SELECT DISTINCT ON (url) url, checked_at, score, lcp_ms, cls::float, tbt_ms, fcp_ms, si_ms, field_lcp_ms, field_inp_ms, field_cls::float, field_category, error
      FROM psi_results WHERE strategy = 'mobile' ORDER BY url, checked_at DESC`,
  ]);
  const open = issues.filter((i) => i.status === 'open');
  const sitemapPages = pages.filter((p) => p.in_sitemap);
  const withError = new Set(open.filter((i) => i.severity === 'error').map((i) => i.url));
  return {
    lastRun: runs.find((r) => r.scope === 'full') || null, runs,
    pages, issues, psi,
    summary: {
      pages: sitemapPages.length,
      healthy: sitemapPages.length ? sitemapPages.filter((p) => !withError.has(p.url)).length : null,
      open: { error: open.filter((i) => i.severity === 'error').length, warning: open.filter((i) => i.severity === 'warning').length, notice: open.filter((i) => i.severity === 'notice').length },
      ignored: issues.filter((i) => i.status === 'ignored').length,
      resolved30d: issues.filter((i) => i.status === 'resolved').length,
    },
  };
}

// ---------- dev.to ----------
export async function devto() {
  await ensureSchema();
  const sql = db();
  const [{ max }] = await sql`SELECT max(date)::text AS max FROM devto_daily`;
  if (!max) return { empty: true };
  const rows = await sql`
    SELECT cur.article_id, cur.title, cur.url, cur.published, cur.published_at, cur.views, cur.reactions, cur.comments,
      wk.views AS views_7d_ago, wk.reactions AS reactions_7d_ago
    FROM devto_daily cur
    LEFT JOIN devto_daily wk ON wk.article_id = cur.article_id AND wk.date = ${addDays(max, -7)}
    WHERE cur.date = ${max} ORDER BY cur.views DESC NULLS LAST`;
  return { date: max, articles: rows };
}

// ---------- Integrations ----------
export async function syncStatus() {
  await ensureSchema();
  return db()`
    SELECT s.source,
      (SELECT max(finished_at) FROM sync_runs WHERE source = s.source AND status = 'ok') AS last_ok,
      (SELECT row_to_json(r) FROM (SELECT status, started_at, finished_at, rows, detail, trigger FROM sync_runs
        WHERE source = s.source ORDER BY started_at DESC LIMIT 1) r) AS last_run,
      (SELECT row_to_json(r) FROM (SELECT finished_at, detail FROM sync_runs
        WHERE source = s.source AND status = 'error' ORDER BY started_at DESC LIMIT 1) r) AS last_error
    FROM (SELECT DISTINCT source FROM sync_runs) s`;
}
