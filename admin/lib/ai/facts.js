// Phase 7: the numbered facts an AI recommendation must cite. Every fact is built from stored data (Search Console,
// Analytics, URL Inspection, own crawler, Bing, competitor sitemaps) with its source, so each recommendation can be
// traced back to real figures. A section whose data is missing or fails says so instead of being left out silently.
import { plural } from '../text.js';
import { db } from '../db.js';
import { OPP, indexing, search, traffic } from '../queries.js';
import { trafficMore } from '../trafficMore.js';
import { contentIdeas, contentInventory } from '../content.js';
import { keywordGroups } from '../keywords.js';
import { bingOverview } from '../bingData.js';
import { bingConfigured } from '../sources/bing.js';

const pathOf = (u) => { try { return new URL(u).pathname || '/'; } catch { return u; } };
const r1 = (v) => (v == null ? 'n/a' : Number(v).toFixed(1));
const pc = (v) => (v == null ? 'n/a' : `${(v * 100).toFixed(1)}%`);
const prev = (v) => (v == null ? '' : ` (previous period ${v})`);
export const NO_COMPARISON = "No previous period to compare with: trends such as 'losing rankings', 'declining' or 'growing' cannot be judged from this data.";

export async function buildFacts() {
  const facts = [];
  const add = (source, text) => { facts.push({ id: `F${facts.length + 1}`, source, text }); };
  const section = async (source, fn) => {
    // The error text stays in the server log: it is internal detail and must not be sent to a third-party AI (audit AI-07).
    try { await fn(); } catch (e) { console.error(`AI facts: ${source} failed`, e); add(source, 'Data unavailable (the stored data could not be read).'); }
  };

  await section('Search Console', async () => {
    const s = await search(28);
    if (s.empty) { add('Search Console', 'No Search Console data synced yet.'); return add('Comparison', NO_COMPARISON); }
    const c = s.current, p = s.previous;
    add('Search Console', `Last 28 days (${s.window.start} to ${s.window.end}): ${plural(c.clicks, 'clicks')}${prev(p.clicks)}, ${plural(c.impressions, 'impressions')}${prev(p.impressions)}, CTR ${pc(c.ctr)}, average position ${r1(c.position)}${prev(p.position == null ? null : r1(p.position))}.${s.window.comparable ? '' : ' No full previous period to compare with.'}`);
    // Explicit comparison status (final audit AI-08): without it the AI called pages "losing rankings" with no baseline.
    add('Comparison', s.window.comparable
      ? `Previous period available: Search Console figures marked "previous period" cover ${s.window.prevStart} to ${s.window.prevEnd}. Only those figures can show a rise or a decline.`
      : NO_COMPARISON);
    for (const pg of s.pages.filter((x) => x.impressions).sort((a, b) => b.impressions - a.impressions).slice(0, 15)) {
      add('Search Console', `Page ${pathOf(pg.key)}: ${plural(pg.impressions, 'impressions')}${prev(pg.prev_impressions)}, ${plural(pg.clicks ?? 0, 'clicks')}, CTR ${pc(pg.ctr)}, position ${r1(pg.position)}.`);
    }
    for (const q of s.queries.filter((x) => x.position >= OPP.striking.from && x.position <= OPP.striking.to && x.impressions >= OPP.striking.minImpr)
      .sort((a, b) => b.impressions - a.impressions).slice(0, 15)) {
      add('Search Console', `Search "${q.key}": ${plural(q.impressions, 'impressions')}, ${plural(q.clicks ?? 0, 'clicks')}, position ${r1(q.position)} (positions 5–20: close to page one).`);
    }
  });

  await section('URL Inspection', async () => {
    const ix = await indexing();
    if (!ix.urls.length) return add('URL Inspection', 'Index status not checked yet.');
    const checked = ix.urls.filter((u) => u.verdict);
    add('URL Inspection', `${checked.filter((u) => u.verdict === 'PASS').length} of ${checked.length} checked sitemap URLs are indexed by Google.`);
    for (const u of checked.filter((x) => x.verdict !== 'PASS').slice(0, 12)) add('URL Inspection', `Not indexed: ${pathOf(u.url)} (${u.coverage || 'no reason given'}).`);
  });

  await section('Technical audit', async () => {
    const rows = await db()`SELECT rule, severity, count(*)::int AS n, (array_agg(url ORDER BY url))[1:3] AS urls FROM audit_issues
      WHERE status = 'open' GROUP BY 1, 2 ORDER BY CASE severity WHEN 'error' THEN 0 WHEN 'warning' THEN 1 ELSE 2 END, n DESC LIMIT 15`;
    if (!rows.length) return add('Technical audit', 'No open technical-audit issues (own crawler).');
    for (const r of rows) add('Technical audit', `Open ${r.severity}: ${r.rule.replace(/_/g, ' ')} on ${r.n} page${r.n > 1 ? 's' : ''} (e.g. ${r.urls.map(pathOf).join(', ')}).`);
  });

  await section('Content checks', async () => {
    const inv = await contentInventory(28);
    const failing = inv.pages.filter((p) => p.failing).sort((a, b) => (b.impressions ?? 0) - (a.impressions ?? 0)).slice(0, 12);
    for (const p of failing) {
      // null = no Search Console row for the page, which is not the same as a known 0 (final audit DA-07).
      add('Content checks', `Page ${p.path} (${p.impressions == null ? 'no Search Console figures' : plural(p.impressions, 'impressions')}): fails ${p.checks.filter((c) => c.ok === false).map((c) => `${c.label.toLowerCase()} (${c.detail})`).join('; ')}.`);
    }
    const ideas = await contentIdeas();
    for (const g of (ideas.gaps || []).slice(0, 8)) {
      add('Search Console', `Content gap: search "${g.query}" has ${plural(g.impressions, 'impressions')} in 90 days but the best page ranks at position ${r1(g.position)}${g.best_page ? ` (${pathOf(g.best_page)})` : ''}.`);
    }
  });

  await section('Keyword groups', async () => {
    const k = await keywordGroups(28);
    if (k.empty) return;
    for (const g of k.groups.filter((x) => x.queries).sort((a, b) => b.impressions - a.impressions).slice(0, 10)) {
      add('Keyword groups', `Group "${g.name}": ${plural(g.queries, 'searches')}, ${plural(g.impressions, 'impressions')}${prev(g.prev_impressions)}, ${plural(g.clicks, 'clicks')}, average position ${r1(g.position)}.`);
    }
  });

  await section('Analytics', async () => {
    const t = await traffic(28);
    if (t.empty) return add('Analytics', 'No Analytics data synced yet.');
    add('Analytics', `Last 28 days (consented visitors only): ${plural(t.current.sessions, 'sessions')}${prev(t.previous.sessions)}, engagement rate ${pc(t.current.engagementRate)}, ${plural(t.current.leads, 'leads')}${prev(t.previous.leads)} (WhatsApp, email, phone and quote-form clicks).`);
    const lp = t.pages.filter((p) => p.leads > 0).slice(0, 8);
    if (lp.length) add('Analytics', `Pages where leads happened: ${lp.map((p) => `${p.page} ${p.leads}`).join(', ')}.`);
    const more = await trafficMore(28);
    if (!more.empty) {
      const ch = more.dims.channel.rows.slice(0, 6);
      if (ch.length) add('Analytics', `Channels: ${ch.map((r) => `${r.value} ${plural(r.sessions, 'sessions')} / ${plural(r.leads, 'leads')}`).join(', ')}.`);
      const f = more.funnel;
      if (f?.available) add('Search Console + Analytics', `Funnel ${f.start} to ${f.end}${f.complete ? '' : ' (partial: one source starts later)'}: ${plural(f.impressions, 'impressions')} → ${f.clicks} Search clicks → ${f.organicSessions} Organic Search sessions → ${plural(f.organicLeads, 'leads')}.`);
    }
  });

  if (bingConfigured()) {
    await section('Bing Webmaster', async () => {
      const b = await bingOverview(28);
      if (b.empty) return add('Bing Webmaster', 'Bing connected but no data synced yet.');
      add('Bing Webmaster', `Bing last 28 days: ${plural(b.current.clicks, 'clicks')}, ${plural(b.current.impressions, 'impressions')}.`);
    });
  }

  await section('Competitor sitemaps', async () => {
    const rows = await db()`SELECT c.domain, count(p.url)::int AS n FROM competitors c JOIN competitor_pages p ON p.competitor_id = c.id
      WHERE p.first_seen > c.baseline_at::date AND p.first_seen > current_date - 30 GROUP BY 1 ORDER BY 2 DESC LIMIT 5`;
    for (const r of rows) add('Competitor sitemaps', `Competitor ${r.domain} added ${r.n} new page${r.n > 1 ? 's' : ''} to its sitemap in the last 30 days.`);
  });

  return facts.slice(0, 150);
}


// ---------------------------------------------------------------------------------------------------------------
// Number check (final audit AI-03). A number in an AI answer is "verified" only if a stored fact has the same figure
// of the same kind: a percentage must match a percentage, a count must match a count of the same metric ("28 leads"
// is not backed by "last 28 days"), and money, rates (500/month) and multipliers (3x) must appear as such in a fact.
// Spelled-out figures ("forty percent", "a hundred", "double your traffic") never appear in facts, so they are flagged.

const SMALL = 'one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen';
const TENS = 'twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety';
const SPELLED = [
  new RegExp(`\\b(?:(?:${TENS})(?:[\\s-](?:${SMALL}))?|${SMALL}|a hundred|one hundred|hundred)\\s+(?:percent|per cent)\\b`, 'gi'),
  new RegExp(`\\b(?:(?:${TENS})|${SMALL})[\\s-](?:times|fold)\\b`, 'gi'),
  new RegExp(`\\b(?:a|an|one|a few|${SMALL}|${TENS})\\s+(?:hundred|thousand|million|billion|lakh|crore)s?\\b`, 'gi'),
  new RegExp(`\\b(?:hundreds|thousands|millions)\\s+of\\b`, 'gi'),
  new RegExp(`\\b(?:${TENS})(?:[\\s-](?:${SMALL}))?\\b`, 'gi'),
  /\b(?:double|doubling|triple|tripling|quadruple|twice|halve|halving)\b(?:\s+\w+){0,2}?\s+(?:traffic|clicks|impressions|visits|visitors|leads|sessions|ctr|conversions|rankings?|views|revenue|sales)\b/gi,
];

// Metric words, grouped so synonyms compare equal.
const METRIC = {
  click: 'clicks', clicks: 'clicks', impression: 'impressions', impressions: 'impressions',
  lead: 'leads', leads: 'leads', conversion: 'leads', conversions: 'leads', enquiries: 'leads', inquiries: 'leads',
  session: 'sessions', sessions: 'sessions', visit: 'sessions', visits: 'sessions', visitor: 'sessions', visitors: 'sessions', users: 'sessions', user: 'sessions',
  position: 'position', positions: 'position', rank: 'position', ranks: 'position', ranking: 'position', ranked: 'position', pos: 'position',
  day: 'days', days: 'days', week: 'weeks', weeks: 'weeks', month: 'months', months: 'months',
  page: 'pages', pages: 'pages', url: 'pages', urls: 'pages', searches: 'searches', queries: 'searches',
  view: 'views', views: 'views', pageviews: 'views', word: 'words', words: 'words', link: 'links', links: 'links', backlinks: 'links',
  issue: 'issues', issues: 'issues', error: 'issues', errors: 'issues', ctr: 'ctr', characters: 'chars', chars: 'chars',
};
const FILLER = new Set(['more', 'extra', 'additional', 'new', 'fewer', 'less', 'total', 'organic', 'monthly', 'of', 'the', 'a', 'google', 'search',
  'console', 'avg', 'average', 'unique', 'from', 'only', 'about', 'around', 'roughly', 'approximately', 'nearly', 'over', 'under', 'at', 'is', 'in', 'with', 'and']);

const NUMBER = String.raw`\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?`;
const TOKEN = new RegExp(String.raw`(?<![\w.\-/])(₹|\$|€|£|rs\.?\s?|inr\s?|usd\s?)?(${NUMBER})`
  + String.raw`(\s?%|\s?(?:percent|per cent)\b|\s?(?:x|×)(?![a-z0-9])|\s?times\b|\s?-?fold\b|\s?(?:k|m|mn|bn)(?![a-z0-9])|\s(?:thousand|million|billion|lakh|crore)\b)?`
  + String.raw`(\s?(?:\/|per\s)(?:month|mo|day|week|wk|year|yr)\b)?`, 'gi');

// Normalises unicode dashes, removes URLs, paths and ISO dates, and turns "5–20" ranges into "5 to 20".
const prepare = (t) => String(t || '')
  .replace(/[\u2010-\u2015\u2212]/g, '-').replace(/[\u00a0\u202f]/g, ' ')
  .replace(/https?:\/\/\S+/g, ' ').replace(/(^|[\s(])\/[^\s,;:)]*/g, '$1 ')
  .replace(/\b\d{4}-\d{2}-\d{2}\b/g, ' ')
  .replace(/(\d)\s*-\s*(\d)/g, '$1 to $2');

const words = (s) => s.toLowerCase().replace(/[^a-z0-9%\s]/g, ' ').split(/\s+/).filter(Boolean);
function metricNear(text, start, end) {
  const after = text.slice(end).split(/[,;:()[\]\n]|\.\s|\s[-–]\s/)[0];
  for (const w of words(after).slice(0, 4)) { if (METRIC[w]) return METRIC[w]; if (!FILLER.has(w)) break; }
  const before = text.slice(0, start).split(/[,;:()[\]\n]|\.\s|\s[-–]\s/).pop();
  for (const w of words(before).reverse().slice(0, 3)) { if (METRIC[w]) return METRIC[w]; if (!FILLER.has(w) && w !== 'of') break; }
  return null;
}

const SCALE = { k: 1e3, thousand: 1e3, m: 1e6, mn: 1e6, million: 1e6, bn: 1e9, billion: 1e9, lakh: 1e5, crore: 1e7 };
// Tokens with kind: money | percent | mult | rate | count (scaled counts like "5k" are approximate).
function tokens(text) {
  const out = [];
  for (const m of text.matchAll(TOKEN)) {
    const [raw, cur, num, unitRaw, rateRaw] = m;
    const unit = (unitRaw || '').trim().toLowerCase();
    let value = Number(num.replace(/,/g, ''));
    let kind = 'count', approx = false;
    if (cur) kind = 'money';
    else if (rateRaw) kind = 'rate';
    else if (unit === '%' || unit === 'percent' || unit === 'per cent') kind = 'percent';
    else if (/^(x|×|times|-?fold)$/.test(unit)) kind = 'mult';
    if (SCALE[unit]) { value *= SCALE[unit]; approx = true; }
    out.push({ raw: raw.trim(), value, kind, approx, unit: Boolean(cur || unit || rateRaw), rate: (rateRaw || '').replace(/\W/g, '').replace(/^per/, ''),
      metric: kind === 'count' || kind === 'rate' ? metricNear(text, m.index, m.index + raw.length) : null, start: m.index, end: m.index + raw.length });
  }
  return out;
}

const factQueries = (facts) => new Set(facts.flatMap((f) => [...String(f.text).matchAll(/"([^"]+)"/g)].map((m) => m[1].toLowerCase().trim())));
const quoteSpans = (text) => [...text.matchAll(/"([^"\n]{1,200})"|“([^”\n]{1,200})”/g)].map((m) => ({ start: m.index, end: m.index + m[0].length, inner: (m[1] ?? m[2]).toLowerCase().trim() }));

function knownTokens(facts) { return facts.flatMap((f) => tokens(prepare(f.text))); }

function isKnown(t, known) {
  const same = (a, b) => Math.abs(a - b) < 1e-9;
  if (t.kind === 'count') {
    return known.some((k) => k.kind === 'count' && (t.approx ? Math.abs(k.value - t.value) <= 0.05 * t.value : same(k.value, t.value))
      && (!t.metric || !k.metric || k.metric === t.metric));
  }
  return known.some((k) => k.kind === t.kind && same(k.value, t.value) && (t.kind !== 'rate' || k.rate === t.rate));
}

// Numbers in AI text that no stored fact supports (e.g. invented "+40% clicks"). Small bare counts under 10
// ("3 pages"), years and numbers inside quoted searches are ignored; a figure with a unit (40%, 3x, 5k, $5) never is.
export function unverifiedNumbers(texts, facts) {
  const known = knownTokens(facts);
  const queries = factQueries(facts);
  const out = new Set();
  for (const t0 of texts) {
    const text = prepare(t0);
    const quotes = quoteSpans(text);
    const taken = [];
    for (const t of tokens(text)) {
      const q = quotes.find((s) => t.start >= s.start && t.end <= s.end);
      if (q && (queries.has(q.inner) || !t.unit)) continue; // a real search term, or a bare number inside a quoted name
      if (t.kind === 'count' && !t.unit && t.value < 10) continue;
      if (t.kind === 'count' && !t.unit && Number.isInteger(t.value) && t.value >= 1900 && t.value <= 2099) continue; // years
      taken.push([t.start, t.end]);
      if (!isKnown(t, known)) out.add(t.raw);
    }
    for (const re of SPELLED) {
      for (const m of text.matchAll(re)) {
        const s = m.index, e = s + m[0].length;
        if (taken.some(([a, b]) => s < b && e > a)) continue;
        if (quotes.some((q) => s >= q.start && e <= q.end && queries.has(q.inner))) continue;
        taken.push([s, e]);
        out.add(m[0].trim());
      }
    }
  }
  return [...out];
}

// Figures quoted for a search term that belong to another term (final audit AI-08: the chat gave "devops job support"
// the figures of "it job support"). For each quoted term followed by impressions/clicks/position in the same clause,
// the figures must match a stored fact about that exact term.
export function misattributedFigures(text0, facts) {
  const text = prepare(text0);
  const byTerm = new Map();
  for (const f of facts) {
    for (const m of String(f.text).matchAll(/"([^"]+)"([^"]*)/g)) {
      const term = m[1].toLowerCase().trim();
      const seg = m[2];
      const vals = {};
      for (const t of tokens(prepare(seg))) if (t.kind === 'count' && ['impressions', 'clicks', 'position'].includes(t.metric)) (vals[t.metric] ||= []).push(t.value);
      byTerm.set(term, [...(byTerm.get(term) || []), vals]);
    }
  }
  const out = [];
  const quotes = quoteSpans(text);
  quotes.forEach((q, i) => {
    if (!/[a-z]/.test(q.inner) || q.inner.length > 80) return;
    const next = quotes[i + 1]?.start ?? text.length;
    let seg = text.slice(q.end, next);
    const stop = seg.search(/\n|;|\.\s|\.$/);
    if (stop >= 0) seg = seg.slice(0, stop);
    seg = seg.slice(0, 160);
    if (/respectively/i.test(seg)) return;
    const said = tokens(seg).filter((t) => t.kind === 'count' && ['impressions', 'clicks', 'position'].includes(t.metric));
    if (!said.length) return;
    const stored = byTerm.get(q.inner);
    if (!stored) {
      out.push({ term: q.inner, detail: `figures given for "${q.inner}", but no stored fact has figures for this search` });
      return;
    }
    for (const t of said) {
      const options = stored.flatMap((v) => v[t.metric] || []);
      if (!options.length) continue;
      const tol = t.metric === 'position' ? 0.051 : 1e-9;
      if (!options.some((v) => Math.abs(v - t.value) < tol)) {
        out.push({ term: q.inner, metric: t.metric, said: t.value, stored: options, detail: `"${q.inner}": ${t.metric === 'position' ? `position ${t.value}` : plural(t.value, t.metric)} does not match the stored ${options.join(' or ')}` });
      }
    }
  });
  return out;
}

// Trend words ("losing rankings", "declined") used when no fact gives a previous period (AI-08). Sentences that say
// the trend cannot be judged ("can't tell whether ... declined") are not flagged.
const TREND = /\b(losing|lost|declin\w*|drop(?:ped|ping|s)?|fell|falling|decreas\w*|gain(?:ed|ing)|grew|growing|grown|increas\w*|ris(?:e|en|ing)|rose|improv\w*|worsen\w*)\b/i;
const NEGATED = /\b(can'?t|cannot|can not|no (?:comparable|previous|prior|earlier)|without|not possible|unable|impossible|whether)\b|can’t/i;
export function trendClaims(text, facts) {
  if (!facts.some((f) => f.text === NO_COMPARISON)) return [];
  const out = [];
  for (const sentence of String(text || '').split(/(?<=[.!?])\s+|\n+/)) {
    const m = sentence.match(TREND);
    if (m && !NEGATED.test(sentence)) out.push(sentence.trim().slice(0, 160));
  }
  return out.slice(0, 5);
}

// Every check for a free-text chat answer, shown next to the answer as warnings.
export function checkAnswer(text, facts) {
  return { unverified_numbers: unverifiedNumbers([text], facts), misattributed: misattributedFigures(text, facts), trend_claims: trendClaims(text, facts) };
}
