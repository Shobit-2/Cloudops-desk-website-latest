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

  // Both choices are one click and the same size, so refusing stays as easy as accepting (consent rules).
  return (
    <div role="dialog" aria-live="polite" aria-label="Cookie consent" aria-describedby="cookie-consent-text"
      className="fixed bottom-3 left-3 right-[92px] md:right-auto md:max-w-md z-[10000] p-6 rounded-2xl shadow-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-white/10">
      <svg aria-hidden="true" viewBox="0 0 64 64" className="w-12 h-12 mb-3 drop-shadow">
        <defs>
          <radialGradient id="cookie-dough" cx="40%" cy="35%" r="70%">
            <stop offset="0" stopColor="#e9b46a" /><stop offset="0.7" stopColor="#c98a3d" /><stop offset="1" stopColor="#a86a2a" />
          </radialGradient>
        </defs>
        <circle cx="32" cy="32" r="29" fill="url(#cookie-dough)" />
        <g fill="#4a2a14">
          <ellipse cx="22" cy="20" rx="4" ry="3.2" transform="rotate(-20 22 20)" />
          <ellipse cx="38" cy="16" rx="3.2" ry="2.6" />
          <ellipse cx="44" cy="30" rx="4" ry="3" transform="rotate(25 44 30)" />
          <ellipse cx="28" cy="34" rx="3.6" ry="2.8" transform="rotate(10 28 34)" />
          <ellipse cx="18" cy="42" rx="3" ry="2.4" />
          <ellipse cx="36" cy="46" rx="4" ry="3" transform="rotate(-15 36 46)" />
          <ellipse cx="48" cy="44" rx="2.6" ry="2.2" />
        </g>
      </svg>
      <p className="text-lg font-bold leading-snug text-[#101c4e] dark:text-white mb-2">Our website uses cookies to improve your experience!</p>
      <p id="cookie-consent-text" className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
        We use cookies to enhance your browsing experience and analyze our traffic.
      </p>
      <div className="flex gap-3">
        <button onClick={() => choose('granted')}
          className="flex-1 px-4 py-2.5 rounded-lg bg-[#101c4e] hover:bg-[#1b2a6b] dark:bg-primary-600 dark:hover:bg-primary-500 text-white text-sm font-semibold transition-colors">
          Accept All
        </button>
        <button onClick={() => choose('denied')}
          className="flex-1 px-4 py-2.5 rounded-lg border-2 border-[#101c4e] dark:border-slate-500 text-[#101c4e] dark:text-slate-200 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
          Reject All
        </button>
      </div>
    </div>
  );
};

export default CookieConsent;
