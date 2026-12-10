import React from 'react';
import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import QuoteForm from '../components/QuoteForm';
import FAQSection from '../components/FAQSection';

// Interview-day preparation: everything happens before, between and after interview rounds.
// We are never on the interview call and never assist while an interview is in progress.

const WHATSAPP =
  'https://wa.me/919509100704?text=' +
  encodeURIComponent("Hi CloudOpsDesk, I'm interested in Interview Day Prep. My interview is on [date/time, time zone] for [role/company].");

const schema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'Interview Day Preparation',
  serviceType: 'Interview coaching',
  provider: { '@type': 'Organization', name: 'CloudOpsDesk', url: 'https://cloudopsdesk.in' },
  areaServed: 'Worldwide',
  description:
    'Same-day and day-before technical interview preparation: a warm-up session with a working engineer, a role brief, a remote setup check, debriefs between rounds and a post-interview review.',
};

const steps = [
  {
    when: 'Day before or morning of',
    title: 'Warm-up session (60–90 min)',
    body: 'A working engineer in your stack runs rapid-fire questions based on the job description, listens to your introduction and two or three project stories, and walks through one design or troubleshooting scenario with you. You finish with a short list of answers to tighten, not a pile of new material.',
  },
  {
    when: 'Before the interview',
    title: 'Role and round brief',
    body: 'We turn the job description and whatever the recruiter has shared about the format into the topics most likely to come up. You also get a handful of good questions to ask the interviewer, so the last five minutes work for you.',
  },
  {
    when: '30 minutes before (remote interviews)',
    title: 'Setup check',
    body: 'Camera, microphone, lighting, screen sharing and the coding tool the company uses (CoderPad, HackerRank, a shared doc or a whiteboard app), plus a backup plan if your connection drops. It is a small thing that removes a lot of stress.',
  },
  {
    when: 'Between rounds',
    title: 'Round debrief (20–30 min)',
    body: 'In multi-round loops, call us after each round. We go over what was asked and where you hesitated, and fix the gap before the next round, because a weak spot from round one tends to come up again later.',
  },
  {
    when: 'After the interview',
    title: 'Review and follow-up',
    body: 'An honest review of how it went, a short thank-you note to the interviewer, and a practice plan if there is another stage. If an offer comes, we help you compare it and prepare for the salary conversation.',
  },
];

const InterviewSupportPage: React.FC = () => {
  return (
    <>
      <SEOHead
        title="Interview Day Prep: Same-Day Tech Interview Coaching"
        description="Interview tomorrow or today? Warm-up session with a working engineer, role brief, remote setup check, debriefs between rounds and a post-interview review."
        canonical="/interview-support"
        keywords="interview day preparation, last minute interview preparation, technical interview warm up, interview tomorrow help, interview coaching same day, between rounds interview debrief"
        schema={schema}
      />
      <section className="pt-32 pb-20 px-4 max-w-6xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-6">
          Interview Day Prep: Walk In Warmed Up, Not Worn Out
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-300 mb-4 max-w-3xl">
          Got a technical interview tomorrow, or later today? Spend an hour with a working engineer in your stack beforehand, get a quick debrief between rounds, and an honest review afterwards. The interview itself is all you.
        </p>
        <div className="flex flex-wrap gap-3 mb-8">
          <span className="bg-sky-100 dark:bg-sky-900/30 text-sky-800 dark:text-sky-300 px-3 py-1 rounded-full text-sm font-medium">Before, between and after rounds</span>
          <span className="bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 px-3 py-1 rounded-full text-sm font-medium">DevOps · Cloud · Data · Full Stack · QA</span>
          <span className="bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 px-3 py-1 rounded-full text-sm font-medium">IST, US and UK hours</span>
        </div>
        <a
          href={WHATSAPP}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-6 py-3 mb-12 bg-[#128C4A] hover:bg-[#0f7a40] text-white rounded-xl font-bold transition-colors"
        >
          Book a warm-up on WhatsApp
        </a>

        <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white mb-6">What you get on interview day</h2>
        <ol className="space-y-4 mb-12">
          {steps.map((s, i) => (
            <li key={s.title} className="bg-white dark:bg-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300 mb-1">{i + 1}. {s.when}</p>
              <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2">{s.title}</h3>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{s.body}</p>
            </li>
          ))}
        </ol>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Who it is for</h2>
            <ul className="space-y-3 text-slate-600 dark:text-slate-300 list-disc pl-5">
              <li>You have an interview in the next 24–48 hours and want one focused practice run instead of cramming.</li>
              <li>You are in a multi-round loop and want to fix weak spots between rounds.</li>
              <li>You have prepared, but nerves or rusty storytelling let you down last time.</li>
              <li>You interview remotely across time zones and want the setup sorted early.</li>
            </ul>
            <p className="text-slate-600 dark:text-slate-300 mt-4">
              Have a week or more? Start with <Link to="/mock-interview-preparation" className="underline font-semibold">mock interviews</Link> and
              structured <Link to="/interview-preparation" className="underline font-semibold">interview preparation</Link> instead. Interview-day prep works best on top of that. Still waiting for interview calls? Our{' '}
              <Link to="/job-application" className="underline font-semibold">job application service</Link> applies to matching jobs for you every day.
            </p>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Stacks we cover</h2>
            <ul className="space-y-3 text-slate-600 dark:text-slate-300 list-disc pl-5">
              <li>DevOps and SRE: AWS, Azure, Kubernetes, Terraform, CI/CD, Linux</li>
              <li>Full stack: Java, Python, Node.js, React</li>
              <li>Data engineering: SQL, Spark, Snowflake, Kafka, Airflow</li>
              <li>AI/ML and MLOps</li>
              <li>QA automation: Selenium, API and performance testing</li>
              <li>System design and behavioural rounds</li>
            </ul>
          </div>
        </div>

        <div className="bg-sky-50 dark:bg-sky-900/10 border border-sky-200 dark:border-sky-800 rounded-2xl p-8 mb-12">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">What we don&apos;t do</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
            We are never on your interview call, we don&apos;t feed answers while an interview or assessment is in progress, and we never take an interview or exam for anyone.
            Doing that would mislead an employer, and if it were discovered it could cost you the offer or the job.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            What we do is make sure you walk in prepared and calm, and help you learn from each round. Read more in our{' '}
            <Link to="/blog/what-is-it-job-support" className="underline font-semibold">guide to ethical IT support</Link> and our{' '}
            <Link to="/terms" className="underline font-semibold">terms</Link>.
          </p>
        </div>

        <FAQSection faqs={[
          { question: 'How soon can I book a warm-up session?', answer: 'Message us on WhatsApp with your interview date, time and time zone, the role and your main stack. If you book at least 24 hours ahead, we can usually confirm an engineer the same day. Same-day sessions depend on who is free, and we will tell you straight away whether we can make it.' },
          { question: 'What happens in the warm-up session?', answer: 'About 60–90 minutes on a video call: your introduction, two or three project stories, rapid-fire questions from the job description and one design or troubleshooting scenario. You leave with a short list of points to tighten, not new topics to learn.' },
          { question: 'Do you help during the interview itself?', answer: 'No. We are never on the call and do not assist while an interview or online assessment is in progress. All our help happens before, between and after rounds.' },
          { question: 'How do round debriefs work?', answer: 'Book them along with your warm-up. After each round you call us for 20–30 minutes; we go through what was asked, where you were unsure, and what to brush up on before the next round.' },
          { question: 'Can you help with system design and senior rounds?', answer: 'Yes. For senior and lead roles the warm-up usually focuses on structuring a design answer, discussing trade-offs out loud and telling strong leadership stories. For deeper practice, see our system design mock interviews.' },
          { question: 'Who will I work with?', answer: 'A working engineer in your stack who knows how technical rounds are run. They give you direct, honest feedback.' },
        ]} />

        <div className="mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Related services</h2>
          <div className="flex flex-wrap gap-3">
            <Link to="/interview-preparation" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Interview Preparation</Link>
            <Link to="/mock-interview-preparation" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Mock Interviews</Link>
            <Link to="/devops-mock-interview" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">DevOps Mock Interview</Link>
            <Link to="/system-design-mock-interview" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">System Design Mock</Link>
            <Link to="/resume-linkedin-optimization" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Resume &amp; LinkedIn</Link>
            <Link to="/job-application" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Job Application Service</Link>
          </div>
        </div>

        <QuoteForm />
      </section>
    </>
  );
};

export default InterviewSupportPage;
