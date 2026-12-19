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

export const SOURCES = {
  gsc: { name: 'Google Search Console', run: syncGsc, configured: gscConfigured },
  ga: { name: 'Google Analytics 4', run: syncGa, configured: gaConfigured },
  bing: { name: 'Bing Webmaster Tools', run: syncBing, configured: bingConfigured },
  inspection: { name: 'URL Inspection (index status)', run: syncInspection, configured: inspectionConfigured },
  devto: { name: 'dev.to', run: syncDevto, configured: devtoConfigured },
  crawl: { name: 'Site crawler (technical audit)', run: syncCrawl, configured: () => true },
  pagespeed: { name: 'PageSpeed Insights', run: syncPagespeed, configured: pagespeedConfigured },
  tasks: { name: 'Tasks from findings', run: syncTasks, configured: () => true },
  competitors: { name: 'Competitor sitemaps', run: syncCompetitors, configured: () => true },
};

// Two daily cron jobs share the 60 s function limit: data sources, then the audit an hour later.
const STALE_RUN_SEC = 120; // longer than the 60 s function limit

export const GROUPS = { data: ['gsc', 'ga', 'bing', 'devto', 'inspection'], audit: ['crawl', 'tasks', 'competitors', 'pagespeed'] }; // tasks right after the crawl: it turns fresh findings into tasks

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
  const [busy] = await sql`SELECT id FROM sync_runs WHERE source = ${key} AND status = 'running' LIMIT 1`;
  if (busy) return { source: key, status: 'skipped', detail: 'Already running (started by another sync).' };
  const [{ id }] = await sql`INSERT INTO sync_runs (source, trigger) VALUES (${key}, ${trigger}) RETURNING id`;
  try {
    const r = await src.run({ deadline, trigger });
    await sql`UPDATE sync_runs SET status = 'ok', finished_at = now(), rows = ${r.rows}, detail = ${r.detail || null} WHERE id = ${id}`;
    return { source: key, status: 'ok', ...r };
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
  for (const key of keys) {
    if (Date.now() > deadline - 5000) { out.push({ source: key, status: 'deferred' }); continue; }
    out.push(await runSource(key, trigger, deadline));
  }
  await db()`DELETE FROM sync_runs WHERE started_at < now() - interval '90 days'`;
  return out;
}
