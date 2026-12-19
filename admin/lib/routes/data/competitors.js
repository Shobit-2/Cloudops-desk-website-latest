// GET: competitors with page counts and new pages (last 30 days); GET ?id=N: that competitor's pages.
// POST { action: 'create', competitor: { domain, name?, notes? } } | { action: 'update', id, competitor } |
//      { action: 'delete', id } | { action: 'check' } (reads every competitor's sitemaps now, same as the daily audit run)
import { requireSession } from '../../auth.js';
import { db } from '../../db.js';
import { LIMITS, cleanDomain, competitorOverview, competitorPagesList } from '../../competitors.js';
import { runSource } from '../../sync.js';
import { fail, json, readJson, safe } from '../../http.js';

const text = (v, max, label) => (v == null || v === '' ? { value: null }
  : typeof v !== 'string' || v.length > max ? { error: `${label}: up to ${max} characters.` } : { value: v.trim() || null });

export const GET = safe(async (request) => {
  const s = await requireSession(request);
  if (s instanceof Response) return s;
  const id = new URL(request.url).searchParams.get('id');
  if (id != null) {
    if (!/^\d{1,12}$/.test(id)) return fail(400, 'Bad id.');
    return json({ pages: await competitorPagesList(Number(id)) });
  }
  return json(await competitorOverview());
});

export const POST = safe(async (request) => {
  const s = await requireSession(request, { write: true });
  if (s instanceof Response) return s;
  const body = await readJson(request);
  const sql = db();
  const c = body.competitor;
  const fields = () => {
    if (!c || typeof c !== 'object') return { error: 'Missing competitor.' };
    const name = text(c.name, 100, 'Name'), notes = text(c.notes, 2000, 'Notes');
    return name.error || notes.error ? { error: name.error || notes.error } : { name: name.value, notes: notes.value };
  };
  switch (body.action) {
    case 'create': {
      const f = fields(); if (f.error) return fail(400, f.error);
      const d = cleanDomain(c.domain); if (d.error) return fail(400, d.error);
      if (d.domain === 'cloudopsdesk.in' || d.domain.endsWith('.cloudopsdesk.in')) return fail(400, 'That is this site.');
      const [{ n }] = await sql`SELECT count(*)::int AS n FROM competitors`;
      if (n >= LIMITS.competitors) return fail(400, `Up to ${LIMITS.competitors} competitors.`);
      const [row] = await sql`INSERT INTO competitors (domain, name, notes) VALUES (${d.domain}, ${f.name}, ${f.notes}) ON CONFLICT (domain) DO NOTHING RETURNING id`;
      return row ? json({ ok: true, id: row.id }) : fail(409, 'That competitor is already in the list.');
    }
    case 'update': {
      const f = fields(); if (f.error) return fail(400, f.error);
      const r = await sql`UPDATE competitors SET name = ${f.name}, notes = ${f.notes} WHERE id = ${Number(body.id) || 0} RETURNING id`;
      return r.length ? json({ ok: true }) : fail(404, 'Not found.');
    }
    case 'delete': {
      const r = await sql`DELETE FROM competitors WHERE id = ${Number(body.id) || 0} RETURNING id`;
      return r.length ? json({ ok: true }) : fail(404, 'Not found.');
    }
    case 'check': return json(await runSource('competitors', 'manual', Date.now() + 50_000));
    default: return fail(400, 'Unknown action.');
  }
});
