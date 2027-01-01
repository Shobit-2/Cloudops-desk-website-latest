// Job openings for the website's /careers page. Kept in app_state ('careers') as one small JSON document:
// { jobs: [...], applyEmail }. The public catalogue (/api/public/catalogue) carries the active jobs, so the
// website shows changes within about a minute and "Publish to website" rebuilds the prerendered page.
import { db } from './db.js';
import { slugify } from './vouchers.js';

// Hourly: paid per hour worked (any hours). Contract: fixed term or project. Freelance: per task / deliverable.
export const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Hourly', 'Freelance', 'Internship'];
// remote: anyone in `country` can apply; hybrid / onsite: work from `city`, `country` (needed for Google job results).
export const WORKPLACES = { remote: 'Remote', hybrid: 'Hybrid', onsite: 'On-site' };
const COUNTRY = /^[A-Z]{2}$/;
export const MAX_JOBS = 50;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
// Dates are India dates (the team works in IST): "today" flips at midnight IST, not UTC.
export const todayIst = (d = new Date()) => d.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

// The two openings the site listed before careers moved to the admin; shown until the owner saves their own list.
export const DEFAULT_CAREERS = {
  applyEmail: 'cloudopsdesk@gmail.com',
  jobs: [
    { id: 'junior-devops-engineer-intern', slug: 'junior-devops-engineer-intern', title: 'Junior DevOps Engineer (Intern)', type: 'Internship', location: 'Remote', duration: '6 Months', experience: null,
      summary: 'Work on CI/CD pipelines and learn cloud infrastructure management using Terraform and AWS.', responsibilities: [], requirements: [], active: true, sort: 0, posted: null, validThrough: null },
    { id: 'cloud-infrastructure-associate', slug: 'cloud-infrastructure-associate', title: 'Cloud Infrastructure Associate', type: 'Full-time', location: 'Remote / Hybrid', duration: 'Permanent', experience: null,
      summary: 'Help build and manage scalable cloud architectures for our international clients.', responsibilities: [], requirements: [], active: true, sort: 1, posted: null, validThrough: null },
  ],
};

const str = (v, max) => (v == null ? null : String(v).trim().slice(0, max) || null);
// One item per line. Pasted bullets ("- ", "• ", "* ", "1. ", "2) ") are removed so lists from a document work.
const BULLET = /^\s*(?:[-*•·–—▪●◦]|\d{1,2}[.)])\s+/;
const lines = (v, max) => (Array.isArray(v) ? v : String(v ?? '').split(/\r?\n/)).map((s) => str(String(s ?? '').replace(BULLET, ''), 300)).filter(Boolean).slice(0, max);
// Long text: paragraphs separated by blank lines; extra spaces and 3+ newlines collapsed.
const longText = (v, max) => {
  const t = String(v ?? '').replace(/\r\n?/g, '\n').split('\n').map((l) => l.replace(/[ \t]+/g, ' ').trim()).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  return t ? t.slice(0, max) : null;
};
// Older saved openings have no workplace: guessed from the location text.
export const workplaceOf = (j) => (Object.hasOwn(WORKPLACES, j.workplace) ? j.workplace : /remote/i.test(j.location || '') ? 'remote' : 'onsite');

export async function getCareers(sql = db()) {
  const [row] = await sql`SELECT value FROM app_state WHERE key = 'careers'`;
  const v = row?.value;
  if (!v || !Array.isArray(v.jobs)) return structuredClone(DEFAULT_CAREERS);
  return { applyEmail: v.applyEmail || DEFAULT_CAREERS.applyEmail, jobs: v.jobs };
}

export const saveCareers = (sql, careers) => sql`INSERT INTO app_state (key, value, updated_at) VALUES ('careers', ${sql.json(careers)}, now())
  ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`;

// Validates one opening from the admin form. Returns { value } or { error }.
export function shortSlug(s, max = 60) {
  if (s.length <= max) return s;
  const cut = s.slice(0, max + 1);
  const i = cut.lastIndexOf('-');
  return (i > 20 ? cut.slice(0, i) : s.slice(0, max)).replace(/-+$/, '');
}

export function cleanJob(x) {
  if (!x || typeof x !== 'object') return { error: 'Missing opening.' };
  const title = str(x.title, 120);
  if (!title) return { error: 'Job title is required (up to 120 characters).' };
  if (!JOB_TYPES.includes(x.type)) return { error: `Job type must be one of: ${JOB_TYPES.join(', ')}.` };
  const location = str(x.location, 80);
  if (!location) return { error: 'Location is required, for example "Remote" or "Jaipur (on-site)".' };
  const summary = str(x.summary, 600);
  if (!summary) return { error: 'Add a short description (up to 600 characters).' };
  const workplace = x.workplace == null || x.workplace === '' ? workplaceOf({ location }) : x.workplace;
  if (!Object.hasOwn(WORKPLACES, workplace)) return { error: 'Workplace must be Remote, Hybrid or On-site.' };
  const country = String(x.country || 'IN').trim().toUpperCase();
  if (!COUNTRY.test(country)) return { error: 'Country: a 2-letter code such as IN, US or GB.' };
  // Auto slug: whole words only, up to 60 characters (a long title must not end in a cut-off word).
  const slug = x.slug ? String(x.slug).trim() : shortSlug(slugify(title));
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 80) return { error: 'Slug: lowercase letters, digits and hyphens.' };
  for (const k of ['posted', 'validThrough']) if (x[k] && !DATE.test(String(x[k]))) return { error: 'Dates must be YYYY-MM-DD.' };
  if (x.posted && x.validThrough && x.validThrough < x.posted) return { error: '"Apply by" date is before the posted date.' };
  return { value: {
    slug, title, type: x.type, location,
    workplace, city: str(x.city, 80), country,
    duration: str(x.duration, 60), experience: str(x.experience, 60), salary: str(x.salary, 80), summary,
    description: longText(x.description, 8000),
    responsibilities: lines(x.responsibilities, 30), requirements: lines(x.requirements, 30),
    niceToHave: lines(x.niceToHave, 30), benefits: lines(x.benefits, 30),
    active: x.active !== false, sort: Number.isInteger(Number(x.sort)) ? Number(x.sort) : 0,
    posted: x.posted || null, validThrough: x.validThrough || null,
  } };
}

export function cleanApplyEmail(v) {
  const e = str(v, 120);
  return e && EMAIL.test(e) ? { value: e } : { error: 'Enter a valid email address for applications.' };
}

// What the website gets: active openings whose "apply by" date hasn't passed, in the admin's order.
export function publicCareers(careers, today = todayIst()) {
  return {
    applyEmail: careers.applyEmail,
    jobs: careers.jobs
      .filter((j) => j.active && (!j.validThrough || j.validThrough >= today))
      .sort((a, b) => a.sort - b.sort || a.title.localeCompare(b.title))
      .map((j) => ({
        slug: j.slug, title: j.title, type: j.type, location: j.location,
        workplace: workplaceOf(j), city: j.city || null, country: j.country || 'IN',
        duration: j.duration || null, experience: j.experience || null, salary: j.salary || null,
        summary: j.summary, description: j.description || null,
        responsibilities: j.responsibilities || [], requirements: j.requirements || [], niceToHave: j.niceToHave || [], benefits: j.benefits || [],
        posted: j.posted || null, validThrough: j.validThrough || null,
      })),
  };
}

// What Google needs to index the opening's page and list it in its job results (JobPosting): a real description, a
// posted date, and for hybrid / on-site roles a city. Shown in the admin so the owner can fill the gap; the website adds the data only when ready.
export function googleJobsGaps(j) {
  const gaps = [];
  // Same rule as the website (data/careers.ts isJobIndexable): short openings are shown but kept out of Google.
  if ((j.description || '').length < 200 && (j.responsibilities || []).length + (j.requirements || []).length < 4) gaps.push('a full description (200+ characters, or 4+ responsibilities/requirements)');
  if (!j.posted) gaps.push('posted date');
  if (workplaceOf(j) !== 'remote' && !j.city) gaps.push('city');
  return gaps;
}
