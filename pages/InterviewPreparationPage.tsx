import React from 'react';
import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import QuoteForm from '../components/QuoteForm';
import FAQSection from '../components/FAQSection';
import ClusterLinks from '../components/ClusterLinks';

const schema = {
  "@context": "https://schema.org",
  "@type": "Service",
  "name": "Interview Preparation",
  "description": "Complete interview preparation service including mock interviews, system design, DSA, and real-time interview coaching for tech professionals.",
  "provider": {
    "@type": "Organization",
    "name": "CloudOpsDesk"
  }
};

const InterviewPreparationPage: React.FC = () => {
  return (
    <>
      <SEOHead
        title="Interview Preparation & Coaching | CloudOpsDesk"
        description="Interview preparation for DevOps, cloud, Java, data and QA roles. Study plans, mock interviews, system design practice and feedback from working engineers."
        canonical="/interview-preparation"
        keywords="interview preparation, tech interview coaching, mock interviews, system design interview, devops interview prep, cloud interview support"
        schema={schema}
      />
      <section className="pt-32 pb-20 px-4 max-w-6xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-6">
          Interview Preparation & Coaching
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-300 mb-8 max-w-3xl">
          Crack your dream tech job with our expert interview preparation services. From a study plan to mock interviews and feedback, we help you prepare for every round.
        </p>

        <div className="grid md:grid-cols-2 gap-8 mb-16">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Our Services</h2>
            <ul className="space-y-3 text-slate-600 dark:text-slate-300">
              <li>• Mock technical interviews with feedback</li>
              <li>• System design interview preparation</li>
              <li>• DSA & coding round practice</li>
              <li>• Behavioral & HR round coaching</li>
              <li>• Project deep dive and self-introduction practice</li>
              <li>• Resume & LinkedIn optimization</li>
            </ul>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Technologies Covered</h2>
            <ul className="space-y-3 text-slate-600 dark:text-slate-300">
              <li>• DevOps & Cloud (AWS, Azure, GCP)</li>
              <li>• Full Stack (React, Node.js, Java, Python)</li>
              <li>• Data Engineering (Spark, Kafka, Airflow)</li>
              <li>• QA Automation (Selenium, Cypress)</li>
            </ul>
          </div>
        </div>

        {/* What Makes Our Interview Coaching Different */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">What Makes Our Interview Coaching Different</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            Generic interview preparation often falls short. Most companies use multi-round interviews that test technical depth, system design thinking, coding ability, and behavioral competence. Our coaching addresses each of these areas with mentors from your domain who take technical interviews themselves.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            We create a personalized preparation plan based on your target companies, role level, and current skill gaps. Whether you need help with DSA patterns, system design frameworks, or STAR method behavioral answers, our structured approach ensures you walk into every interview with confidence and clarity.
          </p>
        </div>

        {/* Interview Types */}
        <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800 rounded-2xl p-8 mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Interview Rounds We Prepare You For</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-slate-800 rounded-xl p-4">
              <h3 className="font-bold text-slate-900 dark:text-white mb-2">Technical Screening</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">First-round questions on fundamentals, tools, and domain knowledge</p>
            </div>
            <div className="bg-white dark:bg-slate-800 rounded-xl p-4">
              <h3 className="font-bold text-slate-900 dark:text-white mb-2">System Design</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">Architecture discussions, scalability, trade-offs, and design patterns</p>
            </div>
            <div className="bg-white dark:bg-slate-800 rounded-xl p-4">
              <h3 className="font-bold text-slate-900 dark:text-white mb-2">DSA & Coding</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">LeetCode-style problems, algorithms, time/space complexity</p>
            </div>
            <div className="bg-white dark:bg-slate-800 rounded-xl p-4">
              <h3 className="font-bold text-slate-900 dark:text-white mb-2">Behavioral (STAR)</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">Leadership, conflict resolution, team collaboration questions</p>
            </div>
            <div className="bg-white dark:bg-slate-800 rounded-xl p-4">
              <h3 className="font-bold text-slate-900 dark:text-white mb-2">HR & Culture Fit</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">Salary negotiation, motivation, career goals discussion</p>
            </div>
            <div className="bg-white dark:bg-slate-800 rounded-xl p-4">
              <h3 className="font-bold text-slate-900 dark:text-white mb-2">Managerial Rounds</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">Project deep dives, stakeholder management, decision-making</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">A 2 to 4 Week Interview Preparation Plan</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            If you have an interview coming up, a structured plan beats random study. This is a plan we often adapt to each person:
          </p>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300 mb-4">
            <li>• Week 1, baseline: list the topics in the job description, rate yourself on each, and take one diagnostic mock interview to find real gaps rather than guessed ones.</li>
            <li>• Week 2, fundamentals: revise the core topics for your stack every day. Practise explaining each concept in two or three sentences, the way you would in an interview.</li>
            <li>• Week 3, scenarios and design: work through troubleshooting scenarios, one or two system design questions and your project deep dive.</li>
            <li>• Week 4, rehearsal: take one or two full mock interviews, practise behavioural answers using STAR, and prepare questions to ask the interviewer.</li>
          </ul>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            With only two weeks, combine the first two weeks and keep the mock interviews. With more time, add a week of hands-on labs before the rehearsal week.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Interview Question Guides by Technology</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            Our blog has question lists you can use for self-study between sessions:
          </p>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300 mb-4">
            <li>• <Link to="/blog/aws-interview-questions" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">AWS interview questions</Link> on IAM, VPC design and high availability.</li>
            <li>• <Link to="/blog/kubernetes-interview-questions" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">Kubernetes interview questions</Link> covering pods, services, scheduling and debugging.</li>
            <li>• <Link to="/blog/terraform-interview-questions" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">Terraform interview questions</Link> on state, modules and workspaces.</li>
            <li>• <Link to="/blog/sql-interview-questions" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">SQL interview questions</Link> on joins, window functions and query tuning.</li>
            <li>• <Link to="/blog/azure-interview-questions" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">Azure interview questions</Link> on Entra ID, networking, AKS and policy errors.</li>
            <li>• <Link to="/blog/java-spring-boot-interview-questions" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">Spring Boot interview questions</Link> with core Java, JPA and transactions.</li>
            <li>• <Link to="/blog/selenium-interview-questions" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">Selenium interview questions</Link> on locators, waits, frameworks and flaky tests.</li>
            <li>• <Link to="/blog/python-interview-questions" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">Python interview questions</Link> for automation, backend and data roles.</li>
          </ul>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Reading answers is not enough on its own. Say them out loud, then test yourself in a <Link to="/mock-interview-preparation" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">mock interview</Link> where someone asks follow-up questions.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Preparing Your Project Story</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            Almost every interview includes "tell me about a project you worked on". Many candidates lose marks here, not on the technical questions.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Prepare one project in depth: the business problem, the architecture, your own part in it, one thing that went wrong and how you fixed it, and what you would do differently now. Keep the first answer to about two minutes, then let the interviewer dig in. We practise this with you until it sounds natural rather than memorised.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Behavioural Answers That Sound Like You</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            Behavioural rounds trip up strong engineers because the answers feel vague. Questions like "tell me about a time you disagreed with your lead" or "describe a production incident you handled" need a real example, told in order.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            We use the STAR structure: situation, task, action, result. Prepare four or five stories from your own work that cover conflict, failure, ownership, learning something fast and helping a teammate. Most behavioural questions can be answered with one of them. Focus on what you did, not what the team did, and end with what changed.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">What Interview Preparation Does Not Include</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Preparation happens before your interview. We do not join, listen to or give answers during a real interview, and we do not take interviews on anyone's behalf. Employers check for this, and it can cost you the offer. Our job is to make sure you can answer for yourself.
          </p>
        </div>

        <ClusterLinks group="Interviews & Resume" heading="Interview Preparation by Role" exclude="/interview-preparation" />

        <FAQSection faqs={[
          { question: 'How is interview preparation different from mock interviews?', answer: 'Interview preparation is a comprehensive coaching program covering strategy, study plans, topic mastery, and practice across all interview rounds. Mock interviews are individual simulated sessions focused on practice. Our preparation packages often include mock interviews as part of the complete program.' },
          { question: 'Can you prepare me for a specific company interview?', answer: 'Yes. Tell us the company and role, and share anything the recruiter has told you about the rounds. We tailor practice to that format, such as an online coding test, a system design round or a behavioural round.' },
          { question: 'How long should I prepare before my interview?', answer: 'We recommend starting 2-4 weeks before your interview for optimal results. If you have less time, we offer intensive preparation programs that can be completed in 5-7 days. The key is focused, guided preparation rather than unstructured self-study.' },
          { question: 'Do you help with salary negotiation?', answer: 'Yes, salary negotiation guidance is included in our interview preparation. We help you research market rates, frame counter-offers professionally, and negotiate total compensation including base salary, bonuses, RSUs, and benefits.' },
          { question: 'What if I am switching from a different tech domain?', answer: 'Domain transitions are our specialty. If you are moving from QA to DevOps, or from Full Stack to Data Engineering, we create a bridge preparation plan that leverages your existing skills while building the new domain knowledge interviewers expect.' },
          { question: 'Do you help during the actual interview?', answer: 'No. All our coaching happens before the interview. We do not join, listen to or assist during a real interview. The goal is that you walk in prepared and answer on your own.' },
          { question: "What should I bring to the first preparation session?", answer: "Your resume, the job description, the interview date and any details the recruiter shared about the rounds. If you have had interviews recently, note the questions that went badly. That tells us where to start." },
        ]} />

        {/* Explore More Services */}
        <div className="mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Explore More Services</h2>
          <div className="flex flex-wrap gap-3">
            <Link to="/mock-interview-preparation" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Mock Interview Prep</Link>
            <Link to="/system-design-mock-interview" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">System Design Mock Interview</Link>
            <Link to="/resume-linkedin-optimization" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Resume & LinkedIn</Link>
            <Link to="/job-application" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Job Application Service</Link>
            <Link to="/devops-job-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">DevOps Job Support</Link>
            <Link to="/job-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Online Job Support</Link>
          </div>
        </div>

        <QuoteForm />
      </section>
    </>
  );
};

export default InterviewPreparationPage;
