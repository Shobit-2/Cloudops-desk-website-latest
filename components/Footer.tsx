import React, { useState } from 'react';
import { Mail, Linkedin, Youtube, MessageCircle, ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { siteLinkGroups } from '../data/siteLinks';
import { OPEN_CONSENT_EVENT } from './CookieConsent';

// Kept static (not imported from data/blogPosts) so article bodies stay out of the main bundle.
const resourceLinks = [
  { label: 'DevOps Interview Questions', path: '/blog/devops-interview-questions-2026' },
  { label: 'AWS Interview Questions', path: '/blog/aws-interview-questions' },
  { label: 'Kubernetes Interview Questions', path: '/blog/kubernetes-interview-questions' },
  { label: 'Data Engineer Interview Questions', path: '/blog/data-engineer-interview-questions' },
  { label: 'What Is IT Job Support?', path: '/blog/what-is-it-job-support' },
  { label: 'Proxy Job Support Explained', path: '/proxy-job-support' },
  { label: 'Proxy Support in IT', path: '/proxy-support' },
  { label: 'DevOps Resume Guide', path: '/blog/devops-resume-guide' },
];

const contactLinks = [
  { label: 'Email Us', sub: 'Direct Inquiry', href: 'mailto:cloudopsdesk@gmail.com', icon: Mail, tone: 'bg-primary-500/10 text-primary-500' },
  { label: 'WhatsApp', sub: 'Chat With Us', href: 'https://wa.me/919509100704', icon: MessageCircle, tone: 'bg-green-500/10 text-green-600' },
  { label: 'LinkedIn', sub: 'Company Updates', href: 'https://www.linkedin.com/company/cloudopsdesk/', icon: Linkedin, tone: 'bg-primary-500/10 text-primary-500' },
  { label: 'YouTube', sub: 'Videos & Guides', href: 'https://www.youtube.com/@cloudopsdesk', icon: Youtube, tone: 'bg-red-500/10 text-red-500' },
];

// Footer link group: always open on desktop; on phones a tap-to-open list so the
// footer isn't 60+ links long. Links stay in the HTML either way (crawlable).
const LinkGroup: React.FC<{ heading: string; links: { label: string; path: string }[] }> = ({ heading, links }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-slate-200 dark:border-white/5 md:border-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="w-full flex items-center justify-between py-4 md:py-0 md:mb-4 md:pointer-events-none text-left text-xs font-black uppercase tracking-widest text-slate-900 dark:text-white"
      >
        {heading}
        <ChevronDown className={`w-4 h-4 md:hidden transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      <ul className={`${open ? 'grid' : 'hidden'} md:block grid-cols-2 gap-x-4 pb-4 md:pb-0 md:space-y-2`}>
        {links.map((l) => (
          <li key={l.path}>
            <Link to={l.path} className="block py-2 md:py-0 text-slate-500 dark:text-slate-400 hover:text-primary-500 transition-colors">{l.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

const moreLinks = [
  ...resourceLinks,
  { label: 'All articles', path: '/blog' },
  { label: 'About us', path: '/about' },
  { label: 'Contact', path: '/contact' },
  { label: 'Client stories', path: '/testimonials' },
  { label: 'Careers', path: '/careers' },
];

const Footer: React.FC = () => {
  return (
    <footer id="support" className="bg-slate-50 dark:bg-slate-950 pt-16 sm:pt-24 md:pt-32 pb-10 sm:pb-16 border-t border-slate-200 dark:border-white/5 transition-colors duration-500">
      <div className="max-w-7xl mx-auto px-6">

        <div className="grid xl:grid-cols-2 gap-10 sm:gap-12 xl:gap-20 mb-16 sm:mb-24">
          <div className="space-y-6 sm:space-y-8">
            <p className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl xl:text-8xl font-black text-slate-900 dark:text-white tracking-tighter leading-[0.9]">
              Ready for <br />
              <span className="text-primary-600 dark:text-primary-500">your next</span> <br />
              <span className="text-slate-500 dark:text-slate-600">career move?</span>
            </p>
            <p className="text-base sm:text-lg md:text-xl text-slate-600 dark:text-slate-400 font-medium max-w-md">
              Stuck on a task at work, preparing for interviews or rewriting your resume? Talk to a working engineer today.
            </p>
          </div>

          <div className="flex flex-col justify-end">
            <div className="grid sm:grid-cols-2 gap-3 sm:gap-4">
              {contactLinks.map((c) => (
                <a
                  key={c.label}
                  href={c.href}
                  {...(c.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}
                  className="group flex items-center gap-4 w-full h-[72px] sm:h-20 px-4 sm:px-6 rounded-[2rem] bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 shadow-lg transition-all active:scale-[0.98]"
                >
                  <span className={`flex items-center justify-center w-12 h-12 shrink-0 rounded-xl ${c.tone} group-hover:scale-110 transition-transform`}>
                    <c.icon className="w-6 h-6" />
                  </span>
                  <span className="text-left">
                    <span className="block text-xs font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">{c.label}</span>
                    <span className="block text-base sm:text-lg font-bold text-slate-900 dark:text-white">{c.sub}</span>
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Site-wide service directory: helps visitors and search engines reach every service page */}
        <nav aria-label="Services directory" className="grid md:grid-cols-3 lg:grid-cols-5 md:gap-8 mb-10 md:mb-16 text-sm border-t border-slate-200 dark:border-white/5 md:border-0">
          {siteLinkGroups.map((g) => <LinkGroup key={g.heading} heading={g.heading} links={g.links} />)}
          <LinkGroup heading="Resources" links={moreLinks} />
        </nav>

        <div className="flex flex-col lg:flex-row items-center justify-between pt-4 md:pt-12 md:border-t border-slate-200 dark:border-white/5 text-slate-500 text-xs font-bold uppercase tracking-widest overflow-hidden">
          <div className="flex items-center gap-4 mb-6 lg:mb-0">
            <img src="/favicon.svg" alt="" width={32} height={32} className="w-8 h-8 rounded-lg" />
            <span className="text-slate-900 dark:text-white">CloudOpsDesk</span>
          </div>

          <div className="flex flex-wrap justify-center gap-x-2 gap-y-1 sm:gap-6 items-center">
            <Link to="/privacy-policy" className="px-3 py-2.5 rounded-lg hover:text-primary-500 transition-all text-xs font-bold uppercase tracking-widest">Privacy</Link>
            <Link to="/terms" className="px-3 py-2.5 rounded-lg hover:text-primary-500 transition-all text-xs font-bold uppercase tracking-widest">Terms</Link>
            <Link to="/ethics" className="px-3 py-2.5 rounded-lg hover:text-primary-500 transition-all text-xs font-bold uppercase tracking-widest">Ethics</Link>
            <button
              onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}
              className="px-3 py-2.5 rounded-lg hover:text-primary-500 transition-all text-xs font-bold uppercase tracking-widest"
            >
              Cookie settings
            </button>
          </div>

          <div className="mt-6 lg:mt-0">
            &copy; {__BUILD_YEAR__} CloudOpsDesk
          </div>
        </div>

      </div>

    </footer>
  );
};

export default Footer;