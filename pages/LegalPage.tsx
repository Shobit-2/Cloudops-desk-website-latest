import React from 'react';
import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';

// Privacy policy and terms as real, linkable pages (previously only a footer modal).
// Wording follows the policy text the business already published; edit here when the policy changes.

const LAST_UPDATED = '8 December 2026';

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <section className="mb-10">
    <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">{title}</h2>
    <div className="space-y-3 text-slate-600 dark:text-slate-300 leading-relaxed">{children}</div>
  </section>
);

const Shell: React.FC<{ h1: string; children: React.ReactNode }> = ({ h1, children }) => (
  <article className="pt-28 sm:pt-32 pb-16 px-4 sm:px-6 max-w-3xl mx-auto">
    <h1 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tight mb-3">{h1}</h1>
    <p className="text-sm text-slate-500 mb-10">Last updated: {LAST_UPDATED}</p>
    {children}
    <p className="text-slate-600 dark:text-slate-300">
      Questions? Email <a className="underline" href="mailto:cloudopsdesk@gmail.com">cloudopsdesk@gmail.com</a> or see our{' '}
      <Link className="underline" to="/contact">contact page</Link>.
    </p>
  </article>
);

export const PrivacyPolicyPage: React.FC = () => (
  <>
    <SEOHead
      title="Privacy Policy: Cookies and Your Data | CloudOpsDesk"
      description="How CloudOpsDesk collects, uses and protects your information, which cookies the site uses with your consent, and how to request deletion of your data."
      canonical="/privacy-policy"
    />
    <Shell h1="Privacy Policy">
      <Section title="What we collect">
        <p>When you contact us (WhatsApp, email or the enquiry form), we receive the details you choose to share: usually your name, phone number or email address, and a description of what you need help with.</p>
        <p>The quote form on the home page does not store anything on our servers. It opens WhatsApp with your message pre-filled, and nothing is sent until you press send in WhatsApp.</p>
        <p>The exam voucher enquiry form (on /vouchers pages) is different: when you submit it, we store your name, phone number, optional email, the certification and service you chose, the page you sent it from, and the time you gave consent, so our team can contact you about voucher pricing and certification support. We also keep a one-way hash of your network address, used only to limit spam; we do not store the address itself. These records are kept only for following up your enquiry and are never sold. To have them deleted, contact us using the details below. There is no online payment on this website.</p>
      </Section>
      <Section title="How we use it">
        <p>Personal information is used only to respond to your enquiry and deliver the services you ask for.</p>
        <p>We do not sell, rent or share your personal data with third parties for their own purposes.</p>
        <p>Communications between you and CloudOpsDesk are kept confidential.</p>
      </Section>
      <Section title="Cookies and analytics">
        <p>With your consent, we use Google Analytics and the Meta Pixel to understand how the site is used and to measure our ads. Until you accept, neither script is loaded and nothing is sent to Google or Meta. If you decline, they stay off.</p>
        <p>You can change your choice at any time using <strong>Cookie settings</strong> in the site footer.</p>
      </Section>
      <Section title="Services we rely on">
        <p>The website is hosted on Vercel. Conversations happen over WhatsApp (Meta) or email (Google). Their own privacy policies apply to data processed on their platforms.</p>
      </Section>
      <Section title="Your choices">
        <p>You can ask us to delete the information we hold about you at any time by emailing us. We apply reasonable security measures to protect the information we hold.</p>
      </Section>
    </Shell>
  </>
);

export const TermsPage: React.FC = () => (
  <>
    <SEOHead
      title="Terms of Service | CloudOpsDesk"
      description="Terms for using CloudOpsDesk job support, interview preparation, resume and training services, including fees, refunds, acceptable use and responsibilities."
      canonical="/terms"
    />
    <Shell h1="Terms of Service">
      <Section title="Who we are">
        <p>CloudOpsDesk (cloudopsdesk.in) is a remote-first IT career services business based in India, founded in 2025. We work with clients worldwide, in English and Hindi.</p>
        <p>Contact: <a className="underline" href="mailto:cloudopsdesk@gmail.com">cloudopsdesk@gmail.com</a> · WhatsApp <a className="underline" href="https://wa.me/919509100704">+91 95091 00704</a>.</p>
      </Section>
      <Section title="Nature of the services">
        <p>Services are provided on a consultation, mentoring and support basis. Results such as interview outcomes, job offers or certification scores depend on individual effort and circumstances and are not guaranteed.</p>
      </Section>
      <Section title="Fees, refunds and cancellations">
        <p>Fees, schedule and scope are agreed with you before work starts. Prices are quoted in INR, USD or GBP.</p>
        <p>Fees are non-refundable once an engagement has started, unless stated otherwise in writing for your plan.</p>
      </Section>
      <Section title="Acceptable use">
        <p>You agree to provide accurate information and to use our services for lawful purposes only.</p>
        <p>Our support is guidance for your own learning and your own work. We do not impersonate candidates or take interviews or exams on anyone&apos;s behalf.</p>
        <p>CloudOpsDesk may decline or end an engagement if misuse is detected.</p>
      </Section>
      <Section title="Confidentiality and intellectual property">
        <p>We keep what you share with us confidential.</p>
        <p>Intellectual property created during training or support sessions remains with the respective parties as agreed.</p>
        <p>Do not share information your employer forbids you to share. Remove secrets, credentials and personal data before screen sharing.</p>
      </Section>
    </Shell>
  </>
);
