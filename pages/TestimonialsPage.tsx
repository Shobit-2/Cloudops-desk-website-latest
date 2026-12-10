import React, { useEffect } from 'react';
import { Linkedin, Star } from 'lucide-react';
import stanleyImg from '../components/stanley.jpg';
import maryImg from '../components/mary.jpg';
import ericImg from '../components/eric.jpg';
import honorineImg from '../components/honorine.jpeg';
import rudrappanImg from '../components/rudrappan.jpg';
import samsonImg from '../components/samson.jpg';
import SEOHead from '../components/SEOHead';

interface Testimonial {
  name: string;
  role: string;
  /** Photo shared by the client with permission; initials are shown when absent */
  image?: string;
  linkedin: string;
  quote: string;
  service: string;
}

const testimonials: Testimonial[] = [
  {
    name: 'Samson Muriithi',
    role: 'Senior DevOps Architect',
    image: samsonImg,
    linkedin: 'https://www.linkedin.com/in/samson-muriithi/',
    quote: 'I was applying for months without getting past the first rounds. CloudOpsDesk reworked my resume and LinkedIn, then prepared me round by round with mock interviews and honest feedback. I walked into the final interview knowing what to expect, and I got the offer.',
    service: 'Resume, LinkedIn & Interview Prep',
  },
  {
    name: 'Rudrappan N',
    role: 'QA Engineer',
    image: rudrappanImg,
    linkedin: 'https://www.linkedin.com/in/rudrappan-n/',
    quote: 'CloudOpsDesk prepared me for my interviews with mock sessions that felt like the real thing. The feedback after each session showed me exactly where I was weak, and by the actual interview I could explain my projects clearly and handle the scenario questions with confidence.',
    service: 'Interview Preparation',
  },
  {
    name: 'Stanley',
    role: 'Client Engagement',
    image: stanleyImg,
    linkedin: 'https://www.linkedin.com/in/stanley-onyewuchi-anukam-878478337/',
    quote: 'CloudOpsDesk completely transformed my professional presence. Beyond just technical expertise, they optimized my entire workflow to attract high-tier opportunities. Game changer.',
    service: 'Profile Marketing',
  },
  {
    name: 'Mary',
    role: 'Engineering Partner',
    image: maryImg,
    linkedin: 'https://www.linkedin.com/in/mary-akintunde-511575185/',
    quote: 'The technical round for my dream role was intense. CloudOpsDesk provided the architectural depth and coaching I needed to succeed. Simply the best in the business.',
    service: 'Interview Support',
  },
  {
    name: 'Honorine',
    role: 'DevOps Strategist',
    image: honorineImg,
    linkedin: 'https://www.linkedin.com/in/honorine-nsaalav-25810828a/',
    quote: 'Their corporate training is unmatched. Concepts like Kubernetes clusters and CI/CD pipelines finally clicked. Now managing production environments with zero hesitation.',
    service: 'Corporate Training',
  },
  {
    name: 'Eric',
    role: 'Enterprise DevSecOps',
    image: ericImg,
    linkedin: 'https://www.linkedin.com/in/tiwa-erick-k/',
    quote: 'Starting a role in a high-complexity environment was daunting. Having CloudOpsDesk as my "behind-the-scenes" consultant ensured every deployment was flawless. Their technical oversight is my secret weapon for delivering high-quality engineering.',
    service: 'Job Support',
  },
];

const initials = (name: string) => name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

const TestimonialsPage: React.FC = () => {
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <>
      <SEOHead
        title="Client Testimonials | CloudOpsDesk Reviews"
        description="Read real reviews from IT professionals who used CloudOpsDesk for job support, resume writing, interview prep & career advancement services."
        canonical="/testimonials"
      />
      <div className="pt-20 sm:pt-24 md:pt-32 pb-10 sm:pb-20 relative overflow-hidden">
      {/* Background Decorations */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-gradient-to-br from-primary-500/5 via-transparent to-accent-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Page Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-10 sm:mb-16 md:mb-20 text-center space-y-4 sm:space-y-6 relative">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-600 dark:text-primary-400 text-xs font-bold tracking-[0.2em] uppercase">
          <Star className="w-3 h-3 fill-current" />
          Client Stories
        </div>
        <h1 className="text-2xl sm:text-3xl md:text-5xl lg:text-7xl font-black text-slate-900 dark:text-white tracking-tight">
          What Our Clients <br />
          <span className="text-gradient">Say About Us</span>
        </h1>
        <p className="text-base sm:text-lg md:text-xl text-slate-600 dark:text-slate-400 max-w-3xl mx-auto font-medium leading-relaxed">
          Real stories from real professionals whose careers were transformed by CloudOpsDesk.
        </p>
      </div>

      {/* Every review shown once, as plain content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 relative">
        <section aria-label="Client reviews" className="grid md:grid-cols-2 gap-6">
          {testimonials.map((r) => (
            <figure key={r.name} className="relative overflow-hidden flex flex-col p-6 sm:p-8 rounded-[1.5rem] bg-white dark:bg-slate-800 border border-slate-100 dark:border-white/5 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.08)] dark:shadow-[0_20px_60px_-15px_rgba(0,0,0,0.4)]">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary-500 via-sky-400 to-accent-500" />
              <figcaption className="flex items-center gap-4 mb-5">
                {r.image ? (
                  <img src={r.image} alt={r.name} loading="lazy" width="64" height="64"
                    className="w-16 h-16 object-cover rounded-full border-[3px] border-white dark:border-slate-700 shadow-lg flex-shrink-0" />
                ) : (
                  <div role="img" aria-label={r.name}
                    className="w-16 h-16 rounded-full border-[3px] border-white dark:border-slate-700 shadow-lg bg-gradient-to-br from-primary-500 to-sky-400 flex items-center justify-center text-white text-xl font-black flex-shrink-0">
                    {initials(r.name)}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-lg font-black text-slate-900 dark:text-white">{r.name}</div>
                  <div className="text-primary-500 font-bold text-xs uppercase tracking-[0.15em]">{r.role}</div>
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <span className="px-3 py-1 rounded-full bg-primary-500/10 border border-primary-500/20 text-[11px] font-bold text-primary-600 dark:text-primary-400 uppercase tracking-wider">{r.service}</span>
                    <a href={r.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 hover:text-primary-500 transition-colors">
                      <Linkedin className="w-4 h-4" /><span className="font-medium">LinkedIn</span>
                    </a>
                  </div>
                </div>
              </figcaption>
              <blockquote className="text-slate-600 dark:text-slate-300 leading-relaxed italic border-l-4 border-primary-500/30 pl-4 flex-1">
                &ldquo;{r.quote}&rdquo;
              </blockquote>
            </figure>
          ))}
        </section>

        <div className="mt-16 sm:mt-24 text-center space-y-6 sm:space-y-8">
          <div className="flex items-center justify-center gap-1">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-7 h-7 sm:w-8 sm:h-8 text-amber-500 fill-amber-500" />
            ))}
          </div>
          <h3 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 dark:text-white">Real Stories From Real Professionals</h3>
          <p className="text-slate-500 dark:text-slate-400 max-w-xl mx-auto font-medium">
            Talk to us about where you are stuck. Your success story could be next.
          </p>
          <a href="/contact">
            <button className="px-6 sm:px-10 py-3 sm:py-5 bg-gradient-to-r from-primary-500 to-sky-500 hover:from-primary-400 hover:to-sky-400 text-white rounded-full font-black text-base sm:text-lg shadow-xl shadow-primary-500/25 hover:shadow-2xl hover:shadow-primary-500/30 transition-all duration-300 hover:-translate-y-0.5 mt-4">
              Start Your Journey Today
            </button>
          </a>
        </div>
      </div>
    </div>
    </>
  );
};

export default TestimonialsPage;
