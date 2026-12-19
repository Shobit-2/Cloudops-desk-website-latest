// Phase 5: keyword groups. Real Search Console searches are sorted into the categories from the brief with visible
// text rules (no AI, no estimates). Positions and clicks are actual and can be tracked per country. Search volumes are
// not available from Google and are never shown.
import { db, ensureSchema } from './db.js';
import { window } from './queries.js';

// A search can match more than one group (e.g. "aws devops job support"), so group totals must not be added up.
export const KEYWORD_GROUPS = [
  ['devops', 'DevOps Jobs', /\bdev ?ops\b|\b(jenkins|terraform|ansible|docker|ci\/?cd|gitlab|github actions|argo ?cd|prometheus|grafana)\b/],
  ['remote-devops', 'Remote DevOps Jobs', /\bdev ?ops\b.*\b(remote|work from home|wfh)\b|\b(remote|work from home|wfh)\b.*\bdev ?ops\b/],
  ['aws', 'AWS Jobs', /\baws\b|amazon web services/],
  ['azure', 'Azure Jobs', /\bazure\b|\baz-? ?\d{3}\b/],
  ['kubernetes', 'Kubernetes Jobs', /kubernetes|\bk8s\b|\b(eks|aks|gke|helm|openshift)\b/],
  ['cloud-engineer', 'Cloud Engineer Jobs', /\bcloud ?(ops )?(engineer|engineering|architect|admin|administrator|infrastructure|support|jobs?)\b|\bgcp\b|google cloud/],
  ['sre', 'SRE Jobs', /\bsre\b|site reliability/],
  ['devsecops', 'DevSecOps Jobs', /devsecops|dev sec ops/],
  ['data-engineer', 'Data Engineer Jobs', /data engineer|\bpyspark\b|\bspark\b|snowflake|databricks|airflow|\betl\b|\bkafka\b/],
  ['dataops', 'DataOps Jobs', /\bdata ?ops\b/],
  ['career', 'IT Career Support', /job support|on[- ]?job|proxy|career|mentor|job application|\bjobs? assist|\b(workday|sap|servicenow|salesforce|oracle|selenium)\b.*\bsupport\b/],
  ['resume-interview', 'Resume and Interview Preparation', /resume|\bcv\b|interview|linkedin/],
  ['training', 'DevOps Training', /(training|course|class(es)?|bootcamp|tutorial|certification|certified|\bexam\b|\b(terraform|hashicorp|aws|azure|google cloud|kubernetes) associate\b)/],
  ['consulting', 'Cloud Consulting', /consult|managed services?|outsourc|cloud (services|company|provider)|engineering services/],
].map(([id, name, re]) => ({ id, name, re }));
export const BRAND = /cloud ?ops ?desk|\bcloudops (reviews?|login|contact|website)\b/;
const OPERATOR = /[":]|(^|\s)-[a-z]/;

export const groupsOf = (q) => KEYWORD_GROUPS.filter((g) => g.re.test(q)).map((g) => g.id);

const agg = (sql, table, a, b, country) => sql`SELECT query, sum(clicks)::int AS clicks, sum(impressions)::int AS impressions,
  sum(position * impressions) / nullif(sum(impressions), 0) AS position FROM ${sql(table)}
  WHERE date BETWEEN ${a} AND ${b} ${country ? sql`AND country = ${country}` : sql``} GROUP BY 1`;

export async function keywordGroups(days, country = null) {
  await ensureSchema();
  const sql = db();
  const table = country ? 'gsc_query_country_daily' : 'gsc_query_daily';
  const w = await window(table, days);
  if (!w) return { empty: true, groups: KEYWORD_GROUPS.map(({ id, name, re }) => ({ id, name, rule: re.source })) };
  const [cur, prev, weekly, countries] = await Promise.all([
    agg(sql, table, w.start, w.end, country),
    w.comparable ? agg(sql, table, w.prevStart, w.prevEnd, country) : [],
    sql`SELECT date_trunc('week', date)::date::text AS week, query, sum(impressions)::int AS impressions, sum(clicks)::int AS clicks,
      sum(position * impressions) AS wpos FROM ${sql(table)} WHERE date BETWEEN ${w.start} AND ${w.end}
      ${country ? sql`AND country = ${country}` : sql``} GROUP BY 1, 2`,
    sql`SELECT country, sum(impressions)::int AS impressions, sum(clicks)::int AS clicks FROM gsc_query_country_daily
      WHERE date BETWEEN ${w.start} AND ${w.end} GROUP BY 1 ORDER BY 2 DESC LIMIT 40`,
  ]);
  const prevBy = new Map(prev.map((r) => [r.query, r]));
  const real = (r) => !OPERATOR.test(r.query);
  const rows = cur.filter(real).map((r) => {
    const p = prevBy.get(r.query);
    return {
      query: r.query, clicks: r.clicks, impressions: r.impressions, position: r.position == null ? null : Number(r.position),
      prev_clicks: w.comparable ? p?.clicks ?? 0 : null, prev_impressions: w.comparable ? p?.impressions ?? 0 : null,
      prev_position: w.comparable && p?.position != null ? Number(p.position) : null,
      groups: groupsOf(r.query), brand: BRAND.test(r.query),
    };
  });
  const total = (list, k) => list.reduce((s, r) => s + (r[k] || 0), 0);
  const wpos = (list, ik, pk) => { const i = total(list, ik); return i ? list.reduce((s, r) => s + (r[pk] ?? 0) * (r[ik] || 0), 0) / i : null; };
  const weeklyOf = (match) => {
    const m = new Map();
    for (const r of weekly) {
      if (OPERATOR.test(r.query) || !match(r.query)) continue;
      const x = m.get(r.week) || { week: r.week, impressions: 0, clicks: 0, wpos: 0 };
      x.impressions += r.impressions; x.clicks += r.clicks; x.wpos += Number(r.wpos); m.set(r.week, x);
    }
    return [...m.values()].sort((a, b) => (a.week < b.week ? -1 : 1))
      .map((x) => ({ week: x.week, impressions: x.impressions, clicks: x.clicks, position: x.impressions ? x.wpos / x.impressions : null }));
  };
  const summary = (list, match) => {
    const prevList = list.filter((r) => r.prev_impressions);
    return {
      queries: list.length, clicks: total(list, 'clicks'), impressions: total(list, 'impressions'), position: wpos(list, 'impressions', 'position'),
      prev_clicks: w.comparable ? total(list, 'prev_clicks') : null, prev_impressions: w.comparable ? total(list, 'prev_impressions') : null,
      prev_position: w.comparable ? wpos(prevList.filter((r) => r.prev_position != null), 'prev_impressions', 'prev_position') : null,
      weekly: weeklyOf(match),
      top: [...list].sort((a, b) => b.impressions - a.impressions).slice(0, 200),
    };
  };
  const groups = KEYWORD_GROUPS.map((g) => ({ id: g.id, name: g.name, rule: g.re.source, ...summary(rows.filter((r) => r.groups.includes(g.id)), (q) => g.re.test(q)) }));
  const brand = rows.filter((r) => r.brand);
  const other = rows.filter((r) => !r.brand && !r.groups.length);
  return {
    window: w, country, countries,
    groups,
    brand: { name: 'Brand (CloudOpsDesk)', rule: BRAND.source, ...summary(brand, (q) => BRAND.test(q)) },
    uncategorised: { queries: other.length, impressions: total(other, 'impressions'), clicks: total(other, 'clicks'),
      top: [...other].sort((a, b) => b.impressions - a.impressions).slice(0, 200) },
  };
}
