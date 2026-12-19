// Google Search Console → gsc_* tables (actual data).
// - Final data only (Google's default dataState): fresh days are incomplete and would look like a drop (audit COD-010).
//   The 24 h view reads fresh hourly data live instead.
// - Each table backfills 16 months (the API's limit) on its first runs, in 60-day chunks that stop before the
//   function's time budget; later runs re-sync from 5 days before the table's latest day.
// - Each re-synced day Google returns is replaced in one transaction, so rows Google no longer returns are removed
//   (audit COD-014); a day it returns nothing for keeps its stored rows and flags the run (audit SYNC-01).
import { db } from '../db.js';
import { googleConfigured, googlePost } from '../google.js';
import { addDays, today } from '../dates.js';

export const gscConfigured = () => googleConfigured() && Boolean(process.env.GSC_SITE_URL);

const endpoint = () =>
  `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(process.env.GSC_SITE_URL)}/searchAnalytics/query`;

async function fetchAll(dimensions, startDate, endDate) {
  const out = [];
  for (let startRow = 0; ; startRow += 25000) {
    const j = await googlePost('Search Console', endpoint(), { startDate, endDate, dimensions, rowLimit: 25000, startRow, type: 'web' });
    const batch = j.rows || [];
    out.push(...batch);
    if (batch.length < 25000) return out;
  }
}

// table, the dimensions after date, and the matching columns (primary key = date + columns).
export const TABLES = [
  ['gsc_site_daily', [], []],
  ['gsc_page_daily', ['page'], ['page']],
  ['gsc_query_daily', ['query'], ['query']],
  ['gsc_segment_daily', ['country', 'device'], ['country', 'device']],
  ['gsc_page_query_daily', ['page', 'query'], ['page', 'query']],
  ['gsc_query_country_daily', ['query', 'country'], ['query', 'country']],
];
// Two years plus margin, so the 365-day view can compare with the 12 months before (audit DA-14). Google itself only
// serves about 16 months, so that comparison becomes possible once stored history grows past two years.
const KEEP_DAYS = 740;
const BACKFILL_DAYS = 480;
const CHUNK_DAYS = 60;

// Replaces only the days Google returned rows for (audit SYNC-01): an empty or partial answer never deletes stored
// days. Days that have stored rows but came back empty are kept and counted in `kept`, so the run is flagged.
async function syncRange(sql, [table, dims, cols], startDate, endDate) {
  const rows = await fetchAll(['date', ...dims], startDate, endDate);
  const values = rows.filter((r) => r.keys[0] >= startDate && r.keys[0] <= endDate).map((r) => {
    const v = { date: r.keys[0], clicks: r.clicks, impressions: r.impressions, ctr: r.ctr, position: r.position };
    cols.forEach((c, i) => { v[c] = r.keys[i + 1]; });
    return v;
  });
  const dates = [...new Set(values.map((v) => v.date))];
  const kept = await sql.begin(async (tx) => {
    if (dates.length) await tx`DELETE FROM ${tx(table)} WHERE date = ANY(${dates}::date[])`;
    for (let i = 0; i < values.length; i += 1000) {
      await tx`INSERT INTO ${tx(table)} ${tx(values.slice(i, i + 1000), 'date', ...cols, 'clicks', 'impressions', 'ctr', 'position')}`;
    }
    const [{ n }] = await tx`SELECT count(DISTINCT date)::int AS n FROM ${tx(table)} WHERE date BETWEEN ${startDate} AND ${endDate}
      AND NOT (date = ANY(${dates}::date[]))`;
    return n;
  });
  return { rows: values.length, kept };
}

// Backfill cursor per table (audit SYNC-06): while a table is still empty, the day after the last chunk read is saved,
// so chunks before the site had any data are not fetched again on every run.
const cursorKey = (table) => `gsc_backfill:${table}`;

export async function syncGsc({ deadline = Date.now() + 50_000 } = {}) {
  const sql = db();
  const endDate = today();
  let count = 0;
  let pending = 0;
  let earliest = endDate;
  const keptBy = [];
  for (const spec of TABLES) {
    const [{ max }] = await sql`SELECT max(date)::text AS max FROM ${sql(spec[0])}`;
    const [cur] = max ? [] : await sql`SELECT value->>'next' AS next FROM app_state WHERE key = ${cursorKey(spec[0])}`;
    const floor = addDays(endDate, -BACKFILL_DAYS);
    let from = max ? addDays(max, -4) : cur?.next && cur.next > floor ? cur.next : floor;
    if (from < earliest) earliest = from;
    let kept = 0;
    while (from <= endDate) {
      if (Date.now() > deadline - 8000) { pending++; break; }
      const to = addDays(from, CHUNK_DAYS - 1) < endDate ? addDays(from, CHUNK_DAYS - 1) : endDate;
      const r = await syncRange(sql, spec, from, to);
      count += r.rows; kept += r.kept;
      from = addDays(to, 1);
      if (!max) {
        // Saved for empty chunks too; the latest days are always re-read once the table has data (max - 4).
        await sql`INSERT INTO app_state (key, value) VALUES (${cursorKey(spec[0])}, ${sql.json({ next: from > endDate ? addDays(endDate, -4) : from })})
          ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`;
      }
    }
    if (kept) keptBy.push(`${spec[0].replace(/^gsc_|_daily$/g, '')} ${kept} day${kept > 1 ? 's' : ''}`);
    await sql`DELETE FROM ${sql(spec[0])} WHERE date < ${addDays(endDate, -KEEP_DAYS)}`;
  }
  return {
    rows: count,
    detail: `${earliest} to ${endDate}${pending ? ` · backfill continues next run (${pending} table${pending > 1 ? 's' : ''})` : ''}`,
    ...(keptBy.length ? { warning: `Google returned no rows for days that have stored data; stored data kept (${keptBy.join(', ')})` } : {}),
  };
}
