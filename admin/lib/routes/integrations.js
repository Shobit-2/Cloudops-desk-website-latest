// Integration status: what is connected, last successful sync, last error, permissions and capabilities.
import { requireSession } from '../auth.js';
import { syncStatus } from '../queries.js';
import { SOURCES } from '../sync.js';
import { json, safe } from '../http.js';
import { connection, oauthAvailable, redirectUri } from '../googleOauth.js';
import { serviceAccountConfigured } from '../google.js';

const INFO = {
  gsc: {
    needs: 'A Google account with access to the Search Console property (Connect Google account above), or a service account added in Search Console → Users and permissions. Env: GSC_SITE_URL.',
    freshness: 'Daily. Google data lags 2–3 days; the last 5 days are re-synced each run.',
    gives: 'Clicks, impressions, CTR, position by day, page and search query (actual Google data).',
  },
  ga: {
    needs: 'A Google account with at least Viewer access to the GA4 property (Connect Google account above), or a service account added in GA4 → Property access management. Env: GA4_PROPERTY_ID.',
    freshness: 'Daily (last 3 days re-synced). "On the site now" is live.',
    gives: 'Visitors, sessions, engagement, traffic by platform, page views and leads (generate_lead). Only visitors who accept cookies are counted.',
  },
  inspection: {
    needs: 'Same as Search Console.',
    freshness: 'Daily, least recently checked URLs first (quota 2,000/day). Single URLs can be re-checked on demand.',
    gives: "Google's index status, coverage reason, last crawl and chosen canonical for each sitemap URL.",
  },
  crawl: {
    needs: 'Nothing: it reads the public site like a search engine.',
    freshness: 'Daily (about 03:30 UTC), plus "Run audit now" and single-page re-checks.',
    gives: 'Status codes, redirects, titles, descriptions, canonicals, noindex, headings, images, structured data, broken links and orphan pages for every sitemap URL (actual, own crawler).',
  },
  pagespeed: {
    needs: 'Env: PAGESPEED_API_KEY (free key from Google Cloud with the PageSpeed Insights API enabled). Without a key Google answers 429.',
    freshness: 'Daily, a few pages per run (each test takes 10-30 s): never-tested pages first, then the oldest.',
    gives: 'Mobile Lighthouse score, LCP, CLS, TBT (lab), plus real-user Core Web Vitals when Google has enough data for the page.',
  },
  devto: {
    needs: 'Env: DEVTO_API_KEY.',
    freshness: 'Daily snapshot.',
    gives: 'Views, reactions and comments per article.',
  },
};

const PLANNED = [
  { key: 'bing', name: 'Bing Webmaster Tools', status: 'planned', gives: 'Bing search keywords and inbound links Bing knows about (free API key; partial backlink data).', phase: 6 },
  { key: 'keywords', name: 'Keyword research provider', status: 'needs approval', gives: 'Search volume and difficulty (estimates, paid). Costs to be documented before connecting.', phase: 6 },
  { key: 'backlinks', name: 'Backlink provider', status: 'needs approval', gives: 'Full backlink index (paid). Costs to be documented before connecting.', phase: 6 },
  { key: 'linkedin', name: 'LinkedIn', status: 'unavailable', gives: 'Page statistics need LinkedIn API approval. Visits from LinkedIn are counted in Analytics.' },
  { key: 'youtube', name: 'YouTube, Facebook', status: 'later', gives: 'Planned by the owner for later. Visits are counted in Analytics.' },
];

async function googleAuth(request) {
  const conn = oauthAvailable() ? await connection() : null;
  return {
    mode: conn ? 'account' : serviceAccountConfigured() ? 'service_account' : null,
    oauthAvailable: oauthAvailable(),
    account: conn,
    serviceAccount: serviceAccountConfigured() ? process.env.GSC_CLIENT_EMAIL : null,
    redirectUri: redirectUri(request),
  };
}

export const GET = safe(async (request) => {
  const s = await requireSession(request);
  if (s instanceof Response) return s;
  const status = new Map((await syncStatus()).map((r) => [r.source, r]));
  return json({
    sources: Object.entries(SOURCES).map(([key, src]) => ({
      key, name: src.name, configured: src.configured(), ...INFO[key],
      lastOk: status.get(key)?.last_ok || null, lastRun: status.get(key)?.last_run || null, lastError: status.get(key)?.last_error || null,
    })),
    google: await googleAuth(request),
    planned: PLANNED,
    cron: Boolean(process.env.CRON_SECRET),
  });
});
