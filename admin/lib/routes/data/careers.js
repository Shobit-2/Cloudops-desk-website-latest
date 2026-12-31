// Job openings admin. GET: all openings (active and hidden), the application email, the public preview and the
// website publish state. POST { action, ... }: save_job, delete_job, save_settings. Every change marks the site as
// changed (the same marker as the voucher catalogue), so "Publish to website" shows it is due.
import { requireSession } from '../../auth.js';
import { db, ensureSchema } from '../../db.js';
import { fail, json, readJson, safe } from '../../http.js';
import { JOB_TYPES, MAX_JOBS, WORKPLACES, cleanApplyEmail, cleanJob, getCareers, googleJobsGaps, publicCareers, saveCareers, todayIst, workplaceOf } from '../../careers.js';
import { touchCatalogue } from '../../vouchers.js';

async function listing(sql) {
  const [careers, state] = await Promise.all([
    getCareers(sql),
    sql`SELECT key, value FROM app_state WHERE key IN ('catalogue_changed', 'catalogue_published', 'careers')`,
  ]);
  const st = Object.fromEntries(state.map((s) => [s.key, s.value]));
  return {
    applyEmail: careers.applyEmail,
    jobs: careers.jobs.map((j) => ({ ...j, workplace: workplaceOf(j), googleGaps: googleJobsGaps(j) })),
    usingDefaults: !st.careers,
    live: publicCareers(careers).jobs.map((j) => j.slug),
    publish: { changedAt: st.catalogue_changed || null, publishedAt: st.catalogue_published || null, hookConfigured: Boolean(process.env.SITE_DEPLOY_HOOK_URL) },
    options: { types: JOB_TYPES, workplaces: WORKPLACES },
  };
}

const ACTIONS = {
  // { id?, job }: id = the opening's current slug when editing.
  async save_job(sql, b) {
    const c = cleanJob(b.job);
    if (c.error) return fail(400, c.error);
    const careers = await getCareers(sql);
    const editing = b.id == null ? null : careers.jobs.find((j) => j.id === b.id);
    if (b.id != null && !editing) return fail(404, 'Opening not found.');
    if (careers.jobs.some((j) => j.slug === c.value.slug && j !== editing)) return fail(409, `Another opening already uses the slug ${c.value.slug}.`);
    if (editing) Object.assign(editing, c.value, { id: editing.id });
    else {
      if (careers.jobs.length >= MAX_JOBS) return fail(400, `Up to ${MAX_JOBS} openings; delete old ones first.`);
      careers.jobs.push({ ...c.value, id: c.value.slug, posted: c.value.posted || todayIst() });
    }
    await saveCareers(sql, careers);
    await touchCatalogue(sql);
    return json({ ok: true, slug: c.value.slug });
  },
  async delete_job(sql, b) {
    const careers = await getCareers(sql);
    const n = careers.jobs.length;
    careers.jobs = careers.jobs.filter((j) => j.id !== b.id);
    if (careers.jobs.length === n) return fail(404, 'Opening not found.');
    await saveCareers(sql, careers);
    await touchCatalogue(sql);
    return json({ ok: true });
  },
  async save_settings(sql, b) {
    const e = cleanApplyEmail(b.applyEmail);
    if (e.error) return fail(400, e.error);
    const careers = await getCareers(sql);
    careers.applyEmail = e.value;
    await saveCareers(sql, careers);
    await touchCatalogue(sql);
    return json({ ok: true });
  },
};

export const GET = safe(async (request) => {
  const s = await requireSession(request);
  if (s instanceof Response) return s;
  await ensureSchema();
  return json(await listing(db()));
});

export const POST = safe(async (request) => {
  const s = await requireSession(request, { write: true });
  if (s instanceof Response) return s;
  const body = await readJson(request);
  if (typeof body.action !== 'string' || !Object.hasOwn(ACTIONS, body.action)) return fail(400, 'Unknown action.');
  await ensureSchema();
  return ACTIONS[body.action](db(), body);
});
