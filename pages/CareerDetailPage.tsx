import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Briefcase, CalendarDays, Clock, GraduationCap, Mail, MapPin, MessageCircle, Wallet } from 'lucide-react';
import SEOHead from '../components/SEOHead';
import NotFoundPage from '../components/NotFoundPage';
import { WORKPLACE_LABEL, applyMailto, applyWhatsappUrl, dateLabel, payLabel, isJobIndexable, jobPath, jobPostingSchema, paragraphs, useLiveCareers, workplaceOf, type Job } from '../data/careers';

// One opening: /careers/<slug>. Comes from the admin (Careers / job openings) like the list page.
const btn = 'inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition-colors';

const Section: React.FC<{ title: string; items?: string[] }> = ({ title, items }) => (items && items.length ? (
  <section className="mt-10">
    <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mb-4">{title}</h2>
    <ul className="space-y-3">
      {items.map((x, i) => (
        <li key={i} className="flex gap-3 text-slate-700 dark:text-slate-300 leading-relaxed">
          <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500" aria-hidden="true" />
          <span className="min-w-0 break-words">{x}</span>
        </li>
      ))}
    </ul>
  </section>
) : null);

const ApplyButtons: React.FC<{ job: Job; whatsapp: string; email: string; stacked?: boolean }> = ({ job, whatsapp, email, stacked }) => (
  <div className={`grid gap-3 ${stacked ? '' : 'sm:grid-cols-2'}`}>
    <a href={applyWhatsappUrl(whatsapp, job)} target="_blank" rel="noopener noreferrer" className={`${btn} bg-green-700 text-white hover:bg-green-800`}>
      <MessageCircle className="w-4 h-4" /> Apply on WhatsApp
    </a>
    <a href={applyMailto(email, job)} className={`${btn} border border-slate-300 dark:border-white/15 text-slate-800 dark:text-slate-100 hover:border-sky-500 hover:text-sky-700 dark:hover:text-sky-400`}>
      <Mail className="w-4 h-4" /> Email your resume
    </a>
  </div>
);

const CareerDetailPage: React.FC = () => {
  const { slug = '' } = useParams();
  const { careers, whatsapp, live } = useLiveCareers();
  const job = careers.jobs.find((j) => j.slug === slug);
  if (!job) return live || careers.jobs.length ? <NotFoundPage /> : null;
  const wp = workplaceOf(job);
  const schema = jobPostingSchema(job);
  const desc = `${job.title} at CloudOpsDesk: ${job.type}, ${job.location}. ${job.summary}`.replace(/\s+/g, ' ');
  // Long titles: keep the brand visible in search results.
  const pageTitle = job.title.length > 40 ? `${job.title} | CloudOpsDesk` : `${job.title} | Careers at CloudOpsDesk`;
  const facts = [
    { icon: Briefcase, label: 'Job type', value: job.type },
    // One box for where the job is: the location text, plus the workplace when the text doesn't already say it
    // ("Remote", "Hybrid – Jaipur" stay as written; "Jaipur" on an on-site role shows "On-site – Jaipur").
    { icon: MapPin, label: 'Location', value: /remote|hybrid|on-?site|office/i.test(job.location) ? job.location : `${WORKPLACE_LABEL[wp]} – ${job.location}` },
    job.experience && { icon: GraduationCap, label: 'Experience', value: job.experience },
    job.duration && { icon: Clock, label: 'Duration', value: job.duration },
    job.salary && { icon: Wallet, label: payLabel(job.type), value: job.salary },
    job.posted && { icon: CalendarDays, label: 'Posted', value: dateLabel(job.posted) },
    job.validThrough && { icon: CalendarDays, label: 'Apply by', value: dateLabel(job.validThrough) },
  ].filter(Boolean) as { icon: typeof Briefcase; label: string; value: string }[];
  const body = paragraphs(job.description);

  return (
    <>
      <SEOHead
        title={pageTitle}
        description={desc.length > 158 ? `${desc.slice(0, 155).replace(/\s+\S*$/, '')}…` : desc}
        canonical={jobPath(job)}
        parents={[{ name: 'Careers', path: '/careers' }]}
        schema={schema || undefined}
        noindex={!isJobIndexable(job)}
      />
      <article className="pt-28 sm:pt-32 pb-20 sm:pb-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <nav aria-label="Breadcrumb" className="mb-6 text-sm text-slate-500 dark:text-slate-400">
            <Link to="/careers" className="inline-flex items-center gap-1.5 py-1 font-bold text-sky-700 dark:text-sky-400 hover:underline">
              <ArrowLeft className="w-4 h-4" /> All openings
            </Link>
          </nav>

          <div className="grid lg:grid-cols-[minmax(0,1fr)_320px] gap-10 lg:gap-12 items-start">
            <div className="min-w-0">
              <span className="inline-block px-3 py-1 mb-4 bg-sky-500/10 text-sky-700 dark:text-sky-400 text-xs font-bold rounded-full uppercase tracking-wider">{job.type} · {WORKPLACE_LABEL[wp]}</span>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-slate-900 dark:text-white leading-tight break-words">{job.title}</h1>
              <p className="mt-5 text-lg text-slate-600 dark:text-slate-400 leading-relaxed">{job.summary}</p>

              <dl className="mt-8 grid grid-cols-2 gap-2.5 sm:gap-3">
                {facts.map((f) => (
                  <div key={f.label} className="flex items-start gap-2.5 sm:gap-3 rounded-xl border border-slate-200 dark:border-white/10 bg-white/60 dark:bg-white/5 px-3 py-2.5 sm:px-4 sm:py-3">
                    <f.icon className="w-4 h-4 sm:w-5 sm:h-5 mt-0.5 shrink-0 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                    <div className="min-w-0">
                      <dt className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-500">{f.label}</dt>
                      <dd className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white break-words">{f.value}</dd>
                    </div>
                  </div>
                ))}
              </dl>

              <div className="mt-8 lg:hidden"><ApplyButtons job={job} whatsapp={whatsapp} email={careers.applyEmail} /></div>

              {body.length > 0 && (
                <section className="mt-10">
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mb-4">About the role</h2>
                  <div className="space-y-4 text-slate-700 dark:text-slate-300 leading-relaxed">
                    {body.map((p, i) => <p key={i} className="whitespace-pre-line break-words">{p}</p>)}
                  </div>
                </section>
              )}
              <Section title="What you will do" items={job.responsibilities} />
              <Section title="What we look for" items={job.requirements} />
              <Section title="Nice to have" items={job.niceToHave} />
              <Section title="What we offer" items={job.benefits} />

              {/* Phones and tablets only: on desktop the sticky card beside the text already has the apply buttons. */}
              <section className="mt-12 lg:hidden rounded-2xl border border-sky-500/20 bg-sky-500/5 p-6 sm:p-8">
                <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">How to apply</h2>
                <p className="text-slate-600 dark:text-slate-400 mb-5">
                  Message us on WhatsApp with the role name, or email your resume to <a href={applyMailto(careers.applyEmail, job)} className="font-medium text-sky-700 dark:text-sky-400 underline break-words">{careers.applyEmail}</a> with the role in the subject line.
                </p>
                <ApplyButtons job={job} whatsapp={whatsapp} email={careers.applyEmail} />
              </section>
            </div>

            <aside className="hidden lg:block sticky top-28">
              <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 p-6 shadow-sm">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Apply for</p>
                <p className="mt-1 mb-5 text-lg font-black text-slate-900 dark:text-white leading-snug">{job.title}</p>
                <ApplyButtons job={job} whatsapp={whatsapp} email={careers.applyEmail} stacked />
                <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">Or email your resume to <a href={applyMailto(careers.applyEmail, job)} className="font-medium text-sky-700 dark:text-sky-400 underline break-words">{careers.applyEmail}</a> with the role in the subject line.</p>
                <p className="mt-3 text-xs text-slate-500">Nothing is collected on this website: WhatsApp or your email app opens with the role filled in.</p>
              </div>
            </aside>
          </div>
        </div>

      </article>
    </>
  );
};

export default CareerDetailPage;
