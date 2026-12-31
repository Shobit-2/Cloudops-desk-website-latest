// Enquiry CRM. GET: enquiries with history, customers and metrics.
// POST { action: 'update', id, update: { status?, assigned_to?, follow_up_on?, progress?, note? } }
//      { action: 'customer_notes', id, notes }
// Every change is written to the enquiry's history. Converted is only ever set here, by an admin.
import { requireSession } from '../../auth.js';
import { db, ensureSchema } from '../../db.js';
import { cleanUpdate, enquiryData, updateEnquiry } from '../../enquiries.js';
import { fail, json, readJson, safe } from '../../http.js';
import { getSettings } from '../../vouchers.js';

export const GET = safe(async (request) => {
  const s = await requireSession(request);
  if (s instanceof Response) return s;
  await ensureSchema();
  const sql = db();
  const [data, settings] = await Promise.all([enquiryData(sql), getSettings(sql)]);
  return json({ ...data, team: settings.team, whatsapp: settings.whatsapp });
});

export const POST = safe(async (request) => {
  const s = await requireSession(request, { write: true });
  if (s instanceof Response) return s;
  const body = await readJson(request);
  await ensureSchema();
  const sql = db();
  const id = Number(body.id);
  if (!Number.isSafeInteger(id) || id < 1) return fail(400, 'Invalid id.');
  if (body.action === 'update') {
    const c = cleanUpdate(body.update, (await getSettings(sql)).team);
    if (c.error) return fail(400, c.error);
    const r = await updateEnquiry(sql, id, c);
    return r ? json({ ok: true, ...r }) : fail(404, 'Enquiry not found.');
  }
  if (body.action === 'customer_notes') {
    const notes = body.notes == null ? null : String(body.notes).slice(0, 8000).trim() || null;
    const [row] = await sql`UPDATE customers SET notes = ${notes}, updated_at = now() WHERE id = ${id} RETURNING id`;
    return row ? json({ ok: true }) : fail(404, 'Customer not found.');
  }
  return fail(400, 'Unknown action.');
});
