// Manual "Sync now": POST /api/sync?source=gsc|ga|inspection|devto|crawl|pagespeed|all|audit
import { requireSession } from '../auth.js';
import { GROUPS, runAll, runSource, SOURCES } from '../sync.js';
import { fail, has, json, safe } from '../http.js';

export const POST = safe(async (request) => {
  const s = await requireSession(request, { write: true });
  if (s instanceof Response) return s;
  const source = new URL(request.url).searchParams.get('source');
  if (source === 'all') return json({ results: await runAll('manual') });
  if (source === 'audit') return json({ results: await runAll('manual', 50_000, GROUPS.audit) });
  if (!has(SOURCES, source)) return fail(400, 'Unknown source');
  return json({ results: [await runSource(source, 'manual', Date.now() + 50_000)] });
});
