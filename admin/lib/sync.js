// Runs data sources and records every run in sync_runs (status, rows, error) for the Integrations page.
import { db, ensureSchema } from './db.js';
import { syncGsc, gscConfigured } from './sources/gsc.js';
import { syncGa, gaConfigured } from './sources/ga.js';
import { syncInspection, inspectionConfigured } from './sources/inspection.js';
import { syncDevto, devtoConfigured } from './sources/devto.js';
import { syncCrawl } from './sources/crawl.js';
import { syncPagespeed, pagespeedConfigured } from './sources/pagespeed.js';
import { syncTasks } from './content.js';
import { syncCompetitors } from './competitors.js';
import { syncBing, bingConfigured } from './sources/bing.js';
import { syncIndexnow } from './sources/indexnow.js';

export const SOURCES = {
  gsc: { name: 'Google Search Console', run: syncGsc, configured: gscConfigured },
  ga: { name: 'Google Analytics 4', run: syncGa, configured: gaConfigured },
  bing: { name: 'Bing Webmaster Tools', run: syncBing, configured: bingConfigured },
  inspection: { name: 'URL Inspection (index status)', run: syncInspection, configured: inspectionConfigured },
  devto: { name: 'dev.to', run: syncDevto, configured: devtoConfigured },
  crawl: { name: 'Site crawler (technical audit)', run: syncCrawl, configured: () => true },
  indexnow: { name: 'IndexNow (Bing and others)', run: syncIndexnow, configured: () => true },
  pagespeed: { name: 'PageSpeed Insights', run: syncPagespeed, configured: pagespeedConfigured },
  tasks: { name: 'Tasks from findings', run: syncTasks, configured: () => true },
  competitors: { name: 'Competitor sitemaps', run: syncCompetitors, configured: () => true },
};

// Two daily cron jobs share the 60 s function limit: data sources, then the audit an hour later.
const STALE_RUN_SEC = 120; // longer than the 60 s function limit

// dailyData is the 02:30 cron and dailyAudit the 03:30 one. URL Inspection and PageSpeed have their own cron jobs: a
// full inspection pass needs the whole time budget, and slow competitor sites used to leave PageSpeed no time (it was
// skipped on 21 Dec 2026). The manual "Sync all now" (data) and "Run audit now" (audit) still include them.
export const GROUPS = {
  data: ['gsc', 'ga', 'bing', 'devto', 'inspection'], dailyData: ['gsc', 'ga', 'bing', 'devto'], inspection: ['inspection'],
  audit: ['crawl', 'indexnow', 'tasks', 'competitors', 'pagespeed'], dailyAudit: ['crawl', 'indexnow', 'tasks', 'competitors'], pagespeed: ['pagespeed'],
}; // indexnow and tasks right after the crawl: they use its fresh pages and findings

// Claims a source for one run, atomically (audit COD-008 / SYNC-02): a transaction-scoped advisory lock per source
// serialises "is it running?" and the insert of the running row, so two callers can never both start it. The running
// row then marks the source as busy until it finishes (or is reaped after the function time limit).
// busyIf: other sources whose running row also blocks this claim (a single-URL check waits for the full run).
export async function claimRun(key, trigger, busyIf = []) {
  return db().begin(async (tx) => {
    await tx`SELECT pg_advisory_xact_lock(hashtext(${`sync_runs:${key}`}))`;
    if (busyIf.length) {
      const [other] = await tx`SELECT id FROM sync_runs WHERE source = ANY(${busyIf}) AND status = 'running'
        AND started_at >= now() - make_interval(secs => ${STALE_RUN_SEC}) LIMIT 1`;
      if (other) return null;
    }
    await tx`UPDATE sync_runs SET status = 'error', finished_at = now(), detail = 'Stopped: the function hit its time limit. The next run continues.'
      WHERE source = ${key} AND status = 'running' AND started_at < now() - make_interval(secs => ${STALE_RUN_SEC})`;
    const [busy] = await tx`SELECT id FROM sync_runs WHERE source = ${key} AND status = 'running' LIMIT 1`;
    if (busy) return null;
    const [{ id }] = await tx`INSERT INTO sync_runs (source, trigger) VALUES (${key}, ${trigger}) RETURNING id`;
    return id;
  });
}

// For on-demand single-page work (re-check one page, re-inspect one URL): holds the same per-source claim as a full
// sync while fn runs, then removes the marker row so it never counts as the source's last sync.
// Returns { busy: true } when a sync of that source is already running.
export async function withSourceLock(key, fn, busyIf = []) {
  await ensureSchema();
  const id = await claimRun(key, 'single', busyIf);
  if (!id) return { busy: true };
  try { return { busy: false, value: await fn() }; } finally { await db()`DELETE FROM sync_runs WHERE id = ${id}`; }
}

export async function runSource(key, trigger, deadline) {
  const src = Object.hasOwn(SOURCES, key) && SOURCES[key];
  if (!src) throw new Error(`Unknown source ${key}`);
  await ensureSchema();
  const sql = db();
  // A function killed at its time limit never records its end: close such runs so they don't show "running" forever
  // (audit COD-013). Then skip if this source is genuinely running elsewhere (cron + manual button, audit COD-008).
  await sql`UPDATE sync_runs SET status = 'error', finished_at = now(), detail = 'Stopped: the function hit its time limit. The next run continues.'
    WHERE status = 'running' AND started_at < now() - make_interval(secs => ${STALE_RUN_SEC})`;
  if (!src.configured()) {
    await sql`INSERT INTO sync_runs (source, trigger, status, finished_at, detail) VALUES (${key}, ${trigger}, 'skipped', now(), 'Not configured')`;
    return { source: key, status: 'skipped' };
  }
  const id = await claimRun(key, trigger);
  if (!id) return { source: key, status: 'skipped', detail: 'Already running (started by another sync).' };
  try {
    const r = await src.run({ deadline, trigger });
    // 'warning': the run finished but kept stored data it could not refresh (e.g. an empty answer for days that have
    // data) or stopped early; it is not reported as a plain success (audit SYNC-01).
    const status = r.warning ? 'warning' : 'ok';
    const detail = (r.warning ? `${r.warning}${r.detail ? ` · ${r.detail}` : ''}` : r.detail || null)?.slice(0, 1000) ?? null;
    await sql`UPDATE sync_runs SET status = ${status}, finished_at = now(), rows = ${r.rows}, detail = ${detail} WHERE id = ${id}`;
    return { source: key, ...r, status, detail };
  } catch (e) {
    const detail = `${e.kind === 'permission' ? '[permission] ' : ''}${e.message}`.slice(0, 500);
    await sql`UPDATE sync_runs SET status = 'error', finished_at = now(), detail = ${detail} WHERE id = ${id}`;
    return { source: key, status: 'error', detail };
  }
}

// Cron: every source in turn, within the function's time budget. Inspection goes last because it can use the remaining time.
export async function runAll(trigger, budgetMs = 50_000, keys = GROUPS.data) {
  const deadline = Date.now() + budgetMs;
  const out = [];
  let prev = null;
  for (const key of keys) {
    if (Date.now() > deadline - 5000) {
      // Recorded, so Integrations shows the source was not run this time instead of it silently missing a day.
      const detail = `not started: time limit reached after ${prev ? SOURCES[prev].name : 'the previous source'}`;
      await ensureSchema();
      await db()`INSERT INTO sync_runs (source, trigger, status, finished_at, detail) VALUES (${key}, ${trigger}, 'skipped', now(), ${detail})`;
      out.push({ source: key, status: 'skipped', detail });
      continue;
    }
    out.push(await runSource(key, trigger, deadline));
    prev = key;
  }
  await db()`DELETE FROM sync_runs WHERE started_at < now() - interval '90 days'`;
  return out;
}
