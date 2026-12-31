// Mocked Google, dev.to and sitemap responses for tests and local UI previews.
import crypto from 'node:crypto';

export const { privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
Object.assign(process.env, {
  ADMIN_PASSWORD: 'correct-horse-battery', GSC_CLIENT_EMAIL: 'sa@test.iam.gserviceaccount.com',
  GSC_PRIVATE_KEY: privateKey.export({ type: 'pkcs8', format: 'pem' }).replace(/\n/g, '\\n'),
  GSC_SITE_URL: 'sc-domain:cloudopsdesk.in', GA4_PROPERTY_ID: '567728049', DEVTO_API_KEY: 'k', CRON_SECRET: 'cron-secret',
});

const day = (o) => new Date(Date.now() - o * 864e5).toISOString().slice(0, 10);
const gaDay = (o) => day(o).replace(/-/g, '');
// GA breakdown rows per day: [value, sessions, engaged sessions, engagement seconds, leads]; totals match the daily mock.
const GA_DIM_ROWS = {
  sessionDefaultChannelGroup: [['Organic Search', 4, 3, 120, 1], ['Direct', 4, 2, 60, 0], ['Referral', 4, 2, 30, 0]],
  country: [['India', 8, 5, 150, 1], ['United States', 4, 2, 60, 0]],
  deviceCategory: [['desktop', 7, 4, 140, 1], ['mobile', 5, 3, 70, 0]],
  landingPage: [['/', 8, 5, 150, 1], ['/job-support', 4, 2, 60, 0]],
  'customEvent:method': [['whatsapp', 0, 0, 0, 1]],
  'customEvent:service': [['devops-job-support', 0, 0, 0, 1]],
};
export const mockState = { oauth: { revoked: false, scope: null, calls: [] }, permissionDenied: false, ai: {}, aiCalls: [], psi: 'ok', psiCalls: 0, gscDropQuery: null, inspectionQuota: false, inspection429: 0, inspectionDelayMs: 0, inspectionCalls: [], inspectionLog: [], gaOrphanLead: false, gaNoCustomDims: false, bingBadKey: false, bingWeekAhead: false, bingCalls: [], competitorSites: {}, aiRecs: null, aiContent: null, aiNoUsage: false, aiDelayMs: 0, aiError: null, sitemap: null, external: {}, externalCalls: [], indexnowStatus: 200, indexnowCalls: [], indexnowKeyMissing: false, fx: { frankfurter: 93.53, erapi: 93.77 }, fxCalls: [] };

// A small fake cloudopsdesk.in with deliberate SEO problems, for the crawler tests.
const S = 'https://cloudopsdesk.in';
const good = ({ title, canonical, links = [], body = '', robots = 'index, follow', imgs = '' }) => `<!doctype html><html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title>
<meta name="description" content="${'Real-time IT job support for DevOps, cloud and Salesforce professionals, with experts who help you deliver. '.slice(0, 120)}">
<meta name="robots" content="${robots}"><link rel="canonical" href="${canonical}"><meta property="og:image" content="${S}/og.png">
<script type="application/ld+json">{"@context":"https://schema.org","@graph":[{"@type":"Organization"},{"@type":"WebPage"}]}</script></head>
<body><h1>${title}</h1>${imgs}${links.map((l) => `<a href="${l}">link</a>`).join(' ')}<p>${'word '.repeat(400)}</p>${body}</body></html>`;
export const SITE_PAGES = {
  [`${S}/`]: { body: good({ title: 'CloudOpsDesk: Real-Time IT Job Support Home', canonical: `${S}/`, links: ['/job-support', '/careers', '/old-page', '/missing', '/extra', '/job-support#faq', 'mailto:x@y.z', 'https://www.linkedin.com/company/x'], imgs: '<img src="/img/a.png" alt="A" width="10" height="10"><img src="/img/broken.png" alt="B" width="1" height="1">' }) },
  [`${S}/job-support`]: { body: '<html><head><title>Online Job Support</title><meta name="description" content="Help"></head><body><h1>Online job support</h1><h2>DevOps</h2><p>We help with DevOps tasks.</p><a href="/">home</a><script>x()</script></body></html>' },
  [`${S}/salesforce-job-support`]: { body: good({ title: 'CloudOpsDesk: Real-Time IT Job Support Home', canonical: `${S}/job-support`, links: ['/'], imgs: '<img src="/img/a.png">' }) },
  [`${S}/careers`]: { body: good({ title: 'Careers at CloudOpsDesk, DevOps and Cloud Jobs', canonical: `${S}/careers`, robots: 'noindex, follow' }) },
  [`${S}/extra`]: { body: good({ title: 'An extra page that is linked but not in sitemap', canonical: `${S}/extra` }) },
  [`${S}/old-page`]: { status: 301, location: '/job-support' },
  [`${S}/img/a.png`]: { body: 'png', type: 'image/png' },
  [`${S}/81044102e012914c7eb2aaac9703caf4.txt`]: { body: '81044102e012914c7eb2aaac9703caf4', type: 'text/plain' },
  [`${S}/robots.txt`]: { body: 'User-agent: *\nAllow: /\nDisallow: /api/\n\nUser-agent: GPTBot\nDisallow: /careers\n\nUser-agent: Googlebot\nDisallow: /salesforce', type: 'text/plain' },
};
// External hosts the crawler may check (never the real network). mockState.external[url] = status | 'error' | 'timeout'.
const EXTERNAL_HOSTS = new Set(['www.linkedin.com', 'cdn.jsdelivr.net', 'docs.example.org', 'ext.example.com']);
function externalMock(url, opt) {
  let u; try { u = new URL(url); } catch { return null; }
  if (!EXTERNAL_HOSTS.has(u.hostname)) return null;
  mockState.externalCalls.push(`${opt.method || 'GET'} ${url}`);
  const v = mockState.external[url] ?? 200;
  if (v === 'error') return Promise.reject(Object.assign(new TypeError('fetch failed'), { cause: { code: 'ENOTFOUND' } }));
  if (v === 'timeout') return Promise.reject(Object.assign(new Error('timed out'), { name: 'TimeoutError' }));
  if (typeof v === 'object') return new Response(null, { status: (opt.method === 'HEAD' ? v.head : v.get) ?? 200 });
  if (v > 599) return Object.defineProperty(new Response('blocked'), 'status', { value: v }); // LinkedIn answers bots with 999
  return new Response(v >= 400 ? 'nope' : 'ok', { status: v });
}
function siteMock(url) {
  // www and http variants of the site redirect to https://cloudopsdesk.in, like the real site.
  if (/^https?:\/\/www\.cloudopsdesk\.in\//.test(url) || url.startsWith('http://cloudopsdesk.in/')) return new Response(null, { status: 308, headers: { location: url.replace(/^https?:\/\/(www\.)?/, 'https://') } });
  if (!url.startsWith(`${S}/`)) return null;
  if (url.endsWith('/sitemap.xml')) {
    if (mockState.sitemap == null) return null;
    if (typeof mockState.sitemap === 'object') return new Response('err', { status: mockState.sitemap.status });
    return new Response(mockState.sitemap, { headers: { 'content-type': 'application/xml' } });
  }
  if (mockState.indexnowKeyMissing && url.endsWith('81044102e012914c7eb2aaac9703caf4.txt')) return new Response('Not found', { status: 404 });
  const p = SITE_PAGES[url.replace(/#.*$/, '')];
  if (!p) return new Response('Not found', { status: 404, headers: { 'content-type': 'text/html' } });
  if (p.status >= 300 && p.status < 400) return new Response(null, { status: p.status, headers: { location: p.location } });
  return new Response(p.body, { status: p.status || 200, headers: { 'content-type': p.type || 'text/html; charset=utf-8' } });
}

function psiMock(url) {
  if (!url.includes('pagespeedonline')) return null;
  mockState.psiCalls++;
  if (mockState.psi === 'badkey') return Response.json({ error: { message: 'API key not valid. Please pass a valid API key.' } }, { status: 400 });
  const page = new URL(url).searchParams.get('url');
  return Response.json({
    lighthouseResult: { categories: { performance: { score: page.endsWith('/') ? 0.93 : 0.71 } }, audits: {
      'largest-contentful-paint': { numericValue: 2100.4 }, 'cumulative-layout-shift': { numericValue: 0.02 }, 'total-blocking-time': { numericValue: 120 },
      'first-contentful-paint': { numericValue: 900 }, 'speed-index': { numericValue: 1800 } } },
    loadingExperience: page.endsWith('/') ? { origin_fallback: false, overall_category: 'FAST', metrics: { LARGEST_CONTENTFUL_PAINT_MS: { percentile: 1900 }, INTERACTION_TO_NEXT_PAINT_MS: { percentile: 150 }, INTERACTION_TO_NEXT_PAINT: { percentile: 150 }, CUMULATIVE_LAYOUT_SHIFT_SCORE: { percentile: 3 } } } : { origin_fallback: true, metrics: {} },
  });
}

// AI providers. mockState.ai[provider] = 'ok' | '429' | '500' | 'auth'.
const AI_HOSTS = { 'api.groq.com': 'groq', 'generativelanguage.googleapis.com': 'gemini', 'openrouter.ai': 'openrouter', 'api.openai.com': 'openai', 'ollama.test': 'ollama' };
function aiMock(url, opt) {
  const u = new URL(url);
  const provider = AI_HOSTS[u.hostname];
  if (!provider) return null;
  const auth = new Headers(opt.headers || {}).get('authorization') || new Headers(opt.headers || {}).get('x-goog-api-key');
  const mode = mockState.ai[provider] || 'ok';
  if (mode === 'auth') return Response.json({ error: { message: 'Invalid API Key' } }, { status: 401 });
  if (u.pathname.endsWith('/models') && !opt.method) {
    if (provider === 'gemini') return Response.json({ models: [{ name: 'models/gemini-3.5-flash-lite', displayName: 'Flash Lite', inputTokenLimit: 1000000, supportedGenerationMethods: ['generateContent'] }, { name: 'models/text-embedding-9', supportedGenerationMethods: ['embedContent'] }] });
    if (provider === 'openrouter') return Response.json({ data: [{ id: 'openrouter/free', name: 'Free router', context_length: 200000, pricing: { prompt: '0', completion: '0' } }, { id: 'anthropic/paid-model', context_length: 200000, pricing: { prompt: '0.000003', completion: '0.000015' } }] });
    if (provider === 'openai') return Response.json({ data: [{ id: 'gpt-test-mini' }, { id: 'whisper-1' }] });
    return Response.json({ data: [{ id: 'openai/gpt-oss-120b', active: true, context_window: 131072 }, { id: 'whisper-large-v3', active: true }] });
  }
  if (u.pathname.endsWith('/key')) return Response.json({ data: { label: 'k', usage: 0, limit: 1, limit_remaining: 1, is_free_tier: true } });
  if (u.pathname.endsWith('/chat/completions')) {
    const body = JSON.parse(opt.body);
    mockState.aiCalls.push({ provider, model: body.model, auth, messages: body.messages });
    const mode = mockState.ai[`${provider}:${body.model}`] || mockState.ai[provider] || 'ok'; // per-model override
    if (mode === '429') return Response.json({ error: { message: mockState.aiError || 'Rate limit reached for requests' } }, { status: 429, headers: { 'retry-after': '30', 'x-ratelimit-limit-requests': '100', 'x-ratelimit-remaining-requests': '0' } });
    if (mode === '500') return Response.json({ error: { message: 'upstream error' } }, { status: 500 });
    const last = body.messages[body.messages.length - 1].content;
    let content = `Answer from ${provider}.`;
    if (/recommendations/.test(last)) {
      // Cites the real fact about the non-indexed page; mockState.aiRecs can replace the whole list.
      const fid = (last.match(/^(F\d+) \[URL Inspection\] Not indexed: \/salesforce-job-support/m) || [])[1] || 'F1';
      const recs = mockState.aiRecs ? mockState.aiRecs(last) : [{ title: 'Fix /salesforce-job-support indexing', priority: 'high', category: 'indexing', evidence_ids: [fid], explanation: 'Google has not indexed it.', action: 'Add internal links and request indexing in Search Console', expected_benefit: 'Page can appear in Google' }];
      content = '```json\n' + JSON.stringify({ recommendations: recs }) + '\n```';
    }
    if (/Group these searches/.test(last)) content = '{"groups":[{"topic":"DevOps support","intent":"commercial","queries":["devops job support","invented query"],"target_page":"/job-support","note":"n"}]}';
    if (/Review this page/.test(last)) content = '{"summary":"ok","title_suggestion":"T","meta_description_suggestion":"M","issues":[],"missing_topics":[]}';
    if (mockState.aiContent) { const c = mockState.aiContent(provider, body); if (c != null) content = c; }
    const headers = provider === 'groq' ? { 'x-ratelimit-limit-requests': '100', 'x-ratelimit-remaining-requests': '99', 'x-ratelimit-remaining-tokens': '7900' } : {};
    const reply = () => Response.json({ choices: [{ message: { content }, finish_reason: 'stop' }], ...(mockState.aiNoUsage ? {} : { usage: { prompt_tokens: 1000, completion_tokens: 200, ...(provider === 'openrouter' ? { cost: 0 } : {}) } }) }, { headers });
    return mockState.aiDelayMs ? new Promise((ok) => setTimeout(() => ok(reply()), mockState.aiDelayMs)) : reply();
  }
  return Response.json({ error: { message: 'not mocked' } }, { status: 404 });
}
export function installMocks() {
const real = globalThis.fetch;
globalThis.fetch = async (url, opt = {}) => {
  url = String(url);
  const ai = aiMock(url, opt);
  if (ai) return ai;
  const psi = psiMock(url);
  if (psi) return psi;
  const site = siteMock(url);
  if (site) return site;
  if (url === 'https://api.indexnow.org/indexnow') {
    mockState.indexnowCalls.push(JSON.parse(opt.body));
    return new Response('', { status: mockState.indexnowStatus });
  }
  const ext = externalMock(url, opt);
  if (ext) return ext;
  // Exchange-rate sources (lib/fx.js). mockState.fx.<source> = rate | 'error'.
  if (url.startsWith('https://api.frankfurter.dev/') || url.startsWith('https://open.er-api.com/')) {
    const src = url.includes('frankfurter') ? 'frankfurter' : 'erapi';
    mockState.fxCalls.push(src);
    const v = mockState.fx[src];
    if (v === 'error') return Promise.reject(Object.assign(new TypeError('fetch failed'), { cause: { code: 'ENOTFOUND' } }));
    return Response.json(src === 'frankfurter' ? { amount: 1, base: 'USD', date: '2026-12-31', rates: { INR: v } } : { result: 'success', time_last_update_utc: 'Thu, 31 Dec 2026 00:02:31 +0000', rates: { INR: v } });
  }
  if (url.includes('oauth2.googleapis.com')) {
    const f = new URLSearchParams(String(opt.body || ''));
    const grant = url.endsWith('/revoke') ? 'revoke' : f.get('grant_type');
    mockState.oauth.calls.push({ grant, token: f.get('token') || f.get('refresh_token'), code: f.get('code'), verifier: f.get('code_verifier'), redirect: f.get('redirect_uri') });
    if (grant === 'revoke') return new Response('', { status: 200 });
    if (grant === 'authorization_code') {
      if (f.get('code') !== 'good-code') return Response.json({ error: 'invalid_grant' }, { status: 400 });
      const idt = `x.${Buffer.from(JSON.stringify({ email: 'owner@example.com' })).toString('base64url')}.y`;
      return Response.json({ access_token: 'user-at', expires_in: 3600, refresh_token: 'user-refresh-token-secret', id_token: idt,
        scope: mockState.oauth.scope || 'openid https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/webmasters.readonly https://www.googleapis.com/auth/analytics.readonly' });
    }
    if (grant === 'refresh_token') return mockState.oauth.revoked ? Response.json({ error: 'invalid_grant', error_description: 'Token has been expired or revoked.' }, { status: 400 }) : Response.json({ access_token: 'user-at', expires_in: 3600 });
    return Response.json({ access_token: 't', expires_in: 3600 });
  }
  if (url.includes('searchAnalytics')) {
    if (mockState.permissionDenied) return Response.json({ error: { message: 'User does not have sufficient permission' } }, { status: 403 });
    const b = JSON.parse(opt.body);
    if (b.dataState === 'hourly_all') {
      // Hourly rows for 3-50 hours ago, keys in Pacific time with an offset; the latest 3 hours are not processed yet.
      const now = Math.floor(Date.now() / 36e5) * 36e5; const pt = (t) => `${new Date(t - 8 * 36e5).toISOString().slice(0, 19)}-08:00`;
      const P = 'https://cloudopsdesk.in'; const hrows = [];
      for (let h = 3; h <= 50; h++) {
        const k = pt(now - h * 36e5);
        if (b.dimensions.length === 1) hrows.push({ keys: [k], clicks: 1, impressions: 10, ctr: 0.1, position: 12 });
        else if (b.dimensions[1] === 'page') hrows.push({ keys: [k, `${P}/`], clicks: 1, impressions: 6, ctr: 1 / 6, position: 10 }, { keys: [k, `${P}/job-support`], clicks: 0, impressions: 4, ctr: 0, position: 15 });
        else hrows.push({ keys: [k, 'devops job support'], clicks: 1, impressions: 7, ctr: 1 / 7, position: 11 });
      }
      return Response.json({ rows: hrows, metadata: { first_incomplete_hour: pt(now - 3 * 36e5) } });
    }
    if (b.startRow > 0) return Response.json({ rows: [] });
    const days = Array.from({ length: 60 }, (_, i) => i + 3);
    if (b.dimensions.length === 1) return Response.json({ rows: days.map((o) => ({ keys: [day(o)], clicks: 2, impressions: 100, ctr: 0.02, position: 20 })) });
    const P = 'https://cloudopsdesk.in';
    const r = (o, keys, clicks, impressions, position) => ({ keys: [day(o), ...keys], clicks, impressions, ctr: impressions ? clicks / impressions : 0, position });
    if (b.dimensions[1] === 'country') return Response.json({ rows: days.flatMap((o) => [r(o, ['ind', 'MOBILE'], 1, 50, 18), r(o, ['ind', 'DESKTOP'], 0, 20, 22), r(o, ['usa', 'DESKTOP'], 1, 30, 22)]) });
    if (b.dimensions[1] === 'query' && b.dimensions[2] === 'country') return Response.json({ rows: days.flatMap((o) => [
      r(o, ['devops job support', 'ind'], 1, 5, 10), r(o, ['devops job support', 'usa'], 0, 3, 14),
      r(o, ['aws devops job support', 'gbr'], 0, 2, 18), r(o, ['kubernetes training', 'usa'], 0, 2, 25),
      r(o, ['cloudopsdesk', 'ind'], 2, 4, 1), r(o, ['random words', 'ind'], 0, 1, 50),
    ]) });
    if (b.dimensions.length === 3) return Response.json({ rows: days.flatMap((o) => [
      r(o, [`${P}/job-support`, 'devops job support'], 0, 3, 8),
      r(o, [`${P}/`, 'cloudopsdesk'], 5, 10, 1.2),
      r(o, [`${P}/`, 'job support online'], 0, 4, 2.8),
      r(o, [`${P}/job-support`, 'cloud job support'], 0, 2, 12),
      r(o, [`${P}/`, 'cloud job support'], 0, 1, 15),
    ]) });
    const keys = b.dimensions[1] === 'page' ? ['https://cloudopsdesk.in/', 'https://cloudopsdesk.in/job-support'] : ['cloud job support', 'devops job support'];
    const extra = b.dimensions[1] === 'query' ? (o) => [
      r(o, ['salesforce job support'], 0, o <= 30 ? 1 : 4, 9),
      ...(o <= 12 ? [r(o, ['aws job support'], 0, 6, 14)] : []),
      ...(o > 30 ? [r(o, ['gcp job support'], 0, 1, 30)] : []),
    ] : () => [];
    const all = days.flatMap((o) => [...keys.map((k, i) => ({ keys: [day(o), k], clicks: 1, impressions: 60 + i * 10, ctr: 0.015, position: 10 + i })), ...extra(o)]);
    return Response.json({ rows: all.filter((x) => x.keys[1] !== mockState.gscDropQuery) });
  }
  if (url.includes('runRealtimeReport')) {
    const b = JSON.parse(opt.body);
    return Response.json(b.dimensions ? { rows: [{ dimensionValues: [{ value: 'Home' }], metricValues: [{ value: '2' }] }, { dimensionValues: [{ value: 'Job support' }], metricValues: [{ value: '2' }] }] } : { rows: [{ metricValues: [{ value: '3' }] }] });
  }
  if (url.includes('runReport')) {
    const b = JSON.parse(opt.body); const dims = b.dimensions.map((d) => d.name); const lead = Boolean(b.dimensionFilter);
    const mv = (...v) => v.map((x) => ({ value: String(x) }));
    if (dims[0] === 'dateHour') {
      // Last 48 hours in the property's time zone (IST); hours 5 and 6 ago have no visits (no rows), like the real API.
      const ist = (t) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(t).filter((x) => x.type !== 'literal').map((x) => x.value).join('');
      const now = Date.now(); const hrows = [];
      for (let h = 0; h < 48; h++) {
        if (h === 5 || h === 6) continue;
        const k = { value: ist(now - h * 36e5) };
        if (dims.length === 1) { if (!lead) hrows.push({ dimensionValues: [k], metricValues: mv(2, 1, 1, 3, 2) }); else if (h === 2 || h === 30) hrows.push({ dimensionValues: [k], metricValues: mv(1) }); }
      else if (dims[1] === 'sessionSource') { if (!lead) hrows.push({ dimensionValues: [k, { value: 'google' }, { value: 'organic' }], metricValues: mv(1, 1, 1) }); else if (h === 2) hrows.push({ dimensionValues: [k, { value: 'google' }, { value: 'organic' }], metricValues: mv(1) }); }
        else if (!lead) hrows.push({ dimensionValues: [k, { value: '/' }], metricValues: mv(3, 2) });
      }
      return Response.json({ rows: hrows, rowCount: hrows.length, metadata: { timeZone: 'Asia/Kolkata' } });
    }
    let rows = [];
    for (let o = b.dateRanges?.[0]?.endDate === 'yesterday' ? 1 : 0; o < 30; o++) {
      if (dims.length === 1) rows.push({ dimensionValues: [{ value: gaDay(o) }], metricValues: lead ? mv(1) : mv(10, 4, 12, 8, 30) });
      else if (GA_DIM_ROWS[dims[1]]) {
        if (dims[1].startsWith('customEvent:') && mockState.gaNoCustomDims) return Response.json({ error: { message: `Field ${dims[1]} is not a valid dimension.` } }, { status: 400 });
        for (const [v, ses, eng, dur, ld] of GA_DIM_ROWS[dims[1]]) if (!lead || ld) rows.push({ dimensionValues: [{ value: gaDay(o) }, { value: v }], metricValues: lead ? mv(ld) : mv(ses, eng, dur) });
      }
      else if (dims[1] === 'sessionSource') for (const [s, m] of [['google', 'organic'], ['linkedin.com', 'referral'], ['(direct)', '(none)']]) rows.push({ dimensionValues: [{ value: gaDay(o) }, { value: s }, { value: m }], metricValues: lead ? mv(s === 'google' ? 1 : 0) : mv(4, 3, 2) });
      else for (const p of ['/', '/job-support']) rows.push({ dimensionValues: [{ value: gaDay(o) }, { value: p }], metricValues: lead ? mv(p === '/' ? 1 : 0) : mv(15, 5) });
    }
    // A lead whose source/page had no session or view row that day (e.g. a session crossing midnight).
    if (mockState.gaOrphanLead && lead && dims[1] === 'sessionSource') rows.push({ dimensionValues: [{ value: gaDay(2) }, { value: 'chatgpt.com' }, { value: 'referral' }], metricValues: mv(1) });
    if (mockState.gaOrphanLead && lead && dims[1] === 'pagePath') rows.push({ dimensionValues: [{ value: gaDay(2) }, { value: '/contact' }], metricValues: mv(1) });
    if (mockState.gaOrphanLead && lead && dims.length === 1) rows = rows.map((r) => (r.dimensionValues[0].value === gaDay(2) ? { ...r, metricValues: mv(2) } : r));
    return Response.json({ rows, rowCount: rows.length });
  }
  if (url.endsWith('/sitemap.xml')) return new Response('<urlset><url><loc>https://cloudopsdesk.in/</loc></url><url><loc>https://cloudopsdesk.in/job-support</loc></url><url><loc>https://cloudopsdesk.in/salesforce-job-support</loc></url></urlset>');
  if (url.includes('urlInspection')) {
    const { inspectionUrl } = JSON.parse(opt.body);
    mockState.inspectionCalls.push(inspectionUrl);
    const t0 = Date.now();
    if (mockState.inspectionDelayMs) await new Promise((r) => setTimeout(r, mockState.inspectionDelayMs));
    mockState.inspectionLog.push([t0, Date.now()]);
    if (mockState.inspectionQuota) return Response.json({ error: { message: "Quota exceeded for quota metric 'Inspections' and limit 'Inspections per day per site'" } }, { status: 429 });
    // A per-minute limit: the next N calls answer 429 (a number), or every call for the URL ending in a string.
    if (typeof mockState.inspection429 === 'number' && mockState.inspection429 > 0) { mockState.inspection429--; return Response.json({ error: { message: 'Rate limit exceeded' } }, { status: 429 }); }
    if (typeof mockState.inspection429 === 'string' && inspectionUrl.endsWith(mockState.inspection429)) return Response.json({ error: { message: 'Rate limit exceeded' } }, { status: 429 }); const ok = !inspectionUrl.includes('salesforce');
    return Response.json({ inspectionResult: { indexStatusResult: { verdict: ok ? 'PASS' : 'NEUTRAL', coverageState: ok ? 'Submitted and indexed' : 'Discovered - currently not indexed', lastCrawlTime: ok ? '2026-12-17T10:00:00Z' : undefined, googleCanonical: ok ? inspectionUrl : undefined } } });
  }
  // Competitor sites: mockState.competitorSites[host][path] = body string | { status, location? }.
  { const cu = new URL(url); const site = mockState.competitorSites[cu.hostname];
    if (site) {
      const v = site[cu.pathname];
      if (v == null) return new Response('not found', { status: 404 });
      if (typeof v === 'object' && !Buffer.isBuffer(v)) return new Response(null, { status: v.status, headers: v.location ? { location: v.location } : {} });
      return new Response(v, { headers: { 'content-type': 'application/xml' } });
    } }
  if (url.includes('ssl.bing.com/webmaster/api.svc/json/')) {
    if (mockState.bingBadKey) return Response.json({ ErrorCode: 3, Message: 'InvalidApiKey' }, { status: 400 });
    const u = new URL(url); const method = u.pathname.split('/').pop();
    mockState.bingCalls.push(method);
    // Bing dates: midnight Pacific time with the offset, e.g. /Date(1765958400000-0800)/.
    const bd = (o) => { const d = new Date(Date.now() - o * 864e5); const mid = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) + 8 * 36e5; return `/Date(${mid}-0800)/`; };
    const days = Array.from({ length: 30 }, (_, i) => i + 1);
    if (method === 'GetRankAndTrafficStats') return Response.json({ d: days.map((o) => ({ __type: 'RankAndTrafficStats:#Microsoft.Bing.Webmaster.Api', Date: bd(o), Impressions: 20, Clicks: o % 10 === 0 ? 2 : 1 })) });
    if (method === 'GetQueryStats' || method === 'GetPageStats') {
      const keys = method === 'GetQueryStats' ? ['devops job support', 'cloudopsdesk'] : ['https://cloudopsdesk.in/', 'https://cloudopsdesk.in/job-support'];
      // bingWeekAhead: weekly rows dated today, after the last daily site total (yesterday), as seen live.
      return Response.json({ d: (mockState.bingWeekAhead ? [0] : [3, 10, 17, 24]).flatMap((o) => keys.map((k, i) => ({ Date: bd(o), Query: k, Impressions: 30 - i * 10, Clicks: 2 - i, AvgImpressionPosition: 5 + i, AvgClickPosition: i ? -1 : 4 }))) });
    }
    if (method === 'GetCrawlStats') return Response.json({ d: days.map((o) => ({ Date: bd(o), CrawledPages: 40, CrawlErrors: o === 2 ? 3 : 0, InIndex: 80, InLinks: 12, Code4xx: o === 2 ? 3 : 0, Code5xx: 0, BlockedByRobotsTxt: 0 })) });
    if (method === 'GetLinkCounts') {
      const page = Number(u.searchParams.get('page'));
      return Response.json({ d: { TotalPages: 2, Links: page === 0 ? [{ Url: 'https://cloudopsdesk.in/', Count: 7 }, { Url: 'https://cloudopsdesk.in/job-support', Count: 3 }] : [{ Url: 'https://cloudopsdesk.in/blog/x', Count: 1 }] } });
    }
    return Response.json({ ErrorCode: 1, Message: 'Unknown method' }, { status: 400 });
  }
  if (url.includes('dev.to/api')) return Response.json([{ id: 1, title: 'Kubernetes Troubleshooting', url: 'https://dev.to/x', published: true, published_at: '2026-12-17T00:00:00Z', page_views_count: 143, public_reactions_count: 6, comments_count: 1 }]);
  return real(url, opt);
};
}
