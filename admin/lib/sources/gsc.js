// Google Search Console → gsc_* tables (actual data).
// - Final data only (Google's default dataState): fresh days are incomplete and would look like a drop (audit COD-010).
//   The 24 h view reads fresh hourly data live instead.
// - Each table backfills 16 months (the API's limit) on its first runs, in 60-day chunks that stop before the
//   function's time budget; later runs re-sync from 5 days before the table's latest day.
// - A re-synced range is replaced in one transaction, so rows Google no longer returns are removed (audit COD-014).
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
const KEEP_DAYS = 500;
const BACKFILL_DAYS = 480;
const CHUNK_DAYS = 60;

async function syncRange(sql, [table, dims, cols], startDate, endDate) {
  const rows = await fetchAll(['date', ...dims], startDate, endDate);
  const values = rows.filter((r) => r.keys[0] >= startDate && r.keys[0] <= endDate).map((r) => {
    const v = { date: r.keys[0], clicks: r.clicks, impressions: r.impressions, ctr: r.ctr, position: r.position };
    cols.forEach((c, i) => { v[c] = r.keys[i + 1]; });
    return v;
  });
  await sql.begin(async (tx) => {
    await tx`DELETE FROM ${tx(table)} WHERE date BETWEEN ${startDate} AND ${endDate}`;
    for (let i = 0; i < values.length; i += 1000) {
      await tx`INSERT INTO ${tx(table)} ${tx(values.slice(i, i + 1000), 'date', ...cols, 'clicks', 'impressions', 'ctr', 'position')}`;
    }
  });
  return values.length;
}

export async function syncGsc({ deadline = Date.now() + 50_000 } = {}) {
  const sql = db();
  const endDate = today();
  let count = 0;
  let pending = 0;
  let earliest = endDate;
  for (const spec of TABLES) {
    const [{ max }] = await sql`SELECT max(date)::text AS max FROM ${sql(spec[0])}`;
    let from = max ? addDays(max, -4) : addDays(endDate, -BACKFILL_DAYS);
    if (from < earliest) earliest = from;
    while (from <= endDate) {
      if (Date.now() > deadline - 8000) { pending++; break; }
      const to = addDays(from, CHUNK_DAYS - 1) < endDate ? addDays(from, CHUNK_DAYS - 1) : endDate;
      count += await syncRange(sql, spec, from, to);
      from = addDays(to, 1);
    }
    await sql`DELETE FROM ${sql(spec[0])} WHERE date < ${addDays(endDate, -KEEP_DAYS)}`;
  }
  return { rows: count, detail: `${earliest} to ${endDate}${pending ? ` · backfill continues next run (${pending} table${pending > 1 ? 's' : ''})` : ''}` };
}
