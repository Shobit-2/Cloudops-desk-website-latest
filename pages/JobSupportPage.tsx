import React from 'react';
import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import QuoteForm from '../components/QuoteForm';
import EthicsNote from '../components/EthicsNote';
import FAQSection from '../components/FAQSection';
import ClusterLinks from '../components/ClusterLinks';

const schema = {
  "@context": "https://schema.org",
  "@type": "Service",
  "name": "IT Job Support",
  "provider": {
    "@type": "Organization",
    "name": "CloudOpsDesk",
    "url": "https://cloudopsdesk.in"
  },
  "serviceType": "IT Job Support",
  "description": "Real-time IT job support for DevOps, Full Stack, Data Engineering, AI/ML, Cloud and QA professionals. Get expert help with daily work tasks, troubleshooting and project delivery.",
  "audience": {
    "@type": "Audience",
    "audienceType": "IT professionals, freshers, working professionals"
  }
};

const JobSupportPage: React.FC = () => {
  return (
    <>
      <SEOHead
        title="Job Support for IT Professionals | CloudOpsDesk"
        description="Online IT job support from India for DevOps, cloud, .NET, Java, Salesforce, data and SAP work. Engineers guide you on real tasks in IST, US and UK shifts."
        canonical="/job-support"
        keywords="it job support, real time it job support, devops job support, full stack job support, data engineer job support, ai engineer job support, online job assistance"
        schema={schema}
      />
      <section className="pt-32 pb-20 px-4 max-w-6xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-6">
          IT Job Support — Real-Time Help for All Tech Domains
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-300 mb-4 max-w-3xl">
          Struggling with daily work tasks at your new job? CloudOpsDesk provides real-time IT job support from senior engineers across all major technology domains.
        </p>
        <div className="flex flex-wrap gap-3 mb-10">
          <span className="bg-sky-100 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300 px-3 py-1 rounded-full text-sm font-medium">All Major Tech Stacks</span>
          <span className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-3 py-1 rounded-full text-sm font-medium">IST, US & UK Shifts</span>
          <span className="bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 px-3 py-1 rounded-full text-sm font-medium">All Domains Covered</span>
        </div>

        {/* Problem Section */}
        <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-2xl p-8 mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Are You Struggling With...</h2>
          <ul className="space-y-3 text-slate-700 dark:text-slate-300">
            <li>• Production issues you can't solve alone and deadlines looming?</li>
            <li>• New job with unfamiliar tech stack and no one to help?</li>
            <li>• Complex infrastructure tasks assigned to you with no documentation?</li>
            <li>• Fear of job loss due to inability to deliver on daily tasks?</li>
            <li>• Working in a team where you feel left behind technically?</li>
          </ul>
        </div>

        {/* Solution Section */}
        <div className="bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800 rounded-2xl p-8 mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Here's How CloudOpsDesk Helps You</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <span className="bg-green-500 text-white rounded-full w-7 h-7 flex items-center justify-center text-sm font-bold flex-shrink-0">1</span>
                <p className="text-slate-700 dark:text-slate-300">Share your task or issue via screen share</p>
              </div>
              <div className="flex items-start gap-3">
                <span className="bg-green-500 text-white rounded-full w-7 h-7 flex items-center justify-center text-sm font-bold flex-shrink-0">2</span>
                <p className="text-slate-700 dark:text-slate-300">Senior engineer analyzes and guides you in real-time</p>
              </div>
              <div className="flex items-start gap-3">
                <span className="bg-green-500 text-white rounded-full w-7 h-7 flex items-center justify-center text-sm font-bold flex-shrink-0">3</span>
                <p className="text-slate-700 dark:text-slate-300">Get hands-on support to complete the task</p>
              </div>
              <div className="flex items-start gap-3">
                <span className="bg-green-500 text-white rounded-full w-7 h-7 flex items-center justify-center text-sm font-bold flex-shrink-0">4</span>
                <p className="text-slate-700 dark:text-slate-300">Learn while delivering quality work at your job</p>
              </div>
            </div>
            <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm">
              <h3 className="font-bold text-slate-900 dark:text-white mb-3">Domains We Support</h3>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                <li>⚙️ <Link to="/devops-job-support" className="text-primary-600 dark:text-primary-400 underline underline-offset-2">DevOps</Link> — AWS, Kubernetes, Terraform, Docker, Jenkins</li>
                <li>💻 <Link to="/full-stack-job-support" className="text-primary-600 dark:text-primary-400 underline underline-offset-2">Full Stack</Link> — React, Node.js, Java, Python, Angular</li>
                <li>📊 <Link to="/data-engineer-job-support" className="text-primary-600 dark:text-primary-400 underline underline-offset-2">Data Engineering</Link> — Spark, Snowflake, dbt, Airflow, SQL</li>
                <li>🤖 <Link to="/ai-ml-job-support" className="text-primary-600 dark:text-primary-400 underline underline-offset-2">AI/ML</Link> — TensorFlow, LangChain, MLOps, Python</li>
                <li>☁️ <Link to="/cloud-job-support" className="text-primary-600 dark:text-primary-400 underline underline-offset-2">Cloud</Link> — AWS, Azure, GCP Multi-Cloud</li>
                <li>🔍 <Link to="/qa-job-support" className="text-primary-600 dark:text-primary-400 underline underline-offset-2">QA</Link> — Selenium, Playwright, API Testing, Performance</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-6 mb-10">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm text-center">
            <div className="text-3xl mb-3">✅</div>
            <h3 className="font-bold text-slate-900 dark:text-white mb-2">Experienced Engineers</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">Engineers who use these tools on real projects</p>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm text-center">
            <div className="text-3xl mb-3">⏰</div>
            <h3 className="font-bold text-slate-900 dark:text-white mb-2">Flexible Timing</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">Sessions across IST, US & UK shifts, with weekend and urgent slots on request</p>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm text-center">
            <div className="text-3xl mb-3">💰</div>
            <h3 className="font-bold text-slate-900 dark:text-white mb-2">Affordable Pricing</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">Flexible monthly plans tailored to your needs</p>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm text-center">
            <div className="text-3xl mb-3">🖥️</div>
            <h3 className="font-bold text-slate-900 dark:text-white mb-2">Screen Share Support</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">Real-time screen sharing for live guidance</p>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm text-center">
            <div className="text-3xl mb-3">📚</div>
            <h3 className="font-bold text-slate-900 dark:text-white mb-2">Learn While Working</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">Upskill yourself while delivering at your job</p>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm text-center">
            <div className="text-3xl mb-3">🔒</div>
            <h3 className="font-bold text-slate-900 dark:text-white mb-2">100% Confidential</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">NDA signed, your details stay private</p>
          </div>
        </div>

        {/* Why Job Support Matters */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Why IT Job Support Helps</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            The IT industry moves fast — new tools, frameworks, and cloud services emerge constantly. Professionals joining new roles or switching technology stacks often face a steep learning curve with tight deadlines and high expectations. Without proper mentorship, many struggle to keep up, risking their performance reviews and job security.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            IT job support from CloudOpsDesk solves this by providing you with an experienced engineer who guides you through your daily tasks in real-time. Unlike generic tutorials or courses, our support is contextualized to your actual work environment, tools, and challenges. You deliver quality work while building genuine expertise that stays with you long-term.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">How to Choose the Right Job Support Plan</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            Job support is not one fixed package. The right setup depends on how often you get stuck and how much is riding on the next few weeks. This is how most people decide:
          </p>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300 mb-4">
            <li>• Ad hoc sessions suit you if you are mostly fine on your own and only need help when a specific task blocks you, such as a failing deployment or a query that times out.</li>
            <li>• A regular daily or weekly slot works better if you have just joined a new team, the stack is unfamiliar, or your sprint is full of tickets you cannot yet estimate.</li>
            <li>• A monthly plan makes sense for longer stretches, such as the first months of a new role or a migration project where questions come up every day.</li>
          </ul>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            If you are unsure, start small. Tell us your role, your stack and what is due this week, and we will suggest a plan. Pricing depends on the technology and the hours you need, so contact us for current rates.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">What the First Week of IT Job Support Looks Like</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            People often ask what happens after the first WhatsApp message. A typical first week goes like this:
          </p>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300 mb-4">
            <li>1. Day one: you share your role, tech stack, shift timings and the ticket that worries you most. We match you with an engineer who works with that stack.</li>
            <li>2. First session: you walk the engineer through your project setup on a screen share. Together you break the urgent task into small steps and agree what you will finish before the next call.</li>
            <li>3. Mid-week: you work on the task yourself and come back with specific questions, error messages or a draft pull request to review.</li>
            <li>4. End of the week: you look back at what you delivered, note the concepts that still feel shaky, and plan the next sessions around upcoming sprint work.</li>
          </ul>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            You type the commands and write the code. You stay logged in to your own systems and never share passwords. For more background, read our explainer on <Link to="/blog/what-is-it-job-support" className="text-primary-600 dark:text-primary-400 underline underline-offset-2">what IT job support is and is not</Link>.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Technologies We Cover</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            Each technology has its own page describing the problems we help with and how sessions run. A few examples:
          </p>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300 mb-4">
            <li>• Cloud platforms: AWS, Azure and <Link to="/gcp-job-support" className="text-primary-600 dark:text-primary-400 underline underline-offset-2">GCP job support</Link> for IAM errors, VPC networking, managed databases and cost questions.</li>
            <li>• Infrastructure as code: <Link to="/terraform-job-support" className="text-primary-600 dark:text-primary-400 underline underline-offset-2">Terraform job support</Link> for state problems, module design and plan drift, plus Kubernetes help for failing pods, ingress and Helm releases.</li>
            <li>• Front end and back end: <Link to="/react-job-support" className="text-primary-600 dark:text-primary-400 underline underline-offset-2">React job support</Link> for state management and rendering bugs, along with Java, Python and Node.js services.</li>
            <li>• Test automation: <Link to="/selenium-job-support" className="text-primary-600 dark:text-primary-400 underline underline-offset-2">Selenium job support</Link> for flaky locators, wait strategies and page object frameworks in Java or Python.</li>
            <li>• Data platforms: <Link to="/snowflake-job-support" className="text-primary-600 dark:text-primary-400 underline underline-offset-2">Snowflake job support</Link> for slow queries, warehouse sizing and data loading, as well as PySpark and Power BI.</li>
            <li>• Application stacks: <Link to="/dotnet-job-support" className="text-primary-600 dark:text-primary-400 underline underline-offset-2">.NET job support</Link> for C#, ASP.NET Core and EF Core, and <Link to="/angular-job-support" className="text-primary-600 dark:text-primary-400 underline underline-offset-2">Angular job support</Link> for components, RxJS and upgrades.</li>
            <li>• Enterprise platforms: <Link to="/salesforce-job-support" className="text-primary-600 dark:text-primary-400 underline underline-offset-2">Salesforce job support</Link> for Apex, LWC and Flows, plus SAP, Workday, ServiceNow and Oracle EPM. For ETL, see <Link to="/informatica-job-support" className="text-primary-600 dark:text-primary-400 underline underline-offset-2">Informatica job support</Link>.</li>
          </ul>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            The full list is in the grid below. If your stack is not there, ask anyway. We will tell you honestly whether we have an engineer who can help.
          </p>
        </div>

        <ClusterLinks group="Job Support" heading="Job Support by Technology" exclude="/job-support" />

        <FAQSection faqs={[
          { question: 'What is IT job support?', answer: 'IT job support is a service where a senior engineer assists you with your daily work tasks in real-time. Through screen sharing and 1-on-1 sessions, you get expert guidance on coding, infrastructure, troubleshooting, and project delivery — helping you perform well at your job while learning on the go.' },
          { question: 'Who needs IT job support?', answer: 'IT job support is ideal for freshers starting their first IT job, experienced professionals switching to a new technology or domain, employees on probation wanting to make a strong impression, and anyone facing challenging tasks beyond their current skill level. People at every experience level use it, from freshers to senior engineers.' },
          { question: 'How does real-time job support work?', answer: 'You connect with a senior engineer via screen share when you need help. Share your task, issue, or challenge, and the expert guides you through the solution step by step. You learn the approach and best practices while delivering quality work on time. Sessions can be scheduled or on-demand.' },
          { question: 'Is IT job support confidential?', answer: 'Yes. We sign NDAs and do not share your personal or company information. You keep control of your own systems, never share passwords, and should remove sensitive data from anything you show us.' },
          { question: 'How much does IT job support cost?', answer: 'We offer flexible pricing plans — hourly, weekly, and monthly packages to suit different needs and budgets, quoted in INR, USD or GBP. Contact us via WhatsApp for current pricing. We also offer a free initial consultation to understand your needs and recommend the right plan.' },
          { question: 'Which IT domains do you provide job support for?', answer: 'We cover all major IT domains including DevOps, Full Stack Development (React, Node.js, Java, Python), Data Engineering (Spark, Snowflake, Airflow), AI/ML (TensorFlow, LangChain, MLOps), Cloud (AWS, Azure, GCP), and QA Automation (Selenium, Cypress, Playwright). We also cover SAP, Workday, ServiceNow and Oracle EPM.' },
          { question: "Do I need to share my company laptop or login details?", answer: "No. You share your screen and run every command yourself. We never ask for passwords, keys or VPN access. Remove tokens, customer data and internal hostnames from logs before you share them." },
          { question: "Can one plan cover more than one technology?", answer: "Yes. Tell us your full stack at the start. Many tasks cross tools, such as a Terraform change that breaks a Kubernetes deployment, and we plan sessions with that in mind." },
        ]} />

        {/* More Services */}
        <div className="mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">More Career Services</h2>
          <div className="flex flex-wrap gap-3">
            <Link to="/resume-linkedin-optimization" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Resume & LinkedIn</Link>
            <Link to="/mock-interview-preparation" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Mock Interview Prep</Link>
            <Link to="/interview-preparation" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Interview Preparation</Link>
            <Link to="/certification-guidance" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Certification Guidance</Link>
            <Link to="/corporate-training" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Corporate Training</Link>
          </div>
        </div>

        <EthicsNote />
        <QuoteForm />
      </section>
    </>
  );
};

export default JobSupportPage;
