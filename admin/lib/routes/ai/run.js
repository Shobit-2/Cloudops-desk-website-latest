// POST { task, force?, url?, messages? } runs one AI task. 503 with the attempt list when no provider could answer.
import { requireSession } from '../../auth.js';
import { fail, has, json, readJson, safe } from '../../http.js';
import { AiUnavailable } from '../../ai/gateway.js';
import { RUNNERS } from '../../ai/tasks.js';

// Vercel stops a function at 60 s. The AI time budget starts here, at the start of the request, not when the
// provider is called (final audit SYNC-04), so page fetches and fact building count against it too.
export const BUDGET_MS = 50_000;

export const POST = safe(async (request) => {
  const deadline = Date.now() + BUDGET_MS;
  const s = await requireSession(request, { write: true });
  if (s instanceof Response) return s;
  const body = await readJson(request);
  const run = has(RUNNERS, body.task) && RUNNERS[body.task];
  if (!run) return fail(400, 'Unknown task.');
  try {
    return json(await run({ force: body.force === true, url: body.url, messages: body.messages, deadline }));
  } catch (e) {
    if (e instanceof AiUnavailable) return json({ error: e.message, attempts: e.attempts }, 503);
    if (e.status) return fail(e.status, e.message);
    throw e;
  }
});
