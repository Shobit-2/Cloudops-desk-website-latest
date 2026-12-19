import { requireSession } from '../../auth.js';
import { periodFrom, search, searchFilters } from '../../queries.js';
import { json, safe } from '../../http.js';

export const GET = safe(async (request) => {
  const s = await requireSession(request);
  if (s instanceof Response) return s;
  return json(await search(periodFrom(request.url), searchFilters(request.url)));
});
