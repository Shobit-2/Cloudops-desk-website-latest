import React from 'react';
import { Briefcase, MapPin, Clock, Mail, MessageCircle, GraduationCap, ChevronDown } from 'lucide-react';
import GlassCard from './ui/GlassCard';
import SEOHead from './SEOHead';
import { applyMailto, applyWhatsappUrl, useLiveCareers, type Job } from '../data/careers';

// Openings are managed in the admin (admin.cloudopsdesk.in → Careers / job openings).
// Apply buttons are plain links: WhatsApp with the job in the message, or the visitor's email app. Nothing is collected here.
const btn = 'inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition-colors';

const JobCard: React.FC<{ job: Job; whatsapp: string; email: string }> = ({ job, whatsapp, email }) => {
  const details = job.responsibilities.length > 0 || job.requirements.length > 0;
  return (
    <GlassCard className="p-6 sm:p-8 flex flex-col group hover:border-sky-500/50 transition-all" hoverEffect>
      <div className="flex justify-between items-start mb-5">
        <div className="p-3 bg-sky-500/10 rounded-lg text-sky-500">
          <Briefcase className="w-6 h-6" />
        </div>
        <span className="px-3 py-1 bg-sky-500/10 text-sky-700 dark:text-sky-500 text-xs font-bold rounded-full uppercase tracking-wider">
          {job.type}
        </span>
      </div>

      <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-3">{job.title}</h2>

      <div className="flex flex-wrap gap-x-4 gap-y-2 mb-5 text-sm text-slate-500 dark:text-slate-400">
        <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {job.location}</span>
        {job.duration && <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {job.duration}</span>}
        {job.experience && <span className="flex items-center gap-1"><GraduationCap className="w-4 h-4" /> {job.experience}</span>}
      </div>

      <p className="text-slate-600 dark:text-slate-400 mb-5 leading-relaxed">{job.summary}</p>

      {details && (
        <details className="group/d mb-6 rounded-xl border border-slate-200 dark:border-white/10 px-4 py-3">
          <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-bold text-slate-800 dark:text-slate-200">
            Role details
            <ChevronDown className="w-4 h-4 transition-transform group-open/d:rotate-180" aria-hidden="true" />
          </summary>
          {job.responsibilities.length > 0 && <>
            <h3 className="mt-4 mb-2 text-xs font-black uppercase tracking-widest text-slate-500">What you will do</h3>
            <ul className="list-disc pl-5 space-y-1 text-sm text-slate-600 dark:text-slate-400">{job.responsibilities.map((x) => <li key={x}>{x}</li>)}</ul>
          </>}
          {job.requirements.length > 0 && <>
            <h3 className="mt-4 mb-2 text-xs font-black uppercase tracking-widest text-slate-500">What we look for</h3>
            <ul className="list-disc pl-5 space-y-1 text-sm text-slate-600 dark:text-slate-400">{job.requirements.map((x) => <li key={x}>{x}</li>)}</ul>
          </>}
        </details>
      )}

      <div className="mt-auto grid gap-3 sm:grid-cols-2">
        <a href={applyWhatsappUrl(whatsapp, job)} target="_blank" rel="noopener noreferrer"
          className={`${btn} bg-green-700 text-white hover:bg-green-800`} aria-label={`Apply for ${job.title} on WhatsApp`}>
          <MessageCircle className="w-4 h-4" /> Apply on WhatsApp
        </a>
        <a href={applyMailto(email, job)}
          className={`${btn} border border-slate-300 dark:border-white/15 text-slate-800 dark:text-slate-100 hover:border-sky-500 hover:text-sky-700 dark:hover:text-sky-400`} aria-label={`Email your resume for ${job.title}`}>
          <Mail className="w-4 h-4" /> Email your resume
        </a>
      </div>
    </GlassCard>
  );
};

const Careers: React.FC = () => {
  const { careers, whatsapp } = useLiveCareers();
  const email = careers.applyEmail;
  return (
    <>
    <SEOHead
      title="Careers at CloudOpsDesk | DevOps & Cloud Jobs"
      description="Join CloudOpsDesk: remote DevOps internships and cloud infrastructure roles working on real CI/CD, Terraform and AWS projects."
      canonical="/careers"
      // Kept out of the index for now; openings are managed in the admin and may be few or none.
      noindex
    />
    <section className="pt-28 sm:pt-32 pb-20 sm:pb-24 min-h-screen relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="mb-12 sm:mb-16 text-center">
          <h1 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white mb-6">
            Join Our Team
          </h1>
          <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-base sm:text-lg">
            We are looking for passionate individuals to help us grow and deliver great products to our clients.
          </p>
        </div>

        {careers.jobs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 mb-16">
            {careers.jobs.map((job) => <JobCard key={job.slug} job={job} whatsapp={whatsapp} email={email} />)}
          </div>
        ) : (
          <GlassCard className="p-8 sm:p-10 text-center mb-16">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No open roles right now</h2>
            <p className="text-slate-600 dark:text-slate-400">New openings are posted here first. You can still send us your resume below.</p>
          </GlassCard>
        )}

        <GlassCard className="p-8 sm:p-10 text-center bg-sky-500/5 border-sky-500/20">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{careers.jobs.length > 0 ? "Don't see a perfect fit?" : 'Want to work with us?'}</h2>
          <p className="text-slate-600 dark:text-slate-400 mb-6">
            We're always looking for talent. Send your resume to <a href={applyMailto(email)} className="text-sky-700 dark:text-sky-400 font-medium underline">{email}</a> or message us on WhatsApp and we'll keep you in mind.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3">
            <a href={applyWhatsappUrl(whatsapp)} target="_blank" rel="noopener noreferrer" className={`${btn} bg-green-700 text-white hover:bg-green-800`}>
              <MessageCircle className="w-4 h-4" /> Message us on WhatsApp
            </a>
            <a href={applyMailto(email)} className={`${btn} border border-slate-300 dark:border-white/15 text-slate-800 dark:text-slate-100 hover:border-sky-500`}>
              <Mail className="w-4 h-4" /> Email your resume
            </a>
          </div>
        </GlassCard>
      </div>
    </section>
    </>
  );
};

export default Careers;
