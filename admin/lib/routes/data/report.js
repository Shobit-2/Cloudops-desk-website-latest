// GET ?type=week|month|quarter&start=YYYY-MM-DD: the report for one period plus the list of periods to choose from.
// Without start, the newest period is used.
import { requireSession } from '../../auth.js';
import { REPORT_TYPES, buildReport, periodStart, reportPeriods } from '../../reports.js';
import { fail, json, safe } from '../../http.js';

export const GET = safe(async (request) => {
  const s = await requireSession(request);
  if (s instanceof Response) return s;
  const q = new URL(request.url).searchParams;
  const type = q.get('type') || 'week';
  if (!REPORT_TYPES.includes(type)) return fail(400, 'Type must be week, month or quarter.');
  const periods = await reportPeriods(type);
  if (!periods.length) return json({ type, periods, report: null });
  const start = q.get('start') || periods[0].start;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || Number.isNaN(Date.parse(start)) || periodStart(type, start) !== start) {
    return fail(400, `Start must be the first day of a ${type}.`);
  }
  if (!periods.some((p) => p.start === start)) return fail(404, 'No stored data for that period.');
  return json({ type, periods, report: await buildReport(type, start) });
});
