// Job openings for /careers. The admin (admin.cloudopsdesk.in → Careers) is the source: openings come with the voucher
// catalogue (catalogue.careers), embedded in the prerendered page and refreshed live in the browser.
// FALLBACK is only for an admin that doesn't send openings yet (before it is deployed); an empty list from the admin
// means "no openings right now".
import { useEffect, useState } from 'react';
import { DEFAULT_WHATSAPP, VOUCHER_API, initialCatalogue, type Catalogue } from './vouchers';

export interface Job {
  slug: string; title: string; type: string; location: string;
  duration: string | null; experience: string | null; summary: string;
  responsibilities: string[]; requirements: string[];
  posted: string | null; validThrough: string | null;
}
export interface Careers { applyEmail: string; jobs: Job[] }
export type CatalogueWithCareers = Catalogue & { careers?: Careers };

export const DEFAULT_APPLY_EMAIL = 'cloudopsdesk@gmail.com';
export const FALLBACK_CAREERS: Careers = {
  applyEmail: DEFAULT_APPLY_EMAIL,
  jobs: [
    { slug: 'junior-devops-engineer-intern', title: 'Junior DevOps Engineer (Intern)', type: 'Internship', location: 'Remote', duration: '6 Months', experience: null,
      summary: 'Work on CI/CD pipelines and learn cloud infrastructure management using Terraform and AWS.', responsibilities: [], requirements: [], posted: null, validThrough: null },
    { slug: 'cloud-infrastructure-associate', title: 'Cloud Infrastructure Associate', type: 'Full-time', location: 'Remote / Hybrid', duration: 'Permanent', experience: null,
      summary: 'Help build and manage scalable cloud architectures for our international clients.', responsibilities: [], requirements: [], posted: null, validThrough: null },
  ],
};

export const careersFrom = (c: CatalogueWithCareers): Careers => (c.careers && Array.isArray(c.careers.jobs) ? c.careers : FALLBACK_CAREERS);

// Starts from the embedded data (same as the prerendered HTML), then the live list from the admin.
export function useLiveCareers(): { careers: Careers; whatsapp: string } {
  const [state, setState] = useState(() => {
    const c = initialCatalogue() as CatalogueWithCareers;
    return { careers: careersFrom(c), whatsapp: c.settings?.whatsapp || DEFAULT_WHATSAPP };
  });
  useEffect(() => {
    let off = false;
    fetch(`${VOUCHER_API}/catalogue`, { headers: { accept: 'application/json' } })
      .then((r) => (r.ok ? (r.json() as Promise<CatalogueWithCareers>) : Promise.reject(new Error(String(r.status)))))
      .then((c) => { if (!off) setState({ careers: careersFrom(c), whatsapp: c.settings?.whatsapp || DEFAULT_WHATSAPP }); }, () => {});
    return () => { off = true; };
  }, []);
  return state;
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
