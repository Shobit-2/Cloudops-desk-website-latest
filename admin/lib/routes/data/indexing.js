// GET: latest index status per URL. POST {url}: re-inspect one URL now.
import { requireSession } from '../../auth.js';
import { db } from '../../db.js';
import { indexing } from '../../queries.js';
import { SITE, syncInspection, inspectionConfigured } from '../../sources/inspection.js';
import { fail, json, publicMessage, readJson, safe } from '../../http.js';
import { withSourceLock } from '../../sync.js';

export const GET = safe(async (request) => {
  const s = await requireSession(request);
  if (s instanceof Response) return s;
  return json(await indexing());
});

export const POST = safe(async (request) => {
  const s = await requireSession(request, { write: true });
  if (s instanceof Response) return s;
  if (!inspectionConfigured()) return fail(400, 'Search Console is not connected.');
  const { url } = await readJson(request);
  if (typeof url !== 'string' || (!url.startsWith(`${SITE}/`) && url !== SITE)) return fail(400, `Only ${SITE} URLs can be inspected.`);
  try {
    // One claim per URL, refused while the daily index check runs (audit SYNC-02): no double quota use beside it or
    // from a second click on the same URL. Different URLs can still be re-checked side by side.
    const r = await withSourceLock(`inspection:${url}`, () => syncInspection({ deadline: Date.now() + 20_000, urls: [url] }), ['inspection']);
    if (r.busy) return fail(409, 'This URL or the daily index check is being checked right now. Try again in a minute.');
  } catch (e) {
    return fail(e.kind === 'permission' ? 403 : 502, publicMessage(e));
  }
  const [row] = await db()`SELECT * FROM url_inspections WHERE url = ${url} ORDER BY checked_at DESC LIMIT 1`;
  return json(row);
});
