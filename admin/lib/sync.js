// Runs data sources and records every run in sync_runs (status, rows, error) for the Integrations page.
import { db, ensureSchema } from './db.js';
import { syncGsc, gscConfigured } from './sources/gsc.js';
import { syncGa, gaConfigured } from './sources/ga.js';
import { syncInspection, inspectionConfigured } from './sources/inspection.js';
import { syncDevto, devtoConfigured } from './sources/devto.js';

export const SOURCES = {
  gsc: { name: 'Google Search Console', run: syncGsc, configured: gscConfigured },
  ga: { name: 'Google Analytics 4', run: syncGa, configured: gaConfigured },
  inspection: { name: 'URL Inspection (index status)', run: syncInspection, configured: inspectionConfigured },
  devto: { name: 'dev.to', run: syncDevto, configured: devtoConfigured },
};

export async function runSource(key, trigger, deadline) {
  const src = SOURCES[key];
  if (!src) throw new Error(`Unknown source ${key}`);
  await ensureSchema();
  const sql = db();
  if (!src.configured()) {
    await sql`INSERT INTO sync_runs (source, trigger, status, finished_at, detail) VALUES (${key}, ${trigger}, 'skipped', now(), 'Not configured')`;
    return { source: key, status: 'skipped' };
  }
  const [{ id }] = await sql`INSERT INTO sync_runs (source, trigger) VALUES (${key}, ${trigger}) RETURNING id`;
  try {
    const r = await src.run({ deadline });
    await sql`UPDATE sync_runs SET status = 'ok', finished_at = now(), rows = ${r.rows}, detail = ${r.detail || null} WHERE id = ${id}`;
    return { source: key, status: 'ok', ...r };
  } catch (e) {
    const detail = `${e.kind === 'permission' ? '[permission] ' : ''}${e.message}`.slice(0, 500);
    await sql`UPDATE sync_runs SET status = 'error', finished_at = now(), detail = ${detail} WHERE id = ${id}`;
    return { source: key, status: 'error', detail };
  }
}

// Cron: every source in turn, within the function's time budget. Inspection goes last because it can use the remaining time.
export async function runAll(trigger, budgetMs = 50_000) {
  const deadline = Date.now() + budgetMs;
  const out = [];
  for (const key of ['gsc', 'ga', 'devto', 'inspection']) {
    if (Date.now() > deadline - 5000) { out.push({ source: key, status: 'deferred' }); continue; }
    out.push(await runSource(key, trigger, deadline));
  }
  await db()`DELETE FROM sync_runs WHERE started_at < now() - interval '90 days'`;
  return out;
}
