// POST ?provider=x [{ model }]: checks the key by listing the provider's models (stored for the settings page),
// then, for free providers only, sends a one-word chat request. Paid providers are only listed, so a test never costs money.
import { requireSession } from '../../lib/auth.js';
import { db, ensureSchema } from '../../lib/db.js';
import { fail, json, readJson, safe } from '../../lib/http.js';
import { PROVIDERS, fetchModels, isPaid } from '../../lib/ai/providers.js';
import { providerReady } from '../../lib/ai/keys.js';
import { getRoutes, storeModels } from '../../lib/ai/settings.js';
import { chat } from '../../lib/ai/gateway.js';

export const POST = safe(async (request) => {
  const s = await requireSession(request, { write: true });
  if (s instanceof Response) return s;
  const provider = new URL(request.url).searchParams.get('provider');
  if (!PROVIDERS[provider]) return fail(400, 'Unknown provider.');
  const ready = await providerReady(provider);
  if (!ready.ready) return fail(400, PROVIDERS[provider].base() ? 'No key set for this provider.' : 'Set OLLAMA_BASE_URL first.');
  const body = await readJson(request);
  await ensureSchema();
  const sql = db();
  const result = { provider, steps: [] };
  const record = async (ok, detail) => {
    await sql`INSERT INTO ai_provider_state (provider, last_test_at, last_test_ok, last_test_detail) VALUES (${provider}, now(), ${ok}, ${detail})
      ON CONFLICT (provider) DO UPDATE SET last_test_at = now(), last_test_ok = EXCLUDED.last_test_ok, last_test_detail = EXCLUDED.last_test_detail`;
  };
  let models;
  try {
    models = await fetchModels(provider, ready.key);
    await storeModels(provider, models);
    result.steps.push({ step: 'list models', ok: true, detail: `${models.length} models available to this key` });
  } catch (e) {
    const detail = `${e.status === 401 || e.status === 403 ? 'key rejected' : 'model list failed'}: ${e.message}`;
    result.steps.push({ step: 'list models', ok: false, detail });
    await record(false, detail);
    return json({ ...result, ok: false });
  }
  if (provider === 'openrouter') {
    try {
      const r = await fetch('https://openrouter.ai/api/v1/key', { headers: { authorization: `Bearer ${ready.key}` }, signal: AbortSignal.timeout(10_000) });
      const j = await r.json();
      if (r.ok && j.data) {
        const d = j.data;
        const limits = { 'credit-limit': d.limit ?? 'none', 'credits-used': d.usage ?? null, 'credits-left': d.limit_remaining ?? null, 'free-tier': d.is_free_tier ?? null };
        await sql`INSERT INTO ai_provider_state (provider, limits, limits_at) VALUES (${provider}, ${sql.json(limits)}, now())
          ON CONFLICT (provider) DO UPDATE SET limits = EXCLUDED.limits, limits_at = now()`;
        result.steps.push({ step: 'key limits', ok: true, detail: `free tier: ${d.is_free_tier}, credits used: ${d.usage}` });
      }
    } catch { /* optional */ }
  }
  const routeModel = Object.values(await getRoutes()).flat().find((st) => st.provider === provider)?.model;
  const model = (typeof body.model === 'string' && body.model) || routeModel || models[0]?.id;
  const info = models.find((m) => m.id === model);
  if (!model) { await record(true, 'key works; no model to test'); return json({ ...result, ok: true }); }
  if (isPaid(provider, model, info)) {
    result.steps.push({ step: 'chat', ok: null, detail: `skipped: ${model} is paid; tests never spend money` });
    await record(true, `key works (${models.length} models); chat not tested because ${model} is paid`);
    return json({ ...result, ok: true, model });
  }
  if (!info) result.steps.push({ step: 'model check', ok: false, detail: `${model} is not in this provider's model list` });
  const t0 = Date.now();
  const r = await chat({ provider, key: ready.key, model, messages: [{ role: 'user', content: 'Reply with the single word OK.' }], maxTokens: 300, timeoutMs: 20_000 });
  await sql`INSERT INTO ai_requests (task, provider, model, status, http_status, prompt_tokens, completion_tokens, cost_usd, paid, latency_ms, detail)
    VALUES ('test', ${provider}, ${model}, ${r.ok ? 'ok' : r.status === 429 ? 'rate_limited' : 'error'}, ${r.status}, ${r.usage?.prompt_tokens ?? null}, ${r.usage?.completion_tokens ?? null}, ${r.ok ? 0 : null}, false, ${Date.now() - t0}, ${r.error || null})`;
  if (r.limits) await sql`INSERT INTO ai_provider_state (provider, limits, limits_at) VALUES (${provider}, ${sql.json(r.limits)}, now())
    ON CONFLICT (provider) DO UPDATE SET limits = EXCLUDED.limits, limits_at = now()`;
  const detail = r.ok ? `${model} answered in ${Date.now() - t0} ms` : `${model}: ${r.status === 429 ? 'rate limited' : 'failed'}: ${r.error}`;
  result.steps.push({ step: 'chat', ok: r.ok, detail });
  await record(r.ok, detail);
  return json({ ...result, ok: r.ok, model });
});
