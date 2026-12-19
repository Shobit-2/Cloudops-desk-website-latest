// Phase 4: tasks, content inventory, content calendar and content ideas.
// Everything here is computed from stored, real data (Search Console, Analytics, URL Inspection, own crawler).
// Nothing is published or changed on the website: suggestions become tasks or calendar items for a person to act on.
import { plural } from './text.js';
import { db, ensureSchema } from './db.js';
import { addDays, today } from './dates.js';
import { OPP, opportunities, window } from './queries.js';
import { RULES } from './sources/crawl.js';
import { OPERATOR } from './keywords.js';

export const TASK_STATUSES = ['backlog', 'todo', 'in_progress', 'done'];
export const PRIORITIES = ['high', 'medium', 'low'];
export const CONTENT_STATUSES = ['idea', 'planned', 'writing', 'review', 'published', 'optimize'];

const pathOf = (u) => { try { const p = new URL(u).pathname.replace(/\/+$/, ''); return p || '/'; } catch { return u; } };
const list = (urls, max = 10) => urls.slice(0, max).map(pathOf).join(', ') + (urls.length > max ? ` and ${urls.length - max} more` : '');

// ---------- Automatic tasks ----------
// Only stable findings become tasks automatically:
// - technical audit: one task per rule with open errors or warnings (notices are left on the audit page);
// - indexing: one task per page Google reports as not indexed (latest successful check).
// A task whose finding disappears is closed (auto_closed); if the finding returns, that task is reopened.
// A task closed by hand stays closed; the task list shows when its finding is still in the data.
export async function syncTasks() {
  await ensureSchema();
  const sql = db();
  const issues = await sql`SELECT rule, severity, url FROM audit_issues WHERE status = 'open' AND severity IN ('error', 'warning')`;
  const byRule = new Map();
  for (const i of issues) { const r = byRule.get(i.rule) || { severity: i.severity, urls: [] }; r.urls.push(i.url); byRule.set(i.rule, r); }
  const notIndexed = await sql`SELECT DISTINCT ON (url) url, verdict, coverage FROM url_inspections WHERE error IS NULL ORDER BY url, checked_at DESC`;

  const findings = [];
  for (const [rule, r] of byRule) {
    const meta = RULES[rule] || { title: rule, fix: '' };
    findings.push({
      origin_key: `audit:${rule}`, source: 'audit', priority: r.severity === 'error' ? 'high' : 'medium',
      title: `${meta.title} (${r.urls.length} page${r.urls.length > 1 ? 's' : ''})`,
      detail: `${meta.fix}\nPages: ${list(r.urls)}.\nFound by the site crawler; see Technical audit.`,
      url: r.urls.length === 1 ? r.urls[0] : null,
    });
  }
  for (const u of notIndexed.filter((x) => x.verdict && x.verdict !== 'PASS')) {
    findings.push({
      origin_key: `index:${u.url}`, source: 'indexing', priority: 'high',
      title: `Get ${pathOf(u.url)} indexed`,
      detail: `Google says: ${u.coverage || u.verdict}.\nCheck the page on the Indexing page (status code, noindex, canonical), fix what blocks it, then use "Request indexing" in Search Console.`,
      url: u.url,
    });
  }

  let created = 0, closed = 0, reopened = 0;
  await sql.begin(async (tx) => {
    const keys = findings.map((f) => f.origin_key);
    const before = new Map((await tx`SELECT origin_key, auto_closed FROM tasks WHERE origin_key = ANY(${keys}::text[])`).map((r) => [r.origin_key, r]));
    for (const f of findings) {
      const [r] = await tx`INSERT INTO tasks ${tx({ ...f, status: 'backlog', finding_open: true })}
        ON CONFLICT (origin_key) DO UPDATE SET title = EXCLUDED.title, detail = EXCLUDED.detail, url = EXCLUDED.url, finding_open = true, updated_at = now(),
          status = CASE WHEN tasks.auto_closed THEN 'backlog' ELSE tasks.status END,
          completed_at = CASE WHEN tasks.auto_closed THEN NULL ELSE tasks.completed_at END,
          auto_closed = false
        RETURNING id`;
      if (!r) continue;
      const was = before.get(f.origin_key);
      if (!was) created++; else if (was.auto_closed) reopened++;
    }
    // Findings no longer in the data: close open automatic tasks; mark closed ones as resolved.
    const gone = await tx`UPDATE tasks SET finding_open = false, updated_at = now(),
        auto_closed = (status <> 'done') OR auto_closed,
        completed_at = CASE WHEN status <> 'done' THEN now() ELSE completed_at END,
        status = 'done'
      WHERE source IN ('audit', 'indexing') AND finding_open IS NOT FALSE AND NOT (origin_key = ANY(${keys}::text[]))
      RETURNING id`;
    closed = gone.length;
  });
  return { rows: findings.length, detail: `${plural(findings.length, 'findings')}: ${created} new tasks, ${closed} closed (finding gone)${reopened ? `, ${reopened} reopened` : ''}` };
}

export async function taskList() {
  await ensureSchema();
  const sql = db();
  const tasks = await sql`SELECT id, title, detail, url, status, priority, due_date::text, source, origin_key, finding_open, auto_closed,
      created_at, updated_at, completed_at FROM tasks
    WHERE status <> 'done' OR completed_at > now() - interval '90 days' OR completed_at IS NULL
    ORDER BY (status = 'done'), CASE priority WHEN 'high' THEN 0 WHEN 'medium' THEN 1 ELSE 2 END, due_date NULLS LAST, id`;
  const t = today();
  const open = tasks.filter((x) => x.status !== 'done');
  return {
    tasks, today: t,
    counts: {
      open: open.length,
      overdue: open.filter((x) => x.due_date && x.due_date < t).length,
      dueWeek: open.filter((x) => x.due_date && x.due_date >= t && x.due_date <= addDays(t, 7)).length,
      done30: tasks.filter((x) => x.status === 'done' && x.completed_at && new Date(x.completed_at) > new Date(Date.now() - 30 * 864e5)).length,
    },
  };
}

// ---------- Content inventory ----------
// Two-letter terms count (AI, ML, BI, QA, CI); only common short words are left out (audit CR-12).
const STOP = new Set(['the', 'and', 'for', 'with', 'how', 'what', 'are', 'you', 'your', 'from', 'that', 'this', 'online', 'near', 'best', 'free',
  'in', 'on', 'to', 'of', 'is', 'it', 'at', 'by', 'or', 'an', 'as', 'be', 'do', 'my', 'me', 'we', 'vs', 'if', 'so', 'no', 'up']);
export const QUERY_MIN_IMPR = 10;
// Light plural stemming, applied to search and title alike: "certifications" matches "certification".
const stem = (w) => (w.length > 4 && w.endsWith('ies') ? `${w.slice(0, -3)}y` : w.endsWith('sses') ? w.slice(0, -2)
  : w.length > 3 && w.endsWith('s') && !/(ss|us|is)$/.test(w) ? w.slice(0, -1) : w);
export const words = (s) => (s || '').toLowerCase().split(/[^a-z0-9+#]+/).filter((w) => w.length >= 2 && !STOP.has(w)).map(stem);

// One row per sitemap page with real figures for the last 28 days and pass/fail checks. A check is null when the
// data it needs is missing (never counted as passed or failed).
export async function contentInventory(days = 28) {
  await ensureSchema();
  const sql = db();
  const [gw, aw] = await Promise.all([window('gsc_page_daily', days), window('ga_page_daily', days)]);
  const [pages, gsc, topQ, ga, idx, issues] = await Promise.all([
    sql`SELECT url, status, title, description, h1_count, words, inlinks, content_inlinks, images, images_no_alt, schema_types, checked_at FROM crawl_pages WHERE in_sitemap ORDER BY url`,
    gw ? sql`SELECT page, sum(clicks)::int AS clicks, sum(impressions)::int AS impressions, sum(position * impressions) / nullif(sum(impressions), 0) AS position
      FROM gsc_page_daily WHERE date BETWEEN ${gw.start} AND ${gw.end} GROUP BY 1` : [],
    // Searches using operators (intitle:, site:, quotes, -word) are research queries, not what visitors look for. The
    // rule is the same regex as keywords.js, sent as a parameter: written inside the SQL template, "\s" lost its
    // backslash and became "s" (audit DA-05).
    gw ? sql`SELECT page, query, sum(impressions)::int AS impr FROM gsc_page_query_daily
      WHERE date BETWEEN ${gw.start} AND ${gw.end} AND query !~ ${OPERATOR.source} GROUP BY 1, 2` : [],
    aw ? sql`SELECT page, sum(views)::int AS views, sum(leads)::int AS leads FROM ga_page_daily WHERE date BETWEEN ${aw.start} AND ${aw.end} GROUP BY 1` : [],
    sql`SELECT DISTINCT ON (url) url, verdict, coverage, checked_at FROM url_inspections WHERE error IS NULL ORDER BY url, checked_at DESC`,
    sql`SELECT url, count(*)::int AS n FROM audit_issues WHERE status = 'open' GROUP BY 1`,
  ]);
  // URL variants of one page (http/https, trailing slash) share a path: their figures are added up, not overwritten.
  const keyOf = (v) => (String(v).startsWith('http') ? pathOf(v) : (String(v).replace(/\/+$/, '') || '/'));
  // URL Inspection of several variants of one page: the most recent check is kept, not whichever sorts last.
  const byPath = (rows, key) => { const m = new Map(); for (const r of rows) { const k = keyOf(r[key]), o = m.get(k); if (!o || r.checked_at > o.checked_at) m.set(k, r); } return m; };
  const g = new Map();
  for (const r of gsc) {
    const k = keyOf(r.page), cur = g.get(k) || { clicks: 0, impressions: 0, wpos: 0, pimpr: 0 };
    cur.clicks += r.clicks; cur.impressions += r.impressions;
    if (r.position != null) { cur.wpos += Number(r.position) * r.impressions; cur.pimpr += r.impressions; }
    g.set(k, cur);
  }
  for (const v of g.values()) v.position = v.pimpr ? v.wpos / v.pimpr : null;
  const qsum = new Map();
  for (const r of topQ) { const k = `${keyOf(r.page)}\n${r.query}`; qsum.set(k, (qsum.get(k) || 0) + r.impr); }
  const q = new Map();
  for (const [k, impr] of qsum) {
    const [path, query] = k.split('\n'); const best = q.get(path);
    if (!best || impr > best.impr || (impr === best.impr && query < best.query)) q.set(path, { query, impr });
  }
  const a = new Map();
  for (const r of ga) { const k = keyOf(r.page), cur = a.get(k) || { views: 0, leads: 0 }; cur.views += r.views; cur.leads += r.leads; a.set(k, cur); }
  const ix = byPath(idx, 'url'), is = new Map();
  for (const r of issues) { const k = keyOf(r.url); is.set(k, { n: (is.get(k)?.n || 0) + r.n }); }
  const rows = pages.map((p) => {
    const path = pathOf(p.url);
    const s = g.get(path), top = q.get(path), v = a.get(path), ins = ix.get(path);
    const ok200 = p.status === 200;
    const checks = [
      { id: 'title', label: 'Title 30–60 characters', ok: ok200 ? Boolean(p.title) && p.title.length >= 30 && p.title.length <= 60 : null, detail: p.title ? `${p.title.length} characters` : 'missing' },
      { id: 'desc', label: 'Description 70–160 characters', ok: ok200 ? Boolean(p.description) && p.description.length >= 70 && p.description.length <= 160 : null, detail: p.description ? `${p.description.length} characters` : 'missing' },
      { id: 'h1', label: 'Exactly one H1', ok: ok200 ? p.h1_count === 1 : null, detail: `${p.h1_count ?? '?'} H1` },
      { id: 'words', label: '300+ words', ok: ok200 ? p.words >= 300 : null, detail: `${p.words ?? '?'} words` },
      { id: 'schema', label: 'Structured data', ok: ok200 ? (p.schema_types || []).length > 0 : null, detail: (p.schema_types || []).join(', ') || 'none' },
      { id: 'links', label: 'Linked from other pages\' content', ok: path === '/' ? true : p.content_inlinks == null ? null : p.content_inlinks > 0,
        detail: p.content_inlinks == null ? 'needs a full crawl' : `${plural(p.content_inlinks, 'links')} from other pages' content (${p.inlinks} counting menus and footer)` },
      { id: 'alt', label: 'Images have alt text', ok: ok200 ? (p.images_no_alt || 0) === 0 : null, detail: `${p.images_no_alt ?? 0} of ${p.images ?? 0} without alt` },
      { id: 'indexed', label: 'Indexed by Google', ok: ins ? ins.verdict === 'PASS' : null, detail: ins ? (ins.coverage || ins.verdict) : 'not inspected yet' },
      // Main search in title: most significant words of the page's top Search Console search appear in the title.
      // Judged only when the top search has enough impressions to mean something; one-off searches are noise.
      { id: 'query', label: 'Main search reflected in title', ok: top && top.impr >= QUERY_MIN_IMPR && ok200 && p.title ? (() => { const w = words(top.query); const t = new Set(words(p.title)); return w.length ? w.filter((x) => t.has(x)).length / w.length >= 0.6 : null; })() : null,
        detail: !top ? 'no Search Console searches yet' : `top search: "${top.query}" (${plural(top.impr, 'impressions')}${top.impr < QUERY_MIN_IMPR ? `, under ${QUERY_MIN_IMPR}: too few to judge` : ''})` },
    ];
    return {
      url: p.url, path, http_status: p.status, title: p.title, words: p.words, crawled_at: p.checked_at,
      // A source that covers the window and has no row for the page means 0; only a source with no data is null (DA-11).
      clicks: s ? s.clicks : gw ? 0 : null, impressions: s ? s.impressions : gw ? 0 : null, position: s?.position == null ? null : Number(s.position),
      top_query: top?.query || null, views: v ? v.views : aw ? 0 : null, leads: v ? v.leads : aw ? 0 : null,
      verdict: ins?.verdict || null, open_issues: is.get(path)?.n || 0,
      checks, failing: checks.filter((c) => c.ok === false).length,
    };
  });
  return { window: { gsc: gw, ga: aw }, pages: rows };
}

// ---------- Content ideas from real searches ----------
// Rules (stated on the page):
// - gap: a search with 10+ impressions in 90 days whose best page averages below position 20 (no page answers it well);
// - new: searches with impressions now and none in the previous 28 days (from the Opportunities finder);
// - refresh: pages whose impressions fell 30%+ against the previous 90 days ("optimization required").
export const IDEA_RULES = { gap: { days: 90, minImpr: 10, worseThan: 20 }, refreshDays: 90, newDays: 28, refreshMinImpr: OPP.change.minImpr, refreshPct: OPP.change.pct };

export async function contentIdeas() {
  await ensureSchema();
  const sql = db();
  const w = await window('gsc_query_daily', IDEA_RULES.gap.days);
  if (!w) return { empty: true };
  const [gapRows, o28, o90, used] = await Promise.all([
    sql`WITH q AS (SELECT query, sum(clicks)::int AS clicks, sum(impressions)::int AS impressions,
          sum(position * impressions) / nullif(sum(impressions), 0) AS position
        FROM gsc_query_daily WHERE date BETWEEN ${w.start} AND ${w.end} AND query !~ ${OPERATOR.source} GROUP BY 1 HAVING sum(impressions) >= ${IDEA_RULES.gap.minImpr}),
      best AS (SELECT DISTINCT ON (query) query, page, pos FROM (SELECT query, page, sum(position * impressions) / nullif(sum(impressions), 0) AS pos
        FROM gsc_page_query_daily WHERE date BETWEEN ${w.start} AND ${w.end} GROUP BY 1, 2) x ORDER BY query, pos NULLS LAST)
      SELECT q.*, best.page AS best_page, best.pos AS best_position FROM q LEFT JOIN best USING (query)
      WHERE coalesce(best.pos, q.position) > ${IDEA_RULES.gap.worseThan} ORDER BY q.impressions DESC LIMIT 200`,
    opportunities(IDEA_RULES.newDays),
    opportunities(IDEA_RULES.refreshDays),
    sql`SELECT origin_key FROM content_items WHERE origin_key IS NOT NULL UNION SELECT origin_key FROM tasks WHERE origin_key LIKE 'idea:%'`,
  ]);
  const taken = new Set(used.map((r) => r.origin_key));
  const mark = (r, key) => ({ ...r, origin_key: key, added: taken.has(key) });
  return {
    window: w, rules: IDEA_RULES,
    gaps: gapRows.map((r) => mark({ query: r.query, impressions: r.impressions, clicks: r.clicks, position: Number(r.position), best_page: r.best_page,
      best_position: r.best_position == null ? null : Number(r.best_position) }, `idea:gap:${r.query}`)),
    fresh: o28.empty || o28.fresh == null ? null : o28.fresh.map((r) => mark({ query: r.key, impressions: r.impressions, position: r.position == null ? null : Number(r.position) }, `idea:new:${r.key}`)),
    refresh: o90.empty || o90.declining?.pages == null ? null : o90.declining.pages.map((r) => mark({ page: r.key, impressions: r.impressions ?? 0, prev_impressions: r.prev_impressions,
      change: r.change, position: r.position == null ? null : Number(r.position) }, `idea:refresh:${r.key}`)),
    hasPrev28: !o28.empty && o28.hasPrev, hasPrev90: !o90.empty && o90.hasPrev,
  };
}

export async function calendar() {
  await ensureSchema();
  return { items: await db()`SELECT id, title, target_query, url, status, planned_date::text, notes, origin_key, created_at, updated_at FROM content_items ORDER BY planned_date NULLS LAST, id` };
}
