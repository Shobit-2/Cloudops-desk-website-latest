// Provider catalogue. Every provider is called through its OpenAI-compatible /chat/completions endpoint.
// Model lists are fetched live from each provider's API (never hardcoded); limits are read from response headers.
export const PROVIDERS = {
  groq: {
    name: 'Groq', env: 'GROQ_API_KEY', base: () => 'https://api.groq.com/openai/v1',
    console: 'https://console.groq.com/settings/limits',
    note: 'Free plan: limits are per model (the console showed 10 requests/min, 100/day and 200K tokens/day on 19 Dec 2026). Live remaining counts are read from Groq\'s response headers after each call.',
  },
  gemini: {
    name: 'Google Gemini', env: 'GEMINI_API_KEY', base: () => 'https://generativelanguage.googleapis.com/v1beta/openai',
    console: 'https://aistudio.google.com/usage',
    note: 'Free tier: Google may use prompts and answers to improve its products. Only public page content and aggregated Search Console/Analytics figures are sent; never paste client details into the chat. Gemini does not return remaining limits in its API (the console showed 15/min and 500/day for flash-lite models on 19 Dec 2026).',
  },
  openrouter: {
    name: 'OpenRouter', env: 'OPENROUTER_API_KEY', base: () => 'https://openrouter.ai/api/v1',
    console: 'https://openrouter.ai/settings/keys',
    note: 'Free models (":free" or zero price) allow 20 requests/min and 50/day while fewer than 10 credits have been bought. Prices come from OpenRouter\'s model list.',
  },
  openai: {
    name: 'OpenAI', env: 'OPENAI_API_KEY', base: () => 'https://api.openai.com/v1',
    console: 'https://platform.openai.com/usage',
    note: 'Paid. Used only when spending is allowed (AI_ALLOW_PAID_FALLBACK=true and AI_MONTHLY_BUDGET_USD set) and a price per million tokens is entered for the model.',
    alwaysPaid: true,
  },
  ollama: {
    name: 'Ollama (local)', env: 'OLLAMA_API_KEY', keyOptional: true, base: () => (process.env.OLLAMA_BASE_URL || '').replace(/\/+$/, '') + (process.env.OLLAMA_BASE_URL ? '/v1' : ''),
    console: 'https://ollama.com',
    note: 'Runs on your own machine. Set OLLAMA_BASE_URL (e.g. http://localhost:11434). On Vercel it only works if that address is reachable from the internet, so it is mainly for local development.',
  },
};

export const TASKS = {
  recommendations: { name: 'SEO recommendations', ttlHours: 24, maxTokens: 1800 },
  keywords: { name: 'Keyword research (grouping real Search Console queries)', ttlHours: 24 * 7, maxTokens: 2200 },
  content: { name: 'Content analysis of one page', ttlHours: 24 * 7, maxTokens: 1600 },
  chatbot: { name: 'SEO chatbot', ttlHours: 24, maxTokens: 900 },
};

export const providerBase = (p) => PROVIDERS[p]?.base() || '';

// Normalised model: { id, name, context, free, priceIn, priceOut } (prices in USD per 1M tokens, null = unknown).
export async function fetchModels(provider, key) {
  const auth = key ? { authorization: `Bearer ${key}` } : {};
  const get = async (url, headers = auth) => {
    const r = await fetch(url, { headers, signal: AbortSignal.timeout(15_000) });
    const body = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(body?.error?.message || body?.error || `HTTP ${r.status}`), { status: r.status });
    return body;
  };
  if (provider === 'gemini') {
    const out = [];
    let token = '';
    do {
      const b = await get(`https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000${token ? `&pageToken=${encodeURIComponent(token)}` : ''}`, { 'x-goog-api-key': key });
      for (const m of b.models || []) {
        if (!(m.supportedGenerationMethods || []).includes('generateContent')) continue;
        out.push({ id: m.name.replace(/^models\//, ''), name: m.displayName || null, context: m.inputTokenLimit ?? null, free: null, priceIn: null, priceOut: null });
      }
      token = b.nextPageToken || '';
    } while (token);
    return out;
  }
  const b = await get(`${providerBase(provider)}/models`);
  const list = b.data || [];
  if (provider === 'openrouter') {
    return list.map((m) => {
      const pin = m.pricing?.prompt != null ? Number(m.pricing.prompt) * 1e6 : null;
      const pout = m.pricing?.completion != null ? Number(m.pricing.completion) * 1e6 : null;
      return { id: m.id, name: m.name || null, context: m.context_length ?? null, free: pin === 0 && pout === 0, priceIn: pin, priceOut: pout };
    });
  }
  return list
    .filter((m) => m.active !== false)
    .filter((m) => provider !== 'openai' || /^(gpt-|o\d|chatgpt-)/.test(m.id))
    .filter((m) => !/whisper|tts|orpheus|playai|embed|guard|moderation|transcribe|image|realtime|audio/i.test(m.id))
    .map((m) => ({ id: m.id, name: null, context: m.context_window ?? null, free: null, priceIn: null, priceOut: null }));
}

// Whether a call costs money. Unknown OpenRouter models count as paid.
export function isPaid(provider, modelId, info) {
  const p = PROVIDERS[provider];
  if (!p) return true;
  if (p.alwaysPaid) return true;
  if (provider === 'openrouter') {
    if (info && info.free != null) return !info.free;
    return !(modelId.endsWith(':free') || modelId === 'openrouter/free');
  }
  if (provider === 'ollama') return false;
  return (process.env.AI_PAID_PROVIDERS || '').split(',').map((s) => s.trim()).includes(provider);
}

export const spending = () => {
  const budget = Number(process.env.AI_MONTHLY_BUDGET_USD);
  return {
    allowPaid: process.env.AI_ALLOW_PAID_FALLBACK === 'true',
    budgetUsd: Number.isFinite(budget) && budget > 0 ? budget : 0,
  };
};
