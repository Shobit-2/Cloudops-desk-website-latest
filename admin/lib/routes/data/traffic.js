import { requireSession } from '../../auth.js';
import { periodFrom, traffic } from '../../queries.js';
import { gaConfigured, realtime } from '../../sources/ga.js';
import { json, safe } from '../../http.js';

export const GET = safe(async (request) => {
  const s = await requireSession(request);
  if (s instanceof Response) return s;
  const data = await traffic(periodFrom(request.url));
  // Realtime is read live (it can't be stored meaningfully); a failure here doesn't hide the stored data.
  let live = null;
  if (gaConfigured()) {
    try { live = await realtime(); } catch (e) { live = { error: e.message, kind: e.kind || 'error' }; }
  }
  return json({ ...data, live });
});
