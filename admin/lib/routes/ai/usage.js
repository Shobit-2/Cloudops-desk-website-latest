// GET ?days=30: requests, tokens and estimated cost per provider and day; recent errors and rate limits.
import { requireSession } from '../../auth.js';
import { db, ensureSchema } from '../../db.js';
import { json, safe } from '../../http.js';

export const GET = safe(async (request) => {
  const s = await requireSession(request);
  if (s instanceof Response) return s;
  const days = Math.min(90, Math.max(1, Number(new URL(request.url).searchParams.get('days')) || 30));
  await ensureSchema();
  const sql = db();
  const since = sql`now() - make_interval(days => ${days})`;
  const [byProvider, byTask, daily, errors, cache] = await Promise.all([
    sql`SELECT provider, model, count(*) FILTER (WHERE status = 'ok')::int AS ok, count(*) FILTER (WHERE status = 'rate_limited')::int AS rate_limited,
          count(*) FILTER (WHERE status = 'error')::int AS errors, count(*) FILTER (WHERE status = 'skipped')::int AS skipped,
          sum(prompt_tokens)::int AS prompt_tokens, sum(completion_tokens)::int AS completion_tokens,
          sum(cost_usd)::float AS cost_usd, count(*) FILTER (WHERE status = 'ok' AND cost_usd IS NULL)::int AS cost_unknown,
          count(*) FILTER (WHERE cost_estimated)::int AS cost_estimated, coalesce(sum(cost_usd) FILTER (WHERE cost_estimated), 0)::float AS estimated_usd,
          count(*) FILTER (WHERE status = 'reserved')::int AS in_progress,
          bool_or(paid) AS paid, round(avg(latency_ms) FILTER (WHERE status = 'ok'))::int AS avg_latency_ms
        FROM ai_requests WHERE at > ${since} GROUP BY 1, 2 ORDER BY 3 DESC`,
    sql`SELECT task, count(*) FILTER (WHERE status = 'ok')::int AS ok, count(*)::int AS attempts FROM ai_requests WHERE at > ${since} GROUP BY 1 ORDER BY 2 DESC`,
    sql`SELECT at::date::text AS date, provider, count(*) FILTER (WHERE status = 'ok')::int AS ok, (sum(prompt_tokens) + sum(completion_tokens))::int AS tokens
        FROM ai_requests WHERE at > ${since} GROUP BY 1, 2 ORDER BY 1`,
    sql`SELECT at, task, provider, model, status, http_status, detail, cost_usd::float AS cost_usd, cost_estimated FROM ai_requests WHERE at > ${since} AND status <> 'ok' ORDER BY at DESC LIMIT 25`,
    sql`SELECT count(*)::int AS entries FROM ai_cache WHERE expires_at > now()`,
  ]);
  return json({ days, byProvider, byTask, daily, errors, cacheEntries: cache[0].entries });
});
