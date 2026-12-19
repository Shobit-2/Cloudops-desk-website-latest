// Google Search Console → gsc_site_daily, gsc_page_daily, gsc_query_daily (actual data).
// First run backfills 16 months (the API's limit); later runs re-sync the last 5 days because recent data is provisional.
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

export async function syncGsc() {
  const sql = db();
  const [{ max }] = await sql`SELECT max(date)::text AS max FROM gsc_site_daily`;
  const startDate = max ? addDays(max, -4) : addDays(today(), -480);
  const endDate = today();
  let count = 0;

  for await (const batch of rows(['date'], startDate, endDate)) {
    for (const r of batch) {
      await sql`INSERT INTO gsc_site_daily (date, clicks, impressions, ctr, position, synced_at)
        VALUES (${r.keys[0]}, ${r.clicks}, ${r.impressions}, ${r.ctr}, ${r.position}, now())
        ON CONFLICT (date) DO UPDATE SET clicks = EXCLUDED.clicks, impressions = EXCLUDED.impressions, ctr = EXCLUDED.ctr, position = EXCLUDED.position, synced_at = now()`;
      count++;
    }
  }
  for (const [dim, table, col] of [['page', 'gsc_page_daily', 'page'], ['query', 'gsc_query_daily', 'query']]) {
    for await (const batch of rows(['date', dim], startDate, endDate)) {
      if (!batch.length) continue;
      const values = batch.map((r) => ({ date: r.keys[0], [col]: r.keys[1], clicks: r.clicks, impressions: r.impressions, ctr: r.ctr, position: r.position }));
      for (let i = 0; i < values.length; i += 1000) {
        const chunk = values.slice(i, i + 1000);
        await sql`INSERT INTO ${sql(table)} ${sql(chunk, 'date', col, 'clicks', 'impressions', 'ctr', 'position')}
          ON CONFLICT (date, ${sql(col)}) DO UPDATE SET clicks = EXCLUDED.clicks, impressions = EXCLUDED.impressions, ctr = EXCLUDED.ctr, position = EXCLUDED.position`;
      }
      count += values.length;
    }
  }
  return { rows: count, detail: `${startDate} to ${endDate}` };
}
