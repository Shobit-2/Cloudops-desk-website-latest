import React from 'react';
import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import QuoteForm from '../components/QuoteForm';
import EthicsNote from '../components/EthicsNote';
import FAQSection from '../components/FAQSection';

const schema = {
  "@context": "https://schema.org",
  "@type": "Service",
  "name": "AWS Job Support",
  "description": "Expert AWS job support for professionals. Get real-time help with EC2, S3, Lambda, EKS, CloudFormation, and all AWS services.",
  "provider": {
    "@type": "Organization",
    "name": "CloudOpsDesk"
  }
};

const AWSJobSupportPage: React.FC = () => {
  return (
    <>
      <SEOHead
        title="AWS Job Support India | Cloud Support — CloudOpsDesk"
        description="AWS job support from experienced engineers. Live screen-share help with IAM, VPC, EC2, Lambda, EKS and CloudFormation issues, in IST, US and UK shifts."
        canonical="/aws-job-support"
        keywords="aws job support, aws job support india, aws cloud support, ec2 support, eks support, lambda help, cloudformation support"
        schema={schema}
      />
      <section className="pt-32 pb-20 px-4 max-w-6xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-6">
          AWS Job Support
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-300 mb-8 max-w-3xl">
          Need help with AWS at your job? Our certified AWS architects provide real-time support for all AWS services, from basic EC2 management to complex multi-account architectures. AWS is one of the stacks in our <Link to="/job-support" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">online job support</Link> service.
        </p>

        <div className="grid md:grid-cols-2 gap-8 mb-16">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">AWS Services We Support</h2>
            <ul className="space-y-3 text-slate-600 dark:text-slate-300">
              <li>• EC2, ECS, EKS & Lambda</li>
              <li>• S3, RDS, DynamoDB & ElastiCache</li>
              <li>• CloudFormation & CDK</li>
              <li>• VPC, Route53 & CloudFront</li>
              <li>• IAM, KMS & Security Hub</li>
              <li>• CloudWatch, X-Ray & Cost Optimization</li>
            </ul>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Why Choose Us</h2>
            <ul className="space-y-3 text-slate-600 dark:text-slate-300">
              <li>• AWS certified solution architects</li>
              <li>• Urgent-issue help across IST, US & UK shifts</li>
              <li>• Screen-share based real-time support</li>
              <li>• Affordable monthly plans</li>
            </ul>
          </div>
        </div>

        {/* AWS Expertise */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">AWS Skills in Day-to-Day Enterprise Work</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            Amazon Web Services offers a very wide range of services spanning compute, storage, databases, networking, security, AI/ML, and more. AWS skills are in steady demand, but the breadth of the platform means there is always something new to learn. From EC2 and S3 fundamentals to advanced services like EKS, Step Functions, and Lake Formation, mastering AWS requires hands-on production experience.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            Our AWS job support provides that production experience through real-time mentoring. Our engineers have designed and run AWS infrastructure in production and know where things usually break. Whether you are setting up your first VPC or optimizing a complex multi-account architecture, we help you deliver with confidence.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            In practice, most AWS tickets mix several services. A slow API might involve API Gateway, Lambda, DynamoDB capacity and a CloudWatch alarm that never fired. Job support helps you see how those pieces connect in your own account.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">AWS Issues We Help You Fix</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            AWS errors are often short and unhelpful. A good part of AWS job support is learning to read them and trace them to the right setting. Common requests include:
          </p>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300 mb-4">
            <li>• AccessDenied or "is not authorized to perform" errors, and working out whether an identity policy, a resource policy, a permissions boundary or an SCP is blocking the call.</li>
            <li>• Instances in a private subnet that cannot reach the internet because the route table has no route to a NAT gateway, the NAT gateway sits in a private subnet, or a network ACL blocks return traffic on ephemeral ports.</li>
            <li>• Lambda "Task timed out" errors, often from a VPC-attached function calling AWS APIs with no NAT gateway or VPC endpoint, or from a timeout set too low.</li>
            <li>• CloudFormation stacks stuck in UPDATE_ROLLBACK_FAILED or ROLLBACK_COMPLETE, and finding the first failed resource in the stack events.</li>
            <li>• ALB targets marked unhealthy, or 502 and 504 errors, caused by a wrong health check path or security groups that block traffic from the load balancer.</li>
            <li>• S3 403 errors coming from a bucket policy, Block Public Access settings or a KMS key policy.</li>
            <li>• EKS nodes that do not join the cluster, or kubectl returning Unauthorized because the IAM role is not mapped in the cluster access settings.</li>
          </ul>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            The pattern is usually the same. Read the full error, check CloudTrail for the denied call, then follow the path from the caller through each policy, route or security group. Once you have done this a few times with an engineer, you start to fix these yourself.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">What an AWS Support Session Looks Like</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            A common example: a CloudFormation update fails the day before a release and the stack is stuck in UPDATE_ROLLBACK_FAILED.
          </p>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300 mb-4">
            <li>1. You send us the stack name pattern, the error text and what changed. No account IDs or credentials are needed.</li>
            <li>2. On a screen share, you open the stack events in your own console. The engineer helps you find the first resource that failed, not the cascade of errors after it.</li>
            <li>3. You check that resource together. Often it was changed or deleted outside CloudFormation, which is drift.</li>
            <li>4. You decide on the fix, for example continuing the rollback while skipping that resource, then fixing the template.</li>
            <li>5. You re-deploy and confirm the stack reaches UPDATE_COMPLETE.</li>
            <li>6. The engineer shows you how to run drift detection so you catch this earlier next time.</li>
          </ul>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            If you are also preparing for the <Link to="/aws-solutions-architect-associate-certification" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">AWS Solutions Architect Associate certification</Link>, this kind of hands-on fixing makes the exam topics much easier to remember.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            To make the most of a session, have the console or CLI open with your own login, the region you are working in, and the error message copied in full. If the problem is permissions, note which role or user made the call. If it is networking, a quick sketch of the VPC, subnets and route tables saves time. Remove account IDs, ARNs and IP ranges from anything you send in writing if your company policy requires it.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Time Zones and Scheduling</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            Many AWS engineers in India work on workloads for overseas teams. Your stand-up might be at 9 am Eastern, which is evening in India. A UK team may want a change ready by their morning, which is early afternoon in India.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            We schedule AWS job support in three broad windows: the IST working day, the UK overlap in the Indian afternoon and evening, and the US overlap late in the Indian evening and night. You can book a fixed daily slot or ask for help when a problem comes up. Availability depends on the engineer, so share your preferred times when you contact us.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            For planned changes, such as a new VPC layout, an IAM clean-up or moving workloads from EC2 to containers, a short design review before you start saves a lot of rework. For incidents, message us with the error and your region, and we will tell you when an engineer can join.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Who Uses AWS Job Support</h2>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300 mb-4">
            <li>• Cloud and DevOps engineers who have just taken over an existing AWS account and need to understand how it is wired.</li>
            <li>• Developers who now own Lambda functions, API Gateway or DynamoDB tables in addition to application code.</li>
            <li>• Engineers running Kubernetes on EKS. For cluster-level problems, <Link to="/kubernetes-job-support" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">Kubernetes job support</Link> goes deeper.</li>
            <li>• People who want to build fundamentals in parallel with <Link to="/aws-training" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">AWS training</Link> or revise with our <Link to="/blog/aws-interview-questions" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">AWS interview questions</Link> before a switch.</li>
          </ul>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            You work in your own account, with your own access. We do not log in to your company AWS account or ask for keys. The engineer guides; you click and type.
          </p>
        </div>

        <FAQSection faqs={[
          { question: 'Which AWS services do you cover?', answer: 'We cover all major AWS services including EC2, S3, RDS, Lambda, EKS, ECS, CloudFormation, Terraform for AWS, IAM, VPC, Route 53, CloudFront, SQS, SNS, DynamoDB, Aurora, Redshift, Glue, Step Functions, API Gateway, and more. Our engineers work with these services in production.' },
          { question: 'Can you help with AWS infrastructure design and architecture?', answer: 'Yes, architecture design is one of our strengths. We help with VPC design, multi-account strategy, landing zone setup, high availability architectures, disaster recovery planning, and AWS Well-Architected Framework reviews. We also help prepare architecture documentation for stakeholder review.' },
          { question: 'Do you help with AWS certifications?', answer: 'While we offer a separate certification guidance service, many AWS job support clients also prepare for certifications alongside their work. We cover concepts at a depth that prepares you for both production work and certification exams like AWS SAA, SAP, DVA, and DevOps Professional.' },
          { question: 'Can you help with AWS cost optimization?', answer: 'Yes, AWS cost optimization is a critical skill. We help with right-sizing instances, implementing Savings Plans and Reserved Instances, spot instance strategies, S3 lifecycle policies, unused resource identification, and setting up AWS Cost Explorer and Budgets for ongoing cost management.' },
          { question: 'Do you support serverless and container workloads on AWS?', answer: 'Absolutely. We cover Lambda functions, API Gateway, Step Functions, Fargate, ECS, EKS, ECR, and serverless frameworks like SAM and Serverless Framework. We help you design event-driven architectures and container orchestration solutions on AWS.' },
          { question: 'Is support available for AWS security and compliance?', answer: 'Yes, we provide comprehensive AWS security support including IAM policies, Security Groups, NACLs, KMS encryption, Secrets Manager, GuardDuty, Security Hub, AWS Config, and compliance frameworks. We help you implement security best practices and pass security audits.' },
        ]} />

        {/* Related Services — Internal Linking */}
        <div className="mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Explore More Services</h2>
          <div className="flex flex-wrap gap-3">
            <Link to="/cloud-job-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Cloud Support</Link>
            <Link to="/devops-job-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">DevOps Support</Link>
            <Link to="/certification-guidance" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Certification Guidance</Link>
            <Link to="/certification-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Certification Support</Link>
            <Link to="/corporate-training" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Corporate Training</Link>
            <Link to="/interview-preparation" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Interview Prep</Link>
            <Link to="/kubernetes-job-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Kubernetes Job Support</Link>
            <Link to="/aws-training" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">AWS Training</Link>
          </div>
        </div>

        <EthicsNote />
        <QuoteForm />
      </section>
    </>
  );
};

export default AWSJobSupportPage;
