// Phase 7: AI recommendations must cite facts built from stored data; uncited advice is dropped, invented numbers
// are flagged, and a recommendation can become a task. The AI provider is mocked (no real AI calls).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { installMocks, mockState } from './mocks.mjs';

for (const k of ['GROQ_API_KEY', 'GEMINI_API_KEY', 'OPENROUTER_API_KEY', 'OPENAI_API_KEY', 'OLLAMA_BASE_URL', 'AI_ALLOW_PAID_FALLBACK', 'AI_MONTHLY_BUDGET_USD', 'AI_DEFAULT_PROVIDER', 'AI_FALLBACK_PROVIDER']) delete process.env[k];
process.env.AI_KEYS_SECRET = 'test-secret-that-is-at-least-32-characters-long';
installMocks();
const ORIGIN = 'https://admin.cloudopsdesk.in';
let sql, cookie, csrf;
const call = async (path, method = 'GET', body) => {
  const { GET, POST } = await import('../api/router.js');
  const h = new Headers({ origin: ORIGIN, 'x-forwarded-for': '192.0.2.63', cookie, 'x-csrf-token': csrf });
  const r = await (method === 'GET' ? GET : POST)(new Request(`${ORIGIN}/api/${path}`, { method, headers: h, body: body ? JSON.stringify(body) : undefined }));
  return { status: r.status, body: await r.json().catch(() => null) };
};

before(async () => {
  const { db, ensureSchema } = await import('../lib/db.js');
  sql = db();
  await sql`DROP SCHEMA public CASCADE`; await sql`CREATE SCHEMA public`;
  await ensureSchema();
  const { POST } = await import('../api/router.js');
  const res = await POST(new Request(`${ORIGIN}/api/auth/login`, { method: 'POST', headers: { origin: ORIGIN, 'x-forwarded-for': '192.0.2.63' }, body: JSON.stringify({ username: 'admin', password: 'correct-horse-battery' }) }));
  cookie = res.headers.get('set-cookie').split(';')[0]; csrf = (await res.json()).csrf;
  const { runSource } = await import('../lib/sync.js');
  for (const k of ['gsc', 'ga', 'inspection', 'crawl']) assert.equal((await runSource(k, 'test', Date.now() + 50_000)).status, 'ok', k);
  process.env.GROQ_API_KEY = 'gsk_test_key_phase7';
});
after(async () => { delete process.env.GROQ_API_KEY; mockState.aiRecs = null; await sql.end(); });

test('facts come from stored data, each with its source', async () => {
  const { buildFacts } = await import('../lib/ai/facts.js');
  const facts = await buildFacts();
  assert.ok(facts.length > 15);
  assert.ok(facts.every((f, i) => f.id === `F${i + 1}` && f.source && f.text));
  const [g] = await sql`SELECT max(date)::text AS end FROM gsc_site_daily`;
  const [{ c }] = await sql`SELECT sum(clicks)::int AS c FROM gsc_site_daily WHERE date > ${g.end}::date - 28`;
  assert.ok(facts.some((f) => f.source === 'Search Console' && f.text.includes(`${c} clicks`)), 'site clicks as stored');
  assert.ok(facts.some((f) => f.source === 'URL Inspection' && /Not indexed: \/salesforce-job-support/.test(f.text)));
  assert.ok(facts.some((f) => f.source === 'Technical audit' && /broken link/.test(f.text)));
  assert.ok(facts.some((f) => f.source === 'Content checks'));
  assert.ok(!facts.some((f) => f.source === 'Bing Webmaster'), 'Bing not connected: no Bing facts');
});

test('number check: invented figures are flagged, real ones and paths are not', async () => {
  const { unverifiedNumbers } = await import('../lib/ai/facts.js');
  const facts = [{ text: 'Page /job-support: 490 impressions, CTR 1.4%, position 11.0.' }];
  assert.deepEqual(unverifiedNumbers(['Raise CTR from 1.4% on /az-400-guide (490 impressions)', 'Fix 3 titles', 'at position 11'], facts), []);
  assert.deepEqual(unverifiedNumbers(['Could add 250% more clicks', 'about 1,200 visits'], facts), ['250%', '1,200']);
  assert.deepEqual(unverifiedNumbers(['Target "devops 2026 jobs 500"'], facts), [], 'numbers inside quoted searches are ignored');
  // Found live (19 Dec 2026): "rank beyond position 30, indicating" was reported as "30,".
  assert.deepEqual(unverifiedNumbers(['rank beyond position 30, indicating missed opportunities'], facts), ['30']);
  assert.deepEqual(unverifiedNumbers(['490, 11.0 and 1.4%, all real'], facts), []);
});

test('recommendations: uncited ones dropped, evidence is the real fact text, invented numbers flagged', async () => {
  mockState.aiRecs = (prompt) => {
    const id = prompt.match(/^(F\d+) \[URL Inspection\] Not indexed/m)[1];
    const audit = prompt.match(/^(F\d+) \[Technical audit\]/m)[1];
    return [
      { title: 'Get /salesforce-job-support indexed', priority: 'high', category: 'indexing', evidence_ids: [id, 'F9999'], explanation: 'Not indexed.', action: 'Link to it from /job-support', expected_benefit: 'Can appear in Google' },
      { title: 'Write more blog posts', priority: 'urgent', category: 'growth', evidence_ids: [], action: 'Publish weekly' },
      { title: 'Fix broken links', priority: 'medium', category: 'technical', evidence_ids: [audit.toLowerCase()], action: 'Fix them', expected_benefit: 'Will add 250% more clicks' },
      'not an object',
    ];
  };
  const r = await call('ai/run', 'POST', { task: 'recommendations', force: true });
  assert.equal(r.status, 200);
  assert.equal(r.body.recommendations.length, 2);
  assert.equal(r.body.dropped, 2, 'no evidence, and not an object');
  const [a, b] = r.body.recommendations;
  assert.deepEqual(a.evidence.map((e) => e.source), ['URL Inspection'], 'unknown fact ID ignored');
  assert.match(a.evidence[0].text, /salesforce-job-support/);
  assert.deepEqual(a.unverified_numbers, []);
  assert.equal(b.category, 'technical'); assert.equal(b.evidence[0].source, 'Technical audit', 'IDs are case-insensitive');
  assert.deepEqual(b.unverified_numbers, ['250%']);
  assert.match(a.key, /^ai:[0-9a-f]{16}$/);
  assert.ok(r.body.facts > 15);
  const prompt = mockState.aiCalls.at(-1).messages.at(-1).content;
  assert.match(prompt, /^F1 \[Search Console\]/m);

  // A recommendation becomes a task once.
  const task = { title: a.title, detail: `${a.action}\nEvidence: ${a.evidence.map((e) => e.text).join(' ')}`, origin_key: a.key, priority: a.priority };
  const t = await call('data/tasks', 'POST', { action: 'create', task });
  assert.equal(t.status, 200);
  assert.equal((await call('data/tasks', 'POST', { action: 'create', task })).status, 409);
  const list = (await call('data/tasks')).body.tasks;
  assert.equal(list.find((x) => x.id === t.body.id).source, 'ai');
  assert.equal((await call('data/tasks', 'POST', { action: 'create', task: { title: 'x', origin_key: 'audit:x' } })).status, 400);
});
