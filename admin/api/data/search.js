import { requireSession } from '../../lib/auth.js';
import { periodFrom, search } from '../../lib/queries.js';
import { json, safe } from '../../lib/http.js';

export const GET = safe(async (request) => {
  const s = await requireSession(request);
  if (s instanceof Response) return s;
  return json(await search(periodFrom(request.url)));
});
