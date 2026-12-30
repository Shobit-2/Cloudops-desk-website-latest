// IndexNow (Bing, Yandex, Seznam, Naver): after each crawl, send the pages that are new or whose content changed.
// Google does not take part in IndexNow; Google indexing requests are never automated here.
// The key is public by design: it is served at https://cloudopsdesk.in/<key>.txt so the engines can verify ownership.
import { db } from '../db.js';
import { plural } from '../text.js';

export const INDEXNOW = { host: 'cloudopsdesk.in', key: '81044102e012914c7eb2aaac9703caf4', endpoint: 'https://api.indexnow.org/indexnow', maxUrls: 10_000 };
const UA = 'cloudopsdesk-admin/1.0 (+https://admin.cloudopsdesk.in)';

export async function syncIndexnow({ deadline = Date.now() + 50_000 } = {}) {
  const sql = db();
  const keyLocation = `https://${INDEXNOW.host}/${INDEXNOW.key}.txt`;
  // Pages a search engine should index: fetched fine, in the sitemap, not noindex, canonical to themselves.
  const pages = await sql`SELECT c.url, c.fetch_url, c.canonical, c.robots, c.x_robots, c.content_hash, s.hash AS sent_hash
    FROM crawl_pages c LEFT JOIN indexnow_urls s ON s.url = c.url
    WHERE c.status = 200 AND c.error IS NULL AND c.in_sitemap AND c.content_hash IS NOT NULL`;
  const indexable = pages.filter((p) => !/noindex|none/i.test(`${p.robots || ''} ${p.x_robots || ''}`)
    && (!p.canonical || p.canonical === p.fetch_url));
  const due = indexable.filter((p) => p.content_hash !== p.sent_hash).slice(0, INDEXNOW.maxUrls);
  const unchanged = indexable.length - due.length;
  if (!pages.length) return { rows: 0, warning: 'No crawled pages yet: run the site crawl first' };
  if (!due.length) return { rows: 0, detail: `nothing new or changed (${plural(unchanged, 'pages')} already sent)` };

  const left = () => Math.max(1000, Math.min(15_000, deadline - Date.now()));
  // The engines fetch the key file to verify the submission; check it first so a missing file is reported clearly.
  const k = await fetch(keyLocation, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(left()) }).catch(() => null);
  if (!k?.ok || (await k.text()).trim() !== INDEXNOW.key) throw new Error(`IndexNow key file ${keyLocation} is not live or does not match`);

  const r = await fetch(INDEXNOW.endpoint, {
    method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8', 'user-agent': UA }, signal: AbortSignal.timeout(left()),
    body: JSON.stringify({ host: INDEXNOW.host, key: INDEXNOW.key, keyLocation, urlList: due.map((p) => p.fetch_url) }),
  });
  // 200 accepted, 202 accepted with key validation pending. Anything else: nothing is recorded, so the next run retries.
  if (r.status !== 200 && r.status !== 202) {
    const why = { 400: 'bad request', 403: 'key not valid', 422: 'URLs do not belong to the host', 429: 'too many requests' }[r.status] || 'error';
    throw new Error(`IndexNow answered ${r.status} (${why})`);
  }
  await r.body?.cancel();
  const rows = due.map((p) => ({ url: p.url, hash: p.content_hash }));
  await sql`INSERT INTO indexnow_urls ${sql(rows, 'url', 'hash')} ON CONFLICT (url) DO UPDATE SET hash = EXCLUDED.hash, submitted_at = now()`;
  const fresh = due.filter((p) => !p.sent_hash).length;
  return { rows: due.length, detail: `${plural(due.length, 'pages')} sent (${fresh} new, ${due.length - fresh} changed), ${unchanged} unchanged · IndexNow ${r.status}` };
}
