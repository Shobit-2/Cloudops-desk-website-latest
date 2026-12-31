// Enquiries from the website (voucher popup) and the CRM the team works them in.
// Nothing here marks an enquiry converted by itself: only an admin changing the status does.
import crypto from 'node:crypto';
import { SERVICES } from './vouchers.js';

export const STATUSES = { new: 'New', contacted: 'Contacted', follow_up: 'Follow-up Required', interested: 'Interested', quote_shared: 'Quote Shared', negotiation: 'Negotiation', converted: 'Converted', not_interested: 'Not Interested', closed: 'Closed' };
export const OPEN_STATUSES = ['new', 'contacted', 'follow_up', 'interested', 'quote_shared', 'negotiation'];
export const PROGRESS = ['Enquiry Received', 'Customer Contacted', 'Pricing Confirmed', 'Voucher Arrangement', 'Voucher Delivered', 'Preparation Started', 'Mock Assessment', 'Exam Booking Assistance', 'Customer Confirms Exam Completion', 'Certification Achieved', 'Support Completed'];
export const CONSENT_TEXT = 'I agree to receive exam voucher pricing, certification updates and consultation details on WhatsApp or email.';

// Limits: per network per hour, per phone per day, and for the whole site per hour (a flood can't fill the CRM).
export const LIMITS = { perIpHour: 5, perPhoneDay: 5, siteHour: 120 };

// Phone to digits with country code. 10 digits starting 6-9 = Indian mobile; 0 + 10 digits = Indian with trunk 0.
// Anything else must already carry its country code (8-15 digits, E.164).
export function normalizePhone(v) {
  const raw = String(v ?? '').trim();
  if (!raw || raw.length > 25 || /[^\d\s()+.-]/.test(raw)) return null;
  let d = raw.replace(/\D/g, '');
  if (raw.startsWith('+')) return /^[1-9]\d{7,14}$/.test(d) ? d : null;
  if (d.startsWith('00')) d = d.slice(2);
  else if (/^[6-9]\d{9}$/.test(d)) d = `91${d}`;
  else if (/^0[6-9]\d{9}$/.test(d)) d = `91${d.slice(1)}`;
  else if (d.length <= 10) return null; // a short number without + must be an Indian mobile; others need the country code
  if (/^91\d{10}$/.test(d) && !/^91[6-9]/.test(d)) return null; // Indian numbers: mobile only
  return /^[1-9]\d{9,14}$/.test(d) ? d : null;
}

const EMAIL = /^[^\s@<>()[\]\\,;:"]{1,64}@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;
export const validEmail = (e) => typeof e === 'string' && e.length <= 254 && EMAIL.test(e) && /\.[a-z]{2,}$/i.test(e);

// Strips control characters; collapses whitespace on one-line fields.
const clean = (v, max, { multiline = false } = {}) => {
  if (v == null) return null;
  let s = String(v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '');
  s = multiline ? s.trim() : s.replace(/\s+/g, ' ').trim();
  return s ? s.slice(0, max) : null;
};

// Website form -> { error, field } or { value }.
export function cleanPublicEnquiry(b) {
  if (!b || typeof b !== 'object') return { error: 'Missing form data.' };
  const name = clean(b.name, 80);
  if (!name || name.length < 2) return { error: 'Please enter your full name.', field: 'name' };
  if (/https?:\/\/|www\./i.test(name)) return { error: 'Please enter your name only.', field: 'name' };
  const phone = normalizePhone(b.phone);
  if (!phone) return { error: 'Please enter a valid mobile / WhatsApp number (include the country code if outside India).', field: 'phone' };
  const email = clean(b.email, 254);
  if (email && !validEmail(email)) return { error: 'Please enter a valid email address, or leave it empty.', field: 'email' };
  if (b.consent !== true) return { error: 'Please tick the consent box so we can contact you.', field: 'consent' };
  const service = b.service == null || b.service === '' ? null : String(b.service);
  if (service && !Object.hasOwn(SERVICES, service)) return { error: 'Unknown service.', field: 'service' };
  const voucher = b.voucher == null || b.voucher === '' ? null : String(b.voucher);
  if (voucher && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(voucher)) return { error: 'Unknown certification.', field: 'certification' };
  let source = clean(b.source, 300);
  if (source && !/^\/[^\s]*$/.test(source)) source = null;
  return { value: { name, phone, email: email?.toLowerCase() || null, service, voucher, certification: clean(b.certification, 160), message: clean(b.message, 1000, { multiline: true }), source } };
}

const ipHash = (bucket) => crypto.createHmac('sha256', process.env.ADMIN_PASSWORD || process.env.CRON_SECRET || 'cod').update(`enquiry:${bucket}`).digest('hex').slice(0, 32);
// COD- plus 6 characters without look-alikes (0/O, 1/I/L).
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
export const newRef = () => `COD-${Array.from(crypto.randomBytes(6), (b) => ALPHABET[b % ALPHABET.length]).join('')}`;

const money = (p) => `${p.currency === 'INR' ? '₹' : '$'}${Number(p.selling).toLocaleString(p.currency === 'INR' ? 'en-IN' : 'en-US', { maximumFractionDigits: 2 })}`;

// Saves an enquiry. Returns { status, body }. The same person asking about the same voucher again within a day gets
// their earlier reference back instead of a second record (double-click, refresh).
export async function createEnquiry(sql, input, { ipBucket }) {
  const ip = ipHash(ipBucket);
  const [lim] = await sql`SELECT
      count(*) FILTER (WHERE ip_hash = ${ip} AND created_at > now() - interval '1 hour')::int AS ip,
      count(*) FILTER (WHERE phone = ${input.phone} AND created_at > now() - interval '1 day')::int AS phone,
      count(*) FILTER (WHERE created_at > now() - interval '1 hour')::int AS site
    FROM enquiries WHERE created_at > now() - interval '1 day'`;
  let voucher = null;
  if (input.voucher) {
    [voucher] = await sql`SELECT v.id, v.name, v.exam_code, v.slug FROM vouchers v WHERE v.slug = ${input.voucher} AND v.active`;
  }
  const [dup] = await sql`SELECT ref FROM enquiries WHERE phone = ${input.phone} AND created_at > now() - interval '1 day'
    AND voucher_id IS NOT DISTINCT FROM ${voucher?.id ?? null} AND service IS NOT DISTINCT FROM ${input.service}
    AND (${voucher ? true : false} OR certification IS NOT DISTINCT FROM ${input.certification}) ORDER BY created_at DESC LIMIT 1`;
  if (dup) return { status: 200, body: { ok: true, ref: dup.ref, duplicate: true } };
  if (lim.ip >= LIMITS.perIpHour || lim.phone >= LIMITS.perPhoneDay || lim.site >= LIMITS.siteHour) {
    return { status: 429, body: { error: 'Too many enquiries just now. Please message us on WhatsApp instead, or try again later.' } };
  }
  let shownPrice = null;
  if (voucher) {
    const prices = await sql`SELECT currency, selling FROM voucher_prices WHERE voucher_id = ${voucher.id} AND (valid_until IS NULL OR valid_until >= CURRENT_DATE) ORDER BY currency = 'INR' DESC`;
    shownPrice = prices.length ? prices.map(money).join(' / ') : null;
  }
  return sql.begin(async (tx) => {
    const [customer] = await tx`INSERT INTO customers (phone, name, email) VALUES (${input.phone}, ${input.name}, ${input.email})
      ON CONFLICT (phone) DO UPDATE SET name = EXCLUDED.name, email = COALESCE(EXCLUDED.email, customers.email), updated_at = now()
      RETURNING id`;
    let row;
    for (let i = 0; i < 5 && !row; i++) {
      [row] = await tx`INSERT INTO enquiries ${tx({
        ref: newRef(), customer_id: customer.id, name: input.name, phone: input.phone, email: input.email,
        voucher_id: voucher?.id ?? null, certification: voucher?.name ?? input.certification, exam_code: voucher?.exam_code ?? null,
        service: input.service, shown_price: shownPrice, message: input.message, source_page: input.source,
        consent_text: CONSENT_TEXT, consent_at: new Date(), ip_hash: ip, progress: 1,
      })} ON CONFLICT (ref) DO NOTHING RETURNING id, ref`;
    }
    await tx`INSERT INTO enquiry_events (enquiry_id, kind, detail) VALUES (${row.id}, 'created', ${`From ${input.source || 'the website'}`})`;
    return { status: 201, body: { ok: true, ref: row.ref } };
  });
}

// ---- admin ----
const DATE = /^\d{4}-\d{2}-\d{2}$/;
export function cleanUpdate(u, team = []) {
  if (!u || typeof u !== 'object') return { error: 'Nothing to change.' };
  const out = {};
  if ('status' in u) { if (!Object.hasOwn(STATUSES, u.status)) return { error: 'Unknown status.' }; out.status = u.status; }
  if ('assigned_to' in u) {
    const a = u.assigned_to ? String(u.assigned_to).trim() : null;
    if (a && !team.includes(a)) return { error: 'Assign to a team member from Vouchers → Settings.' };
    out.assigned_to = a;
  }
  if ('follow_up_on' in u) {
    const d = u.follow_up_on || null;
    if (d && (!DATE.test(d) || new Date(`${d}T00:00:00Z`).toISOString().slice(0, 10) !== d)) return { error: 'Follow-up date must be a real date.' };
    out.follow_up_on = d;
  }
  if ('progress' in u) {
    const p = u.progress == null || u.progress === '' ? null : Number(u.progress);
    if (p != null && (!Number.isInteger(p) || p < 1 || p > PROGRESS.length)) return { error: 'Unknown progress stage.' };
    out.progress = p;
  }
  let note = null;
  if ('note' in u) { note = clean(u.note, 4000, { multiline: true }); if (!note) return { error: 'Note is empty.' }; }
  if (!Object.keys(out).length && !note) return { error: 'Nothing to change.' };
  return { value: out, note };
}

const describe = (k, v) => ({
  status: `Status: ${STATUSES[v]}`, assigned_to: v ? `Assigned to ${v}` : 'Unassigned',
  follow_up_on: v ? `Follow-up on ${v}` : 'Follow-up cleared', progress: v ? `Progress: ${v}. ${PROGRESS[v - 1]}` : 'Progress cleared',
})[k];

export async function updateEnquiry(sql, id, { value, note }) {
  return sql.begin(async (tx) => {
    const [old] = await tx`SELECT * FROM enquiries WHERE id = ${id} FOR UPDATE`;
    if (!old) return null;
    const changed = Object.entries(value).filter(([k, v]) => String(old[k] instanceof Date ? old[k].toISOString().slice(0, 10) : old[k] ?? '') !== String(v ?? ''));
    if (changed.length) await tx`UPDATE enquiries SET ${tx({ ...Object.fromEntries(changed), updated_at: new Date() })} WHERE id = ${id}`;
    for (const [k, v] of changed) await tx`INSERT INTO enquiry_events (enquiry_id, kind, detail) VALUES (${id}, ${{ assigned_to: 'assigned', follow_up_on: 'follow_up' }[k] || k}, ${describe(k, v)})`;
    if (note) await tx`INSERT INTO enquiry_events (enquiry_id, kind, detail) VALUES (${id}, 'note', ${note})`;
    if (note && !changed.length) await tx`UPDATE enquiries SET updated_at = now() WHERE id = ${id}`;
    return { changed: changed.map(([k]) => k), note: Boolean(note) };
  });
}

export async function enquiryData(sql) {
  const [enquiries, customers, events] = await Promise.all([
    sql`SELECT e.id, e.ref, e.customer_id, e.name, e.phone, e.email, e.certification, e.exam_code, e.service, e.shown_price, e.message,
          e.source_page, e.status, e.assigned_to, e.follow_up_on::text, e.progress, e.created_at, e.updated_at, e.consent_at,
          v.slug AS voucher_slug, p.name AS provider
        FROM enquiries e LEFT JOIN vouchers v ON v.id = e.voucher_id LEFT JOIN cert_providers p ON p.id = v.provider_id
        ORDER BY e.created_at DESC LIMIT 5000`,
    sql`SELECT c.id, c.phone, c.name, c.email, c.notes, c.created_at, c.updated_at,
          count(e.id)::int AS enquiries, max(e.created_at) AS last_enquiry,
          bool_or(e.status = 'converted') AS converted, array_remove(array_agg(DISTINCT e.certification), NULL) AS certifications,
          (array_agg(e.assigned_to ORDER BY e.created_at DESC) FILTER (WHERE e.assigned_to IS NOT NULL))[1] AS assigned_to
        FROM customers c LEFT JOIN enquiries e ON e.customer_id = c.id GROUP BY c.id ORDER BY max(e.created_at) DESC NULLS LAST`,
    sql`SELECT enquiry_id, kind, detail, at FROM enquiry_events WHERE enquiry_id IN (SELECT id FROM enquiries ORDER BY created_at DESC LIMIT 5000) ORDER BY at`,
  ]);
  const today = new Date().toISOString().slice(0, 10);
  const byStatus = Object.fromEntries(Object.keys(STATUSES).map((k) => [k, 0]));
  for (const e of enquiries) byStatus[e.status]++;
  const top = (key) => {
    const m = new Map();
    for (const e of enquiries) { const k = key(e); if (k) m.set(k, (m.get(k) || 0) + 1); }
    return [...m].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([label, n]) => ({ label, n }));
  };
  const total = enquiries.length;
  const metrics = {
    total, byStatus,
    new: byStatus.new,
    followUpsDue: enquiries.filter((e) => OPEN_STATUSES.includes(e.status) && e.follow_up_on && e.follow_up_on <= today).length,
    contacted: total - byStatus.new,
    interested: byStatus.interested + byStatus.quote_shared + byStatus.negotiation,
    converted: byStatus.converted,
    conversion: total ? byStatus.converted / total : null,
    last7: enquiries.filter((e) => Date.now() - new Date(e.created_at).getTime() < 7 * 864e5).length,
    topCertifications: top((e) => (e.certification ? `${e.certification}${e.exam_code ? ` (${e.exam_code})` : ''}` : null)),
    topProviders: top((e) => e.provider),
    topServices: top((e) => (e.service ? SERVICES[e.service] : null)),
  };
  const hist = new Map();
  for (const ev of events) { if (!hist.has(ev.enquiry_id)) hist.set(ev.enquiry_id, []); hist.get(ev.enquiry_id).push(ev); }
  return { today, metrics, enquiries: enquiries.map((e) => ({ ...e, history: hist.get(e.id) || [] })), customers, statuses: STATUSES, progress: PROGRESS, services: SERVICES };
}
