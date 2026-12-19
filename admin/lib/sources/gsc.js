// Google Search Console → gsc_* tables (actual data).
// Each table backfills 16 months (the API's limit) on its first run; later runs re-sync its last 5 days
// because recent data is provisional. Tables are tracked separately, so a newly added breakdown backfills on its own.
import { db } from '../db.js';
import { googlePost, googleConfigured } from '../google.js';
import { addDays, today } from '../dates.js';

export const gscConfigured = () => googleConfigured() && Boolean(process.env.GSC_SITE_URL);

const endpoint = () =>
  `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(process.env.GSC_SITE_URL)}/searchAnalytics/query`;

async function* rows(dimensions, startDate, endDate) {
  for (let startRow = 0; ; startRow += 25000) {
    const j = await googlePost('Search Console', endpoint(), { startDate, endDate, dimensions, rowLimit: 25000, startRow, dataState: 'all', type: 'web' });
    const batch = j.rows || [];
    yield batch;
    if (batch.length < 25000) return;
  }
}

// table, the dimensions after date, and the matching columns (primary key = date + columns).
const TABLES = [
  ['gsc_site_daily', [], []],
  ['gsc_page_daily', ['page'], ['page']],
  ['gsc_query_daily', ['query'], ['query']],
  ['gsc_segment_daily', ['country', 'device'], ['country', 'device']],
  ['gsc_page_query_daily', ['page', 'query'], ['page', 'query']],
];
const KEEP_DAYS = 500;

export async function syncGsc() {
  const sql = db();
  const endDate = today();
  let count = 0;
  const ranges = [];
  for (const [table, dims, cols] of TABLES) {
    const [{ max }] = await sql`SELECT max(date)::text AS max FROM ${sql(table)}`;
    const startDate = max ? addDays(max, -4) : addDays(endDate, -480);
    ranges.push(startDate);
    for await (const batch of rows(['date', ...dims], startDate, endDate)) {
      if (!batch.length) continue;
      const values = batch.map((r) => {
        const v = { date: r.keys[0], clicks: r.clicks, impressions: r.impressions, ctr: r.ctr, position: r.position };
        cols.forEach((c, i) => { v[c] = r.keys[i + 1]; });
        return v;
      });
      const conflict = sql(['date', ...cols]);
      for (let i = 0; i < values.length; i += 1000) {
        const chunk = values.slice(i, i + 1000);
        await sql`INSERT INTO ${sql(table)} ${sql(chunk, 'date', ...cols, 'clicks', 'impressions', 'ctr', 'position')}
          ON CONFLICT (${conflict}) DO UPDATE SET clicks = EXCLUDED.clicks, impressions = EXCLUDED.impressions, ctr = EXCLUDED.ctr, position = EXCLUDED.position
          ${table === 'gsc_site_daily' ? sql`, synced_at = now()` : sql``}`;
      }
      count += values.length;
    }
    await sql`DELETE FROM ${sql(table)} WHERE date < ${addDays(endDate, -KEEP_DAYS)}`;
  }
  return { rows: count, detail: `${ranges.sort()[0]} to ${endDate}` };
}
