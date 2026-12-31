// The only Vercel Function in this app. Vercel's Hobby plan allows at most 12 functions per deployment,
// so every /api/* URL is rewritten here (vercel.json) and dispatched to its handler in lib/routes/.
// URLs, methods, auth/CSRF checks and responses are unchanged; each handler still does its own checks.
import * as aiKeys from '../lib/routes/ai/keys.js';
import * as aiRun from '../lib/routes/ai/run.js';
import * as aiSettings from '../lib/routes/ai/settings.js';
import * as aiTest from '../lib/routes/ai/test.js';
import * as aiUsage from '../lib/routes/ai/usage.js';
import * as authLogin from '../lib/routes/auth/login.js';
import * as authLogout from '../lib/routes/auth/logout.js';
import * as authMe from '../lib/routes/auth/me.js';
import * as cronSync from '../lib/routes/cron/sync.js';
import * as cronAudit from '../lib/routes/cron/audit.js';
import * as cronInspection from '../lib/routes/cron/inspection.js';
import * as cronInspectionCatchUp from '../lib/routes/cron/inspectionCatchUp.js';
import * as cronPagespeed from '../lib/routes/cron/pagespeed.js';
import * as dataAudit from '../lib/routes/data/audit.js';
import * as dataContent from '../lib/routes/data/content.js';
import * as dataDevto from '../lib/routes/data/devto.js';
import * as dataIndexing from '../lib/routes/data/indexing.js';
import * as dataOpportunities from '../lib/routes/data/opportunities.js';
import * as dataSearch from '../lib/routes/data/search.js';
import * as dataTasks from '../lib/routes/data/tasks.js';
import * as dataTraffic from '../lib/routes/data/traffic.js';
import * as dataTrafficMore from '../lib/routes/data/trafficMore.js';
import * as dataKeywords from '../lib/routes/data/keywords.js';
import * as dataReport from '../lib/routes/data/report.js';
import * as dataCompetitors from '../lib/routes/data/competitors.js';
import * as dataBing from '../lib/routes/data/bing.js';
import * as dataVouchers from '../lib/routes/data/vouchers.js';
import * as dataCareers from '../lib/routes/data/careers.js';
import * as dataEnquiries from '../lib/routes/data/enquiries.js';
import * as publicCatalogue from '../lib/routes/public/catalogue.js';
import * as publicEnquiry from '../lib/routes/public/enquiry.js';
import * as googleCallback from '../lib/routes/google/callback.js';
import * as googleConnect from '../lib/routes/google/connect.js';
import * as googleDisconnect from '../lib/routes/google/disconnect.js';
import * as integrations from '../lib/routes/integrations.js';
import * as sync from '../lib/routes/sync.js';
import { SECURITY_HEADERS } from '../lib/http.js';

export const ROUTES = {
  'google/callback': googleCallback, 'google/connect': googleConnect, 'google/disconnect': googleDisconnect,
  'ai/keys': aiKeys, 'ai/run': aiRun, 'ai/settings': aiSettings, 'ai/test': aiTest, 'ai/usage': aiUsage,
  'auth/login': authLogin, 'auth/logout': authLogout, 'auth/me': authMe,
  'cron/sync': cronSync, 'cron/audit': cronAudit, 'cron/inspection': cronInspection, 'cron/inspection-catch-up': cronInspectionCatchUp, 'cron/pagespeed': cronPagespeed,
  'data/audit': dataAudit, 'data/content': dataContent, 'data/tasks': dataTasks, 'data/devto': dataDevto, 'data/indexing': dataIndexing, 'data/opportunities': dataOpportunities, 'data/search': dataSearch, 'data/traffic': dataTraffic, 'data/traffic-more': dataTrafficMore, 'data/keywords': dataKeywords, 'data/report': dataReport, 'data/competitors': dataCompetitors, 'data/bing': dataBing, 'data/vouchers': dataVouchers, 'data/careers': dataCareers, 'data/enquiries': dataEnquiries,
  // Called by the public website (cloudopsdesk.in); CORS limited to the site's origins.
  'public/catalogue': publicCatalogue, 'public/enquiry': publicEnquiry,
  integrations, sync,
};

const reply = (status, error, extra = {}) =>
  new Response(JSON.stringify({ error }), { status, headers: { ...SECURITY_HEADERS, 'content-type': 'application/json; charset=utf-8', ...extra } });

// The rewrite passes the original path as ?__path=...; without it (local dev, tests) the URL path is used.
export function routeOf(request) {
  const url = new URL(request.url);
  const raw = url.searchParams.get('__path') ?? url.pathname.replace(/^\/api\//, '');
  return raw.replace(/^\/+|\/+$/g, '');
}

async function handle(request) {
  const key = routeOf(request);
  const mod = Object.hasOwn(ROUTES, key) ? ROUTES[key] : null;
  if (!mod) return reply(404, 'Not found.');
  const fn = mod[request.method];
  if (typeof fn !== 'function') {
    const allow = ['GET', 'POST', 'OPTIONS'].filter((m) => typeof mod[m] === 'function').join(', ');
    return reply(405, 'Method not allowed.', { allow });
  }
  return fn(request);
}

export const GET = handle;
export const POST = handle;
export const PUT = handle;
export const PATCH = handle;
export const DELETE = handle;
export const OPTIONS = handle;
