// Job openings for /careers. The admin (admin.cloudopsdesk.in → Careers) is the source: openings come with the voucher
// catalogue (catalogue.careers), embedded in the prerendered page and refreshed live in the browser.
// FALLBACK is only for an admin that doesn't send openings yet (before it is deployed); an empty list from the admin
// means "no openings right now".
import { useEffect, useState } from 'react';
import { DEFAULT_WHATSAPP, VOUCHER_API, initialCatalogue, type Catalogue } from './vouchers';

export type Workplace = 'remote' | 'hybrid' | 'onsite';
export interface Job {
  slug: string; title: string; type: string; location: string;
  duration: string | null; experience: string | null; summary: string;
  responsibilities: string[]; requirements: string[];
  posted: string | null; validThrough: string | null;
  // Added with job pages; optional so an older admin response still works.
  workplace?: Workplace; city?: string | null; country?: string; salary?: string | null;
  description?: string | null; niceToHave?: string[]; benefits?: string[];
}
export interface Careers { applyEmail: string; jobs: Job[] }
export type CatalogueWithCareers = Catalogue & { careers?: Careers };

export const DEFAULT_APPLY_EMAIL = 'cloudopsdesk@gmail.com';
export const FALLBACK_CAREERS: Careers = {
  applyEmail: DEFAULT_APPLY_EMAIL,
  jobs: [
    { slug: 'junior-devops-engineer-intern', title: 'Junior DevOps Engineer (Intern)', type: 'Internship', location: 'Remote', duration: '6 Months', experience: null,
      summary: 'Work on CI/CD pipelines and learn cloud infrastructure management using Terraform and AWS.', responsibilities: [], requirements: [], posted: null, validThrough: null, workplace: 'remote', country: 'IN' },
    { slug: 'cloud-infrastructure-associate', title: 'Cloud Infrastructure Associate', type: 'Full-time', location: 'Remote / Hybrid', duration: 'Permanent', experience: null,
      summary: 'Help build and manage scalable cloud architectures for our international clients.', responsibilities: [], requirements: [], posted: null, validThrough: null, workplace: 'remote', country: 'IN' },
  ],
};

export const careersFrom = (c: CatalogueWithCareers): Careers => (c.careers && Array.isArray(c.careers.jobs) ? c.careers : FALLBACK_CAREERS);

// Starts from the embedded data (same as the prerendered HTML), then the live list from the admin.
// built: openings that were in the site build, i.e. that have their own /careers/<slug> page.
export function useLiveCareers(): { careers: Careers; whatsapp: string; live: boolean; built: Set<string> } {
  const [state, setState] = useState(() => {
    const c = initialCatalogue() as CatalogueWithCareers;
    return { careers: careersFrom(c), whatsapp: c.settings?.whatsapp || DEFAULT_WHATSAPP, live: false };
  });
  const [built] = useState(() => new Set(careersFrom(initialCatalogue() as CatalogueWithCareers).jobs.map((j) => j.slug)));
  useEffect(() => {
    let off = false;
    fetch(`${VOUCHER_API}/catalogue`, { headers: { accept: 'application/json' } })
      .then((r) => (r.ok ? (r.json() as Promise<CatalogueWithCareers>) : Promise.reject(new Error(String(r.status)))))
      .then((c) => { if (!off) setState({ careers: careersFrom(c), whatsapp: c.settings?.whatsapp || DEFAULT_WHATSAPP, live: true }); }, () => {});
    return () => { off = true; };
  }, []);
  return { ...state, built };
}

export function applyWhatsappUrl(number: string, job?: Job) {
  const text = job
    ? `Hello CloudOpsDesk,\n\nI would like to apply for the ${job.title} (${job.type}, ${job.location}) opening.\n\nName:\nExperience:\nCurrent location:\n\nI can share my resume here.`
    : 'Hello CloudOpsDesk,\n\nI would like to be considered for future openings.\n\nName:\nExperience:\nSkills:\n\nI can share my resume here.';
  return `https://wa.me/${number || DEFAULT_WHATSAPP}?text=${encodeURIComponent(text)}`;
}

export function applyMailto(email: string, job?: Job) {
  const subject = job ? `Application: ${job.title}` : 'Application: future openings';
  const body = job
    ? `Hello CloudOpsDesk,\n\nI would like to apply for the ${job.title} opening. My resume is attached.\n\nName:\nPhone / WhatsApp:\nExperience:\n`
    : 'Hello CloudOpsDesk,\n\nPlease consider me for future openings. My resume is attached.\n\nName:\nPhone / WhatsApp:\nSkills:\n';
  return `mailto:${email || DEFAULT_APPLY_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export const jobPath = (j: Pick<Job, 'slug'>) => `/careers/${j.slug}`;
export const WORKPLACE_LABEL: Record<Workplace, string> = { remote: 'Remote', hybrid: 'Hybrid', onsite: 'On-site' };
export const workplaceOf = (j: Job): Workplace => j.workplace || (/remote/i.test(j.location) ? 'remote' : 'onsite');
export const paragraphs = (t?: string | null) => (t ? t.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean) : []);

// "1 Jan 2027" from an ISO date, without time-zone shifts.
export function dateLabel(iso: string | null | undefined) {
  if (!iso) return null;
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1]} ${y}`;
}

// Google's employmentType values; hourly work is contract work paid by the hour.
const EMPLOYMENT: Record<string, string> = { 'Full-time': 'FULL_TIME', 'Part-time': 'PART_TIME', Internship: 'INTERN', Contract: 'CONTRACTOR', Hourly: 'CONTRACTOR', Freelance: 'CONTRACTOR' };

// Label for the pay box: a salary for employees, a stipend for interns, a rate for contract / hourly / freelance work.
export const payLabel = (type: string) => (type === 'Internship' ? 'Stipend' : type === 'Full-time' || type === 'Part-time' ? 'Salary' : 'Pay');
const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Google job results (JobPosting) need a posted date, and a city for hybrid / on-site roles. Without them the page is
// still indexed, just without job-posting data: nothing is made up to fill the gap.
// A job page goes to search engines only with a real description (same idea as short voucher pages): a 200+ character
// description, or at least 4 responsibilities / requirements. Shorter openings are shown but noindex.
export const isJobIndexable = (j: Job) => (j.description || '').length >= 200 || j.responsibilities.length + j.requirements.length >= 4;

export function jobPostingSchema(j: Job, base = 'https://cloudopsdesk.in') {
  const wp = workplaceOf(j);
  if (!isJobIndexable(j) || !j.posted || (wp !== 'remote' && !j.city)) return null;
  const country = j.country || 'IN';
  const list = (h: string, xs?: string[]) => (xs && xs.length ? `<h3>${h}</h3><ul>${xs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '');
  const description = [
    ...paragraphs(j.description || j.summary).map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`),
    list('Responsibilities', j.responsibilities), list('Requirements', j.requirements), list('Nice to have', j.niceToHave), list('What we offer', j.benefits),
  ].join('');
  return {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: j.title,
    description,
    datePosted: j.posted,
    ...(j.validThrough ? { validThrough: `${j.validThrough}T23:59:59+05:30` } : {}),
    employmentType: EMPLOYMENT[j.type] || 'OTHER',
    hiringOrganization: { '@type': 'Organization', name: 'CloudOpsDesk', sameAs: base, logo: `${base}/icon-512.png` },
    ...(wp === 'remote'
      ? { jobLocationType: 'TELECOMMUTE', applicantLocationRequirements: { '@type': 'Country', name: country } }
      : { jobLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: j.city, addressCountry: country } } }),
    directApply: false,
    url: `${base}${jobPath(j)}`,
  };
}
