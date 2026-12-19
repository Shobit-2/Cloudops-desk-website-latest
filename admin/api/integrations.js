// Integration status: what is connected, last successful sync, last error, permissions and capabilities.
import { requireSession } from '../lib/auth.js';
import { syncStatus } from '../lib/queries.js';
import { SOURCES } from '../lib/sync.js';
import { json, safe } from '../lib/http.js';

const INFO = {
  gsc: {
    needs: 'Service account added in Search Console → Settings → Users and permissions (Full). Env: GSC_CLIENT_EMAIL, GSC_PRIVATE_KEY, GSC_SITE_URL.',
    freshness: 'Daily. Google data lags 2–3 days; the last 5 days are re-synced each run.',
    gives: 'Clicks, impressions, CTR, position by day, page and search query (actual Google data).',
  },
  ga: {
    needs: 'Service account added in GA4 → Admin → Property access management (Viewer). Env: GA4_PROPERTY_ID.',
    freshness: 'Daily (last 3 days re-synced). "On the site now" is live.',
    gives: 'Visitors, sessions, engagement, traffic by platform, page views and leads (generate_lead). Only visitors who accept cookies are counted.',
  },
  inspection: {
    needs: 'Same as Search Console.',
    freshness: 'Daily, least recently checked URLs first (quota 2,000/day). Single URLs can be re-checked on demand.',
    gives: "Google's index status, coverage reason, last crawl and chosen canonical for each sitemap URL.",
  },
  devto: {
    needs: 'Env: DEVTO_API_KEY.',
    freshness: 'Daily snapshot.',
    gives: 'Views, reactions and comments per article.',
  },
};

const PLANNED = [
  { key: 'pagespeed', name: 'PageSpeed Insights', status: 'planned', gives: 'Lab Core Web Vitals per page (free API key).', phase: 3 },
  { key: 'bing', name: 'Bing Webmaster Tools', status: 'planned', gives: 'Bing search keywords and inbound links Bing knows about (free API key; partial backlink data).', phase: 6 },
  { key: 'keywords', name: 'Keyword research provider', status: 'needs approval', gives: 'Search volume and difficulty (estimates, paid). Costs to be documented before connecting.', phase: 6 },
  { key: 'backlinks', name: 'Backlink provider', status: 'needs approval', gives: 'Full backlink index (paid). Costs to be documented before connecting.', phase: 6 },
  { key: 'ai', name: 'AI recommendations (Claude API)', status: 'needs approval', gives: 'Recommendations from stored data, with evidence (pay per use).', phase: 7 },
  { key: 'linkedin', name: 'LinkedIn', status: 'unavailable', gives: 'Page statistics need LinkedIn API approval. Visits from LinkedIn are counted in Analytics.' },
  { key: 'youtube', name: 'YouTube, Facebook', status: 'later', gives: 'Planned by the owner for later. Visits are counted in Analytics.' },
];

export const GET = safe(async (request) => {
  const s = await requireSession(request);
  if (s instanceof Response) return s;
  const status = new Map((await syncStatus()).map((r) => [r.source, r]));
  return json({
    sources: Object.entries(SOURCES).map(([key, src]) => ({
      key, name: src.name, configured: src.configured(), ...INFO[key],
      lastOk: status.get(key)?.last_ok || null, lastRun: status.get(key)?.last_run || null, lastError: status.get(key)?.last_error || null,
    })),
    planned: PLANNED,
    cron: Boolean(process.env.CRON_SECRET),
  });
});
