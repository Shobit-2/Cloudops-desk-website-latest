import React from 'react';
import { Link } from 'react-router-dom';

/** Short "how we work" box for job-support pages, linking to the full ethics page. */
const EthicsNote: React.FC = () => (
  <aside className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 mb-10">
    <h2 className="text-lg font-black text-slate-900 dark:text-white mb-2">How we work</h2>
    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
      You do the work and stay in control of your accounts; we guide over screen share and never ask for credentials.
      We don&apos;t take interviews or exams for anyone, and we don&apos;t do proxy work.{' '}
      <Link to="/ethics" className="text-primary-600 dark:text-primary-400 underline underline-offset-2">Read our ethics: what we do and don&apos;t do</Link>.
    </p>
  </aside>
);

export default EthicsNote;
