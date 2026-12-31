import React from 'react';
import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import QuoteForm from '../components/QuoteForm';
import EthicsNote from '../components/EthicsNote';
import FAQSection from '../components/FAQSection';

const schema = {
  "@context": "https://schema.org",
  "@type": "Service",
  "name": "Cloud Job Support for AWS, Azure and GCP",
  "provider": { "@type": "Organization", "name": "CloudOpsDesk", "url": "https://cloudopsdesk.in" },
  "serviceType": "Cloud Engineer Job Support",
  "description": "Screen-share job support for cloud engineers working with AWS, Azure, GCP and multi-cloud environments, in IST, UK and US hours.",
  "areaServed": "Worldwide"
};

const CloudJobSupportPage: React.FC = () => {
  return (
    <>
      <SEOHead
        title="Cloud Support for Engineers: AWS, Azure & GCP Job Support"
        description="Cloud job support from working engineers: screen-share help with AWS, Azure and GCP networking, IAM, migrations and costs, in IST, UK and US hours."
        canonical="/cloud-job-support"
        keywords="cloud job support, cloud support, cloud engineer job support, aws cloud job support india, azure job support, gcp job support, cloud infrastructure support, cloud migration help india"
        schema={schema}
      />
      <section className="pt-32 pb-20 px-4 max-w-6xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-6">
          Cloud Support for Engineers: AWS, Azure and GCP Job Support
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-300 mb-8 max-w-3xl">
          Stuck on a cloud task at work: a private endpoint that won&apos;t resolve, an IAM denial you can&apos;t explain, a migration with a fixed cutover window? Our cloud support sessions pair you, whether you work as a cloud support engineer, cloud engineer or DevOps engineer, with a working cloud engineer over screen share. You stay in your own console; they help you find the cause and fix it. Cloud is one part of our <Link to="/job-support" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">online job support</Link> service.
        </p>

        <div className="grid md:grid-cols-3 gap-6 mb-10">
          <div className="bg-orange-50 dark:bg-orange-900/10 border border-orange-200 dark:border-orange-800 rounded-2xl p-6 text-center">
            <div className="text-3xl mb-3">☁️</div>
            <p className="font-bold text-slate-900 dark:text-white mb-2">AWS</p>
            <p className="text-sm text-slate-600 dark:text-slate-400">EC2, EKS, Lambda, CloudFormation, S3, RDS, IAM</p>
          </div>
          <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800 rounded-2xl p-6 text-center">
            <div className="text-3xl mb-3">🔷</div>
            <p className="font-bold text-slate-900 dark:text-white mb-2">Azure</p>
            <p className="text-sm text-slate-600 dark:text-slate-400">AKS, Functions, ARM, VNet, SQL, AD, DevOps</p>
          </div>
          <div className="bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800 rounded-2xl p-6 text-center">
            <div className="text-3xl mb-3">🌐</div>
            <p className="font-bold text-slate-900 dark:text-white mb-2">GCP</p>
            <p className="text-sm text-slate-600 dark:text-slate-400">GKE, Cloud Run, BigQuery, Pub/Sub, IAM</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">What We Help With</h2>
            <ul className="space-y-3 text-slate-600 dark:text-slate-300">
              <li>• Cloud infrastructure provisioning & management</li>
              <li>• Cloud migration planning & execution</li>
              <li>• Multi-cloud & hybrid cloud architecture</li>
              <li>• Cost optimization & FinOps</li>
              <li>• Security, IAM & compliance</li>
              <li>• Networking (VPC, VNet, peering, VPN)</li>
              <li>• Serverless architecture & implementation</li>
              <li>• Disaster recovery & high availability</li>
            </ul>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Why Choose Us</h2>
            <ul className="space-y-3 text-slate-600 dark:text-slate-300">
              <li>✅ Engineers who work across AWS, Azure & GCP</li>
              <li>✅ Hands-on production cloud experience</li>
              <li>✅ Urgent-issue help across IST, US & UK shifts</li>
              <li>✅ Screen-share based real-time guidance</li>
              <li>✅ Help you learn while delivering</li>
              <li>✅ Quotes in INR, USD or GBP</li>
            </ul>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Where to Look First on Each Cloud</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            Most cloud support calls start with the same four questions. Each provider has its own built-in tool for answering them, and knowing which one to open saves a lot of guessing:
          </p>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-5">
              <h3 className="font-bold text-slate-900 dark:text-white mb-3">Who is allowed to do what</h3>
              <dl className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                <div><dt className="inline font-bold text-slate-900 dark:text-white">AWS: </dt><dd className="inline">IAM policy simulator, CloudTrail event history</dd></div>
                <div><dt className="inline font-bold text-slate-900 dark:text-white">Azure: </dt><dd className="inline">Activity log, &quot;Check access&quot; on the resource</dd></div>
                <div><dt className="inline font-bold text-slate-900 dark:text-white">GCP: </dt><dd className="inline">Policy Troubleshooter, Cloud Audit Logs</dd></div>
              </dl>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-5">
              <h3 className="font-bold text-slate-900 dark:text-white mb-3">Can traffic get from A to B</h3>
              <dl className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                <div><dt className="inline font-bold text-slate-900 dark:text-white">AWS: </dt><dd className="inline">VPC Reachability Analyzer, VPC Flow Logs</dd></div>
                <div><dt className="inline font-bold text-slate-900 dark:text-white">Azure: </dt><dd className="inline">Network Watcher: IP flow verify, Connection troubleshoot</dd></div>
                <div><dt className="inline font-bold text-slate-900 dark:text-white">GCP: </dt><dd className="inline">Connectivity Tests, VPC Flow Logs</dd></div>
              </dl>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-5">
              <h3 className="font-bold text-slate-900 dark:text-white mb-3">Is a guardrail blocking it</h3>
              <dl className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                <div><dt className="inline font-bold text-slate-900 dark:text-white">AWS: </dt><dd className="inline">Service control policies (Organizations)</dd></div>
                <div><dt className="inline font-bold text-slate-900 dark:text-white">Azure: </dt><dd className="inline">Azure Policy compliance and deny events</dd></div>
                <div><dt className="inline font-bold text-slate-900 dark:text-white">GCP: </dt><dd className="inline">Organization policy constraints</dd></div>
              </dl>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-5">
              <h3 className="font-bold text-slate-900 dark:text-white mb-3">Where did the money go</h3>
              <dl className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                <div><dt className="inline font-bold text-slate-900 dark:text-white">AWS: </dt><dd className="inline">Cost Explorer, Cost and Usage Report</dd></div>
                <div><dt className="inline font-bold text-slate-900 dark:text-white">Azure: </dt><dd className="inline">Cost Management cost analysis</dd></div>
                <div><dt className="inline font-bold text-slate-900 dark:text-white">GCP: </dt><dd className="inline">Billing reports, BigQuery billing export</dd></div>
              </dl>
            </div>
          </div>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mt-4">
            An engineer who has used all three can show you where the providers behave differently, for example how a deny in an AWS service control policy overrides an allow in IAM, or how an Azure role assigned at the resource-group scope does not reach a resource in another group.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Cloud Problems We Help You Work Through</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            Cloud engineer job support covers more than one provider, and the hardest issues often sit between services. Typical requests look like this:
          </p>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300 mb-4">
            <li>• Azure private endpoints that resolve to a public IP because the privatelink DNS zone is not linked to the VNet, so traffic never reaches the private address.</li>
            <li>• Azure "AuthorizationFailed" errors from a role assigned at the wrong scope, or a managed identity that is missing a role on the target resource.</li>
            <li>• GCP errors saying an API "has not been used in project ... or it is disabled", and service accounts missing the roles a workload needs.</li>
            <li>• VPC peering that cannot be created because of overlapping CIDR ranges, or Transit Gateway attachments with missing route table entries.</li>
            <li>• Site-to-site VPN tunnels that show as up but pass no traffic, usually because of route propagation or an on-premises firewall rule.</li>
            <li>• Migration cutovers: lowering DNS TTLs in advance, keeping databases in sync with AWS DMS or Azure Database Migration Service, and planning the rollback.</li>
            <li>• Unexpected bills from NAT gateway data processing, unattached disks, old snapshots or idle load balancers.</li>
            <li>• Terraform code that manages more than one cloud, with separate providers, state files and credentials. Our <Link to="/terraform-training" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">Terraform training</Link> covers this in depth.</li>
          </ul>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Across all three providers the method is similar. Check identity and permissions first, then DNS, then routes and firewalls, then the service itself. An engineer who has worked with more than one cloud can show you where the providers behave differently, which is where most multi-cloud mistakes happen.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Example: A Cloud Job Support Session</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            Imagine an app on Azure App Service that should reach an Azure SQL database through a private endpoint, but every connection times out.
          </p>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300 mb-4">
            <li>1. You share the error and a rough diagram of the VNet, subnets and private endpoint.</li>
            <li>2. On the call, you run nslookup for the database hostname from inside the VNet. It returns a public IP, which is the first clue.</li>
            <li>3. You check the privatelink.database.windows.net DNS zone together and find it is not linked to the VNet the app uses.</li>
            <li>4. You add the VNet link yourself, confirm the record now resolves to the private IP and that App Service VNet integration is enabled.</li>
            <li>5. The connection works. The engineer then explains how the same pattern applies to storage accounts and Key Vault.</li>
            <li>6. You note the fix in your team runbook so the next environment is built correctly.</li>
          </ul>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            For deeper Azure work, see our dedicated <Link to="/azure-job-support" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">Azure job support</Link> page.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Before a call like this, collect the error, the resource names with anything sensitive masked, and a simple diagram of how traffic should flow. Note which cloud, region and subscription or project you are in. If your company uses landing zones or policy-as-code, mention it early, because guardrails such as Azure Policy, SCPs or GCP organisation policies are often the hidden cause of a denied request.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Working Hours That Match Your Shift</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            Cloud teams are spread out. A migration for a US client may have its cutover window in the US night, which is the Indian morning or afternoon. A UK client may want design reviews in their working day, which overlaps with the second half of the Indian day.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            We plan cloud sessions around three shifts: IST daytime for teams based in India, a UK-overlap slot in the Indian afternoon and evening, and a US-overlap slot from late evening onwards. For planned work like migrations, book ahead so the right engineer is free during your change window.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            If you are not sure which session type you need, start with a short call. You explain the project and the deadline, and we suggest whether regular sessions, a one-off design review or ad hoc help makes more sense. Contact us for current pricing and availability.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Who This Is For</h2>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300 mb-4">
            <li>• Engineers who know one cloud well and have been moved to a project on another.</li>
            <li>• Solutions architects who need a second opinion on network design, IAM boundaries or disaster recovery plans.</li>
            <li>• Infrastructure and network engineers moving from data centre work into cloud roles.</li>
            <li>• People studying for a cloud exam at the same time, such as the <Link to="/gcp-associate-cloud-engineer-certification" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">GCP Associate Cloud Engineer certification</Link> or Azure AZ-104.</li>
          </ul>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            If your work is mostly on one platform, the dedicated <Link to="/aws-job-support" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">AWS job support</Link> page may be a better starting point. Either way, you keep full control of your accounts and subscriptions. We guide over screen share and never ask for credentials.
          </p>
        </div>

        <FAQSection faqs={[
          { question: 'What is cloud job support?', answer: 'Cloud job support is one-to-one help with the cloud work you are doing in your job. You share your screen, explain the task or error, and a working cloud engineer helps you find the cause and fix it. You keep control of your accounts and do the work yourself; we never ask for credentials.' },
          { question: 'Which cloud platforms do you provide support for?', answer: 'AWS, Microsoft Azure and Google Cloud (GCP), plus setups that use more than one of them. Sessions cover compute, networking, storage, databases, identity and access, serverless and containers.' },
          { question: 'Can you help with multi-cloud and hybrid cloud setups?', answer: 'Yes, we support multi-cloud architectures that span AWS, Azure, and GCP, as well as hybrid cloud setups connecting on-premises infrastructure with cloud services. We help with cross-cloud networking, unified monitoring, and consistent security policies across environments.' },
          { question: 'Do you help with cloud cost optimization?', answer: 'Yes. We help with right-sizing instances, implementing reserved/spot instances, setting up cost alerts, analyzing billing data, and designing cost-efficient architectures.' },
          { question: 'Can I get help with cloud security and compliance?', answer: 'Yes. We help with IAM policy design, VPC security groups, encryption at rest and in transit, compliance frameworks (SOC 2, HIPAA, PCI DSS), security auditing, and implementing least-privilege access patterns.' },
          { question: 'Do you support serverless and container workloads?', answer: 'Yes, we cover serverless architectures (Lambda, Azure Functions, Cloud Functions), container orchestration (EKS, AKS, GKE), and serverless containers (Fargate, Cloud Run). We help you choose the right compute model and optimize for performance and cost.' },
          { question: 'Is cloud job support useful for Solutions Architect roles?', answer: 'Yes. For solutions architects we help with architecture design reviews, Well-Architected Framework assessments, migration planning, and preparing architecture documentation and diagrams for stakeholder presentations.' },
        ]} />

        {/* Related Services — Internal Linking */}
        <div className="mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Explore More Services</h2>
          <div className="flex flex-wrap gap-3">
            <Link to="/aws-job-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">AWS Job Support</Link>
            <Link to="/devops-job-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">DevOps Support</Link>
            <Link to="/data-engineer-job-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Data Engineer Support</Link>
            <Link to="/certification-guidance" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Certification Guidance</Link>
            <Link to="/certification-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Certification Support</Link>
            <Link to="/interview-preparation" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Interview Prep</Link>
            <Link to="/azure-job-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Azure Job Support</Link>
            <Link to="/terraform-training" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Terraform Training</Link>
          </div>
        </div>

        <EthicsNote />
        <QuoteForm />
      </section>
    </>
  );
};

export default CloudJobSupportPage;
