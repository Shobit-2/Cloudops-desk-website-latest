import React from 'react';
import { Mail, Linkedin, Youtube, MessageCircle } from 'lucide-react';
import Button from './ui/Button';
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

const Footer: React.FC = () => {
  return (
    <footer id="support" className="bg-slate-50 dark:bg-slate-950 pt-16 sm:pt-24 md:pt-32 pb-10 sm:pb-16 border-t border-slate-200 dark:border-white/5 transition-colors duration-500">
      <div className="max-w-7xl mx-auto px-6">

        <div className="grid lg:grid-cols-2 gap-10 sm:gap-16 md:gap-20 mb-16 sm:mb-24">
          <div className="space-y-6 sm:space-y-8">
            <p className="text-3xl sm:text-4xl md:text-6xl lg:text-8xl font-black text-slate-900 dark:text-white tracking-tighter leading-[0.9]">
              Ready for <br />
              <span className="text-primary-600 dark:text-primary-500">your next</span> <br />
              <span className="text-slate-500 dark:text-slate-600">career move?</span>
            </p>
            <p className="text-base sm:text-lg md:text-xl text-slate-600 dark:text-slate-400 font-medium max-w-md">
              Stuck on a task at work, preparing for interviews or rewriting your resume? Talk to a working engineer today.
            </p>
          </div>

          <div className="flex flex-col justify-end space-y-4 sm:space-y-6">
            <div className="grid sm:grid-cols-2 gap-3 sm:gap-4">
              <a href="mailto:cloudopsdesk@gmail.com" className="group">
                <Button as="span" variant="secondary" className="w-full h-16 sm:h-20 text-base sm:text-lg justify-start px-4 sm:px-8 rounded-[2rem] border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/5 transition-all">
                  <div className="p-3 bg-primary-500/10 rounded-xl mr-4 text-primary-500 group-hover:scale-110 transition-transform">
                    <Mail className="w-6 h-6" />
                  </div>
                  <div className="text-left">
                    <div className="text-xs font-black uppercase tracking-widest opacity-70">Email Us</div>
                    <div className="font-bold text-slate-900 dark:text-white">Direct Inquiry</div>
                  </div>
                </Button>
              </a>
              <a href="https://wa.me/919509100704" target="_blank" rel="noreferrer" className="group">
                <Button as="span" variant="secondary" className="w-full h-16 sm:h-20 text-base sm:text-lg justify-start px-4 sm:px-8 rounded-[2rem] border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/5 transition-all">
                  <div className="p-2 sm:p-3 bg-green-500/10 rounded-xl mr-3 sm:mr-4 text-green-500 group-hover:scale-110 transition-transform">
                    <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6" />
                  </div>
                  <div className="text-left">
                    <div className="text-xs font-black uppercase tracking-widest opacity-70">WhatsApp</div>
                    <div className="font-bold text-slate-900 dark:text-white">Chat With Us</div>
                  </div>
                </Button>
              </a>
            </div>
            <div className="grid sm:grid-cols-2 gap-3 sm:gap-4">
              <a href="https://www.linkedin.com/company/cloudopsdesk/posts/?feedView=all" target="_blank" rel="noreferrer" className="group">
                <Button as="span" variant="secondary" className="w-full h-16 sm:h-20 text-base sm:text-lg justify-start px-4 sm:px-8 rounded-[2rem] border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/5 transition-all hover:border-primary-500/30">
                  <div className="p-3 bg-primary-500/10 rounded-xl mr-4 text-primary-500 group-hover:scale-110 transition-transform">
                    <Linkedin className="w-6 h-6" />
                  </div>
                  <div className="text-left">
                    <div className="text-xs font-black uppercase tracking-widest opacity-70">LinkedIn</div>
                    <div className="font-bold text-slate-900 dark:text-white">Company Updates</div>
                  </div>
                </Button>
              </a>
              <a href="https://www.youtube.com/@cloudopsdesk" target="_blank" rel="noreferrer" className="group">
                <Button as="span" variant="secondary" className="w-full h-16 sm:h-20 text-base sm:text-lg justify-start px-4 sm:px-8 rounded-[2rem] border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/5 transition-all">
                  <div className="p-2 sm:p-3 bg-red-500/10 rounded-xl mr-3 sm:mr-4 text-red-500 group-hover:scale-110 transition-transform">
                    <Youtube className="w-5 h-5 sm:w-6 sm:h-6" />
                  </div>
                  <div className="text-left">
                    <div className="text-xs font-black uppercase tracking-widest opacity-70">YouTube</div>
                    <div className="font-bold text-slate-900 dark:text-white">Videos &amp; Guides</div>
                  </div>
                </Button>
              </a>
            </div>
          </div>
        </div>

        {/* Site-wide service directory: helps visitors and search engines reach every service page */}
        <nav aria-label="Services directory" className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8 mb-16 text-sm">
          {siteLinkGroups.map((g) => (
            <div key={g.heading}>
              <p className="text-xs font-black uppercase tracking-widest text-slate-900 dark:text-white mb-4">{g.heading}</p>
              <ul className="space-y-2">
                {g.links.map((l) => (
                  <li key={l.path}>
                    <Link to={l.path} className="text-slate-500 dark:text-slate-400 hover:text-primary-500 transition-colors">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <p className="text-xs font-black uppercase tracking-widest text-slate-900 dark:text-white mb-4">Resources</p>
            <ul className="space-y-2">
              {resourceLinks.map((l) => (
                <li key={l.path}>
                  <Link to={l.path} className="text-slate-500 dark:text-slate-400 hover:text-primary-500 transition-colors">{l.label}</Link>
                </li>
              ))}
              <li><Link to="/blog" className="text-slate-500 dark:text-slate-400 hover:text-primary-500 transition-colors">All articles</Link></li>
              <li><Link to="/about" className="text-slate-500 dark:text-slate-400 hover:text-primary-500 transition-colors">About us</Link></li>
              <li><Link to="/contact" className="text-slate-500 dark:text-slate-400 hover:text-primary-500 transition-colors">Contact</Link></li>
              <li><Link to="/testimonials" className="text-slate-500 dark:text-slate-400 hover:text-primary-500 transition-colors">Client stories</Link></li>
              <li><Link to="/careers" className="text-slate-500 dark:text-slate-400 hover:text-primary-500 transition-colors">Careers</Link></li>
            </ul>
          </div>
        </nav>

        <div className="flex flex-col md:flex-row items-center justify-between pt-12 border-t border-slate-200 dark:border-white/5 text-slate-500 text-xs font-bold uppercase tracking-widest overflow-hidden">
          <div className="flex items-center gap-4 mb-8 md:mb-0">
            <img src="/favicon.svg" alt="" width={32} height={32} className="w-8 h-8 rounded-lg" />
            <span className="text-slate-900 dark:text-white">CloudOpsDesk</span>
          </div>

          <div className="flex flex-wrap gap-2 sm:gap-6 items-center">
            <Link to="/privacy-policy" className="px-3 py-1.5 rounded-lg hover:text-primary-500 transition-all text-xs font-bold uppercase tracking-widest">Privacy</Link>
            <Link to="/terms" className="px-3 py-1.5 rounded-lg hover:text-primary-500 transition-all text-xs font-bold uppercase tracking-widest">Terms</Link>
            <Link to="/ethics" className="px-3 py-1.5 rounded-lg hover:text-primary-500 transition-all text-xs font-bold uppercase tracking-widest">Ethics</Link>
            <button
              onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}
              className="px-3 py-1.5 rounded-lg hover:text-primary-500 transition-all text-xs font-bold uppercase tracking-widest"
            >
              Cookie settings
            </button>
          </div>

          <div className="mt-8 md:mt-0">
            &copy; {new Date().getFullYear()} CloudOpsDesk
          </div>
        </div>

      </div>

    </footer>
  );
};

export default Footer;