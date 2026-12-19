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

export async function monthSpend() {
  await ensureSchema();
  const [{ spent }] = await db()`SELECT coalesce(sum(cost_usd), 0)::float AS spent FROM ai_requests WHERE paid AND at >= date_trunc('month', now())`;
  return spent;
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
    latency_ms: entry.latency_ms ?? null, detail: entry.detail ? String(entry.detail).slice(0, 500) : null })}`;
}

async function saveLimits(provider, limits, cooldownMs) {
  await db()`INSERT INTO ai_provider_state (provider, limits, limits_at, cooldown_until)
    VALUES (${provider}, ${limits ? db().json(limits) : null}, ${limits ? new Date() : null}, ${cooldownMs ? new Date(Date.now() + cooldownMs) : null})
    ON CONFLICT (provider) DO UPDATE SET
      limits = coalesce(EXCLUDED.limits, ai_provider_state.limits), limits_at = coalesce(EXCLUDED.limits_at, ai_provider_state.limits_at),
      cooldown_until = EXCLUDED.cooldown_until`;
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

const hashOf = (task, messages) => crypto.createHash('sha256').update(JSON.stringify({ task, messages })).digest('hex');

// Runs a task. Returns { content, provider, model, cached, createdAt, attempts, costUsd }.
export async function complete({ task, messages, force = false, deadline = Date.now() + 50_000 }) {
  const cfg = TASKS[task];
  if (!cfg) throw new Error(`Unknown task ${task}`);
  await ensureSchema();
  const sql = db();
  const hash = hashOf(task, messages);
  if (!force) {
    const [hit] = await sql`SELECT * FROM ai_cache WHERE hash = ${hash} AND expires_at > now()`;
    if (hit) return { content: hit.content, provider: hit.provider, model: hit.model, cached: true, createdAt: hit.created_at, attempts: [] };
  }
  const route = (await getRoutes())[task];
  const { allowPaid, budgetUsd } = spending();
  const attempts = [];
  const inputTokensEst = Math.ceil(JSON.stringify(messages).length / 3.5);

  for (const step of route) {
    const { provider, model } = step;
    const at = { provider, model };
    const ready = await providerReady(provider);
    if (!ready.ready) { attempts.push({ ...at, status: 'skipped', detail: 'not connected' }); continue; }
    const [state] = await sql`SELECT cooldown_until FROM ai_provider_state WHERE provider = ${provider}`;
    if (state?.cooldown_until && new Date(state.cooldown_until) > new Date()) {
      attempts.push({ ...at, status: 'skipped', detail: `rate limited until ${new Date(state.cooldown_until).toISOString()}` });
      continue;
    }
    const { info, priceIn, priceOut } = await priceFor(provider, model);
    const paid = isPaid(provider, model, info);
    if (paid) {
      let why = null;
      if (!allowPaid) why = 'paid model and AI_ALLOW_PAID_FALLBACK is not true';
      else if (!budgetUsd) why = 'paid model and AI_MONTHLY_BUDGET_USD is not set';
      else if (priceIn == null || priceOut == null) why = 'paid model without a known price; enter one on the AI providers page';
      else {
        const est = (inputTokensEst * priceIn + cfg.maxTokens * priceOut) / 1e6;
        const spent = await monthSpend();
        if (spent + est > budgetUsd) why = `monthly budget reached ($${spent.toFixed(4)} of $${budgetUsd} spent; this call could cost up to $${est.toFixed(4)})`;
      }
      if (why) {
        attempts.push({ ...at, status: 'skipped', detail: why });
        await log({ task, provider, model, status: 'skipped', paid, detail: why });
        continue;
      }
    }
    const left = deadline - Date.now();
    if (left < 4000) { attempts.push({ ...at, status: 'skipped', detail: 'out of time' }); break; }
    const t0 = Date.now();
    const res = await chat({ provider, key: ready.key, model, messages, maxTokens: cfg.maxTokens, timeoutMs: Math.min(25_000, left - 1000) });
    const latency = Date.now() - t0;
    const pt = res.usage?.prompt_tokens ?? null, ct = res.usage?.completion_tokens ?? null;
    let cost = null;
    if (res.ok) {
      if (!paid) cost = 0;
      else if (typeof res.usage?.cost === 'number') cost = res.usage.cost;
      else if (pt != null && ct != null && priceIn != null) cost = (pt * priceIn + ct * priceOut) / 1e6;
    }
    const status = res.ok ? 'ok' : res.status === 429 ? 'rate_limited' : 'error';
    await log({ task, provider, model, status, http_status: res.status, prompt_tokens: pt, completion_tokens: ct, cost_usd: cost, paid, latency_ms: latency, detail: res.error });
    if (res.limits || res.retryMs) await saveLimits(provider, res.limits, res.retryMs ? Math.min(res.retryMs, 86_400_000) : null);
    if (res.ok) {
      await sql`INSERT INTO ai_cache (hash, task, provider, model, content, expires_at)
        VALUES (${hash}, ${task}, ${provider}, ${model}, ${res.content}, now() + make_interval(hours => ${cfg.ttlHours}))
        ON CONFLICT (hash) DO UPDATE SET provider = EXCLUDED.provider, model = EXCLUDED.model, content = EXCLUDED.content, created_at = now(), expires_at = EXCLUDED.expires_at`;
      await sql`DELETE FROM ai_cache WHERE expires_at < now()`;
      attempts.push({ ...at, status: 'ok', latencyMs: latency });
      return { content: res.content, provider, model, cached: false, createdAt: new Date().toISOString(), attempts, costUsd: cost };
    }
    attempts.push({ ...at, status, detail: res.error });
  }
  const connected = attempts.some((a) => a.detail !== 'not connected');
  throw new AiUnavailable(connected ? 'Every AI provider in this route failed or was skipped.' : `No AI provider is connected. Add a key on the AI providers page. All other dashboard pages work without AI.`, attempts);
}

export const providerNames = Object.fromEntries(Object.entries(PROVIDERS).map(([k, v]) => [k, v.name]));
