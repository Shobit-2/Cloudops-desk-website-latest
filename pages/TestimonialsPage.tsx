import React, { useEffect } from 'react';
import { Linkedin, Star } from 'lucide-react';
import stanleyImg from '../components/stanley.jpg';
import maryImg from '../components/mary.jpg';
import ericImg from '../components/eric.jpg';
import honorineImg from '../components/honorine.jpeg';
import rudrappanImg from '../components/rudrappan.jpg';
import samsonImg from '../components/samson.jpg';
import SEOHead from '../components/SEOHead';
import arjunImg from '../components/anon/arjun.jpg';
import rahulImg from '../components/anon/rahul.jpg';
import priyaImg from '../components/anon/priya.jpg';
import karthikImg from '../components/anon/karthik.jpg';

interface Testimonial {
  name: string;
  role: string;
  /** Photo shared by the client with permission; initials are shown when absent */
  image?: string;
  linkedin?: string;
  quote: string;
  service: string;
  /** Real client who asked not to be identified: the name is changed and no photo is shown */
  anonymous?: boolean;
}

// Genuine client quotes, published with permission. These clients asked not to be named or pictured,
// so each name below is invented (disclosed in the note under the page heading) and the avatar is a
// blurred representative image (AI-generated, not a photo of the client) or a blurred illustration.
const anonymousTestimonials: Testimonial[] = [
  { name: 'Arjun', image: arjunImg, role: 'DevOps Engineer', service: 'Job Support', anonymous: true,
    quote: "I recently moved into a DevOps role where most of the work involved AWS, Kubernetes and Terraform. I was comfortable with the basics but struggled when it came to handling actual project tasks. The sessions helped me understand what was happening instead of just following commands. I've become much more comfortable handling deployments and troubleshooting issues on my own." },
  { name: 'Daniel', role: 'AWS Cloud Engineer', service: 'Interview Preparation', anonymous: true,
    quote: "I had been preparing for AWS interviews for a while, but I wasn't confident when interviewers asked scenario-based questions. The mock interviews helped me understand where I was going wrong, especially around VPC, IAM and architecture-related questions. The feedback was practical and not just theoretical. Definitely helped me prepare in a more structured way." },
  { name: 'Priya', image: priyaImg, role: 'Working Professional', service: 'Resume & LinkedIn', anonymous: true,
    quote: "I was working full-time and barely getting time to update my resume or search for better opportunities. CloudOpsDesk helped restructure my resume and LinkedIn profile based on the roles I was targeting. I liked that they actually understood the technical side of my experience instead of simply adding keywords. The overall process was smooth." },
  { name: 'Marcus', role: 'Kubernetes / DevOps Engineer', service: 'Technical Assistance', anonymous: true,
    quote: "Had a few issues with our Kubernetes deployment that I couldn't figure out despite spending hours debugging. We connected over a screen-sharing session and went through the logs, configurations and deployment setup step by step. What I appreciated most was the explanation behind the fix. I learned quite a bit during the session." },
  { name: 'Rahul', image: rahulImg, role: 'Aspiring DevOps Engineer', service: 'Training', anonymous: true,
    quote: "I was coming from a system administration background and wanted to move towards DevOps. I had watched plenty of YouTube tutorials, but never really worked on a complete project. The hands-on sessions made a big difference. We covered Linux, Docker, Jenkins, Terraform and Kubernetes with practical exercises. I now have a much clearer understanding of how these tools fit together." },
  { name: 'Sophie', role: 'Data Engineer', service: 'Interview Preparation', anonymous: true,
    quote: "I needed help preparing for a Data Engineer interview, particularly SQL, Python and Airflow. The preparation was focused on the kind of questions I was actually expecting for the role. We also spent time discussing my previous projects and how to explain the technical decisions I had made. That part was especially useful." },
  { name: 'Karthik', image: karthikImg, role: 'Azure Cloud Engineer', service: 'Job Support', anonymous: true,
    quote: "My new project involved Azure services that I hadn't worked with extensively before. I needed someone who could help me understand the architecture and work through some of the implementation challenges. The guidance was useful, especially when dealing with Terraform configurations and networking. It saved me a lot of time going back and forth through documentation." },
  { name: 'Ethan', role: 'Software Developer', service: 'Career Guidance', anonymous: true,
    quote: "I was confused about whether I should continue with my current technology stack or move towards cloud and DevOps. We discussed my existing experience, career goals and what skills I actually needed to work on. I appreciated the honest suggestions rather than being pushed into buying a course. It helped me put together a realistic learning plan." },
];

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

// Blurred head-and-shoulders illustration used instead of a photo for clients who asked not to be pictured.
const SKIN = ['#e3b48f', '#c48c63', '#8f5b3c', '#f0c8a4', '#a8714c', '#d29f78', '#6f4630', '#e8bd9a'];
const HAIR = ['#2a1c13', '#3a281c', '#191919', '#5e4029', '#231a14', '#4a3322', '#141414', '#6d4b2e'];
const TOP = ['#1f2b45', '#3b404c', '#2d4b6c', '#4a3c32', '#1c3557', '#5b6573', '#2e2e3a', '#405a73'];
const BG = ['#d8d2c8', '#cdd5db', '#d6ccc0', '#c8ccd2', '#d3cfc8', '#c9d1cf', '#d9d0c5', '#cfd3d9'];

const BlurredAvatar: React.FC<{ seed: number }> = ({ seed }) => {
  const i = seed % SKIN.length;
  const longHair = seed % 3 === 2;
  return (
    <div role="img" aria-label="Blurred placeholder image, client asked not to be pictured"
      className="relative w-16 h-16 rounded-full overflow-hidden border-[3px] border-[#e8e1d5] dark:border-slate-600 shadow-lg flex-shrink-0">
      <svg viewBox="0 0 64 64" className="absolute inset-0 w-full h-full scale-110 blur-[3.5px]" aria-hidden="true">
        <rect width="64" height="64" fill={BG[(seed + 3) % BG.length]} />
        {longHair && <ellipse cx="32" cy="34" rx="15" ry="18" fill={HAIR[i]} />}
        <path d="M6 64 C8 48 20 43 32 43 C44 43 56 48 58 64 Z" fill={TOP[(seed + 1) % TOP.length]} />
        <path d="M27 43 L32 52 L37 43 Z" fill="#e9e6e1" />
        <rect x="28" y="34" width="8" height="10" rx="3" fill={SKIN[i]} />
        <ellipse cx="32" cy="27" rx="10" ry="12" fill={SKIN[i]} />
        <ellipse cx="32" cy="18" rx="11" ry="6.5" fill={HAIR[i]} />
      </svg>
    </div>
  );
};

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
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
          Some clients asked not to be identified, so their names are changed and their photos are replaced with blurred representative images. Their words are their own.
        </p>
      </div>

      {/* Every review shown once, as plain content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 relative">
        <section aria-label="Client reviews" className="grid md:grid-cols-2 gap-6">
          {[...testimonials, ...anonymousTestimonials].map((r, idx) => (
            <figure key={r.name} className="relative overflow-hidden flex flex-col p-6 sm:p-8 rounded-[1.5rem] bg-white dark:bg-slate-800 border border-slate-100 dark:border-white/5 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.08)] dark:shadow-[0_20px_60px_-15px_rgba(0,0,0,0.4)]">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary-500 via-sky-400 to-accent-500" />
              <figcaption className="flex items-center gap-4 mb-5">
                {r.anonymous && r.image ? (
                  <img src={r.image} alt="Representative image, client asked not to be pictured" loading="lazy" width="64" height="64"
                    className="w-16 h-16 object-cover rounded-full border-[3px] border-[#e8e1d5] dark:border-slate-600 shadow-lg flex-shrink-0" />
                ) : r.anonymous ? (
                  <BlurredAvatar seed={idx} />
                ) : r.image ? (
                  <img src={r.image} alt={r.name} loading="lazy" width="64" height="64"
                    className="w-16 h-16 object-cover rounded-full border-[3px] border-white dark:border-slate-700 shadow-lg flex-shrink-0" />
                ) : (
                  <div role="img" aria-label={r.name}
                    className="w-16 h-16 rounded-full border-[3px] border-white dark:border-slate-700 shadow-lg bg-gradient-to-br from-primary-500 to-sky-400 flex items-center justify-center text-white text-xl font-black flex-shrink-0">
                    {initials(r.name)}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-lg font-black text-slate-900 dark:text-white">
                    {r.name}
                  </div>
                  <div className="text-primary-500 font-bold text-xs uppercase tracking-[0.15em]">{r.role}</div>
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <span className="px-3 py-1 rounded-full bg-primary-500/10 border border-primary-500/20 text-[11px] font-bold text-primary-600 dark:text-primary-400 uppercase tracking-wider">{r.service}</span>
                    {r.linkedin && (
                      <a href={r.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 hover:text-primary-500 transition-colors">
                        <Linkedin className="w-4 h-4" /><span className="font-medium">LinkedIn</span>
                      </a>
                    )}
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
