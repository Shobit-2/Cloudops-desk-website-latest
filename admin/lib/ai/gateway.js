// AI gateway: routes a task through its ordered provider list with fallback, caching, usage logging,
// rate-limit cooldowns and spending rules.
//
// Spending rules (paid = OpenAI, priced OpenRouter models, or providers listed in AI_PAID_PROVIDERS):
// - A paid step is used only if AI_ALLOW_PAID_FALLBACK=true, AI_MONTHLY_BUDGET_USD > 0, the model has a
//   known price, and the estimated cost fits in what is left of this month's budget.
// - Otherwise it is skipped (and logged as skipped), never silently used.
import crypto from 'node:crypto';
import { db, ensureSchema } from '../db.js';
import { PROVIDERS, TASKS, isPaid, providerBase, spending } from './providers.js';
import { providerReady } from './keys.js';
import { cachedModels, getPrices, getRoutes } from './settings.js';

export class AiUnavailable extends Error {
  constructor(message, attempts) { super(message); this.attempts = attempts; }
}

const limitHeaders = (headers) => {
  const out = {};
  for (const [k, v] of headers) if (k.startsWith('x-ratelimit-') || k === 'retry-after') out[k] = v;
  return Object.keys(out).length ? out : null;
};

// "2m59.5s", "7.66s", "120ms" or plain seconds -> ms
const durationMs = (v) => {
  if (!v) return null;
  if (/^\d+(\.\d+)?$/.test(v)) return Number(v) * 1000;
  let ms = 0;
  for (const [, n, u] of v.matchAll(/(\d+(?:\.\d+)?)(ms|h|m|s)/g)) ms += Number(n) * { h: 3_600_000, m: 60_000, s: 1000, ms: 1 }[u];
  return ms || null;
};

// Paid spend this month. Includes 'reserved' rows (calls in flight, at their maximum estimated cost) and estimated
// costs of calls whose real cost is unknown (final audit AI-01, AI-02).
export async function monthSpend(sql = db()) {
  await ensureSchema();
  const [{ spent }] = await sql`SELECT coalesce(sum(cost_usd), 0)::float AS spent FROM ai_requests WHERE paid AND at >= date_trunc('month', now())`;
  return spent;
}

// Atomically checks the budget and reserves the call's maximum estimated cost (AI-01). The advisory lock serialises
// every budget check, so parallel requests cannot all see the same "money left".
export async function reserveBudget({ task, provider, model, est, budgetUsd }) {
  await ensureSchema();
  return db().begin(async (tx) => {
    await tx`SELECT pg_advisory_xact_lock(hashtext('ai_paid_budget'))`;
    const spent = await monthSpend(tx);
    if (spent + est > budgetUsd) return { ok: false, spent };
    const [row] = await tx`INSERT INTO ai_requests (task, provider, model, status, paid, cost_usd, cost_estimated, detail)
      VALUES (${task}, ${provider}, ${model}, 'reserved', true, ${est}, true, 'budget reserved; call in progress') RETURNING id`;
    return { ok: true, id: row.id, spent };
  });
}

async function priceFor(provider, model) {
  const cache = await cachedModels(provider);
  const info = cache?.models?.find((m) => m.id === model) || null;
  if (info && info.priceIn != null && info.priceOut != null) return { info, priceIn: info.priceIn, priceOut: info.priceOut };
  const p = (await getPrices())[`${provider}:${model}`];
  return { info, priceIn: p?.in ?? null, priceOut: p?.out ?? null };
}

async function log(entry) {
  await db()`INSERT INTO ai_requests ${db()({ task: entry.task, provider: entry.provider, model: entry.model, status: entry.status, http_status: entry.http_status ?? null,
    prompt_tokens: entry.prompt_tokens ?? null, completion_tokens: entry.completion_tokens ?? null, cost_usd: entry.cost_usd ?? null, paid: Boolean(entry.paid),
    latency_ms: entry.latency_ms ?? null, detail: entry.detail ? String(entry.detail).slice(0, 500) : null, cost_estimated: Boolean(entry.cost_estimated) })}`;
}

// Settles a reserved paid call to its real (or estimated) cost.
async function settle(id, entry) {
  await db()`UPDATE ai_requests SET status = ${entry.status}, http_status = ${entry.http_status ?? null}, prompt_tokens = ${entry.prompt_tokens ?? null},
    completion_tokens = ${entry.completion_tokens ?? null}, cost_usd = ${entry.cost_usd ?? null}, cost_estimated = ${Boolean(entry.cost_estimated)},
    latency_ms = ${entry.latency_ms ?? null}, detail = ${entry.detail ? String(entry.detail).slice(0, 500) : null} WHERE id = ${id}`;
}

// Cost of a call (AI-02). Free calls cost 0. A paid call's real cost comes from the provider's usage data; when that
// is missing, or the call failed in a way the provider may still bill (timeout, network error, 5xx), the pre-call
// estimate is recorded and flagged as estimated. A 4xx refusal (including 429) is not billed.
export function callCost({ paid, res, priceIn, priceOut, est }) {
  if (!paid) return { cost: 0, estimated: false };
  const pt = res.usage?.prompt_tokens, ct = res.usage?.completion_tokens;
  if (res.ok) {
    if (typeof res.usage?.cost === 'number') return { cost: res.usage.cost, estimated: false };
    if (typeof pt === 'number' && typeof ct === 'number' && priceIn != null && priceOut != null) return { cost: (pt * priceIn + ct * priceOut) / 1e6, estimated: false };
    return { cost: est, estimated: true };
  }
  if (res.status == null || res.status >= 500) return { cost: est, estimated: true };
  return { cost: 0, estimated: false };
}

// Rate limits are per model on Groq and Gemini (AI-06), so a 429 cools down only that model, unless the provider
// says the limit is account-wide (credits, billing, organisation or account quota, OpenRouter's daily free cap).
export const accountWideLimit = (error) => /\b(account|organi[sz]ation|credits?|billing|project|free-models-per-day)\b/i.test(String(error || ''));

async function saveLimits(provider, model, limits, cooldownMs, accountWide) {
  const until = cooldownMs ? new Date(Date.now() + cooldownMs) : null;
  await db()`INSERT INTO ai_provider_state (provider, limits, limits_at, cooldown_until)
    VALUES (${provider}, ${limits ? db().json(limits) : null}, ${limits ? new Date() : null}, ${accountWide ? until : null})
    ON CONFLICT (provider) DO UPDATE SET
      limits = coalesce(EXCLUDED.limits, ai_provider_state.limits), limits_at = coalesce(EXCLUDED.limits_at, ai_provider_state.limits_at),
      cooldown_until = CASE WHEN ${Boolean(accountWide && until)} THEN EXCLUDED.cooldown_until ELSE ai_provider_state.cooldown_until END`;
  if (until && !accountWide) {
    await db()`INSERT INTO ai_model_cooldowns (provider, model, cooldown_until) VALUES (${provider}, ${model}, ${until})
      ON CONFLICT (provider, model) DO UPDATE SET cooldown_until = EXCLUDED.cooldown_until`;
  }
}

// One OpenAI-compatible chat call. Returns { ok, status, content, usage, limits, error, retryMs }.
export async function chat({ provider, key, model, messages, maxTokens = 1500, timeoutMs = 25_000 }) {
  const headers = { 'content-type': 'application/json', ...(key ? { authorization: `Bearer ${key}` } : {}) };
  const body = { model, messages, max_tokens: maxTokens, temperature: 0.3 };
  if (provider === 'openrouter') { headers['x-title'] = 'CloudOpsDesk SEO Command Center'; body.usage = { include: true }; }
  if (provider === 'groq' && /gpt-oss/.test(model)) body.reasoning_effort = 'low';
  let r;
  try {
    r = await fetch(`${providerBase(provider)}/chat/completions`, { method: 'POST', headers, body: JSON.stringify(body), signal: AbortSignal.timeout(timeoutMs) });
  } catch (e) {
    return { ok: false, status: null, error: e.name === 'TimeoutError' ? `timed out after ${Math.round(timeoutMs / 1000)} s` : `network error: ${e.message}` };
  }
  const limits = limitHeaders(r.headers);
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const msg = (Array.isArray(j) ? j[0]?.error?.message : j?.error?.message) || j?.message || `HTTP ${r.status}`;
    const retryMs = r.status === 429 ? (durationMs(r.headers.get('retry-after')) || durationMs(r.headers.get('x-ratelimit-reset-requests')) || 60_000) : null;
    return { ok: false, status: r.status, error: msg, limits, retryMs };
  }
  const content = j.choices?.[0]?.message?.content;
  if (!content || !content.trim()) return { ok: false, status: r.status, error: `empty answer (finish reason: ${j.choices?.[0]?.finish_reason || 'unknown'})`, limits, usage: j.usage };
  return { ok: true, status: r.status, content: content.trim(), usage: j.usage || null, limits };
}

// Cache key (AI-05): task, prompt, the route (provider and model of every step) and a data fingerprint, so a new route
// or model never gets another model's saved answer, and a sync or crawl makes saved answers stale.
const hashOf = (parts) => crypto.createHash('sha256').update(JSON.stringify(parts)).digest('hex');
async function dataVersion(sql) {
  const [v] = await sql`SELECT (SELECT max(finished_at) FROM sync_runs)::text AS sync, (SELECT max(finished_at) FROM crawl_runs)::text AS crawl,
    (SELECT max(updated_at) FROM ai_settings WHERE key = 'prices')::text AS prices`;
  return `${v.sync || '-'}|${v.crawl || '-'}|${v.prices || '-'}`;
}

// Runs a task. Returns { content, provider, model, cached, createdAt, attempts, costUsd }.
// `deadline` should be set at the start of the request (SYNC-04), so the whole request stays under Vercel's 60 s.
export async function complete({ task, messages, force = false, deadline = Date.now() + 50_000 }) {
  const cfg = TASKS[task];
  if (!cfg) throw new Error(`Unknown task ${task}`);
  await ensureSchema();
  const sql = db();
  const route = (await getRoutes())[task];
  const hash = hashOf({ task, route: route.map((s) => `${s.provider}:${s.model}`), data: await dataVersion(sql), messages });
  if (!force) {
    const [hit] = await sql`SELECT * FROM ai_cache WHERE hash = ${hash} AND expires_at > now()`;
    if (hit) return { content: hit.content, provider: hit.provider, model: hit.model, cached: true, createdAt: hit.created_at, attempts: [] };
  }
  const { allowPaid, budgetUsd } = spending();
  const attempts = [];
  const inputTokensEst = Math.ceil(JSON.stringify(messages).length / 3.5);

  for (const step of route) {
    const { provider, model } = step;
    const at = { provider, model };
    const ready = await providerReady(provider);
    if (!ready.ready) { attempts.push({ ...at, status: 'skipped', detail: 'not connected' }); continue; }
    const [state] = await sql`SELECT
      (SELECT cooldown_until FROM ai_provider_state WHERE provider = ${provider} AND cooldown_until > now()) AS account,
      (SELECT cooldown_until FROM ai_model_cooldowns WHERE provider = ${provider} AND model = ${model} AND cooldown_until > now()) AS model`;
    const until = state.account || state.model;
    if (until) {
      attempts.push({ ...at, status: 'skipped', detail: `rate limited until ${new Date(until).toISOString()}${state.account ? ' (whole account)' : ''}` });
      continue;
    }
    const left = deadline - Date.now();
    if (left < 4000) { attempts.push({ ...at, status: 'skipped', detail: 'out of time' }); break; }
    const { info, priceIn, priceOut } = await priceFor(provider, model);
    const paid = isPaid(provider, model, info);
    let est = null, reservation = null;
    if (paid) {
      let why = null;
      if (!allowPaid) why = 'paid model and AI_ALLOW_PAID_FALLBACK is not true';
      else if (!budgetUsd) why = 'paid model and AI_MONTHLY_BUDGET_USD is not set';
      else if (priceIn == null || priceOut == null) why = 'paid model without a known price; enter one on the AI providers page';
      else {
        est = (inputTokensEst * priceIn + cfg.maxTokens * priceOut) / 1e6;
        const r = await reserveBudget({ task, provider, model, est, budgetUsd });
        if (r.ok) reservation = r.id;
        else why = `monthly budget reached ($${r.spent.toFixed(4)} of $${budgetUsd} spent or reserved; this call could cost up to $${est.toFixed(4)})`;
      }
      if (why) {
        attempts.push({ ...at, status: 'skipped', detail: why });
        await log({ task, provider, model, status: 'skipped', paid, detail: why });
        continue;
      }
    }
    const t0 = Date.now();
    // If anything below throws, the reservation stays at its estimate: the budget errs on the safe side.
    const res = await chat({ provider, key: ready.key, model, messages, maxTokens: cfg.maxTokens, timeoutMs: Math.min(25_000, deadline - Date.now() - 1000) });
    const latency = Date.now() - t0;
    const pt = res.usage?.prompt_tokens ?? null, ct = res.usage?.completion_tokens ?? null;
    const { cost, estimated } = callCost({ paid, res, priceIn, priceOut, est });
    const status = res.ok ? 'ok' : res.status === 429 ? 'rate_limited' : 'error';
    const entry = { task, provider, model, status, http_status: res.status, prompt_tokens: pt, completion_tokens: ct, cost_usd: cost, cost_estimated: estimated, paid, latency_ms: latency,
      detail: res.error || (estimated ? 'cost estimated: the provider returned no usage data' : null) };
    if (reservation) await settle(reservation, entry); else await log(entry);
    if (res.limits || res.retryMs) await saveLimits(provider, model, res.limits, res.retryMs ? Math.min(res.retryMs, 86_400_000) : null, accountWideLimit(res.error));
    if (res.ok) {
      await sql`INSERT INTO ai_cache (hash, task, provider, model, content, expires_at)
        VALUES (${hash}, ${task}, ${provider}, ${model}, ${res.content}, now() + make_interval(hours => ${cfg.ttlHours}))
        ON CONFLICT (hash) DO UPDATE SET provider = EXCLUDED.provider, model = EXCLUDED.model, content = EXCLUDED.content, created_at = now(), expires_at = EXCLUDED.expires_at`;
      await sql`DELETE FROM ai_cache WHERE expires_at < now()`;
      await sql`DELETE FROM ai_model_cooldowns WHERE cooldown_until < now()`;
      attempts.push({ ...at, status: 'ok', latencyMs: latency });
      return { content: res.content, provider, model, cached: false, createdAt: new Date().toISOString(), attempts, costUsd: cost, costEstimated: estimated };
    }
    attempts.push({ ...at, status, detail: res.error });
  }
  const connected = attempts.some((a) => a.detail !== 'not connected');
  throw new AiUnavailable(connected ? 'Every AI provider in this route failed or was skipped.' : `No AI provider is connected. Add a key on the AI providers page. All other dashboard pages work without AI.`, attempts);
}

export const providerNames = Object.fromEntries(Object.entries(PROVIDERS).map(([k, v]) => [k, v.name]));
