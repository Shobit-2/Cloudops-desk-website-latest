import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Star, UserRound } from 'lucide-react';
import SEOHead from '../components/SEOHead';
import QuoteForm from '../components/QuoteForm';
import FAQSection from '../components/FAQSection';
import testimonials from '../data/jobApplicationTestimonials';

const WHATSAPP = 'https://wa.me/919509100704';
const linkClass = 'text-primary-600 dark:text-primary-400 underline underline-offset-2';

const schema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'Job Application Service',
  serviceType: 'Job Application Service',
  provider: { '@type': 'Organization', name: 'CloudOpsDesk', url: 'https://cloudopsdesk.in' },
  areaServed: 'Worldwide',
  description:
    'Done-for-you job application service: CloudOpsDesk prepares your resume and applies to 15 to 20 matching jobs a day on the job sites you agree, in any country. You attend the interviews.',
};

const included = [
  { title: 'Resume prepared for you', text: 'An ATS-friendly resume written for your target roles, plus variants for different role types.' },
  { title: '15–20 applications a day', text: 'Tailored applications to roles that match your skills, experience, location and work authorisation.' },
  { title: '10–15 job sites', text: 'LinkedIn, Indeed, Naukri, Dice, company career sites and regional boards, chosen with you for your target countries.' },
  { title: 'Role list you approve', text: 'We agree target roles, seniority, locations and salary range with you before the first application.' },
  { title: 'Shared tracker', text: 'Every application logged with company, role, date and status, so you always know where you stand.' },
  { title: 'Interview-ready support', text: 'Add mock interviews or interview day prep when the calls start coming in.' },
];

const steps = [
  { title: 'Discovery call', text: 'We discuss your experience, target roles, countries and the job sites to use. You get a quote based on role, location and tech stack.' },
  { title: 'Resume and profiles', text: 'We prepare your resume and update your profiles on the agreed job sites, using only true information.' },
  { title: 'You approve the plan', text: 'You confirm the role list, locations and any companies to avoid, including your current employer.' },
  { title: 'We apply every day', text: 'Our team submits 15–20 tailored applications a day and logs each one in your tracker.' },
  { title: 'You interview', text: 'Recruiters contact you directly. You attend every interview yourself, and we help you prepare.' },
];

const sampleTracker = [
  { company: 'Fintech company', location: 'London, UK', role: 'Senior DevOps Engineer', date: '2 Mar', status: 'Interview scheduled' },
  { company: 'SaaS company', location: 'Austin, US', role: 'Cloud Engineer (AWS)', date: '2 Mar', status: 'Recruiter screen' },
  { company: 'E-commerce company', location: 'Bengaluru, IN', role: 'Platform Engineer', date: '1 Mar', status: 'Applied' },
  { company: 'Healthcare tech company', location: 'Toronto, CA', role: 'Site Reliability Engineer', date: '1 Mar', status: 'Applied' },
  { company: 'Logistics company', location: 'Dubai, AE', role: 'DevOps Engineer', date: '28 Feb', status: 'Not selected' },
];

const statusClass = (s: string) =>
  s.startsWith('Interview') ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
    : s.startsWith('Recruiter') ? 'bg-sky-100 text-sky-800 dark:bg-sky-900/30 dark:text-sky-300'
    : s.startsWith('Not') ? 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300'
    : 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300';

const card = 'bg-white dark:bg-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm';
const h2 = 'text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mb-4';
const chip = 'inline-flex items-center px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-sm text-slate-700 dark:text-slate-300';

const ProfileMarketingPage: React.FC = () => {
  return (
    <>
      <SEOHead
        title="Job Application Service: We Apply, You Interview"
        description="We prepare your resume and apply to 15–20 matching jobs a day on 10–15 job sites, in any country, and log each one in a tracker. You attend the interviews."
        canonical="/job-application"
        keywords="job application service, apply for jobs on my behalf, done for you job applications, job search assistant, reverse recruiting, it job application service"
        schema={schema}
      />
      <section className="pt-32 pb-12 px-4 max-w-6xl mx-auto">
        <p className="text-sm font-bold tracking-wide uppercase text-primary-600 dark:text-primary-400 mb-3">Job Application Service</p>
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-slate-900 dark:text-white tracking-tight mb-6">
          We apply.<br />You interview.
        </h1>
        <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-300 mb-8 max-w-3xl leading-relaxed">
          Stop spending your evenings filling in application forms. Our team prepares your resume, finds roles that fit you and
          submits <strong className="text-slate-900 dark:text-white">15–20 tailored applications every day</strong> on the job
          sites you choose, in any country. You spend your time preparing for interviews.
        </p>
        <div className="flex flex-wrap gap-3 mb-10">
          <a href={`${WHATSAPP}?text=${encodeURIComponent("Hi CloudOpsDesk, I'm interested in the job application service.")}`} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary-500 text-white rounded-xl font-bold hover:bg-primary-600 transition-colors">
            Get started on WhatsApp <ArrowRight className="w-4 h-4" />
          </a>
          <a href="#quote" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-primary-500 transition-colors">
            Book a free discovery call
          </a>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-14">
          {[
            ['15–20', 'applications a day'],
            ['10–15', 'job sites per client'],
            ['Any country', 'US, UK, Canada, Europe, India, Gulf and more'],
            ['You approve', 'every target role'],
          ].map(([big, small]) => (
            <div key={big} className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm">
              <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">{big}</div>
              <div className="text-sm text-slate-600 dark:text-slate-400 mt-1">{small}</div>
            </div>
          ))}
        </div>

        <div className="mb-14">
          <h2 className={h2}>Everything included</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {included.map((i) => (
              <div key={i.title} className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-primary-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white mb-1">{i.title}</h3>
                    <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">{i.text}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={`${card} mb-14`}>
          <h2 className={h2}>Every application tracked for you</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
            You get a shared tracker that lists each application with the company, role, date and status. You can see what
            was sent, what is moving, and where to focus your interview preparation.
          </p>
          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full min-w-[560px] text-sm text-left">
              <caption className="text-left text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-3">Sample data shown</caption>
              <thead>
                <tr className="text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                  <th scope="col" className="py-2 pr-4 font-semibold">Company</th>
                  <th scope="col" className="py-2 pr-4 font-semibold">Role</th>
                  <th scope="col" className="py-2 pr-4 font-semibold">Applied</th>
                  <th scope="col" className="py-2 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {sampleTracker.map((r) => (
                  <tr key={r.role} className="border-b border-slate-100 dark:border-slate-700/60 last:border-0">
                    <td className="py-3 pr-4 text-slate-900 dark:text-white">{r.company}<div className="text-xs text-slate-500 dark:text-slate-400">{r.location}</div></td>
                    <td className="py-3 pr-4 text-slate-700 dark:text-slate-300">{r.role}</td>
                    <td className="py-3 pr-4 text-slate-700 dark:text-slate-300">{r.date}</td>
                    <td className="py-3"><span className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${statusClass(r.status)}`}>{r.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mb-14">
          <h2 className={h2}>How it works</h2>
          <ol className="grid md:grid-cols-5 gap-4">
            {steps.map((s, i) => (
              <li key={s.title} className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm">
                <div className="w-8 h-8 rounded-full bg-primary-500/10 text-primary-600 dark:text-primary-400 font-black flex items-center justify-center mb-3">{i + 1}</div>
                <h3 className="font-bold text-slate-900 dark:text-white mb-1">{s.title}</h3>
                <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>

        {testimonials.length > 0 && (
          <div className="mb-14">
            <h2 className={h2}>Real clients. Real interviews.</h2>
            <p className="text-slate-600 dark:text-slate-300 mb-6 max-w-3xl">
              Our clients&apos; own words. Most prefer not to be named, so we show their role and background instead.
            </p>
            <div className="grid md:grid-cols-2 gap-5">
              {testimonials.map((t, idx) => (
                <figure key={idx} className="bg-white dark:bg-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col">
                  <figcaption className="flex items-start gap-4 mb-5">
                    <div className="w-12 h-12 rounded-full bg-primary-500/10 text-primary-600 dark:text-primary-400 flex items-center justify-center flex-shrink-0" aria-hidden="true">
                      <UserRound className="w-6 h-6" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-slate-900 dark:text-white">{t.role}</div>
                      {t.background && <div className="text-sm text-slate-600 dark:text-slate-400">{t.background}</div>}
                      {t.score !== undefined && (
                        <div className="flex gap-0.5 text-amber-500 mt-1" aria-hidden="true">
                          {Array.from({ length: 5 }, (_, i) => <Star key={i} className={`w-4 h-4 ${i < Math.round(t.score! / 2) ? 'fill-current' : ''}`} />)}
                        </div>
                      )}
                    </div>
                    {t.score !== undefined && (
                      <div className="text-xl font-black text-amber-600 dark:text-amber-400" aria-label={`Rated ${t.score} out of 10`}>{t.score}/10</div>
                    )}
                  </figcaption>
                  <blockquote className="text-slate-700 dark:text-slate-300 italic leading-relaxed flex-1">“{t.quote}”</blockquote>
                  {((t.interviewedAt && t.interviewedAt.length > 0) || (t.industries && t.industries.length > 0)) && (
                    <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-700">
                      <div className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 text-center mb-3">
                        {t.interviewedAt && t.interviewedAt.length > 0 ? 'Interviewed at' : 'Interviewed with'}
                      </div>
                      <div className="flex flex-wrap justify-center gap-2">
                        {(t.interviewedAt && t.interviewedAt.length > 0 ? t.interviewedAt : t.industries!.map((i) => `${i} companies`)).map((c) => (
                          <span key={c} className={chip}>{c}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </figure>
              ))}
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6 mb-14">
          <div className={card}>
            <h2 className={h2}>What you stay in control of</h2>
            <ul className="space-y-3 text-slate-600 dark:text-slate-300 leading-relaxed">
              <li>• <strong className="text-slate-900 dark:text-white">Which roles and companies.</strong> You approve the role list and can exclude any employer, including your current one.</li>
              <li>• <strong className="text-slate-900 dark:text-white">Your accounts.</strong> We apply through the job sites you agree on, using your accounts with your written permission. You can change your passwords at any time, and we stop on request.</li>
              <li>• <strong className="text-slate-900 dark:text-white">Your facts.</strong> Every application uses true information. We never add employers, experience, skills or qualifications you do not have.</li>
              <li>• <strong className="text-slate-900 dark:text-white">Your interviews.</strong> Recruiters contact you directly, and you attend every interview yourself.</li>
            </ul>
          </div>
          <div className={card}>
            <h2 className={h2}>Honest expectations</h2>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
              More applications improve your chances, but no service can promise interviews or a job. Hiring depends on demand
              for your skills, your experience, location, work authorisation, notice period and timing.
            </p>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              Payments are not refundable. If a role we applied to turns out not to suit you, we replace it with another
              application. Some job sites do not allow anyone else to use a member&apos;s account; we explain the options for
              each site on the discovery call so you can decide.
            </p>
          </div>
        </div>

        <div className={`${card} mb-14`}>
          <h2 className={h2}>When the calls start, be ready</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            More applications mean more recruiter screens and technical rounds. Pair the service with a{' '}
            <Link to="/mock-interview-preparation" className={linkClass}>mock interview</Link> for your target role, our{' '}
            <Link to="/interview-preparation" className={linkClass}>interview preparation</Link> coaching, or{' '}
            <Link to="/interview-support" className={linkClass}>interview day prep</Link> before an important round. If you only
            want a new resume and LinkedIn profile, see{' '}
            <Link to="/resume-linkedin-optimization" className={linkClass}>resume and LinkedIn optimization</Link>; freshers can
            start with a <Link to="/fresher-it-resume-writing" className={linkClass}>fresher-focused resume</Link>.
          </p>
        </div>

        <FAQSection faqs={[
          { question: 'What is a job application service?', answer: 'It is a done-for-you service where our team finds jobs that match your profile and submits applications for you, so you can focus on interviews. We prepare your resume, apply to 15–20 matching jobs a day on the job sites you agree, and log every application in a shared tracker.' },
          { question: 'How many applications do you send?', answer: '15–20 tailored applications a day, to roles from the list you approve. We prefer well-matched applications over mass-applying to anything.' },
          { question: 'Which job sites and countries do you cover?', answer: 'We use 10–15 job sites per client, such as LinkedIn, Indeed, Naukri, Dice, company career sites and regional job boards. We choose them with you based on your target countries. We support job searches in any country.' },
          { question: 'Do you write my resume as well?', answer: 'Yes. We prepare an ATS-friendly resume for your target roles before we start applying, and update your profiles on the agreed job sites. Everything on them must be true.' },
          { question: 'Who attends the interviews?', answer: 'You do. Recruiters contact you directly, and you attend every interview yourself. We can help you prepare with mock interviews and interview day prep.' },
          { question: 'How much does it cost?', answer: 'It depends on the role, location and tech stack. We agree a price on the discovery call and quote in INR, USD or GBP.' },
          { question: 'Do you offer refunds?', answer: 'No. Payments are not refundable. If a role we applied to turns out not to suit you, we replace it with another application.' },
          { question: 'Can you guarantee interviews or a job?', answer: 'No. Hiring decisions are made by employers. We increase the number of well-matched applications and keep everything tracked, which improves your chances.' },
        ]} />

        <div className="mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Explore more services</h2>
          <div className="flex flex-wrap gap-3">
            {[
              ['/resume-linkedin-optimization', 'Resume & LinkedIn'],
              ['/software-engineer-resume-writing', 'Software Engineer Resume'],
              ['/mock-interview-preparation', 'Mock Interviews'],
              ['/interview-preparation', 'Interview Preparation'],
              ['/interview-support', 'Interview Day Prep'],
            ].map(([to, label]) => (
              <Link key={to} to={to} className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">{label}</Link>
            ))}
          </div>
        </div>
      </section>
      <QuoteForm />
    </>
  );
};

export default ProfileMarketingPage;
