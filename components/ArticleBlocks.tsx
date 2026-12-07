import React from 'react';
import { Link } from 'react-router-dom';

// Building blocks for blog article bodies (data/blogPosts*.tsx)
export const H2: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white mt-12 mb-4">{children}</h2>
);
export const H3: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-8 mb-3">{children}</h3>
);
export const P: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="text-lg text-slate-600 dark:text-slate-300 leading-relaxed mb-5">{children}</p>
);
export const UL: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ul className="list-disc pl-6 space-y-2 text-lg text-slate-600 dark:text-slate-300 leading-relaxed mb-5">{children}</ul>
);
export const OL: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ol className="list-decimal pl-6 space-y-2 text-lg text-slate-600 dark:text-slate-300 leading-relaxed mb-5">{children}</ol>
);
export const Code: React.FC<{ children: string }> = ({ children }) => (
  <pre className="bg-slate-900 text-slate-100 rounded-xl p-4 overflow-x-auto text-sm mb-5"><code>{children}</code></pre>
);
export const C: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[0.9em]">{children}</code>
);
export const A: React.FC<{ to: string; children: React.ReactNode }> = ({ to, children }) => (
  <Link to={to} className="text-primary-600 dark:text-primary-400 font-semibold underline underline-offset-2">{children}</Link>
);

/** Inline link to an external primary source (official docs, RFCs, release notes). */
export const X: React.FC<{ href: string; children: React.ReactNode }> = ({ href, children }) => (
  <a href={href} target="_blank" rel="noopener" className="text-primary-600 dark:text-primary-400 font-semibold underline underline-offset-2">{children}</a>
);
