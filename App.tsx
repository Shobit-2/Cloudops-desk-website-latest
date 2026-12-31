import React, { Suspense, lazy, useEffect, useRef } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import CareerServices from './components/CareerServices';
import Expertise from './components/Expertise';
import Engagement from './components/Engagement';
import QuoteForm from './components/QuoteForm';
import Footer from './components/Footer';
import WhatsAppFloat from './components/WhatsAppFloat';
import CookieConsent from './components/CookieConsent';
import SEOHead from './components/SEOHead';
import homeFaqs from './data/homeFaqs';
import FAQSection from './components/FAQSection';

// Lazy load pages for code splitting
const Careers = lazy(() => import('./components/Careers'));
const PrivacyPolicyPage = lazy(() => import('./pages/LegalPage').then((m) => ({ default: m.PrivacyPolicyPage })));
const TermsPage = lazy(() => import('./pages/LegalPage').then((m) => ({ default: m.TermsPage })));
const Mentorship = lazy(() => import('./components/Mentorship'));
const Testimonials = lazy(() => import('./components/Testimonials'));
const ServicesPage = lazy(() => import('./pages/ServicesPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const TestimonialsPage = lazy(() => import('./pages/TestimonialsPage'));
const BlogPage = lazy(() => import('./pages/BlogPage'));
const BlogPostPage = lazy(() => import('./pages/BlogPostPage'));
// Data-driven keyword landing pages (data/landing/*); renders the 404 page for unknown paths
const LandingPage = lazy(() => import('./pages/LandingPage'));
const EthicsPage = lazy(() => import('./pages/EthicsPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const JobSupportPage = lazy(() => import('./pages/JobSupportPage'));
const ResumeLinkedInPage = lazy(() => import('./pages/ResumeLinkedInPage'));
const MockInterviewPage = lazy(() => import('./pages/MockInterviewPage'));
const ProfileMarketingPage = lazy(() => import('./pages/ProfileMarketingPage'));
const InterviewSupportPage = lazy(() => import('./pages/InterviewSupportPage'));
const CertificationGuidancePage = lazy(() => import('./pages/CertificationGuidancePage'));
const AssignmentSupportPage = lazy(() => import('./pages/AssignmentSupportPage'));
const CorporateTrainingPage = lazy(() => import('./pages/CorporateTrainingPage'));
const DevOpsJobSupportPage = lazy(() => import('./pages/DevOpsJobSupportPage'));
const FullStackJobSupportPage = lazy(() => import('./pages/FullStackJobSupportPage'));
const DataEngineerJobSupportPage = lazy(() => import('./pages/DataEngineerJobSupportPage'));
const AIMLJobSupportPage = lazy(() => import('./pages/AIMLJobSupportPage'));
const CloudJobSupportPage = lazy(() => import('./pages/CloudJobSupportPage'));
const QAJobSupportPage = lazy(() => import('./pages/QAJobSupportPage'));
const AWSJobSupportPage = lazy(() => import('./pages/AWSJobSupportPage'));
const InterviewPreparationPage = lazy(() => import('./pages/InterviewPreparationPage'));
const ProxyJobSupportPage = lazy(() => import('./pages/ProxySupportPage').then((m) => ({ default: m.ProxyJobSupportPage })));
const VouchersPage = lazy(() => import('./pages/VouchersPage'));
const VoucherDetailPage = lazy(() => import('./pages/VoucherDetailPage'));
const CareerDetailPage = lazy(() => import('./pages/CareerDetailPage'));
const ProxySupportPage = lazy(() => import('./pages/ProxySupportPage').then((m) => ({ default: m.ProxySupportPage })));

// Scroll to top on route change
const ScrollToTop = () => {
  const { pathname } = useLocation();
  const firstRender = useRef(true);
  useEffect(() => {
    window.scrollTo(0, 0);
    // Page views: GA4 enhanced measurement tracks history (route) changes itself,
    // so no manual GA page_view here (it would double-count). The Meta Pixel does not,
    // so send its PageView on client-side navigations (index.html sends the first one).
    if (firstRender.current) { firstRender.current = false; return; }
    (window as unknown as { fbq?: (...a: unknown[]) => void }).fbq?.('track', 'PageView');
  }, [pathname]);
  return null;
};


const Home = () => (
  <>
    <SEOHead
      title="IT Job Support, Resume & Interview Prep | CloudOpsDesk"
      description="CloudOpsDesk: IT job support, resume optimization, mock interviews, certification guidance & corporate training for DevOps, Cloud, Data & AI pros in India."
      canonical="/"
      keywords="it job support india, devops job support, resume writing service india, linkedin optimization india, mock interview india, aws job support, full stack job support, data engineer job support, ai engineer job support"
    />
    <Hero />
    <CareerServices />
    <Expertise />
    <Engagement />
    <div className="max-w-4xl mx-auto px-6">
      <FAQSection faqs={homeFaqs} />
    </div>
    <QuoteForm />
  </>
);

function App() {
  return (
    <>
      <ScrollToTop />
      <div className="min-h-screen selection:bg-sky-500/30 transition-colors duration-300 bg-slate-50 dark:bg-slate-950">
        <Navbar />
        <main>
          <Suspense fallback={<div className="min-h-screen" aria-label="Loading page content" role="status" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/careers" element={<Careers />} />
            <Route path="/careers/:slug" element={<CareerDetailPage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/testimonials" element={<TestimonialsPage />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/:slug" element={<BlogPostPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/ethics" element={<EthicsPage />} />
            {/* Service Landing Pages */}
            <Route path="/job-support" element={<JobSupportPage />} />
            <Route path="/resume-linkedin-optimization" element={<ResumeLinkedInPage />} />
            <Route path="/mock-interview-preparation" element={<MockInterviewPage />} />
            <Route path="/job-application" element={<ProfileMarketingPage />} />
            <Route path="/interview-support" element={<InterviewSupportPage />} />
            <Route path="/certification-guidance" element={<CertificationGuidancePage />} />
            <Route path="/assignment-support" element={<AssignmentSupportPage />} />
            <Route path="/corporate-training" element={<CorporateTrainingPage />} />
            {/* Domain-Specific Job Support Pages */}
            <Route path="/devops-job-support" element={<DevOpsJobSupportPage />} />
            <Route path="/aws-job-support" element={<AWSJobSupportPage />} />
            <Route path="/full-stack-job-support" element={<FullStackJobSupportPage />} />
            <Route path="/data-engineer-job-support" element={<DataEngineerJobSupportPage />} />
            <Route path="/ai-ml-job-support" element={<AIMLJobSupportPage />} />
            <Route path="/cloud-job-support" element={<CloudJobSupportPage />} />
            <Route path="/qa-job-support" element={<QAJobSupportPage />} />
            <Route path="/interview-preparation" element={<InterviewPreparationPage />} />
            {/* Certification voucher marketplace (catalogue from admin.cloudopsdesk.in) */}
            <Route path="/vouchers" element={<VouchersPage />} />
            <Route path="/vouchers/:slug" element={<VoucherDetailPage />} />
            {/* Explainers: what proxy support is and why we don't offer it */}
            <Route path="/proxy-job-support" element={<ProxyJobSupportPage />} />
            <Route path="/proxy-support" element={<ProxySupportPage />} />
            {/* Landing pages from data/landing, otherwise 404 */}
            <Route path="*" element={<LandingPage />} />
          </Routes>
          </Suspense>
        </main>
        <Footer />
        <WhatsAppFloat />
        <CookieConsent />
        <div className="fixed inset-0 pointer-events-none z-[-1] opacity-40 dark:opacity-30">
          <div className="absolute top-[20%] left-[20%] w-96 h-96 bg-sky-200/40 dark:bg-sky-900/20 rounded-full blur-[128px]" />
          <div className="absolute bottom-[20%] right-[20%] w-96 h-96 bg-indigo-200/40 dark:bg-indigo-900/20 rounded-full blur-[128px]" />
        </div>
      </div>
    </>
  );
}

export default App;
