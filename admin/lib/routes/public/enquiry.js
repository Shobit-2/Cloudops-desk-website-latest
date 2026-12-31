// POST /api/public/enquiry: switched OFF (410 Gone). The website sends every enquiry to WhatsApp instead, so leaving
// this open would only let spam into the CRM. Existing enquiries stay in the admin (Enquiries & CRM).
// To turn it back on, set PUBLIC_ENQUIRY_ENABLED=1 in the admin project's environment and redeploy.
// When on: site origin only, small JSON body, a hidden honeypot field, and rate limits (lib/enquiries.js).
import { ipBucket } from '../../auth.js';
import { db, ensureSchema } from '../../db.js';
import { cleanPublicEnquiry, createEnquiry } from '../../enquiries.js';
import { clientIp } from '../../http.js';
import { corsHeaders, originAllowed, preflight } from './cors.js';

export async function POST(request) {
  const headers = { ...corsHeaders(request, 'POST'), 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' };
  const out = (status, body) => new Response(JSON.stringify(body), { status, headers });
  if (process.env.PUBLIC_ENQUIRY_ENABLED !== '1') return out(410, { error: 'Enquiries are taken on WhatsApp: https://wa.me/919509100704' });
  if (!originAllowed(request)) return out(403, { error: 'Not allowed.' });
  let body;
  try {
    const text = await request.text();
    if (text.length > 8192) return out(413, { error: 'Too much data.' });
    body = JSON.parse(text);
  } catch { return out(400, { error: 'Invalid request.' }); }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return out(400, { error: 'Invalid request.' });
  // Honeypot: people never see this field; form-filling bots do. Answer like a success so they move on.
  if (body.website) return out(200, { ok: true, ref: null });
  const c = cleanPublicEnquiry(body);
  if (c.error) return out(400, { error: c.error, field: c.field });
  try {
    await ensureSchema();
    const r = await createEnquiry(db(), c.value, { ipBucket: ipBucket(clientIp(request)) });
    return out(r.status, r.body);
  } catch (e) {
    console.error(`[admin] public/enquiry: ${e.message}`);
    return out(500, { error: 'Could not save your enquiry. Please message us on WhatsApp instead.' });
  }
}
export const OPTIONS = preflight('POST');
