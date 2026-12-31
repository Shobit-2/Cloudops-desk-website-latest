import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BadgeCheck, CalendarCheck, ClipboardList, Filter, GraduationCap, Headphones, MessageSquareText, Search, ShieldCheck, Sparkles, Ticket, X } from 'lucide-react';
import SEOHead from '../components/SEOHead';
import FAQSection from '../components/FAQSection';
import { type Availability, type Catalogue, type Currency, type Voucher, AVAILABILITY_LABEL, DISCLAIMER, SERVICE_LABEL, priceFor, useLiveCatalogue, whatsappUrl } from '../data/vouchers';
import { CurrencyToggle, VoucherCard, WhatsAppIcon, useCurrency } from '../components/vouchers/VoucherUI';
import { EnquiryProvider, useEnquiry } from '../components/vouchers/Enquiry';

const PAGE = 24;
const SORTS = { discount: 'Highest discount', price_asc: 'Lowest price', price_desc: 'Highest price', popular: 'Most popular', recent: 'Recently added', name: 'Alphabetical' } as const;
type Sort = keyof typeof SORTS;
interface Filters { q: string; category: string; provider: string; sort: Sort; min: string; max: string; discount: string; availability: string; has: string; page: number }
const DEFAULTS: Filters = { q: '', category: '', provider: '', sort: 'popular', min: '', max: '', discount: '', availability: '', has: '', page: 1 };

// Filters live in the query string (/vouchers?provider=aws&sort=discount) so links can be shared. Every variant has the
// same canonical (/vouchers), so filter combinations never become separate pages in search engines.
function readFilters(search: string): Filters {
  const q = new URLSearchParams(search);
  const f = { ...DEFAULTS };
  for (const k of Object.keys(DEFAULTS) as (keyof Filters)[]) { const v = q.get(k); if (v != null) (f as unknown as Record<string, unknown>)[k] = k === 'page' ? Math.max(1, Number(v) || 1) : v.slice(0, 80); }
  if (!(f.sort in SORTS)) f.sort = 'popular';
  return f;
}
function writeFilters(f: Filters) {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(f)) if (v !== DEFAULTS[k as keyof Filters] && v !== '') q.set(k, String(v));
  const s = q.toString();
  window.history.replaceState(window.history.state, '', `/vouchers${s ? `?${s}` : ''}`);
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
function matches(v: Voucher, q: string) {
  if (!q) return true;
  const hay = norm([v.name, v.examCode, v.provider.name, v.category?.name, v.shortDescription].filter(Boolean).join(' '));
  return norm(q).split(' ').every((w) => hay.includes(w) || hay.replace(/ /g, '').includes(w));
}

function apply(vs: Voucher[], f: Filters, currency: Currency) {
  const price = (v: Voucher) => priceFor(v, currency);
  const min = f.min ? Number(f.min) : null, max = f.max ? Number(f.max) : null;
  const list = vs.filter((v) => matches(v, f.q)
    && (!f.category || v.category?.slug === f.category)
    && (!f.provider || v.provider.slug === f.provider)
    && (!f.availability || v.availability === f.availability)
    && (!f.has || v.prices.some((p) => p.currency === f.has))
    && (!f.discount || (price(v)?.discountPct ?? 0) >= Number(f.discount))
    && (min == null || (price(v)?.currency === currency && price(v)!.selling >= min))
    && (max == null || (price(v)?.currency === currency && price(v)!.selling <= max)));
  const byName = (a: Voucher, b: Voucher) => a.name.localeCompare(b.name);
  const sel = (v: Voucher) => { const p = price(v); return p && p.currency === currency ? p.selling : null; };
  const nullsLast = (a: number | null, b: number | null, dir: 1 | -1) => (a == null && b == null ? 0 : a == null ? 1 : b == null ? -1 : (a - b) * dir);
  const sorters: Record<Sort, (a: Voucher, b: Voucher) => number> = {
    discount: (a, b) => (price(b)?.discountPct ?? -1) - (price(a)?.discountPct ?? -1) || byName(a, b),
    price_asc: (a, b) => nullsLast(sel(a), sel(b), 1) || byName(a, b),
    price_desc: (a, b) => nullsLast(sel(a), sel(b), -1) || byName(a, b),
    popular: (a, b) => (a.popularRank ?? 1e9) - (b.popularRank ?? 1e9) || Number(b.featured) - Number(a.featured) || byName(a, b),
    recent: (a, b) => b.createdAt.localeCompare(a.createdAt) || byName(a, b),
    name: byName,
  };
  return list.sort(sorters[f.sort]);
}

const FAQS = [
  { question: 'How do I buy an exam voucher from CloudOpsDesk?', answer: 'Choose a certification and send an enquiry (or message us on WhatsApp). Our team confirms the current price, availability and regional terms with you on WhatsApp or by phone. Payment is arranged directly with our team; there is no online checkout on this website.' },
  { question: 'Are the prices shown final?', answer: DISCLAIMER },
  { question: 'How is the voucher delivered?', answer: 'After payment, the voucher is delivered once our supplier confirms it, usually by email or WhatsApp. Each voucher page shows the expected delivery timeline where we have one. We also guide you through redeeming the voucher and booking the exam.' },
  { question: 'Can I use the voucher in any country?', answer: 'Not always. Some vouchers are limited to a country or region. Each voucher shows the applicable region where known, and we confirm it with you before you pay.' },
  { question: 'What about refunds?', answer: 'Refund and cancellation conditions depend on the voucher and the certification provider. They are listed on the voucher page where available and confirmed with you before payment.' },
  { question: 'Do you help with exam preparation too?', answer: 'Yes. You can add preparation support: a study plan, mentor sessions, hands-on labs, mock exams and doubt clearing. We do not promise exam results, and all help follows the certification providers\' exam rules: no proxy exams and no leaked exam questions.' },
  { question: 'Is CloudOpsDesk an official partner of these certification providers?', answer: 'Not unless a voucher page says so. Certification names and logos belong to their owners, and listing them here does not imply a partnership. We confirm the voucher source, validity and terms with you before you pay.' },
];

const STEPS = [
  { icon: Search, title: 'Pick your certification', text: 'Search by name, exam code or provider and compare the prices shown.' },
  { icon: MessageSquareText, title: 'Send an enquiry', text: 'Use Get Best Price or WhatsApp. It takes under a minute.' },
  { icon: Headphones, title: 'We confirm the price', text: 'Our team checks availability and region and shares the final quote on WhatsApp or phone.' },
  { icon: Ticket, title: 'Receive your voucher', text: 'Pay our team directly. The voucher is delivered after supplier confirmation, with booking help.' },
];

function Marketplace({ catalogue, currency, setCurrency }: { catalogue: Catalogue; currency: Currency; setCurrency: (c: Currency) => void }) {
  const location = useLocation();
  const { open } = useEnquiry();
  // Start from the defaults (what the prerendered HTML shows), then apply the query string after hydration.
  const [f, setF] = useState<Filters>(DEFAULTS);
  const [showFilters, setShowFilters] = useState(false);
  useEffect(() => { setF(readFilters(location.search)); }, [location.search]);
  const update = (patch: Partial<Filters>) => { const next = { ...f, page: 1, ...patch }; setF(next); writeFilters(next); };
  const { vouchers, categories, providers, packages, settings } = catalogue;
  const results = useMemo(() => apply(vouchers, f, currency), [vouchers, f, currency]);
  const shown = results.slice(0, f.page * PAGE);
  const featured = useMemo(() => vouchers.filter((v) => v.featured).slice(0, 6), [vouchers]);
  const filtered = JSON.stringify({ ...f, sort: DEFAULTS.sort, page: 1 }) !== JSON.stringify({ ...DEFAULTS, sort: DEFAULTS.sort });
  const catCount = (slug: string) => vouchers.filter((v) => v.category?.slug === slug).length;
  const usedProviders = providers.filter((p) => vouchers.some((v) => v.provider.slug === p.slug));
  const maxDiscount = Math.max(0, ...vouchers.map((v) => Math.max(0, ...v.prices.map((p) => p.discountPct ?? 0))));
  const select = 'rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-4 focus:ring-sky-500/15';

  return (
    <>
      {/* Hero */}
      <section className="relative pt-28 sm:pt-32 pb-10 px-4 overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(14,165,233,0.18),transparent_60%)]" aria-hidden="true" />
        <div className="max-w-6xl mx-auto">
          <nav aria-label="Breadcrumb" className="mb-5 text-sm text-slate-500"><Link to="/" className="hover:text-sky-700">Home</Link> <span aria-hidden="true">›</span> <span className="text-slate-700 dark:text-slate-300">Vouchers</span></nav>
          <span className="inline-flex items-center gap-2 rounded-full border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-900/30 px-3 py-1 text-xs font-black uppercase tracking-widest text-sky-800 dark:text-sky-300">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />Certification exam vouchers
          </span>
          <h1 className="mt-4 text-4xl sm:text-5xl md:text-6xl font-black tracking-tight text-slate-900 dark:text-white">
            Get Certified. <span className="bg-gradient-to-r from-sky-600 to-indigo-600 bg-clip-text text-transparent">Save More.</span>
            <span className="block mt-2 text-xl sm:text-2xl md:text-3xl font-black text-slate-700 dark:text-slate-300">Discounted IT Certification Exam Vouchers</span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-slate-600 dark:text-slate-300">
            Explore discounted IT certification exam vouchers from leading technology providers. Get competitive pricing and expert certification support from CloudOpsDesk.
          </p>
          <div className="mt-7 flex flex-col sm:flex-row gap-3 max-w-3xl">
            <label className="relative flex-1">
              <span className="sr-only">Search certifications</span>
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" aria-hidden="true" />
              <input type="search" value={f.q} onChange={(e) => update({ q: e.target.value })} placeholder="Search certification, exam code, provider"
                className="w-full rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 pl-12 pr-4 py-4 text-base text-slate-900 dark:text-white shadow-lg shadow-slate-900/5 focus:outline-none focus:ring-4 focus:ring-sky-500/20" />
            </label>
            <button type="button" onClick={() => open({ source: '/vouchers (hero)' })} className="rounded-2xl bg-sky-700 hover:bg-sky-800 px-6 py-4 font-black text-white shadow-lg shadow-sky-700/20">Request a Callback</button>
          </div>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-slate-600 dark:text-slate-400">
            {vouchers.length > 0 && <span className="inline-flex items-center gap-1.5"><Ticket className="w-4 h-4 text-sky-600" aria-hidden="true" />{vouchers.length} certification voucher{vouchers.length === 1 ? '' : 's'}</span>}
            {maxDiscount > 0 && <span className="inline-flex items-center gap-1.5"><BadgeCheck className="w-4 h-4 text-emerald-600" aria-hidden="true" />Discounts up to {maxDiscount}% on listed prices</span>}
            <span className="inline-flex items-center gap-1.5"><WhatsAppIcon className="w-4 h-4 text-green-600" />Price confirmed on WhatsApp before you pay</span>
          </div>
        </div>
      </section>

      {/* Categories */}
      {categories.some((c) => catCount(c.slug)) && (
        <section className="px-4 pb-6" aria-label="Certification categories">
          <div className="max-w-6xl mx-auto flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
            <button type="button" onClick={() => update({ category: '' })} aria-pressed={!f.category}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm font-bold transition-colors ${!f.category ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900' : 'border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-sky-400'}`}>All</button>
            {categories.filter((c) => catCount(c.slug)).map((c) => (
              <button key={c.slug} type="button" onClick={() => update({ category: f.category === c.slug ? '' : c.slug })} aria-pressed={f.category === c.slug}
                className={`shrink-0 rounded-full border px-4 py-2 text-sm font-bold transition-colors ${f.category === c.slug ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900' : 'border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-sky-400'}`}>
                {c.name} <span className="opacity-60">{catCount(c.slug)}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Featured (unfiltered view only) */}
      {!filtered && featured.length > 0 && (
        <section className="px-4 pb-8" aria-labelledby="featured-h">
          <div className="max-w-6xl mx-auto">
            <h2 id="featured-h" className="text-2xl font-black text-slate-900 dark:text-white mb-4">Featured vouchers</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{featured.map((v) => <VoucherCard key={v.slug} v={v} currency={currency} whatsapp={settings.whatsapp} source="/vouchers (featured)" />)}</div>
          </div>
        </section>
      )}

      {/* Catalogue */}
      <section className="px-4 pb-16" aria-labelledby="all-h">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <h2 id="all-h" className="text-2xl font-black text-slate-900 dark:text-white mr-auto">{filtered ? `${results.length} matching voucher${results.length === 1 ? '' : 's'}` : 'All certification vouchers'}</h2>
            <CurrencyToggle value={currency} onChange={setCurrency} />
            <label className="sr-only" htmlFor="v-sort">Sort by</label>
            <select id="v-sort" className={select} value={f.sort} onChange={(e) => update({ sort: e.target.value as Sort })}>{Object.entries(SORTS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
            <button type="button" onClick={() => setShowFilters(!showFilters)} aria-expanded={showFilters} aria-controls="v-filters" className={`${select} inline-flex items-center gap-2 lg:hidden`}><Filter className="w-4 h-4" aria-hidden="true" />Filters</button>
          </div>
          <div className="grid lg:grid-cols-[240px_1fr] gap-6">
            <aside id="v-filters" className={`${showFilters ? 'block' : 'hidden'} lg:block space-y-4 rounded-3xl border border-slate-200 dark:border-white/10 bg-white/70 dark:bg-slate-900/60 p-5 h-fit`}>
              <div>
                <label htmlFor="v-provider" className="text-xs font-black uppercase tracking-wider text-slate-500">Provider</label>
                <select id="v-provider" className={`${select} w-full mt-1`} value={f.provider} onChange={(e) => update({ provider: e.target.value })}>
                  <option value="">All providers</option>{usedProviders.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}</select>
              </div>
              <div>
                <label htmlFor="v-cat" className="text-xs font-black uppercase tracking-wider text-slate-500">Category</label>
                <select id="v-cat" className={`${select} w-full mt-1`} value={f.category} onChange={(e) => update({ category: e.target.value })}>
                  <option value="">All categories</option>{categories.filter((c) => catCount(c.slug)).map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select>
              </div>
              <fieldset>
                <legend className="text-xs font-black uppercase tracking-wider text-slate-500">Price ({currency === 'INR' ? '₹' : '$'})</legend>
                <div className="mt-1 flex gap-2">
                  <input aria-label="Minimum price" inputMode="numeric" placeholder="Min" className={`${select} w-full`} value={f.min} onChange={(e) => update({ min: e.target.value.replace(/[^\d.]/g, '') })} />
                  <input aria-label="Maximum price" inputMode="numeric" placeholder="Max" className={`${select} w-full`} value={f.max} onChange={(e) => update({ max: e.target.value.replace(/[^\d.]/g, '') })} />
                </div>
              </fieldset>
              <div>
                <label htmlFor="v-disc" className="text-xs font-black uppercase tracking-wider text-slate-500">Discount</label>
                <select id="v-disc" className={`${select} w-full mt-1`} value={f.discount} onChange={(e) => update({ discount: e.target.value })}>
                  <option value="">Any</option>{[10, 20, 30, 40].map((d) => <option key={d} value={d}>{d}% or more</option>)}</select>
              </div>
              <div>
                <label htmlFor="v-av" className="text-xs font-black uppercase tracking-wider text-slate-500">Availability</label>
                <select id="v-av" className={`${select} w-full mt-1`} value={f.availability} onChange={(e) => update({ availability: e.target.value })}>
                  <option value="">Any</option>{(Object.keys(AVAILABILITY_LABEL) as Availability[]).map((a) => <option key={a} value={a}>{AVAILABILITY_LABEL[a]}</option>)}</select>
              </div>
              <div>
                <label htmlFor="v-cur" className="text-xs font-black uppercase tracking-wider text-slate-500">Priced in</label>
                <select id="v-cur" className={`${select} w-full mt-1`} value={f.has} onChange={(e) => update({ has: e.target.value })}>
                  <option value="">Any currency</option><option value="INR">INR</option><option value="USD">USD</option></select>
              </div>
              {filtered && <button type="button" onClick={() => update({ ...DEFAULTS, sort: f.sort })} className="inline-flex items-center gap-1 text-sm font-bold text-sky-700 dark:text-sky-400"><X className="w-4 h-4" aria-hidden="true" />Clear filters</button>}
            </aside>
            <div>
              {shown.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-slate-300 dark:border-white/15 p-10 text-center">
                  <p className="text-lg font-black text-slate-900 dark:text-white">{vouchers.length ? 'No voucher matches these filters.' : 'Our voucher catalogue is being updated.'}</p>
                  <p className="mt-2 text-slate-600 dark:text-slate-400">Tell us which certification you are taking and we will check the best price for you.</p>
                  <div className="mt-5 flex flex-wrap justify-center gap-3">
                    <button type="button" onClick={() => open({ source: '/vouchers (no results)' })} className="rounded-full bg-sky-700 hover:bg-sky-800 px-6 py-3 font-black text-white">Get Best Price</button>
                    <a href={whatsappUrl(settings.whatsapp, { note: f.q ? `I am looking for a voucher for: ${f.q}.` : undefined })} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-green-700 hover:bg-green-800 px-6 py-3 font-black text-white"><WhatsAppIcon />WhatsApp us</a>
                  </div>
                </div>
              ) : (
                <>
                  <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{shown.map((v) => <VoucherCard key={v.slug} v={v} currency={currency} whatsapp={settings.whatsapp} source="/vouchers" />)}</div>
                  {shown.length < results.length && (
                    <div className="mt-8 text-center">
                      <button type="button" onClick={() => update({ page: f.page + 1 })} className="rounded-full border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 px-6 py-3 font-black text-slate-800 dark:text-white hover:border-sky-400">
                        Show more ({results.length - shown.length} left)
                      </button>
                    </div>
                  )}
                </>
              )}
              <p className="mt-6 text-xs text-slate-500 dark:text-slate-400">{DISCLAIMER}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Certification support */}
      <section id="certification-support" className="px-4 py-16 bg-gradient-to-b from-slate-100/80 to-transparent dark:from-white/[0.03]" aria-labelledby="support-h">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-3xl">
            <span className="text-xs font-black uppercase tracking-widest text-sky-700 dark:text-sky-400">Certification support</span>
            <h2 id="support-h" className="mt-2 text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">More than a voucher: help until exam day</h2>
            <p className="mt-3 text-slate-600 dark:text-slate-300">Add preparation and booking support to your voucher, or ask for preparation on its own. Mentors work from the official exam guide. We never promise results, and every session follows the certification provider's exam rules.</p>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {packages.map((p) => (
              <div key={p.slug} className="flex flex-col rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 p-6 shadow-sm">
                <h3 className="text-lg font-black text-slate-900 dark:text-white">{p.name}</h3>
                {p.summary && <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{p.summary}</p>}
                <ul className="mt-4 space-y-2 text-sm text-slate-700 dark:text-slate-300">
                  {p.inclusions.map((i) => <li key={i} className="flex gap-2"><BadgeCheck className="w-4 h-4 mt-0.5 shrink-0 text-emerald-600" aria-hidden="true" />{i}</li>)}
                </ul>
                {p.priceNote && <p className="mt-4 text-sm font-bold text-slate-900 dark:text-white">{p.priceNote}</p>}
                <button type="button" onClick={() => open({ service: p.service, source: `/vouchers (${p.slug})` })} className="mt-auto pt-5 text-left">
                  <span className="inline-flex rounded-full border border-sky-600/30 bg-sky-50 dark:bg-sky-900/30 px-5 py-2.5 text-sm font-black text-sky-800 dark:text-sky-300 hover:bg-sky-100">Enquire Now</span>
                </button>
              </div>
            ))}
          </div>
          <p className="mt-6 text-sm text-slate-600 dark:text-slate-400">Want a study plan first? See our <Link to="/certification-guidance" className="font-bold text-sky-700 dark:text-sky-400 underline underline-offset-2">certification guidance</Link> and <Link to="/training" className="font-bold text-sky-700 dark:text-sky-400 underline underline-offset-2">training programs</Link>.</p>
        </div>
      </section>

      {/* How it works */}
      <section className="px-4 py-16" aria-labelledby="how-h">
        <div className="max-w-6xl mx-auto">
          <h2 id="how-h" className="text-3xl font-black text-slate-900 dark:text-white">How it works</h2>
          <ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 p-6">
                <span className="absolute right-5 top-4 text-4xl font-black text-slate-100 dark:text-white/5" aria-hidden="true">{i + 1}</span>
                <s.icon className="w-8 h-8 text-sky-600" aria-hidden="true" />
                <h3 className="mt-4 font-black text-slate-900 dark:text-white">{s.title}</h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Why CloudOpsDesk */}
      <section className="px-4 pb-16" aria-labelledby="why-h">
        <div className="max-w-6xl mx-auto rounded-[2rem] bg-slate-900 dark:bg-white/5 text-white p-8 sm:p-12">
          <h2 id="why-h" className="text-3xl font-black">Why get your voucher through CloudOpsDesk</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: ClipboardList, t: 'Prices up front', d: 'The listed price and saving are shown before you enquire. We confirm the final quote before you pay.' },
              { icon: ShieldCheck, t: 'No online payment risk', d: 'Nothing to pay on the website. You deal directly with our team on WhatsApp or phone.' },
              { icon: GraduationCap, t: 'Preparation on hand', d: 'Mentors with 8+ years of experience for study plans, labs and mock exams, if you want them.' },
              { icon: CalendarCheck, t: 'Booking help', d: 'We guide you through redeeming the voucher and scheduling your exam, in IST, US and UK hours.' },
            ].map((x) => (
              <div key={x.t}><x.icon className="w-7 h-7 text-sky-400" aria-hidden="true" /><h3 className="mt-3 font-black">{x.t}</h3><p className="mt-1 text-sm text-slate-300">{x.d}</p></div>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap gap-3">
            <button type="button" onClick={() => open({ source: '/vouchers (why)' })} className="rounded-full bg-white text-slate-900 px-6 py-3 font-black hover:bg-sky-50">Get Best Price</button>
            <a href={whatsappUrl(settings.whatsapp)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-green-600 hover:bg-green-700 px-6 py-3 font-black text-white"><WhatsAppIcon />Enquire on WhatsApp</a>
          </div>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-6 pb-10"><FAQSection faqs={FAQS} heading="Exam voucher FAQs" /></div>
      <p className="max-w-4xl mx-auto px-6 pb-16 text-xs text-slate-500 dark:text-slate-400">Certification names, exam codes and trademarks belong to their respective owners. Services: {Object.values(SERVICE_LABEL).join(', ')}.</p>
    </>
  );
}

const VouchersPage: React.FC = () => {
  const { catalogue } = useLiveCatalogue();
  const [currency, setCurrency] = useCurrency();
  const hasVouchers = catalogue.vouchers.length > 0;
  const schema = hasVouchers ? {
    '@context': 'https://schema.org', '@type': 'ItemList', name: 'IT certification exam vouchers',
    itemListElement: catalogue.vouchers.slice(0, 50).map((v, i) => ({ '@type': 'ListItem', position: i + 1, url: `https://cloudopsdesk.in/vouchers/${v.slug}`, name: v.name })),
  } : undefined;
  return (
    <EnquiryProvider catalogue={catalogue} currency={currency}>
      <SEOHead
        title="IT Certification Exam Vouchers at Discounted Prices"
        description="Discounted exam vouchers for AWS, Azure, Google Cloud, Kubernetes, CompTIA and more. Compare prices, enquire in a minute and get booking and prep support."
        canonical="/vouchers"
        pageType="CollectionPage"
        schema={schema}
        // An empty catalogue is not worth indexing; the page goes to search engines once vouchers are listed.
        noindex={!hasVouchers}
      />
      <Marketplace catalogue={catalogue} currency={currency} setCurrency={setCurrency} />
    </EnquiryProvider>
  );
};

export default VouchersPage;
