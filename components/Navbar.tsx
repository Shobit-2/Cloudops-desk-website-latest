import React, { useState, useEffect, useRef } from 'react';
import { Sun, Moon, Menu, X, ChevronDown } from 'lucide-react';
import { Theme } from '../types';
import Button from './ui/Button';
import { Link, useNavigate, useLocation } from 'react-router-dom';

const serviceCategories = [
  {
    label: 'Resume & Job Applications',
    path: '/job-application',
    subItems: [
      { label: 'Resume & LinkedIn', path: '/resume-linkedin-optimization' },
      { label: 'DevOps Resume Writing', path: '/devops-resume-writing' },
      { label: 'Fresher IT Resume', path: '/fresher-it-resume-writing' },
      { label: 'Job Application Service', path: '/job-application' },
    ],
  },
  {
    label: 'Job Support',
    path: '/job-support',
    subItems: [
      { label: 'Online Job Support', path: '/job-support' },
      { label: 'DevOps Job Support', path: '/devops-job-support' },
      { label: 'AWS / Azure Job Support', path: '/cloud-job-support' },
      { label: 'Java / Python Job Support', path: '/full-stack-job-support' },
      { label: 'SAP Job Support', path: '/sap-job-support' },
      { label: 'Workday / ServiceNow', path: '/workday-job-support' },
    ],
  },
  {
    label: 'Interview Prep',
    path: '/interview-preparation',
    subItems: [
      { label: 'Interview Preparation', path: '/interview-preparation' },
      { label: 'Mock Interview Prep', path: '/mock-interview-preparation' },
      { label: 'DevOps Mock Interview', path: '/devops-mock-interview' },
      { label: 'System Design Mock', path: '/system-design-mock-interview' },
      { label: 'Assignment Support', path: '/assignment-support' },
      { label: 'Interview Day Prep', path: '/interview-support' },
    ],
  },
  {
    label: 'Training',
    path: '/training',
    subItems: [
      { label: 'All Training Programs', path: '/training' },
      { label: 'DevOps Training', path: '/devops-training' },
      { label: 'AWS Training', path: '/aws-training' },
      { label: 'Corporate Training', path: '/corporate-training' },
    ],
  },
  {
    label: 'Certifications',
    path: '/certification-support',
    subItems: [
      { label: 'Certification Support', path: '/certification-support' },
      { label: 'Exam Vouchers', path: '/vouchers' },
      { label: 'Certification Guidance', path: '/certification-guidance' },
      { label: 'AWS Solutions Architect', path: '/aws-solutions-architect-associate-certification' },
      { label: 'CKA Kubernetes', path: '/cka-certification-training' },
      { label: 'Azure AZ-104', path: '/azure-az-104-certification' },
    ],
  },
];

const Navbar: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  // Start LIGHT so server-rendered HTML matches the first client render; sync with <html class> after mount.
  const [theme, setTheme] = useState<Theme>(Theme.LIGHT);
  useEffect(() => {
    if (document.documentElement.classList.contains('dark')) setTheme(Theme.DARK);
  }, []);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isServicesOpen, setIsServicesOpen] = useState(false);
  const [isMobileServicesOpen, setIsMobileServicesOpen] = useState(false);
  const servicesRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (servicesRef.current && !servicesRef.current.contains(e.target as Node)) {
        setIsServicesOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setIsServicesOpen(false); setIsMobileMenuOpen(false); }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === Theme.DARK ? Theme.LIGHT : Theme.DARK;
    setTheme(newTheme);
    if (newTheme === Theme.DARK) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  const scrollToTop = () => {
    if (location.pathname !== '/') {
      navigate('/');
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-500 ${isScrolled
      ? 'py-3 sm:py-4 bg-white/80 dark:bg-slate-950/80 backdrop-blur-2xl border-b border-slate-200 dark:border-white/5 shadow-sm'
      : 'py-4 sm:py-8 bg-transparent'
      }`}>
      <div className="max-w-7xl mx-auto px-3 sm:px-6 flex items-center justify-between">
        <Link to="/" aria-label="CloudOpsDesk home" className="flex items-center gap-2 sm:gap-3 cursor-pointer group min-w-0" onClick={(e) => { e.preventDefault(); scrollToTop(); }}>
          <div className="relative flex-shrink-0">
            <div className="absolute inset-0 bg-primary-500 rounded-xl blur opacity-20 group-hover:opacity-40 transition-opacity" />
            <img src="/favicon.svg" alt="" width={44} height={44} className="relative w-9 h-9 sm:w-11 sm:h-11 rounded-xl shadow-sm" />
          </div>
          <span className="text-lg sm:text-2xl font-black tracking-tighter text-slate-900 dark:text-white truncate">
            CloudOps<span className="text-primary-700 dark:text-primary-500 font-medium">Desk</span>
          </span>
        </Link>

        <div className="hidden lg:flex items-center bg-slate-100/50 dark:bg-white/5 p-1.5 rounded-2xl border border-slate-200 dark:border-white/5 backdrop-blur-md">
          <Link to="/" onClick={() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            className="px-2.5 xl:px-5 py-2 whitespace-nowrap text-sm font-bold text-slate-600 dark:text-slate-400 hover:text-primary-500 dark:hover:text-white transition-all rounded-xl hover:bg-white dark:hover:bg-white/10 hover:shadow-sm">
            Home
          </Link>

          {/* Services Dropdown */}
          <div ref={servicesRef} className="relative">
            <button
              className="px-2.5 xl:px-5 py-2 whitespace-nowrap text-sm font-bold text-slate-600 dark:text-slate-400 hover:text-primary-500 dark:hover:text-white transition-all rounded-xl hover:bg-white dark:hover:bg-white/10 hover:shadow-sm flex items-center gap-1"
              onClick={() => setIsServicesOpen(!isServicesOpen)}
              onMouseEnter={() => setIsServicesOpen(true)}
              aria-expanded={isServicesOpen}
              aria-haspopup="true"
            >
              Services
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isServicesOpen ? 'rotate-180' : ''}`} />
            </button>
            <div
              className={`absolute top-full left-1/2 -translate-x-1/2 mt-2 w-[600px] xl:w-[840px] max-h-[calc(100vh-7rem)] overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-2xl shadow-xl transition-all duration-300 ${isServicesOpen ? 'opacity-100 translate-y-0 pointer-events-auto visible' : 'opacity-0 -translate-y-2 pointer-events-none invisible'}`}
              onMouseLeave={() => setIsServicesOpen(false)}
            >
              <div className="p-4">
                <Link
                  to="/services"
                  className="block px-4 py-2.5 text-sm font-bold text-primary-500 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors rounded-xl border-b border-slate-100 dark:border-white/5 mb-3"
                  onClick={() => setIsServicesOpen(false)}
                >
                  All Services
                </Link>
                <div className="grid grid-cols-2 xl:grid-cols-3 gap-x-4 gap-y-5">
                  {serviceCategories.map((category) => (
                    <div key={category.label}>
                      <Link
                        to={category.path}
                        className="block px-3 py-1.5 text-sm font-black text-slate-900 dark:text-white hover:text-primary-500 transition-colors"
                        onClick={() => setIsServicesOpen(false)}
                      >
                        {category.label}
                      </Link>
                      <div className="pl-3 mt-1 space-y-0.5 border-l-2 border-primary-500/20">
                        {category.subItems.map((item) => (
                          <Link
                            key={item.label}
                            to={item.path}
                            className="block px-3 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-primary-500 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-white/5 rounded-lg transition-colors"
                            onClick={() => setIsServicesOpen(false)}
                          >
                            {item.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <Link to="/vouchers"
            className="px-2.5 xl:px-5 py-2 whitespace-nowrap text-sm font-bold text-slate-600 dark:text-slate-400 hover:text-primary-500 dark:hover:text-white transition-all rounded-xl hover:bg-white dark:hover:bg-white/10 hover:shadow-sm">
            Vouchers
          </Link>
          <Link to="/about"
            className="px-2.5 xl:px-5 py-2 whitespace-nowrap text-sm font-bold text-slate-600 dark:text-slate-400 hover:text-primary-500 dark:hover:text-white transition-all rounded-xl hover:bg-white dark:hover:bg-white/10 hover:shadow-sm">
            About
          </Link>
          <Link to="/testimonials"
            className="px-2.5 xl:px-5 py-2 whitespace-nowrap text-sm font-bold text-slate-600 dark:text-slate-400 hover:text-primary-500 dark:hover:text-white transition-all rounded-xl hover:bg-white dark:hover:bg-white/10 hover:shadow-sm">
            Testimonials
          </Link>
          <Link to="/blog"
            className="px-2.5 xl:px-5 py-2 whitespace-nowrap text-sm font-bold text-slate-600 dark:text-slate-400 hover:text-primary-500 dark:hover:text-white transition-all rounded-xl hover:bg-white dark:hover:bg-white/10 hover:shadow-sm">
            Blog
          </Link>
          <Link to="/careers"
            className="px-2.5 xl:px-5 py-2 whitespace-nowrap text-sm font-bold text-slate-600 dark:text-slate-400 hover:text-primary-500 dark:hover:text-white transition-all rounded-xl hover:bg-white dark:hover:bg-white/10 hover:shadow-sm">
            Careers
          </Link>
          <Link to="/contact"
            className="px-2.5 xl:px-5 py-2 whitespace-nowrap text-sm font-bold text-slate-600 dark:text-slate-400 hover:text-primary-500 dark:hover:text-white transition-all rounded-xl hover:bg-white dark:hover:bg-white/10 hover:shadow-sm">
            Contact Us
          </Link>
        </div>

        <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
          <button onClick={toggleTheme}
            className="p-2 sm:p-3 rounded-2xl text-slate-500 dark:text-slate-400 hover:text-primary-500 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-all border border-transparent hover:border-slate-200 dark:hover:border-white/10 shadow-sm"
            aria-label="Toggle Theme">
            {theme === Theme.DARK ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <div className="hidden md:block lg:hidden xl:block">
            <Link to="/contact">
              <Button as="span" variant="primary" className="!px-6 !py-3 text-sm font-black shadow-lg shadow-primary-500/20">
                Get Started
              </Button>
            </Link>
          </div>
          <button
            className="lg:hidden p-2 sm:p-3 rounded-2xl bg-slate-100 dark:bg-white/5 text-slate-900 dark:text-white border border-slate-200 dark:border-white/10"
            aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMobileMenuOpen}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <div className={`lg:hidden absolute top-full left-0 w-full bg-white/95 dark:bg-slate-950/95 backdrop-blur-2xl border-t border-slate-200 dark:border-white/10 transition-all duration-500 ${isMobileMenuOpen ? 'max-h-[calc(100dvh-4.5rem)] overflow-y-auto overscroll-contain border-b opacity-100 visible' : 'max-h-0 overflow-hidden opacity-0 invisible'}`}>
        <div className="p-4 sm:p-6 md:p-8 space-y-4 sm:space-y-6">
          <Link to="/" onClick={() => { setIsMobileMenuOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            className="block text-xl sm:text-2xl font-black text-slate-900 dark:text-white hover:text-primary-500 transition-colors">
            Home
          </Link>

          {/* Mobile Services Dropdown */}
          <div>
            <button
              onClick={() => setIsMobileServicesOpen(!isMobileServicesOpen)}
              className="flex items-center gap-2 text-xl sm:text-2xl font-black text-slate-900 dark:text-white hover:text-primary-500 transition-colors"
            >
              Services
              <ChevronDown className={`w-5 h-5 transition-transform ${isMobileServicesOpen ? 'rotate-180' : ''}`} />
            </button>
            <div className={`overflow-hidden transition-all duration-300 ${isMobileServicesOpen ? 'max-h-[600px] mt-3' : 'max-h-0'}`}>
              <div className="pl-4 space-y-4 border-l-2 border-primary-500/30">
                <Link to="/services" onClick={() => setIsMobileMenuOpen(false)}
                  className="block text-lg font-bold text-primary-500">
                  All Services
                </Link>
                {serviceCategories.map((category) => (
                  <div key={category.label}>
                    <Link to={category.path} onClick={() => setIsMobileMenuOpen(false)}
                      className="block text-base font-black text-slate-900 dark:text-white hover:text-primary-500 transition-colors">
                      {category.label}
                    </Link>
                    <div className="pl-4 mt-1 space-y-1">
                      {category.subItems.map((item) => (
                        <Link key={item.label} to={item.path} onClick={() => setIsMobileMenuOpen(false)}
                          className="block text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-primary-500 transition-colors">
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <Link to="/vouchers" onClick={() => setIsMobileMenuOpen(false)}
            className="block text-xl sm:text-2xl font-black text-slate-900 dark:text-white hover:text-primary-500 transition-colors">
            Exam Vouchers
          </Link>
          <Link to="/about" onClick={() => setIsMobileMenuOpen(false)}
            className="block text-xl sm:text-2xl font-black text-slate-900 dark:text-white hover:text-primary-500 transition-colors">
            About
          </Link>
          <Link to="/testimonials" onClick={() => setIsMobileMenuOpen(false)}
            className="block text-xl sm:text-2xl font-black text-slate-900 dark:text-white hover:text-primary-500 transition-colors">
            Testimonials
          </Link>
          <Link to="/blog" onClick={() => setIsMobileMenuOpen(false)}
            className="block text-xl sm:text-2xl font-black text-slate-900 dark:text-white hover:text-primary-500 transition-colors">
            Blog
          </Link>
          <Link to="/careers" onClick={() => setIsMobileMenuOpen(false)}
            className="block text-xl sm:text-2xl font-black text-slate-900 dark:text-white hover:text-primary-500 transition-colors">
            Careers
          </Link>
          <Link to="/contact" onClick={() => setIsMobileMenuOpen(false)}
            className="block text-xl sm:text-2xl font-black text-slate-900 dark:text-white hover:text-primary-500 transition-colors">
            Contact Us
          </Link>

          <div className="pt-4 sm:pt-6">
            <Link to="/contact" className="block" onClick={() => setIsMobileMenuOpen(false)}>
              <Button as="span" className="w-full justify-center !py-4 sm:!py-5 text-base sm:text-lg font-black shadow-xl shadow-primary-500/20">Get Started Today</Button>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
