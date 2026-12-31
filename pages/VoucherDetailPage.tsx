import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { BadgeCheck, CalendarClock, ExternalLink, Globe2, Loader2, PackageCheck, PhoneCall, ShieldCheck, Tag, Timer } from 'lucide-react';
import SEOHead from '../components/SEOHead';
import FAQSection from '../components/FAQSection';
import NotFoundPage from '../components/NotFoundPage';
import { siteLinkGroups } from '../data/siteLinks';
import { type Catalogue, type Currency, type Voucher, AVAILABILITY_LABEL, DISCLAIMER, examLabel, isIndexable, money, priceFor, productSchema, useLiveVoucher, voucherDescription, voucherTitle, whatsappUrl } from '../data/vouchers';
import { AvailabilityChip, CurrencyToggle, DiscountBadge, PriceBlock, ProviderBadge, VoucherCard, WhatsAppIcon, useCurrency } from '../components/vouchers/VoucherUI';
import { EnquiryProvider, useEnquiry } from '../components/vouchers/Enquiry';

const BASE = 'https://cloudopsdesk.in';

// Our own preparation page for this certification, if there is one (matched on exam code or all words of its name).
const STOP = new Set(['certification', 'training', 'the', 'and', 'of', 'kubernetes']);
const words = (s: string) => s.toLowerCase().replace(/[^a-z0-9-]+/g, ' ').split(' ').filter((w) => w && !STOP.has(w));
function prepPage(v: Voucher) {
  const name = new Set(words(`${v.name} ${v.examCode || ''}`));
  const certs = (siteLinkGroups.find((g) => g.hub === '/certification-guidance')?.links || []).filter((l) => !['/certification-guidance', '/vouchers'].includes(l.path));
  return certs.find((l) => (v.examCode && l.label.toUpperCase().includes(v.examCode.toUpperCase())) || words(l.label).every((w) => name.has(w))) || null;
}

const paras = (t?: string | null) => (t || '').split(/\n{2,}|\r?\n/).map((s) => s.trim()).filter(Boolean);

function faqsFor(v: Voucher, currency: Currency) {
  const p = priceFor(v, currency);
  const label = examLabel(v);
  return [
    { question: `What is the price of the ${label} exam voucher?`, answer: p ? `The listed CloudOpsDesk price is ${money(p.selling, p.currency)}${p.original != null && p.original > p.selling ? `, against an original price of ${money(p.original, p.currency)}` : ''}. ${DISCLAIMER}` : `Send an enquiry or message us on WhatsApp and we will share the current price. ${DISCLAIMER}` },
    { question: 'How do I pay and receive the voucher?', answer: 'There is no online payment on this website. After you enquire, our team confirms the price and availability with you on WhatsApp or by phone and shares the payment details. The voucher is delivered after our supplier confirms it' + (v.delivery ? ` (expected: ${v.delivery})` : '') + '.' },
    { question: 'Where can I use this voucher?', answer: v.region ? `Region: ${v.region}. We confirm regional restrictions with you before you pay.` : 'Some vouchers are limited to certain countries. We confirm the applicable region with you before you pay.' },
    { question: 'How long is the voucher valid?', answer: v.validity ? `${v.validity}. Validity is set by the certification provider or supplier and confirmed when the voucher is issued.` : 'Validity is set by the certification provider or supplier. We confirm it with you before you pay.' },
    { question: 'Can you help me prepare for the exam?', answer: 'Yes, optionally: a study plan, mentor sessions, hands-on labs, mock exams and doubt clearing. We do not promise results, and all help follows the provider\'s exam rules.' },
  ];
}

function Detail({ v, catalogue, currency, setCurrency }: { v: Voucher; catalogue: Catalogue; currency: Currency; setCurrency: (c: Currency) => void }) {
  const { open } = useEnquiry();
  const related = catalogue.vouchers.filter((x) => x.slug !== v.slug);
  const prep = prepPage(v);
  const hasBoth = v.prices.length > 1;
  const wa = whatsappUrl(catalogue.settings.whatsapp, { voucher: v, currency });
  const facts: [React.ElementType, string, React.ReactNode][] = [
    [Tag, 'Exam code', v.examCode || '–'],
    [BadgeCheck, 'Provider', v.provider.name],
    [PackageCheck, 'Availability', AVAILABILITY_LABEL[v.availability]],
    [Globe2, 'Country / region', v.region || 'Confirmed on enquiry'],
    [CalendarClock, 'Voucher validity', v.validity || 'Confirmed on enquiry'],
    [Timer, 'Delivery', v.delivery || 'After supplier confirmation'],
  ];
  const sectionH = 'text-2xl font-black text-slate-900 dark:text-white';
  return (
    <>
      <section className="relative pt-28 sm:pt-32 pb-10 px-4">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_left,rgba(14,165,233,0.16),transparent_60%)]" aria-hidden="true" />
        <div className="max-w-6xl mx-auto">
          <nav aria-label="Breadcrumb" className="mb-6 text-sm text-slate-500">
            <Link to="/" className="hover:text-sky-700">Home</Link> <span aria-hidden="true">›</span> <Link to="/vouchers" className="hover:text-sky-700">Vouchers</Link>
            {v.category && <> <span aria-hidden="true">›</span> <Link to={`/vouchers?category=${v.category.slug}`} className="hover:text-sky-700">{v.category.name}</Link></>}
            {' '}<span aria-hidden="true">›</span> <span className="text-slate-700 dark:text-slate-300">{v.name}</span>
          </nav>
          <div className="grid lg:grid-cols-[1fr_380px] gap-8 items-start">
            <div>
              <div className="flex items-center gap-4">
                {v.imageUrl ? <img src={v.imageUrl} alt={`${v.provider.name} ${v.name} exam voucher`} className="w-16 h-16 rounded-xl object-contain bg-white" /> : <ProviderBadge name={v.provider.name} slug={v.provider.slug} size="lg" />}
                <div>
                  <p className="text-sm font-bold uppercase tracking-wider text-slate-500">{v.provider.name}{v.category ? ` · ${v.category.name}` : ''}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    {v.examCode && <span className="rounded-md bg-slate-900 text-white dark:bg-white dark:text-slate-900 px-2.5 py-0.5 font-mono text-sm font-bold">{v.examCode}</span>}
                    <AvailabilityChip v={v} />
                  </div>
                </div>
              </div>
              <h1 className="mt-5 text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-slate-900 dark:text-white">{v.name} Exam Voucher</h1>
              {v.shortDescription && <p className="mt-4 text-lg text-slate-600 dark:text-slate-300 max-w-2xl">{v.shortDescription}</p>}
              <dl className="mt-8 grid sm:grid-cols-2 gap-3">
                {facts.map(([Icon, k, val]) => (
                  <div key={k} className="flex items-start gap-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-white/70 dark:bg-slate-900/60 p-4">
                    <Icon className="w-5 h-5 mt-0.5 text-sky-600 shrink-0" aria-hidden="true" />
                    <div><dt className="text-xs font-black uppercase tracking-wider text-slate-500">{k}</dt><dd className="font-bold text-slate-900 dark:text-white">{val}</dd></div>
                  </div>
                ))}
              </dl>
            </div>

            {/* Price card */}
            <aside className="lg:sticky lg:top-28 rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 p-6 shadow-xl shadow-slate-900/5" aria-label="Price and enquiry">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-bold text-slate-500">CloudOpsDesk price</span>
                {hasBoth && <CurrencyToggle value={currency} onChange={setCurrency} />}
              </div>
              <div className="mt-3 flex items-start justify-between gap-3"><PriceBlock v={v} currency={currency} large /><DiscountBadge v={v} currency={currency} /></div>
              <div className="mt-6 space-y-3">
                <button type="button" onClick={() => open({ voucher: v, source: `/vouchers/${v.slug}` })} className="w-full rounded-full bg-sky-700 hover:bg-sky-800 py-3.5 font-black text-white shadow-lg shadow-sky-700/25">Get Best Price</button>
                <button type="button" onClick={() => open({ voucher: v, source: `/vouchers/${v.slug} (callback)` })} className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-slate-300 dark:border-white/15 py-3 font-black text-slate-800 dark:text-white hover:border-sky-400"><PhoneCall className="w-4 h-4" aria-hidden="true" />Request a Callback</button>
                <a href={wa} target="_blank" rel="noopener noreferrer" className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-green-700 hover:bg-green-800 py-3 font-black text-white"><WhatsAppIcon />Enquire on WhatsApp</a>
              </div>
              <p className="mt-4 flex gap-2 text-xs text-slate-500 dark:text-slate-400"><ShieldCheck className="w-4 h-4 shrink-0 text-emerald-600" aria-hidden="true" />No online payment. We confirm price and availability with you first.</p>
              <p className="mt-3 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">{DISCLAIMER}</p>
            </aside>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 pb-16 grid lg:grid-cols-[1fr_380px] gap-8">
        <div className="space-y-12 min-w-0">
          {paras(v.description).length > 0 && (
            <section aria-labelledby="about-h">
              <h2 id="about-h" className={sectionH}>About the {examLabel(v)} certification</h2>
              <div className="mt-4 space-y-4 text-slate-700 dark:text-slate-300 leading-relaxed">{paras(v.description).map((t, i) => <p key={i}>{t}</p>)}</div>
              {v.officialUrl && <p className="mt-4"><a href={v.officialUrl} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1 font-bold text-sky-700 dark:text-sky-400 underline underline-offset-2">Official {v.provider.name} certification page<ExternalLink className="w-4 h-4" aria-hidden="true" /></a></p>}
            </section>
          )}

          <section aria-labelledby="delivery-h">
            <h2 id="delivery-h" className={sectionH}>How delivery and redemption work</h2>
            <ol className="mt-5 space-y-4">
              {[
                ['Enquire', 'Send an enquiry or WhatsApp message. You get a reference number straight away.'],
                ['Confirm', 'Our team confirms the price, availability, region and validity with you on WhatsApp or phone.'],
                ['Pay our team', 'Payment is arranged directly with our team. Nothing is charged on this website.'],
                ['Receive the voucher', `We deliver the voucher once our supplier confirms it${v.delivery ? ` (expected: ${v.delivery})` : ''}.`],
                ['Redeem and book', `Enter the voucher code when you book the exam with ${v.provider.name}'s exam delivery partner. We can guide you through registration and scheduling.`],
              ].map(([t, d], i) => (
                <li key={t} className="flex gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sky-700 text-sm font-black text-white">{i + 1}</span>
                  <div><h3 className="font-black text-slate-900 dark:text-white">{t}</h3><p className="text-slate-600 dark:text-slate-400">{d}</p></div>
                </li>
              ))}
            </ol>
          </section>

          {(v.terms || v.refund) && (
            <section aria-labelledby="terms-h">
              <h2 id="terms-h" className={sectionH}>Terms, refunds and cancellation</h2>
              {v.terms && <div className="mt-4 space-y-3 text-slate-700 dark:text-slate-300">{paras(v.terms).map((t, i) => <p key={i}>{t}</p>)}</div>}
              {v.refund && <><h3 className="mt-6 font-black text-slate-900 dark:text-white">Refund conditions</h3><div className="mt-2 space-y-3 text-slate-700 dark:text-slate-300">{paras(v.refund).map((t, i) => <p key={i}>{t}</p>)}</div></>}
            </section>
          )}

          <section aria-labelledby="prep-h">
            <h2 id="prep-h" className={sectionH}>Add preparation support</h2>
            <p className="mt-3 text-slate-600 dark:text-slate-400">Optional help alongside your voucher. Mentors work from the official exam guide; no result guarantees, and nothing that breaks exam rules.</p>
            <div className="mt-5 grid sm:grid-cols-2 gap-4">
              {catalogue.packages.map((p) => (
                <div key={p.slug} className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 p-5">
                  <h3 className="font-black text-slate-900 dark:text-white">{p.name}</h3>
                  {p.summary && <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{p.summary}</p>}
                  <ul className="mt-3 space-y-1 text-sm text-slate-700 dark:text-slate-300">{p.inclusions.slice(0, 5).map((i) => <li key={i} className="flex gap-2"><BadgeCheck className="w-4 h-4 mt-0.5 shrink-0 text-emerald-600" aria-hidden="true" />{i}</li>)}</ul>
                  {p.priceNote && <p className="mt-3 text-sm font-bold text-slate-900 dark:text-white">{p.priceNote}</p>}
                  <button type="button" onClick={() => open({ voucher: v, service: p.service, source: `/vouchers/${v.slug} (${p.slug})` })} className="mt-4 text-sm font-black text-sky-700 dark:text-sky-400 hover:underline">Enquire about {p.name} →</button>
                </div>
              ))}
            </div>
            {prep && <p className="mt-5 text-slate-600 dark:text-slate-400">Read our preparation guide: <Link to={prep.path} className="font-bold text-sky-700 dark:text-sky-400 underline underline-offset-2">{prep.label} certification</Link>.</p>}
          </section>

          <FAQSection faqs={faqsFor(v, currency)} heading={`${v.name} voucher FAQs`} />
        </div>
        <div className="hidden lg:block" />
      </div>

      {related.length > 0 && (
        <section className="px-4 pb-20" aria-labelledby="related-h">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-end justify-between gap-4 mb-5">
              <h2 id="related-h" className={sectionH}>Related certification vouchers</h2>
              <Link to="/vouchers" className="text-sm font-black text-sky-700 dark:text-sky-400 hover:underline">All vouchers →</Link>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{related.map((r) => <VoucherCard key={r.slug} v={r} currency={currency} whatsapp={catalogue.settings.whatsapp} source={`/vouchers/${v.slug} (related)`} />)}</div>
          </div>
        </section>
      )}
      <p className="max-w-6xl mx-auto px-4 pb-12 text-xs text-slate-500">{v.provider.name}, {v.name}{v.examCode ? ` and ${v.examCode}` : ''} are names or trademarks of their owner. Listing them does not imply a partnership.</p>
    </>
  );
}

const VoucherDetailPage: React.FC = () => {
  const { slug = '' } = useParams();
  const { catalogue, voucher, all, status } = useLiveVoucher(slug);
  const [currency, setCurrency] = useCurrency();
  if (status === 'missing' || (!voucher && status !== 'loading')) return <NotFoundPage />;
  if (!voucher) return (
    <section className="pt-40 pb-32 text-center" role="status"><Loader2 className="mx-auto w-8 h-8 animate-spin text-sky-600" aria-hidden="true" /><p className="mt-3 text-slate-500">Loading voucher…</p></section>
  );
  const url = `${BASE}/vouchers/${voucher.slug}`;
  return (
    <EnquiryProvider catalogue={catalogue} currency={currency} choices={all || undefined}>
      <SEOHead
        title={voucherTitle(voucher)}
        description={voucherDescription(voucher)}
        canonical={`/vouchers/${voucher.slug}`}
        parents={[{ name: 'Vouchers', path: '/vouchers' }]}
        pageType="ItemPage"
        image={voucher.imageUrl || undefined}
        schema={productSchema(voucher, url) || undefined}
        // Thin pages (no real description yet) are shown to visitors but kept out of search engines.
        noindex={!isIndexable(voucher)}
      />
      <Detail v={voucher} catalogue={catalogue} currency={currency} setCurrency={setCurrency} />
    </EnquiryProvider>
  );
};

export default VoucherDetailPage;
