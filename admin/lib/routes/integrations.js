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
    freshness: 'Every sitemap URL daily at about 04:30 UTC (new URLs first, then failed checks, then the oldest), with a catch-up run at 05:30 UTC for any not reached. Quota 2,000/day. Sync now runs a full pass; single URLs can be re-checked on demand.',
    gives: "Google's index status, coverage reason, last crawl and chosen canonical for each sitemap URL.",
  },
  crawl: {
    needs: 'Nothing: it reads the public site like a search engine.',
    freshness: 'Daily (about 03:30 UTC), plus "Run audit now" and single-page re-checks.',
    gives: 'Status codes, redirects, titles, descriptions, canonicals, noindex, headings, images, structured data, broken links and orphan pages for every sitemap URL (actual, own crawler).',
  },
  indexnow: {
    needs: 'Nothing to set up: the IndexNow key file is part of the site (public/81044102e012914c7eb2aaac9703caf4.txt).',
    freshness: 'Daily, right after the site crawl (about 03:30 UTC): pages that are new or whose title, description, canonical, H1 or text changed since the last send. The first run sends every page.',
    gives: 'Tells Bing (and Yandex, Seznam, Naver) which pages to crawl, so new and changed pages reach Bing, and assistants that use it, within days. Google does not use IndexNow.',
  },
  pagespeed: {
    needs: 'Env: PAGESPEED_API_KEY (free key from Google Cloud with the PageSpeed Insights API enabled). Without a key Google answers 429.',
    freshness: 'Daily at about 06:30 UTC, in its own run: a few pages per run (each test takes 10-30 s), never-tested pages first, then the oldest.',
    gives: 'Mobile Lighthouse score, LCP, CLS, TBT (lab), plus real-user Core Web Vitals when Google has enough data for the page.',
  },
  bing: {
    needs: 'Env: BING_WEBMASTER_API_KEY (free). Bing Webmaster Tools → add and verify cloudopsdesk.in (import from Search Console works) → Settings → API access → API key → Generate. Optional BING_SITE_URL (default https://cloudopsdesk.in/).',
    freshness: 'Daily. Site totals and crawl stats are daily; Bing updates query and page stats weekly. Inbound links are a snapshot.',
    gives: 'Bing clicks, impressions and positions by search and page, crawl stats, and inbound links Bing knows about (actual Bing data; links are partial, not a full backlink index).',
  },
  competitors: {
    needs: 'Nothing: add competitor domains on the Competitors page.',
    freshness: 'Daily (with the audit run, about 03:30 UTC), plus "Check now".',
    gives: "Pages listed in each competitor's public sitemaps, new and removed pages. Only robots.txt and sitemap files are read; no estimates of their traffic or keywords.",
  },
  devto: {
    needs: 'Env: DEVTO_API_KEY.',
    freshness: 'Daily snapshot.',
    gives: 'Views, reactions and comments per article.',
  },
};

const PLANNED = [
  { key: 'keywords', name: 'Keyword and rank data provider', status: 'needs approval', gives: 'Search volume, difficulty and daily rank checks (third-party estimates, paid). Costs compared in docs/admin/PAID_DATA_PROVIDERS.md; nothing is connected without approval.', phase: 6 },
  { key: 'backlinks', name: 'Backlink provider', status: 'needs approval', gives: 'Full backlink index (paid). Costs compared in docs/admin/PAID_DATA_PROVIDERS.md; nothing is connected without approval.', phase: 6 },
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
