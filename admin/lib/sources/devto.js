// dev.to API → devto_daily (one snapshot per article per day).
import { plural } from '../text.js';
import { db } from '../db.js';
import { today } from '../dates.js';

export const devtoConfigured = () => Boolean(process.env.DEVTO_API_KEY);

export async function syncDevto({ deadline = Date.now() + 50_000 } = {}) {
  const all = [];
  for (let page = 1; ; page++) {
    // Each page is cut short at 15 s and at the run's time budget (audit SYNC-04).
    const left = deadline - Date.now();
    if (left < 1000) throw new Error('dev.to: stopped at the time budget; the next run continues');
    let r;
    try {
      r = await fetch(`https://dev.to/api/articles/me/all?per_page=100&page=${page}`, {
        headers: { 'api-key': process.env.DEVTO_API_KEY, accept: 'application/vnd.forem.api-v1+json', 'user-agent': 'cloudopsdesk-admin/1.0' },
        signal: AbortSignal.timeout(Math.min(15_000, left)),
      });
    } catch (e) { throw new Error(`dev.to: ${e?.name === 'TimeoutError' ? 'timed out' : 'request failed'}`); }
    if (!r.ok) {
      const e = new Error(`dev.to ${r.status}: ${(await r.json().catch(() => ({}))).error || 'error'}`);
      e.kind = r.status === 401 || r.status === 403 ? 'permission' : 'error';
      throw e;
    }
    const batch = await r.json();
    all.push(...batch);
    if (batch.length < 100) break;
  }
  const date = today();
  const rows = all.map((a) => ({
    date, article_id: a.id, title: a.title, url: a.url, published: Boolean(a.published), published_at: a.published_at || null,
    // dev.to returns page_views_count only for the owner's articles; keep null (unknown) rather than 0 if absent.
    views: typeof a.page_views_count === 'number' ? a.page_views_count : null,
    reactions: a.public_reactions_count ?? a.positive_reactions_count ?? 0, comments: a.comments_count ?? 0,
  }));
  const sql = db();
  if (rows.length) {
    await sql`INSERT INTO devto_daily ${sql(rows)} ON CONFLICT (date, article_id) DO UPDATE SET
      title = EXCLUDED.title, url = EXCLUDED.url, published = EXCLUDED.published, published_at = EXCLUDED.published_at,
      views = EXCLUDED.views, reactions = EXCLUDED.reactions, comments = EXCLUDED.comments`;
  }
  await sql`DELETE FROM devto_daily WHERE date < current_date - 400`; // daily snapshots: keep about 13 months
  return { rows: rows.length, detail: `${plural(rows.length, 'articles')}` };
}
