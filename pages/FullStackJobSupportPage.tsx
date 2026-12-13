import React from 'react';
import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import QuoteForm from '../components/QuoteForm';
import EthicsNote from '../components/EthicsNote';
import FAQSection from '../components/FAQSection';

const schema = {
  "@context": "https://schema.org",
  "@type": "Service",
  "name": "Full Stack Developer Job Support India",
  "provider": { "@type": "Organization", "name": "CloudOpsDesk", "url": "https://cloudopsdesk.in" },
  "serviceType": "Full Stack Developer Job Support",
  "description": "Real-time job support for Full Stack developers working with React, Node.js, Java, Python, Angular and .NET in India.",
  "areaServed": { "@type": "Country", "name": "India" }
};

const FullStackJobSupportPage: React.FC = () => {
  return (
    <>
      <SEOHead
        title="Full Stack Job Support | React, Node & Java Help"
        description="Full stack job support for React, Angular, Node.js, Java and Python developers. Debug UI, API and database issues on a screen share, in IST, US or UK hours."
        canonical="/full-stack-job-support"
        keywords="full stack developer job support, react node js job support india, full stack job support india, java developer job support, python developer support india"
        schema={schema}
      />
      <section className="pt-32 pb-20 px-4 max-w-6xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-6">
          Full Stack Developer Job Support India
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-300 mb-8 max-w-3xl">
          Need help with React components, Node.js APIs, Java microservices, or Python backends? Our senior full stack engineers provide real-time support to help you deliver quality code at work. For other stacks, see our <Link to="/job-support" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">online job support</Link> page.
        </p>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Technologies We Support</h2>
            <ul className="space-y-3 text-slate-600 dark:text-slate-300">
              <li>⚛️ React.js, Next.js, Angular, Vue.js</li>
              <li>🟢 Node.js, Express, NestJS</li>
              <li>☕ Java, Spring Boot, Microservices</li>
              <li>🐍 Python, Django, FastAPI, Flask</li>
              <li>🔷 .NET Core, C#, ASP.NET</li>
              <li>🗄️ PostgreSQL, MongoDB, Redis, MySQL</li>
              <li>📡 REST APIs, GraphQL, WebSockets</li>
              <li>🐳 Docker, CI/CD for full stack apps</li>
            </ul>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Common Tasks We Help With</h2>
            <ul className="space-y-3 text-slate-600 dark:text-slate-300">
              <li>• Building & debugging React/Angular components</li>
              <li>• REST API development & integration</li>
              <li>• Database design & query optimization</li>
              <li>• Authentication & authorization (JWT, OAuth)</li>
              <li>• Deployment & CI/CD setup</li>
              <li>• Code review preparation & best practices</li>
              <li>• Bug fixing & performance optimization</li>
              <li>• State management (Redux, Context, MobX)</li>
            </ul>
          </div>
        </div>

        {/* Full Stack Expertise */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Full Stack Development Support for Real-World Projects</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            Full stack roles demand proficiency across frontend frameworks, backend APIs, databases, and deployment pipelines. Whether you are building a React dashboard, designing a Node.js microservice architecture, or debugging a complex Java Spring Boot application, our senior engineers provide hands-on guidance that helps you deliver production-quality code while learning best practices.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            Our support covers the entire development lifecycle — from database schema design and API architecture to frontend state management, testing, and CI/CD deployment. This holistic approach ensures you are equipped to handle any task your team throws at you.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Most tickets touch more than one layer, so it helps to work with an engineer who can follow a request from the browser to the database and back.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Full Stack Problems We Help You Solve</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            Full stack job support usually starts with one bug that crosses layers: the UI shows an error, but the cause is in the API, the database or the build. Typical requests:
          </p>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300 mb-4">
            <li>• CORS errors between a React or Angular app and an API, including failed preflight requests and cookies that are not sent because of credentials settings.</li>
            <li>• React warnings like "Too many re-renders", useEffect loops that call an API forever, stale state in closures, and hydration mismatches in Next.js.</li>
            <li>• Node.js services that slow down under load because of blocking code on the event loop, unhandled promise rejections or slow memory leaks.</li>
            <li>• Spring Boot startup failures such as BeanCreationException or circular dependencies, and LazyInitializationException when JPA entities leave the transaction.</li>
            <li>• N+1 query problems in JPA, Hibernate, Django ORM or Prisma, found through query logs and fixed with joins or batch fetching.</li>
            <li>• JWT and OAuth flows that log users out early, refresh tokens that never rotate, and confusion between 401 and 403 responses.</li>
            <li>• npm ERESOLVE dependency conflicts, Vite or webpack builds failing in CI but not locally, and Docker images that run fine on a laptop but crash in the cluster.</li>
          </ul>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            The skill we focus on is tracing a bug across layers. Start in the browser network tab, move to the API logs, then to the database query. Once you can follow a request end to end, most full stack bugs become much easier to find.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">A Typical Full Stack Session</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            A common example: after a release, a React page loads data in local development but shows a blank screen in the test environment.
          </p>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300 mb-4">
            <li>1. You share the page, the browser console error and the recent changes from the pull request.</li>
            <li>2. On screen share, you open the browser network tab together. The API call is blocked with a CORS error in the test environment only.</li>
            <li>3. You look at the backend config. The allowed origins list has the local URL but not the test domain, and credentials are required for the session cookie.</li>
            <li>4. You update the config yourself, making sure the allowed origin is explicit rather than a wildcard, since browsers reject wildcards when credentials are sent.</li>
            <li>5. You redeploy to test and confirm the page loads and the cookie is sent.</li>
            <li>6. The engineer suggests moving the origins into environment config so the same issue does not come back in staging or production.</li>
          </ul>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            If your backend is Spring Boot, our <Link to="/java-job-support" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">Java job support</Link> goes deeper into JPA, security and microservices. Our <Link to="/blog/java-spring-boot-interview-questions" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">Java and Spring Boot interview questions</Link> are useful for revision too.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Before your session, pull the latest code, make sure the app runs locally, and note the ticket or bug description, the branch and any recent merges. Have the browser dev tools, server logs and database client ready. If the bug only happens in one environment, write down how that environment differs from your local setup, such as config values, feature flags or data.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Support for Developers on Different Shifts</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            Full stack developers in India often work with product owners in other countries. A sprint demo with a US team may be at their morning, which is your late evening. A UK team may run code reviews during their day, which lines up with your afternoon.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            We book full stack sessions during IST working hours, the UK overlap and the US overlap. Some developers use a short session before their stand-up to plan the day, and another before the demo to check the work. You decide what fits your sprint.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            If you have a large ticket, such as a new feature that touches the UI, API and database, we can break it into steps with you on the first call. Then you build each step and use later sessions to review it before you raise the pull request.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Who This Is For</h2>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300 mb-4">
            <li>• Frontend developers asked to build or fix APIs for the first time, and backend developers asked to work on React or Angular screens.</li>
            <li>• Developers who joined a team with a large existing codebase and need to understand how the parts connect.</li>
            <li>• Engineers working for overseas clients where the stack changes from project to project.</li>
            <li>• Python backend developers using Django or FastAPI, who can also use our <Link to="/python-job-support" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">Python job support</Link>.</li>
          </ul>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            You always write and commit the code yourself, in your own editor and repository. The engineer explains, reviews and suggests. We never ask for access to your company systems or accounts.
          </p>
        </div>

        <FAQSection faqs={[
          { question: 'Which full stack technologies do you support?', answer: 'We support all major full stack technologies including React, Angular, Vue.js, Next.js on the frontend, and Node.js, Java Spring Boot, Python Django/FastAPI, .NET Core on the backend. We also cover databases (PostgreSQL, MongoDB, MySQL, Redis), APIs (REST, GraphQL), and deployment tools.' },
          { question: 'Can you help with legacy code and migration projects?', answer: 'Yes, we frequently help developers working on legacy codebases — migrating from jQuery to React, upgrading Spring Boot versions, converting monoliths to microservices, or modernizing database schemas. Our experts have extensive experience with both greenfield and brownfield projects.' },
          { question: 'How does real-time full stack support work?', answer: 'You share your screen and explain the task or issue. Our senior engineer guides you through the solution in real-time — writing code together, debugging, and explaining the approach. You deliver quality work to your team while gaining deep understanding of the concepts.' },
          { question: 'Is support available for frontend-only or backend-only tasks?', answer: 'Absolutely. While we specialize in full stack, many clients use our support for purely frontend work (React components, state management, styling) or purely backend tasks (API design, database queries, authentication). Our experts cover both ends comprehensively.' },
          { question: 'Do you help with code reviews and pull request preparation?', answer: 'Yes, we help you prepare clean, well-documented code for pull requests. Our experts review your code for best practices, suggest improvements, and help you write meaningful commit messages and PR descriptions that impress your tech lead.' },
          { question: 'Can I use this service while onboarding to a new job?', answer: 'Yes, this is a common reason people contact us. New hires in full stack roles often face a steep learning curve with unfamiliar codebases, tools, and architectures. Our support helps you ramp up faster and deliver steadily during your probation period.' },
        ]} />

        {/* Related Services — Internal Linking */}
        <div className="mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Explore More Services</h2>
          <div className="flex flex-wrap gap-3">
            <Link to="/devops-job-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">DevOps Support</Link>
            <Link to="/data-engineer-job-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Data Engineer Support</Link>
            <Link to="/ai-ml-job-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">AI/ML Support</Link>
            <Link to="/mock-interview-preparation" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Mock Interview</Link>
            <Link to="/resume-linkedin-optimization" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Resume & LinkedIn</Link>
            <Link to="/java-job-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Java Job Support</Link>
            <Link to="/python-job-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Python Job Support</Link>
          </div>
        </div>

        <EthicsNote />
        <QuoteForm />
      </section>
    </>
  );
};

export default FullStackJobSupportPage;
