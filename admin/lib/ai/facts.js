// Phase 7: the numbered facts an AI recommendation must cite. Every fact is built from stored data (Search Console,
// Analytics, URL Inspection, own crawler, Bing, competitor sitemaps) with its source, so each recommendation can be
// traced back to real figures. A section whose data is missing or fails says so instead of being left out silently.
import { plural } from '../text.js';
import { db } from '../db.js';
import { indexing, search, traffic } from '../queries.js';
import { trafficMore } from '../trafficMore.js';
import { contentIdeas, contentInventory } from '../content.js';
import { keywordGroups } from '../keywords.js';
import { bingOverview } from '../bingData.js';
import { bingConfigured } from '../sources/bing.js';

const pathOf = (u) => { try { return new URL(u).pathname || '/'; } catch { return u; } };
const r1 = (v) => (v == null ? 'n/a' : Number(v).toFixed(1));
const pc = (v) => (v == null ? 'n/a' : `${(v * 100).toFixed(1)}%`);
const prev = (v) => (v == null ? '' : ` (previous period ${v})`);

export async function buildFacts() {
  const facts = [];
  const add = (source, text) => { facts.push({ id: `F${facts.length + 1}`, source, text }); };
  const section = async (source, fn) => {
    try { await fn(); } catch (e) { add(source, `Data unavailable: ${String(e.message).slice(0, 120)}`); }
  };

  await section('Search Console', async () => {
    const s = await search(28);
    if (s.empty) return add('Search Console', 'No Search Console data synced yet.');
    const c = s.current, p = s.previous;
    add('Search Console', `Last 28 days (${s.window.start} to ${s.window.end}): ${plural(c.clicks, 'clicks')}${prev(p.clicks)}, ${plural(c.impressions, 'impressions')}${prev(p.impressions)}, CTR ${pc(c.ctr)}, average position ${r1(c.position)}${prev(p.position == null ? null : r1(p.position))}.${s.window.comparable ? '' : ' No full previous period to compare with.'}`);
    for (const pg of s.pages.filter((x) => x.impressions).sort((a, b) => b.impressions - a.impressions).slice(0, 15)) {
      add('Search Console', `Page ${pathOf(pg.key)}: ${plural(pg.impressions, 'impressions')}${prev(pg.prev_impressions)}, ${plural(pg.clicks ?? 0, 'clicks')}, CTR ${pc(pg.ctr)}, position ${r1(pg.position)}.`);
    }
    for (const q of s.queries.filter((x) => x.position >= 5 && x.position <= 20 && x.impressions >= 10).slice(0, 15)) {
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
      add('Content checks', `Page ${p.path} (${p.impressions ?? 'no'} impressions): fails ${p.checks.filter((c) => c.ok === false).map((c) => `${c.label.toLowerCase()} (${c.detail})`).join('; ')}.`);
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

// Numbers in a recommendation's text that appear in none of the facts (e.g. invented "+40% clicks"). Numbers inside
// paths or searches are ignored, and so are small numbers under 10 ("3 pages").
export function unverifiedNumbers(texts, facts) {
  const norm = (n) => n.replace(/,/g, '').replace(/\.0+(?=%|$)/, '');
  // A comma belongs to a number only as a thousands separator ("1,200"), not as punctuation ("position 30, so").
  const NUM = /\d{1,3}(?:,\d{3})+(?:\.\d+)?%?|\d+(?:\.\d+)?%?/g;
  const known = new Set(facts.flatMap((f) => (f.text.match(NUM) || []).map(norm)));
  const out = new Set();
  for (const t of texts) {
    const clean = String(t || '').replace(/\S*\/\S*/g, ' ').replace(/"[^"]*"/g, ' ');
    for (const m of clean.match(NUM) || []) {
      const n = norm(m);
      if (!n.endsWith('%') && Number(n) < 10) continue;
      if (/^(19|20)\d\d$/.test(n)) continue; // years
      if (!known.has(n)) out.add(m);
    }
  }
  return [...out];
}
