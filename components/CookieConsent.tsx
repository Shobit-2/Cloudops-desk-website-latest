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

  return (
    <div role="dialog" aria-live="polite" aria-label="Cookie consent"
      className="fixed bottom-4 left-4 right-4 md:left-auto md:max-w-md z-[9998] p-5 rounded-2xl shadow-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10">
      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
        We use cookies from Google Analytics and Meta to understand which pages help visitors and to measure our ads.
        They are only set if you accept. You can change this any time from "Cookie settings" in the footer.
      </p>
      <div className="flex gap-3">
        <button onClick={() => choose('granted')}
          className="flex-1 px-4 py-2 rounded-xl bg-primary-500 hover:bg-primary-600 text-white text-sm font-bold transition-colors">
          Accept
        </button>
        <button onClick={() => choose('denied')}
          className="flex-1 px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-bold hover:border-primary-500 transition-colors">
          Decline
        </button>
      </div>
    </div>
  );
};

export default CookieConsent;
