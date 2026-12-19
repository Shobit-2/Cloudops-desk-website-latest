// Google Analytics 4 → ga_daily, ga_source_daily, ga_page_daily (actual data; only visitors who accepted cookies).
// Leads = count of the site's `generate_lead` event (WhatsApp, email, phone and quote-form clicks).
import { db } from '../db.js';
import { googlePost, googleConfigured } from '../google.js';
import { addDays, today } from '../dates.js';

export const gaConfigured = () => googleConfigured() && Boolean(process.env.GA4_PROPERTY_ID);

const LEAD_FILTER = { filter: { fieldName: 'eventName', stringFilter: { value: 'generate_lead', matchType: 'EXACT' } } };
const gaDate = (s) => `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;

async function report(body, deadline = null) {
  const url = `https://analyticsdata.googleapis.com/v1beta/properties/${encodeURIComponent(process.env.GA4_PROPERTY_ID)}:runReport`;
  const out = [];
  for (let offset = 0; ; offset += 100000) {
    const j = await googlePost('Google Analytics', url, { ...body, limit: 100000, offset }, { deadline });
    const rows = j.rows || [];
    out.push(...rows.map((r) => ({ d: r.dimensionValues.map((v) => v.value), m: r.metricValues.map((v) => Number(v.value)) })));
    if (out.length >= (j.rowCount || 0) || !rows.length) return out;
  }
}

export async function realtime() {
  const url = `https://analyticsdata.googleapis.com/v1beta/properties/${encodeURIComponent(process.env.GA4_PROPERTY_ID)}:runRealtimeReport`;
  // No dimension: the total of distinct active users (summing per-page rows would double count).
  const [total, pages] = await Promise.all([
    googlePost('Google Analytics', url, { metrics: [{ name: 'activeUsers' }] }),
    googlePost('Google Analytics', url, { dimensions: [{ name: 'unifiedScreenName' }], metrics: [{ name: 'activeUsers' }], limit: 10 }),
  ]);
  return {
    users: Number(total.rows?.[0]?.metricValues?.[0]?.value || 0),
    pages: (pages.rows || []).map((r) => ({ name: r.dimensionValues[0].value, users: Number(r.metricValues[0].value) })),
  };
}

// Replaces only the days GA returned rows for (audit SYNC-01): an empty answer never deletes stored days. Returns how
// many stored days at or after `from` were kept because GA sent nothing for them.
async function replaceDays(tx, table, rows, cols, keys, from) {
  const dates = [...new Set(rows.map((r) => r.date))];
  // Rows for re-synced days that GA no longer returns (e.g. a source with zero sessions after reprocessing) are removed.
  // Anything stored after the latest day GA returned is a partial "today" row from earlier versions: removed too.
  if (dates.length) await tx`DELETE FROM ${tx(table)} WHERE date = ANY(${dates}::date[]) OR date > ${dates.reduce((a, b) => (a > b ? a : b))}`;
  const seen = new Set();
  const unique = rows.filter((r) => { const k = keys.map((c) => r[c]).join('\u0000'); if (seen.has(k)) return false; seen.add(k); return true; });
  const updates = cols.filter((c) => !keys.includes(c));
  for (let i = 0; i < unique.length; i += 1000) {
    await tx`INSERT INTO ${tx(table)} ${tx(unique.slice(i, i + 1000), ...cols)}
      ON CONFLICT (${tx(keys)}) DO UPDATE SET ${tx.unsafe(updates.map((c) => `${c} = EXCLUDED.${c}`).join(', '))}`;
  }
  const [{ n }] = await tx`SELECT count(DISTINCT date)::int AS n FROM ${tx(table)} WHERE date >= ${from} AND NOT (date = ANY(${dates}::date[]))`;
  return n;
}

export async function syncGa({ deadline = Date.now() + 50_000 } = {}) {
  const sql = db();
  const [{ max }] = await sql`SELECT max(date)::text AS max FROM ga_daily`;
  const startDate = max ? addDays(max, -3) : addDays(today(), -365);
  // Up to yesterday in the property's time zone: today is incomplete and would look like a drop (audit COD-010).
  // replaceDays also removes a partial "today" row stored by earlier versions. The 24 h view covers today.
  const dateRanges = [{ startDate, endDate: 'yesterday' }];
  const dims = (...n) => n.map((name) => ({ name }));
  const mets = (...n) => n.map((name) => ({ name }));

  const [daily, dailyLeads, src, srcLeads, pages, pageLeads] = await Promise.all([
    report({ dateRanges, dimensions: dims('date'), metrics: mets('activeUsers', 'newUsers', 'sessions', 'engagedSessions', 'screenPageViews') }, deadline),
    report({ dateRanges, dimensions: dims('date'), metrics: mets('eventCount'), dimensionFilter: LEAD_FILTER }, deadline),
    report({ dateRanges, dimensions: dims('date', 'sessionSource', 'sessionMedium'), metrics: mets('sessions', 'activeUsers', 'engagedSessions') }, deadline),
    report({ dateRanges, dimensions: dims('date', 'sessionSource', 'sessionMedium'), metrics: mets('eventCount'), dimensionFilter: LEAD_FILTER }, deadline),
    report({ dateRanges, dimensions: dims('date', 'pagePath'), metrics: mets('screenPageViews', 'activeUsers') }, deadline),
    report({ dateRanges, dimensions: dims('date', 'pagePath'), metrics: mets('eventCount'), dimensionFilter: LEAD_FILTER }, deadline),
  ]);
  const key = (r) => r.d.join('\u0000');
  const leadMap = (rows) => new Map(rows.map((r) => [key(r), r.m[0]]));
  const dl = leadMap(dailyLeads), sl = leadMap(srcLeads), pl = leadMap(pageLeads);

  const dailyRows = daily.map((r) => ({ date: gaDate(r.d[0]), users: r.m[0], new_users: r.m[1], sessions: r.m[2], engaged_sessions: r.m[3], page_views: r.m[4], leads: dl.get(key(r)) || 0 }));
  const srcRows = src.map((r) => ({ date: gaDate(r.d[0]), source: r.d[1], medium: r.d[2], sessions: r.m[0], users: r.m[1], engaged_sessions: r.m[2], leads: sl.get(key(r)) || 0 }));
  const pageRows = pages.map((r) => ({ date: gaDate(r.d[0]), page: r.d[1], views: r.m[0], users: r.m[1], leads: pl.get(key(r)) || 0 }));
  // Leads whose source or page has no sessions/views row that day (e.g. a session that crossed midnight) are kept as
  // lead-only rows, so breakdowns add up to the total (audit COD-022).
  const seenSrc = new Set(src.map(key)), seenPage = new Set(pages.map(key));
  for (const r of srcLeads) if (!seenSrc.has(key(r)) && r.m[0]) srcRows.push({ date: gaDate(r.d[0]), source: r.d[1], medium: r.d[2], sessions: 0, users: 0, engaged_sessions: 0, leads: r.m[0] });
  for (const r of pageLeads) if (!seenPage.has(key(r)) && r.m[0]) pageRows.push({ date: gaDate(r.d[0]), page: r.d[1], views: 0, users: 0, leads: r.m[0] });

  // Upsert by primary key: re-synced days are replaced, and a day returned twice can never fail the run.
  const inRange = (r) => r.date >= startDate;
  const kept = await sql.begin(async (tx) => {
    const out = [];
    for (const [table, rows, cols, keys] of [
      ['ga_daily', dailyRows.filter(inRange), ['date', 'users', 'new_users', 'sessions', 'engaged_sessions', 'page_views', 'leads'], ['date']],
      ['ga_source_daily', srcRows.filter(inRange), ['date', 'source', 'medium', 'sessions', 'users', 'engaged_sessions', 'leads'], ['date', 'source', 'medium']],
      ['ga_page_daily', pageRows.filter(inRange), ['date', 'page', 'views', 'users', 'leads'], ['date', 'page']],
    ]) {
      const n = await replaceDays(tx, table, rows, cols, keys, startDate);
      if (n) out.push(`${table.replace(/^ga_|_daily$/g, '') || 'daily'} ${n} day${n > 1 ? 's' : ''}`);
    }
    return out;
  });
  const dailyRowsKept = dailyRows.filter(inRange);
  // The breakdowns run one report pair each: stop between them at the time budget, and say so (audit SYNC-04).
  const breakdowns = await syncGaDims(sql, deadline);
  const warnings = [];
  if (kept.length) warnings.push(`Analytics returned no rows for days that have stored data; stored data kept (${kept.join(', ')})`);
  if (breakdowns.kept.length) warnings.push(`breakdowns kept stored days Analytics did not return (${breakdowns.kept.join(', ')})`);
  if (breakdowns.deferred.length) warnings.push(`time budget reached: breakdowns ${breakdowns.deferred.join(', ')} continue next run`);
  return { rows: dailyRowsKept.length + srcRows.filter(inRange).length + pageRows.filter(inRange).length + breakdowns.rows,
    detail: `${startDate} to yesterday${breakdowns.note ? ` · ${breakdowns.note}` : ''}`,
    ...(warnings.length ? { warning: warnings.join('; ') } : {}) };
}

// Phase 5 breakdowns, stored in ga_dim_daily. Each breakdown is fetched and saved on its own: one that GA rejects (for
// example a custom dimension that isn't registered) is recorded in app_state and never fails the main GA sync.
export const GA_DIMS = {
  channel: { field: 'sessionDefaultChannelGroup', sessions: true },
  country: { field: 'country', sessions: true },
  device: { field: 'deviceCategory', sessions: true },
  landing: { field: 'landingPage', sessions: true },
  // The site sends generate_lead with `method` and `service`; GA can only report them once they are registered as
  // event-scoped custom dimensions (GA Admin → Custom definitions).
  method: { field: 'customEvent:method', sessions: false },
  service: { field: 'customEvent:service', sessions: false },
};

// Each breakdown resumes from its own last stored day (audit DA-06): one that failed for several runs is refilled from
// where it stopped, instead of from the latest day of the others.
async function syncGaDims(sql, deadline) {
  const [prevState] = await sql`SELECT value FROM app_state WHERE key = 'ga_dims'`;
  const status = {};
  const kept = [], deferred = [];
  let rows = 0;
  for (const [dim, spec] of Object.entries(GA_DIMS)) {
    if (Date.now() > deadline - 8000) {
      deferred.push(dim);
      // Not tried this run: keep what the last attempt found.
      if (prevState?.value?.[dim]) status[dim] = prevState.value[dim];
      continue;
    }
    try {
      const [{ max }] = await sql`SELECT max(date)::text AS max FROM ga_dim_daily WHERE dim = ${dim}`;
      const floor = addDays(today(), -365);
      const startDate = max && addDays(max, -3) > floor ? addDays(max, -3) : floor;
      const dateRanges = [{ startDate, endDate: 'yesterday' }];
      const dimensions = [{ name: 'date' }, { name: spec.field }];
      const [base, leads] = await Promise.all([
        spec.sessions ? report({ dateRanges, dimensions, metrics: [{ name: 'sessions' }, { name: 'engagedSessions' }, { name: 'userEngagementDuration' }] }, deadline) : [],
        report({ dateRanges, dimensions, metrics: [{ name: 'eventCount' }], dimensionFilter: LEAD_FILTER }, deadline),
      ]);
      const m = new Map();
      for (const r of base) m.set(`${r.d[0]}\u0000${r.d[1]}`, { date: gaDate(r.d[0]), dim, value: r.d[1], sessions: r.m[0], engaged_sessions: r.m[1], engagement_seconds: r.m[2], leads: 0 });
      for (const r of leads) {
        const k = `${r.d[0]}\u0000${r.d[1]}`;
        const row = m.get(k) || { date: gaDate(r.d[0]), dim, value: r.d[1], sessions: spec.sessions ? 0 : null, engaged_sessions: spec.sessions ? 0 : null, engagement_seconds: spec.sessions ? 0 : null, leads: 0 };
        row.leads += r.m[0]; m.set(k, row);
      }
      const values = [...m.values()].filter((r) => r.date >= startDate);
      const dates = [...new Set(values.map((r) => r.date))];
      const n = await sql.begin(async (tx) => {
        if (dates.length) await tx`DELETE FROM ga_dim_daily WHERE dim = ${dim} AND date = ANY(${dates}::date[])`;
        for (let i = 0; i < values.length; i += 1000) {
          await tx`INSERT INTO ga_dim_daily ${tx(values.slice(i, i + 1000), 'date', 'dim', 'value', 'sessions', 'engaged_sessions', 'engagement_seconds', 'leads')}`;
        }
        const [{ n: k }] = await tx`SELECT count(DISTINCT date)::int AS n FROM ga_dim_daily WHERE dim = ${dim} AND date >= ${startDate} AND NOT (date = ANY(${dates}::date[]))`;
        return k;
      });
      // Lead-only breakdowns (method, service) have rows only on days with leads, so a day without rows is normal there.
      if (n && spec.sessions) kept.push(`${dim} ${n} day${n > 1 ? 's' : ''}`);
      rows += values.length;
      status[dim] = { ok: true };
    } catch (e) {
      if (e.status === 504 && Date.now() > deadline - 8000) { deferred.push(dim); if (prevState?.value?.[dim]) status[dim] = prevState.value[dim]; continue; }
      // 400 = GA rejected the field (custom dimension not registered); anything else is a real error.
      status[dim] = { ok: false, missing: e.status === 400, error: String(e.message).slice(0, 300) };
      if (e.status !== 400) console.error(`[ga] breakdown ${dim} failed`, e.message);
    }
  }
  await sql`INSERT INTO app_state (key, value) VALUES ('ga_dims', ${sql.json(status)})
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`;
  const bad = Object.entries(status).filter(([, v]) => !v.ok).map(([k, v]) => `${k}${v.missing ? ' (not registered in GA)' : ' (failed)'}`);
  return { rows, kept, deferred, note: bad.length ? `breakdowns unavailable: ${bad.join(', ')}` : '' };
}
