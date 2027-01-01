// Careers: job openings admin and what the public catalogue publishes for cloudopsdesk.in/careers.
// Uses the local test Postgres (see api.test.mjs). Test data only; nothing touches production.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { installMocks } from './mocks.mjs';
installMocks();

const ORIGIN = 'https://admin.cloudopsdesk.in';
const SITE = 'https://cloudopsdesk.in';
const call = async (file, method, { body, cookie, csrf, origin = ORIGIN, query = '' } = {}) => {
  const mod = await import('../api/router.js');
  const h = new Headers({ 'x-forwarded-for': '203.0.113.30' });
  if (origin) h.set('origin', origin);
  if (cookie) h.set('cookie', cookie);
  if (csrf) h.set('x-csrf-token', csrf);
  if (body) h.set('content-type', 'application/json');
  const r = await mod[method](new Request(`${ORIGIN}/api/${file}${query}`, { method, headers: h, body: body ? JSON.stringify(body) : undefined }));
  return { status: r.status, body: await r.json().catch(() => null) };
};

let sql, cookie, csrf;
const admin = (action, body = {}) => call('data/careers', 'POST', { cookie, csrf, body: { action, ...body } });
const list = async () => (await call('data/careers', 'GET', { cookie })).body;
const site = async () => (await call('public/catalogue', 'GET', { origin: SITE })).body.careers;

before(async () => {
  const { db, ensureSchema } = await import('../lib/db.js');
  sql = db();
  await sql`DROP SCHEMA public CASCADE`; await sql`CREATE SCHEMA public`;
  await ensureSchema();
  const r = await (await import('../api/router.js')).POST(new Request(`${ORIGIN}/api/auth/login`, { method: 'POST', headers: { origin: ORIGIN, 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.30' }, body: JSON.stringify({ username: 'admin', password: 'correct-horse-battery' }) }));
  cookie = r.headers.get('set-cookie').split(';')[0]; csrf = (await r.json()).csrf;
});
after(async () => { await sql.end(); });

test('careers admin needs a session and CSRF; starts from the two openings the site already listed', async () => {
  assert.equal((await call('data/careers', 'GET')).status, 401);
  assert.equal((await call('data/careers', 'POST', { cookie, body: { action: 'save_settings', applyEmail: 'a@b.co' } })).status, 403);
  const L = await list();
  assert.equal(L.usingDefaults, true);
  assert.deepEqual(L.jobs.map((j) => j.title), ['Junior DevOps Engineer (Intern)', 'Cloud Infrastructure Associate']);
  assert.equal(L.applyEmail, 'cloudopsdesk@gmail.com');
  const pub = await site();
  assert.equal(pub.jobs.length, 2);
  assert.equal(pub.applyEmail, 'cloudopsdesk@gmail.com');
});

test('add, validate, edit, hide, expire and delete openings; the public catalogue follows', async () => {
  const bad = await admin('save_job', { job: { title: 'X', type: 'Gig', location: 'Remote', summary: 'S' } });
  assert.equal(bad.status, 400); assert.match(bad.body.error, /Job type/);
  assert.equal((await admin('save_job', { job: { title: 'X', type: 'Full-time', location: 'Remote' } })).status, 400, 'summary required');
  assert.equal((await admin('save_job', { job: { title: 'X', type: 'Full-time', location: 'Remote', summary: 'S', posted: '2027-02-01', validThrough: '2027-01-01' } })).status, 400, 'apply-by before posted');

  const r = await admin('save_job', { job: { title: 'Test SRE Engineer', type: 'Full-time', location: 'Remote', experience: '3+ years', summary: 'Keep test systems up.',
    responsibilities: 'On-call for test services\n\n  Write runbooks  ', requirements: ['Linux', ''], sort: -1 } });
  assert.equal(r.status, 200); assert.equal(r.body.slug, 'test-sre-engineer');
  assert.equal((await admin('save_job', { job: { title: 'Test SRE Engineer', type: 'Contract', location: 'Remote', summary: 'Dup.' } })).status, 409);

  let L = await list();
  assert.equal(L.usingDefaults, false, 'saving makes the list the owner\'s');
  const j = L.jobs.find((x) => x.slug === 'test-sre-engineer');
  assert.deepEqual(j.responsibilities, ['On-call for test services', 'Write runbooks']);
  assert.deepEqual(j.requirements, ['Linux']);
  assert.equal(j.posted, new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }), 'posted date set on create, in India time');
  let pub = await site();
  assert.equal(pub.jobs[0].slug, 'test-sre-engineer', 'sorted by order');
  assert.equal(pub.jobs[0].experience, '3+ years');
  assert.equal(pub.jobs[0].id, undefined, 'internal fields stay in the admin');
  assert.ok(L.publish.changedAt, 'a change marks the website as changed for Publish');

  // Edit keeps the id (so a renamed slug is still the same opening); hide removes it from the site.
  assert.equal((await admin('save_job', { id: j.id, job: { ...j, title: 'Test Site Reliability Engineer', slug: 'test-site-reliability-engineer', active: false } })).status, 200);
  L = await list();
  assert.equal(L.jobs.filter((x) => x.id === 'test-sre-engineer').length, 1);
  assert.ok(!(await site()).jobs.some((x) => x.title.startsWith('Test Site')));

  // Past "apply by" dates are left out; future ones shown.
  await admin('save_job', { id: j.id, job: { ...j, active: true, posted: '2020-01-01', validThrough: '2020-02-01' } });
  assert.ok(!(await site()).jobs.some((x) => x.slug === 'test-sre-engineer'));
  await admin('save_job', { id: j.id, job: { ...j, active: true, posted: '2020-01-01', validThrough: '2999-01-01' } });
  assert.ok((await site()).jobs.some((x) => x.slug === 'test-sre-engineer'));

  assert.equal((await admin('delete_job', { id: 'nope' })).status, 404);
  for (const x of (await list()).jobs) assert.equal((await admin('delete_job', { id: x.id })).status, 200);
  pub = await site();
  assert.deepEqual(pub.jobs, [], 'no openings: an empty list, not the old defaults');
});

test('India date: just after midnight IST is already the next day', async () => {
  const { todayIst } = await import('../lib/careers.js');
  assert.equal(todayIst(new Date('2026-12-31T19:00:00Z')), '2027-01-01');
  assert.equal(todayIst(new Date('2026-12-31T18:00:00Z')), '2026-12-31');
});

test('full job description: workplace, pasted bullets, paragraphs, long-title slug, Google job readiness', async () => {
  const { cleanJob, shortSlug, googleJobsGaps, workplaceOf } = await import('../lib/careers.js');
  for (const type of ['Part-time', 'Contract', 'Hourly', 'Freelance']) assert.equal(cleanJob({ title: 'X', type, location: 'Remote', summary: 'S' }).value.type, type);
  assert.match(cleanJob({ title: 'X', type: 'Weekly', location: 'Remote', summary: 'S' }).error, /Hourly/);
  assert.equal(cleanJob({ title: 'X', type: 'Full-time', location: 'Pune', summary: 'S', workplace: 'moon' }).error, 'Workplace must be Remote, Hybrid or On-site.');
  assert.match(cleanJob({ title: 'X', type: 'Full-time', location: 'Pune', summary: 'S', country: 'India' }).error, /2-letter/);
  const c = cleanJob({ title: 'Senior Site Reliability Engineer – Kubernetes, Terraform & Multi-Cloud Platform Operations', type: 'Full-time', location: 'Hybrid – Jaipur', workplace: 'hybrid', country: 'in', summary: 'S',
    description: 'Para one   with  spaces.\r\n\r\n\r\n\r\nPara two\nsame paragraph.',
    responsibilities: '- dash\n• dot\n* star\n1. one\n2) two\n   \n  - indented', benefits: ['- remote', ''] }).value;
  assert.equal(c.slug, 'senior-site-reliability-engineer-kubernetes-terraform-and', 'auto slug ends on a whole word');
  assert.ok(c.slug.length <= 60);
  assert.equal(c.country, 'IN');
  assert.equal(c.description, 'Para one with spaces.\n\nPara two\nsame paragraph.');
  assert.deepEqual(c.responsibilities, ['dash', 'dot', 'star', 'one', 'two', 'indented']);
  assert.deepEqual(c.benefits, ['remote']);
  assert.equal(shortSlug('a-b'), 'a-b');
  // Older saved openings have no workplace: guessed from the location.
  assert.equal(workplaceOf({ location: 'Remote / Hybrid' }), 'remote');
  assert.equal(workplaceOf({ location: 'Jaipur office' }), 'onsite');
  assert.deepEqual(googleJobsGaps({ location: 'Remote', posted: '2027-01-01', responsibilities: ['a', 'b'], requirements: ['c', 'd'] }), []);
  assert.deepEqual(googleJobsGaps({ location: 'Office', workplace: 'onsite', posted: null, description: 'x'.repeat(200) }), ['posted date', 'city']);
  assert.match(googleJobsGaps({ location: 'Remote', posted: '2027-01-01', description: 'short' })[0], /full description/);

  const r = await admin('save_job', { job: { title: 'Test Platform Engineer', type: 'Full-time', workplace: 'onsite', location: 'Jaipur', city: 'Jaipur', summary: 'S', description: 'Long text. '.repeat(20).trim(), niceToHave: 'K8s', salary: '₹6–9 LPA' } });
  // Pay is never published: no salary field is stored or sent to the website, even if one is posted.
  assert.equal(r.status, 200);
  const L = await list();
  assert.deepEqual(L.jobs.find((x) => x.slug === 'test-platform-engineer').googleGaps, []);
  assert.deepEqual(L.options.workplaces, { remote: 'Remote', hybrid: 'Hybrid', onsite: 'On-site' });
  const pub = (await site()).jobs.find((x) => x.slug === 'test-platform-engineer');
  assert.equal('salary' in pub, false);
  assert.equal('salary' in L.jobs.find((x) => x.slug === 'test-platform-engineer'), false);
  assert.deepEqual([pub.workplace, pub.city, pub.country, pub.description, pub.niceToHave, pub.benefits], ['onsite', 'Jaipur', 'IN', 'Long text. '.repeat(20).trim(), ['K8s'], []]);
  await admin('delete_job', { id: 'test-platform-engineer' });
});

test('application email is validated; one voucher\'s page response carries no careers', async () => {
  assert.equal((await admin('save_settings', { applyEmail: 'not-an-email' })).status, 400);
  assert.equal((await admin('save_settings', { applyEmail: 'jobs@example.com' })).status, 200);
  assert.equal((await site()).applyEmail, 'jobs@example.com');
  const one = await call('public/catalogue', 'GET', { origin: SITE, query: '?slug=unknown-voucher' });
  assert.equal(one.status, 404);
  assert.equal((await admin('nope')).status, 400);
});
