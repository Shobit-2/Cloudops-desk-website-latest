import React from 'react';
import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import QuoteForm from '../components/QuoteForm';
import FAQSection from '../components/FAQSection';

const schema = {
  "@context": "https://schema.org",
  "@type": "Service",
  "name": "Job Application",
  "provider": { "@type": "Organization", "name": "CloudOpsDesk", "url": "https://cloudopsdesk.in" },
  "serviceType": "Job Application",
  "description": "Job application service to help IT professionals get noticed by recruiters and attract more interview calls without applying to jobs."
};

const ProfileMarketingPage: React.FC = () => {
  return (
    <>
      <SEOHead
        title="Job Application Support for IT Roles | CloudOpsDesk"
        description="Job application support for IT professionals. We optimise your LinkedIn and Naukri profiles and run targeted outreach so recruiters can find you."
        canonical="/job-application"
        keywords="job application support, recruiter visibility service, how to get interview calls, job application strategy, job search strategy, get recruiter calls"
        schema={schema}
      />
      <section className="pt-32 pb-20 px-4 max-w-6xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-6">
          Job Application
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-300 mb-4 max-w-3xl">
          Tired of applying to hundreds of jobs with no response? Our job application service makes your profile easier for recruiters to find, so more opportunities can come to you.
        </p>
        <div className="flex flex-wrap gap-3 mb-10">
          <span className="bg-sky-100 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300 px-3 py-1 rounded-full text-sm font-medium">Profile Optimisation + Outreach</span>
          <span className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-3 py-1 rounded-full text-sm font-medium">All IT Domains</span>
        </div>

        <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-2xl p-8 mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Why You're Not Getting Interview Calls</h2>
          <ul className="space-y-3 text-slate-700 dark:text-slate-300">
            <li>• Your profile is not optimized for recruiter search algorithms</li>
            <li>• You're only using job portals (LinkedIn apply button, Indeed)</li>
            <li>• Your profile doesn't appear when recruiters search for your skills</li>
            <li>• No proactive outreach strategy to hiring managers</li>
            <li>• Wrong keywords in your profile — recruiters can't find you</li>
          </ul>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-10">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">What We Do For You</h2>
            <ul className="space-y-3 text-slate-600 dark:text-slate-300">
              <li>🎯 Profile optimization across all job portals</li>
              <li>📧 Targeted outreach to relevant recruiters</li>
              <li>🔑 Keyword optimization for recruiter searches</li>
              <li>📊 LinkedIn, Indeed, Glassdoor profile boost</li>
              <li>🤝 Direct connection with hiring managers</li>
              <li>📈 Weekly progress report on profile views & calls</li>
            </ul>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">What You Can Expect</h2>
            <ul className="space-y-3 text-slate-600 dark:text-slate-300">
              <li>✅ A profile that shows up for the right recruiter searches</li>
              <li>✅ Applications aimed at roles that fit your skills</li>
              <li>✅ Clear weekly reporting on views and responses</li>
              <li>✅ Positioning that supports a fair salary discussion</li>
              <li>✅ Recruiter connections that help with future moves</li>
            </ul>
          </div>
        </div>

        {/* How Job Application Strategy Works */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">The Smart Job Application Strategy</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            Most IT professionals waste months mass-applying to hundreds of jobs with generic applications, getting zero callbacks. The problem is not your skills — it is your visibility. Recruiters search for candidates using specific keywords, and if your profiles are not optimized with the right terms, you remain invisible to them.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Our job application service takes a targeted approach. We optimize your profiles across LinkedIn, Indeed, Naukri, and other platforms with domain-specific keywords, then proactively connect you with hiring managers and recruiters in your target companies. You see the activity in a weekly report, so nothing is hidden.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">How Our Profile Marketing Works</h2>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300">
            <li>1. Profile review: we check your resume, LinkedIn and job portal profiles such as Naukri, and how they appear for the searches recruiters in your field run.</li>
            <li>2. Positioning: we agree the target roles, seniority, locations and work mode with you, so effort goes into jobs you actually want.</li>
            <li>3. Optimisation: headlines, summaries, skills and keywords are updated to match those roles. If your resume needs a full rewrite first, we suggest <Link to="/resume-linkedin-optimization" className="text-primary-600 dark:text-primary-400 underline underline-offset-2">resume and LinkedIn optimization</Link>.</li>
            <li>4. Outreach: we identify relevant openings and recruiters, and prepare targeted applications and messages.</li>
            <li>5. Weekly update: you get a summary of profile views, applications and responses, so you can see what is working and what to change.</li>
          </ul>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">What You Stay in Control Of</h2>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300">
            <li>• Which roles, companies and locations you are put forward for. You can exclude any employer, including your current one.</li>
            <li>• Your accounts. Tell us how you want profile changes and applications handled, and we work within that.</li>
            <li>• Every conversation. Recruiters contact you directly, and you decide which ones to take forward.</li>
            <li>• Your facts. Everything on your profile must be true. We will not add employers, experience or skills you do not have.</li>
          </ul>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Honest Expectations</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            No service can promise interview calls or a job. Hiring depends on demand for your skills, your experience level, notice period, location and timing. Better visibility improves your chances of being found. It does not decide the outcome.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            A few things that affect results: a long notice period reduces calls from companies that need someone quickly. Niche roles have fewer openings. Freshers face more competition, so projects and certifications matter more, and <Link to="/fresher-it-resume-writing" className="text-primary-600 dark:text-primary-400 underline underline-offset-2">a fresher-focused resume</Link> helps. If we think your profile needs work before marketing makes sense, we will tell you up front.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Where Recruiters Look for IT Candidates</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            In India, most IT recruiters search Naukri and LinkedIn first. For roles abroad, LinkedIn matters most, along with regional job boards. Each platform ranks profiles differently. Naukri gives weight to how recently a profile was updated and to the key skills field. LinkedIn search leans on your headline, current title, skills and location settings.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            That is why we update each profile separately rather than pasting the same text everywhere. Small details count: a current title that matches what recruiters type, a notice period that is filled in, and preferred locations that match the jobs you want.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Getting Ready for Recruiter Calls</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            When recruiters call, you need to be ready. Keep a short self-introduction prepared, know your notice period and expected salary, and practise talking about your main project. Our <Link to="/interview-preparation" className="text-primary-600 dark:text-primary-400 underline underline-offset-2">interview preparation</Link> coaching and a role-specific <Link to="/devops-mock-interview" className="text-primary-600 dark:text-primary-400 underline underline-offset-2">DevOps mock interview</Link> help you turn those calls into offers. If you want a certification to strengthen your profile, see our <Link to="/certification-guidance" className="text-primary-600 dark:text-primary-400 underline underline-offset-2">certification guidance</Link>.
          </p>
        </div>

        <FAQSection faqs={[
          { question: 'How is this different from just applying on job portals?', answer: 'Job portals show your application to one recruiter for one job. Our service optimizes your entire profile so that recruiters actively searching for your skills find you organically. This means multiple opportunities come to you, rather than you chasing each one individually.' },
          { question: 'Which job portals do you optimize profiles on?', answer: 'We optimize your profiles on LinkedIn, Naukri, Indeed, Glassdoor, Dice, and other relevant platforms based on your target geography and domain. Each portal has different algorithm behaviors, and we optimize accordingly.' },
          { question: 'How soon will I start getting interview calls?', answer: 'We cannot promise a timeline. It depends on your domain, experience level, notice period and current demand for your skills. Your weekly report shows profile views and responses, so you can see how things are moving.' },
          { question: 'Is this service available for freshers?', answer: 'Yes, we help freshers and experienced professionals alike. For freshers, we focus on highlighting projects, internships, certifications, and academic achievements to position you competitively in the entry-level market.' },
          { question: 'Do you guarantee job placement?', answer: 'We do not guarantee placement as hiring decisions are made by companies. What we do is make your profile easier to find and put it in front of relevant recruiters, which improves your chances.' },
          { question: 'Can you help with job applications for roles outside India?', answer: 'Yes, we help professionals target roles in India, US, Canada, UK, Middle East, and Singapore. Our profile optimization includes location-specific keywords and recruiter outreach strategies for international job markets.' },
          { question: "What do I need to share to get started?", answer: "Your current resume, links to your LinkedIn and job portal profiles, your target roles and locations, notice period and any companies you want to avoid. We use that to plan the positioning and outreach." },
        ]} />

        {/* Explore More Services */}
        <div className="mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Explore More Services</h2>
          <div className="flex flex-wrap gap-3">
            <Link to="/resume-linkedin-optimization" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Resume & LinkedIn</Link>
            <Link to="/mock-interview-preparation" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Mock Interview Prep</Link>
            <Link to="/interview-preparation" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Interview Preparation</Link>
            <Link to="/job-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">IT Job Support</Link>
            <Link to="/corporate-training" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Corporate Training</Link>
          </div>
        </div>

        <QuoteForm />
      </section>
    </>
  );
};

export default ProfileMarketingPage;
