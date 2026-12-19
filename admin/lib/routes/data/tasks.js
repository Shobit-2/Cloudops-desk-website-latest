// GET: every task (open, plus those completed in the last 90 days) with counts.
// POST { action: 'create', task } | { action: 'update', id, task } | { action: 'delete', id } | { action: 'refresh' }
// 'refresh' turns the latest audit and index findings into tasks now (the daily audit sync does the same).
import { requireSession } from '../../auth.js';
import { db } from '../../db.js';
import { PRIORITIES, TASK_STATUSES, syncTasks, taskList } from '../../content.js';
import { fail, json, readJson, safe } from '../../http.js';
import { isRealDate } from '../../dates.js';

const DATE = /^\d{4}-\d{2}-\d{2}$/;
// Validates the editable fields; returns { error } or the clean subset that was sent.
export function cleanTask(t, { creating = false } = {}) {
  if (!t || typeof t !== 'object') return { error: 'Missing task.' };
  const out = {};
  if (creating || 'title' in t) {
    if (typeof t.title !== 'string' || !t.title.trim() || t.title.length > 200) return { error: 'Title is required (up to 200 characters).' };
    out.title = t.title.trim();
  }
  if ('detail' in t) { if (t.detail != null && (typeof t.detail !== 'string' || t.detail.length > 4000)) return { error: 'Details: up to 4,000 characters.' }; out.detail = t.detail?.trim() || null; }
  if ('url' in t) {
    if (t.url != null && t.url !== '') {
      let u; try { u = new URL(t.url); } catch { return { error: 'Link must be a full URL.' }; }
      if (!/^https?:$/.test(u.protocol) || t.url.length > 500) return { error: 'Link must be an http(s) URL.' };
    }
    out.url = t.url || null;
  }
  if ('status' in t) { if (!TASK_STATUSES.includes(t.status)) return { error: 'Unknown status.' }; out.status = t.status; }
  if ('priority' in t) { if (!PRIORITIES.includes(t.priority)) return { error: 'Unknown priority.' }; out.priority = t.priority; }
  if ('due_date' in t) {
    if (t.due_date != null && t.due_date !== '' && (typeof t.due_date !== 'string' || !DATE.test(t.due_date))) return { error: 'Due date must be YYYY-MM-DD.' };
    if (t.due_date && !isRealDate(t.due_date)) return { error: `Due date ${t.due_date} does not exist in the calendar.` };
    out.due_date = t.due_date || null;
  }
  if (creating && 'origin_key' in t && t.origin_key != null) {
    if (typeof t.origin_key !== 'string' || !/^(idea|check|ai):/.test(t.origin_key) || t.origin_key.length > 600) return { error: 'Invalid origin.' };
    out.origin_key = t.origin_key;
    out.source = t.origin_key.split(':')[0];
  }
  return { value: out };
}

export const GET = safe(async (request) => {
  const s = await requireSession(request);
  if (s instanceof Response) return s;
  return json(await taskList());
});

export const POST = safe(async (request) => {
  const s = await requireSession(request, { write: true });
  if (s instanceof Response) return s;
  const body = await readJson(request);
  const sql = db();
  const id = Number(body.id);
  if (body.action === 'create') {
    const c = cleanTask(body.task, { creating: true });
    if (c.error) return fail(400, c.error);
    const [row] = await sql`INSERT INTO tasks ${sql({ status: 'backlog', priority: 'medium', ...c.value })} ON CONFLICT (origin_key) DO NOTHING RETURNING id`;
    return row ? json({ ok: true, id: row.id }) : fail(409, 'A task for this already exists.');
  }
  if (body.action === 'update') {
    if (!Number.isSafeInteger(id) || id < 1) return fail(400, 'Invalid task.');
    const c = cleanTask(body.task);
    if (c.error) return fail(400, c.error);
    const v = c.value;
    if (!Object.keys(v).length) return fail(400, 'Nothing to change.');
    // Completing by hand records when; reopening clears it. A hand change is never an automatic close.
    const extra = 'status' in v ? (v.status === 'done' ? { completed_at: new Date(), auto_closed: false } : { completed_at: null, auto_closed: false }) : {};
    const [row] = await sql`UPDATE tasks SET ${sql({ ...v, ...extra, updated_at: new Date() })} WHERE id = ${id} RETURNING id`;
    return row ? json({ ok: true }) : fail(404, 'Task not found.');
  }
  if (body.action === 'delete') {
    if (!Number.isSafeInteger(id) || id < 1) return fail(400, 'Invalid task.');
    // Automatic tasks come back while their finding exists, so they are completed instead of deleted.
    const [row] = await sql`DELETE FROM tasks WHERE id = ${id} AND source NOT IN ('audit', 'indexing') RETURNING id`;
    return row ? json({ ok: true }) : fail(400, 'Automatic tasks cannot be deleted; mark them completed instead.');
  }
  if (body.action === 'refresh') return json({ ok: true, ...(await syncTasks()) });
  return fail(400, 'Unknown action.');
});
