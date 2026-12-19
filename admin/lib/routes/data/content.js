// GET ?view=inventory|ideas|calendar.
// POST (calendar): { action: 'create', item } | { action: 'update', id, item } | { action: 'delete', id }.
import { requireSession } from '../../auth.js';
import { db } from '../../db.js';
import { CONTENT_STATUSES, calendar, contentIdeas, contentInventory } from '../../content.js';
import { fail, json, readJson, safe } from '../../http.js';
import { isRealDate } from '../../dates.js';

const DATE = /^\d{4}-\d{2}-\d{2}$/;
export function cleanItem(t, { creating = false } = {}) {
  if (!t || typeof t !== 'object') return { error: 'Missing item.' };
  const out = {};
  const text = (k, max, label) => {
    if (!(k in t)) return null;
    if (t[k] != null && (typeof t[k] !== 'string' || t[k].length > max)) return `${label}: up to ${max} characters.`;
    out[k] = t[k]?.trim() || null; return null;
  };
  if (creating || 'title' in t) {
    if (typeof t.title !== 'string' || !t.title.trim() || t.title.length > 200) return { error: 'Title is required (up to 200 characters).' };
    out.title = t.title.trim();
  }
  const e = text('target_query', 200, 'Target search') || text('notes', 4000, 'Notes');
  if (e) return { error: e };
  if ('url' in t) {
    if (t.url) { let u; try { u = new URL(t.url); } catch { return { error: 'Page must be a full URL.' }; } if (!/^https?:$/.test(u.protocol) || t.url.length > 500) return { error: 'Page must be an http(s) URL.' }; }
    out.url = t.url || null;
  }
  if ('status' in t) { if (!CONTENT_STATUSES.includes(t.status)) return { error: 'Unknown status.' }; out.status = t.status; }
  if ('planned_date' in t) {
    if (t.planned_date && (typeof t.planned_date !== 'string' || !DATE.test(t.planned_date))) return { error: 'Date must be YYYY-MM-DD.' };
    if (t.planned_date && !isRealDate(t.planned_date)) return { error: `Date ${t.planned_date} does not exist in the calendar.` };
    out.planned_date = t.planned_date || null;
  }
  if (creating && t.origin_key != null) {
    if (typeof t.origin_key !== 'string' || !t.origin_key.startsWith('idea:') || t.origin_key.length > 600) return { error: 'Invalid origin.' };
    out.origin_key = t.origin_key;
  }
  return { value: out };
}

export const GET = safe(async (request) => {
  const s = await requireSession(request);
  if (s instanceof Response) return s;
  const view = new URL(request.url).searchParams.get('view');
  if (view === 'ideas') return json(await contentIdeas());
  if (view === 'calendar') return json({ ...(await calendar()), statuses: CONTENT_STATUSES });
  return json(await contentInventory());
});

export const POST = safe(async (request) => {
  const s = await requireSession(request, { write: true });
  if (s instanceof Response) return s;
  const body = await readJson(request);
  const sql = db();
  const id = Number(body.id);
  if (body.action === 'create') {
    const c = cleanItem(body.item, { creating: true });
    if (c.error) return fail(400, c.error);
    const [row] = await sql`INSERT INTO content_items ${sql({ status: 'idea', ...c.value })} ON CONFLICT (origin_key) DO NOTHING RETURNING id`;
    return row ? json({ ok: true, id: row.id }) : fail(409, 'This is already in the calendar.');
  }
  if (!Number.isSafeInteger(id) || id < 1) return fail(400, 'Invalid item.');
  if (body.action === 'update') {
    const c = cleanItem(body.item);
    if (c.error) return fail(400, c.error);
    if (!Object.keys(c.value).length) return fail(400, 'Nothing to change.');
    const [row] = await sql`UPDATE content_items SET ${sql({ ...c.value, updated_at: new Date() })} WHERE id = ${id} RETURNING id`;
    return row ? json({ ok: true }) : fail(404, 'Item not found.');
  }
  if (body.action === 'delete') {
    const [row] = await sql`DELETE FROM content_items WHERE id = ${id} RETURNING id`;
    return row ? json({ ok: true }) : fail(404, 'Item not found.');
  }
  return fail(400, 'Unknown action.');
});
