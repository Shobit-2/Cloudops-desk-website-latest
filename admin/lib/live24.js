// "Last 24 hours" views, fetched live from Google by the hour (not stored: hourly data is provisional and
// changes for a few days). Both are compared with the 24 hours before.
// - Search Console: dimension "hour" with dataState "hourly_all". Hours are reported in Pacific time with an offset.
// - Analytics: dimension "dateHour" (YYYYMMDDHH) in the property's time zone, which the API returns in metadata.timeZone.
// Hours with no row inside the range Google has data for are real zeros; hours Google has not processed yet are null.
import { googlePost } from './google.js';
import { platformOf } from './queries.js';

const HOUR = 3600_000;
const LEAD_FILTER = { filter: { fieldName: 'eventName', stringFilter: { value: 'generate_lead', matchType: 'EXACT' } } };

// Calendar date (YYYY-MM-DD) of a moment in a time zone.
const dateIn = (ms, tz) => new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(ms);
// Offset of a time zone at a moment, in ms (local - UTC).
function tzOffset(ms, tz) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(ms).map((x) => [x.type, x.value]));
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(ms / 1000) * 1000;
}
// "2026121914" in tz → UTC ms.
export function gaHourToMs(k, tz) {
  const guess = Date.UTC(+k.slice(0, 4), +k.slice(4, 6) - 1, +k.slice(6, 8), +k.slice(8, 10));
  const first = guess - tzOffset(guess, tz);
  return guess - tzOffset(first, tz);
}
export function gscHourToMs(k) {
  const t = Date.parse(k);
  if (!Number.isNaN(t)) return t;
  throw new Error(`Unrecognised hour format from Search Console: ${String(k).slice(0, 40)}`);
}

// Splits rows (each with .t = hour start ms) into the current and previous 24 hours ending at `end` (exclusive).
function windows(end) {
  const start = end - 24 * HOUR;
  return { end, start, prevStart: start - 24 * HOUR, inCur: (t) => t >= start && t < end, inPrev: (t) => t >= start - 24 * HOUR && t < start };
}
const iso = (ms) => new Date(ms).toISOString();

// ---------- Search Console ----------
const gscEndpoint = () => `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(process.env.GSC_SITE_URL)}/searchAnalytics/query`;
async function gscHourly(dims) {
  const now = Date.now();
  const body = { startDate: dateIn(now - 3 * 24 * HOUR, 'America/Los_Angeles'), endDate: dateIn(now, 'America/Los_Angeles'),
    dimensions: ['hour', ...dims], dataState: 'hourly_all', type: 'web', rowLimit: 25000 };
  const rows = []; let meta = null;
  for (let startRow = 0; ; startRow += 25000) {
    const j = await googlePost('Search Console', gscEndpoint(), { ...body, startRow });
    meta ||= j.metadata;
    rows.push(...(j.rows || []));
    if ((j.rows || []).length < 25000) break;
  }
  return { rows: rows.map((r) => ({ ...r, t: gscHourToMs(r.keys[0]) })), incomplete: meta?.first_incomplete_hour ? gscHourToMs(meta.first_incomplete_hour) : null };
}
const sumGsc = (rows) => {
  if (!rows.length) return { clicks: 0, impressions: 0, ctr: null, position: null };
  const c = rows.reduce((a, r) => a + r.clicks, 0); const i = rows.reduce((a, r) => a + r.impressions, 0);
  return { clicks: c, impressions: i, ctr: i ? c / i : null, position: i ? rows.reduce((a, r) => a + r.position * r.impressions, 0) / i : null };
};
function groupGsc(rows, w) {
  const m = new Map();
  for (const r of rows) {
    const cur = w.inCur(r.t); if (!cur && !w.inPrev(r.t)) continue;
    const g = m.get(r.keys[1]) || { key: r.keys[1], cur: [], prev: [] };
    (cur ? g.cur : g.prev).push(r); m.set(r.keys[1], g);
  }
  return [...m.values()].map((g) => {
    const c = sumGsc(g.cur); const p = sumGsc(g.prev);
    return { key: g.key, clicks: g.cur.length ? c.clicks : null, impressions: g.cur.length ? c.impressions : null, ctr: g.cur.length ? c.ctr : null, position: c.position,
      prev_clicks: g.prev.length ? p.clicks : null, prev_impressions: g.prev.length ? p.impressions : null, prev_position: p.position };
  }).sort((a, b) => (b.impressions ?? -1) - (a.impressions ?? -1));
}

export async function search24() {
  const [site, pages, queries] = await Promise.all([gscHourly([]), gscHourly(['page']), gscHourly(['query'])]);
  const latest = site.rows.reduce((a, r) => Math.max(a, r.t), 0);
  if (!latest) return { empty24: true };
  // Window ends after the latest hour Google has reported, so a reporting delay does not look like a drop.
  const w = windows(latest + HOUR);
  const series = [];
  for (let t = w.start; t < w.end; t += HOUR) {
    const r = site.rows.find((x) => x.t === t);
    series.push({ date: iso(t), clicks: r ? r.clicks : 0, impressions: r ? r.impressions : 0, ctr: r ? r.ctr : null, position: r ? r.position : null });
  }
  const cur = site.rows.filter((r) => w.inCur(r.t)); const prev = site.rows.filter((r) => w.inPrev(r.t));
  return {
    hourly: true, mode: 'all', filters: {},
    window: { start: iso(w.start), end: iso(w.end - HOUR), prevStart: iso(w.prevStart), prevEnd: iso(w.start - HOUR) },
    firstIncompleteHour: site.incomplete ? iso(site.incomplete) : null,
    current: { ...sumGsc(cur), days: 1 }, previous: prev.length ? { ...sumGsc(prev), days: 1 } : { clicks: null, impressions: null, ctr: null, position: null, days: 0 },
    series, pages: groupGsc(pages.rows, w), queries: groupGsc(queries.rows, w), countries: [], devices: [], syncedAt: new Date().toISOString(),
  };
}

// ---------- Analytics ----------
const gaUrl = () => `https://analyticsdata.googleapis.com/v1beta/properties/${encodeURIComponent(process.env.GA4_PROPERTY_ID)}:runReport`;
async function gaHourly(dims, metrics, extra = {}) {
  const j = await googlePost('Google Analytics', gaUrl(), {
    dateRanges: [{ startDate: '2daysAgo', endDate: 'today' }], dimensions: ['dateHour', ...dims].map((name) => ({ name })),
    metrics: metrics.map((name) => ({ name })), limit: 100000, keepEmptyRows: false, ...extra,
  });
  const tz = j.metadata?.timeZone || 'UTC';
  return { tz, rows: (j.rows || []).map((r) => ({ t: gaHourToMs(r.dimensionValues[0].value, tz), keys: r.dimensionValues.map((d) => d.value), m: r.metricValues.map((v) => Number(v.value)) })) };
}

export async function traffic24() {
  const [base, leads, sources, srcLeads, pages, pageLeads] = await Promise.all([
    gaHourly([], ['sessions', 'engagedSessions', 'newUsers', 'screenPageViews', 'activeUsers']),
    gaHourly([], ['eventCount'], { dimensionFilter: LEAD_FILTER }),
    gaHourly(['sessionSource', 'sessionMedium'], ['sessions', 'activeUsers', 'engagedSessions']),
    gaHourly(['sessionSource', 'sessionMedium'], ['eventCount'], { dimensionFilter: LEAD_FILTER }),
    gaHourly(['pagePath'], ['screenPageViews', 'activeUsers']),
    gaHourly(['pagePath'], ['eventCount'], { dimensionFilter: LEAD_FILTER }),
  ]);
  // The window ends with the last complete hour of the property's time zone: the hour in progress would be compared
  // with a full hour a day earlier (audit COD-024). Hours there may start at :30 or :45 UTC (India is UTC+5:30), so
  // buckets are aligned to that zone.
  const nowKey = new Intl.DateTimeFormat('en-CA', { timeZone: base.tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' })
    .formatToParts(Date.now()).filter((x) => x.type !== 'literal').map((x) => x.value).join('');
  const w = windows(gaHourToMs(nowKey, base.tz));
  const leadAt = new Map(leads.rows.map((r) => [r.t, r.m[0]]));
  const totals = (inWin) => {
    const rows = base.rows.filter((r) => inWin(r.t));
    const s = (i) => rows.reduce((a, r) => a + r.m[i], 0);
    const l = leads.rows.filter((r) => inWin(r.t)).reduce((a, r) => a + r.m[0], 0);
    return { sessions: s(0), engaged: s(1), new_users: s(2), page_views: s(3), leads: l, days: 1, engagementRate: s(0) ? s(1) / s(0) : null };
  };
  const series = [];
  for (let t = w.start; t < w.end; t += HOUR) {
    const r = base.rows.find((x) => x.t === t);
    series.push({ date: iso(t), users: r ? r.m[4] : 0, new_users: r ? r.m[2] : 0, sessions: r ? r.m[0] : 0, engaged_sessions: r ? r.m[1] : 0, page_views: r ? r.m[3] : 0, leads: leadAt.get(t) || 0 });
  }
  const leadKey = new Map(); for (const r of srcLeads.rows) if (w.inCur(r.t)) { const k = `${r.keys[1]}\u0000${r.keys[2]}`; leadKey.set(k, (leadKey.get(k) || 0) + r.m[0]); }
  const byPlatform = new Map();
  for (const r of sources.rows) {
    if (!w.inCur(r.t)) continue;
    const [source, medium] = [r.keys[1], r.keys[2]]; const name = platformOf(source);
    const p = byPlatform.get(name) || { platform: name, sessions: 0, engaged: 0, leads: 0, sources: new Set() };
    p.sessions += r.m[0]; p.engaged += r.m[2]; p.sources.add(`${source} / ${medium}`);
    const lk = `${source}\u0000${medium}`; if (leadKey.has(lk)) { p.leads += leadKey.get(lk); leadKey.delete(lk); }
    byPlatform.set(name, p);
  }
  // Leads from a source with no session in the window still count (audit COD-022).
  for (const [lk, n] of leadKey) {
    const [source, medium] = lk.split('\u0000'); const name = platformOf(source);
    const p = byPlatform.get(name) || { platform: name, sessions: 0, engaged: 0, leads: 0, sources: new Set() };
    p.leads += n; p.sources.add(`${source} / ${medium}`); byPlatform.set(name, p);
  }
  const pageMap = new Map();
  for (const r of pages.rows) if (w.inCur(r.t)) { const p = pageMap.get(r.keys[1]) || { page: r.keys[1], views: 0, leads: 0 }; p.views += r.m[0]; pageMap.set(r.keys[1], p); }
  for (const r of pageLeads.rows) if (w.inCur(r.t)) { const p = pageMap.get(r.keys[1]) || { page: r.keys[1], views: 0, leads: 0 }; p.leads += r.m[0]; pageMap.set(r.keys[1], p); }
  // Sessions per platform come from hour x source rows: a visit that spans two hours, or changes source, counts in
  // each, so their sum can exceed the total (audit DA-09: 7 vs 5 live). GA cannot de-duplicate across rows, so the
  // page states it instead of showing a sum that looks wrong.
  const current = totals(w.inCur);
  const platforms = [...byPlatform.values()].map((p) => ({ ...p, sources: [...p.sources] })).sort((a, b) => b.sessions - a.sessions);
  const platformSessions = platforms.reduce((a, p) => a + p.sessions, 0);
  return {
    hourly: true, timeZone: base.tz,
    window: { start: iso(w.start), end: iso(w.end - HOUR), prevStart: iso(w.prevStart), prevEnd: iso(w.start - HOUR) },
    current, previous: totals(w.inPrev), series,
    platforms, platformSessions, platformsExceedTotal: platformSessions > current.sessions,
    pages: [...pageMap.values()].sort((a, b) => b.views - a.views).slice(0, 200), syncedAt: new Date().toISOString(),
  };
}
