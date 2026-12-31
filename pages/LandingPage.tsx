import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import SEOHead from '../components/SEOHead';
import QuoteForm from '../components/QuoteForm';
import FAQSection from '../components/FAQSection';
import EthicsNote from '../components/EthicsNote';
import RichText from '../components/RichText';
import NotFoundPage from '../components/NotFoundPage';
import { getLandingPage } from '../data/landing';
import { siteLinkGroups } from '../data/siteLinks';
import { catalogueFor, examLabel, initialCatalogue, money, priceFor } from '../data/vouchers';

const BASE_URL = 'https://cloudopsdesk.in';
const labelFor = (path: string) =>
  siteLinkGroups.flatMap((g) => g.links).find((l) => l.path === path)?.label ?? path;
const WHATSAPP = 'https://wa.me/919509100704';

// Renders any page defined in data/landing/*. Unknown paths fall through to the 404 page.
const LandingPage: React.FC = () => {
  const { pathname } = useLocation();
  const page = getLandingPage(pathname.replace(/\/$/, '') || '/');
  if (!page) return <NotFoundPage />;

  const hub = siteLinkGroups.find((g) => g.links.some((l) => l.path === page.path));
  // Certification pages link to the matching exam voucher page (data embedded at build time; same on server and client).
  const vouchers = page.cluster === 'certification' ? catalogueFor(page.path, initialCatalogue()).vouchers : [];
  // Technology job-support pages link to the hub once in their text. Pages whose copy already
  // links to it keep that link; the rest get one sentence under the intro.
  const linksToHubInText =
    page.cluster === 'job-support'
      ? [...page.intro, ...page.sections.flatMap((s) => [...(s.paragraphs ?? []), ...(s.bullets ?? []), ...(s.steps ?? [])])]
        .some((t) => t.includes('](/job-support)'))
      : undefined;
  const schema =
    page.schema.type === 'Course'
      ? {
        '@context': 'https://schema.org',
        '@type': 'Course',
        name: page.schema.name,
        description: page.description,
        url: `${BASE_URL}${page.path}`,
        provider: { '@type': 'Organization', name: 'CloudOpsDesk', sameAs: BASE_URL },
        inLanguage: 'en',
      }
      : {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: page.schema.name,
        serviceType: page.schema.name,
        description: page.description,
        url: `${BASE_URL}${page.path}`,
        provider: { '@type': 'Organization', name: 'CloudOpsDesk', url: BASE_URL },
        areaServed: ['IN', 'US', 'GB', 'CA', 'AU'],
        availableChannel: { '@type': 'ServiceChannel', serviceUrl: WHATSAPP },
      };

  return (
    <>
      <SEOHead
        title={page.title}
        description={page.description}
        canonical={page.path}
        schema={schema}
        parents={hub && hub.hub !== page.path ? [{ name: labelFor(hub.hub), path: hub.hub }] : []}
      />
      <section className="pt-28 sm:pt-32 pb-12 px-4 max-w-5xl mx-auto">
        {hub && hub.hub !== page.path && (
          <nav aria-label="Breadcrumb" className="text-sm text-slate-500 mb-6">
            <Link to="/" className="hover:text-primary-500">Home</Link> /{' '}
            <Link to={hub.hub} className="hover:text-primary-500">{labelFor(hub.hub)}</Link> /{' '}
            <span className="text-slate-700 dark:text-slate-300">{page.navLabel}</span>
          </nav>
        )}
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tight mb-6">{page.h1}</h1>
        {page.intro.map((t, i) => (
          <p key={i} className="text-lg text-slate-600 dark:text-slate-300 leading-relaxed mb-4 max-w-3xl">
            <RichText text={t} />
          </p>
        ))}
        {linksToHubInText === false && (
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4 max-w-3xl">
            {page.navLabel} is part of our{' '}
            <Link to="/job-support" className="text-primary-700 dark:text-primary-400 font-semibold underline underline-offset-2">online job support</Link>{' '}
            service, which covers cloud, DevOps, development, data, testing and enterprise platforms.
          </p>
        )}
        <div className="flex flex-wrap gap-2 my-6">
          {page.highlights.map((h) => (
            <span key={h} className="inline-flex items-center gap-1.5 bg-sky-100 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300 px-3 py-1 rounded-full text-sm font-medium">
              <CheckCircle2 className="w-4 h-4" /> {h}
            </span>
          ))}
        </div>
        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 mb-12">
          <a href={`${WHATSAPP}?text=${encodeURIComponent(`Hi CloudOpsDesk, I'm interested in ${page.navLabel}.`)}`} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary-700 text-white rounded-xl font-bold hover:bg-primary-800 transition-colors">
            Talk to an expert on WhatsApp <ArrowRight className="w-4 h-4" />
          </a>
          <a href="#quote" className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-primary-500 transition-colors">
            Request a free consultation
          </a>
        </div>

        {vouchers.map((v) => {
          const p = priceFor(v, 'INR');
          return (
            <div key={v.slug} className="mb-8 flex flex-col sm:flex-row sm:items-center gap-4 justify-between rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-900/20 p-5 sm:p-6">
              <div>
                <p className="text-sm font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">Exam voucher</p>
                <p className="mt-1 text-lg font-black text-slate-900 dark:text-white">Book the {examLabel(v)} exam with a discounted voucher</p>
                {p && (
                  <p className="mt-1 text-slate-700 dark:text-slate-300">
                    {money(p.selling, 'INR')}
                    {p.original != null && p.original > p.selling && <> <s className="text-slate-500">{money(p.original, 'INR')}</s></>}
                    {p.discountPct ? ` · save ${p.discountPct}%` : ''} · price confirmed on WhatsApp before you pay
                  </p>
                )}
              </div>
              <Link to={`/vouchers/${v.slug}`} className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold transition-colors">
                View {v.examCode || 'exam'} voucher <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          );
        })}

        {page.sections.map((s) => (
          <div key={s.heading} className="bg-white dark:bg-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm mb-6">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">{s.heading}</h2>
            {s.paragraphs?.map((t, i) => (
              <p key={i} className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4 last:mb-0"><RichText text={t} /></p>
            ))}
            {s.bullets && (
              <ul className="list-disc pl-5 space-y-2 text-slate-600 dark:text-slate-300 leading-relaxed mt-2">
                {s.bullets.map((t, i) => <li key={i}><RichText text={t} /></li>)}
              </ul>
            )}
            {s.steps && (
              <ol className="list-decimal pl-5 space-y-2 text-slate-600 dark:text-slate-300 leading-relaxed mt-2">
                {s.steps.map((t, i) => <li key={i}><RichText text={t} /></li>)}
              </ol>
            )}
          </div>
        ))}

        <div className="mt-12">
          <FAQSection faqs={page.faqs} />
        </div>

        {page.path.endsWith('job-support') && <EthicsNote />}

        <div className="mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Related services</h2>
          <div className="flex flex-wrap gap-3">
            {(page.cluster !== 'job-support' && !page.related.includes('/job-support')
              ? [...page.related, '/job-support']
              : page.related
            ).map((p) => (
              <Link key={p} to={p} className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">
                {labelFor(p)}
              </Link>
            ))}
          </div>
        </div>
      </section>
      <QuoteForm />
    </>
  );
};

export default LandingPage;
