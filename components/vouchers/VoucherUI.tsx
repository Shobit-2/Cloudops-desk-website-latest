import React from 'react';
import { Link } from 'react-router-dom';
import { BadgePercent, Clock, Globe2, MessageCircle } from 'lucide-react';
import { AVAILABILITY_LABEL, type Currency, type Voucher, money, priceFor, priceText } from '../../data/vouchers';
import { EnquireLink } from './Enquiry';

// Provider monogram instead of logos: provider logos are their owners' trademarks.
const HUES = ['from-sky-500 to-indigo-600', 'from-orange-500 to-amber-600', 'from-emerald-500 to-teal-600', 'from-fuchsia-500 to-purple-600', 'from-rose-500 to-red-600', 'from-cyan-500 to-blue-600', 'from-lime-500 to-green-600', 'from-violet-500 to-indigo-700'];
const hue = (s: string) => HUES[[...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % HUES.length];
export const initials = (name: string) => name.replace(/\(.*?\)/g, '').split(/[\s/-]+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

export const ProviderBadge: React.FC<{ name: string; slug: string; size?: 'sm' | 'lg' }> = ({ name, slug, size = 'sm' }) => (
  <span aria-hidden="true" className={`inline-flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${hue(slug)} text-white font-black shadow-sm ${size === 'lg' ? 'w-16 h-16 text-xl' : 'w-11 h-11 text-sm'}`}>
    {initials(name)}
  </span>
);

const AVAIL_STYLE: Record<string, string> = {
  available: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  limited: 'bg-amber-50 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  on_request: 'bg-slate-100 text-slate-700 dark:bg-white/5 dark:text-slate-300 border-slate-200 dark:border-white/10',
  unavailable: 'bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300 border-rose-200 dark:border-rose-800',
};
export const AvailabilityChip: React.FC<{ v: Voucher }> = ({ v }) => (
  <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold ${AVAIL_STYLE[v.availability]}`}>{AVAILABILITY_LABEL[v.availability]}</span>
);

// Original price struck through, selling price, and savings only when the catalogue supports them.
export const PriceBlock: React.FC<{ v: Voucher; currency: Currency; large?: boolean }> = ({ v, currency, large }) => {
  const p = priceFor(v, currency);
  if (!p) return <div className={`${large ? 'text-2xl' : 'text-lg'} font-black text-slate-900 dark:text-white`}>Price on request</div>;
  return (
    <div>
      <div className="flex items-baseline gap-2 flex-wrap">
        <span className={`${large ? 'text-4xl' : 'text-2xl'} font-black text-slate-900 dark:text-white tracking-tight`}>{priceText(p)}</span>
        {p.original != null && p.original > p.selling && <s className="text-slate-500 dark:text-slate-400 font-semibold" aria-label={`Original price ${money(p.original, p.currency)}`}>{money(p.original, p.currency)}</s>}
        {p.currency !== currency && <span className="text-xs text-slate-500">({p.currency} only)</span>}
        {p.approx && <span className="text-xs text-slate-500" title="Estimated from the INR price. Final USD quote confirmed on WhatsApp.">(approx.)</span>}
      </div>
      {p.savings != null && (
        <div className="mt-1 text-sm font-bold text-emerald-700 dark:text-emerald-400">
          You save {priceText(p, p.savings)}{p.discountPct ? ` (${p.discountPct}%)` : ''}
        </div>
      )}
    </div>
  );
};

export const DiscountBadge: React.FC<{ v: Voucher; currency: Currency; className?: string }> = ({ v, currency, className = '' }) => {
  const p = priceFor(v, currency);
  if (!p?.discountPct) return null;
  return <span className={`inline-flex items-center gap-1 rounded-full bg-emerald-600 text-white px-2.5 py-1 text-xs font-black shadow ${className}`}><BadgePercent className="w-3.5 h-3.5" aria-hidden="true" />{p.discountPct}% OFF</span>;
};

export const WhatsAppIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => <MessageCircle className={className} aria-hidden="true" />;

export const VoucherCard: React.FC<{ v: Voucher; currency: Currency }> = ({ v, currency }) => {
  return (
    <article className="group relative flex flex-col rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 p-5 shadow-sm hover:shadow-xl hover:-translate-y-0.5 hover:border-sky-300 dark:hover:border-sky-700 transition-all">
      <DiscountBadge v={v} currency={currency} className="absolute -top-2.5 right-4" />
      <div className="flex items-start gap-3">
        {v.imageUrl
          ? <img src={v.imageUrl} alt={`${v.name} exam voucher`} loading="lazy" className="w-11 h-11 rounded-xl object-contain bg-white" />
          : <ProviderBadge name={v.provider.name} slug={v.provider.slug} />}
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{v.provider.name}{v.category ? ` · ${v.category.name}` : ''}</p>
          <h3 className="mt-0.5 text-base font-black leading-snug text-slate-900 dark:text-white">
            <Link to={`/vouchers/${v.slug}`} className="after:absolute after:inset-0 after:rounded-3xl focus:outline-none focus-visible:underline">{v.name}</Link>
          </h3>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            {v.examCode && <span className="rounded-md bg-slate-100 dark:bg-white/10 px-2 py-0.5 font-mono text-xs font-bold text-slate-700 dark:text-slate-200">{v.examCode}</span>}
            <AvailabilityChip v={v} />
          </div>
        </div>
      </div>
      {v.shortDescription && <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 line-clamp-2">{v.shortDescription}</p>}
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
        <span className="inline-flex items-center gap-1"><Globe2 className="w-3.5 h-3.5" aria-hidden="true" />Worldwide</span>
        {v.delivery && <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" aria-hidden="true" />{v.delivery}</span>}
      </div>
      <div className="mt-auto pt-4"><PriceBlock v={v} currency={currency} /></div>
      <div className="relative z-10 mt-4">
        <EnquireLink voucher={v} label={`Get the best price for ${v.name} on WhatsApp`}
          className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-green-700 hover:bg-green-800 text-white text-sm font-black py-2.5 px-4 shadow-[0_0_18px_rgba(21,128,61,0.25)] transition-colors">
          <WhatsAppIcon className="w-4 h-4" />Get Best Price
        </EnquireLink>
      </div>
    </article>
  );
};

export const CurrencyToggle: React.FC<{ value: Currency; onChange: (c: Currency) => void }> = ({ value, onChange }) => (
  <div role="group" aria-label="Currency" className="inline-flex rounded-full border border-slate-200 dark:border-white/10 bg-white/70 dark:bg-white/5 p-1">
    {(['INR', 'USD'] as Currency[]).map((c) => (
      <button key={c} type="button" aria-pressed={value === c} onClick={() => onChange(c)}
        className={`rounded-full px-3.5 py-2 min-h-[34px] text-xs font-black transition-colors ${value === c ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'}`}>
        {c === 'INR' ? '₹ INR' : '$ USD'}
      </button>
    ))}
  </div>
);

// Currency kept for the visit (and the next one) in localStorage; the server render always uses INR.
// We sell worldwide: with no saved choice, visitors whose browser time zone is outside India see USD first.
const inIndia = () => { try { return /^Asia\/(Kolkata|Calcutta)$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone); } catch { return true; } };
export function useCurrency(): [Currency, (c: Currency) => void] {
  const [c, setC] = React.useState<Currency>('INR');
  React.useEffect(() => {
    let s: string | null = null;
    try { s = localStorage.getItem('cod-currency'); } catch { /* private mode */ }
    if (s === 'USD' || (s !== 'INR' && !inIndia())) setC('USD');
  }, []);
  return [c, (x: Currency) => { setC(x); try { localStorage.setItem('cod-currency', x); } catch { /* private mode */ } }];
}
