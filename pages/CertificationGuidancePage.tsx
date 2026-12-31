import React from 'react';
import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import QuoteForm from '../components/QuoteForm';
import FAQSection from '../components/FAQSection';
import ClusterLinks from '../components/ClusterLinks';

const schema = {
  "@context": "https://schema.org",
  "@type": "Service",
  "name": "IT Certification Guidance",
  "provider": { "@type": "Organization", "name": "CloudOpsDesk", "url": "https://cloudopsdesk.in" },
  "serviceType": "Certification Guidance",
  "description": "Personalized IT certification guidance for AWS, Azure, GCP, Kubernetes (CKA), Terraform, Databricks, and more for professionals."
};

const CertificationGuidancePage: React.FC = () => {
  return (
    <>
      <SEOHead
        title="IT Certification Guidance | AWS, Azure & GCP Prep"
        description="Certification guidance for AWS, Azure, GCP, CKA and Terraform exams. Study plans built from the official exam guide, hands-on labs and timed practice reviews."
        canonical="/certification-guidance"
        keywords="aws certification guidance, azure certification help, cka certification preparation, terraform certification, google cloud certification guidance, databricks certification, it certification guidance"
        schema={schema}
      />
      <section className="pt-32 pb-20 px-4 max-w-6xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-6">
          IT Certification Guidance
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-300 mb-4 max-w-3xl">
          Get personalized certification roadmaps, study materials, exam strategies, and hands-on lab practice to prepare properly for your cloud and DevOps certifications.
        </p>
        <p className="text-slate-600 dark:text-slate-300 mb-4 max-w-3xl">
          Need more than a study plan? Our <Link to="/certification-support" className="font-semibold text-primary-700 dark:text-primary-400 underline underline-offset-2">certification support</Link> also covers the discounted exam voucher, booking the exam and exam-day readiness.
        </p>
        <div className="flex flex-wrap gap-3 mb-10">
          <span className="bg-sky-100 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300 px-3 py-1 rounded-full text-sm font-medium">Personalized Study Plan</span>
          <span className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-3 py-1 rounded-full text-sm font-medium">Exam-Focused Practice</span>
          <span className="bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 px-3 py-1 rounded-full text-sm font-medium">Hands-On Labs</span>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          <div className="bg-orange-50 dark:bg-orange-900/10 border border-orange-200 dark:border-orange-800 rounded-xl p-5 text-center">
            <div className="text-2xl mb-2">☁️</div>
            <p className="font-bold text-sm text-slate-900 dark:text-white">AWS</p>
            <p className="text-xs text-slate-600 dark:text-slate-500 mt-1">SA, Developer, SysOps, DevOps Pro</p>
          </div>
          <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800 rounded-xl p-5 text-center">
            <div className="text-2xl mb-2">🔷</div>
            <p className="font-bold text-sm text-slate-900 dark:text-white">Azure</p>
            <p className="text-xs text-slate-600 dark:text-slate-500 mt-1">AZ-104, AZ-400, AZ-305, AZ-900</p>
          </div>
          <div className="bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800 rounded-xl p-5 text-center">
            <div className="text-2xl mb-2">🌐</div>
            <p className="font-bold text-sm text-slate-900 dark:text-white">GCP</p>
            <p className="text-xs text-slate-600 dark:text-slate-500 mt-1">PDE, ACE, PCA, ML Engineer</p>
          </div>
          <div className="bg-purple-50 dark:bg-purple-900/10 border border-purple-200 dark:border-purple-800 rounded-xl p-5 text-center">
            <div className="text-2xl mb-2">⚙️</div>
            <p className="font-bold text-sm text-slate-900 dark:text-white">K8s & Terraform</p>
            <p className="text-xs text-slate-600 dark:text-slate-500 mt-1">CKA, CKAD, CKS, Terraform Assoc</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-10">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">What You Get</h2>
            <ul className="space-y-3 text-slate-600 dark:text-slate-300">
              <li>📚 Curated study materials & resource list</li>
              <li>🗓️ Personalized week-by-week study plan</li>
              <li>🧪 Hands-on lab exercises & real scenarios</li>
              <li>📝 Practice exams with detailed explanations</li>
              <li>🎯 Exam day tips & time management strategy</li>
              <li>💬 Doubt clearing sessions with certified experts</li>
            </ul>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">All Certifications Covered</h2>
            <ul className="space-y-3 text-slate-600 dark:text-slate-300">
              <li>• AWS SA Professional, Developer Associate, DevOps Pro</li>
              <li>• Azure Administrator, DevOps Engineer, Architect</li>
              <li>• GCP <Link to="/gcp-associate-cloud-engineer-certification" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">Associate Cloud Engineer certification</Link>, Professional Data Engineer, Cloud Architect</li>
              <li>• CKA, CKAD, CKS (Kubernetes)</li>
              <li>• HashiCorp Terraform Associate</li>
              <li>• Databricks, Snowflake SnowPro, Scrum Master, PMP</li>
            </ul>
          </div>
        </div>

        {/* Certification Value */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Why IT Certifications Boost Your Career</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            Cloud and DevOps certifications are a practical way to prove your skills on paper. Recruiters often filter for them when shortlisting for cloud, DevOps and architect roles, and many consulting companies need certified engineers to keep their AWS, Microsoft and Google partner status.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Our certification guidance goes beyond exam prep — we ensure you understand the concepts deeply enough to apply them in production environments. This combination of a credential and hands-on skill makes you a stronger candidate.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">How to Pick a Certification for Your Role</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            Pick the exam that matches the work you do now or the job you want next. These are the certifications we prepare people for most often:
          </p>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300">
            <li>• Cloud engineer or architect on AWS: <Link to="/aws-solutions-architect-associate-certification" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">AWS Solutions Architect Associate</Link> covers the core services most AWS jobs use.</li>
            <li>• Experienced DevOps engineer on AWS: <Link to="/aws-devops-engineer-professional-certification" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">AWS DevOps Engineer Professional</Link> goes deeper into CI/CD, automation and incident response. Most people take it after an associate exam.</li>
            <li>• Azure administrator or support engineer: <Link to="/azure-az-104-certification" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">AZ-104 Azure Administrator</Link> covers identity, networking, storage and compute.</li>
            <li>• DevOps engineer on Azure: <Link to="/azure-az-400-certification" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">AZ-400 DevOps Engineer Expert</Link> focuses on pipelines, source control and release strategy. Microsoft retires it on 1 February 2027, so plan around that date. It has a prerequisite associate certification, so check the official Microsoft page.</li>
            <li>• Platform or Kubernetes engineer: <Link to="/cka-certification-training" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">CKA certification</Link> is a hands-on exam taken in a live command-line environment.</li>
            <li>• Anyone writing infrastructure as code: <Link to="/terraform-associate-certification" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">HashiCorp Terraform Associate</Link> covers the core workflow, state and modules.</li>
            <li>• Google Cloud users: <Link to="/gcp-associate-cloud-engineer-certification" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">Google Associate Cloud Engineer</Link> covers deploying and running workloads on GCP.</li>
          </ul>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">How Our Certification Guidance Works</h2>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300 mb-4">
            <li>1. We start with the official exam guide and map each domain against your current experience.</li>
            <li>2. You get a week-by-week plan that fits around your working hours, with more time on your weakest domains.</li>
            <li>3. Each week includes hands-on labs in your own cloud account or local setup, because many questions test practical judgement.</li>
            <li>4. Timed practice questions show where you lose marks. We go through wrong answers together and explain why the correct option is correct.</li>
            <li>5. Once your practice scores are steady, we help you pick an exam date and plan the final week of revision.</li>
          </ul>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            We do not use exam dumps. They break the certification provider's rules and leave you unable to do the work the certificate describes.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Before You Book the Exam</h2>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300">
            <li>• Check the current exam code, fee, duration and question format on the official provider page. These change, and older blog posts are often out of date.</li>
            <li>• Choose between a test centre and online proctoring. Online exams need a quiet room, a clear desk and a working webcam.</li>
            <li>• Read the validity and renewal rules so your certification does not lapse.</li>
            <li>• Ask your employer about vouchers or reimbursement before you pay yourself.</li>
          </ul>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Planning Study Time Around a Full-Time Job</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Most people we guide are preparing while working. A realistic plan uses short weekday sessions for reading and practice questions, and longer weekend blocks for labs. Book the exam date once your plan is set, because a fixed date keeps the plan on track. If a busy release at work eats a week, we adjust the plan rather than letting it slide.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Certification Plus Practical Skill</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            A certificate helps your resume get shortlisted, but interviews test whether you can actually use the tool. Interviewers ask scenario questions that go beyond the exam, so practise explaining what you built in your labs, not just the theory. If you already work with the technology and get stuck on real tasks, job support can run alongside your exam preparation.
          </p>
        </div>

        <ClusterLinks group="Certifications" heading="Certification Preparation Programs" exclude="/certification-guidance" />

        <FAQSection faqs={[
          { question: 'How long does it take to prepare for a cloud certification?', answer: 'Preparation time varies by certification. Associate-level certs (AWS SAA, AZ-104, GCP ACE) typically take 4-6 weeks with our guided study plan. Professional-level certs (AWS SAP, AZ-305) take 8-12 weeks. Both assume about 6-8 hours of study a week. We create a personalized schedule based on your current knowledge and availability.' },
          { question: 'Do you provide study materials or do I need to buy them separately?', answer: 'We provide a complete curated resource package including our study guides, practice exams with detailed explanations, hands-on lab instructions, and a recommended reading list. You do not need to purchase any additional materials.' },
          { question: 'How do you help me prepare to pass?', answer: 'We build a study plan around the official exam guide, give you hands-on labs for every domain, run timed practice questions and review your weak areas before you book the exam. We focus on real understanding and never use exam dumps.' },
          { question: 'Can I get help with multiple certifications at once?', answer: 'We recommend focusing on one certification at a time for the best results. However, if you are preparing for related certifications (e.g., CKA followed by CKAD), we can create a combined study plan that covers overlapping topics efficiently.' },
          { question: 'Do you offer exam vouchers or discounts?', answer: 'We do not sell exam vouchers directly, but we guide you on how to access official discounts, free retake offers, and employer-sponsored voucher programs that can reduce your certification costs significantly.' },
          { question: 'Is the certification guidance available for teams?', answer: 'Yes, we offer group certification guidance for corporate teams. This is popular with organizations wanting to upskill their engineering teams with AWS, Azure, or Kubernetes certifications. Contact us for team pricing and custom curriculum.' },
          { question: "Which certification should I do first?", answer: "Start with the platform you use at work, at associate level. For most people that is AWS Solutions Architect Associate, AZ-104 or Google Associate Cloud Engineer. Add CKA or Terraform Associate if your role is mostly Kubernetes or infrastructure as code." },
        ]} />

        {/* Explore More Services */}
        <div className="mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Explore More Services</h2>
          <div className="flex flex-wrap gap-3">
            <Link to="/corporate-training" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Corporate Training</Link>
            <Link to="/job-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Online Job Support</Link>
            <Link to="/devops-job-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">DevOps Job Support</Link>
            <Link to="/aws-job-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">AWS Job Support</Link>
            <Link to="/resume-linkedin-optimization" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Resume & LinkedIn</Link>
          </div>
        </div>

        <QuoteForm />
      </section>
    </>
  );
};

export default CertificationGuidancePage;
