import { requireSession } from '../../auth.js';
import { periodFrom, traffic } from '../../queries.js';
import { traffic24 } from '../../live24.js';
import { gaConfigured, realtime } from '../../sources/ga.js';
import { json, publicMessage, safe } from '../../http.js';

export const GET = safe(async (request) => {
  const s = await requireSession(request);
  if (s instanceof Response) return s;
  const days = periodFrom(request.url, { allow24: true });
  // Realtime is read live (it can't be stored meaningfully); a failure there doesn't hide the other data.
  const live = gaConfigured() ? realtime().catch((e) => ({ error: publicMessage(e), kind: e.kind || 'error' })) : Promise.resolve(null);
  const main = days !== 1 ? traffic(days)
    : gaConfigured() ? traffic24().catch((e) => ({ live24Error: publicMessage(e), kind: e.kind || 'error' })) : Promise.resolve({ empty: true });
  const [data, now] = await Promise.all([main, live]);
  return json({ ...data, live: now });
});
