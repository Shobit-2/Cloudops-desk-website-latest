import React from 'react';
import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import QuoteForm from '../components/QuoteForm';
import FAQSection from '../components/FAQSection';
import ClusterLinks from '../components/ClusterLinks';

const schema = {
  "@context": "https://schema.org",
  "@type": "Service",
  "name": "Resume Writing & LinkedIn Optimization",
  "provider": { "@type": "Organization", "name": "CloudOpsDesk", "url": "https://cloudopsdesk.in" },
  "serviceType": "Resume Writing and LinkedIn Optimization",
  "description": "Professional ATS-friendly resume writing and LinkedIn profile optimization service for IT and non-IT professionals."
};

const ResumeLinkedInPage: React.FC = () => {
  return (
    <>
      <SEOHead
        title="Resume Writing & LinkedIn Optimization | ATS Ready"
        description="Professional ATS-friendly resume writing and LinkedIn optimization for IT professionals. First draft in 3 working days. Written by IT engineers and recruiters."
        canonical="/resume-linkedin-optimization"
        keywords="resume writing service, linkedin profile optimization, ats resume writing, professional resume, devops resume, data engineer resume, linkedin optimization it professionals"
        schema={schema}
      />
      <section className="pt-32 pb-20 px-4 max-w-6xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-6">
          Resume Writing & LinkedIn Optimization
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-300 mb-4 max-w-3xl">
          Your resume not getting callbacks? Our IT-focused writers create ATS-friendly resumes and optimize LinkedIn profiles to get you noticed by top recruiters.
        </p>
        <div className="flex flex-wrap gap-3 mb-10">
          <span className="bg-sky-100 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300 px-3 py-1 rounded-full text-sm font-medium">ATS-Friendly Format</span>
          <span className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-3 py-1 rounded-full text-sm font-medium">First Draft in 3 Working Days</span>
          <span className="bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 px-3 py-1 rounded-full text-sm font-medium">ATS Optimized</span>
        </div>

        <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-2xl p-8 mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Why Your Resume Gets Rejected</h2>
          <ul className="space-y-3 text-slate-700 dark:text-slate-300">
            <li>• Not ATS-compatible — many resumes are filtered out by software before a human sees them</li>
            <li>• Generic format with no industry-specific keywords</li>
            <li>• LinkedIn profile doesn't match resume or lacks keyword optimization</li>
            <li>• No quantifiable achievements — just listing responsibilities</li>
            <li>• Poor formatting that breaks when parsed by recruitment tools</li>
          </ul>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-10">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Resume Services</h2>
            <ul className="space-y-3 text-slate-600 dark:text-slate-300">
              <li>✅ ATS-friendly resume writing from scratch</li>
              <li>✅ Resume revamp for experienced professionals</li>
              <li>✅ Domain-specific keywords (DevOps, Full Stack, Data, AI)</li>
              <li>✅ Quantifiable achievement formatting</li>
              <li>✅ Multiple format delivery (PDF, DOCX, TXT)</li>
              <li>✅ 2 rounds of revisions within 14 days</li>
            </ul>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">LinkedIn Optimization</h2>
            <ul className="space-y-3 text-slate-600 dark:text-slate-300">
              <li>✅ Headline optimization with target keywords</li>
              <li>✅ About section rewrite for recruiter appeal</li>
              <li>✅ Experience section with SEO keywords</li>
              <li>✅ Skills endorsement strategy</li>
              <li>✅ Profile visibility optimization</li>
              <li>✅ Connection & recruiter outreach templates</li>
            </ul>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-10">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm text-center">
            <div className="text-3xl mb-3">📄</div>
            <h3 className="font-bold text-slate-900 dark:text-white mb-2">All Domains Covered</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">DevOps, Full Stack, Data, AI, QA, Cloud, Non-IT</p>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm text-center">
            <div className="text-3xl mb-3">⚡</div>
            <h3 className="font-bold text-slate-900 dark:text-white mb-2">Fast Turnaround</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">First draft in 3 working days; 48-hour express on request</p>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm text-center">
            <div className="text-3xl mb-3">🎯</div>
            <h3 className="font-bold text-slate-900 dark:text-white mb-2">Results Driven</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">Achievement-focused bullets matched to the roles you want</p>
          </div>
        </div>

        {/* Why a Professional Resume Matters */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Why a Professional Resume Matters</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            Your resume is the first thing a recruiter sees. Many resumes are filtered out by Applicant Tracking Systems (ATS) before reaching a human recruiter. A professionally written, ATS-optimized resume with the right keywords, formatting, and achievement metrics gives you a much better chance of reaching a human reviewer.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Our resume writers specialize in IT domains including DevOps, Full Stack Development, Data Engineering, AI/ML, Cloud Architecture, and QA Automation. We write resumes that parse cleanly in ATS software and read well for hiring managers at service companies and product companies alike.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Our Resume Writing Process, Step by Step</h2>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300">
            <li>1. You send your current resume, your LinkedIn URL and two or three job descriptions you want to apply for.</li>
            <li>2. We fill the gaps in a short call or chat: the projects you are proudest of, the tools you used every day, team size, and any numbers you can share, such as deployment frequency or data volumes.</li>
            <li>3. We map the job descriptions to your real experience and pick keywords that are true for you. We do not add skills you have not used.</li>
            <li>4. You receive a first draft in a clean, single-column layout that applicant tracking systems can parse.</li>
            <li>5. You review it, ask questions and request changes within the included revision rounds.</li>
            <li>6. We then align your LinkedIn headline, About section and experience entries with the final resume.</li>
          </ul>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Before and After: Rewriting Resume Bullets</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            Most resumes list duties. Recruiters want to see what changed because of your work. These generic examples show the kind of rewrite we do:
          </p>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300 mb-4">
            <li>• Before: "Responsible for CI/CD pipelines." After: "Moved builds for several microservices from manual Jenkins jobs to declarative pipelines with automated tests and approval gates."</li>
            <li>• Before: "Worked on AWS." After: "Built and maintained VPCs, EC2 Auto Scaling groups and RDS instances with Terraform across dev, staging and production accounts."</li>
            <li>• Before: "Did testing of the application." After: "Wrote a Selenium and TestNG regression suite for the checkout flow and ran it in the nightly pipeline, catching defects before UAT."</li>
            <li>• Before: "Handled data pipelines." After: "Built Airflow DAGs that load daily sales files into Snowflake, with data quality checks that alert the team on missing partitions."</li>
          </ul>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            If you only have rough numbers, that is fine. An honest estimate beats an invented figure, and you must be able to explain every line in an interview. For more on structure, read our <Link to="/blog/devops-resume-guide" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">DevOps resume guide</Link>.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">LinkedIn Profile Checklist</h2>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300">
            <li>• Headline: your target role plus three or four core tools, not only your current job title.</li>
            <li>• About section: a short first-person summary of what you work on, your stack and the role you want next.</li>
            <li>• Experience: the same achievements as your resume in shorter form, with dates that match exactly.</li>
            <li>• Skills: pin the skills that match the roles you are targeting, not the ones you used years ago.</li>
            <li>• Open to Work: set job titles, locations and remote preference, and choose whether only recruiters can see it.</li>
            <li>• Photo and banner: a clear, professional photo. Incomplete profiles get skipped.</li>
          </ul>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Role-Specific Resume Writing</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Some roles need a different approach. Our <Link to="/devops-resume-writing" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">DevOps resume writing</Link> service focuses on cloud, pipeline and infrastructure work. Backend, frontend, full stack and mobile developers can use <Link to="/software-engineer-resume-writing" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">software engineer resume writing</Link>. If you have no full-time experience yet, <Link to="/fresher-it-resume-writing" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">fresher IT resume writing</Link> builds the resume around projects, internships and certifications instead. Once your resume is ready, a <Link to="/mock-interview-preparation" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">mock interview</Link> helps you practise talking through it, because interviewers will ask about every line.
          </p>
        </div>

        <ClusterLinks group="Interviews & Resume" heading="Resume and Interview Services" exclude="/resume-linkedin-optimization" />

        <FAQSection faqs={[
          { question: 'How long does it take to get my resume?', answer: 'The first draft reaches you within 3 working days of our intake call. A 48-hour express option is available for an additional fee. You receive the resume in PDF, DOCX, and TXT formats with 2 rounds of revisions within 14 days.' },
          { question: 'Do you write resumes for non-IT professionals?', answer: 'Yes, we write resumes for all professionals — IT and non-IT. Our writers have experience across domains including marketing, finance, operations, HR, and more. However, our strongest expertise is in IT and tech resumes.' },
          { question: 'What is ATS-friendly resume formatting?', answer: 'ATS (Applicant Tracking System) friendly formatting means using clean layouts without tables, graphics, or headers/footers that confuse parsing software. We use the right section headings, keyword density, and file formats that score well in the ATS scans most large companies use.' },
          { question: 'Will my LinkedIn profile be optimized for recruiter searches?', answer: 'Yes, we optimize your LinkedIn headline, about section, experience descriptions, and skills with targeted keywords that match what recruiters search for in your domain. This makes your profile easier to find in LinkedIn recruiter searches.' },
          { question: 'Can you help with a career change resume?', answer: 'Absolutely. We specialize in career transition resumes that highlight transferable skills, reframe your experience for the target role, and position you competitively for the new domain you are moving into.' },
          { question: 'Do you offer resume + LinkedIn combo packages?', answer: 'Yes, we offer bundled packages for resume writing + LinkedIn optimization. Contact us for current pricing. Most candidates see the best results when both are optimized together, as recruiters cross-check your resume against your LinkedIn profile.' },
          { question: "Will you add skills I have not worked with?", answer: "No. We only include tools and achievements you can discuss in an interview. If a job asks for a skill you are still learning, we can mention it honestly, for example as a certification in progress or a personal project." },
          { question: "What do I need to send to get started?", answer: "Your current resume, your LinkedIn profile link, and two or three job descriptions you are targeting. If you have no resume yet, a list of your projects, tools and dates is enough to begin." },
        ]} />

        {/* Explore More Services */}
        <div className="mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Explore More Services</h2>
          <div className="flex flex-wrap gap-3">
            <Link to="/mock-interview-preparation" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Mock Interview Prep</Link>
            <Link to="/job-application" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Job Application</Link>
            <Link to="/devops-resume-writing" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">DevOps Resume Writing</Link>
            <Link to="/job-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Online Job Support</Link>
            <Link to="/certification-guidance" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Certification Guidance</Link>
            <Link to="/certification-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Certification Support</Link>
          </div>
        </div>

        <QuoteForm />
      </section>
    </>
  );
};

export default ResumeLinkedInPage;
