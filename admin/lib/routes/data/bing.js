// GET ?days=28: Bing search totals, queries, pages and crawl stats. GET ?view=links: inbound links Bing knows about.
import { requireSession } from '../../auth.js';
import { backlinks, bingOverview } from '../../bingData.js';
import { periodFrom } from '../../queries.js';
import { json, safe } from '../../http.js';

export const GET = safe(async (request) => {
  const s = await requireSession(request);
  if (s instanceof Response) return s;
  const view = new URL(request.url).searchParams.get('view');
  return json(view === 'links' ? await backlinks() : await bingOverview(periodFrom(request.url)));
});
