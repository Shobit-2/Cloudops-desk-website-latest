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
export const mockState = { permissionDenied: false, ai: {}, aiCalls: [] };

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
    if (mode === '429') return Response.json({ error: { message: 'Rate limit reached for requests' } }, { status: 429, headers: { 'retry-after': '30', 'x-ratelimit-limit-requests': '100', 'x-ratelimit-remaining-requests': '0' } });
    if (mode === '500') return Response.json({ error: { message: 'upstream error' } }, { status: 500 });
    const last = body.messages[body.messages.length - 1].content;
    let content = `Answer from ${provider}.`;
    if (/recommendations/.test(last)) content = '```json\n{"recommendations":[{"title":"Fix /salesforce-job-support indexing","priority":"high","evidence":"Not indexed","action":"Request indexing","expected_benefit":"Page can appear in Google"}]}\n```';
    if (/Group these searches/.test(last)) content = '{"groups":[{"topic":"DevOps support","intent":"commercial","queries":["devops job support","invented query"],"target_page":"/job-support","note":"n"}]}';
    if (/Review this page/.test(last)) content = '{"summary":"ok","title_suggestion":"T","meta_description_suggestion":"M","issues":[],"missing_topics":[]}';
    const headers = provider === 'groq' ? { 'x-ratelimit-limit-requests': '100', 'x-ratelimit-remaining-requests': '99', 'x-ratelimit-remaining-tokens': '7900' } : {};
    return Response.json({ choices: [{ message: { content }, finish_reason: 'stop' }], usage: { prompt_tokens: 1000, completion_tokens: 200, ...(provider === 'openrouter' ? { cost: 0 } : {}) } }, { headers });
  }
  return Response.json({ error: { message: 'not mocked' } }, { status: 404 });
}
export function installMocks() {
const real = globalThis.fetch;
globalThis.fetch = async (url, opt = {}) => {
  url = String(url);
  const ai = aiMock(url, opt);
  if (ai) return ai;
  if (url === 'https://cloudopsdesk.in/job-support') return new Response('<html><head><title>Online Job Support</title><meta name="description" content="Help"></head><body><h1>Online job support</h1><h2>DevOps</h2><p>We help with DevOps tasks.</p><script>x()</script></body></html>', { headers: { 'content-type': 'text/html' } });
  if (url.includes('oauth2.googleapis.com')) return Response.json({ access_token: 't', expires_in: 3600 });
  if (url.includes('searchAnalytics')) {
    if (mockState.permissionDenied) return Response.json({ error: { message: 'User does not have sufficient permission' } }, { status: 403 });
    const b = JSON.parse(opt.body);
    if (b.startRow > 0) return Response.json({ rows: [] });
    const days = Array.from({ length: 60 }, (_, i) => i + 3);
    if (b.dimensions.length === 1) return Response.json({ rows: days.map((o) => ({ keys: [day(o)], clicks: 2, impressions: 100, ctr: 0.02, position: 20 })) });
    const keys = b.dimensions[1] === 'page' ? ['https://cloudopsdesk.in/', 'https://cloudopsdesk.in/job-support'] : ['cloud job support', 'devops job support'];
    return Response.json({ rows: days.flatMap((o) => keys.map((k, i) => ({ keys: [day(o), k], clicks: 1, impressions: 60 + i * 10, ctr: 0.015, position: 10 + i }))) });
  }
  if (url.includes('runRealtimeReport')) {
    const b = JSON.parse(opt.body);
    return Response.json(b.dimensions ? { rows: [{ dimensionValues: [{ value: 'Home' }], metricValues: [{ value: '2' }] }, { dimensionValues: [{ value: 'Job support' }], metricValues: [{ value: '2' }] }] } : { rows: [{ metricValues: [{ value: '3' }] }] });
  }
  if (url.includes('runReport')) {
    const b = JSON.parse(opt.body); const dims = b.dimensions.map((d) => d.name); const lead = Boolean(b.dimensionFilter);
    const mv = (...v) => v.map((x) => ({ value: String(x) }));
    let rows = [];
    for (let o = 0; o < 30; o++) {
      if (dims.length === 1) rows.push({ dimensionValues: [{ value: gaDay(o) }], metricValues: lead ? mv(1) : mv(10, 4, 12, 8, 30) });
      else if (dims[1] === 'sessionSource') for (const [s, m] of [['google', 'organic'], ['linkedin.com', 'referral'], ['(direct)', '(none)']]) rows.push({ dimensionValues: [{ value: gaDay(o) }, { value: s }, { value: m }], metricValues: lead ? mv(s === 'google' ? 1 : 0) : mv(4, 3, 2) });
      else for (const p of ['/', '/job-support']) rows.push({ dimensionValues: [{ value: gaDay(o) }, { value: p }], metricValues: lead ? mv(p === '/' ? 1 : 0) : mv(15, 5) });
    }
    return Response.json({ rows, rowCount: rows.length });
  }
  if (url.endsWith('/sitemap.xml')) return new Response('<urlset><url><loc>https://cloudopsdesk.in/</loc></url><url><loc>https://cloudopsdesk.in/job-support</loc></url><url><loc>https://cloudopsdesk.in/salesforce-job-support</loc></url></urlset>');
  if (url.includes('urlInspection')) {
    const { inspectionUrl } = JSON.parse(opt.body); const ok = !inspectionUrl.includes('salesforce');
    return Response.json({ inspectionResult: { indexStatusResult: { verdict: ok ? 'PASS' : 'NEUTRAL', coverageState: ok ? 'Submitted and indexed' : 'Discovered - currently not indexed', lastCrawlTime: ok ? '2026-12-17T10:00:00Z' : undefined, googleCanonical: ok ? inspectionUrl : undefined } } });
  }
  if (url.includes('dev.to/api')) return Response.json([{ id: 1, title: 'Kubernetes Troubleshooting', url: 'https://dev.to/x', published: true, published_at: '2026-12-17T00:00:00Z', page_views_count: 143, public_reactions_count: 6, comments_count: 1 }]);
  return real(url, opt);
};
}
