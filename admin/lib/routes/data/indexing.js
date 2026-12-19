// GET: latest index status per URL. POST {url}: re-inspect one URL now.
import { requireSession } from '../../auth.js';
import { db } from '../../db.js';
import { indexing } from '../../queries.js';
import { SITE, syncInspection, inspectionConfigured } from '../../sources/inspection.js';
import { fail, json, publicMessage, readJson, safe } from '../../http.js';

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
    return fail(e.kind === 'permission' ? 403 : 502, publicMessage(e));
  }
  const [row] = await db()`SELECT * FROM url_inspections WHERE url = ${url} ORDER BY checked_at DESC LIMIT 1`;
  return json(row);
});
