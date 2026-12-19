// The four AI tasks. Each builds its prompt from data already stored by the dashboard (or the public page itself),
// so the model only reasons over real figures. Numbers shown in the UI are recomputed from that data, not taken
// from the model's text.
import { plural } from '../text.js';
import { search } from '../queries.js';
import { SITE, sitemapUrls } from '../sources/inspection.js';
import crypto from 'node:crypto';
import { complete } from './gateway.js';
import { buildFacts, unverifiedNumbers } from './facts.js';

const RULES = `You are an SEO analyst for ${SITE} (CloudOpsDesk: IT job support, training and assignment help).
Rules:
- Use only the data given below. Never invent search volumes, keyword difficulty, rankings, traffic, competitors or statistics.
- If the data is not enough to support a point, say so instead of guessing.
- Never suggest fake reviews, invented testimonials, made-up credentials or misleading claims.
- Be specific: name the page or search and the figure that supports each point.`;

const pathOf = (u) => { try { return new URL(u).pathname; } catch { return u; } };
const r1 = (v) => (v == null ? 'n/a' : Number(v).toFixed(1));

// Extracts the first JSON object from a model answer (models sometimes wrap it in fences or prose).
export function parseJson(text) {
  const a = text.indexOf('{'), b = text.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  try { return JSON.parse(text.slice(a, b + 1)); } catch { return null; }
}

const meta = (r) => ({ provider: r.provider, model: r.model, cached: r.cached, createdAt: r.createdAt, attempts: r.attempts });

// Phase 7: recommendations must cite numbered facts built from stored data. The server keeps only recommendations
// whose citations exist, attaches the real fact text as the evidence (the model's wording is never shown as
// evidence), and flags any number in the advice that appears in none of the facts.
const PRIORITIES = ['high', 'medium', 'low'];
const CATEGORIES = ['indexing', 'technical', 'content', 'keywords', 'ctr', 'conversion', 'links', 'other'];
const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : v == null ? '' : String(JSON.stringify(v)).slice(0, max));

export function checkRecommendations(list, facts) {
  const byId = new Map(facts.map((f) => [f.id, f]));
  const kept = [];
  let dropped = 0;
  for (const x of Array.isArray(list) ? list : []) {
    if (!x || typeof x !== 'object') { dropped++; continue; }
    const ids = [...new Set((Array.isArray(x.evidence_ids) ? x.evidence_ids : []).map((v) => String(v).trim().toUpperCase()))].filter((id) => byId.has(id));
    const title = str(x.title, 200);
    if (!title || !ids.length) { dropped++; continue; }
    const rec = {
      title, priority: PRIORITIES.includes(x.priority) ? x.priority : 'medium',
      category: CATEGORIES.includes(x.category) ? x.category : 'other',
      explanation: str(x.explanation, 1000), action: str(x.action, 1000), expected_benefit: str(x.expected_benefit, 600),
      evidence: ids.map((id) => byId.get(id)),
    };
    rec.unverified_numbers = unverifiedNumbers([rec.title, rec.explanation, rec.action, rec.expected_benefit], facts);
    rec.key = `ai:${crypto.createHash('sha256').update(`${rec.title}\n${rec.action}`).digest('hex').slice(0, 16)}`;
    kept.push(rec);
  }
  return { recommendations: kept.slice(0, 10), dropped };
}

export async function recommendations({ force }) {
  const facts = await buildFacts();
  const r = await complete({ task: 'recommendations', force, messages: [
    { role: 'system', content: `${RULES}
- Every recommendation must cite the fact IDs (F1, F2, ...) it is based on in "evidence_ids". A recommendation without facts behind it must be left out.
- Do not predict numbers (no "+30% traffic"). Describe the expected benefit in words.
- Never suggest automatically publishing changes, buying links, or requesting indexing through unofficial APIs.` },
    { role: 'user', content: `Facts (ID [source] fact):\n${facts.map((f) => `${f.id} [${f.source}] ${f.text}`).join('\n')}\n\nGive up to 8 prioritised SEO recommendations based only on these facts. Answer with JSON only:\n{"recommendations":[{"title":"...","priority":"high|medium|low","category":"${CATEGORIES.join('|')}","evidence_ids":["F1"],"explanation":"why this matters, using the cited facts","action":"what to change, on which page","expected_benefit":"what should improve (no invented numbers)"}]}` },
  ] });
  const j = parseJson(r.content);
  if (!Array.isArray(j?.recommendations)) return { ...meta(r), recommendations: null, raw: r.content, facts: facts.length };
  const checked = checkRecommendations(j.recommendations, facts);
  return { ...meta(r), ...checked, facts: facts.length };
}

export async function keywords({ force }) {
  const s = await search(90);
  if (s.empty) return { empty: true };
  const qs = s.queries.filter((q) => q.impressions > 0).slice(0, 200);
  const r = await complete({ task: 'keywords', force, messages: [
    { role: 'system', content: RULES },
    { role: 'user', content: `Real Google searches that showed ${SITE} in the last 90 days (search | impressions | clicks | position):\n${qs.map((q) => `${q.key} | ${q.impressions} | ${q.clicks} | ${r1(q.position)}`).join('\n')}\n\nSite pages: ${s.pages.slice(0, 60).map((p) => pathOf(p.key)).join(', ')}\n\nGroup these searches into topics by search intent. Use the searches exactly as written; do not add new ones. For each topic, name the existing page that should rank for it (or "new page needed"), and say why. Answer with JSON only:\n{"groups":[{"topic":"...","intent":"informational|commercial|navigational","queries":["..."],"target_page":"/path or new page needed","note":"..."}]}` },
  ] });
  const j = parseJson(r.content);
  const byKey = new Map(qs.map((q) => [q.key.toLowerCase(), q]));
  const groups = Array.isArray(j?.groups) ? j.groups.map((g) => {
    // Keep only searches that really exist in the data and recompute totals from it.
    const asked = Array.isArray(g?.queries) ? g.queries : [];
    const real = [...new Set(asked.map((q) => String(q).toLowerCase()))].map((q) => byKey.get(q)).filter(Boolean);
    const imp = real.reduce((a, q) => a + q.impressions, 0);
    const str = (v) => (v == null || v === '' ? null : typeof v === 'string' ? v : JSON.stringify(v));
    return { topic: str(g.topic) || '', intent: str(g.intent), target_page: str(g.target_page), note: str(g.note),
      queries: real.map((q) => ({ query: q.key, impressions: q.impressions, clicks: q.clicks, position: q.position })),
      impressions: imp, clicks: real.reduce((a, q) => a + (q.clicks || 0), 0),
      dropped: asked.length - real.length };
  }).filter((g) => g.queries.length).sort((a, b) => b.impressions - a.impressions) : null;
  return { ...meta(r), groups, raw: groups ? null : r.content, period: s.window };
}

function extract(html) {
  const one = (re) => (html.match(re)?.[1] || '').replace(/\s+/g, ' ').trim();
  const all = (re) => [...html.matchAll(re)].map((m) => m[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()).filter(Boolean);
  const body = html.replace(/<(script|style|noscript|svg)[\s\S]*?<\/\1>/gi, ' ').replace(/<(nav|footer|header)[\s\S]*?<\/\1>/gi, ' ');
  const text = body.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  return {
    title: one(/<title[^>]*>([\s\S]*?)<\/title>/i),
    description: one(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i) || one(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i),
    canonical: one(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']*)["']/i),
    h1: all(/<h1[^>]*>([\s\S]*?)<\/h1>/gi), h2: all(/<h2[^>]*>([\s\S]*?)<\/h2>/gi).slice(0, 30),
    words: text ? text.split(' ').length : 0, text: text.slice(0, 6000),
  };
}

export async function content({ url, force }) {
  const urls = await sitemapUrls();
  if (typeof url !== 'string' || !urls.includes(url)) throw Object.assign(new Error('Pick a page from the sitemap.'), { status: 400 });
  // No redirects followed: only the sitemap URL itself is fetched (audit COD-006).
  const res = await fetch(url, { redirect: 'manual', headers: { 'user-agent': 'cloudopsdesk-admin/1.0' }, signal: AbortSignal.timeout(10_000) });
  if (res.status >= 300 && res.status < 400) throw Object.assign(new Error('The page redirects. Fix the sitemap entry first.'), { status: 502 });
  if (!res.ok) throw Object.assign(new Error(`The page returned HTTP ${res.status}.`), { status: 502 });
  const page = extract((await res.text()).slice(0, 2_000_000));
  const s = await search(28);
  const row = s.empty ? null : s.pages.find((p) => p.key === url || p.key === `${url}/`);
  const stats = row ? `Search Console, last 28 days: ${plural(row.impressions ?? 0, 'impressions')} (previous ${row.prev_impressions ?? 0}), ${plural(row.clicks ?? 0, 'clicks')}, average position ${r1(row.position)}.` : 'Search Console: no data for this page in the last 28 days.';
  const r = await complete({ task: 'content', force, messages: [
    { role: 'system', content: RULES },
    { role: 'user', content: `Page: ${url}\nTitle (${page.title.length} chars): ${page.title}\nMeta description (${page.description.length} chars): ${page.description || '(none)'}\nCanonical: ${page.canonical || '(none)'}\nH1: ${page.h1.join(' / ') || '(none)'}\nH2: ${page.h2.join(' / ') || '(none)'}\nWord count: ${page.words}\n${stats}\n\nVisible text (truncated):\n${page.text}\n\nReview this page for SEO and clarity. Answer with JSON only:\n{"summary":"2 sentences","title_suggestion":"max 60 characters","meta_description_suggestion":"max 155 characters","issues":[{"issue":"...","evidence":"quote or figure from above","fix":"..."}],"missing_topics":["subtopics a visitor searching for this would expect but the text does not cover"]}` },
  ] });
  const j = parseJson(r.content);
  return { ...meta(r), url, page: { title: page.title, description: page.description, canonical: page.canonical, h1: page.h1, h2: page.h2, words: page.words }, stats: row || null, analysis: j, raw: j ? null : r.content };
}

export async function chatbot({ messages, force }) {
  const clean = (Array.isArray(messages) ? messages : []).slice(-10)
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }));
  if (!clean.length || clean[clean.length - 1].role !== 'user') throw Object.assign(new Error('Ask a question.'), { status: 400 });
  const facts = await buildFacts();
  const r = await complete({ task: 'chatbot', force, messages: [
    { role: 'system', content: `${RULES}\nAnswer briefly in plain text (no tables), and name the source of each figure you use. The site's stored data:\n${facts.map((f) => `[${f.source}] ${f.text}`).join('\n')}` },
    ...clean,
  ] });
  return { ...meta(r), answer: r.content };
}

export const RUNNERS = { recommendations, keywords, content, chatbot };
