// Daily sync, called by Vercel Cron (see vercel.json). Vercel sends "Authorization: Bearer $CRON_SECRET".
import crypto from 'node:crypto';
import { runAll } from '../../lib/sync.js';
import { fail, json, safe } from '../../lib/http.js';

const sha = (s) => crypto.createHash('sha256').update(String(s)).digest();

export const GET = safe(async (request) => {
  const secret = process.env.CRON_SECRET;
  const given = request.headers.get('authorization') || '';
  if (!secret || !crypto.timingSafeEqual(sha(given), sha(`Bearer ${secret}`))) return fail(401, 'Unauthorized');
  return json({ results: await runAll('cron') });
});
