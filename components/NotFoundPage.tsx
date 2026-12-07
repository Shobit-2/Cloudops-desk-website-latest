import React from 'react';
import SEOHead from './SEOHead';

// 404 page (also used by /blog/:slug when the slug is unknown)
const NotFoundPage = () => (
  <>
    <SEOHead title="Page Not Found | CloudOpsDesk" description="The page you are looking for does not exist." />
    <meta name="robots" content="noindex" />
    <section className="pt-32 pb-20 px-4 max-w-4xl mx-auto text-center min-h-[60vh] flex flex-col items-center justify-center">
      <h1 className="text-6xl font-black text-slate-900 dark:text-white mb-4">404</h1>
      <p className="text-xl text-slate-600 dark:text-slate-400 mb-8">The page you're looking for doesn't exist.</p>
      <a href="/" className="px-6 py-3 bg-primary-500 text-white rounded-xl font-bold hover:bg-primary-600 transition-colors">Go Home</a>
    </section>
  </>
);

export default NotFoundPage;
