// GET: technical audit (issues, pages, PageSpeed, runs, rule descriptions).
// POST { action: 'ignore' | 'reopen', key }  or  { action: 'recheck', url }  (re-crawls one sitemap page now).
import { requireSession } from '../../auth.js';
import { db } from '../../db.js';
import { audit } from '../../queries.js';
import { RULES, normalize, syncCrawl } from '../../sources/crawl.js';
import { SITE, sitemapUrls } from '../../sources/inspection.js';
import { fail, json, readJson, safe } from '../../http.js';
import { withSourceLock } from '../../sync.js';

export const GET = safe(async (request) => {
  const s = await requireSession(request);
  if (s instanceof Response) return s;
  return json({ ...(await audit()), rules: RULES });
});

export const POST = safe(async (request) => {
  const s = await requireSession(request, { write: true });
  if (s instanceof Response) return s;
  const { action, key, url } = await readJson(request);
  const sql = db();
  if (action === 'ignore' || action === 'reopen') {
    if (typeof key !== 'string' || !/^[0-9a-f]{40}$/.test(key)) return fail(400, 'Invalid issue.');
    const [row] = action === 'ignore'
      ? await sql`UPDATE audit_issues SET status = 'ignored', ignored_at = now() WHERE key = ${key} RETURNING key, status`
      : await sql`UPDATE audit_issues SET status = 'open', ignored_at = NULL, resolved_at = NULL WHERE key = ${key} RETURNING key, status`;
    return row ? json(row) : fail(404, 'Issue not found.');
  }
  if (action === 'recheck') {
    const target = typeof url === 'string' ? normalize(url, SITE) : null;
    const allowed = new Set((await sitemapUrls()).map((u) => normalize(u, SITE)));
    if (!target || !allowed.has(target)) return fail(400, 'Only sitemap pages can be re-checked.');
    // Same claim as the full crawl (audit SYNC-02): never runs beside it or beside another re-check.
    const r = await withSourceLock('crawl', () => syncCrawl({ only: target, trigger: 'manual', deadline: Date.now() + 40_000 }));
    if (r.busy) return fail(409, 'The site crawler is running right now. Try again in a minute.');
    return json({ ok: true, ...r.value });
  }
  return fail(400, 'Unknown action.');
});
