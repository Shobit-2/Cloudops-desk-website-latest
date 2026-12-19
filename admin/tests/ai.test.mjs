// AI gateway tests against real Postgres with every AI provider mocked (see mocks.mjs).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { installMocks, mockState } from './mocks.mjs';

installMocks();
for (const k of ['GROQ_API_KEY', 'GEMINI_API_KEY', 'OPENROUTER_API_KEY', 'OPENAI_API_KEY', 'OLLAMA_BASE_URL', 'AI_ALLOW_PAID_FALLBACK', 'AI_MONTHLY_BUDGET_USD', 'AI_DEFAULT_PROVIDER', 'AI_FALLBACK_PROVIDER']) delete process.env[k];
process.env.AI_KEYS_SECRET = 'test-secret-that-is-at-least-32-characters-long';

const ORIGIN = 'https://admin.cloudopsdesk.in';
const call = async (file, method, { body, query = '', auth = true } = {}) => {
  const mod = await import('../api/router.js');
  const h = new Headers({ 'x-forwarded-for': '198.51.100.7', origin: ORIGIN });
  if (auth) { h.set('cookie', cookie); h.set('x-csrf-token', csrf); }
  const r = await mod[method](new Request(`${ORIGIN}/api/${file}${query}`, { method, headers: h, body: body ? JSON.stringify(body) : undefined }));
  const text = await r.text();
  return { status: r.status, text, body: JSON.parse(text || 'null') };
};

let sql, cookie, csrf;
before(async () => {
  const { db, ensureSchema } = await import('../lib/db.js');
  sql = db();
  await sql`DROP SCHEMA public CASCADE`; await sql`CREATE SCHEMA public`;
  await ensureSchema();
  const login = await import('../api/router.js');
  const r = await login.POST(new Request(`${ORIGIN}/api/auth/login`, { method: 'POST', headers: { origin: ORIGIN, 'x-forwarded-for': '198.51.100.7' }, body: JSON.stringify({ username: 'admin', password: 'correct-horse-battery' }) }));
  cookie = r.headers.get('set-cookie').split(';')[0]; csrf = (await r.json()).csrf;
  const { runAll } = await import('../lib/sync.js');
  await runAll('manual');
});
after(async () => { await sql.end(); });
const reset = async () => { mockState.ai = {}; mockState.aiCalls.length = 0; await sql`DELETE FROM ai_provider_state`; await sql`DELETE FROM ai_model_cooldowns`; await sql`DELETE FROM ai_cache`; };

test('AI endpoints need a session', async () => {
  assert.equal((await call('ai/settings', 'GET', { auth: false })).status, 401);
  assert.equal((await call('ai/run', 'POST', { auth: false, body: { task: 'chatbot' } })).status, 401);
});

test('with no provider connected, AI says so and the rest of the dashboard still works', async () => {
  await reset();
  const r = await call('ai/run', 'POST', { body: { task: 'recommendations' } });
  assert.equal(r.status, 503);
  assert.match(r.body.error, /No AI provider is connected/);
  assert.equal(mockState.aiCalls.length, 0);
  assert.equal((await call('data/search', 'GET', { query: '?days=28' })).status, 200);
});

test('settings never return a key, only its source and last 4 characters', async () => {
  process.env.GROQ_API_KEY = 'gsk_env_secret_value_1234';
  const r = await call('ai/settings', 'GET');
  assert.equal(r.status, 200);
  assert.ok(!r.text.includes('gsk_env_secret'), 'key leaked');
  const groq = r.body.providers.find((p) => p.key === 'groq');
  assert.equal(groq.connected, true); assert.equal(groq.keySource, 'env'); assert.equal(groq.last4, '1234');
});

test('dashboard keys need the password again and are stored encrypted', async () => {
  assert.equal((await call('ai/keys', 'POST', { body: { provider: 'gemini', key: 'AIza-dashboard-key-5678', password: 'wrong' } })).status, 403);
  assert.equal((await call('ai/keys', 'POST', { body: { provider: 'gemini', key: 'AIza-dashboard-key-5678', password: 'correct-horse-battery' } })).status, 200);
  const [row] = await sql`SELECT * FROM ai_keys WHERE provider = 'gemini'`;
  assert.ok(!JSON.stringify(row).includes('dashboard-key'), 'stored in plain text');
  const s = await call('ai/settings', 'GET');
  const g = s.body.providers.find((p) => p.key === 'gemini');
  assert.equal(g.keySource, 'dashboard'); assert.equal(g.last4, '5678');
  assert.ok(!s.text.includes('dashboard-key'));
});

test('fallback: Groq rate-limited -> Gemini answers; Groq is then skipped during its cooldown', async () => {
  await reset();
  mockState.ai.groq = '429';
  const r = await call('ai/run', 'POST', { body: { task: 'recommendations' } });
  assert.equal(r.status, 200, r.text);
  assert.equal(r.body.provider, 'gemini');
  assert.equal(r.body.recommendations[0].priority, 'high');
  assert.deepEqual(r.body.attempts.map((a) => `${a.provider}:${a.status}`), ['groq:rate_limited', 'gemini:ok']);
  assert.equal(mockState.aiCalls.find((c) => c.provider === 'gemini').auth, 'Bearer AIza-dashboard-key-5678');
  const [st] = await sql`SELECT * FROM ai_provider_state WHERE provider = 'groq'`;
  // Per-model cooldown (final audit AI-06): the provider row only keeps the limits; the model is paused.
  assert.equal(st.cooldown_until, null); assert.equal(st.limits['x-ratelimit-remaining-requests'], '0');
  const [mc] = await sql`SELECT * FROM ai_model_cooldowns WHERE provider = 'groq' AND model = 'openai/gpt-oss-120b'`;
  assert.ok(new Date(mc.cooldown_until) > new Date());
  mockState.aiCalls.length = 0;
  const again = await call('ai/run', 'POST', { body: { task: 'recommendations', force: true } });
  assert.equal(again.body.attempts[0].status, 'skipped');
  assert.ok(!mockState.aiCalls.some((c) => c.provider === 'groq'));
});

test('cache: the same request is not sent twice', async () => {
  mockState.aiCalls.length = 0;
  const r = await call('ai/run', 'POST', { body: { task: 'recommendations' } });
  assert.equal(r.body.cached, true);
  assert.equal(mockState.aiCalls.length, 0);
});

test('paid models are never used without spending permission, a price and budget', async () => {
  await reset();
  process.env.OPENAI_API_KEY = 'sk-test-openai-0000';
  await sql`DELETE FROM ai_keys`;
  delete process.env.GEMINI_API_KEY;
  assert.equal((await call('ai/settings', 'POST', { body: { routes: { chatbot: [{ provider: 'groq', model: 'openai/gpt-oss-120b' }, { provider: 'openai', model: 'gpt-test-mini' }] } } })).status, 200);
  mockState.ai.groq = '500';
  const ask = () => call('ai/run', 'POST', { body: { task: 'chatbot', force: true, messages: [{ role: 'user', content: 'How is the site doing?' }] } });

  let r = await ask();
  assert.equal(r.status, 503);
  assert.match(r.body.attempts[1].detail, /AI_ALLOW_PAID_FALLBACK/);
  assert.ok(!mockState.aiCalls.some((c) => c.provider === 'openai'));

  process.env.AI_ALLOW_PAID_FALLBACK = 'true'; process.env.AI_MONTHLY_BUDGET_USD = '10';
  r = await ask();
  assert.match(r.body.attempts[1].detail, /known price/);
  assert.ok(!mockState.aiCalls.some((c) => c.provider === 'openai'));

  await call('ai/settings', 'POST', { body: { price: { provider: 'openai', model: 'gpt-test-mini', in: 0.5, out: 2 } } });
  r = await ask();
  assert.equal(r.status, 200, r.text); assert.equal(r.body.provider, 'openai');
  const [{ cost }] = await sql`SELECT cost_usd::float AS cost FROM ai_requests WHERE provider = 'openai' AND status = 'ok'`;
  assert.equal(cost, (1000 * 0.5 + 200 * 2) / 1e6);

  process.env.AI_MONTHLY_BUDGET_USD = '0.000001';
  r = await ask();
  assert.equal(r.status, 503); assert.match(r.body.attempts[1].detail, /budget reached/);
  delete process.env.AI_ALLOW_PAID_FALLBACK; delete process.env.AI_MONTHLY_BUDGET_USD; delete process.env.OPENAI_API_KEY;
  process.env.GEMINI_API_KEY = 'AIza-env';
});

test('keyword groups keep only real searches and recompute totals from data', async () => {
  await reset();
  const r = await call('ai/run', 'POST', { body: { task: 'keywords' } });
  assert.equal(r.status, 200, r.text);
  const g = r.body.groups[0];
  assert.deepEqual(g.queries.map((q) => q.query), ['devops job support']);
  assert.equal(g.dropped, 1);
  assert.equal(g.impressions, g.queries[0].impressions);
});

test('content analysis only accepts sitemap pages', async () => {
  assert.equal((await call('ai/run', 'POST', { body: { task: 'content', url: 'http://169.254.169.254/latest' } })).status, 400);
  const r = await call('ai/run', 'POST', { body: { task: 'content', url: 'https://cloudopsdesk.in/job-support' } });
  assert.equal(r.status, 200, r.text);
  assert.equal(r.body.page.title, 'Online Job Support'); assert.deepEqual(r.body.page.h1, ['Online job support']);
  assert.ok(!mockState.aiCalls.at(-1).messages[1].content.includes('x()'), 'scripts must be stripped');
});

test('connection test lists live models; paid providers are not sent a chat request', async () => {
  await reset();
  const g = await call('ai/test', 'POST', { query: '?provider=groq' });
  assert.equal(g.body.ok, true, g.text);
  const s = await call('ai/settings', 'GET');
  assert.deepEqual(s.body.providers.find((p) => p.key === 'groq').models.map((m) => m.id), ['openai/gpt-oss-120b']);
  assert.equal(s.body.providers.find((p) => p.key === 'groq').limits['x-ratelimit-remaining-requests'], '99');
  process.env.OPENAI_API_KEY = 'sk-test-openai-0000';
  mockState.aiCalls.length = 0;
  const o = await call('ai/test', 'POST', { query: '?provider=openai' });
  assert.equal(o.body.ok, true); assert.equal(mockState.aiCalls.length, 0);
  delete process.env.OPENAI_API_KEY;
  mockState.ai.gemini = 'auth';
  const bad = await call('ai/test', 'POST', { query: '?provider=gemini' });
  assert.equal(bad.body.ok, false); assert.match(bad.body.steps[0].detail, /key rejected/);
});

test('usage report and route validation', async () => {
  const u = await call('ai/usage', 'GET');
  assert.equal(u.status, 200);
  assert.ok(u.body.byProvider.some((p) => p.provider === 'openai' && p.paid));
  assert.ok(u.body.errors.some((e) => e.status === 'rate_limited'));
  assert.equal((await call('ai/settings', 'POST', { body: { routes: { chatbot: [{ provider: 'evil', model: 'x' }] } } })).status, 400);
  assert.equal((await call('ai/settings', 'POST', { body: { routes: { chatbot: [{ provider: 'groq', model: 'a b; drop' }] } } })).status, 400);
});
