import React from 'react';
import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import QuoteForm from '../components/QuoteForm';
import FAQSection from '../components/FAQSection';
import ClusterLinks from '../components/ClusterLinks';

const schema = {
  "@context": "https://schema.org",
  "@type": "Service",
  "name": "Mock Interview Preparation",
  "provider": { "@type": "Organization", "name": "CloudOpsDesk", "url": "https://cloudopsdesk.in" },
  "serviceType": "Mock Interview Preparation",
  "description": "1-on-1 mock interview preparation with domain experts for DevOps, Full Stack, Data Engineering, AI/ML, Cloud and QA professionals."
};

const MockInterviewPage: React.FC = () => {
  return (
    <>
      <SEOHead
        title="Mock Interview Preparation | 1-on-1 Coaching | CloudOpsDesk"
        description="1-on-1 mock interviews with working engineers for DevOps, cloud, Java, data and QA roles. Written feedback after every session. Book a free consultation."
        canonical="/mock-interview-preparation"
        keywords="mock interview online, devops mock interview, full stack developer mock interview, data engineer mock interview, interview coaching, technical interview preparation"
        schema={schema}
      />
      <section className="pt-32 pb-20 px-4 max-w-6xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-6">
          Mock Interview Preparation
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-300 mb-4 max-w-3xl">
          Crack your dream tech job with our expert-led 1-on-1 mock interview sessions. Realistic simulations with real company questions and detailed performance feedback.
        </p>
        <div className="flex flex-wrap gap-3 mb-10">
          <span className="bg-sky-100 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300 px-3 py-1 rounded-full text-sm font-medium">Written Feedback Report</span>
          <span className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-3 py-1 rounded-full text-sm font-medium">1-on-1 Expert Sessions</span>
          <span className="bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 px-3 py-1 rounded-full text-sm font-medium">Flexible Scheduling</span>
        </div>

        <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-2xl p-8 mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Common Interview Struggles</h2>
          <ul className="space-y-3 text-slate-700 dark:text-slate-300">
            <li>• Lack of confidence during technical rounds</li>
            <li>• Unable to articulate experience and projects clearly</li>
            <li>• No practice with real-world interview scenarios</li>
            <li>• Weak in system design and architecture discussions</li>
            <li>• Don't know what to expect in specific company rounds</li>
          </ul>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-10">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">What We Cover</h2>
            <ul className="space-y-3 text-slate-600 dark:text-slate-300">
              <li>🎯 Technical round simulations with real questions</li>
              <li>🏗️ System design & architecture interviews</li>
              <li>💻 DSA & coding round practice</li>
              <li>🗣️ Behavioral & HR round coaching (STAR method)</li>
              <li>📊 Detailed scorecard & feedback after each session</li>
              <li>📝 Resume & introduction optimization</li>
            </ul>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Domains Covered</h2>
            <ul className="space-y-3 text-slate-600 dark:text-slate-300">
              <li>⚙️ DevOps & Cloud (AWS, Azure, K8s, Terraform)</li>
              <li>💻 Full Stack (React, Node.js, Java, Python, .NET)</li>
              <li>📊 Data Engineering (Spark, Kafka, SQL, Snowflake)</li>
              <li>🤖 AI/ML (TensorFlow, PyTorch, LangChain)</li>
              <li>🔍 QA Automation (Selenium, Cypress, Playwright)</li>
              <li>☁️ Cloud Architecture (Solutions Architect prep)</li>
            </ul>
          </div>
        </div>

        <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800 rounded-2xl p-8 mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">How It Works</h2>
          <div className="grid md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="bg-blue-500 text-white rounded-full w-10 h-10 flex items-center justify-center font-bold mx-auto mb-2">1</div>
              <p className="text-sm text-slate-600 dark:text-slate-300">Book a session via WhatsApp</p>
            </div>
            <div className="text-center">
              <div className="bg-blue-500 text-white rounded-full w-10 h-10 flex items-center justify-center font-bold mx-auto mb-2">2</div>
              <p className="text-sm text-slate-600 dark:text-slate-300">Share your target role & domain</p>
            </div>
            <div className="text-center">
              <div className="bg-blue-500 text-white rounded-full w-10 h-10 flex items-center justify-center font-bold mx-auto mb-2">3</div>
              <p className="text-sm text-slate-600 dark:text-slate-300">Attend 1-on-1 mock session</p>
            </div>
            <div className="text-center">
              <div className="bg-blue-500 text-white rounded-full w-10 h-10 flex items-center justify-center font-bold mx-auto mb-2">4</div>
              <p className="text-sm text-slate-600 dark:text-slate-300">Get detailed feedback report</p>
            </div>
          </div>
        </div>

        {/* Who Should Take Mock Interviews */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Who Should Take Mock Interviews?</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            Mock interviews are essential for anyone preparing for a tech job switch or promotion. Whether you are a fresher facing your first technical round or an experienced professional targeting a senior or lead role, simulated interview practice dramatically improves your performance. Most candidates find that after a few mock sessions, real interviews feel familiar instead of stressful.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Our sessions are run by working engineers who take technical interviews themselves and know what interviewers look for. Every session includes a detailed scorecard covering technical accuracy, communication clarity, problem-solving approach, and areas for improvement.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Mock Interview Round Types</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            Real hiring loops mix several kinds of rounds. You can book a mock interview for any one of them, or a sequence that mirrors the process you expect.
          </p>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300">
            <li>• Technical screening: quick questions on fundamentals to check breadth, such as how DNS resolution works or what git rebase does to history.</li>
            <li>• Scenario round: you get a broken setup or a production incident and explain how you would debug it, step by step.</li>
            <li>• Coding round: a problem solved in a shared editor while you explain your thinking out loud.</li>
            <li>• System design round: design something like a URL shortener or a notification service and discuss storage, caching and scaling trade-offs. Our <Link to="/system-design-mock-interview" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">system design mock interview</Link> focuses only on this round.</li>
            <li>• Project deep dive: the interviewer picks one project from your resume and asks why you made each decision.</li>
            <li>• Behavioural round: questions on conflict, failure and ownership, answered with the STAR structure.</li>
          </ul>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Sample Mock Interview Questions by Domain</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            These are the kinds of questions our interviewers ask. They are typical of each field, not copies of any company's papers.
          </p>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300">
            <li>• DevOps: "A pod is in CrashLoopBackOff. What are your first five commands?" and "How do you recover from a bad Terraform apply?" See the <Link to="/devops-mock-interview" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">DevOps mock interview</Link> page and our list of <Link to="/blog/devops-interview-questions-2026" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">DevOps interview questions</Link>.</li>
            <li>• AWS: "A user's IAM policy allows s3:GetObject, but they still get Access Denied. What else could block it?" See the <Link to="/aws-mock-interview" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">AWS mock interview</Link> page.</li>
            <li>• Java: "How does Spring Boot auto-configuration decide which beans to create?" and "How does ConcurrentHashMap behave under concurrent writes compared to HashMap?" See <Link to="/java-mock-interview" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">Java mock interviews</Link>.</li>
            <li>• Data engineering: "How do you handle late-arriving data in a daily batch pipeline?" and "When would you use a broadcast join in Spark?" See <Link to="/data-engineer-mock-interview" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">data engineer mock interviews</Link>.</li>
            <li>• QA automation: "A Selenium test passes locally but fails in CI. How do you find out why?" More in our <Link to="/blog/selenium-interview-questions" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">Selenium interview questions</Link>.</li>
            <li>• Cloud: "How do you give an EC2 instance access to an S3 bucket without storing keys?" and "What is the difference between a security group and a network ACL?"</li>
          </ul>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">How to Get the Most From a Mock Session</h2>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300">
            <li>• Share the job description and your resume beforehand so the interviewer can pitch questions at the right level.</li>
            <li>• Treat it like the real thing: camera on, quiet room, no notes open.</li>
            <li>• Say your reasoning out loud. Interviewers mark the approach as much as the final answer.</li>
            <li>• After the session, pick the two weakest areas from your feedback and work on them before booking the next round.</li>
            <li>• Practise your self-introduction. It sets the tone for the whole interview and is easy to improve.</li>
          </ul>
        </div>

        <ClusterLinks group="Interviews & Resume" heading="Mock Interviews and Resume Services" exclude="/mock-interview-preparation" />

        <FAQSection faqs={[
          { question: 'How long is each mock interview session?', answer: 'Each session is 60 minutes — 45 minutes of simulated interview followed by 15 minutes of detailed feedback and improvement tips. You can book multiple sessions for different rounds like DSA, system design, and behavioral.' },
          { question: 'Can I choose the domain for my mock interview?', answer: 'Yes, you specify your target role and domain when booking. We match you with an expert interviewer from that exact domain — DevOps, Full Stack, Data Engineering, AI/ML, Cloud, or QA.' },
          { question: 'Do you use real company interview questions?', answer: 'We use realistic questions of the kind asked in technical interviews for each role and level, including scenario and follow-up questions. We update them regularly based on what candidates tell us they were asked.' },
          { question: 'Will I get a recording of my mock interview?', answer: 'We provide a detailed written scorecard and feedback report after each session. If you want a recording, let us know before the session and we can arrange it.' },
          { question: 'How many mock sessions should I take before a real interview?', answer: 'We recommend 3-5 sessions depending on your preparation level. Start with 2 sessions to identify weak areas, then take 1-2 focused sessions on those areas, and a final practice round for confidence.' },
          { question: 'Can I schedule a mock interview on short notice?', answer: 'Usually, yes. Sessions are typically scheduled within 24-48 hours, and next-day slots are often available for urgent interview preparations. WhatsApp us with your preferred time and domain, and we will match you with an available expert.' },
          { question: "Is a mock interview the same as help during a real interview?", answer: "No. A mock interview is practice before your interview. We do not join, listen to or assist during real interviews, and we do not take interviews on anyone's behalf." },
          { question: "Can I do a mock interview for a specific job description?", answer: "Yes. Send the job description when you book. The interviewer will focus on the tools and seniority it asks for, and on the projects in your resume that match it." },
        ]} />

        {/* Explore More Services */}
        <div className="mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Explore More Services</h2>
          <div className="flex flex-wrap gap-3">
            <Link to="/devops-mock-interview" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">DevOps Mock Interview</Link>
            <Link to="/resume-linkedin-optimization" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Resume & LinkedIn</Link>
            <Link to="/job-application" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Job Application Service</Link>
            <Link to="/interview-preparation" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Interview Preparation</Link>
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

export default MockInterviewPage;
