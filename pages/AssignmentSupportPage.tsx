import React from 'react';
import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import QuoteForm from '../components/QuoteForm';
import FAQSection from '../components/FAQSection';

const schema = {
  "@context": "https://schema.org",
  "@type": "Service",
  "name": "Technical Assignment Support",
  "provider": { "@type": "Organization", "name": "CloudOpsDesk", "url": "https://cloudopsdesk.in" },
  "serviceType": "Technical Assignment Support",
  "description": "Expert help with technical coding assignments, take-home projects, and case studies given by recruiters for IT professionals."
};

const AssignmentSupportPage: React.FC = () => {
  return (
    <>
      <SEOHead
        title="Technical Assignment Guidance & Review | CloudOpsDesk"
        description="Guidance and code review for take-home coding, DevOps, data and ML assignments. You write the solution; an engineer helps you plan, debug and explain it."
        canonical="/assignment-support"
        keywords="it assignment help, coding assignment help, take home coding assignment help, technical assignment support, devops assignment help, data engineering assignment help"
        schema={schema}
      />
      <section className="pt-32 pb-20 px-4 max-w-6xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-6">
          Technical Assignment Support
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-300 mb-4 max-w-3xl">
          Got a take-home assignment from a recruiter? An experienced engineer helps you understand the brief, plan your approach and review your code, so the work you submit is your own and you can explain every line.
        </p>
        <div className="flex flex-wrap gap-3 mb-10">
          <span className="bg-sky-100 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300 px-3 py-1 rounded-full text-sm font-medium">Next-Day Sessions Usually Available</span>
          <span className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-3 py-1 rounded-full text-sm font-medium">All Tech Domains</span>
          <span className="bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 px-3 py-1 rounded-full text-sm font-medium">Your Code, Our Review</span>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-10">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Assignment Types We Help With</h2>
            <ul className="space-y-3 text-slate-600 dark:text-slate-300">
              <li>💻 Coding assignments (any language/framework)</li>
              <li>🏗️ System design & architecture case studies</li>
              <li>⚙️ DevOps pipeline & infrastructure setup tasks</li>
              <li>📊 Data engineering ETL pipelines & queries</li>
              <li>🤖 ML model building & deployment tasks</li>
              <li>🧪 Automation test framework setup assignments</li>
            </ul>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">What You Get</h2>
            <ul className="space-y-3 text-slate-600 dark:text-slate-300">
              <li>✅ Help reading the brief and spotting hidden requirements</li>
              <li>✅ A design discussion before you start coding</li>
              <li>✅ Debugging help when you get stuck</li>
              <li>✅ Pull-request style review of your code</li>
              <li>✅ Feedback on your README, tests and commits</li>
              <li>✅ Practice for the follow-up discussion</li>
            </ul>
          </div>
        </div>

        <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 rounded-2xl p-8 mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">⚡ Urgent Assignment?</h2>
          <p className="text-slate-700 dark:text-slate-300 mb-4">
            Have a deadline tonight or tomorrow? We can often arrange same-day or next-day guidance and review sessions. WhatsApp us with the brief and your deadline.
          </p>
          <a
            href="https://wa.me/919509100704?text=Hi%2C%20I%20have%20an%20urgent%20assignment%20and%20need%20guidance"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block bg-green-700 hover:bg-green-800 text-white font-semibold px-6 py-3 rounded-lg transition-colors"
          >
            🆘 Get Urgent Assignment Help — WhatsApp Now
          </a>
        </div>

        {/* Why Quality Assignments Matter */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Why Assignment Quality Matters for Your Job Search</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            Take-home assignments are now a standard part of the hiring process at top tech companies. Recruiters use them to evaluate your coding standards, architecture decisions, documentation quality, and problem-solving approach. A poorly executed assignment can eliminate you before the interview stage, while an impressive submission can fast-track you to the offer.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Our engineers help you get there yourself: a clear plan, honest code review, feedback on documentation and tests, and practice explaining your design decisions for the follow-up interview.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Types of Take-Home Assignments</h2>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300">
            <li>• Coding exercises: build a small REST API, a command-line tool or a front-end feature within a time limit, usually with tests.</li>
            <li>• DevOps tasks: containerise an app with Docker, write a CI pipeline, or provision infrastructure with Terraform and document how to run it.</li>
            <li>• Data tasks: write SQL against a sample dataset, build a small ETL job in Python or PySpark, or model tables for reporting.</li>
            <li>• ML tasks: train a baseline model on a provided dataset, evaluate it and explain your choice of metrics in a notebook.</li>
            <li>• Test automation tasks: build a small Selenium or Playwright framework against a demo site, with instructions to run it.</li>
            <li>• Case studies: a written design for a system or a migration, often presented in the next round.</li>
          </ul>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">How Our Assignment Guidance Works</h2>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300">
            <li>1. You share the brief and the deadline. We read it with you and list the stated requirements and the unstated ones, such as tests, a README or a deploy step.</li>
            <li>2. Planning call: you propose an approach and the engineer asks the questions an interviewer would. You decide the design.</li>
            <li>3. You build it. Come back with errors, design doubts or a half-finished branch when you get stuck.</li>
            <li>4. Review: the engineer reviews your code like a pull request, with comments on structure, naming, error handling, tests and documentation. You make the changes.</li>
            <li>5. Follow-up practice: we run a mock discussion of your submission so you can defend your trade-offs in the next round.</li>
          </ul>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Your Work, Your Submission</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            We do not write assignments for candidates to submit as their own. A take-home task exists to show the employer how you work. Submitting someone else's code misrepresents you, and it usually shows in the follow-up round when the interviewer asks you to extend the solution live. We guide, explain and review. You write the code and own every decision.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            This matters after the offer too. If you get the job, you will do this kind of work every day. Our <Link to="/job-support" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">online job support</Link> can help once you start, and <Link to="/mock-interview-preparation" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">mock interviews</Link> help you prepare for the technical round that follows the assignment.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Preparing to Present Your Submission</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Many companies follow a take-home task with a review call. You share your screen, walk through the code and answer questions. Some interviewers ask you to add a small feature or fix a bug live. Practise a five-minute walkthrough: the problem, your design, the main trade-offs, what you tested and what you left out on purpose. Be ready to say what you would do differently in production, such as adding logging, retries or pagination.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">What Assignment Reviewers Look For</h2>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300 mb-4">
            <li>• A README that explains how to run the project, the assumptions you made and what you would do with more time.</li>
            <li>• Small, readable commits instead of one large commit at the end.</li>
            <li>• Tests for the main paths and at least one edge case.</li>
            <li>• Sensible error handling, and no secrets committed to the repository.</li>
            <li>• Code that follows the common style of the language, for example PEP 8 in Python.</li>
          </ul>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            For a DevOps or data brief, expect follow-up questions like those in our <Link to="/blog/docker-interview-questions" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">Docker interview questions</Link> and <Link to="/blog/sql-interview-questions" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">SQL interview questions</Link> guides.
          </p>
        </div>

        <FAQSection faqs={[
          { question: 'Will you write the assignment for me?', answer: 'No. You write the code and submit your own work. We help you understand the brief, plan the approach, get unstuck and review what you wrote. That way the submission is genuinely yours and you can defend it in the next round.' },
          { question: 'How do you help me explain my solution in the interview?', answer: 'After you finish, we run a mock follow-up discussion. The engineer asks why you chose your design, what you would change with more time and how you would extend it, so you are ready for those questions.' },
          { question: 'What programming languages and frameworks do you support?', answer: 'We support all major languages and frameworks — Python, Java, JavaScript/TypeScript, Go, C#, React, Node.js, Spring Boot, Django, Flask, .NET, Terraform, Kubernetes manifests, Docker, Spark, Airflow, and more.' },
          { question: 'Can you handle urgent assignments with tight deadlines?', answer: 'Often, yes. We can usually arrange same-day or next-day guidance and review sessions. WhatsApp us with the brief, your deadline and the tech stack. For very short deadlines, availability depends on the stack and on which engineers are free.' },
          { question: 'What if the recruiter asks for changes after I submit?', answer: 'Share the feedback with us. We help you understand what the reviewer is asking for and review your updated version before you send it back.' },
          { question: 'Is my information kept confidential?', answer: 'Yes. We do not share your personal information, the assignment brief or your code with anyone. Communication happens over WhatsApp, which is end-to-end encrypted.' },
          { question: "Can you help if I am stuck halfway through?", answer: "Yes. Share the brief, your branch and the error or design question you are stuck on. The engineer helps you work out the cause and the next step, and you make the change." },
        ]} />

        {/* Explore More Services */}
        <div className="mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Explore More Services</h2>
          <div className="flex flex-wrap gap-3">
            <Link to="/job-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Online Job Support</Link>
            <Link to="/mock-interview-preparation" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Mock Interview Prep</Link>
            <Link to="/resume-linkedin-optimization" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Resume & LinkedIn</Link>
            <Link to="/interview-preparation" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Interview Prep</Link>
            <Link to="/certification-guidance" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Certification Guidance</Link>
            <Link to="/certification-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Certification Support</Link>
          </div>
        </div>

        <QuoteForm />
      </section>
    </>
  );
};

export default AssignmentSupportPage;
