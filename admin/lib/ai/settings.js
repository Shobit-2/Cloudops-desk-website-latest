// Stored AI settings: task routes (ordered provider/model lists), prices for paid models, cached model lists.
import { has } from '../http.js';
import { db, ensureSchema } from '../db.js';
import { PROVIDERS, TASKS } from './providers.js';

// Defaults come from the owner's console check (19 Dec 2026). The settings page flags any ID
// that is missing from the provider's live model list.
const DEFAULT_MODELS = { groq: 'openai/gpt-oss-120b', gemini: 'gemini-3.5-flash-lite', openrouter: 'openrouter/free' };

export function defaultRoute() {
  const order = [process.env.AI_DEFAULT_PROVIDER, process.env.AI_FALLBACK_PROVIDER, 'groq', 'gemini', 'openrouter']
    .filter((p, i, a) => p && DEFAULT_MODELS[p] && a.indexOf(p) === i);
  return order.map((provider) => ({ provider, model: DEFAULT_MODELS[provider] }));
}

async function getSetting(key) {
  await ensureSchema();
  const [row] = await db()`SELECT value FROM ai_settings WHERE key = ${key}`;
  return row?.value ?? null;
}
async function setSetting(key, value) {
  await ensureSchema();
  await db()`INSERT INTO ai_settings (key, value) VALUES (${key}, ${db().json(value)}) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`;
}

export async function getRoutes() {
  const stored = (await getSetting('routes')) || {};
  return Object.fromEntries(Object.keys(TASKS).map((t) => [t, Array.isArray(stored[t]) && stored[t].length ? stored[t] : defaultRoute()]));
}

const MODEL_RE = /^[A-Za-z0-9._:/@+-]{1,200}$/;
export function validRoute(route) {
  return Array.isArray(route) && route.length >= 1 && route.length <= 5
    && route.every((s) => s && has(PROVIDERS, s.provider) && typeof s.model === 'string' && MODEL_RE.test(s.model));
}

export async function setRoutes(routes) {
  const clean = {};
  for (const [task, route] of Object.entries(routes || {})) {
    if (!has(TASKS, task)) throw new Error(`Unknown task ${task}`);
    if (!validRoute(route)) throw new Error(`Invalid route for ${task}: 1 to 5 steps, each a known provider and a model ID.`);
    clean[task] = route.map(({ provider, model }) => ({ provider, model }));
  }
  await setSetting('routes', { ...((await getSetting('routes')) || {}), ...clean });
}

// Prices for paid models without a price API (USD per 1M tokens): { "openai:gpt-x": { in, out } }
export const getPrices = async () => (await getSetting('prices')) || {};
export async function setPrice(provider, model, priceIn, priceOut) {
  if (!has(PROVIDERS, provider) || !MODEL_RE.test(model)) throw new Error('Invalid provider or model.');
  const prices = await getPrices();
  const key = `${provider}:${model}`;
  if (priceIn == null && priceOut == null) delete prices[key];
  else {
    if (![priceIn, priceOut].every((n) => typeof n === 'number' && n >= 0 && n < 10_000)) throw new Error('Prices must be numbers (USD per 1M tokens).');
    prices[key] = { in: priceIn, out: priceOut };
  }
  await setSetting('prices', prices);
}

export async function cachedModels(provider) {
  await ensureSchema();
  const [row] = await db()`SELECT models, fetched_at FROM ai_models WHERE provider = ${provider}`;
  return row || null;
}
export async function storeModels(provider, models) {
  await ensureSchema();
  await db()`INSERT INTO ai_models (provider, models) VALUES (${provider}, ${db().json(models)})
    ON CONFLICT (provider) DO UPDATE SET models = EXCLUDED.models, fetched_at = now()`;
}
