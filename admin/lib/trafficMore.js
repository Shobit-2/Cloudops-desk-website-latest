// Phase 5: GA4 breakdowns (channel, country, device, landing page, lead method and service), AI referrals and the SEO
// funnel. Actual data from stored GA4 and Search Console rows; nothing is estimated.
import { db, ensureSchema } from './db.js';
import { addDays } from './dates.js';
import { GA_DIMS } from './sources/ga.js';
import { platformOf, window } from './queries.js';

export async function gaDimStatus() {
  const [row] = await db()`SELECT value, updated_at FROM app_state WHERE key = 'ga_dims'`;
  return { status: row?.value || {}, checkedAt: row?.updated_at || null };
}

const sum = (sql, a, b) => sql`SELECT dim, value, sum(sessions)::int AS sessions, sum(engaged_sessions)::int AS engaged,
  sum(engagement_seconds)::float AS seconds, sum(leads)::int AS leads FROM ga_dim_daily WHERE date BETWEEN ${a} AND ${b} GROUP BY 1, 2`;

export async function trafficMore(days) {
  await ensureSchema();
  const sql = db();
  const [w, { status, checkedAt }] = await Promise.all([window('ga_dim_daily', days), gaDimStatus()]);
  if (!w) return { empty: true, status, checkedAt };
  const [cur, prev, ai, funnelData, holes] = await Promise.all([
    sum(sql, w.start, w.end),
    w.comparable ? sum(sql, w.prevStart, w.prevEnd) : [],
    sql`SELECT source, medium, sum(sessions)::int AS sessions, sum(engaged_sessions)::int AS engaged, sum(leads)::int AS leads
      FROM ga_source_daily WHERE date BETWEEN ${w.start} AND ${w.end} GROUP BY 1, 2`,
    funnel(days),
    // Days with Analytics sessions but no row for a session breakdown: a hole left by a failed breakdown sync (audit
    // DA-06). Such a breakdown is shown as incomplete, not as fully available.
    sql`SELECT d.dim, count(*)::int AS days, min(g.date)::text AS first, max(g.date)::text AS last
      FROM ga_daily g CROSS JOIN unnest(${Object.keys(GA_DIMS).filter((k) => GA_DIMS[k].sessions)}::text[]) AS d(dim)
      WHERE g.date BETWEEN ${w.start} AND ${w.end} AND g.sessions > 0
        AND NOT EXISTS (SELECT 1 FROM ga_dim_daily x WHERE x.dim = d.dim AND x.date = g.date)
      GROUP BY 1`,
  ]);
  const hole = new Map(holes.map((h) => [h.dim, h]));
  const p = new Map(prev.map((r) => [`${r.dim}\u0000${r.value}`, r]));
  const dims = {};
  for (const [dim, spec] of Object.entries(GA_DIMS)) {
    const st = status[dim];
    const rows = cur.filter((r) => r.dim === dim).map((r) => {
      const before = w.comparable ? p.get(`${dim}\u0000${r.value}`) : null;
      return {
        value: r.value, sessions: spec.sessions ? r.sessions : null, engaged: spec.sessions ? r.engaged : null, leads: r.leads,
        engagementRate: spec.sessions && r.sessions ? r.engaged / r.sessions : null,
        avgEngagementSec: spec.sessions && r.sessions ? r.seconds / r.sessions : null,
        prev_sessions: !w.comparable || !spec.sessions ? null : before?.sessions ?? 0,
        prev_leads: !w.comparable ? null : before?.leads ?? 0,
      };
    }).sort((a, b) => (b.sessions ?? 0) - (a.sessions ?? 0) || b.leads - a.leads);
    // available: true/false from the latest sync; null if no sync has tried this breakdown yet.
    const h = hole.get(dim);
    dims[dim] = { available: st ? st.ok : null, missing: Boolean(st?.missing), error: st && !st.ok ? st.error : null, rows,
      complete: !h, missingDays: h ? { days: h.days, first: h.first, last: h.last } : null };
  }
  return {
    window: w, checkedAt, dims, funnel: funnelData,
    ai: ai.filter((r) => platformOf(r.source) === 'AI assistants').sort((a, b) => b.sessions - a.sessions),
  };
}

// Search → site → lead for the same dates in both sources. Each step names its source, and the gap between Search
// clicks and Organic Search sessions is explained (consent, other search engines), never hidden.
export async function funnel(days) {
  const sql = db();
  const [[g], [a]] = await Promise.all([
    sql`SELECT min(date)::text AS first, max(date)::text AS last FROM gsc_site_daily`,
    sql`SELECT min(date)::text AS first, max(date)::text AS last FROM ga_dim_daily WHERE dim = 'channel'`,
  ]);
  if (!g.last || !a.last) return { available: false, reason: !g.last ? 'No Search Console data yet.' : 'No Analytics channel data yet.' };
  const end = g.last < a.last ? g.last : a.last;
  const start = addDays(end, -(days - 1));
  const [[s], [o], [t]] = await Promise.all([
    sql`SELECT sum(impressions)::int AS impressions, sum(clicks)::int AS clicks, count(*)::int AS days FROM gsc_site_daily WHERE date BETWEEN ${start} AND ${end}`,
    sql`SELECT coalesce(sum(sessions), 0)::int AS sessions, coalesce(sum(engaged_sessions), 0)::int AS engaged, coalesce(sum(leads), 0)::int AS leads
      FROM ga_dim_daily WHERE dim = 'channel' AND value = 'Organic Search' AND date BETWEEN ${start} AND ${end}`,
    sql`SELECT sum(leads)::int AS leads FROM ga_daily WHERE date BETWEEN ${start} AND ${end}`,
  ]);
  return {
    available: true, start, end,
    // Both sources must cover every day, or the steps would compare different periods.
    complete: g.first <= start && a.first <= start,
    gscFirst: g.first, gaFirst: a.first,
    impressions: s.impressions, clicks: s.clicks,
    organicSessions: o.sessions, organicEngaged: o.engaged, organicLeads: o.leads, allLeads: t.leads,
  };
}
