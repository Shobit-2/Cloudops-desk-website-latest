// GET ?days=28: GA4 breakdowns (channel, country, device, landing page, lead method and service), AI referrals and the
// Search → site → lead funnel. Stored daily data only, so there is no 24 h version.
import { requireSession } from '../../auth.js';
import { periodFrom } from '../../queries.js';
import { trafficMore } from '../../trafficMore.js';
import { json, safe } from '../../http.js';

export const GET = safe(async (request) => {
  const s = await requireSession(request);
  if (s instanceof Response) return s;
  return json(await trafficMore(periodFrom(request.url)));
});
