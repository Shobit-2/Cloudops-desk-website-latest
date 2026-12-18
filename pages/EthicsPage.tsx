import React from 'react';
import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import FAQSection from '../components/FAQSection';

const link = 'text-primary-700 dark:text-primary-400 underline underline-offset-2';

const doList: React.ReactNode[] = [
  <>Help you understand and finish <strong>your own</strong> work through <Link to="/job-support" className={link}>online job support</Link>. You share your screen and do the typing; an engineer explains, suggests and reviews.</>,
  <>Keep you in control of your employer&apos;s systems. We never ask for passwords, access keys or VPN access, and we don&apos;t log in on your behalf.</>,
  <>Prepare you <strong>before</strong> interviews: <Link to="/mock-interview-preparation" className={link}>mock interviews</Link>, <Link to="/interview-preparation" className={link}>interview preparation</Link> and <Link to="/interview-support" className={link}>interview-day warm-ups and debriefs</Link>.</>,
  <>Write resumes and LinkedIn profiles from your real experience, with figures you can defend in an interview.</>,
  <>Coach certification study from the official exam guide, with hands-on labs.</>,
  <>Guide and review <Link to="/assignment-support" className={link}>take-home assignments</Link> so the work you submit is yours and you can explain every line.</>,
  <>Keep what you share confidential.</>,
];

const dontList: React.ReactNode[] = [
  <>Take interviews for anyone, join an interview call, or feed answers while an interview or assessment is in progress.</>,
  <>Do <Link to="/proxy-job-support" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">&quot;proxy&quot; job support</Link>, where someone else does your job in your name.</>,
  <>Take certification exams for anyone or use exam dumps.</>,
  <>Write assignments for you to submit as your own.</>,
  <>Invent experience, employers or results on a resume.</>,
  <>Promise placements, offers or exam scores. Outcomes depend on you and on the employer.</>,
];

const EthicsPage: React.FC = () => (
  <>
    <SEOHead
      title="Our Ethics: What CloudOpsDesk Does and Doesn't Do"
      description="How CloudOpsDesk works: guidance on your own work over screen share. No proxy interviews, no exam dumps, no credentials requested, no fake experience."
      canonical="/ethics"
    />
    <article className="pt-28 sm:pt-32 pb-16 px-4 sm:px-6 max-w-3xl mx-auto">
      <h1 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tight mb-6">
        Our Ethics: What We Do and Don&apos;t Do
      </h1>
      <p className="text-lg text-slate-600 dark:text-slate-300 leading-relaxed mb-10">
        Job support and interview help is a market where some providers sell <Link to="/proxy-support" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">proxy interviews</Link> or do the work in the client&apos;s
        name. We don&apos;t. This page sets out the lines we hold, so you know exactly what to expect before you contact us.
      </p>

      <section className="mb-10">
        <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">What we do</h2>
        <ul className="space-y-3 text-slate-600 dark:text-slate-300 leading-relaxed list-disc pl-5">
          {doList.map((t, i) => <li key={i}>{t}</li>)}
        </ul>
      </section>

      <section className="mb-10">
        <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">What we don&apos;t do</h2>
        <ul className="space-y-3 text-slate-600 dark:text-slate-300 leading-relaxed list-disc pl-5">
          {dontList.map((t, i) => <li key={i}>{t}</li>)}
        </ul>
        <p className="text-slate-600 dark:text-slate-300 leading-relaxed mt-4">
          If we see a request that crosses these lines, we decline it, and we may end an engagement that turns into one. This
          is also in our <Link to="/terms" className={link}>Terms of Service</Link>.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Your side: what to check with your employer</h2>
        <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
          Getting help with your work is normal; engineers ask colleagues, forums and mentors every day. What you can share is set
          by your contract. Before a session:
        </p>
        <ul className="space-y-3 text-slate-600 dark:text-slate-300 leading-relaxed list-disc pl-5">
          <li>Don&apos;t share proprietary source code, customer data, internal documents or credentials unless your employer allows it.</li>
          <li>Mask names, hostnames and account IDs, or reproduce the problem in a personal sandbox.</li>
          <li>If your contract restricts outside help, follow it.</li>
        </ul>
        <p className="text-slate-600 dark:text-slate-300 leading-relaxed mt-4">
          Our guide <Link to="/blog/what-is-it-job-support" className={link}>What is IT job support?</Link> covers these lines in more detail.
        </p>
      </section>

      <FAQSection faqs={[
        { question: 'Do you offer proxy interviews?', answer: 'No. We never take interviews for anyone, never join an interview call and never give answers while an interview or assessment is in progress. We help you prepare before the interview and review it afterwards.' },
        { question: 'Will you log in to my company systems?', answer: 'No. You stay in your own accounts and do the work yourself. We guide over screen share and never ask for passwords, access keys or VPN access.' },
        { question: 'Can you write my take-home assignment?', answer: 'No. We help you understand the brief, plan the approach and review your code, so the work you submit is your own and you can explain it in the follow-up round.' },
        { question: 'Do you use exam dumps for certifications?', answer: 'No. Exam dumps break the certification providers\' rules. We prepare you from the official exam guide with hands-on labs.' },
      ]} />
    </article>
  </>
);

export default EthicsPage;
