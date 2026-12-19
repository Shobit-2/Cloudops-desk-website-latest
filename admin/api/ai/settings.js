// GET: providers (status, key source, last 4 characters only), routes, budget, cached model lists.
// POST: { routes } and/or { price: { provider, model, in, out } }.
import { requireSession } from '../../lib/auth.js';
import { db, ensureSchema } from '../../lib/db.js';
import { fail, json, readJson, safe } from '../../lib/http.js';
import { PROVIDERS, TASKS, isPaid, spending } from '../../lib/ai/providers.js';
import { encryptionAvailable, providerReady } from '../../lib/ai/keys.js';
import { cachedModels, defaultRoute, getPrices, getRoutes, setPrice, setRoutes } from '../../lib/ai/settings.js';
import { monthSpend } from '../../lib/ai/gateway.js';

export const GET = safe(async (request) => {
  const s = await requireSession(request);
  if (s instanceof Response) return s;
  await ensureSchema();
  const states = Object.fromEntries((await db()`SELECT * FROM ai_provider_state`).map((r) => [r.provider, r]));
  const providers = [];
  for (const [key, p] of Object.entries(PROVIDERS)) {
    const ready = await providerReady(key);
    const models = await cachedModels(key);
    const st = states[key] || {};
    providers.push({
      key, name: p.name, note: p.note, console: p.console, env: p.env, keyOptional: Boolean(p.keyOptional),
      baseConfigured: Boolean(p.base()), connected: ready.ready, keySource: ready.source, last4: ready.last4,
      alwaysPaid: Boolean(p.alwaysPaid), paidByEnv: !p.alwaysPaid && key !== 'openrouter' && isPaid(key, ''),
      models: models ? models.models.map((m) => ({ ...m, paid: isPaid(key, m.id, m) })) : null, modelsFetchedAt: models?.fetched_at || null,
      limits: st.limits || null, limitsAt: st.limits_at || null,
      cooldownUntil: st.cooldown_until && new Date(st.cooldown_until) > new Date() ? st.cooldown_until : null,
      lastTest: st.last_test_at ? { at: st.last_test_at, ok: st.last_test_ok, detail: st.last_test_detail } : null,
    });
  }
  const sp = spending();
  return json({
    providers, tasks: TASKS, routes: await getRoutes(), defaultRoute: defaultRoute(), prices: await getPrices(),
    spending: { ...sp, spentThisMonthUsd: await monthSpend() }, encryptionAvailable: encryptionAvailable(),
  });
});

export const POST = safe(async (request) => {
  const s = await requireSession(request, { write: true });
  if (s instanceof Response) return s;
  const body = await readJson(request);
  try {
    if (body.routes) await setRoutes(body.routes);
    if (body.price) await setPrice(body.price.provider, body.price.model, body.price.in ?? null, body.price.out ?? null);
  } catch (e) { return fail(400, e.message); }
  return json({ ok: true });
});
