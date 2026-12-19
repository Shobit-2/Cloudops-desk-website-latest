import React from 'react';
import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import QuoteForm from '../components/QuoteForm';
import EthicsNote from '../components/EthicsNote';
import FAQSection from '../components/FAQSection';

const schema = {
  "@context": "https://schema.org",
  "@type": "Service",
  "name": "DevOps Job Support",
  "description": "Real-time DevOps job support from senior engineers across IST, US and UK shifts. Get help with AWS, Azure, Kubernetes, Terraform, CI/CD pipelines, and production issues.",
  "provider": {
    "@type": "Organization",
    "name": "CloudOpsDesk"
  }
};

const DevOpsJobSupportPage: React.FC = () => {
  return (
    <>
      <SEOHead
        title="DevOps Support & Job Support India: Real-Time Help"
        description="DevOps support and job support over screen share: Jenkins, Terraform, Kubernetes, Helm, ArgoCD and production issues, in IST, US and UK shifts."
        canonical="/devops-job-support"
        keywords="devops job support, devops on job support india, aws devops support, kubernetes support, terraform help, ci cd pipeline support"
        schema={schema}
      />
      <section className="pt-32 pb-20 px-4 max-w-6xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-6">
          DevOps Support and Job Support
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-300 mb-8 max-w-3xl">
          Need DevOps support with a production issue or a complex task at work? Our senior engineers provide real-time support across IST, US and UK shifts to help you deliver quality work confidently. DevOps is one part of our <Link to="/job-support" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">online job support</Link> service, which also covers cloud, development, data and enterprise platforms.
        </p>

        <div className="grid md:grid-cols-2 gap-8 mb-16">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">What We Cover</h2>
            <ul className="space-y-3 text-slate-600 dark:text-slate-300">
              <li>• AWS, Azure & GCP infrastructure management</li>
              <li>• Kubernetes & Docker container orchestration</li>
              <li>• Terraform & Infrastructure as Code</li>
              <li>• CI/CD pipelines (Jenkins, GitHub Actions, GitLab CI)</li>
              <li>• Monitoring & observability (Prometheus, Grafana, ELK)</li>
              <li>• Production incident resolution</li>
            </ul>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">How It Works</h2>
            <ul className="space-y-3 text-slate-600 dark:text-slate-300">
              <li>1. Share your task or issue via screen share</li>
              <li>2. Senior engineer analyzes and guides you</li>
              <li>3. Get real-time hands-on support</li>
              <li>4. Learn while delivering quality work</li>
            </ul>
          </div>
        </div>

        {/* Why DevOps Job Support */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Why IT Professionals Choose DevOps Job Support</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            DevOps roles come with unique pressures — production outages, complex multi-cloud environments, unfamiliar tools, and tight deadlines. Whether you are new to a DevOps role, transitioning from development or operations, or handling a technology stack you have not worked with before, having an experienced engineer available to guide you in real-time can be the difference between success and struggle.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Our DevOps job support is built for exactly that phase. Many people use it during their first months in a new role, at a service company or a product company. You learn while delivering, so the skills stay with you after the support period ends.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">DevOps Problems We Help You Solve</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            Most requests are not about theory. They are about a specific error that is blocking a release. These are the kinds of issues people bring to a DevOps job support session:
          </p>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300 mb-4">
            <li>• Jenkins agents showing offline, or builds stuck at "Waiting for next available executor" because of agent connectivity, a full disk or a label mismatch. Our guide to <Link to="/blog/jenkins-pipeline-failures" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">common Jenkins pipeline failures</Link> covers several of these.</li>
            <li>• Terraform "Error acquiring the state lock" after a cancelled apply, and working out when force-unlock is safe. See our <Link to="/blog/terraform-state-lock-errors" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">Terraform state lock troubleshooting guide</Link>.</li>
            <li>• EKS or AKS pods stuck in Pending because of insufficient CPU or memory, taints, node selectors, or a cluster autoscaler that does not add nodes.</li>
            <li>• CrashLoopBackOff and ImagePullBackOff caused by a wrong image tag, missing registry credentials or a failing readiness probe.</li>
            <li>• Helm upgrades failing with "another operation (install/upgrade/rollback) is in progress", or resources that exist but are not owned by the release.</li>
            <li>• ArgoCD applications stuck OutOfSync or Degraded because someone changed the cluster by hand, or the target revision points to the wrong branch.</li>
            <li>• GitHub Actions or GitLab CI jobs failing on expired tokens, missing secrets or runner permission errors.</li>
            <li>• Prometheus alerts firing with no clear cause, or Grafana panels showing "No data" after a label change.</li>
          </ul>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            If your issue is not on this list, send it anyway. Most DevOps problems come down to permissions, networking, configuration drift or resource limits, and the same way of debugging applies. The aim is that you can find the cause on your own next time.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">A Typical DevOps Job Support Session</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            Here is how a common request plays out. Say a Helm upgrade to your staging cluster fails in the pipeline and the release is now stuck.
          </p>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300 mb-4">
            <li>1. You message us on WhatsApp with the error and a short description of your setup. We match you with an engineer who works with Kubernetes and Helm.</li>
            <li>2. On a screen share, you run the commands in your own terminal: helm history, helm status, kubectl get events and the pipeline log.</li>
            <li>3. The engineer reads along with you and explains what each output means. Together you find the cause, for example a previous release left in pending-upgrade state.</li>
            <li>4. You agree on a safe fix, such as rolling back to the last deployed revision, and you apply it yourself.</li>
            <li>5. You re-run the pipeline and confirm the pods reach Ready.</li>
            <li>6. Before the call ends, the engineer explains how to stop it happening again, for example adding --atomic and a sensible timeout to the upgrade step.</li>
          </ul>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            You stay in control of your laptop and your access the whole time. We never ask for passwords or keys. For deeper cluster debugging you can also book <Link to="/kubernetes-job-support" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">Kubernetes job support</Link> with an engineer who focuses only on Kubernetes.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Before your first session, it helps to collect a few things: the exact error text, the command or pipeline step that failed, what changed recently, and a rough picture of your setup, such as which cloud, which CI tool and how deployments reach the cluster. Remove anything sensitive, like tokens or internal hostnames, before you share logs. With that ready, most of the call is spent on the fix rather than on background questions.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Support Across IST, US and UK Shifts</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            DevOps work rarely fits a 9 to 6 day. Deployments for US clients often go out in their morning, which is late evening or night in India. Incidents do not wait for office hours either.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            If you work Indian business hours, we can book sessions during the IST day. If you are on a US project, we can schedule around your release window or your standup. If you support a UK client, the UK morning falls in the Indian afternoon, so sessions fit well in that overlap. Tell us your shift when you first contact us and we plan around it.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            For planned work, such as a cluster upgrade or a pipeline migration, book a few days ahead and share the change window. For production issues, message us with the error and your time zone and we will tell you honestly how soon an engineer can join. Many people combine both: a regular slot for project work and ad hoc calls when something breaks.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Who This Is For</h2>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300 mb-4">
            <li>• Developers and system administrators who have moved into a DevOps or SRE role.</li>
            <li>• Engineers who joined a team that uses tools they have not worked with before.</li>
            <li>• Contract engineers working remotely for US, UK or Australian clients.</li>
            <li>• People who want structured learning alongside support. Our <Link to="/devops-training" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">DevOps training</Link> covers the fundamentals, and a DevOps mock interview helps before your next job switch.</li>
          </ul>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            You do not need to be senior to use DevOps job support. You do need access to your own environment and the willingness to type the commands yourself. That is how the learning sticks, and it keeps your company systems under your control.
          </p>
        </div>

        <FAQSection faqs={[
          { question: 'What is DevOps job support and how does it work?', answer: 'DevOps job support is a service where a senior DevOps engineer assists you with your daily work tasks in real-time via screen share. You share your task or issue, and the expert guides you through the solution while explaining the concepts so you learn while delivering quality work.' },
          { question: 'What hours is DevOps job support available?', answer: 'We run sessions across IST, US and UK shifts, so you can get help during your own working hours. For urgent production issues, message us on WhatsApp any time and we will tell you how quickly an engineer can join.' },
          { question: 'What DevOps tools and technologies do you cover?', answer: 'We cover the entire DevOps ecosystem including AWS, Azure, GCP, Kubernetes, Docker, Terraform, Jenkins, GitHub Actions, GitLab CI, Ansible, Prometheus, Grafana, ELK Stack, ArgoCD, Helm, and more. Our experts have production experience with all major cloud and DevOps tooling.' },
          { question: 'Can you help with production incidents and outages?', answer: 'Absolutely. Production incident resolution is one of our core strengths. Our experts help you diagnose issues, implement fixes, and conduct root cause analysis. We also help you set up monitoring and alerting to prevent future incidents.' },
          { question: 'How is this different from online tutorials or courses?', answer: 'Unlike tutorials, our support is contextualized to your actual work environment, your company tools, and your specific tasks. You get real-time help with real problems, not theoretical exercises. This means you deliver quality work immediately while building genuine skills.' },
          { question: 'How much does DevOps job support cost?', answer: 'Pricing depends on the support plan — we offer hourly, weekly, and monthly packages, quoted in INR, USD or GBP. Contact us via WhatsApp for current pricing. We also offer a free initial consultation to understand your needs and recommend the right plan.' },
        ]} />

        {/* Related Services — Internal Linking */}
        <div className="mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Explore More Services</h2>
          <div className="flex flex-wrap gap-3">
            <Link to="/aws-job-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">AWS Job Support</Link>
            <Link to="/cloud-job-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Cloud Job Support</Link>
            <Link to="/full-stack-job-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Full Stack Support</Link>
            <Link to="/interview-preparation" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Interview Prep</Link>
            <Link to="/resume-linkedin-optimization" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Resume & LinkedIn</Link>
            <Link to="/kubernetes-job-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Kubernetes Job Support</Link>
            <Link to="/azure-job-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Azure Job Support</Link>
          </div>
        </div>

        <EthicsNote />
        <QuoteForm />
      </section>
    </>
  );
};

export default DevOpsJobSupportPage;
