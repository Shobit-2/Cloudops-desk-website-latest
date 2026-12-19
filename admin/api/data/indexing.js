// GET: latest index status per URL. POST {url}: re-inspect one URL now.
import { requireSession } from '../../lib/auth.js';
import { db } from '../../lib/db.js';
import { indexing } from '../../lib/queries.js';
import { SITE, syncInspection, inspectionConfigured } from '../../lib/sources/inspection.js';
import { fail, json, readJson, safe } from '../../lib/http.js';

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
    await syncInspection({ deadline: Date.now() + 20_000, urls: [url] });
  } catch (e) {
    return fail(e.kind === 'permission' ? 403 : 502, e.message);
  }
  const [row] = await db()`SELECT * FROM url_inspections WHERE url = ${url} ORDER BY checked_at DESC LIMIT 1`;
  return json(row);
});
