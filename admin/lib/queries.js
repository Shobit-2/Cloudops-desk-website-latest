// Read models for the dashboard pages. Everything reads from the database (filled by the daily sync),
// except GA realtime and the 24 h views. Syncs store complete days only, so periods end on the latest complete day
// (audit COD-010). A comparison is only made when the previous period is fully covered by stored data (COD-011).
import { db, ensureSchema } from './db.js';
import { addDays, today } from './dates.js';
import { googleNoindex } from './sources/crawl.js';
import { UNKNOWN_COVERAGE } from './sources/inspection.js';
import { connection } from './googleOauth.js';

export const PERIODS = [7, 28, 90, 180, 365];
// days=1 means "last 24 hours" and is only accepted where a page supports it (fetched live by the hour).
export const periodFrom = (url, { allow24 = false } = {}) => {
  const d = Number(new URL(url).searchParams.get('days'));
  if (d === 1) return allow24 ? 1 : 7;
  return PERIODS.includes(d) ? d : 28;
};

// First stored day of the table (and rows) a figure is actually read from (audit DA-08): a breakdown or lead field
// added later must not be compared using the coverage of an older table.
export async function firstDate(table, where) {
  const sql = db();
  const [{ min }] = await sql`SELECT min(date)::text AS min FROM ${sql(table)} WHERE date <= ${today()} ${where || sql``}`;
  return min;
}

// The period ends on the table's latest stored day, never later than today (a future-dated row must not move every
// window, audit DA-12). The previous period is comparable only when the rows read start before it.
export async function window(table, days, { where } = {}) {
  const sql = db();
  const [{ min, max }] = await sql`SELECT min(date)::text AS min, max(date)::text AS max FROM ${sql(table)}
    WHERE date <= ${today()} ${where || sql``}`;
  if (!max) return null;
  const end = max;
  const start = addDays(end, -(days - 1));
  const prevStart = addDays(start, -days);
  const prevEnd = addDays(start, -1);
  // A day with no stored row is not proof of a gap: Search Console and Analytics return no row for a day with
  // nothing in it. Lost history from empty sync answers is prevented at the sync instead (audit SYNC-01).
  const comparable = min <= prevStart;
  return { start, end, prevStart, prevEnd, first: min, comparable };
}
// Comparable only if every table read also starts before the previous period.
async function alsoCovered(w, tables) {
  if (!w.comparable) return w;
  const firsts = await Promise.all([...new Set(tables)].map((t) => firstDate(t)));
  return { ...w, comparable: firsts.every((f) => f != null && f <= w.prevStart) };
}
// Without full history for the previous period, its numbers would make every change look like growth: drop them.
const NO_PREV = { clicks: null, impressions: null, ctr: null, position: null };
// One point per day (audit COD-023): days before the source's first stored day are unknown (null); later days without
// a row had no activity (0 for counts, null for ratios).
export function fillDays(rows, w, zero, unknownRatio = []) {
  const byDate = new Map(rows.map((r) => [r.date, r]));
  const out = [];
  for (let d = w.start; d <= w.end; d = addDays(d, 1)) {
    if (byDate.has(d)) { out.push(byDate.get(d)); continue; }
    const known = d >= w.first;
    out.push(Object.fromEntries([['date', d], ...zero.map((k) => [k, known ? 0 : null]), ...unknownRatio.map((k) => [k, null])]));
  }
  return out;
}

const n = (v) => (v == null ? null : Number(v));

// ---------- Search Console ----------
// Filters: country + device (from the country x device breakdown) or page + search text (from page x search rows).
// The two kinds cannot be combined: Google's stored breakdowns do not cross them.
export const DEVICES = ['DESKTOP', 'MOBILE', 'TABLET'];
export function searchFilters(url) {
  const q = new URL(url).searchParams;
  const text = (k) => { const v = (q.get(k) || '').trim(); return v && v.length <= 200 ? v : null; };
  const country = /^[a-z]{3}$/.test(q.get('country') || '') ? q.get('country') : null;
  const device = DEVICES.includes(q.get('device')) ? q.get('device') : null;
  return { country, device, page: text('page'), query: text('query') };
}
const like = (v) => `%${v.replace(/[\\%_]/g, '\\$&')}%`;
// The page filter matches the URL path only (audit DA-10): "cloudopsdesk", "https" or "/" must not match every page.
// A URL typed into the filter ("https://cloudopsdesk.in/x" or "cloudopsdesk.in/x") is reduced to its path, and "/"
// alone means the homepage.
const HOST = '^[a-z][a-z0-9+.-]*://[^/]*';
const pathText = (v) => v.replace(new RegExp(HOST, 'i'), '').replace(/^(www\.)?[a-z0-9-]+(\.[a-z0-9-]+)+(?=\/)/i, '').replace(/(.)\/+$/, '$1') || '/';
export const urlPath = (u) => String(u).replace(new RegExp(HOST, 'i'), '').replace(/\/+$/, '') || '/';

// http/https, www and trailing-slash variants of one page are one row (audit DA-10). Figures are added up, positions
// weighted by impressions; the key is the variant with most impressions and `variants` lists them all.
export function mergeUrlVariants(rows) {
  const m = new Map();
  const acc = (x, r, p) => {
    const c = r[`${p}clicks`], i = r[`${p}impressions`], pos = r[`${p}position`];
    if (c == null && i == null) return;
    x[`${p}clicks`] = (x[`${p}clicks`] ?? 0) + (c ?? 0); x[`${p}impressions`] = (x[`${p}impressions`] ?? 0) + (i ?? 0);
    if (pos != null && i) { x[`${p}pw`] = (x[`${p}pw`] ?? 0) + Number(pos) * i; x[`${p}pi`] = (x[`${p}pi`] ?? 0) + i; }
  };
  for (const r of rows) {
    const k = urlPath(r.key);
    const x = m.get(k) || { key: r.key, best: -1, variants: [], clicks: null, impressions: null, prev_clicks: null, prev_impressions: null };
    const weight = Math.max(r.impressions ?? 0, r.prev_impressions ?? 0);
    if (weight > x.best) { x.key = r.key; x.best = weight; }
    x.variants.push(r.key); acc(x, r, ''); acc(x, r, 'prev_'); m.set(k, x);
  }
  return [...m.values()].map(({ best, pw, pi, prev_pw: ppw, prev_pi: ppi, ...x }) => ({
    ...x, ctr: x.impressions ? x.clicks / x.impressions : null,
    position: pi ? pw / pi : null, prev_position: ppi ? ppw / ppi : null,
  }));
}

export async function search(days, f = {}) {
  await ensureSchema();
  const sql = db();
  let w = await window('gsc_site_daily', days);
  if (!w) return { empty: true };
  const textMode = Boolean(f.page || f.query);
  const segMode = !textMode && Boolean(f.country || f.device);
  // Each filter reads the rows Google counts it by (audit COD-018, DA-02): a page filter alone reads page totals,
  // a search filter alone reads search totals (one impression per search, not per page shown). Only both together
  // need page x search rows, where a search shown with two pages counts twice; `basis` says so for the page to label.
  const table = segMode ? 'gsc_segment_daily' : !textMode ? 'gsc_site_daily'
    : f.page && f.query ? 'gsc_page_query_daily' : f.page ? 'gsc_page_daily' : 'gsc_query_daily';
  const pagesTable = f.query ? 'gsc_page_query_daily' : 'gsc_page_daily';
  const queriesTable = f.page ? 'gsc_page_query_daily' : 'gsc_query_daily';
  const pagePath = f.page ? pathText(f.page) : null;
  const pathSql = sql`coalesce(nullif(regexp_replace(page, ${HOST}, '', 'i'), ''), '/')`;
  const pageCond = !f.page ? sql`` : pagePath === '/' ? sql`AND ${pathSql} = '/'` : sql`AND ${pathSql} ILIKE ${like(pagePath)}`;
  const queryCond = f.query ? sql`AND query ILIKE ${like(f.query)}` : sql``;
  const condFor = (t) => sql`${t.includes('page') ? pageCond : sql``} ${t.includes('query') ? queryCond : sql``}`;
  const cond = textMode ? condFor(table)
    : segMode ? sql`${f.country ? sql`AND country = ${f.country}` : sql``} ${f.device ? sql`AND device = ${f.device}` : sql``}` : sql``;
  w = await alsoCovered(w, segMode ? [table] : [table, pagesTable, queriesTable]);
  const totals = async (a, b) => {
    const [r] = await sql`SELECT sum(clicks)::int AS clicks, sum(impressions)::int AS impressions,
      sum(position * impressions) / nullif(sum(impressions), 0) AS position, count(DISTINCT date)::int AS days
      FROM ${sql(table)} WHERE date BETWEEN ${a} AND ${b} ${cond}`;
    return { clicks: n(r.clicks), impressions: n(r.impressions), ctr: r.impressions ? r.clicks / r.impressions : null, position: n(r.position), days: r.days };
  };
  const [current, previous, series, pages, queries, segments, lastSync] = await Promise.all([
    totals(w.start, w.end),
    totals(w.prevStart, w.prevEnd),
    sql`SELECT date::text, sum(clicks)::int AS clicks, sum(impressions)::int AS impressions,
      sum(clicks)::float / nullif(sum(impressions), 0) AS ctr, sum(position * impressions) / nullif(sum(impressions), 0) AS position
      FROM ${sql(table)} WHERE date BETWEEN ${w.start} AND ${w.end} ${cond} GROUP BY date ORDER BY date`,
    segMode ? null : grouped(pagesTable, 'page', w, condFor(pagesTable)),
    segMode ? null : grouped(queriesTable, 'query', w, condFor(queriesTable)),
    sql`SELECT country, device, sum(clicks)::int AS clicks, sum(impressions)::int AS impressions,
      sum(position * impressions) / nullif(sum(impressions), 0) AS position
      FROM gsc_segment_daily WHERE date BETWEEN ${w.start} AND ${w.end} GROUP BY 1, 2`,
    sql`SELECT max(synced_at) AS at FROM gsc_site_daily`,
  ]);
  const sumBy = (key) => Object.values(segments.reduce((m, r) => {
    const k = r[key]; m[k] ||= { key: k, clicks: 0, impressions: 0, pw: 0 };
    m[k].clicks += r.clicks; m[k].impressions += r.impressions; m[k].pw += (r.position ?? 0) * r.impressions; return m;
  }, {})).map(({ pw, ...r }) => ({ ...r, ctr: r.impressions ? r.clicks / r.impressions : null, position: r.impressions ? pw / r.impressions : null }))
    .sort((a, b) => b.impressions - a.impressions);
  const level = (t) => ({ gsc_site_daily: 'site', gsc_segment_daily: 'segment', gsc_page_daily: 'page', gsc_query_daily: 'search', gsc_page_query_daily: 'page × search' })[t];
  return {
    window: w, filters: f, mode: textMode ? 'text' : segMode ? 'segment' : 'all',
    basis: { totals: level(table), pages: segMode ? null : level(pagesTable), queries: segMode ? null : level(queriesTable) },
    current, previous: w.comparable ? previous : { ...NO_PREV, days: previous.days },
    series: fillDays(series, w, ['clicks', 'impressions'], ['ctr', 'position']),
    pages: pages && mergeUrlVariants(pages).sort(byImpr(w.comparable)), queries,
    countries: sumBy('country'), devices: sumBy('device'),
    syncedAt: lastSync[0].at,
  };
}
// Current impressions first; with a comparison, rows that only existed before ("lost") follow by their old size.
const byImpr = (cmp) => (a, b) => (cmp ? Math.max(b.impressions ?? 0, b.prev_impressions ?? 0) - Math.max(a.impressions ?? 0, a.prev_impressions ?? 0)
  : (b.impressions ?? 0) - (a.impressions ?? 0)) || String(a.key).localeCompare(String(b.key));

async function grouped(table, col, w, cond) {
  const sql = db();
  cond ||= sql``;
  const agg = (a, b) => sql`SELECT ${sql(col)} AS key, sum(clicks)::int AS clicks, sum(impressions)::int AS impressions,
    sum(position * impressions) / nullif(sum(impressions), 0) AS position
    FROM ${sql(table)} WHERE date BETWEEN ${a} AND ${b} ${cond} GROUP BY 1`;
  // Without a comparable previous period its rows are not read at all: they would show as blank rows that exist only
  // in the hidden period and would set the order (audit DA-03).
  if (!w.comparable) {
    return sql`SELECT key, clicks, impressions, clicks::float / nullif(impressions, 0) AS ctr, position,
      NULL::int AS prev_clicks, NULL::int AS prev_impressions, NULL::float AS prev_position
      FROM (${agg(w.start, w.end)}) cur ORDER BY impressions DESC, key LIMIT 2000`;
  }
  return sql`
    WITH cur AS (${agg(w.start, w.end)}), prev AS (${agg(w.prevStart, w.prevEnd)})
    SELECT coalesce(cur.key, prev.key) AS key,
      cur.clicks, cur.impressions, cur.clicks::float / nullif(cur.impressions, 0) AS ctr, cur.position,
      prev.clicks AS prev_clicks, prev.impressions AS prev_impressions, prev.position AS prev_position
    FROM cur FULL OUTER JOIN prev ON cur.key = prev.key
    ORDER BY greatest(coalesce(cur.impressions, 0), coalesce(prev.impressions, 0)) DESC, coalesce(cur.key, prev.key)
    LIMIT 2000`; // ordered by the larger of both periods, so rows that only existed before ("lost") are kept (audit COD-017)
}

// ---------- Search opportunities ----------
// Rule-based finders over real Search Console rows. Thresholds are listed so the page can show them.
export const OPP = {
  striking: { minImpr: 10, from: 5, to: 20 }, // average position 5.0–20.0 inclusive, the same rule as Overview
  lowCtr: { maxPos: 10, minImpr: 50, ratio: 0.5, minPeerImpr: 100 },
  change: { minImpr: 50, pct: 0.3 },
  cannibal: { minImpr: 30, pageImpr: 10, share: 0.1 },
  fresh: { minImpr: 5 },
  lost: { minImpr: 20 },
};
const bucket = (p) => (p <= 3.5 ? '1–3' : p <= 6.5 ? '4–6' : '7–10');

export async function opportunities(days) {
  await ensureSchema();
  const sql = db();
  const w0 = await window('gsc_site_daily', days);
  if (!w0) return { empty: true };
  const w = await alsoCovered(w0, ['gsc_page_daily', 'gsc_query_daily']);
  const pair = (a, b) => sql`SELECT page, query, sum(clicks)::int AS clicks, sum(impressions)::int AS impressions,
      sum(position * impressions) / nullif(sum(impressions), 0) AS position
      FROM gsc_page_query_daily WHERE date BETWEEN ${a} AND ${b} GROUP BY 1, 2`;
  const [cur, pages, queries] = await Promise.all([
    pair(w.start, w.end),
    grouped('gsc_page_daily', 'page', w),
    grouped('gsc_query_daily', 'query', w),
  ]);
  const hasPrev = w.comparable;
  const ctr = (r) => (r.impressions ? r.clicks / r.impressions : null);

  const striking = cur.filter((r) => r.impressions >= OPP.striking.minImpr && r.position >= OPP.striking.from && r.position <= OPP.striking.to)
    .map((r) => ({ ...r, ctr: ctr(r) })).sort((a, b) => b.impressions - a.impressions);

  // Compare each search with the site's own other searches at a similar position (leave-one-out), not an outside benchmark.
  const peers = {};
  for (const r of cur) if (r.position <= OPP.lowCtr.maxPos) { const b = (peers[bucket(r.position)] ||= { c: 0, i: 0 }); b.c += r.clicks; b.i += r.impressions; }
  const lowCtr = cur.filter((r) => r.position <= OPP.lowCtr.maxPos && r.impressions >= OPP.lowCtr.minImpr).flatMap((r) => {
    const b = peers[bucket(r.position)]; const pi = b.i - r.impressions; const pc = b.c - r.clicks;
    if (pi < OPP.lowCtr.minPeerImpr) return [];
    const peerCtr = pc / pi;
    if (!(ctr(r) < peerCtr * OPP.lowCtr.ratio)) return [];
    return [{ ...r, ctr: ctr(r), bucket: bucket(r.position), peer_ctr: peerCtr, missed_clicks: Math.round(r.impressions * peerCtr - r.clicks) }];
  }).sort((a, b) => b.missed_clicks - a.missed_clicks);

  const moved = (rows, dir) => (hasPrev ? rows.filter((r) => {
    const c = r.impressions ?? 0; const p = r.prev_impressions ?? 0;
    return dir < 0 ? p >= OPP.change.minImpr && c <= p * (1 - OPP.change.pct) : c >= OPP.change.minImpr && c >= p * (1 + OPP.change.pct);
  }).map((r) => ({ ...r, change: (r.prev_impressions ? ((r.impressions ?? 0) - r.prev_impressions) / r.prev_impressions : null) }))
    .sort((a, b) => dir * (((b.impressions ?? 0) - (b.prev_impressions ?? 0)) - ((a.impressions ?? 0) - (a.prev_impressions ?? 0)))) : null);

  const byQuery = cur.reduce((m, r) => { (m[r.query] ||= []).push(r); return m; }, {});
  const cannibal = Object.entries(byQuery).flatMap(([query, rows]) => {
    const total = rows.reduce((a, r) => a + r.impressions, 0);
    const competing = rows.filter((r) => r.impressions >= OPP.cannibal.pageImpr && r.impressions / total >= OPP.cannibal.share);
    if (total < OPP.cannibal.minImpr || competing.length < 2) return [];
    return [{ query, impressions: total, pages: competing.sort((a, b) => b.impressions - a.impressions).map((r) => ({ page: r.page, impressions: r.impressions, clicks: r.clicks, position: r.position })) }];
  }).sort((a, b) => b.impressions - a.impressions);

  return {
    window: w, hasPrev, thresholds: OPP,
    striking, lowCtr, cannibal,
    declining: { pages: moved(pages, -1), queries: moved(queries, -1) },
    rising: { pages: moved(pages, 1), queries: moved(queries, 1) },
    fresh: hasPrev ? queries.filter((r) => r.impressions >= OPP.fresh.minImpr && r.prev_impressions == null) : null,
    lost: hasPrev ? queries.filter((r) => r.impressions == null && r.prev_impressions >= OPP.lost.minImpr) : null,
  };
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
    // No users column in breakdowns: daily visitor counts can't be added up across days (audit COD-016).
    sql`SELECT source, medium, sum(sessions)::int AS sessions, sum(engaged_sessions)::int AS engaged, sum(leads)::int AS leads
      FROM ga_source_daily WHERE date BETWEEN ${w.start} AND ${w.end} GROUP BY 1, 2`,
    sql`SELECT page, sum(views)::int AS views, sum(leads)::int AS leads
      FROM ga_page_daily WHERE date BETWEEN ${w.start} AND ${w.end} GROUP BY 1 ORDER BY 2 DESC LIMIT 200`,
    sql`SELECT max(synced_at) AS at FROM ga_daily`,
  ]);
  const byPlatform = new Map();
  for (const s of sources) {
    const name = platformOf(s.source);
    const p = byPlatform.get(name) || { platform: name, sessions: 0, engaged: 0, leads: 0, sources: new Set() };
    p.sessions += s.sessions; p.engaged += s.engaged; p.leads += s.leads; p.sources.add(`${s.source} / ${s.medium}`);
    byPlatform.set(name, p);
  }
  const platforms = [...byPlatform.values()].map((p) => ({ ...p, sources: [...p.sources] })).sort((a, b) => b.sessions - a.sessions);
  const NO_PREV_GA = { sessions: null, engaged: null, new_users: null, page_views: null, leads: null, engagementRate: null };
  return { window: w, current, previous: w.comparable ? previous : { ...NO_PREV_GA, days: previous.days },
    series: fillDays(series, w, ['users', 'new_users', 'sessions', 'engaged_sessions', 'page_views', 'leads']), platforms, pages, syncedAt: lastSync[0].at };
}

// ---------- Indexing ----------
export async function indexing() {
  await ensureSchema();
  const sql = db();
  const [rows, pages, lastKnown, google] = await Promise.all([
    // Latest successful check per URL; a later failed check is shown beside it, never instead of it (audit COD-012).
    sql`WITH ok AS (SELECT DISTINCT ON (url) * FROM url_inspections WHERE error IS NULL ORDER BY url, checked_at DESC),
      bad AS (SELECT DISTINCT ON (url) url, checked_at, error, in_sitemap FROM url_inspections WHERE error IS NOT NULL ORDER BY url, checked_at DESC)
      SELECT url, coalesce(ok.checked_at, bad.checked_at) AS checked_at, ok.verdict, ok.coverage, ok.indexing_state, ok.robots_state, ok.page_fetch,
        ok.last_crawl, ok.google_canonical, ok.user_canonical, coalesce(ok.in_sitemap, bad.in_sitemap) AS in_sitemap,
        CASE WHEN ok.url IS NULL THEN bad.error END AS error,
        CASE WHEN ok.url IS NOT NULL AND bad.checked_at > ok.checked_at THEN bad.error END AS last_error,
        CASE WHEN ok.url IS NOT NULL AND bad.checked_at > ok.checked_at THEN bad.checked_at END AS last_error_at
      FROM ok FULL JOIN bad USING (url)`,
    sql`SELECT url, status, redirect_to, canonical, robots, x_robots, in_sitemap, checked_at FROM crawl_pages`,
    // The latest known (not "unknown") state of each URL, for when the API answers "URL is unknown to Google".
    sql`SELECT DISTINCT ON (url) url, verdict, coverage, checked_at FROM url_inspections
      WHERE error IS NULL AND coverage IS NOT NULL AND coverage <> ${UNKNOWN_COVERAGE} ORDER BY url, checked_at DESC`,
    connection().catch(() => null),
  ]);
  // The URL Inspection API sometimes answers "URL is unknown to Google" for a sitemap URL that Search Console shows
  // as "Discovered - currently not indexed". When Google reported a not-indexed state for it before, keep it in the
  // Not indexed bucket with that state; the next sync re-checks it first.
  const known = new Map(lastKnown.map((k) => [k.url, k]));
  for (const r of rows) {
    const k = r.coverage === UNKNOWN_COVERAGE && known.get(r.url);
    if (!k || k.verdict === 'PASS') continue;
    r.api_unknown = true; r.last_seen = k.coverage; r.last_seen_at = k.checked_at;
    r.verdict = r.verdict && r.verdict !== 'PASS' ? r.verdict : 'NEUTRAL';
    r.coverage = `Unknown (API), last seen: ${k.coverage}`;
  }
  // Every sitemap URL the crawler knows, joined with Google's view of it (if inspected yet).
  const byUrl = new Map(rows.map((r) => [r.url, { ...r }]));
  for (const p of pages) {
    const r = byUrl.get(p.url) || { url: p.url, in_sitemap: p.in_sitemap };
    r.http_status = p.status; r.redirect_to = p.redirect_to; r.page_canonical = p.canonical;
    r.noindex = googleNoindex(p.robots, p.x_robots); // robots "none" and crawler-scoped X-Robots-Tag (audit CR-07)
    r.crawled_at = p.checked_at;
    byUrl.set(p.url, r);
  }
  // The connected Google account (display only, behind the admin sign-in): links add authuser= so Search Console
  // opens in the account that has access, not the browser's first signed-in Google account.
  return { urls: [...byUrl.values()], inspected: rows.length, siteUrl: process.env.GSC_SITE_URL || null, googleAccount: google?.email || null };
}

// ---------- Technical audit ----------
export async function audit() {
  await ensureSchema();
  const sql = db();
  const [runs, pages, issues, psi] = await Promise.all([
    sql`SELECT * FROM crawl_runs WHERE status <> 'running' OR started_at > now() - interval '5 minutes' ORDER BY started_at DESC LIMIT 10`,
    // Every column a rule reads, so the page details can show why a page passed or failed (audit CR-13).
    sql`SELECT url, fetch_url, status, redirect_to, ms, bytes, title, title_count, description, desc_count, canonical, canonical_count, robots, x_robots,
      h1_count, h1, words, internal_links, external_links, external_images, inlinks, content_inlinks, images, images_no_alt, images_no_size,
      schema_types, schema_errors, og_image, lang, viewport, lastmod, in_sitemap, error, checked_at FROM crawl_pages ORDER BY url`,
    sql`SELECT key, rule, severity, url, detail, first_seen, last_seen, status, resolved_at, ignored_at FROM audit_issues
      WHERE status <> 'resolved' OR resolved_at > now() - interval '30 days' ORDER BY last_seen DESC`,
    sql`WITH ok AS (SELECT DISTINCT ON (url) * FROM psi_results WHERE strategy = 'mobile' AND error IS NULL ORDER BY url, checked_at DESC),
      bad AS (SELECT DISTINCT ON (url) url, checked_at, error FROM psi_results WHERE strategy = 'mobile' AND error IS NOT NULL ORDER BY url, checked_at DESC)
      SELECT url, coalesce(ok.checked_at, bad.checked_at) AS checked_at, ok.score, ok.lcp_ms, ok.cls::float, ok.tbt_ms, ok.fcp_ms, ok.si_ms,
        ok.field_lcp_ms, ok.field_inp_ms, ok.field_cls::float, ok.field_category,
        CASE WHEN ok.url IS NULL THEN bad.error END AS error,
        CASE WHEN ok.url IS NOT NULL AND bad.checked_at > ok.checked_at THEN bad.error END AS last_error
      FROM ok FULL JOIN bad USING (url)`,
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
    -- Nearest snapshot 7 or more days old, so one missed sync day doesn't blank the comparison (audit COD-027).
    LEFT JOIN LATERAL (SELECT * FROM devto_daily w WHERE w.article_id = cur.article_id AND w.date <= ${addDays(max, -7)} AND w.date >= ${addDays(max, -10)}
      ORDER BY w.date DESC LIMIT 1) wk ON true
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
