import React, { useEffect, useState } from 'react';

declare global {
  interface Window { setCookieConsent?: (value: 'granted' | 'denied') => void }
}

export const OPEN_CONSENT_EVENT = 'open-cookie-consent';

// Asks once for consent to analytics/ad cookies. The tracking scripts in index.html
// stay in no-cookie / no-send mode until window.setCookieConsent('granted') is called.
// Rendered only after mount so the pre-rendered HTML never contains it (no hydration mismatch).
const CookieConsent: React.FC = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let stored: string | null = null;
    try { stored = localStorage.getItem('cookie-consent'); } catch { /* storage blocked */ }
    if (!stored) setOpen(true);
    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_CONSENT_EVENT, reopen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
  }, []);

  if (!open) return null;

  const choose = (value: 'granted' | 'denied') => {
    window.setCookieConsent?.(value);
    setOpen(false);
  };

  // Friendly, plain wording; both choices equally easy (same size, one click), as consent rules require. Every claim
  // here matches the privacy policy: nothing is loaded before Accept, and data is never sold.
  return (
    <div role="dialog" aria-live="polite" aria-label="Cookie consent" aria-describedby="cookie-consent-text"
      className="fixed bottom-3 left-3 right-[92px] md:right-auto md:max-w-md z-[10000] p-5 rounded-2xl shadow-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10">
      <div className="flex items-start gap-3 mb-4">
        <span aria-hidden="true" className="shrink-0 w-9 h-9 rounded-full bg-primary-50 dark:bg-primary-500/10 text-primary-700 dark:text-primary-400 flex items-center justify-center">
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5" /><path d="M8.5 8.5v.01" /><path d="M16 15.5v.01" /><path d="M12 12v.01" /><path d="M11 17v.01" /><path d="M7 14v.01" />
          </svg>
        </span>
        <div>
          <p className="text-base font-bold text-slate-900 dark:text-white mb-1">Help us improve your experience</p>
          <p id="cookie-consent-text" className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            We use cookies to understand which pages and guides help you most, so we can make them better.
            We never sell your data. <a href="/privacy-policy" className="underline underline-offset-2 hover:text-primary-700 dark:hover:text-primary-400">Privacy policy</a>
          </p>
        </div>
      </div>
      <div className="flex gap-3">
        <button onClick={() => choose('denied')}
          className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 text-sm font-bold hover:border-primary-500 hover:text-primary-700 dark:hover:text-primary-400 transition-colors">
          Reject all
        </button>
        <button onClick={() => choose('granted')}
          className="flex-1 px-4 py-2.5 rounded-xl bg-primary-700 hover:bg-primary-800 text-white text-sm font-bold shadow-sm transition-colors">
          Accept all
        </button>
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 text-center">You can change this anytime in Cookie settings at the bottom of the page.</p>
    </div>
  );
};

export default CookieConsent;
