// Daily cron jobs, called by Vercel Cron (see vercel.json), which sends "Authorization: Bearer $CRON_SECRET".
// /api/cron/sync runs the data sources; /api/cron/audit (lib/routes/cron/audit.js) runs the crawler and PageSpeed.
import crypto from 'node:crypto';
import { GROUPS, runAll } from '../../sync.js';
import { fail, json, safe } from '../../http.js';

const sha = (s) => crypto.createHash('sha256').update(String(s)).digest();

export const cronHandler = (group, trigger = 'cron') => safe(async (request) => {
  const secret = process.env.CRON_SECRET;
  const given = request.headers.get('authorization') || '';
  if (!secret || !crypto.timingSafeEqual(sha(given), sha(`Bearer ${secret}`))) return fail(401, 'Unauthorized');
  return json({ results: await runAll(trigger, 50_000, GROUPS[group]) });
});

export const GET = cronHandler('dailyData');
