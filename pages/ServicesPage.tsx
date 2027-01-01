import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { FileText, Linkedin, Send, Shield, BookOpen, Users, Target, Headphones, Zap, CheckCircle, Briefcase, Award, ShieldCheck, Star } from 'lucide-react';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import SEOHead from '../components/SEOHead';
import FAQSection from '../components/FAQSection';

const services = [
  {
    id: 'profile-marketing',
    more: { to: '/resume-linkedin-optimization', label: 'resume and LinkedIn optimization' },
    icon: <FileText className="w-10 h-10" />,
    iconBg: 'bg-sky-500/10',
    iconColor: 'text-sky-500',
    accentColor: 'text-sky-700 dark:text-sky-500',
    title: 'Resume & Job Applications',
    tagline: 'Get noticed before you even apply.',
    description:
      'We write an ATS-friendly resume, rebuild your LinkedIn profile and, with your approval, apply to roles that match your target, so you can spend your time preparing instead of searching.',
    longDescription:
      'In today\'s hyper-competitive tech job market, your profile is your first impression. We go beyond just writing a resume — we engineer your entire professional brand. From keyword optimization that beats Applicant Tracking Systems, to LinkedIn profile makeovers that attract headhunters, to strategic job application campaigns targeting your ideal companies — we handle it all.',
    features: [
      { icon: <FileText className="w-5 h-5" />, text: 'ATS-Optimized Resume Writing', desc: 'Professionally crafted resumes tailored to pass the applicant tracking systems most employers use.' },
      { icon: <Linkedin className="w-5 h-5" />, text: 'LinkedIn Profile Optimization', desc: 'Complete overhaul of your LinkedIn — headline, summary, experience, skills, and endorsements strategy.' },
      { icon: <Send className="w-5 h-5" />, text: 'Job Application Service', desc: 'We apply to 15–20 matching jobs a day on the job sites you agree, and log each one in a shared tracker. You attend the interviews.' },
      { icon: <Target className="w-5 h-5" />, text: 'Recruiter Outreach Strategy', desc: 'Direct outreach to hiring managers and recruiters at your target companies.' },
      { icon: <Award className="w-5 h-5" />, text: 'Portfolio & GitHub Audit', desc: 'Review and enhancement of your GitHub repos and portfolio projects to showcase real skills.' },
      { icon: <Star className="w-5 h-5" />, text: 'Personal Branding Coaching', desc: 'Learn to position yourself as a thought leader in your domain through content and networking.' },
    ],
  },
  {
    id: 'job-support',
    more: { to: '/job-support', label: 'online job support' },
    icon: <ShieldCheck className="w-10 h-10" />,
    iconBg: 'bg-purple-500/10',
    iconColor: 'text-purple-500',
    accentColor: 'text-purple-700 dark:text-purple-500',
    title: 'Job Support',
    tagline: 'Your expert, always on standby.',
    description:
      'Struggling with a production issue at work? A senior engineer joins you on a screen-share to work through the blocker, explain the fix and help you deliver on time, so you build real confidence in a complex environment.',
    longDescription:
      'Starting a new role can be overwhelming, especially in fast-paced tech environments. Our online job support service pairs you with an experienced engineer who works alongside you, helping you understand codebases, debug production issues, write clean code, and deliver on your tasks. Think of it as having a senior mentor on speed dial.',
    features: [
      { icon: <Headphones className="w-5 h-5" />, text: 'Real-Time Task Support', desc: 'Round-the-clock availability for urgent production issues and daily task guidance.' },
      { icon: <Shield className="w-5 h-5" />, text: 'Production Issue Resolution', desc: 'Expert help debugging and resolving critical production incidents under tight SLAs.' },
      { icon: <CheckCircle className="w-5 h-5" />, text: 'Code Review & Delivery Help', desc: 'Get your PRs reviewed, refactored, and ready for merge with best practices.' },
      { icon: <Zap className="w-5 h-5" />, text: '"Panic Button" Emergency Line', desc: 'Instant access to a senior engineer when you\'re stuck on a critical blocker.' },
      { icon: <Briefcase className="w-5 h-5" />, text: 'Sprint Planning Assistance', desc: 'Help estimating, planning, and breaking down tasks for your team sprints.' },
      { icon: <Users className="w-5 h-5" />, text: 'Architecture & Design Reviews', desc: 'Guidance on system design decisions and architectural patterns for your projects.' },
    ],
  },
  {
    id: 'interview-support',
    more: { to: '/interview-preparation', label: 'interview preparation' },
    icon: <Target className="w-10 h-10" />,
    iconBg: 'bg-rose-500/10',
    iconColor: 'text-rose-500',
    accentColor: 'text-rose-700 dark:text-rose-500',
    title: 'Interview Preparation',
    tagline: 'Walk in confident and prepared.',
    description:
      'Mock interviews with working engineers, honest feedback after every session, and a focused plan to fix your weak spots before the real interview.',
    longDescription:
      'Our interview preparation covers DSA, system design, behavioral rounds and domain-specific questions through realistic mock interviews. After each session you get written feedback and a practice plan, so by interview day you can answer on your own with confidence.',
    features: [
      { icon: <Target className="w-5 h-5" />, text: 'Mock Technical Interviews', desc: 'Realistic interview simulations with feedback from engineers who run technical rounds.' },
      { icon: <Headphones className="w-5 h-5" />, text: 'Feedback & Practice Plan', desc: 'Written feedback after each mock and a short list of what to practise next.' },
      { icon: <Shield className="w-5 h-5" />, text: 'System Design Mastery', desc: 'Deep-dive sessions on designing scalable systems — a key differentiator in senior interviews.' },
      { icon: <CheckCircle className="w-5 h-5" />, text: 'Salary Negotiation Guidance', desc: 'Learn how to negotiate a better compensation package with confidence.' },
      { icon: <BookOpen className="w-5 h-5" />, text: 'DSA & Coding Prep', desc: 'Structured problem-solving practice with the patterns big tech interviews use.' },
      { icon: <Star className="w-5 h-5" />, text: 'Behavioral Round Coaching', desc: 'STAR method training and storytelling techniques for behavioral questions.' },
    ],
  },
  {
    id: 'corporate-training',
    more: { to: '/training', label: 'training programs' },
    icon: <BookOpen className="w-10 h-10" />,
    iconBg: 'bg-emerald-500/10',
    iconColor: 'text-emerald-500',
    accentColor: 'text-emerald-700 dark:text-emerald-500',
    title: 'Training & Career Switch',
    tagline: 'Upskill. Switch. Grow.',
    description:
      'Structured training programs for professionals looking to switch careers or get promoted. We cover all major tech domains with hands-on mentorship from working industry experts.',
    longDescription:
      'Whether you\'re a fresher looking to break into tech, an experienced professional wanting to switch domains, or a team lead seeking to upskill your squad — our training programs (for individuals and for teams) are built for real-world impact. Every course is taught by active industry practitioners, not just trainers, ensuring you learn what actually matters on the job.',
    features: [
      { icon: <BookOpen className="w-5 h-5" />, text: 'Structured Learning Roadmaps', desc: 'Step-by-step curriculum designed to take you from beginner to interview-ready in 10-12 weeks.' },
      { icon: <Users className="w-5 h-5" />, text: 'Live 1:1 & Group Sessions', desc: 'Interactive sessions with real engineers — not pre-recorded videos.' },
      { icon: <CheckCircle className="w-5 h-5" />, text: 'Hands-on Project Practice', desc: 'Build real projects that go on your resume — not toy examples.' },
      { icon: <Zap className="w-5 h-5" />, text: 'Interview & Resume Prep', desc: 'Resume help and mock interviews after the course. We do not promise placement.' },
      { icon: <Briefcase className="w-5 h-5" />, text: 'All Tech Domains Covered', desc: 'DevOps, Cloud, Data Engineering, AI/ML, Full Stack, SAP, Workday, and more.' },
      { icon: <Award className="w-5 h-5" />, text: 'Progress Tracking & Reports', desc: 'Weekly progress reports and skill assessments to measure your growth.' },
    ],
  },
  {
    id: 'certification-support',
    more: { to: '/certification-support', label: 'certification support' },
    icon: <ShieldCheck className="w-10 h-10" />,
    iconBg: 'bg-amber-500/10',
    iconColor: 'text-amber-500',
    accentColor: 'text-amber-700 dark:text-amber-500',
    title: 'Certification Support',
    tagline: 'From study plan to exam day.',
    description:
      'Help with everything around an IT certification: choosing the exam, a study plan from the official exam guide, the exam voucher at a discounted price, booking the exam, preparation and exam-day readiness.',
    longDescription:
      'A certification is more than studying. We help you pick the exam that fits your role, plan your preparation from the provider\'s official exam guide, get the voucher at a discounted price, book a slot that suits your time zone and walk into the exam prepared. Everything is arranged with our team on WhatsApp or by phone. We never use exam dumps, never take exams for anyone and never promise a pass.',
    features: [
      { icon: <Award className="w-5 h-5" />, text: 'Discounted Exam Vouchers', desc: 'Vouchers for AWS, Azure, Google Cloud, Kubernetes, CompTIA, Cisco, PMI and more, with the price confirmed on WhatsApp before you pay.' },
      { icon: <Target className="w-5 h-5" />, text: 'Choosing the Right Exam', desc: 'Which certification fits your role and experience, and in what order to take them.' },
      { icon: <BookOpen className="w-5 h-5" />, text: 'Study Plan & Preparation', desc: 'A week-by-week plan from the official exam guide, one-to-one or small-group sessions and hands-on labs.' },
      { icon: <CheckCircle className="w-5 h-5" />, text: 'Booking & Scheduling Help', desc: 'Online-proctored or test-centre delivery, exam account, ID and system checks, and a slot in your time zone.' },
      { icon: <Headphones className="w-5 h-5" />, text: 'Exam-Day Readiness', desc: 'A final readiness review and check-in checklist, and a focused retake plan if you need one.' },
      { icon: <ShieldCheck className="w-5 h-5" />, text: 'No Dumps, No Shortcuts', desc: 'Preparation within the certification provider\'s rules: no dumps, no proxy exams, no pass guarantees.' },
    ],
  },
];

const ServicesPage: React.FC = () => {
  const location = useLocation();

  React.useEffect(() => {
    const hash = location.hash.replace('#', '');
    if (hash) {
      setTimeout(() => {
        const el = document.getElementById(hash);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      window.scrollTo({ top: 0 });
    }
  }, [location]);

  const scrollToQuote = () => {
    window.location.href = '/contact';
  };

  return (
    <>
      <SEOHead
        title="IT Career Services | Job Support & Training India"
        description="Explore CloudOpsDesk services: IT job support, resume writing, mock interviews, profile marketing, certification support & corporate training."
        canonical="/services"
      />
      <div className="pt-20 sm:pt-24 md:pt-32 pb-10 sm:pb-20">
      {/* Page Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-10 sm:mb-16 md:mb-20 text-center space-y-4 sm:space-y-6">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-700 dark:text-primary-400 text-xs font-bold tracking-[0.2em] uppercase">
          <span className="w-2 h-2 rounded-full bg-primary-500 animate-pulse"></span>
          Our Services
        </div>
        <h1 className="text-2xl sm:text-3xl md:text-5xl lg:text-7xl font-black text-slate-900 dark:text-white tracking-tight">
          Everything You Need to <br />
          <span className="text-gradient">Succeed in Tech</span>
        </h1>
        <p className="text-base sm:text-lg md:text-xl text-slate-600 dark:text-slate-400 max-w-3xl mx-auto font-medium leading-relaxed">
          From landing your dream job to excelling in it — we provide end-to-end career support across all major technology domains.
        </p>
      </div>

      {/* Services Detail Sections */}
      {services.map((service, idx) => (
        <section
          key={service.id}
          id={service.id}
          className={`py-10 sm:py-16 md:py-20 ${idx % 2 === 1 ? 'bg-slate-50/50 dark:bg-slate-900/10' : ''}`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="grid lg:grid-cols-2 gap-8 sm:gap-12 md:gap-16 items-center">
              {/* Left: Info */}
              <div className={`space-y-8 ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
                <div className={`inline-flex items-center gap-3 p-4 ${service.iconBg} rounded-2xl ${service.iconColor}`}>
                  {service.icon}
                </div>
                <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
                  {service.title}
                </h2>
                <p className={`text-lg font-bold ${service.accentColor} uppercase tracking-wider`}>
                  {service.tagline}
                </p>
                <p className="text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
                  {service.description}
                </p>
                <p className="text-slate-500 dark:text-slate-500 leading-relaxed">
                  {service.longDescription}
                </p>
                <Button variant="primary" className="!px-6 sm:!px-8 !py-3 sm:!py-4 text-base sm:text-lg font-black shadow-xl shadow-primary-500/20" onClick={scrollToQuote}>
                  Get Started
                </Button>
                <p>
                  <Link to={service.more.to} className="font-bold text-primary-700 dark:text-primary-400 underline underline-offset-2">
                    Learn more about {service.more.label}
                  </Link>
                </p>
              </div>

              {/* Right: Features */}
              <div className={`${idx % 2 === 1 ? 'lg:order-1' : ''}`}>
                <div className="grid gap-4">
                  {service.features.map((feat, i) => (
                    <GlassCard key={i} className="!p-6 flex items-start gap-4 group" hoverEffect>
                      <div className={`p-3 ${service.iconBg} rounded-xl ${service.iconColor} shrink-0 group-hover:scale-110 transition-transform`}>
                        {feat.icon}
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 dark:text-white mb-1">{feat.text}</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{feat.desc}</p>
                      </div>
                    </GlassCard>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      ))}

      {/* FAQ Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-10 sm:mt-16 md:mt-20">
        <FAQSection faqs={[
          { question: 'How do I choose the right service for me?', answer: 'It depends on where you are in your career journey. If you are already working and need task help, choose Online Job Support. If you are job searching, start with Resume & LinkedIn Optimization. For interview prep, combine Mock Interviews with Interview Preparation. Not sure? Book a free 15-minute consultation and we will recommend the best path.' },
          { question: 'Can I use multiple services together?', answer: 'Yes, and many clients do. Common combinations are Job Support + Resume Optimization for working professionals, and Resume + Mock Interviews + Interview Preparation for job seekers. Ask us on WhatsApp about combined plans.' },
          { question: 'How quickly can I get started?', answer: 'Most people have their first session within 1-2 working days. After a brief consultation via WhatsApp, we match you with the right expert and schedule your first session. For urgent work issues, message us on WhatsApp and we will tell you how quickly an engineer can join.' },
          { question: 'Do you offer refunds if I am not satisfied?', answer: 'If the first session is not a good fit, tell us and we will assign a different expert. Refund and cancellation terms for your plan are agreed in writing before you pay, so you know exactly where you stand.' },
          { question: 'Are your services available for non-IT professionals?', answer: 'Yes, our resume writing, LinkedIn optimization, mock interview, and interview preparation services are available for professionals in all domains — IT, marketing, finance, operations, HR, and more. IT job support and corporate training are specifically for technology roles.' },
          { question: 'What is the pricing structure?', answer: 'We offer flexible pricing with hourly, weekly, and monthly plans for job support, per-session pricing for interviews and coaching, and project-based pricing for resumes and assignments. Prices are quoted in INR, USD or GBP. Contact us via WhatsApp for detailed pricing — we customize based on your specific needs.' },
        ]} />
      </section>

      {/* Bottom CTA */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-10 sm:mt-16 md:mt-20">
        <div className="flex flex-col md:flex-row items-center justify-between p-5 sm:p-6 md:p-10 rounded-[2rem] sm:rounded-[2.5rem] bg-slate-900 dark:bg-white/5 border border-white/10 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-primary-500/10 to-transparent pointer-events-none" />
          <div className="z-10 mb-8 md:mb-0">
            <h2 className="text-xl sm:text-2xl font-black text-white mb-2">Not sure which service is right for you?</h2>
            <p className="text-sm sm:text-base text-slate-400 font-medium max-w-md">Book a free 15-min strategy call and we'll map out your roadmap together.</p>
          </div>
          <Link to="/contact" className="shrink-0">
            <Button as="span" variant="primary" className="!px-6 sm:!px-10 !py-3 sm:!py-5 text-base sm:text-lg font-black shadow-xl shadow-primary-500/30 z-10">
              Book Free Consultation
            </Button>
          </Link>
        </div>
      </div>
    </div>
    </>
  );
};

export default ServicesPage;
