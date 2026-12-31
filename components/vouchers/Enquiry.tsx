import React, { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from 'react';
import { CheckCircle2, Loader2, X, Zap } from 'lucide-react';
import { type Catalogue, type Currency, type Service, type Voucher, SERVICE_LABEL, examLabel, sendEnquiry, whatsappUrl } from '../../data/vouchers';
import { WhatsAppIcon } from './VoucherUI';

interface OpenOptions { voucher?: Voucher | null; service?: Service | null; source?: string }
const Ctx = createContext<{ open: (o?: OpenOptions) => void }>({ open: () => {} });
export const useEnquiry = () => useContext(Ctx);

const SEEN_KEY = 'cod-enquiry-popup'; // sessionStorage: the automatic popup shows at most once per visit
const CONSENT = 'I agree to receive exam voucher pricing, certification updates and consultation details on WhatsApp or email.';

// Wraps the voucher pages. popupDelaySeconds > 0 opens the form once per session for first-time visitors after the
// delay; on small screens only after the visitor has scrolled, so it never covers the page they just arrived on.
// choices: vouchers for the certification dropdown (defaults to the page's catalogue).
export const EnquiryProvider: React.FC<{ catalogue: Catalogue; currency: Currency; choices?: Voucher[]; children: React.ReactNode }> = ({ catalogue, currency, choices, children }) => {
  const [state, setState] = useState<OpenOptions | null>(null);
  const open = useCallback((o: OpenOptions = {}) => {
    try { sessionStorage.setItem(SEEN_KEY, '1'); } catch { /* private mode */ }
    setState({ source: typeof location !== 'undefined' ? location.pathname : undefined, ...o });
  }, []);
  const delay = catalogue.settings.popupDelaySeconds;
  useEffect(() => {
    if (!delay) return undefined;
    try { if (sessionStorage.getItem(SEEN_KEY) || localStorage.getItem('cod-enquiry-sent')) return undefined; } catch { return undefined; }
    let onScroll: (() => void) | null = null;
    const show = () => { try { if (sessionStorage.getItem(SEEN_KEY)) return; } catch { /* ignore */ } open({ source: `${location.pathname} (auto)` }); };
    const t = window.setTimeout(() => {
      if (window.innerWidth >= 768 || window.scrollY > 400) show();
      else { onScroll = () => { if (window.scrollY > 400) { window.removeEventListener('scroll', onScroll!); show(); } }; window.addEventListener('scroll', onScroll, { passive: true }); }
    }, delay * 1000);
    return () => { clearTimeout(t); if (onScroll) window.removeEventListener('scroll', onScroll); };
  }, [delay, open]);
  return (
    <Ctx.Provider value={{ open }}>
      {children}
      {state && <EnquiryModal key={JSON.stringify([state.voucher?.slug, state.service])} catalogue={choices ? { ...catalogue, vouchers: choices } : catalogue} currency={currency} opts={state} onClose={() => setState(null)} />}
    </Ctx.Provider>
  );
};

const inputCls = 'w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 px-4 py-3 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-500/15 transition';

const EnquiryModal: React.FC<{ catalogue: Catalogue; currency: Currency; opts: OpenOptions; onClose: () => void }> = ({ catalogue, currency, opts, onClose }) => {
  const id = useId();
  const dialog = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLInputElement>(null);
  const [f, setF] = useState({ name: '', phone: '', email: '', voucher: opts.voucher?.slug || '', other: '', service: (opts.service || '') as Service | '', consent: false, website: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<{ kind: 'idle' | 'sending' | 'done' | 'error'; ref?: string | null; message?: string }>({ kind: 'idle' });
  const voucher = catalogue.vouchers.find((v) => v.slug === f.voucher) || (opts.voucher?.slug === f.voucher ? opts.voucher : null);

  // Focus the first field, close on Escape, keep Tab inside the dialog, lock page scroll, restore focus on close.
  // Runs once per opening (onClose read through a ref), so a re-render never moves focus while typing.
  const closeRef = useRef(onClose); closeRef.current = onClose;
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    first.current?.focus();
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef.current();
      if (e.key === 'Tab' && dialog.current) {
        const els = dialog.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([type=hidden]):not([tabindex="-1"]), select, textarea');
        const a = els[0], b = els[els.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); b.focus(); } else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; before?.focus?.(); };
  }, []);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const val = e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value;
    setF((x) => ({ ...x, [k]: val })); setErrors((x) => ({ ...x, [k]: '' }));
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (f.name.trim().length < 2) e.name = 'Please enter your full name.';
    const digits = f.phone.replace(/\D/g, '');
    if (!/^\+?[\d\s()-]{8,22}$/.test(f.phone.trim()) || digits.length < 10 || digits.length > 15) e.phone = 'Enter a valid mobile / WhatsApp number (add the country code if outside India).';
    if (f.email.trim() && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(f.email.trim())) e.email = 'Enter a valid email address, or leave it empty.';
    if (!f.consent) e.consent = 'Please tick the box so we can contact you.';
    return e;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status.kind === 'sending') return; // no double submit
    const v = validate();
    setErrors(v);
    if (Object.keys(v).length) { (dialog.current?.querySelector(`[name="${Object.keys(v)[0]}"]`) as HTMLElement | null)?.focus(); return; }
    setStatus({ kind: 'sending' });
    try {
      const r = await sendEnquiry({
        name: f.name, phone: f.phone, email: f.email || null, voucher: voucher ? voucher.slug : null,
        certification: voucher ? null : f.voucher === '__other' ? f.other : null, service: f.service || null,
        consent: f.consent, source: opts.source || location.pathname, website: f.website,
      });
      setStatus({ kind: 'done', ref: r.ref });
      try { localStorage.setItem('cod-enquiry-sent', '1'); } catch { /* ignore */ }
      (window as unknown as { trackLead?: (m: string, x?: object) => void }).trackLead?.('enquiry_form', { certification: voucher?.examCode || voucher?.name || f.other || '', service: f.service || '' });
    } catch (x) {
      const err = x as Error & { field?: string };
      if (err.field) { setErrors({ [err.field === 'certification' ? 'voucher' : err.field]: err.message }); setStatus({ kind: 'idle' }); }
      else setStatus({ kind: 'error', message: err.message });
    }
  };

  const err = (k: string) => errors[k] && <p id={`${id}-${k}-err`} className="mt-1 text-xs font-semibold text-rose-600 dark:text-rose-400">{errors[k]}</p>;
  const aria = (k: string) => ({ 'aria-invalid': Boolean(errors[k]) || undefined, 'aria-describedby': errors[k] ? `${id}-${k}-err` : undefined });
  const wa = whatsappUrl(catalogue.settings.whatsapp, { voucher, currency, service: f.service || null, name: f.name.trim() || undefined, ref: status.ref, note: f.other ? `I am interested in a ${f.other} exam voucher.` : undefined });

  return (
    <div className="fixed inset-0 z-[10001] flex items-end sm:items-center justify-center p-0 sm:p-4" role="presentation">
      <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div ref={dialog} role="dialog" aria-modal="true" aria-labelledby={`${id}-title`}
        className="relative w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white dark:bg-slate-900 shadow-2xl border border-slate-200 dark:border-white/10">
        <div className="relative overflow-hidden bg-gradient-to-br from-sky-700 via-sky-800 to-indigo-900 px-6 pt-6 pb-5 text-white">
          <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-white/10 blur-2xl" aria-hidden="true" />
          <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 rounded-full p-2 text-white/80 hover:bg-white/15 hover:text-white"><X className="w-5 h-5" /></button>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-black tracking-widest"><Zap className="w-3.5 h-3.5" aria-hidden="true" />FAST-TRACK YOUR CERTIFICATION</span>
          <h2 id={`${id}-title`} className="mt-3 text-2xl font-black">{status.kind === 'done' ? 'Thank you!' : 'Get Instant Callback'}</h2>
          <p className="mt-1 text-sm text-sky-100">{status.kind === 'done' ? 'We have your enquiry.' : 'Leave your details and our certification advisor will connect shortly.'}</p>
        </div>

        {status.kind === 'done' ? (
          <div className="p-6 text-center">
            <CheckCircle2 className="mx-auto w-14 h-14 text-emerald-500" aria-hidden="true" />
            {status.ref && <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">Your enquiry reference is <b className="font-mono text-slate-900 dark:text-white">{status.ref}</b>.</p>}
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Our team will contact you on WhatsApp or phone to confirm the price and availability. For a faster reply, message us now:</p>
            <a href={wa} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-green-700 hover:bg-green-800 py-3.5 font-black text-white"><WhatsAppIcon />Continue on WhatsApp</a>
            <button type="button" onClick={onClose} className="mt-3 text-sm font-bold text-slate-500 hover:text-slate-800 dark:hover:text-white">Close</button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="p-6 space-y-4">
            <div>
              <label htmlFor={`${id}-name`} className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">Full Name *</label>
              <input ref={first} id={`${id}-name`} name="name" autoComplete="name" className={`${inputCls} mt-1`} value={f.name} onChange={set('name')} maxLength={80} {...aria('name')} />
              {err('name')}
            </div>
            <div>
              <label htmlFor={`${id}-phone`} className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">Mobile / WhatsApp Number *</label>
              <input id={`${id}-phone`} name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="98765 43210 or +44 7700 900123" className={`${inputCls} mt-1`} value={f.phone} onChange={set('phone')} maxLength={22} {...aria('phone')} />
              {err('phone')}
            </div>
            <div>
              <label htmlFor={`${id}-email`} className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">Email Address <span className="normal-case font-semibold">(optional)</span></label>
              <input id={`${id}-email`} name="email" type="email" autoComplete="email" className={`${inputCls} mt-1`} value={f.email} onChange={set('email')} maxLength={254} {...aria('email')} />
              {err('email')}
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor={`${id}-voucher`} className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">Target Certification <span className="normal-case font-semibold">(optional)</span></label>
                <select id={`${id}-voucher`} name="voucher" className={`${inputCls} mt-1`} value={f.voucher} onChange={set('voucher')} {...aria('voucher')}>
                  <option value="">Not sure yet</option>
                  {opts.voucher && !catalogue.vouchers.some((v) => v.slug === opts.voucher!.slug) && <option value={opts.voucher.slug}>{examLabel(opts.voucher)}</option>}
                  {catalogue.vouchers.slice().sort((a, b) => a.name.localeCompare(b.name)).map((v) => <option key={v.slug} value={v.slug}>{examLabel(v)}</option>)}
                  <option value="__other">Other / not listed</option>
                </select>
                {err('voucher')}
              </div>
              <div>
                <label htmlFor={`${id}-service`} className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">Service Needed <span className="normal-case font-semibold">(optional)</span></label>
                <select id={`${id}-service`} name="service" className={`${inputCls} mt-1`} value={f.service} onChange={set('service')}>
                  <option value="">Choose…</option>
                  {(Object.keys(SERVICE_LABEL) as Service[]).map((s) => <option key={s} value={s}>{SERVICE_LABEL[s]}</option>)}
                </select>
              </div>
            </div>
            {f.voucher === '__other' && (
              <input name="other" aria-label="Which certification?" placeholder="Which certification? e.g. CompTIA Security+" className={inputCls} value={f.other} onChange={set('other')} maxLength={160} />
            )}
            {/* Honeypot: hidden from people and screen readers; bots that fill every field are ignored. */}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] w-px h-px opacity-0" value={f.website} onChange={set('website')} />
            <div>
              <label className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300 cursor-pointer">
                <input type="checkbox" name="consent" className="mt-1 w-4 h-4 accent-sky-700" checked={f.consent} onChange={set('consent')} {...aria('consent')} />
                <span>{CONSENT} *</span>
              </label>
              {err('consent')}
            </div>
            {status.kind === 'error' && (
              <div role="alert" className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-900/20 p-3 text-sm text-rose-700 dark:text-rose-300">
                {status.message} <a className="font-bold underline" href={wa} target="_blank" rel="noopener noreferrer">Message us on WhatsApp</a>
              </div>
            )}
            <button type="submit" disabled={status.kind === 'sending'} className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-sky-700 hover:bg-sky-800 disabled:opacity-70 py-3.5 text-base font-black text-white shadow-lg shadow-sky-700/25 transition-colors">
              {status.kind === 'sending' ? <><Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />Sending…</> : 'Submit Inquiry'}
            </button>
            <p className="text-center text-xs text-slate-500">No payment online. Our team confirms the price with you first. See our <a href="/privacy-policy" className="underline">privacy policy</a>.</p>
          </form>
        )}
      </div>
    </div>
  );
};
