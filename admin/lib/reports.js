// Phase 5: weekly (Monday–Sunday), monthly and quarterly reports from stored data, compared with the period before.
// A period the data doesn't fully cover is marked partial, and a previous period without data has no comparison
// (never zeros). Index status and audit issues have no history, so they are shown as "now", not for the period.
import { db, ensureSchema } from './db.js';
import { addDays, today } from './dates.js';

export const REPORT_TYPES = ['week', 'month', 'quarter'];
const ymd = (y, m, d = 1) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);
export function periodStart(type, d) {
  const t = new Date(`${d}T00:00:00Z`);
  if (type === 'week') return addDays(d, -((t.getUTCDay() + 6) % 7));
  if (type === 'month') return ymd(t.getUTCFullYear(), t.getUTCMonth());
  return ymd(t.getUTCFullYear(), Math.floor(t.getUTCMonth() / 3) * 3);
}
export function nextStart(type, s) {
  if (type === 'week') return addDays(s, 7);
  const t = new Date(`${s}T00:00:00Z`);
  return ymd(t.getUTCFullYear(), t.getUTCMonth() + (type === 'month' ? 1 : 3));
}
const prevStartOf = (type, s) => periodStart(type, addDays(s, -1));
const label = (type, s, e) => {
  const f = (d, o) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', { timeZone: 'UTC', ...o });
  if (type === 'month') return f(s, { month: 'long', year: 'numeric' });
  if (type === 'quarter') return `Q${Math.floor(new Date(`${s}T00:00:00Z`).getUTCMonth() / 3) + 1} ${s.slice(0, 4)}`;
  return `${f(s, { day: 'numeric', month: 'short' })} – ${f(e, { day: 'numeric', month: 'short', year: 'numeric' })}`;
};

// Rows dated after today are ignored (audit DA-12). Channels have their own first day (audit DA-08): the channel
// breakdown is a separate table and may start later than the daily totals.
async function bounds(sql) {
  const t = today();
  const [[g], [a], [ch]] = await Promise.all([
    sql`SELECT min(date)::text AS first, max(date)::text AS last FROM gsc_site_daily WHERE date <= ${t}`,
    sql`SELECT min(date)::text AS first, max(date)::text AS last FROM ga_daily WHERE date <= ${t}`,
    sql`SELECT min(date)::text AS first FROM ga_dim_daily WHERE dim = 'channel' AND date <= ${t}`,
  ]);
  return { gsc: g.last ? g : null, ga: a.last ? a : null, channelFirst: ch.first };
}

// Periods that overlap stored data, newest first (at most 60).
export async function reportPeriods(type) {
  await ensureSchema();
  const b = await bounds(db());
  const firsts = [b.gsc?.first, b.ga?.first].filter(Boolean).sort();
  if (!firsts.length) return [];
  const out = [];
  for (let s = periodStart(type, today()); s >= periodStart(type, firsts[0]) && out.length < 60; s = prevStartOf(type, s)) {
    const e = addDays(nextStart(type, s), -1);
    out.push({ start: s, end: e, label: label(type, s, e), inProgress: e >= today() });
  }
  return out;
}

// What part of [s, e] a source covers.
const cover = (src, s, e) => {
  if (!src || src.last < s || src.first > e) return { has: false };
  return { has: true, from: src.first > s ? src.first : s, to: src.last < e ? src.last : e, complete: src.first <= s && src.last >= e };
};

export async function buildReport(type, start) {
  await ensureSchema();
  const sql = db();
  const end = addDays(nextStart(type, start), -1);
  const prevStart = prevStartOf(type, start), prevEnd = addDays(start, -1);
  const b = await bounds(sql);
  const cov = { gsc: cover(b.gsc, start, end), ga: cover(b.ga, start, end) };
  // The previous period is compared only if the source covers all of it.
  const prevOk = { gsc: Boolean(b.gsc && b.gsc.first <= prevStart), ga: Boolean(b.ga && b.ga.first <= prevStart) };
  // Like for like: when a source's data stops before the period ends (period in progress, or Search Console's 2–3 day
  // delay), the previous period is cut to the same number of days from its start. Otherwise 4 days would be compared
  // with 7 and every figure would look like a drop.
  const daysBetween = (a, z) => Math.round((Date.parse(z) - Date.parse(a)) / 864e5);
  const prevRange = {};
  for (const k of ['gsc', 'ga']) {
    const c = cov[k];
    const cut = c.has && c.from === start && c.to < end;
    const pe = cut ? addDays(prevStart, daysBetween(start, c.to)) : prevEnd;
    prevRange[k] = { start: prevStart, end: pe < prevEnd ? pe : prevEnd, days: daysBetween(prevStart, pe < prevEnd ? pe : prevEnd) + 1, cut };
  }
  const pr = prevRange;
  // A previous period with missing days (a failed or partial sync) is not compared either (audit DA-12).
  const stored = async (table, r) => (await sql`SELECT count(DISTINCT date)::int AS n FROM ${sql(table)} WHERE date BETWEEN ${r.start} AND ${r.end}`)[0].n;
  if (prevOk.gsc) prevOk.gsc = (await stored('gsc_site_daily', pr.gsc)) === pr.gsc.days;
  if (prevOk.ga) prevOk.ga = (await stored('ga_daily', pr.ga)) === pr.ga.days;
  prevOk.channels = prevOk.ga && Boolean(b.channelFirst && b.channelFirst <= prevStart);

  const gscTotals = (a, z) => sql`SELECT sum(clicks)::int AS clicks, sum(impressions)::int AS impressions,
    sum(position * impressions) / nullif(sum(impressions), 0) AS position, count(*)::int AS days FROM gsc_site_daily WHERE date BETWEEN ${a} AND ${z}`;
  const gaTotals = (a, z) => sql`SELECT sum(sessions)::int AS sessions, sum(engaged_sessions)::int AS engaged, sum(new_users)::int AS new_users,
    sum(page_views)::int AS page_views, sum(leads)::int AS leads, count(*)::int AS days FROM ga_daily WHERE date BETWEEN ${a} AND ${z}`;
  // Current period: the top rows. Previous period: every row, so a key missing from it really had no data.
  const top = (table, col, a, z, limit = true) => sql`SELECT ${sql(col)} AS key, sum(clicks)::int AS clicks, sum(impressions)::int AS impressions,
    sum(position * impressions) / nullif(sum(impressions), 0) AS position FROM ${sql(table)} WHERE date BETWEEN ${a} AND ${z}
    GROUP BY 1 ORDER BY 3 DESC ${limit ? sql`LIMIT 20` : sql``}`;
  const channels = (a, z) => sql`SELECT value AS key, sum(sessions)::int AS sessions, sum(leads)::int AS leads FROM ga_dim_daily
    WHERE dim = 'channel' AND date BETWEEN ${a} AND ${z} GROUP BY 1`;
  const endTs = addDays(end, 1);

  const [gCur, gPrev, aCur, aPrev, qCur, qPrev, pCur, pPrev, chCur, chPrev, tasks, content, idx, audit, [crawled]] = await Promise.all([
    gscTotals(start, end), prevOk.gsc ? gscTotals(pr.gsc.start, pr.gsc.end) : [null],
    gaTotals(start, end), prevOk.ga ? gaTotals(pr.ga.start, pr.ga.end) : [null],
    top('gsc_query_daily', 'query', start, end), prevOk.gsc ? top('gsc_query_daily', 'query', pr.gsc.start, pr.gsc.end, false) : [],
    top('gsc_page_daily', 'page', start, end), prevOk.gsc ? top('gsc_page_daily', 'page', pr.gsc.start, pr.gsc.end, false) : [],
    channels(start, end), prevOk.channels ? channels(pr.ga.start, pr.ga.end) : [],
    sql`SELECT
      count(*) FILTER (WHERE created_at >= ${start} AND created_at < ${endTs})::int AS created,
      count(*) FILTER (WHERE status = 'done' AND completed_at >= ${start} AND completed_at < ${endTs})::int AS completed,
      count(*) FILTER (WHERE status = 'done' AND auto_closed AND completed_at >= ${start} AND completed_at < ${endTs})::int AS auto_closed,
      count(*) FILTER (WHERE status <> 'done')::int AS open_now,
      count(*) FILTER (WHERE status <> 'done' AND due_date < ${today()})::int AS overdue_now FROM tasks`,
    sql`SELECT title, url, updated_at FROM content_items WHERE status = 'published' AND updated_at >= ${start} AND updated_at < ${endTs} ORDER BY updated_at`,
    sql`SELECT verdict, count(*)::int AS n FROM (SELECT DISTINCT ON (url) url, verdict FROM url_inspections WHERE error IS NULL ORDER BY url, checked_at DESC) x GROUP BY 1`,
    sql`SELECT severity, count(*)::int AS n FROM audit_issues WHERE status = 'open' GROUP BY 1`,
    sql`SELECT count(*)::int AS n FROM crawl_pages`,
  ]);
  const num = (v) => (v == null ? null : Number(v));
  // full: keys found only in the previous period are listed too, with 0 now (audit DA-01), so previous figures add up
  // to the previous total. Top lists (limited to 20) stay current-only.
  const withPrev = (cur, prev, ok, keys, full = false) => {
    const p = new Map(prev.map((r) => [r.key, r]));
    const curKeys = new Set(cur.map((r) => r.key));
    const gone = full && ok ? prev.filter((r) => !curKeys.has(r.key)).map((r) => ({ key: r.key, ...Object.fromEntries(keys.map((k) => [k, k === 'position' ? null : 0])) })) : [];
    return [...cur, ...gone].map((r) => ({ ...r, position: num(r.position), ...Object.fromEntries(keys.map((k) => [`prev_${k}`, ok ? (k === 'position' ? num(p.get(r.key)?.position) : p.get(r.key)?.[k] ?? 0) : null])) }));
  };
  const searchCur = cov.gsc.has ? { ...gCur[0], position: num(gCur[0].position) } : null;
  const searchPrev = gPrev[0] ? { ...gPrev[0], position: num(gPrev[0].position) } : null;
  return {
    type, start, end, label: label(type, start, end), prevStart, prevEnd, label_prev: label(type, prevStart, prevEnd),
    coverage: cov, compared: prevOk, prevRange,
    search: searchCur && { current: searchCur, previous: searchPrev },
    traffic: cov.ga.has ? { current: aCur[0], previous: aPrev[0] } : null,
    topQueries: cov.gsc.has ? withPrev(qCur, qPrev, prevOk.gsc, ['clicks', 'impressions', 'position']).slice(0, 20) : null,
    topPages: cov.gsc.has ? withPrev(pCur, pPrev, prevOk.gsc, ['clicks', 'impressions', 'position']).slice(0, 20) : null,
    channels: cov.ga.has ? withPrev(chCur, chPrev, prevOk.channels, ['sessions', 'leads'], true).sort((x, y) => y.sessions - x.sessions || y.prev_sessions - x.prev_sessions) : null,
    work: { ...tasks[0], published: content },
    // inspected / crawled: false means "never checked", shown as unavailable rather than zero.
    now: { inspected: idx.length > 0, crawled: crawled.n > 0,
      indexing: Object.fromEntries(idx.map((r) => [r.verdict, r.n])), audit: Object.fromEntries(audit.map((r) => [r.severity, r.n])) },
  };
}
