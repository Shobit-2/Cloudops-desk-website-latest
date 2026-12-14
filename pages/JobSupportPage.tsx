import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import SEOHead from '../components/SEOHead';
import QuoteForm from '../components/QuoteForm';
import EthicsNote from '../components/EthicsNote';
import FAQSection from '../components/FAQSection';
import { siteLinkGroups } from '../data/siteLinks';

const BASE_URL = 'https://cloudopsdesk.in';
const WHATSAPP = 'https://wa.me/919509100704';
const link = 'text-primary-700 dark:text-primary-400 underline underline-offset-2';
const card = 'bg-white dark:bg-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm mb-8';
const h2 = 'text-2xl font-black text-slate-900 dark:text-white mb-4';
const para = 'text-slate-600 dark:text-slate-300 leading-relaxed mb-4 last:mb-0';
const list = 'list-disc pl-5 space-y-3 text-slate-600 dark:text-slate-300 leading-relaxed mb-4';

const schema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'Online Job Support',
  serviceType: 'Online IT job support',
  description:
    'Online job support for IT professionals. An experienced engineer guides you over screen share while you do the work on your own project, across DevOps, cloud, development, data, QA and enterprise platforms.',
  url: `${BASE_URL}/job-support`,
  provider: { '@type': 'Organization', name: 'CloudOpsDesk', url: BASE_URL },
  areaServed: ['IN', 'GB', 'US', 'AU'],
  audience: { '@type': 'Audience', audienceType: 'IT professionals, freshers and contract engineers' },
  availableChannel: { '@type': 'ServiceChannel', serviceUrl: WHATSAPP },
};

// Technology pages grouped for reading. Labels come from data/siteLinks so the link text is always
// the page's exact name, and any job-support page not listed here still appears under "More".
const techGroups: { heading: string; paths: string[] }[] = [
  { heading: 'Cloud and DevOps', paths: ['/devops-job-support', '/aws-job-support', '/azure-job-support', '/gcp-job-support', '/cloud-job-support', '/kubernetes-job-support', '/terraform-job-support', '/linux-job-support'] },
  { heading: 'Software development', paths: ['/java-job-support', '/python-job-support', '/dotnet-job-support', '/nodejs-job-support', '/golang-job-support', '/react-job-support', '/angular-job-support', '/full-stack-job-support'] },
  { heading: 'Data and AI', paths: ['/data-engineer-job-support', '/azure-data-engineer-job-support', '/pyspark-job-support', '/snowflake-job-support', '/informatica-job-support', '/power-bi-job-support', '/ai-ml-job-support'] },
  { heading: 'Testing', paths: ['/qa-job-support', '/selenium-job-support'] },
  { heading: 'Enterprise platforms', paths: ['/sap-job-support', '/salesforce-job-support', '/servicenow-job-support', '/workday-job-support', '/oracle-epm-job-support'] },
];
const jobSupportLinks = siteLinkGroups.find((g) => g.heading === 'Job Support')!.links.filter((l) => l.path !== '/job-support');
const labelFor = (path: string) => jobSupportLinks.find((l) => l.path === path)?.label ?? path;
const grouped = new Set(techGroups.flatMap((g) => g.paths));
const ungrouped = jobSupportLinks.filter((l) => !grouped.has(l.path)).map((l) => l.path);
const allTechGroups = ungrouped.length ? [...techGroups, { heading: 'More', paths: ungrouped }] : techGroups;

const timeZones = [
  { region: 'India (IST)', hours: '09:00 to 17:00, same time', note: 'Day, evening and weekend slots' },
  { region: 'United Kingdom (GMT / BST)', hours: '14:30 to 22:30 in winter, 13:30 to 21:30 in summer', note: 'UK morning falls in the Indian afternoon' },
  { region: 'US East (ET)', hours: '19:30 to 03:30 in winter, 18:30 to 02:30 in summer', note: 'Most sessions in your morning or around standup' },
  { region: 'US West (PT)', hours: '22:30 to 06:30 in winter, 21:30 to 05:30 in summer', note: 'Book a fixed slot in advance' },
  { region: 'Australia East (AEST / AEDT)', hours: '03:30 to 11:30 in summer, 04:30 to 12:30 in winter', note: 'Your afternoon overlaps the Indian morning' },
];

const comparison: { row: string; support: string; training: string; freelancing: string }[] = [
  { row: 'What it is', support: 'An engineer guides you on tasks from your own job', training: 'A course that teaches a tool or skill from the start', freelancing: 'You hire someone to deliver a piece of work' },
  { row: 'Who does the work', support: 'You do. The engineer explains and reviews', training: 'You, on practice projects', freelancing: 'The freelancer' },
  { row: 'What you work on', support: 'Your real tickets, code and environment', training: 'Labs and sample projects', freelancing: 'A defined deliverable in a contract' },
  { row: 'Best when', support: 'You have a job and need to deliver while you learn', training: 'You are preparing for a role or a switch', freelancing: 'Your company openly buys outside help for a task' },
  { row: 'Typical length', support: 'A few sessions up to several months', training: 'A fixed syllabus over weeks', freelancing: 'Until the deliverable is done' },
  { row: 'What you end with', support: 'Delivered work and skills you can repeat alone', training: 'Fundamentals and a portfolio', freelancing: 'Work you did not do yourself' },
];

const testimonials = [
  { name: 'Arjun', role: 'DevOps Engineer', quote: "I recently moved into a DevOps role where most of the work involved AWS, Kubernetes and Terraform. I was comfortable with the basics but struggled when it came to handling actual project tasks. The sessions helped me understand what was happening instead of just following commands. I've become much more comfortable handling deployments and troubleshooting issues on my own." },
  { name: 'Karthik', role: 'Azure Cloud Engineer', quote: "My new project involved Azure services that I hadn't worked with extensively before. I needed someone who could help me understand the architecture and work through some of the implementation challenges. The guidance was useful, especially when dealing with Terraform configurations and networking. It saved me a lot of time going back and forth through documentation." },
  { name: 'Marcus', role: 'Kubernetes / DevOps Engineer', quote: "Had a few issues with our Kubernetes deployment that I couldn't figure out despite spending hours debugging. We connected over a screen-sharing session and went through the logs, configurations and deployment setup step by step. What I appreciated most was the explanation behind the fix. I learned quite a bit during the session." },
];

const CTA: React.FC<{ message: string }> = ({ message }) => (
  <div className="flex flex-col sm:flex-row flex-wrap gap-3">
    <a href={`${WHATSAPP}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer"
      className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary-700 text-white rounded-xl font-bold hover:bg-primary-800 transition-colors">
      Talk to an engineer on WhatsApp <ArrowRight className="w-4 h-4" />
    </a>
    <a href="#quote" className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-primary-500 transition-colors">
      Request a free consultation
    </a>
  </div>
);

const JobSupportPage: React.FC = () => {
  return (
    <>
      <SEOHead
        title="Online Job Support: Real-Time Help for IT Professionals"
        description="Online job support for IT professionals. A senior engineer guides you on your real tasks over screen share, in India, UK, US and Australia time zones."
        canonical="/job-support"
        keywords="online job support, job support, it job support, online it job support, real time job support, devops job support, cloud job support"
        schema={schema}
      />
      <section className="pt-28 sm:pt-32 pb-12 px-4 max-w-5xl mx-auto">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tight mb-6">
          Online Job Support for IT Professionals
        </h1>
        <p className="text-lg text-slate-700 dark:text-slate-200 leading-relaxed mb-4 max-w-3xl">
          Online job support is a service where an experienced engineer helps you with tasks from your own IT job over a live
          screen-share session. You share your screen and do the typing, and the engineer explains the problem, suggests the
          next step and reviews your work. It suits working professionals who must deliver on a real project while they learn
          an unfamiliar tool or stack.
        </p>
        <p className="text-lg text-slate-600 dark:text-slate-300 leading-relaxed mb-6 max-w-3xl">
          CloudOpsDesk engineers work in India and cover {jobSupportLinks.length} technologies, from DevOps and cloud to Java, data engineering,
          SAP and Salesforce. Sessions run in Indian, UK, US and Australian working hours.
        </p>
        <div className="flex flex-wrap gap-2 mb-8">
          {['You stay in your own systems', 'No passwords or VPN access shared', `${jobSupportLinks.length} technologies`, 'India, UK, US and Australia hours'].map((t) => (
            <span key={t} className="bg-sky-100 dark:bg-sky-900/30 text-sky-800 dark:text-sky-300 px-3 py-1 rounded-full text-sm font-medium">{t}</span>
          ))}
        </div>
        <div className="mb-12">
          <CTA message="Hi CloudOpsDesk, I'm interested in online job support." />
        </div>

        <div className={card}>
          <h2 className={h2}>How an Online Job Support Session Works</h2>
          <p className={para}>
            Every session follows one rule: you type, the engineer guides. You stay logged in to your own laptop and accounts,
            so your employer&apos;s systems never leave your control. A typical first session goes like this:
          </p>
          <ol className="list-decimal pl-5 space-y-3 text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            <li>You message us on WhatsApp with your role, your tech stack, your shift and the task that worries you most.</li>
            <li>We match you with an engineer who works with that stack and agree a time inside your working hours.</li>
            <li>You join a video call and share your screen. You walk the engineer through the ticket, the error or the part of the codebase you are stuck on.</li>
            <li>The engineer reads along, asks questions and explains what the output means. Together you find the cause and plan the fix in small steps.</li>
            <li>You make the change yourself: you run the commands, write the code and open the pull request. The engineer reviews it with you before you push.</li>
            <li>Before the call ends, the engineer explains why the problem happened and how to spot it next time, and you agree what you will finish before the next session.</li>
          </ol>
          <p className={para}>
            Between sessions you can send short questions, error messages or a draft pull request. Before the first call it helps
            to collect the exact error text, the step that failed, what changed recently and a rough picture of your setup. Remove
            tokens, customer data and internal hostnames from anything you share.
          </p>
        </div>

        <div className={card}>
          <h2 className={h2}>What We Do</h2>
          <p className={para}>Most requests come from a specific piece of work that is due soon. These are the things engineers help with most often:</p>
          <ul className={list}>
            <li>Debugging errors that block a release, such as a failing pipeline, a pod that will not start or a query that times out.</li>
            <li>Understanding an unfamiliar codebase or architecture in your first weeks on a project.</li>
            <li>Breaking a large ticket into steps and estimating it before sprint planning.</li>
            <li>Reviewing your code, Terraform plans or configuration before you raise a pull request.</li>
            <li>Working through a production incident with you and writing up the root cause afterwards.</li>
            <li>Preparing for a design review, a demo or a handover where you need to explain your work.</li>
            <li>Planning a migration or an upgrade, such as a Kubernetes version bump or a move to a new cloud service.</li>
          </ul>
          <h3 className="font-bold text-slate-900 dark:text-white mb-2 mt-6">What we don&apos;t do</h3>
          <p className={para}>
            We don&apos;t log in to your employer&apos;s systems, ask for credentials, join meetings as you or do your work in
            your name. That kind of arrangement is called proxy job support. Read{' '}
            <Link to="/proxy-job-support" className={link}>what proxy job support is and why we don&apos;t offer it</Link>, and
            the full list of lines we hold on our <Link to="/ethics" className={link}>ethics page</Link>.
          </p>
        </div>

        <div className={card}>
          <h2 className={h2}>Technologies Covered</h2>
          <p className={para}>
            Each technology has its own page with the problems we help with and an example session. If your stack is not listed,
            ask anyway. We will tell you honestly whether we have an engineer who can help.
          </p>
          <div className="grid sm:grid-cols-2 gap-x-8 gap-y-6">
            {allTechGroups.map((g) => (
              <div key={g.heading}>
                <h3 className="font-bold text-slate-900 dark:text-white mb-2">{g.heading}</h3>
                <ul className="list-disc pl-5 space-y-1.5 text-slate-600 dark:text-slate-300">
                  {g.paths.map((p) => (
                    <li key={p}><Link to={p} className={link}>{labelFor(p)}</Link></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className={card}>
          <h2 className={h2}>Time Zones Covered: India, UK, US and Australia</h2>
          <p className={para}>
            Our engineers are based in India, so we plan sessions around the overlap with your working day. The table shows a
            9:00 to 17:00 working day in each region converted to Indian Standard Time.
          </p>
          <div className="overflow-x-auto -mx-2 px-2 mb-4">
            <table className="w-full min-w-[520px] text-sm text-left text-slate-600 dark:text-slate-300 border-collapse">
              <caption className="sr-only">A 9:00 to 17:00 local working day in each region, shown in IST</caption>
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white">
                  <th scope="col" className="py-2 pr-4 font-bold">Your region</th>
                  <th scope="col" className="py-2 pr-4 font-bold">Your 9:00 to 17:00 in IST</th>
                  <th scope="col" className="py-2 font-bold">How we usually schedule</th>
                </tr>
              </thead>
              <tbody>
                {timeZones.map((t) => (
                  <tr key={t.region} className="border-b border-slate-100 dark:border-slate-700/60 align-top">
                    <th scope="row" className="py-2 pr-4 font-semibold text-slate-900 dark:text-white">{t.region}</th>
                    <td className="py-2 pr-4">{t.hours}</td>
                    <td className="py-2">{t.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className={para}>
            Tell us your shift when you first contact us. We confirm which slots an engineer can cover before you start, and for
            production issues we tell you honestly how soon someone can join.
          </p>
        </div>

        <div className={card}>
          <h2 className={h2}>Who Online Job Support Is For</h2>
          <ul className={list}>
            <li><strong className="text-slate-900 dark:text-white">New joiners</strong> in their first months or on probation, who need to deliver before they know the codebase.</li>
            <li><strong className="text-slate-900 dark:text-white">Engineers switching stacks</strong>, for example a developer moving into DevOps or a Java engineer joining a Python team.</li>
            <li><strong className="text-slate-900 dark:text-white">Freshers in their first IT job</strong> who have learned the theory but not yet worked on a production system.</li>
            <li><strong className="text-slate-900 dark:text-white">Contract and remote engineers</strong> working for clients in the US, UK or Australia, often with few colleagues in the same time zone.</li>
            <li><strong className="text-slate-900 dark:text-white">Experienced engineers</strong> who want a second opinion on a design, a migration plan or an incident.</li>
          </ul>
          <p className={para}>
            You don&apos;t need to be senior. You do need access to your own environment and the willingness to type the
            commands yourself. That is how the skills stay with you after the support ends.
          </p>
        </div>

        <div className={card}>
          <h2 className={h2}>Job Support vs Training vs Freelancing</h2>
          <p className={para}>
            People often compare these three. They solve different problems, and the main difference is who does the work.
          </p>
          <div className="overflow-x-auto -mx-2 px-2 mb-4">
            <table className="w-full min-w-[600px] text-sm text-left text-slate-600 dark:text-slate-300 border-collapse">
              <caption className="sr-only">Comparison of online job support, training and freelancing</caption>
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white">
                  <th scope="col" className="py-2 pr-4 font-bold"><span className="sr-only">Aspect</span></th>
                  <th scope="col" className="py-2 pr-4 font-bold">Online job support</th>
                  <th scope="col" className="py-2 pr-4 font-bold">Training</th>
                  <th scope="col" className="py-2 font-bold">Freelancing</th>
                </tr>
              </thead>
              <tbody>
                {comparison.map((c) => (
                  <tr key={c.row} className="border-b border-slate-100 dark:border-slate-700/60 align-top">
                    <th scope="row" className="py-2 pr-4 font-semibold text-slate-900 dark:text-white">{c.row}</th>
                    <td className="py-2 pr-4">{c.support}</td>
                    <td className="py-2 pr-4">{c.training}</td>
                    <td className="py-2">{c.freelancing}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className={para}>
            If you are still preparing for a role, start with <Link to="/training" className={link}>IT training</Link>. If your
            company needs a task delivered by someone else, that is a decision for your employer to make openly with a contractor.
            Job support is for the work that is yours to do.
          </p>
        </div>

        <div className={card}>
          <h2 className={h2}>Choosing a Plan</h2>
          <ul className={list}>
            <li><strong className="text-slate-900 dark:text-white">Ad hoc sessions</strong> suit you if you are mostly fine on your own and only need help when a specific task blocks you.</li>
            <li><strong className="text-slate-900 dark:text-white">A regular daily or weekly slot</strong> works better if you have just joined a team or the sprint is full of tickets you cannot yet estimate.</li>
            <li><strong className="text-slate-900 dark:text-white">A monthly plan</strong> fits longer stretches, such as the first months of a new role or a migration project.</li>
          </ul>
          <p className={para}>
            Pricing depends on the technology and the hours you need, quoted in INR, USD or GBP. The first consultation is
            free. For more background, read <Link to="/blog/what-is-it-job-support" className={link}>what IT job support is and is not</Link>.
          </p>
        </div>

        <section aria-labelledby="js-testimonials" className="mb-8">
          <h2 id="js-testimonials" className={h2}>What Clients Say About Our Job Support</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {testimonials.map((t) => (
              <figure key={t.name} className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm flex flex-col">
                <blockquote className="text-slate-600 dark:text-slate-300 leading-relaxed italic flex-1">&ldquo;{t.quote}&rdquo;</blockquote>
                <figcaption className="mt-4">
                  <span className="font-bold text-slate-900 dark:text-white">{t.name}</span>
                  <span className="block text-sm text-slate-600 dark:text-slate-400">{t.role}</span>
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-3">
            Names changed at the clients&apos; request. Read more on our <Link to="/testimonials" className={link}>testimonials page</Link>.
          </p>
        </section>

        <FAQSection faqs={[
          { question: 'Do I need to share my company laptop or login details?', answer: 'No. You share your screen and run every command yourself. We never ask for passwords, keys or VPN access. Remove tokens, customer data and internal hostnames from logs before you share them.' },
          { question: 'Is online job support confidential?', answer: 'Yes. We sign an NDA on request and do not share your personal or company information. You keep control of your own systems and should mask sensitive data in anything you show us.' },
          { question: 'How quickly can I get help?', answer: 'For planned work we usually book a session within a day or two. For production issues, message us on WhatsApp with the error and your time zone and we will tell you honestly how soon an engineer can join.' },
          { question: 'Can one plan cover more than one technology?', answer: 'Yes. Tell us your full stack at the start. Many tasks cross tools, such as a Terraform change that breaks a Kubernetes deployment, and we plan sessions with that in mind.' },
          { question: 'How much does online job support cost?', answer: 'It depends on the technology and the hours you need. We offer ad hoc, weekly and monthly plans, quoted in INR, USD or GBP. Contact us on WhatsApp for current rates; the first consultation is free.' },
        ]} />

        <div className="bg-primary-700 rounded-2xl p-6 sm:p-8 mb-10 text-white">
          <h2 className="text-2xl font-black mb-3">Get Online Job Support for Your Next Task</h2>
          <p className="leading-relaxed mb-6 text-white/90">
            Send us your role, your stack, your shift and what is due this week. We will match you with an engineer and suggest
            a plan, usually the same day.
          </p>
          <div className="flex flex-col sm:flex-row flex-wrap gap-3">
            <a href={`${WHATSAPP}?text=${encodeURIComponent("Hi CloudOpsDesk, I need online job support. My stack is: ")}`} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white text-primary-800 rounded-xl font-bold hover:bg-slate-100 transition-colors">
              Message us on WhatsApp <ArrowRight className="w-4 h-4" />
            </a>
            <a href="#quote" className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold border border-white/60 text-white hover:bg-white/10 transition-colors">
              Fill in the consultation form
            </a>
          </div>
        </div>

        <div className="mb-10">
          <h2 className={h2}>More Career Services</h2>
          <div className="flex flex-wrap gap-3">
            {[
              ['/resume-linkedin-optimization', 'Resume & LinkedIn'],
              ['/mock-interview-preparation', 'Mock Interview Prep'],
              ['/interview-preparation', 'Interview Preparation'],
              ['/certification-guidance', 'Certification Guidance'],
              ['/corporate-training', 'Corporate Training'],
            ].map(([to, label]) => (
              <Link key={to} to={to} className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">{label}</Link>
            ))}
          </div>
        </div>

        <EthicsNote />
      </section>
      <QuoteForm />
    </>
  );
};

export default JobSupportPage;
