import React from 'react';
import { Users, Target, Award, Zap, Shield, Globe, Heart, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import SEOHead from '../components/SEOHead';
import FAQSection from '../components/FAQSection';

const AboutPage: React.FC = () => {
  React.useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  const values = [
    { icon: <Target className="w-7 h-7" />, title: 'Results-Driven', description: 'Every engagement is measured by outcomes: tasks delivered, interviews handled with confidence, and skills that last.' },
    { icon: <Heart className="w-7 h-7" />, title: 'People First', description: 'We treat every candidate as a partner, not a number. Personalized support is our default.' },
    { icon: <Shield className="w-7 h-7" />, title: 'Integrity', description: 'Transparent pricing, honest advice, and ethical practices — no shortcuts, no false promises.' },
    { icon: <Zap className="w-7 h-7" />, title: 'Speed & Quality', description: 'We move fast without cutting corners. High-quality delivery in every interaction.' },
  ];

  const stats = [
    { value: '50+', label: 'Tech Stacks Covered' },
    { value: '1-on-1', label: 'Sessions With Working Engineers' },
    { value: 'IST·US·UK', label: 'Shift Coverage' },
    { value: 'Free', label: 'First Consultation' },
    { value: '12hrs', label: 'Reply Within' },
    { value: 'NDA', label: 'Confidential by Default' },
  ];

  const team = [
    { role: 'DevOps Engineers', desc: 'Engineers who work with AWS, Azure, GCP and Kubernetes on real projects.' },
    { role: 'Career Coaches', desc: 'Coaches for resumes, LinkedIn profiles and interview communication.' },
    { role: 'Full Stack Developers', desc: 'Active engineers building production systems at scale.' },
    { role: 'Data & AI Specialists', desc: 'Experts in Spark, Kafka, ML pipelines, and modern data stacks.' },
  ];

  return (
    <>
      <SEOHead
        title="About CloudOpsDesk | IT Career Services India"
        description="About CloudOpsDesk, an India-based IT career services team for on-job support, resume writing, mock interviews, certification guidance and corporate training."
        canonical="/about"
      />
      <div className="pt-20 sm:pt-24 md:pt-32 pb-10 sm:pb-20">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-12 sm:mb-16 md:mb-24">
        <div className="grid lg:grid-cols-2 gap-8 sm:gap-12 md:gap-16 items-center">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-700 dark:text-primary-400 text-xs font-bold tracking-[0.2em] uppercase">
              <span className="w-2 h-2 rounded-full bg-primary-500 animate-pulse"></span>
              About Us
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-5xl lg:text-7xl font-black text-slate-900 dark:text-white tracking-tight leading-[0.95]">
              We Build <br />
              <span className="text-gradient">Tech Careers</span>
            </h1>
            <p className="text-base sm:text-lg md:text-xl text-slate-600 dark:text-slate-400 leading-relaxed font-medium max-w-xl">
              CloudOpsDesk is a tech career services company for IT professionals in India and abroad. We help professionals land their dream roles, excel on the job, and grow into technical leaders — across every major technology domain.
            </p>
            <p className="text-slate-500 dark:text-slate-500 leading-relaxed max-w-xl">
              Founded by industry practitioners who saw a gap between what companies need and what candidates offer, CloudOpsDesk bridges that divide with hands-on mentorship, real-world training, and end-to-end career support.
            </p>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 bg-primary-500/10 rounded-[2.5rem] blur-3xl -z-10" />
            <div className="bg-slate-950/95 backdrop-blur-2xl rounded-[2rem] border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] p-6 sm:p-8 space-y-6">
              <div className="flex items-center gap-3 mb-6">
                <img src="/favicon.svg" alt="" width={40} height={40} className="w-10 h-10 rounded-xl" />
                <span className="text-xl font-black text-white">CloudOpsDesk</span>
              </div>
              <p className="text-slate-400 leading-relaxed">
                We're not just a training company — we're your complete career partner. From the first resume draft to your first production deployment in a new role, we're there at every step.
              </p>
              <div className="grid grid-cols-2 gap-3 sm:gap-4 pt-4">
                {stats.slice(0, 4).map((stat, i) => (
                  <div key={i} className="p-3 sm:p-4 bg-white/5 rounded-xl border border-white/5">
                    <div className="text-xl sm:text-2xl font-black text-white whitespace-nowrap">{stat.value}</div>
                    <div className="text-[11px] sm:text-xs uppercase tracking-wider sm:tracking-widest text-slate-400 font-bold">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mission Section */}
      <section className="py-10 sm:py-16 md:py-20 bg-slate-50/50 dark:bg-slate-900/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center space-y-4 sm:space-y-6 mb-10 sm:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tight">Our Mission</h2>
            <p className="text-base sm:text-lg md:text-xl text-slate-600 dark:text-slate-400 max-w-3xl mx-auto leading-relaxed font-medium">
              To democratize access to high-quality tech career support — making practical mentorship, training, and job assistance available to every aspiring tech professional, regardless of their background.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
            <GlassCard className="p-6 lg:p-8 text-center space-y-4" hoverEffect>
              <div className="inline-flex p-4 bg-primary-500/10 rounded-2xl text-primary-500">
                <Globe className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Global Reach</h3>
              <p className="text-slate-500 dark:text-slate-400 leading-relaxed">Supporting professionals across India, US, Canada, UK, and the Middle East in growing their careers.</p>
            </GlassCard>
            <GlassCard className="p-6 lg:p-8 text-center space-y-4" hoverEffect>
              <div className="inline-flex p-4 bg-emerald-500/10 rounded-2xl text-emerald-500">
                <Users className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Expert Network</h3>
              <p className="text-slate-500 dark:text-slate-400 leading-relaxed">Our mentors are working engineers who use the tools they teach every day.</p>
            </GlassCard>
            <GlassCard className="p-6 lg:p-8 text-center space-y-4" hoverEffect>
              <div className="inline-flex p-4 bg-amber-500/10 rounded-2xl text-amber-500">
                <Award className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Outcome-Focused</h3>
              <p className="text-slate-500 dark:text-slate-400 leading-relaxed">We judge our work by what you achieve: tickets closed, interviews cleared, certifications passed. Read real client stories on our testimonials page.</p>
            </GlassCard>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-10 sm:py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 sm:gap-6">
            {stats.map((stat, i) => (
              <GlassCard key={i} className="!p-4 sm:!p-6 text-center flex flex-col justify-center" hoverEffect>
                <div className="text-2xl sm:text-3xl whitespace-nowrap font-black text-slate-900 dark:text-white mb-1">{stat.value}</div>
                <div className="text-xs uppercase tracking-wider text-slate-500 font-bold">{stat.label}</div>
              </GlassCard>
            ))}
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-10 sm:py-16 md:py-20 bg-slate-50/50 dark:bg-slate-900/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center space-y-4 mb-10 sm:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tight">Our Values</h2>
            <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-lg font-medium">The principles that guide everything we do.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, i) => (
              <GlassCard key={i} className="!p-8 space-y-4 group" hoverEffect>
                <div className="p-3 bg-primary-500/10 rounded-xl text-primary-500 w-fit group-hover:scale-110 transition-transform">
                  {value.icon}
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{value.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{value.description}</p>
              </GlassCard>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-10 sm:py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center space-y-4 mb-10 sm:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tight">Our Team</h2>
            <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-lg font-medium">
              A curated network of industry practitioners who bring real-world experience to every engagement.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {team.map((member, i) => (
              <GlassCard key={i} className="!p-8 space-y-3" hoverEffect>
                <div className="p-3 bg-primary-500/10 rounded-xl text-primary-500 w-fit">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{member.role}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{member.desc}</p>
              </GlassCard>
            ))}
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-16 md:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">What CloudOpsDesk Does</h2>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              CloudOpsDesk is an India-based IT career services team. We help working professionals with their day-to-day technical work through <Link to="/job-support" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">on-job support</Link>, and we help job seekers with resumes, LinkedIn profiles, <Link to="/mock-interview-preparation" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">mock interviews</Link> and <Link to="/certification-guidance" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">certification preparation</Link>. We also run individual training and <Link to="/corporate-training" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">corporate training</Link> for teams moving to new tools.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">How We Work</h2>
            <ul className="space-y-3 text-slate-600 dark:text-slate-300">
              <li>• One-on-one sessions online, over video call and screen share.</li>
              <li>• You do the work. In job support you type the commands and write the code on your own system, and you never share passwords.</li>
              <li>• We match you with an engineer who works with your stack.</li>
              <li>• Sessions run in IST, US and UK shifts, planned around your working hours.</li>
              <li>• Honest advice up front. If we cannot help with a technology, we say so.</li>
            </ul>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Who We Help</h2>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              Most people who contact us are IT professionals in India, or Indians working remotely for clients in the US, UK, Canada and Australia. They include freshers in their first job, developers and administrators moving into DevOps, cloud or data roles, engineers who have joined a team with an unfamiliar stack, and candidates preparing for a job switch.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">How to Get Started</h2>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              Send us a WhatsApp message or use the contact form with your role, your tech stack and what you need help with. We reply within 12 hours. After a free consultation, we suggest the service and schedule that fit, and share current pricing. There is no obligation to continue. If you are not sure which service fits, describe your situation in a few lines. For example, "I joined a new team that uses Kubernetes and I am stuck on deployments" or "I have a DevOps interview in three weeks". That is enough for us to point you in the right direction.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">What We Will Not Do</h2>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              We do not join or assist during live interviews, take interviews for anyone, or do work that a client then presents as their own. We do not promise jobs, interview calls or exam results. Our aim is that you can do the work yourself.
            </p>
          </div>

        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-10 sm:py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <FAQSection faqs={[
            { question: 'What services does CloudOpsDesk provide?', answer: 'CloudOpsDesk provides comprehensive IT career services including real-time job support for all tech domains (DevOps, Full Stack, Data, AI/ML, Cloud, QA), professional resume writing and LinkedIn optimization, mock interview preparation, IT certification guidance, technical assignment guidance, and corporate team training.' },
            { question: 'Who can use CloudOpsDesk services?', answer: 'Our services are designed for IT professionals at all career stages — freshers entering the job market, experienced professionals switching roles or domains, employees on probation needing support, candidates preparing for interviews, and organizations looking for corporate training. We also help non-IT professionals with resume and interview services.' },
            { question: 'How experienced are CloudOpsDesk mentors?', answer: 'CloudOpsDesk mentors are working engineers with hands-on experience in the technologies they support. We match you with someone who uses your stack, and if we do not have the right person for a tool, we tell you.' },
            { question: 'Is CloudOpsDesk available outside India?', answer: 'While CloudOpsDesk is headquartered in India, we support professionals globally including India, United States, Canada, United Kingdom, Middle East, and Singapore. All services are delivered online via video call and screen share, making geography irrelevant.' },
            { question: 'How do I get started with CloudOpsDesk?', answer: 'Getting started is simple — WhatsApp us or fill out the contact form on our website. We will schedule a free consultation to understand your needs, recommend the right services, and share pricing. There is no obligation, and most people have their first session within 1-2 working days.' },
            { question: 'What makes CloudOpsDesk different from other IT training companies?', answer: 'Unlike traditional training companies that sell pre-recorded courses, CloudOpsDesk provides personalized, 1-on-1, real-time support. Our mentors work with you on your actual job tasks, interview preparation, and real career challenges. This practical, hands-on approach delivers results significantly faster than passive learning.' },
          ]} />

          {/* Services Navigation */}
          <div className="mb-10">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Our Services</h2>
            <div className="flex flex-wrap gap-3">
              <Link to="/job-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Online Job Support</Link>
              <Link to="/resume-linkedin-optimization" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Resume & LinkedIn</Link>
              <Link to="/mock-interview-preparation" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Mock Interviews</Link>
              <Link to="/interview-preparation" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Interview Preparation</Link>
              <Link to="/certification-guidance" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Certification Guidance</Link>
              <Link to="/certification-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Certification Support</Link>
              <Link to="/corporate-training" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Corporate Training</Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-10">
        <div className="flex flex-col md:flex-row items-center justify-between p-5 sm:p-6 md:p-10 rounded-[2rem] sm:rounded-[2.5rem] bg-slate-900 dark:bg-white/5 border border-white/10 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-primary-500/10 to-transparent pointer-events-none" />
          <div className="z-10 mb-8 md:mb-0">
            <h2 className="text-xl sm:text-2xl font-black text-white mb-2">Ready to talk about your next step?</h2>
            <p className="text-sm sm:text-base text-slate-400 font-medium max-w-md">Let's discuss how we can help you achieve your career goals.</p>
          </div>
          <Link to="/contact" className="shrink-0">
            <Button as="span" variant="primary" className="!px-6 sm:!px-10 !py-3 sm:!py-5 text-base sm:text-lg font-black shadow-xl shadow-primary-500/30 z-10">
              Contact Us
            </Button>
          </Link>
        </div>
      </div>
    </div>
    </>
  );
};

export default AboutPage;
