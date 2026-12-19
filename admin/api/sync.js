// Manual "Sync now" from the Integrations page: POST /api/sync?source=gsc|ga|inspection|devto|all
import { requireSession } from '../lib/auth.js';
import { runAll, runSource, SOURCES } from '../lib/sync.js';
import { fail, json, safe } from '../lib/http.js';

export const POST = safe(async (request) => {
  const s = await requireSession(request, { write: true });
  if (s instanceof Response) return s;
  const source = new URL(request.url).searchParams.get('source');
  if (source === 'all') return json({ results: await runAll('manual') });
  if (!SOURCES[source]) return fail(400, 'Unknown source');
  return json({ results: [await runSource(source, 'manual', Date.now() + 50_000)] });
});
