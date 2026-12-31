// Server entry used only at build time by scripts/prerender.mjs to turn each route into static HTML.
import React from 'react';
import { prerenderToNodeStream } from 'react-dom/static';
import { StaticRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import App from './App';
import { blogPosts } from './data/blogPosts';
import { landingPages } from './data/landing';
import { siteLinkGroups } from './data/siteLinks';
import { catalogueFor, isIndexable, MIN_INDEX_DESCRIPTION, voucherImagePath } from './data/vouchers';
import { careersFrom, isJobIndexable, jobPath, jobPostingSchema } from './data/careers';

export { blogPosts, landingPages, siteLinkGroups, catalogueFor, isIndexable, MIN_INDEX_DESCRIPTION, voucherImagePath, careersFrom, isJobIndexable, jobPath, jobPostingSchema };

export async function render(url: string): Promise<string> {
  // prerenderToNodeStream waits for every lazy() page and Suspense boundary to resolve.
  // progressiveChunkSize: Infinity keeps every resolved boundary inline. With the default (~12 KB),
  // React moves big pages into a hidden <div> plus a swap script, leaving <main> holding only the
  // loading fallback, so crawlers that don't run JS (and first paint) would see an empty page.
  const { prelude } = await prerenderToNodeStream(
    <React.StrictMode>
      <HelmetProvider>
        <StaticRouter location={url}>
          <App />
        </StaticRouter>
      </HelmetProvider>
    </React.StrictMode>,
    { progressiveChunkSize: Number.POSITIVE_INFINITY },
  );
  let html = '';
  for await (const chunk of prelude) html += chunk;
  return html;
}
