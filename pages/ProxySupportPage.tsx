import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import SEOHead from '../components/SEOHead';
import QuoteForm from '../components/QuoteForm';
import EthicsNote from '../components/EthicsNote';
import FAQSection from '../components/FAQSection';

// Two explainer pages for people searching "proxy job support" and "proxy support".
// They explain what proxy work is, why CloudOpsDesk does not offer it, and point to the guided
// online job support we do offer. They are informational, so they carry no Service schema.

const WHATSAPP = 'https://wa.me/919509100704';
const link = 'text-primary-700 dark:text-primary-400 underline underline-offset-2';
const card = 'bg-white dark:bg-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm mb-8';
const h2 = 'text-2xl font-black text-slate-900 dark:text-white mb-4';
const para = 'text-slate-600 dark:text-slate-300 leading-relaxed mb-4 last:mb-0';
const list = 'list-disc pl-5 space-y-3 text-slate-600 dark:text-slate-300 leading-relaxed mb-4';
const strong = 'text-slate-900 dark:text-white';
const parents = [{ name: 'Online Job Support', path: '/job-support' }];

const Table: React.FC<{ caption: string; head: string[]; rows: string[][]; minWidth?: string }> = ({ caption, head, rows, minWidth = 'min-w-[520px]' }) => (
  <div className="overflow-x-auto -mx-2 px-2 mb-4">
    <table className={`w-full ${minWidth} text-sm text-left text-slate-600 dark:text-slate-300 border-collapse`}>
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white">
          {head.map((h, i) => <th key={i} scope="col" className="py-2 pr-4 font-bold">{h || <span className="sr-only">Aspect</span>}</th>)}
        </tr>
      </thead>
      <tbody>
        {rows.map(([first, ...rest]) => (
          <tr key={first} className="border-b border-slate-100 dark:border-slate-700/60 align-top">
            <th scope="row" className="py-2 pr-4 font-semibold text-slate-900 dark:text-white">{first}</th>
            {rest.map((c, i) => <td key={i} className="py-2 pr-4">{c}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const Chips: React.FC<{ items: string[] }> = ({ items }) => (
  <ul className="flex flex-wrap gap-2 mb-6" aria-label="At a glance">
    {items.map((t) => (
      <li key={t} className="bg-sky-50 dark:bg-sky-900/20 text-sky-800 dark:text-sky-300 border border-sky-200 dark:border-sky-800 px-3 py-1 rounded-full text-sm font-medium">{t}</li>
    ))}
  </ul>
);

const QuickCta: React.FC<{ label: string; message: string }> = ({ label, message }) => (
  <div className="flex flex-col sm:flex-row gap-3 mb-10">
    <a href={`${WHATSAPP}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer"
      className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary-700 hover:bg-primary-800 text-white rounded-xl font-bold transition-colors">
      {label} <ArrowRight className="w-4 h-4" />
    </a>
    <Link to="/job-support" className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors">
      How online job support works
    </Link>
  </div>
);

const Cta: React.FC<{ heading: string; text: string }> = ({ heading, text }) => (
  <div className="bg-primary-700 rounded-2xl p-6 sm:p-8 mb-10 text-white">
    <h2 className="text-2xl font-black mb-3">{heading}</h2>
    <p className="leading-relaxed mb-6 text-white/90">{text}</p>
    <div className="flex flex-col sm:flex-row flex-wrap gap-3">
      <a href={`${WHATSAPP}?text=${encodeURIComponent("Hi CloudOpsDesk, I'd like online job support. My stack is: ")}`} target="_blank" rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white text-primary-800 rounded-xl font-bold hover:bg-slate-100 transition-colors">
        Message us on WhatsApp <ArrowRight className="w-4 h-4" />
      </a>
      <Link to="/job-support" className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold border border-white/60 text-white hover:bg-white/10 transition-colors">
        See how online job support works
      </Link>
    </div>
  </div>
);

const Shell: React.FC<{ h1: string; crumb: string; children: React.ReactNode }> = ({ h1, crumb, children }) => (
  <>
    <section className="pt-28 sm:pt-32 pb-12 px-4 max-w-4xl mx-auto">
      <nav aria-label="Breadcrumb" className="text-sm text-slate-500 dark:text-slate-400 mb-6">
        <Link to="/" className="hover:text-primary-500">Home</Link> /{' '}
        <Link to="/job-support" className="hover:text-primary-500">Online Job Support</Link> /{' '}
        <span className="text-slate-700 dark:text-slate-300">{crumb}</span>
      </nav>
      <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tight mb-3">{h1}</h1>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Written and reviewed by the CloudOpsDesk engineering team. Last reviewed December 2026.</p>
      {children}
      <EthicsNote />
    </section>
    <QuoteForm />
  </>
);

export const ProxyJobSupportPage: React.FC = () => (
  <>
    <SEOHead
      title="Proxy Job Support? Real-Time Help Without Sharing Your Login"
      description="Looking for proxy job support? Get real-time help from experienced engineers on your live project, in IST, UK, US or AU hours. Your login stays yours."
      canonical="/proxy-job-support"
      parents={parents}
    />
    <Shell h1="Proxy Job Support? Get Real-Time Help on Your Project, Safely" crumb="Proxy Job Support">
      <p className="text-lg text-slate-700 dark:text-slate-200 leading-relaxed mb-4">
        If you searched for proxy job support, you probably have work due and not enough time or experience to finish it
        alone. We can help with that. An experienced engineer joins you over screen share, works through the task with you
        and helps you get it delivered, in your shift hours.
      </p>
      <p className="text-lg text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
        One difference from proxy providers: nobody logs in as you. You stay signed in and do the work yourself while the
        engineer guides you, so your job, your access and your reputation stay safe. That is our{' '}
        <Link to="/job-support" className={link}>online job support</Link>.
      </p>
      <Chips items={['Help on your live project', 'Engineers for most IT stacks', 'IST, UK, US and AU hours', 'Ad hoc, weekly or monthly', 'Your login stays yours']} />
      <QuickCta label="Get help with today's task" message="Hi CloudOpsDesk, I need help with a task at work. My stack is: " />
      <div className={card}>
        <h2 className={h2}>How to Get Your Work Done Without a Proxy</h2>
        <p className={para}>
          Our <Link to="/job-support" className={link}>online job support</Link> gives you the help you were looking for,
          without the risk. You keep your credentials, your laptop and your work. A typical session:
        </p>
        <ol className="list-decimal pl-5 space-y-3 text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
          <li>You tell us your role, stack, shift and the task that is blocking you.</li>
          <li>We match you with an engineer who works with that stack.</li>
          <li>On a video call you share your screen. The engineer reads along, explains the problem and suggests the next step.</li>
          <li>You type the commands and write the code. The engineer reviews it with you before you push.</li>
          <li>You finish the call knowing why the problem happened and how to handle it alone next time.</li>
        </ol>
        <Table
          caption="Proxy job support compared with guided online job support"
          head={['', 'Proxy job support', 'CloudOpsDesk job support']}
          rows={[
            ['Who does the work', 'Someone else, in your name', 'You, with an engineer guiding'],
            ['Who logs in', 'The provider, with your credentials', 'Only you'],
            ['Credentials shared', 'Yes', 'Never'],
            ['What your employer gets', 'Work you cannot explain', 'Work you did and can explain'],
            ['What you learn', 'Very little', 'How to solve the problem next time'],
          ]}
        />
      </div>

      <div className={card}>
        <h2 className={h2}>Behind on Work Right Now? Start Here</h2>
        <p className={para}>Most people look for proxy help because they are scared of falling behind. These steps work better:</p>
        <ul className={list}>
          <li>Tell your lead you are still ramping up on the stack and ask for a pairing session or a smaller first ticket. Most teams expect this in the first months.</li>
          <li>Break the task that worries you into small steps and write down exactly where you get stuck.</li>
          <li>Book a guided session for that step. Engineers cover technologies from <Link to="/devops-job-support" className={link}>DevOps job support</Link> and <Link to="/java-job-support" className={link}>Java job support</Link> to <Link to="/sap-job-support" className={link}>SAP job support</Link>.</li>
          <li>If the gap is in fundamentals, add structured <Link to="/training" className={link}>IT training</Link> alongside your job.</li>
        </ul>
      </div>

      <div className={card}>
        <h2 className={h2}>What Proxy Job Support Means</h2>
        <p className={para}>A proxy job, or proxy job support, means someone else does your job under your name: they sign in with your account, write the code, close the tickets or attend the calls, and you take the credit. A proxy interview is the same idea for an interview, explained on our <Link to="/proxy-support" className={link}>proxy support</Link> page.</p>
        <p className={para}>Providers describe it in different ways, but the arrangement has the same core. Common signs:</p>
        <ul className={list}>
          <li>The provider asks for your company username, password, VPN details or remote desktop access to your work laptop.</li>
          <li>Someone else writes and commits code, runs deployments or closes tickets under your account.</li>
          <li>The provider offers to attend standups, client calls or meetings as you, or to work your shift while you are away.</li>
          <li>It is sold as a monthly &quot;full-time proxy support&quot; package, with a promise that your employer will never find out.</li>
        </ul>
      </div>

      <div className={card}>
        <h2 className={h2}>Why Proxy Job Support Backfires</h2>
        <ul className={list}>
          <li><strong className={strong}>It misrepresents who did the work.</strong> Your employer pays for your skills and your judgement. Passing off someone else&apos;s work as yours is a form of deception, whatever the provider calls it.</li>
          <li><strong className={strong}>It requires sharing access you are not allowed to share.</strong> Almost every employer&apos;s acceptable use and security policy forbids giving your credentials to anyone. Logging in to a system without the owner&apos;s permission can also fall under computer misuse laws, such as India&apos;s IT Act 2000, the UK Computer Misuse Act 1990 and the US Computer Fraud and Abuse Act.</li>
          <li><strong className={strong}>It puts customer and company data in a stranger&apos;s hands.</strong> That can break data protection rules and the confidentiality clause in your contract.</li>
          <li><strong className={strong}>It does not make you better at your job.</strong> The gap between what your employer thinks you can do and what you can do grows every month.</li>
        </ul>
        <p className={para}>
          We set out every line we hold, including no proxy interviews and no exam dumps, on our <Link to="/ethics" className={link}>ethics page</Link>.
        </p>
      </div>

      <div className={card}>
        <h2 className={h2}>What Happens If Your Employer Finds Out</h2>
        <ul className={list}>
          <li><strong className={strong}>Detection.</strong> Security teams watch for logins from unexpected locations or devices, two sessions at once, and changes in how an account is used. Remote logins by a third party are often flagged.</li>
          <li><strong className={strong}>Dismissal for misconduct.</strong> Sharing credentials is a common reason for immediate termination, and the reason can follow you into background verification checks for your next job.</li>
          <li><strong className={strong}>Legal and contract exposure.</strong> Breach of confidentiality or data protection terms can lead to claims against you personally.</li>
          <li><strong className={strong}>Dependence.</strong> If the provider stops, raises prices or disappears, you are left in a role you cannot do on your own.</li>
        </ul>
      </div>

      <div className={card}>
        <h2 className={h2}>How to Spot a Proxy Provider</h2>
        <ul className={list}>
          <li>They ask for your password, an authenticator code, VPN access or remote control of your work laptop.</li>
          <li>They offer to join calls, standups or interviews in your place.</li>
          <li>They promise &quot;we do the work, you get the credit&quot; or guarantee that your employer will not find out.</li>
          <li>They charge a flat monthly fee for doing your whole job rather than for guidance sessions.</li>
        </ul>
        <p className={para}>
          Proxy job support is one kind of proxy support. Our guide to <Link to="/proxy-support" className={link}>proxy support in IT</Link> also
          covers proxy interviews and proxy exams.
        </p>
      </div>

      <FAQSection faqs={[
        { question: 'What does proxy job mean?', answer: 'A proxy job means someone else works your job under your identity, usually by signing in with your company account, while you take the credit and the salary. Real-time job support is different: you stay signed in and do the work while an engineer guides you over screen share.' },
        { question: 'Is proxy job support legal?', answer: "Laws differ by country, but proxy job support almost always breaks your employment contract and your employer's security policy, because someone else uses your access and does work you are paid to do. Sharing credentials can also fall under computer misuse and data protection rules. Even where no law is broken, it is a common reason for dismissal." },
        { question: 'Can my employer find out about proxy job support?', answer: 'Often, yes. Security tools flag logins from new locations or devices, two sessions at the same time, unusual MFA prompts and remote desktop software. Colleagues also notice when someone cannot explain code or decisions made under their name.' },
        { question: 'Is online job support the same as proxy job support?', answer: 'No. In online job support you share your screen and do the work yourself while an engineer guides you. You never share your password, VPN or laptop access, and nobody works in your name. Proxy job support is the opposite: someone else does the work as you.' },
        { question: 'I am already using a proxy provider. What should I do?', answer: 'Change your passwords, sign out other sessions, remove any remote access tools you installed for the provider, and stop sharing work systems. Then get guided help on your current tasks so you can handle them yourself. If you are unsure about your obligations, read your employment contract and IT policy, or ask someone qualified.' },
        { question: 'Do you offer proxy job support?', answer: 'No. We offer online job support over screen share, interview preparation and training. Our ethics page lists every line we hold.' },
      ]} />

      <Cta heading="Get Help That Keeps Your Job Safe" text="Tell us your stack and the task that is due. We will match you with an engineer who guides you while you do the work." />
    </Shell>
  </>
);

export const ProxySupportPage: React.FC = () => (
  <>
    <SEOHead
      title="Proxy Support for IT Jobs and Interviews: Safer Options"
      description="Looking for proxy support for an IT interview, job or exam? Get mock interviews, real-time job support and exam prep from experienced engineers instead."
      canonical="/proxy-support"
      parents={parents}
    />
    <Shell h1="Proxy Support for IT Jobs and Interviews: Get Real Help Instead" crumb="Proxy Support">
      <p className="text-lg text-slate-700 dark:text-slate-200 leading-relaxed mb-4">
        People look for proxy support when an interview, a new job or a certification exam feels out of reach. We help with
        all three, without anyone standing in for you: mock interviews with engineers who run real hiring rounds, real-time
        help on your live project over screen share, and exam preparation from the official guide.
      </p>
      <p className="text-lg text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
        You do the interview, the work and the exam yourself, so nothing can be taken back later. Looking for help with a
        proxy server instead? Skip to <a href="#proxy-server" className={link}>proxy server support</a>.
      </p>
      <Chips items={['Mock interviews', 'Real-time job support', 'Exam prep, no dumps', 'IST, UK, US and AU hours']} />
      <QuickCta label="Tell us what you need help with" message="Hi CloudOpsDesk, I need help with an interview / my job / an exam. My stack is: " />
      <div className={card}>
        <h2 className={h2}>Get the Result Without the Proxy Risk</h2>
        <Table
          caption="Proxy routes compared with what CloudOpsDesk offers"
          head={['Your need', 'The proxy route', 'What we offer']}
          minWidth="min-w-[560px]"
          rows={[
            ['Pass a technical interview', 'Someone interviews as you', 'Mock interviews with written feedback'],
            ['Deliver at a new job', 'Someone works under your login', 'Online job support over screen share'],
            ['Get certified', 'Someone sits the exam, or dumps', 'Study plan and labs from the exam guide'],
            ['Submit a take-home task', 'Someone writes it for you', 'Guidance and review of your own code'],
          ]}
        />
      </div>

      <div className={card}>
        <h2 className={h2}>Proxy Interviews, Proxy Jobs and Proxy Exams Explained</h2>
        <h3 className="font-bold text-slate-900 dark:text-white mb-2">Proxy interviews</h3>
        <p className={para}>
          Someone else attends a technical interview in your name, or feeds you answers during a live interview or online
          assessment. Employers increasingly check identity on video, ask follow-up questions on your own projects and test
          again after joining, so the mismatch often shows quickly. We offer{' '}
          <Link to="/mock-interview-preparation" className={link}>mock interviews</Link> and{' '}
          <Link to="/interview-preparation" className={link}>interview preparation</Link> instead, so you can answer for yourself.
        </p>
        <h3 className="font-bold text-slate-900 dark:text-white mb-2 mt-6">Proxy job support</h3>
        <p className={para}>
          After you are hired, someone else logs in with your credentials and does your daily work. We explain this in detail
          in <Link to="/proxy-job-support" className={link}>proxy job support: what it is and why we don&apos;t offer it</Link>.
          The alternative is <Link to="/job-support" className={link}>online job support</Link>, where you share your screen and
          an engineer guides you.
        </p>
        <h3 className="font-bold text-slate-900 dark:text-white mb-2 mt-6">Proxy exams and certifications</h3>
        <p className={para}>
          Someone else sits a certification exam for you, or you use leaked exam questions. AWS, Microsoft, Google Cloud and
          other vendors forbid both in their candidate agreements and can revoke a certification and ban the candidate. Our{' '}
          <Link to="/certification-guidance" className={link}>certification guidance</Link> prepares you from the official
          exam guide with hands-on labs.
        </p>
        <h3 className="font-bold text-slate-900 dark:text-white mb-2 mt-6">Proxy assignments</h3>
        <p className={para}>
          Someone else writes the take-home assignment you submit for a job. The follow-up round usually asks you to explain or
          extend that code. Our <Link to="/assignment-support" className={link}>assignment support</Link> helps you plan and
          review your own solution.
        </p>
      </div>

      <div className={card}>
        <h2 className={h2}>Why Proxy Support Backfires</h2>
        <ul className={list}>
          <li><strong className={strong}>It deceives the employer or exam body.</strong> They are paying for, or certifying, a person who did not do the work.</li>
          <li><strong className={strong}>The risk lands on you.</strong> Offers can be withdrawn, employment ended and certifications revoked, and the reason can surface in background verification for later jobs.</li>
          <li><strong className={strong}>It needs access nobody should share.</strong> Proxy job support depends on your company credentials, which breaks security policy and can break computer misuse laws.</li>
          <li><strong className={strong}>It leaves the skills gap in place.</strong> Each shortcut makes the next step harder to take on your own.</li>
        </ul>
        <p className={para}>
          The full list of what we do and don&apos;t do is on our <Link to="/ethics" className={link}>ethics page</Link>.
        </p>
      </div>

      <div className={card} id="proxy-server">
        <h2 className={h2}>Proxy Server Support (the Technical Meaning)</h2>
        <p className={para}>
          &quot;Proxy support&quot; can also mean help with proxy servers: a forward proxy such as Squid, a reverse proxy such as
          NGINX or HAProxy, a corporate HTTP proxy that blocks package installs, or a Kubernetes ingress. That is ordinary
          engineering work, and we help with it through{' '}
          <Link to="/linux-job-support" className={link}>Linux job support</Link>,{' '}
          <Link to="/devops-job-support" className={link}>DevOps job support</Link> and{' '}
          <Link to="/kubernetes-job-support" className={link}>Kubernetes job support</Link>.
        </p>
      </div>

      <FAQSection faqs={[
        { question: 'What does proxy support mean in IT?', answer: 'In the IT job market it means someone stands in for you: attends your interview, does your job under your login, or sits your certification exam. In networking it means help with proxy servers, which is ordinary engineering work.' },
        { question: 'Is a proxy interview illegal?', answer: 'Having someone else interview in your name misrepresents who the employer is hiring. Laws differ by country and some cases have been treated as fraud. At minimum, employers withdraw offers or end employment when they find out, and the reason can come up in later background checks.' },
        { question: 'How do employers detect proxy interviews?', answer: 'Identity checks on camera, comparing the interview recording with the person who joins, follow-up questions on your own projects, a second technical round after joining, and background verification. Many companies now ask candidates to keep their camera on and share their whole screen.' },
        { question: 'Can you help me with a proxy server?', answer: 'Yes. Forward proxies such as Squid, reverse proxies such as NGINX or HAProxy, corporate proxy settings for package managers and Kubernetes ingress are covered by our Linux, DevOps and Kubernetes job support.' },
        { question: 'Do you offer any kind of proxy support?', answer: 'No proxy interviews, proxy job support, proxy exams or proxy assignments. We help you prepare and guide you while you do the work yourself.' },
      ]} />

      <Cta heading="Get Honest Help With Your IT Job" text="Tell us your stack, your shift and what you need to deliver. An engineer will guide you while you do the work." />
    </Shell>
  </>
);
