// Build step: render every route to its own static HTML file so crawlers and link previews
// get the real title, description, canonical and content without running JavaScript.
// Run after `vite build` (client) and `vite build --ssr entry-server.tsx` (server).
import fs from 'node:fs';
import { writeVoucherImages } from './voucher-images.mjs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const SITE = 'https://cloudopsdesk.in';

const { render, blogPosts, landingPages, siteLinkGroups, catalogueFor, isIndexable, voucherImagePath, careersFrom, isJobIndexable, jobPath, jobPostingSchema } = await import(pathToFileURL(path.join(root, 'dist-server', 'entry-server.js')).href);

// Voucher catalogue from the admin (the only source of vouchers and prices). On Vercel a failed fetch fails the build,
// so the live site keeps its previous deploy instead of losing every voucher page. Locally (or with
// VOUCHERS_OPTIONAL=1) the build carries on with an empty catalogue.
const CATALOGUE_URL = process.env.CATALOGUE_URL || 'https://admin.cloudopsdesk.in/api/public/catalogue?full=1';
async function loadCatalogue() {
  let last;
  for (let i = 0; i < 3; i++) {
    try {
      // Unique query + no-store: skips any CDN or HTTP cache, so Publish always builds from current data.
      const url = new URL(CATALOGUE_URL);
      url.searchParams.set('fresh', String(Date.now()));
      const r = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(20000), headers: { accept: 'application/json', 'cache-control': 'no-cache' } });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const c = await r.json();
      if (!Array.isArray(c.vouchers) || !c.settings) throw new Error('unexpected response');
      return c;
    } catch (e) { last = e; await new Promise((res) => setTimeout(res, 2000 * (i + 1))); }
  }
  const msg = `voucher catalogue unavailable from ${CATALOGUE_URL}: ${last?.message}`;
  if (process.env.VERCEL && !process.env.VOUCHERS_OPTIONAL) { console.error(`Build stopped: ${msg}`); process.exit(1); }
  console.warn(`WARNING: ${msg}. Building /vouchers with an empty catalogue.`);
  return { generatedAt: '', settings: { whatsapp: '919509100704', popupDelaySeconds: 0 }, categories: [], providers: [], packages: [], vouchers: [] };
}
const catalogue = await loadCatalogue();
// We sell worldwide: an older admin may still send an internal region note (e.g. "India"); never publish it.
for (const v of catalogue.vouchers) delete v.region;
globalThis.__COD_CATALOGUE__ = catalogue; // read by data/vouchers.ts during server rendering

const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');

// Keep in sync with <Routes> in App.tsx. [path, sitemap priority, changefreq]
const staticRoutes = [
  ['/', 1.0, 'weekly'],
  ['/services', 0.9, 'weekly'],
  ['/job-support', 0.9, 'weekly'],
  ['/devops-job-support', 0.9, 'weekly'],
  ['/aws-job-support', 0.9, 'weekly'],
  ['/cloud-job-support', 0.8, 'weekly'],
  ['/full-stack-job-support', 0.8, 'weekly'],
  ['/data-engineer-job-support', 0.8, 'weekly'],
  ['/ai-ml-job-support', 0.8, 'weekly'],
  ['/qa-job-support', 0.8, 'weekly'],
  ['/resume-linkedin-optimization', 0.8, 'monthly'],
  ['/mock-interview-preparation', 0.8, 'monthly'],
  ['/interview-preparation', 0.8, 'monthly'],
  ['/interview-support', 0.8, 'monthly'],
  ['/job-application', 0.7, 'monthly'],
  ['/certification-guidance', 0.7, 'monthly'],
  ['/assignment-support', 0.7, 'monthly'],
  ['/corporate-training', 0.7, 'monthly'],
  ['/blog', 0.8, 'weekly'],
  ['/about', 0.6, 'monthly'],
  ['/contact', 0.6, 'monthly'],
  ['/testimonials', 0.6, 'monthly'],
  ['/privacy-policy', 0.3, 'yearly'],
  ['/terms', 0.3, 'yearly'],
  ['/ethics', 0.5, 'yearly'],
  ['/proxy-job-support', 0.6, 'monthly'],
  ['/proxy-support', 0.6, 'monthly'],
  // Prerendered but left out of the sitemap: the page is noindex until it has real content.
  // Openings come from the admin with the catalogue; the page embeds them so the browser starts from the same list.
  ['/careers', 0.6, 'weekly', { voucherData: true }],
];
const routes = [
  ...staticRoutes.map(([p, priority, changefreq, opts]) => ({ path: p, priority, changefreq, sitemap: opts?.sitemap ?? true, voucherData: opts?.voucherData ?? false })),
  // Certification pages that match a voucher embed it, for the "Book the exam with a voucher" link box.
  ...landingPages.map((p) => ({ path: p.path, priority: p.path === '/training' ? 0.9 : 0.8, changefreq: 'monthly', voucherData: catalogueFor(p.path, catalogue).vouchers.length > 0 })),
  ...blogPosts.map((p) => ({ path: `/blog/${p.slug}`, priority: 0.7, changefreq: 'monthly', lastmod: p.updated ?? p.date })),
  // /vouchers is indexed once it lists vouchers; a voucher page once it has a full description (see data/vouchers.ts).
  { path: '/vouchers', priority: 0.8, changefreq: 'daily', sitemap: catalogue.vouchers.length > 0, voucherData: true },
  ...catalogue.vouchers.map((v) => ({ path: `/vouchers/${v.slug}`, priority: 0.7, changefreq: 'weekly', lastmod: String(v.updatedAt).slice(0, 10), sitemap: isIndexable(v), voucherData: true })),
  // One page per open role (admin → Careers). Filled roles disappear at the next publish.
  ...careersFrom(catalogue).jobs.map((j) => ({ path: jobPath(j), priority: 0.6, changefreq: 'weekly', ...(j.posted ? { lastmod: j.posted } : {}), sitemap: isJobIndexable(j), voucherData: true })),
];

// React 19 emits hoistable <title>/<meta>/<link> at the start of the output for non-document roots.
// Pull them (plus JSON-LD) out so they land in <head>.
const HEAD_TAG = /^(?:<(?:title)[^>]*>[\s\S]*?<\/title>|<(?:meta|link)\b[^>]*\/?>|<script type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>)/;
function splitHead(html) {
  let head = '';
  let rest = html;
  for (let m = rest.match(HEAD_TAG); m; m = rest.match(HEAD_TAG)) {
    head += m[0] + '\n  ';
    rest = rest.slice(m[0].length);
  }
  return { head, body: rest };
}

const problems = [];
const known = new Set(routes.map((r) => r.path));
if (known.size !== routes.length) problems.push('duplicate route paths');
for (const g of siteLinkGroups) for (const l of g.links) if (!known.has(l.path)) problems.push(`siteLinks: ${l.path} has no page`);
const warnings = [];
const seenTitle = new Map();
const seenDesc = new Map();
const linkedFrom = new Map(); // internal href -> first page linking to it
// Voucher pages carry the catalogue data they were rendered from, so the browser hydrates from the same data.
const embed = (url) => `<script id="cod-catalogue" type="application/json">${JSON.stringify(catalogueFor(url, catalogue)).replace(/</g, '\\u003c')}</script>`;
async function renderTo(url, outFile, voucherData = false) {
  const { head, body } = splitHead(await render(url));
  let page = template.replace('<!--app-head-->', head.trim()).replace('<!--app-html-->', body);
  if (voucherData) page = page.replace('</body>', () => `${embed(url)}\n</body>`); // function: JSON may contain $ patterns
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, page);
  return page;
}

for (const r of routes) {
  // /foo -> dist/foo.html (served at /foo via Vercel cleanUrls / nginx try_files)
  const file = r.path === '/' ? path.join(dist, 'index.html') : path.join(dist, `${r.path.slice(1)}.html`);
  const page = await renderTo(r.path, file, r.voucherData);
  const expected = `${SITE}${r.path === '/' ? '/' : r.path}`;
  const canon = [...page.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map((m) => m[1]);
  const titles = page.match(/<title>/g) || [];
  const noindex = /<meta name="robots" content="noindex/.test(page);
  if (noindex && r.sitemap !== false) problems.push(`${r.path}: noindex page is listed in the sitemap`);
  if (!noindex && (canon.length !== 1 || canon[0] !== expected)) problems.push(`${r.path}: canonical ${JSON.stringify(canon)}`);
  if (titles.length !== 1) problems.push(`${r.path}: ${titles.length} <title> tags`);
  const title = (page.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
  const desc = (page.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
  const tLen = title.replace(/&amp;/g, '&').length;
  const dLen = desc.replace(/&amp;/g, '&').length;
  if (tLen > 65) warnings.push(`${r.path}: title ${tLen} chars (Google truncates ~60)`);
  if (dLen < 110 || dLen > 170) warnings.push(`${r.path}: description ${dLen} chars (aim 140-160)`);
  // Voucher pages come from the admin catalogue: a duplicate there is reported but must not block every site deploy.
  const dupList = r.voucherData ? warnings : problems;
  if (seenTitle.has(title)) dupList.push(`${r.path}: duplicate title of ${seenTitle.get(title)}`); else seenTitle.set(title, r.path);
  if (seenDesc.has(desc)) dupList.push(`${r.path}: duplicate description of ${seenDesc.get(desc)}`); else seenDesc.set(desc, r.path);
  if (!/<h1[\s>]/.test(page)) problems.push(`${r.path}: no <h1>`);
  for (const m of page.matchAll(/href="(\/[^"#?]*)/g)) {
    const href = m[1].replace(/\/$/, '') || '/';
    if (/\.[a-z0-9]+$/i.test(href)) continue; // static files
    if (!linkedFrom.has(href)) linkedFrom.set(href, r.path);
  }
}
for (const [href, from] of linkedFrom) if (!known.has(href)) problems.push(`broken internal link ${href} (on ${from})`);
// Every local file referenced from <head> (icons, manifest, og:image) must exist in dist.
for (const m of template.matchAll(/(?:href|content)="(?:https:\/\/cloudopsdesk\.in)?(\/[^"\/][^"]*\.(?:png|svg|ico|webmanifest|jpg|webp))"/g)) {
  if (!fs.existsSync(path.join(dist, m[1]))) problems.push(`missing static file ${m[1]} referenced in index.html`);
}
if (!fs.existsSync(path.join(dist, 'og-image.png'))) problems.push('missing /og-image.png (default social preview image)');
await renderTo('/__not-found__', path.join(dist, '404.html'));

// Voucher images (social previews and Product structured data). Every voucher page's og:image must exist.
const voucherImages = writeVoucherImages(catalogue.vouchers, { dist, imagePath: voucherImagePath, logoFile: path.join(dist, 'icon-512.png') });
for (const v of catalogue.vouchers) {
  const html = fs.readFileSync(path.join(dist, `vouchers/${v.slug}.html`), 'utf8');
  const og = (html.match(/<meta property="og:image" content="https:\/\/cloudopsdesk\.in(\/[^"]+)"/) || [])[1];
  if (og && !fs.existsSync(path.join(dist, og))) problems.push(`/vouchers/${v.slug}: og:image ${og} was not generated`);
}

// lastmod only where the real modification date is known (blog posts). Using the build date for every page tells
// Google everything changed on each deploy, and Google then stops trusting lastmod for the whole site.
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .filter((r) => r.sitemap !== false)
  .map(
    (r) => `  <url>
    <loc>${SITE}${r.path === '/' ? '/' : r.path}</loc>
${r.lastmod ? `    <lastmod>${r.lastmod}</lastmod>\n` : ''}    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority.toFixed(1)}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(dist, 'sitemap.xml'), sitemap);

// Append an up-to-date page index to llms.txt for AI search tools.
const llmsFile = path.join(dist, 'llms.txt');
if (fs.existsSync(llmsFile)) {
  const lines = ['', '## Pages (auto-generated at build)', ''];
  for (const g of siteLinkGroups) {
    lines.push(`### ${g.heading}`);
    for (const l of g.links) lines.push(`- [${l.label}](${SITE}${l.path})`);
    lines.push('');
  }
  lines.push('### Articles');
  for (const p of blogPosts) lines.push(`- [${p.title}](${SITE}/blog/${p.slug})`);
  fs.appendFileSync(llmsFile, lines.join('\n') + '\n');
}

const jobs = careersFrom(catalogue).jobs;
console.log(`Prerendered ${routes.length} pages + 404.html, sitemap.xml written (${catalogue.vouchers.length} voucher pages, ${catalogue.vouchers.filter(isIndexable).length} indexable, ${voucherImages.length} images; ${jobs.length} job pages, ${jobs.filter(isJobIndexable).length} indexable, ${jobs.filter((j) => jobPostingSchema(j)).length} with Google job data).`);
if (warnings.length) console.warn('SEO warnings:\n  ' + warnings.join('\n  '));
if (problems.length) {
  console.error('SEO check failed:\n  ' + problems.join('\n  '));
  process.exit(1);
}
