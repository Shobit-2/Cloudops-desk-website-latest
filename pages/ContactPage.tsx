import React from 'react';
import { Mail, MessageCircle, MapPin, Phone } from 'lucide-react';
import GlassCard from '../components/ui/GlassCard';
import QuoteForm from '../components/QuoteForm';
import SEOHead from '../components/SEOHead';
import { Link } from 'react-router-dom';

const ContactPage: React.FC = () => {
  React.useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <>
      <SEOHead
        title="Contact CloudOpsDesk | Get Free Consultation"
        description="Contact CloudOpsDesk for IT job support, resume help, mock interviews or corporate training. Free consultation on WhatsApp or email; we reply within 12 hours."
        canonical="/contact"
      />
      <div className="pt-20 sm:pt-24 md:pt-32 pb-10 sm:pb-20">
      {/* Page Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-10 sm:mb-16 md:mb-20 text-center space-y-4 sm:space-y-6">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-700 dark:text-primary-400 text-xs font-bold tracking-[0.2em] uppercase">
          <span className="w-2 h-2 rounded-full bg-primary-500 animate-pulse"></span>
          Get In Touch
        </div>
        <h1 className="text-2xl sm:text-3xl md:text-5xl lg:text-7xl font-black text-slate-900 dark:text-white tracking-tight">
          Let's Talk About <br />
          <span className="text-gradient">Your Career</span>
        </h1>
        <p className="text-base sm:text-lg md:text-xl text-slate-600 dark:text-slate-400 max-w-3xl mx-auto font-medium leading-relaxed">
          Have a question? Want to explore our services? Fill out the form below and we'll get back to you within 12 hours.
        </p>
      </div>

      {/* Contact Info Cards */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-10 sm:mb-16">
        <div className="grid md:grid-cols-3 gap-4 sm:gap-6">
          <a href="mailto:cloudopsdesk@gmail.com" className="group">
            <GlassCard className="!p-8 flex items-center gap-5 group" hoverEffect>
              <div className="p-4 bg-primary-500/10 rounded-2xl text-primary-500 group-hover:scale-110 transition-transform">
                <Mail className="w-7 h-7" />
              </div>
              <div>
                <div className="text-xs font-black uppercase tracking-widest text-slate-600 dark:text-slate-400 mb-1">Email Us</div>
                <div className="font-bold text-slate-900 dark:text-white">cloudopsdesk@gmail.com</div>
              </div>
            </GlassCard>
          </a>
          <a href="https://wa.me/919509100704" target="_blank" rel="noreferrer" className="group">
            <GlassCard className="!p-8 flex items-center gap-5 group" hoverEffect>
              <div className="p-4 bg-green-500/10 rounded-2xl text-green-500 group-hover:scale-110 transition-transform">
                <MessageCircle className="w-7 h-7" />
              </div>
              <div>
                <div className="text-xs font-black uppercase tracking-widest text-slate-600 dark:text-slate-400 mb-1">WhatsApp</div>
                <div className="font-bold text-slate-900 dark:text-white">+91 95091 00704</div>
              </div>
            </GlassCard>
          </a>
          <GlassCard className="!p-8 flex items-center gap-5" hoverEffect>
            <div className="p-4 bg-emerald-500/10 rounded-2xl text-emerald-500">
              <MapPin className="w-7 h-7" />
            </div>
            <div>
              <div className="text-xs font-black uppercase tracking-widest text-slate-600 dark:text-slate-400 mb-1">Location</div>
              <div className="font-bold text-slate-900 dark:text-white">Remote — Worldwide</div>
            </div>
          </GlassCard>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 mb-10 sm:mb-16">
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">What to Send for a Fast Answer</h2>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300 mb-4">
            <li>• The service you need, such as job support, a mock interview or a resume rewrite.</li>
            <li>• Your role and tech stack, for example "AWS DevOps engineer using Terraform and EKS".</li>
            <li>• For job support: the task or error, your deadline, and your working hours and time zone.</li>
            <li>• For interviews: the role, the interview date and the job description if you have it.</li>
            <li>• For resumes: your current resume and a few job descriptions you are targeting.</li>
          </ul>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Please do not send passwords, access keys or confidential company data. A short description of the problem and a cleaned-up error message are enough.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">When We Reply</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            We reply within 12 hours, often sooner on WhatsApp. If you have an urgent production issue, say so in your first message and include your time zone. We will tell you honestly how soon an engineer can join.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">What Happens After You Contact Us</h2>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300 mb-4">
            <li>1. We read your message and ask any questions needed to understand the request.</li>
            <li>2. We suggest the right service, for example job support, a mock interview or a resume rewrite, and explain how it works.</li>
            <li>3. We share current pricing (in INR, USD or GBP) and available slots for your time zone.</li>
            <li>4. If you decide to go ahead, we confirm the first session and match you with an engineer or coach who works with your stack.</li>
          </ul>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            There is no obligation to continue after the first conversation.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Time Zones We Cover</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            We schedule sessions across IST, US and UK shifts. If you work from India for a US client, we can plan around your client's standup or release window. Tell us your shift and preferred days and we will suggest slots.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Not Sure Where to Start?</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Browse <Link to="/job-support" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">online job support</Link> by technology, read about <Link to="/interview-preparation" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">interview preparation</Link>, or see our <Link to="/training" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">training programmes</Link>. The <Link to="/blog" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">CloudOpsDesk blog</Link> has troubleshooting guides and interview question lists you can use right away.
          </p>
        </div>

      </div>

      {/* Enquiry Form */}
      <QuoteForm />
    </div>
    </>
  );
};

export default ContactPage;
