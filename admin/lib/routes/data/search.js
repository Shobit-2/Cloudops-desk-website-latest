import { requireSession } from '../../auth.js';
import { periodFrom, search, searchFilters } from '../../queries.js';
import { search24 } from '../../live24.js';
import { gscConfigured } from '../../sources/gsc.js';
import { json, publicMessage, safe } from '../../http.js';

export const GET = safe(async (request) => {
  const s = await requireSession(request);
  if (s instanceof Response) return s;
  const days = periodFrom(request.url, { allow24: true });
  if (days !== 1) return json(await search(days, searchFilters(request.url)));
  if (!gscConfigured()) return json({ empty: true });
  try { return json(await search24()); } catch (e) { return json({ live24Error: publicMessage(e), kind: e.kind || 'error' }); }
});
