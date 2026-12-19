# Implementation Report: global SEO audit, phase 1

**Date:** 8 December 2026
**Branch:** `global-seo-audit` (based on `SEO_Updations` at `f0edee0`)

Rule followed: audit first, then only safe, independently testable fixes. Structural or business decisions are listed under **Not done, needs the owner** and were not changed.

## How the changes were checked

| Check | Result |
|---|---|
| `npx tsc --noEmit` | 0 errors |
| `npm run build` (includes the prerender SEO checks: canonical, title, H1, duplicates, broken internal links, missing assets) | Passes; 85 pages + 404 |
| Hydration and console check, all 86 URLs (build with console enabled) | 0 errors |
| Browser QA, 85 pages × 3 viewports (fixed build) | See the "Browser QA" sheet in COMPLETE_WEBSITE_AUDIT.xlsx |
| Interactive tests (nav, dropdown, Escape, theme, cookie banner, mobile menu, quote form, 404, anchors, back navigation) | All pass |
| Lighthouse mobile, 4 templates | Home 98, service 97, blog post 92, blog list 91; CLS 0 |
| Outbound links (130, including new article references) | All resolve |

Production numbers must be re-measured after deploy, because local tests don't include Vercel's CDN.

## Files changed

### Rendering, performance and reliability

| File | Change | Issue |
|---|---|---|
| `entry-server.tsx` | `progressiveChunkSize: Infinity`, so page content is rendered inside `<main>` rather than in a hidden div swapped in by JS | T-01 |
| `index.html` | Google Fonts removed; self-hosted font preloaded; duplicate robots meta removed; Organization schema corrected (no LocalBusiness, global description, Interview Preparation in the ItemList); lead-tracking helper and click listener; trackers load when idle | T-02, T-04, T-06, T-09, T-13 |
| `index.css`, `tailwind.config.js`, `public/fonts/outfit-latin.woff2` | Outfit `@font-face` (variable, OFL licence) plus a metric-matched "Outfit Fallback"; `body { overflow-x: clip }`; `overflow-wrap: anywhere` for text and code in `<main>` | T-02, T-03 |
| `index.tsx` | `vite:preloadError` → reload once | T-08 |
| `App.tsx` | Meta Pixel PageView on route change; routes for `/privacy-policy` and `/terms` | T-05, T-16 |
| `vercel.json` | Cache headers for `/fonts/*` and blog images | T-17 |
| `public/blog/thumbs/*.webp` (21 files), `scripts/blog-covers.py` | 640 px WebP card thumbnails; the generator now writes them too | T-07 |

### SEO components

| File | Change | Issue |
|---|---|---|
| `components/SEOHead.tsx` | One robots tag per page (`index, follow, max-image-preview:large, max-snippet:-1` or `noindex`); canonical omitted on noindex pages | T-09 |
| `pages/BlogPostPage.tsx` | Related articles by shared tags and category; "Updated" date; `dateModified` from `updated`; References section plus `citation` in the schema; author linked to /about; descriptive cover alt text; `fetchPriority="high"` on the cover | B-02, T-07 |
| `pages/BlogPage.tsx` | Thumbnails on cards; better contrast on tag chips and metadata | T-07, T-15 |
| `scripts/prerender.mjs` | Sitemap `lastmod` uses `updated`; legal pages added to the route list | B-02, T-16 |
| `components/ArticleBlocks.tsx` | New `X` block for external source links (`rel="noopener"`) | B-02 |
| `data/blogPosts.tsx` (interface) | Optional `updated` and `sources` fields | B-02 |

### Accessibility and UI

| File | Change | Issue |
|---|---|---|
| `components/ui/Button.tsx` | `as="span"` option for buttons inside links | T-10 |
| `components/Navbar.tsx` | Logo became `<Link>`; dropdown gets `aria-expanded`/`aria-haspopup`, closes on Escape and is hidden from Tab when closed; mobile menu scrolls within the viewport; passive scroll listener; span buttons inside links | T-10, T-11, T-12 |
| `components/Footer.tsx` | Span buttons inside links; boilerplate headings became `<p>`; slogan rewritten for career services; Privacy and Terms are links (pop-up removed); higher contrast; copyright line | T-10, T-14, T-15, T-16 |
| `components/CareerServices.tsx` | Section clips its decorative blobs; card copy made accurate (see Content); span button | T-03, C-03 |
| `pages/AboutPage.tsx` | CTA uses `<Link>` (no full reload) and a span button | T-10 |
| `components/CookieConsent.tsx` | Link to the privacy policy | T-16 |
| `components/QuoteForm.tsx` | Calls `trackLead('quote_form', { service })` before opening WhatsApp | T-04 |

### New pages

| File | Page | Notes |
|---|---|---|
| `pages/LegalPage.tsx` | `/privacy-policy`, `/terms` | Built from the existing pop-up wording, plus facts about how the site works: the form opens WhatsApp, consent-gated analytics, hosting on Vercel. **Added sentence to review:** Terms → Acceptable use says "We do not impersonate candidates or take interviews or exams on anyone's behalf." Remove it if you disagree, but it supports the ethical positioning |

### Content and claims

| File | Change | Issue |
|---|---|---|
| `pages/ServicesPage.tsx` | Removed the unsourced "4.9/5 satisfaction rating" and the "full refund" promise (it contradicted the Terms). The Interview card is now Interview Preparation: no live interview coaching, no "FAANG"/"top companies". Training card: "Interview & Resume Prep. We do not promise placement" (was "Placement Assistance Included… job referrals"). "Shadow you in real-time" became screen-share guidance. "Live Interview Support" removed from the combinations FAQ | C-02, C-03 |
| `components/CareerServices.tsx` (homepage) | Same corrections: no "rockstar", "Panic Button", "High Success Rate", "Live Interview Coaching" or "Placement Assistance Included"; "Corporate Training" card renamed "Training & Career Switch" because it describes individual training | C-03 |
| `components/Mentorship.tsx`, `components/Expertise.tsx` | "Shadow you behind the scenes", "FAANG and top-tier startups", "elite headhunters" and "engineers working in top companies" replaced with verifiable wording | C-03 |

### Blog articles (21)

Changes in `data/blogPosts.tsx`, `data/blogPostsInterview.tsx` and `data/blogPostsInterview2.tsx`:

- 66 technical errors corrected and checked against official docs. Every item, with the before and after text, is in COMPLETE_BLOG_AUDIT.xlsx → "Technical errors". Examples:
  - Terraform S3 `use_lockfile` (DynamoDB locking deprecated);
  - Kubernetes EndpointSlices, JVM container memory, sidecar versions, ingress-nginx retirement;
  - Docker Compose example now runs (`POSTGRES_PASSWORD`, supported tags);
  - Ansible handler timing and a working nginx validation;
  - Jenkins `input` with `agent none`, Kaniko archived, Java 21+;
  - Airflow 3 (SLAs → deadline alerts, Datasets → Assets);
  - Spark AQE on by default; RFC 9457; Spring Boot 4; PostgreSQL TRUNCATE identity behaviour;
  - React 19 section added; Python free-threading status; `git push --force-if-includes`.
- Text that ran together on the page fixed ("andOOMKilled", "pipefailmakes", 29 leading spaces inside inline code).
- 1–5 verified primary references per article. Every URL returned HTTP 200.
- `updated: 2026-12-08`; read times recalculated (they were inflated, e.g. 11 min for about 500 words).
- Internal links now point to the matching service, training, certification and mock-interview pages and to sibling question banks; `related` CTAs updated.
- `what-is-it-job-support` rewritten as an informational and ethics guide. It no longer competes with `/job-support`, and the made-up term "proxy-free task support" is gone.
- The data-engineer post's 5 SQL questions that duplicated the SQL post were replaced with data-engineering questions.
- India-only framing removed where it wasn't needed.

### Reports (new, `docs/audit/`)

`COMPLETE_WEBSITE_AUDIT.xlsx`, `COMPLETE_BLOG_AUDIT.xlsx`, `GLOBAL_KEYWORD_RESEARCH.xlsx`, `COMPETITOR_ANALYSIS.xlsx`, `TECHNICAL_SEO_AUDIT.md`, `WEBSITE_BUG_REPORT.md`, `CONTENT_GAP_ANALYSIS.md`, `GLOBAL_SEO_ROADMAP.md`, `IMPLEMENTATION_REPORT.md`, `SEO_PERFORMANCE_DASHBOARD.md`.

## Resolved after review: /interview-support (C-01)

The owner chose option (a). The page keeps its URL and is now **Interview Day Prep**: a 60–90 minute warm-up, a role and round brief, a setup check, debriefs between rounds and a post-interview review. A "What we don't do" section and the FAQ say CloudOpsDesk is never on the interview call and gives no answers during interviews or assessments. Nav, hero card, `llms.txt`, home FAQ schema and the quote-form option now say "Interview Day Prep"; the page is in the site links. Checked: build, 360 and 390 px with no overflow, no hydration or console errors on `/interview-support`, `/` and `/services`.

## Follow-up fixes (8 Dec 2026, after the production checks)

- **Brand name:** "CloudOps Desk" replaced with "CloudOpsDesk" in the logo, footer, About, testimonials, corporate training, service schema and the quote-form message.
- **Lead service for WhatsApp/email/phone clicks:** `generate_lead` now always carries `service`, inferred from the page (same labels as the quote form: On-Job Support, Interview Preparation, Interview Day Prep, Certification Preparation, Career Switch & Growth Training, Corporate Training, Profile Marketing, Assignment Support, Blog, General). The quote form still sends the service the visitor picked. Verified in a browser: a WhatsApp click on `/devops-job-support` pushes `{method: whatsapp, service: On-Job Support, page_path: /devops-job-support}`.
- **/careers (C-06):** `noindex, follow`, removed from the sitemap (84 URLs now) but still prerendered, so the footer link works. The prerender check now flags any noindex page that appears in the sitemap.

## Week of 11 Dec 2026

- **/cloud-job-support** (position 11.7) and **/ai-ml-job-support** (22.5): titles, H1s and intros retargeted to "cloud job support" / "AI/ML job support" for a worldwide audience (schema `areaServed` Worldwide). Cloud page: new "Where to look first on each cloud" cards (IAM, network, guardrail and cost tools on AWS, Azure and GCP). AI/ML page: new "MLOps and LLM serving" section replacing a generic industry paragraph. Unverifiable lines removed ("one of our most requested services", "senior experts", "Affordable India pricing").
- **Contextual blog links:** 8 new in-article links. Posts linking each page now: /devops-job-support 7, /cloud-job-support 4, /aws-job-support 4, /ai-ml-job-support 3.
- **/ethics** ("What we do and don't do"): new page, linked from the footer and an "How we work" box on all 32 job-support pages. Every commitment on it already appears elsewhere on the site (Terms, /interview-support, /assignment-support, /certification-guidance, the resume and job-support guides).
- **C-09:** all text is now at least 12 px.
- **Keyword sheet:** "Current ranking" filled from the owner's Search Console check; new "Search Console queries" sheet.
- **Owner confirmed** Azure Data Engineer job support, AWS mock interviews, software engineer resume writing and tech mentorship can be staffed (new pages planned for the week of 18 Dec).
- Checked: build (86 pages prerendered, 85 in the sitemap), no mobile overflow on 85 pages at 360/390 px, no hydration or console errors on 10 changed pages, screenshots of the hero, footer, ethics page and the new cloud cards.

## Brand and new pages (10 Dec 2026)

- **Logo:** the "M" badge is replaced with a navy square and a cloud with a `>_` prompt, in the navbar, footer, About page, favicons, app icons, `logo.png` (schema), and the link-preview image. Social images are in `docs/brand/`.
- **Google favicon:** added `/favicon.ico` (16/32/48 px) and 48, 96 and 192 px PNG icons. Before this, `/favicon.ico` returned 404 and no icon was a multiple of 48 px, so Google Search showed a blank globe.
- **Four P1 landing pages** (from CONTENT_GAP_ANALYSIS.md; the owner confirmed each can be staffed):
  - `/azure-data-engineer-job-support`: Data Factory, Databricks, Delta Lake, ADLS Gen2, Synapse, Fabric; typical issues; the ethics box.
  - `/aws-mock-interview`: cloud engineer, solutions architect, AWS DevOps and data roles; topics and sample questions.
  - `/software-engineer-resume-writing`: backend, frontend, full stack and mobile; before and after examples; India, US and UK formats.
  - `/tech-mentorship`: format as confirmed by the owner (1 to 3 hours, once a day Monday to Friday, 1:1 or group, all levels).
- **Internal links to the new pages:** site links (footer and hub breadcrumbs), `llms.txt`, /data-engineer-job-support, /mock-interview-preparation, /resume-linkedin-optimization, the /training hub, and the AWS and data engineer interview-question posts.
- **Lead tracking:** WhatsApp clicks on /tech-mentorship now carry `service: Tech Mentorship`. The other three pages map to existing labels.
- **Checked:**
  - build: 90 pages prerendered;
  - mobile: no overflow at 360 and 390 px on the four pages;
  - console: no hydration or console errors on the four pages and the six pages that link to them;
  - screenshot of /tech-mentorship.

## Audit fixes, batch 1 (10 Dec 2026, from docs/audit-2026-12)

- **FAQ answers are crawlable:**
  - `FAQSection` now always renders every answer, hidden until opened (`hidden` plus `aria-controls`). All 63 pages with FAQPage schema now have their answers in the prerendered HTML (checked by script: 0 missing).
  - The home page now shows its FAQ (`data/homeFaqs.ts`) instead of carrying schema with no visible FAQ.
  - The home mock-interview answer no longer promises "real company questions".
- **AZ-400 retirement (1 Feb 2027, per Microsoft Learn):**
  - `/azure-az-400-certification`: a notice in the intro, a highlight chip, a new FAQ, an updated description, and the first skill area renamed to "Design and implement processes and communications".
  - Notes added on `/azure-az-104-certification`, `/azure-training`, `/certification-guidance` and the Azure interview post.
  - The successor's exam code and prerequisites are not stated, because Microsoft's announcement could not be read.
- **Outdated facts in blog posts:**
  - **AWS:** the Lambda timeout is now 30 minutes (since Nov 2026); also "an AWS mock interview".
  - **Kubernetes:** ingress-nginx is described as retired with no security fixes, so migrate now, and is no longer listed as an example controller. Gateway API was added to `/kubernetes-job-support`, `/kubernetes-training`, the DevOps training Kubernetes module and the CKA page.
  - **Terraform state lock:** the version-mismatch example now matches real behaviour (pre-0.14 only; on 1.x, provider version errors). The S3 restore uses `state pull` as a backup, then `state push -force`.
  - **Java / Spring Boot:** `@MockBean` was removed in Boot 4.0.
  - **SQL:** `IN` vs `EXISTS` corrected (the NULL trap is `NOT IN`); fixed the reference to "the departments query above".
- **Checked:**
  - `tsc` passes, and the build prerenders 90 pages;
  - no hydration or console errors on 14 changed pages (console-enabled build);
  - the accordion opens and closes, with `aria-expanded` and `hidden` in sync;
  - no page-level overflow at 360 and 390 px;
  - home FAQ screenshot checked.

## /job-application rebuilt as a done-for-you application service (10 Dec 2026)

- The page now describes the service as the owner described it:
  - 15–20 applications a day on 10–15 job sites agreed with the client, in any country;
  - the resume is prepared for the client;
  - the client approves the role list, and every application goes in a shared tracker;
  - price agreed on a call; no refunds, but a role can be replaced;
  - the client attends every interview.
- **Account use:** the page says applications use the client's accounts with written permission. It also warns that some job sites don't allow anyone else to use a member's account.
- **Sections:** hero ("We apply. You interview."), fact tiles, what's included, a sample tracker labelled "Sample data shown", 5 steps, control and expectations, cross-links to interview prep, an 8-question FAQ, and a new title and description.
- **Anonymous testimonial cards:** role, background, score out of 10, quote, and "Interviewed at" or industries. They come from `data/jobApplicationTestimonials.ts`, and the section stays hidden while the list is empty. Clients don't want to be named, so entries must be real client quotes, published with their permission.
- Services page ("20–30 a week" → 15–20 a day) and `llms.txt` updated to match.
- **Checked:** `tsc`, build, no hydration or console errors on `/job-application` and `/services`, no page overflow at 360 and 390 px, and screenshots of a temporary layout-test entry (removed before commit).

## /job-application: one name everywhere and links from related pages (10 Dec 2026)

- **One name: "Job Application Service".** Updated in:
  - nav: the category is now "Resume & Job Applications" and the item "Job Application Service";
  - footer, home Hero card, home Career Services card, Services page, Engagement list and home FAQ;
  - the anchor text on the cloud job-support page;
  - the `index.html` ItemList schema.
- **Left unchanged on purpose:**
  - Stanley's testimonial tag stays "Profile Marketing", because that is what he bought;
  - the GA `serviceFromPath` label stays the same, so past reports remain comparable.
- **New links to `/job-application`** from `/mock-interview-preparation`, `/interview-preparation`, `/interview-support` (Explore chips, plus a sentence on Interview Day Prep), the DevOps, Java, AWS and data-engineer mock interview pages (related links), and the DevOps resume guide.
- **Owner to do after deploy:**
  - request indexing for `/job-application` in Search Console;
  - add "Job application service" to the Google Business Profile;
  - ask clients for Google reviews, written in their own words;
  - post weekly about the service on LinkedIn;
  - track these queries in Search Console: job application service, apply for jobs on my behalf, done for you job applications, reverse recruiter. Add them to `90_DAY_SEO_PLAN.md` once PR #16 merges.

## Job support: 4 new technology pages and a retitled hub page (10 Dec 2026)

- **New pages** (the owner confirmed the team supports these technologies):
  - `/dotnet-job-support`
  - `/salesforce-job-support`
  - `/angular-job-support`
  - `/informatica-job-support`

  Each is about 1,000–1,150 words and follows the existing tech-page structure: areas covered, real error messages, a migration or upgrade section, how a session works, who it's for, what to send, and a 6-question FAQ. The new pages are in the footer, the hub's "Technologies we cover" list and `llms.txt`.
- **`/job-support` hub:**
  - title is now "Job Support for IT Professionals | CloudOpsDesk", leading with the exact phrase people search;
  - description mentions online job support from India and the new stacks.
- **Inline code on landing pages:** `RichText` now renders `` `code` `` as inline code. Before this, existing pages (for example GCP job support) showed raw backticks.
- **Checked:**
  - `tsc` passes, and the build prerenders 94 pages (sitemap: 93 URLs);
  - titles are 55–59 characters and descriptions 154–160;
  - no hydration or console errors on the 5 pages;
  - no overflow at 360 px on all 15 `jobSupport2`/`jobSupport3` pages;
  - desktop and mobile screenshots checked.

## Technical SEO: IndexNow, WebP blog covers, analytics only after consent (11 Dec 2026)

- **IndexNow:**
  - key file `public/81044102e012914c7eb2aaac9703caf4.txt`;
  - `npm run indexnow` sends every sitemap URL, and `npm run indexnow -- /path …` sends only the paths given;
  - notifies Bing, Yandex, Seznam and others, so Bing-based results (ChatGPT search, Copilot) pick up changes quickly;
  - run it after each production deploy, once the key file is live.
- **Blog covers:**
  - each `public/blog/*.jpg` now has a `.webp` (1200 px) and a `-640.webp`;
  - `BlogPostPage` serves them through `<picture>`, with the JPG as fallback. The JPG is still the og:image;
  - total cover size: 1,085 KB as JPG, 472 KB as WebP. The mobile 640 px cover is about 10 KB (the JPG is about 55 KB).
- **Analytics after consent:**
  - `gtag.js` and `fbevents.js` are downloaded only after the visitor accepts, now or on an earlier visit. Before this they loaded for everyone, and GA sent cookieless pings while consent was denied;
  - pages no longer download about 128 KB of third-party JS for visitors who haven't accepted;
  - the privacy policy now says nothing is sent to Google or Meta until the visitor accepts;
  - trade-off: GA loses cookieless modelling data for visitors who decline.
- **Checked:**
  - consent test on a local build: no choice → 0 tracker requests and no cookies; stored "denied" → 0; clicking Accept → gtag, fbevents and a GA collect hit with `_ga` cookies; stored "granted" → loads on idle with `_ga` and `_fbp`;
  - WebP selection: 390 px at 1x gets the 640 file, high-DPR screens get the 1200 file;
  - no hydration or console errors on `/`, `/blog`, 2 posts and `/privacy-policy`;
  - Lighthouse mobile, home: 98 / 96 / 100 / 100;
  - blog post scores 91 in Lighthouse both before and after this change. That number comes from Lighthouse's simulated render delay; in a throttled real browser (4x CPU, slow 4G) the cover is the LCP at about 1.1 s.

## Not done: needs the owner (by priority)

1. **Claims (C-04): resolved.** The owner confirmed the employee range, trainer experience, 50+ stacks and NDA wording are accurate. The founding year was wrong; schema `foundingDate` and `llms.txt` now say 2025.
2. **Trust information (C-05): partly done.** Quotes in INR, USD or GBP are now stated on the pricing FAQs, /contact, the Terms and `llms.txt`. The Terms have a "Who we are" section (remote-first, India, founded 2025, email, WhatsApp), and the ContactPoint schema has email, contact URL and worldwide area. Still open: Google Business Profile (owner is setting it up) and reviews; publishing price figures is optional. Mentor profiles are deferred, and names won't be published.
3. **Telegram (C-07): removed.** Chat happens only on WhatsApp. Telegram is gone from the footer, the Organization schema and `llms.txt`; the footer now shows Email + WhatsApp and LinkedIn + YouTube.
4. **Brand colour contrast (C-08): kept by owner.** The brand colour stays as is. The 12 px minimum text size (C-09) is still a recommendation.
5. **GA4 settings:** mark `generate_lead` as a Key event and register the `method`/`service` dimensions.

## Deployment checklist

1. Merge the PR into `SEO_Updations` and let Vercel deploy.
2. Check `https://cloudopsdesk.in/fonts/outfit-latin.woff2` returns 200 and `curl -s https://cloudopsdesk.in/devops-job-support | grep -c "Loading page content"` returns 0.
3. Run PageSpeed Insights on `/`, `/devops-job-support` and `/blog/sql-interview-questions`.
4. Search Console: resubmit `sitemap.xml` (84 URLs; /careers is noindex) and request indexing for `/privacy-policy` and `/terms`.
5. Accept the cookie banner, click a WhatsApp button, and confirm `generate_lead` appears in GA4 Realtime and `Contact` in Meta Events Manager → Test events.

## Technical SEO: security headers, dependency fixes, small metadata fixes (11 Dec 2026)

Done (tested on a local production build; headers need a deploy to verify):
- `vercel.json`: every response now sends `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: SAMEORIGIN`, `Content-Security-Policy: frame-ancestors 'self'` and a `Permissions-Policy` that turns off camera, microphone, geolocation, payment and USB. HSTS was already sent by Vercel and is unchanged. No full CSP: the site loads inline scripts, GA and the Meta Pixel, and a wrong CSP would break them.
- Dependencies: `react-router-dom` 7.12.0 → 7.18.7, `vite` 6.4.1 → 6.4.6, `postcss` 8.5.14 → 8.5.35, plus patched transitive packages (rollup, picomatch, nanoid, source-map-js, browserslist, @babel/core). `npm audit` went from 11 (9 high) to 0. Both `package-lock.json` and `pnpm-lock.yaml` updated.
- `/privacy-policy` title: "Privacy Policy: Cookies and Your Data | CloudOpsDesk" (was 29 characters).
- Meta descriptions brought under 160 characters: `/azure-data-engineer-job-support` (163 → 156), `/software-engineer-resume-writing` (165 → 157).
- Heading levels: no skips left on any page. `/about` and `/services` CTA H4 → H2, `/services` feature items H4 → H3, `/testimonials` closing heading H3 → H2, `/careers` job titles and closing heading H3 → H2, the platform cards at the top of `/cloud-job-support` and `/certification-guidance` are now plain text (they were H3s straight after the H1). Look unchanged (Tailwind resets heading styles; the classes set the size).
- Mixed-case URLs (`/DevOps-Job-Support`) used to show the 404 page. A small inline script in `index.html` now sends any URL with capitals to its lowercase form, keeping query and hash. Vercel config cannot lowercase paths, so this is client-side; the first response is still a 404.

Checks: `tsc` clean; build prerenders 94 pages; scan of every built page finds no title or description out of range (other than the noindexed 404) and no heading skips; browser test of the 7 changed pages shows no console or hydration errors; `/DevOps-Job-Support` and `/Blog/AWS-Interview-Questions?x=1#faq` land on the right lowercase page.

## Live checks for PRs #24 and #25, IndexNow, Organization links (11 Dec 2026)

- Live: IndexNow key file serves (200); blog posts serve WebP covers via `<picture>`; all five new security headers present on `/`.
- Live consent test: no choice or declined → 0 tracker requests, no cookies; Accept → gtag, fbevents and a GA collect hit; stored accept → trackers load on next visit.
- IndexNow: submitted all 93 sitemap URLs, response `202 Accepted`.
- Organization `sameAs` already listed LinkedIn and YouTube (both confirmed as the CloudOpsDesk profiles). Changed the Facebook entry, and `article:publisher`, from a share link (`/share/18egUGhFcr/`, which redirects with tracking parameters) to the profile URL it resolves to. LinkedIn URL now matches the owner's form with trailing slash.
- Pending: Google Business Profile URL, to add to `sameAs` once the profile is verified.

## Text contrast (13 Dec 2026)

PageSpeed (mobile, owner's run 13 Dec): Performance 100 on `/`, `/devops-job-support`, `/blog/terraform-state-lock-errors`; Accessibility 97, lost on colour contrast. Search Console (7 days to 11 Dec): clicks 1 → 40, impressions 120 → 2,190, average position 13.8 → 18.3 (more queries, 269).

Done (light mode only; dark-mode colours unchanged):
- Small blue text (`text-primary-600`, 101 uses: links, "All articles", category labels, hero badge) → `text-primary-700` (#0369a1, 5.9:1 on white).
- Service, blog-category and Careers tags and taglines: sky/purple/emerald/rose → 700 shade, amber → 800.
- Grey labels that were too light: TechStack/Expertise headings, Expertise cloud tags, Contact labels, Corporate Training and Certification card text, blog empty state → slate-600. Footer heading and copyright, quote-form footnote: removed opacity / one shade darker. Dark cards (hero, About stats): slate-500 → slate-400.
- Testimonials role line: `text-primary-500` → `text-primary-700`.

Checks: axe colour-contrast over all 93 sitemap pages (mobile, light): 71 distinct failing elements → only the two kinds below remain. `tsc` clean, build OK, screenshots checked.

Not changed (brand decision pending with owner): white text on the bright sky-blue buttons (2.8:1) and on the green WhatsApp button (2.3:1), and "Desk" in the navbar logo (2.6:1). Passing needs a darker button colour (sky-700 / green-700).

## Striking-distance searches: titles, descriptions, internal links (13 Dec 2026)

Search Console (28 days, owner's export): selenium interview questions pos 7.4 / 39 impr / 0 clicks; spring boot interview questions 8.1 / 19 / 0; azure interview questions 10.0 / 28 / 0; terraform associate certification 10.8 / 24 / 1; cloud support 13.5 / 20 / 0.

Done:
- Titles lead with the search phrase and state the real question count (each post has exactly 25):
  - `/blog/selenium-interview-questions`: "Selenium Interview Questions: 25 Answered with Java (2026)"
  - `/blog/java-spring-boot-interview-questions`: "Java Spring Boot Interview Questions: 25 Answered (2026)" (keeps the "java spring boot interview questions" phrase, already the site's top query by clicks)
  - `/blog/azure-interview-questions`: "Azure Interview Questions: 25 Answered (2026 Edition)"
  - `/terraform-associate-certification`: "Terraform Associate Certification: Exam Prep with Labs"
  - `/cloud-job-support`: "Cloud Support for Engineers: AWS, Azure & GCP Job Support"
  - H1s unchanged.
- Descriptions for the three posts start with "25 …" and name topics and scenarios actually covered.
- Internal links with the search phrase as anchor text: `/interview-preparation` now lists Azure, Spring Boot and Selenium interview questions; `/qa-job-support` links "Selenium interview questions". Inbound: Selenium 3 → 5 pages, Spring Boot 4 → 5, Azure 7 → 8.
- No FAQPage schema added: Google limits FAQ rich results to government and health sites since 2023.

Checks: `tsc` clean; build OK; no title/description out of range on any page; 7 affected pages load without errors and show the new titles and links.

Next (recommended, not done): expand the three posts beyond the top-ranking results (scenario rounds, fresher vs experienced sections, more code), measure in Search Console after 2 to 4 weeks.

## Button contrast (13 Dec 2026)

Owner asked for the best option. Darkened white-text buttons so every page passes WCAG AA contrast:
- Shared primary button (`components/ui/Button.tsx`, used by "Get Started", "Start My Journey", "Book Free Consultation" and others): sky-500 → sky-700 (#0369a1), hover sky-800.
- Other blue buttons (cookie Accept, 404 "Go Home", blog-post CTA, landing-page WhatsApp CTA, profile marketing CTA, testimonials CTA gradient): primary-500 → primary-700, hover 800.
- Green text buttons (quote-form submit, assignment support, interview support WhatsApp link, job-support step numbers): green-500 / #128C4A → green-700, hover green-800.
- Navbar logo "Desk": primary-700 in light mode, unchanged in dark mode.
- Unchanged: the floating WhatsApp icon button (icon only, keeps WhatsApp green), headline accent colours, all dark-mode text colours.

Checks: axe colour-contrast over all 93 pages: 0 failures (was 43 distinct elements after the text fixes). Lighthouse accessibility (mobile, local build): 100 on `/`, `/devops-job-support`, `/blog/terraform-state-lock-errors`, `/contact`. `tsc` clean, build OK, screenshot checked.

## Selenium and Azure interview posts expanded to 40 questions (13 Dec 2026)

Owner approved expanding these two now (Spring Boot held 2 to 4 weeks because it already gets clicks). Rule: add, don't rewrite.

- `/blog/selenium-interview-questions`: questions 1 to 25 unchanged. Added "Questions for freshers" (26 to 30), "Questions for experienced engineers" (31 to 35: ThreadLocal driver factory, environments and secrets, TestNG failure listener with Allure, DevTools/BiDi, what to automate), "Scenario round" (36 to 40: click intercepted in CI, infinite-scroll grid, CAPTCHA, file downloads incl. Grid managed downloads, cutting a 3-hour suite). 12 code blocks in total.
- `/blog/azure-interview-questions`: questions 1 to 25 unchanged. Added "Azure AD (Entra ID) interview questions" (26 to 30: Conditional Access, PIM, app registration vs enterprise app, SSO, B2B vs External ID; targets "azure active directory interview questions", pos 36.8), "Questions for freshers" (31 to 34), "Questions for experienced engineers" (35 to 37: Bicep per environment, landing zones, AKS security), "Scenario round" (38 to 40: private endpoint DNS, cost spike, 503 after deploy with KQL).
- Titles now say 40; descriptions, read time (12 and 13 min) and `updated` / `dateModified` (13 Dec) updated. H1s and URLs unchanged. One sentence added to each intro describing the new sections.
- Fact checks against selenium.dev: `getAttribute` is not deprecated in current Selenium Java (deprecated in 4.27, reverted in 4.33); Grid managed downloads use `se:downloadsEnabled` / `setEnableDownloads(true)` and `HasDownloads`.

Checks: `tsc`, build; 40 numbered H3s each, in order; cross-references to earlier questions point at the right answers; no horizontal overflow at 360 px; no console or hydration errors at 360 and 1280 px.

Pending: technical review by a working QA engineer and an Azure engineer before or soon after publishing (90-day plan rule). After deploy: request recrawl for both posts.

## GCP Associate Cloud Engineer page (13 Dec 2026)

Search Console (28 days): 21 "associate cloud engineer" searches, 146 impressions, weighted position 30; the page itself 173 impressions at 28.1, 0 clicks.

- Title "Google Cloud Associate Cloud Engineer Certification Prep" (adds "Certification", which most of the 21 searches use); H1 adds "(GCP)" and "Certification"; description names exam format, fees, commands and practice questions.
- Replaced "Check the official exam page" with the exam facts from Google Cloud's certification page (verified 13 Dec 2026): 2 hours, 50 to 60 questions, USD 125, 4 languages, online or test centre, no prerequisites, 6+ months recommended, valid 3 years. Dated "as of December 2026" with advice to re-check.
- New sections: renewal (1-hour, 20-question, USD 75 renewal exam from 180 days before expiry); 8 gcloud commands; 4 original practice questions with reasoning (Cloud Run deploy roles, Cloud NAT, Archive storage class, Spanner); ACE vs Cloud Digital Leader vs Professional Cloud Architect. FAQ on fee and length now answers with the dated facts.
- `/certification-guidance` links to the page with "Associate Cloud Engineer certification".
- Not verified: exam guide section weightings (Google's PDF could not be fetched), so none are stated.

Checks: `tsc`, build, metadata in range, no overflow at 360 px, no console errors, axe contrast 0 failures on all 93 pages.
## Azure DevOps pages consolidated: AZ-400 and AZ-401 (13 Dec 2026)

Search Console (28 days): 33 "Azure DevOps / AZ-400 training" searches, 145 impressions, weighted position 47, split between `/azure-training` (112 impressions, pos 48) and `/azure-az-400-certification` (60, pos 40). The two pages competed.

- `/azure-az-400-certification` (URL kept, it ranks better) is now the one page for Azure DevOps training and certification: title "Azure DevOps Training & AZ-400 / AZ-401 Certification Prep", H1 "Azure DevOps Training and Certification: AZ-400 and AZ-401".
- Facts from Microsoft Learn, checked 13 Dec 2026: AZ-400, DevOps Engineer Expert and its renewals retire 1 Feb 2027; successor Exam AZ-401 "Designing and Implementing Microsoft Agentic DevOps Solutions" leads to "Microsoft Certified: Agentic DevOps Engineer Expert", in beta, English, passing score 700, AZ-401 the only required exam; AZ-401 skills and weightings from its study guide (updated 30 Nov 2026).
- New sections: "AZ-400 or AZ-401: which exam should you take?", "AZ-401 skills measured", "Azure DevOps training without an exam"; two new FAQs. Existing AZ-400 sections kept.
- `/azure-training` now targets general Azure training: title "Azure Training Online with Live Labs", H1 without "Azure DevOps", AZ-104 pathway; links to the DevOps page with "Azure DevOps training".
- Anchors updated: footer label "Azure DevOps (AZ-400 / AZ-401)", Azure job support and Azure interview post link text.
- Not stated (not verified): AZ-401 release date, what happens to existing DevOps Engineer Expert holders after retirement.

Checks: `tsc`, build, metadata in range, 4 Azure pages without errors or overflow at 360 and 1280 px, axe 0 contrast failures.

## Proxy explainer pages: review and fixes (14 Dec 2026)

Reviewed `/proxy-job-support` and `/proxy-support` (added in PR #33/#34). Content is accurate, clearly states CloudOpsDesk does not offer proxy work, and routes readers to online job support. Live: Lighthouse 100 in all four categories, no errors, no overflow, valid canonical, in sitemap.

Fixes:
- Each page gets a visible FAQ (5 questions each, with FAQPage schema): legality, detection, online vs proxy job support, what to do if already using a provider, proxy servers. Legal answers stay general ("laws differ by country") with no specific claims.
- "Written and reviewed by the CloudOpsDesk engineering team. Last reviewed December 2026." under each H1.
- `/ethics` now links to both pages from its body text (was footer only).
- Navbar: category "On Job Support" → "Job Support"; menu item "IT Job Support" → "Online Job Support" (matches the page's H1 and the target search).

Checks: `tsc`, build, metadata in range, no console/hydration errors or overflow at 360 and 1280 px on the two pages, `/ethics` and `/`, links checked, axe 0 contrast failures on all 95 sitemap pages.

### Proxy pages rewritten to match search intent (14 Dec 2026)

People who search "proxy job support" or "proxy support" usually want someone to get their work, interview or exam done. The pages now answer that need first (help with the task, safely) and explain proxy risks after, instead of opening with "we don't offer it". They still state plainly that nobody logs in or works in the client's name.

- `/proxy-job-support`: title "Proxy Job Support? Real-Time Help Without Sharing Your Login"; H1 "Proxy Job Support? Get Real-Time Help on Your Project, Safely"; new intro, at-a-glance chips, WhatsApp CTA above the fold. Section order: how to get your work done without a proxy → behind on work right now → what proxy job support involves → why it backfires → what happens if your employer finds out → how to spot a proxy provider → FAQ.
- `/proxy-support`: title "Proxy Support for IT Jobs and Interviews: Safer Options"; H1 "Proxy Support for IT Jobs and Interviews: Get Real Help Instead"; offer table moved first ("Get the Result Without the Proxy Risk"), then the explainer, risks, proxy servers, FAQ.
- `/job-support`: title "Online Job Support: Real-Time Help for IT Professionals" (H1 unchanged).
- Every claim used (IST/UK/US/AU hours, ad hoc/weekly/monthly plans, engineers across stacks, mock interviews with engineers who run hiring rounds) already appears on the site's own service pages.

Checks: `tsc`, build, metadata in range, no errors/overflow at 360 and 1280 px, heading order, links, WhatsApp prefill, axe 0 contrast failures on 95 pages, mobile screenshot.

### Internal links to pages Google has found but not indexed (19 Dec 2026)

Search Console lists 4 pages as discovered but not indexed: Data Engineer, Full Stack and Salesforce job support, and Assignment support. Count of in-body links from other pages (nav and footer excluded), measured on the built site:

| Page | Before | After |
|---|---|---|
| /data-engineer-job-support | 15 | 15 (unchanged; already as well linked as indexed pages) |
| /full-stack-job-support | 14 | 14 (unchanged) |
| /salesforce-job-support | 1 | 6 |
| /assignment-support | 4 | 9 |

- Salesforce: added to the related links on SAP, Workday and ServiceNow job support; a contextual link in Informatica job support (Salesforce connectors); a Salesforce line in the "Typical areas of support" list on /blog/what-is-it-job-support.
- Assignment support: added to the related links on the Java, DevOps, Data Engineer and System Design mock interview pages (hiring rounds often include a take-home task); "take-home assignments" on /ethics now links to it.
- Not changed: Data Engineer and Full Stack. All 4 pages are a similar length to indexed pages (about 1,700 to 1,800 words), so for those two the cause is probably crawl timing, not links. Recommendation: request indexing for them in Search Console.
- The "/&" URL in Search Console does not appear in any built page; it most likely comes from an external link. No change needed.

Checks: `tsc`, build (96 pages), new links present in prerendered HTML, no console errors, overflow, heading skips or broken links at 360 and 1280 px on the 10 edited pages.

### Internal links to /job-support with the anchor "online job support" (19 Dec 2026)

"online job support" is not in the top 50 on Google India (owner's ranking check, 19 Dec). The strongest on-site signal is consistent internal anchor text. Measured on the built site (body links only, nav and footer excluded), pages linking to /job-support with the text "online job support": 56 before, 87 of 94 after (the rest are the legal pages, careers, testimonials, the blog index, /interview-support and /job-application).

- Every blog post: the end-of-post box now has one sentence linking to online job support.
- Training, certification, interview and resume landing pages: /job-support is added to "Related services" (template, `pages/LandingPage.tsx`).
- Service pages (mock interview, interview preparation, resume and LinkedIn, corporate training, about, certification guidance, assignment support, data engineer, QA, contact) plus 1 blog post and 1 training page: anchor "IT Job Support" changed to "Online Job Support". The "What is IT job support" post keeps "IT job support", because that phrase is its topic.
- /services: each service card now links to its own page (it previously linked to none). "On-Job Support" became "online job support", and "works behind the scenes" became "works alongside you", in line with the ethics page.
- /ethics: "finish your own work" now links to online job support.

Checks: `tsc`, build, anchor count above, no errors, overflow, heading skips or broken links at 360 and 1280 px on 13 edited pages, screenshots of the blog box and a /services card.

### Cross-posting to dev.to and Hashnode (19 Dec 2026)

Off-page work: republish selected blog posts on dev.to and Hashnode with the canonical URL pointing to cloudopsdesk.in, so the site stays the original and the copies bring readers and brand mentions.

- `docs/syndication/`: 5 posts converted to Markdown (Kubernetes, Terraform, Jenkins, Docker, Linux), each with front matter, a canonical URL to cloudopsdesk.in and links back to the matching service page. `CALENDAR.md` holds the posting plan for 22 Dec 2026 to 19 Jan 2027 (one post a week), Claude in Chrome prompts for dev.to and Hashnode, and LinkedIn share text.
- `scripts/crosspost.mjs` (`npm run crosspost`): posts to dev.to (Forem API) and Hashnode (GraphQL). Keys are read from `.env` (git-ignored; `.env.example` added). It skips posts that already exist (same canonical URL or title), creates drafts unless `--publish` is passed, and checks the account after posting instead of trusting the response. Hashnode publishing waits up to 10 minutes, then checks for the post.
- `scripts/blog-to-markdown.py`: converts a prerendered post to Markdown (standard library only).
- `README.md`: replaced the AI Studio template with real setup, structure, scripts and secrets notes.
- Limitation: since May 2026 the Hashnode GraphQL API requires a Pro plan; `gql.hashnode.com` returns a 301 redirect to the announcement. The script reports this clearly. Hashnode posts are done by hand or with Claude in Chrome until the publication is upgraded.

Checks: dry run against the live dev.to account (the Kubernetes post was correctly detected as already published; 4 posts would be created), no API keys in `dist/` or `dist-server/`, `.env` ignored by git.

### Search dashboard at /admin (19 Dec 2026)

- `api/admin.js`: a Vercel function (no dependencies) behind HTTP Basic auth. It shows Search Console clicks, impressions, click rate and position per page (sorted by impressions, with change against the previous period), top searches, sitemap pages with no impressions, and on-demand index status per URL from the URL Inspection API (cached 6 hours).
- Safeguards: refuses to run without `ADMIN_PASSWORD` (503); constant-time credential check with a delay on failure; `no-store` and `noindex` headers; `/admin` disallowed in robots.txt; not in the sitemap or navigation; read-only Search Console scope; data rendered with `textContent` (an HTML-like search term was tested and shows as text).
- `vercel.json`: rewrite `/admin` → `/api/admin`, 60 s max duration, noindex/no-store headers.
- Setup steps: `docs/ADMIN_DASHBOARD.md` (Google Cloud service account, Search Console user, Vercel env vars).

Checks: handler tested locally with mocked Google APIs (401 without or with wrong password, 503 when unconfigured, data and index views, index cache); page rendered in Chrome at 1280 and 390 px with no errors or overflow; build unchanged (96 pages). Not tested against the real Google APIs: that needs the owner's service account.

### Dashboard: activity across platforms (19 Dec 2026)

`/admin` now also shows an "Activity across platforms" panel (`?view=social`, cached 10 minutes):
- Google Analytics 4 (Data API, same service account, read-only): people on the site now, daily visitors, most viewed pages, and visits grouped by platform (LinkedIn, Facebook, dev.to, Hashnode, Quora, YouTube, AI tools, Google, Bing, direct).
- dev.to (API key): views, reactions and comments per article.
- YouTube Data API (API key): channel subscribers and views, plus views, likes and comments per video.
- Facebook Graph API (Page token): followers, plus reactions, comments and shares per post.
- Listed as not connected, with the reason: LinkedIn (API needs LinkedIn approval), Hashnode (Pro plan), Quora (no API), Google Business Profile (approval). Their visitors appear in the Google Analytics table.

Each source fails on its own: a missing key shows "not connected" and an API error shows inline, and the rest still loads. Tested with mocked APIs (Analytics, dev.to, YouTube, Facebook), in a browser at 1280 and 390 px with no errors or overflow, plus a read-only call to the real dev.to API to confirm field names. Not yet tested against real Analytics, YouTube or Facebook data (needs the owner's keys).

### robots.txt: stop listing /admin (19 Dec 2026)

Removed `Disallow: /admin` from robots.txt. Listing the path told anyone reading the file that a dashboard exists. `/admin` is still excluded from search: every response sends `X-Robots-Tag: noindex, nofollow`, it needs a password (401 without one), it is not in the sitemap, and nothing on the site links to it. Allowing crawlers also means Google can see the noindex header, which a Disallow would have hidden.

### Dashboard: hide YouTube and Facebook until connected (19 Dec 2026)

The owner decided to connect YouTube and Facebook later. Their panels on `/admin` are now hidden while their keys are not set, so the dashboard shows no setup instructions for them; they appear under "Not connected" as "Planned for later". The code stays, so adding the keys in Vercel later turns the panels on with no code change. Tested in a browser with mocked data: no errors, no YouTube/Facebook setup text visible.

### SEO Command Center, Phase 1: foundation (19 Dec 2026)

A new dashboard app in `admin/`, to run as its own Vercel project on admin.cloudopsdesk.in (owner decision). The public website and the current `/admin` are unchanged. Roadmap: `docs/admin/ROADMAP.md`. Deployment steps: `docs/admin/SETUP.md`.

- **Login:** a sign-in page instead of the browser's Basic-auth box. The session cookie is HttpOnly, Secure and SameSite=Strict and lasts 12 hours, and only a hash of the session id is stored. There is a sign-out. Every change needs a CSRF token and a same-origin request. Logins are limited to 5 failures per IP and 20 overall per 15 minutes.
- **History:** daily syncs into Postgres (Neon free tier).
  - Search Console: up to 16 months back on the first run.
  - Analytics: 12 months back.
  - Index status per URL, with history.
  - dev.to: daily snapshots.
  - Every sync is logged, with permission errors marked separately.
- **Fixes over the old dashboard:**
  - Search totals now come from site-level rows. They used to be the sum of page rows.
  - Realtime visitors are counted once. They used to be summed per page, which double-counted.
  - The index status cache now lives in the database instead of in memory.
- **Pages:**
  - Overview: metric tiles with change against the previous period and the data source, plus a "What needs attention" list built only from stored data.
  - Search performance: chart, pages and searches with changes.
  - Indexing manager: Google's reasons, single-URL re-check, link to Search Console.
  - Traffic and leads: live visitors, platforms, pages with leads.
  - dev.to.
  - Integrations: status, last sync, last error, "Sync now", and planned or unavailable sources.
  - All tables are sortable and searchable, with CSV export. Exported cells that start with a formula character are made safe.
- **Missing data shows as "–" or "unavailable", never as 0.**
- **Security headers:** strict CSP (no inline scripts), DENY framing, HSTS, and noindex on every response. robots.txt disallows everything. All API keys stay server-side.
- **Tests:** 10 API tests run against real Postgres with mocked Google and dev.to. They cover auth, CSRF, cron secret, idempotent re-sync, totals, realtime, indexing and permission errors.
- **Browser test** of the built app, with mocked data:
  - login, wrong password, every page, re-check, sign-out (data returns 401 afterwards);
  - no horizontal overflow at 1440 px or 390 px.
- **Bug found during testing and fixed:** the Analytics sync failed with "duplicate key" when a day was synced twice. It now upserts, and a test covers it.

Not done yet: the owner deploys it (SETUP.md); the Search Console and Analytics data depends on the service account being added (pending owner retry). The redirect from `cloudopsdesk.in/admin` to the new app will come in a separate PR after the new app is live.

### SEO Command Center: multi-provider AI gateway (19 Dec 2026)

Built on Phase 1 (`admin/`). AI is optional: with no provider connected, the AI pages say so and every other page works unchanged (tested).

- **Providers:** Groq, Google Gemini, OpenRouter, OpenAI and Ollama.
  - All of them are called through their OpenAI-compatible `/chat/completions` endpoint.
  - Model lists come live from each provider's API, which is how model IDs are verified. The routing screen flags any model ID that is missing from the provider's list.
  - The default route is Groq `openai/gpt-oss-120b`, then Gemini `gemini-3.5-flash-lite`, then OpenRouter `openrouter/free`. These are the IDs the owner saw in the consoles on 19 Dec 2026.
- **Keys:**
  - Keys come from Vercel env vars, or are added on the AI providers page.
  - Keys added on the page are encrypted with AES-256-GCM and only work when `AI_KEYS_SECRET` is set. Saving or removing one needs the admin password again.
  - The browser only ever sees the key's source and its last 4 characters.
- **Routing:** each job has its own ordered list of provider and model, with fallback. The jobs are recommendations, keyword grouping, page analysis and the chatbot.
  - A provider is skipped when it is not connected, rate limited (its cooldown comes from `retry-after` or `x-ratelimit-reset-*`), failing, or timed out.
- **Spending:** paid models (OpenAI, priced OpenRouter models, and providers listed in `AI_PAID_PROVIDERS`) are used only if all of these hold:
  - `AI_ALLOW_PAID_FALLBACK=true`;
  - `AI_MONTHLY_BUDGET_USD` is set;
  - the model has a known price;
  - the estimated cost fits within this month's budget.

  These settings come from env vars only. A connection test never sends a paid request.
- **Usage:** every attempt is logged with provider, model, result, tokens, estimated cost and time. The rate-limit headers from Groq and OpenAI and OpenRouter's key limits are shown on the AI providers page. Errors, rate limits and skipped steps are listed on the AI usage page.
- **Caching:** answers are saved, for 24 hours (recommendations, chat) or 7 days (keywords, page analysis), so repeat views make no request. "Ask again" forces a new answer.
- **Grounding:**
  - Prompts contain only stored Search Console, index status and Analytics figures, or the public page itself.
  - The rules forbid invented volumes, rankings and claims.
  - In keyword groups, any search the model invented is dropped, and impressions and clicks are recounted from Search Console.
  - Page analysis only fetches URLs that are in the sitemap, with scripts stripped.
  - The page states that AI output can be wrong and that nothing is published automatically.
- **Tests:** 11 new API tests (21 in total, all passing). They cover:
  - no-provider behaviour;
  - no key leaks;
  - encrypted dashboard keys with password re-check;
  - 429 fallback and cooldown;
  - caching;
  - the paid-model gate (permission, price, budget);
  - keyword grounding;
  - the sitemap-only URL check;
  - the connection test;
  - route validation.
- **Browser test** with mocked providers: tested every AI page and adding a key from the UI, at 1440 px and 390 px.
  - The page HTML never contains a key.
  - A mobile overflow on the providers page was found and fixed.

Not tested: real requests to Groq, Gemini, OpenRouter or OpenAI. The keys are not in this environment. The owner runs "Test connection" after deploying.

### SEO Command Center: one serverless function for Vercel Hobby (19 Dec 2026)

The first deploy of `cloudopsdesk-admin` failed with "No more than 12 Serverless Functions can be added to a Deployment on the Hobby plan". The app had 15 files in `admin/api/`, and each one counted as a function.

- **Single router:** `admin/api/router.js` is now the only function. `vercel.json` rewrites `/api/:path*` to `/api/router?__path=:path*`, and the router dispatches to the handlers, which moved unchanged into `admin/lib/routes/`.
  - URLs, methods, auth and CSRF checks, and responses are unchanged.
  - The cron path `/api/cron/sync` still goes through the same secret check.
  - Unknown paths return 404 and wrong methods return 405.
  - **Function count: 1.**
- **Build config:** added an empty `admin/postcss.config.js`. The build failed earlier with "Cannot find module 'tailwindcss'" because Vite picked up the website's root PostCSS config. The build no longer depends on Vercel's "Include files outside the root directory" setting.
- **Tests:** 22 API tests pass, now running through the router. A new test covers the rewrite form, the cron secret, 404, 405 and a function count of at most 12.
  - A build of a copy of `admin/` alone, without the rest of the repo, works.
  - Browser test through the router: login, every page, re-check, sign-out.
- **Not verified until Vercel deploys it:** Vercel's own rewrite. The router accepts both the rewritten form (`?__path=`) and the original path, so either way works.

### /admin redirects to admin.cloudopsdesk.in; old dashboard removed (19 Dec 2026)

The new SEO Command Center is live at admin.cloudopsdesk.in. On 19 Dec I signed in to it and checked: the dev.to and AI provider connections work, and the Google sources still need the service account to be given access.

- `cloudopsdesk.in/admin` and `/api/admin` now return a permanent redirect to https://admin.cloudopsdesk.in/.
- Removed `api/admin.js`, along with its rewrite, function settings and headers in `vercel.json`. The website now has no serverless functions and calls no Google, Analytics or dev.to APIs.
- `docs/ADMIN_DASHBOARD.md` now points to `docs/admin/`. The README is updated.
- The website project no longer needs `ADMIN_PASSWORD`, `GSC_*`, `GA4_PROPERTY_ID`, `DEVTO_API_KEY`, `YOUTUBE_*` or `FB_*`. The owner can delete them from that Vercel project after this deploys.
- Build: 96 pages plus the 404 page prerendered, and the sitemap is unchanged.

### SEO Command Center, Phase 2: Search Console filters and opportunities (19 Dec 2026)

- **Sync:** two new daily Search Console breakdowns:
  - country × device (`gsc_segment_daily`);
  - page × search (`gsc_page_query_daily`).

  Each table now tracks its own last synced day, so a new table backfills 16 months on its own. Rows older than 500 days are pruned.
- **Search performance filters:**
  - Country and device: totals and chart come from the country × device data.
  - "Page contains" and "Search contains": totals, chart and tables come from page × search rows. These exclude searches Google keeps private, and the page says so.
  - The two kinds can't be combined, because Google's stored breakdowns don't cross them. The UI clears the other kind when one is used.
  - Inputs are validated (country code, device list, text up to 200 characters). `%` and `_` are matched literally.
  - New Countries and Devices panels.
- **New Opportunities page.** Fixed rules, with thresholds shown on the page:
  - **Close to page 1:** positions 5–20 with 10+ impressions.
  - **Low click rate:** top 10, 50+ impressions, with a click rate under half that of the site's own other searches at a similar position. This is a leave-one-out comparison, not an outside benchmark. "Missed clicks" is labelled as an estimate.
  - **Competing pages:** 2 or more pages each with 10%+ of a search's impressions.
  - **Falling and rising:** pages or searches whose impressions changed by 30% or more, from or to 50+.
  - **New and lost searches.**

  Falling, rising, new and lost say "not enough history" until the previous period is covered, instead of treating everything as new.
- **Overview:** the "positions 5–20" item now links to Opportunities.
- **Tests:** 30 API tests pass (2 new). They cover filter totals per mode, invalid filters being ignored, literal LIKE matching, an empty result reported as no data rather than zero, and each finder against simulated rows. A browser test covered Search and Opportunities at 1440 px and 390 px.
- **Not yet on real data:** the service account still has no Search Console access (live sync returns 403).

### SEO Command Center: Google account sign-in (19 Dec 2026)

- **Why:** the owner could not add the service account in Search Console, so the live sync still returns 403. The dashboard can now read Search Console and GA4 with the owner's own Google account (OAuth) instead.
- **Flow:**
  - `POST /api/google/connect` needs a session and CSRF. It returns Google's consent URL, with PKCE S256, a one-time state stored as a hash and valid 10 minutes, offline access and read-only scopes.
  - `GET /api/google/callback` is authorised by that state, because the SameSite=Strict session cookie is not sent on Google's redirect. It exchanges the code, refuses and revokes the token if both read scopes were not granted, and stores the refresh token AES-256-GCM encrypted with `AI_KEYS_SECRET`.
  - `POST /api/google/disconnect` revokes the token at Google and deletes it.
- **Use:** a connected account takes priority over the service account. If Google answers `invalid_grant`, the sync is recorded as a permission problem with "Reconnect" in the detail. The token is never returned to the browser.
- **Env:** `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`. Setup steps are in `docs/admin/SETUP.md`.
- **Tests:** 33 API tests pass (5 new):
  - refused without env;
  - session and CSRF on connect and disconnect;
  - forged, reused and expired state;
  - PKCE verifier and redirect URI;
  - the token is not stored or returned in plain text;
  - syncs use the user's token;
  - revoked access is reported;
  - missing scopes are refused and the token revoked;
  - disconnect revokes and falls back to the service account.

  A browser test confirmed that the connect button goes to accounts.google.com with the correct redirect URI.
- **Not yet tested against real Google:** that needs the owner's OAuth client.

### SEO Command Center: Google connected, first real data (19 Dec 2026)

- **Connection:** the owner connected cloudopsdesk@gmail.com (OAuth, app published "In production", unverified).
- **First real sync:**
  - Search Console: 3,267 rows. Data starts 6 Dec 2026.
  - GA4: 142 rows.
  - URL Inspection: 22 URLs checked so far (19 indexed, 3 "Discovered – currently not indexed"); the rest are checked on later runs.
- **Check against Google's own export** (`Performance-on-Search-2026-12-13.xlsx`): clicks, impressions and position match exactly for every day from 6 to 11 Dec.
- **Bug fixed:** the token cache in each serverless instance was not keyed by credential. Instances started before the connect kept using the service-account token for up to an hour, so GA realtime returned 403. The cache is now keyed by credential, and a regression test was added.
- **UI:** a sync error that comes before a later successful sync is now shown as "Resolved" in grey instead of red.

### SEO Command Center: speed, loading states, 24-hour view, data check (19 Dec 2026)

- **Why pages were slow:** measured live. Functions ran in Washington (`iad1`, Vercel's default) while the database is in Singapore, so every query crossed the world and back. Queries within one request also queued on one connection.
  - Load times: Search 4.2 s, Traffic 3.9 s, AI settings 6.4 s, Overview (all at once) 8.6 s.
  - **Fixes:**
    - `admin/vercel.json` `regions: ["sin1"]`, next to Neon.
    - Database pool raised from 1 to 5 connections, so a request's queries run in parallel.
    - AI settings looks up providers in parallel.
    - Traffic fetches the GA realtime count in parallel with the stored data.
- **Loading states:** a spinner, a progress bar and a status line that changes over time:
  - "Loading …"
  - "Crunching the numbers…" after 1.5 s
  - a note that the database wakes after idle, after 4 s
  - "taking longer than usual", after 12 s

  The 24-hour views say "Asking Google for the latest hourly figures…". Changing the period keeps the old numbers visible under a progress bar.
- **24 h period** on Search performance and Traffic. Read live from Google by the hour, not stored, and compared with the 24 hours before:
  - **Search Console:** dimension `hour`, `dataState: hourly_all`. The window ends at the latest hour Google has reported, and the page notes the first incomplete hour.
  - **GA4:** `dateHour` in the property time zone from `metadata.timeZone`. Hours are aligned to that zone; India's hours start at :30 UTC, which a test caught. The window ends with the current hour.
  - Hours with no row inside the range are real zeros.
  - Other pages fall back to 7 days.
- **Data check (live, 19 Dec):**
  - **Search Console:** daily, device and country totals equal the site totals for 7 and 28 days. Daily figures match Google's export exactly.
  - **GA:** daily and lead totals match across days, sources and pages. Sessions by source total 1 more than overall sessions (82 vs 81), because GA counts a session in each source/day it touches.
  - **Explained, not a bug:**
    - Searches add up to far fewer clicks than the site total (16 of 85), because Google hides rare searches.
    - GA Google sessions (26) are fewer than Search Console clicks (85), because GA counts only visitors who accept cookies.
  - Search and Traffic now say when a period has fewer days of data than selected (Google data starts 6 Dec 2026).
- **Tests:** 38 API tests pass (2 new: 24 h for Search Console and GA, including the time-zone alignment). Browser test with an artificial 5 s delay confirmed the loading stages, the 24 h views and a mobile width of 390 px.

### SEO Command Center: engineering audit fixes (19 Dec 2026)

Fixes for `docs/audit/ADMIN_ENGINEERING_AUDIT_2026-12-19.md`. The status of every finding is listed in section 13 of that report.

- **Numbers:**
  - **Complete days only.** GA syncs up to yesterday; Search Console syncs final data only. The next daily sync replaces the partial days stored earlier.
  - **Comparisons need history.** A comparison is shown only when stored data covers the whole previous period; otherwise KPIs say "no earlier data to compare". "new" now means the previous value was really 0.
  - **Re-syncs replace rows.** A Search Console re-sync replaces its date range, so rows Google stopped returning are removed.
  - **Page filter.** A page filter alone uses page totals.
  - **Lost searches** are no longer cut off by the 2,000-row limit.
  - **Visitors.** Summed visitor counts are removed from the breakdowns.
  - **Charts** show every day, break the line where data is missing, and label each line's scale.
- **Checks:**
  - A failed URL Inspection or PageSpeed check no longer hides the last good result; it is shown beside it.
  - Google's quota limit (429) stops URL Inspection without writing error rows. Failed URLs are retried first.
  - The crawler resolves only issues it actually re-checked.
  - The robots.txt matcher follows RFC 9309.
  - Canonicals are compared exactly.
  - Sitemaps: an index is followed, XML entities are decoded, other hosts are ignored, and every fetch has a timeout.
- **Syncs:**
  - Runs killed by the time limit are closed after 2 minutes.
  - A source that is already running is not started twice.
  - The Search Console backfill works in 60-day chunks within the time budget.
  - Google calls time out after 30 s.
- **Security:**
  - **Login:** at most 5 failures per network in 15 minutes (IPv6 per /64). Each attempt is recorded before the password is checked, so parallel requests can't slip past the limit. Failures from elsewhere only slow later failures down and never lock out the right password.
  - **Bad request bodies** return 400 and are not counted as failed logins.
  - **Password change.** Changing `ADMIN_PASSWORD` signs every session out.
  - **Google sign-in** must finish in the browser that started it (SameSite=Lax binding cookie).
  - **Lookups** use own properties only (`constructor` and similar are rejected).
  - **Error messages.** Database errors are no longer shown in the browser.
  - **AI page fetch** no longer follows redirects.
  - **Headers:** COOP added; hashed assets are cached for a year.
- **Interface:**
  - A page error no longer blanks the app.
  - Overview reports sources it could not load, instead of "Nothing flagged".
  - Tables reset to page 1 when their rows change. Opportunities tabs no longer share sort or search state.
  - Only the latest request may update a page.
  - A failed refresh keeps the data with a warning.
  - Every page shows a progress bar while refreshing.
  - A failed Search filter keeps the filters on screen.
  - **AI providers:** unsaved route edits survive reloads, and prices are validated.
  - **Assistant:** chat requests can't revive a cleared chat, and a failed question returns to the input box. Tabs keep their results. AI fields are rendered as text whatever shape they come in.
  - **Login screen:** "Connecting…" shows while the session check runs, and a server error is shown as an error, not the login form.
  - A stale CSRF token (signed in on another tab) is refreshed and the request retried once.
  - **CSV:** negative numbers stay numbers; the file starts with a UTF-8 BOM.
  - **Indexing:** shows "Not inspected yet" and "Check failed" separately.
  - **Keyboard and screen readers:** sortable headers are buttons; header tips open downwards; selected periods carry `aria-pressed`.
  - **Mobile menu:** `aria-expanded`, Escape and a backdrop close it, and its links are hidden from keyboard focus while closed.
  - Faint text meets 4.5:1 contrast. The page title and focus follow the route.
- **Schema:** `ALTER TABLE … ADD COLUMN IF NOT EXISTS` for `sessions.pw_tag` and `google_oauth_states.binding`. These are the first migrations. Existing sessions end once on deploy, so the owner signs in again.
- **Tests:** 48 API tests pass, 10 of them new (`tests/audit-fixes.test.mjs`). A browser check of all 11 pages at 1440 px confirmed no overflow and no NaN, undefined or error text. It also confirmed keyboard sorting, the "no comparison" state, and the mobile menu (Escape, hidden links) at 390 px.

### SEO Command Center: remaining audit items (19 Dec 2026)

- **Leads add up.** Lead events whose source or page had no session or page-view row that day are stored as lead-only rows, so source and page breakdowns equal the total (COD-022).
- **24 h Traffic** ends with the last complete hour, not the one in progress. Search Console hourly results are paginated (COD-024).
- **Overview dates.** Overview cards name the dates each source covers; Search Console and Analytics lag differently (COD-026).
- **Page address.**
  - Search filters, the Search table tab, the Opportunities tab and scope, and the Assistant tab are kept in the page address, so refresh, Back and shared links keep them.
  - When a stored 24 h choice falls back to 7 days, a note says so.
- **Keyboard and screen readers.** Tab lists use arrow keys, Home and End. Every chart has a "Show as table" data alternative.
- **Small fixes:**
  - Filter boxes are limited to 200 characters, matching the server.
  - Action messages clear themselves.
  - Tables no longer re-sort on every parent render.
  - The AI usage label is clarified.
- **Tests:** 49 API tests pass (1 new, for lead-only rows). A browser check confirmed filters surviving a reload, arrow-key tabs, the chart table, the Opportunities tab taken from the address and the 24 h notes.

### SEO Command Center: Phase 4, tasks and content (19 Dec 2026)

- **Tasks** (`#/tasks`):
  - **Statuses:** Backlog → To do → In progress → Completed, with priority and due date.
  - **Views:** Open, Overdue, Completed and All. KPIs show open, overdue, due in 7 days and completed in 30 days.
  - **Manual tasks** can be added with a link and details.
  - **Automatic tasks** come only from stable findings:
    - one task per technical-audit rule with open errors or warnings (notices stay on the audit page);
    - one task per page Google reports as not indexed.
  - **How automatic tasks behave:**
    - They are created by the daily audit sync (right after the crawl) or by "Update from findings".
    - The finding's key prevents duplicates.
    - A task closes itself when its finding disappears and reopens if it returns.
    - A task closed by hand stays closed, but shows "still found in data" while the finding exists.
    - Automatic tasks can't be deleted, only completed (they would come back).
  - Overview lists overdue tasks under "What needs attention".
- **Content** (`#/content`), three tabs:
  - **Inventory:** every sitemap page with real figures (Search Console 28 days, top search, Analytics views and leads, index status, open audit issues) and 9 pass/fail checks:
    - title 30–60 characters, description 70–160 characters;
    - one H1, 300+ words;
    - structured data, internal links in, image alt text;
    - indexed;
    - the top search reflected in the title.

    A check without the data it needs shows "–" and is not counted. There is no invented score. "Add task" turns a page's failing checks into one task.
  - **Ideas from searches,** each with stated rules:
    - searches with 10+ impressions in 90 days whose best page is below position 20;
    - new searches (none in the previous 28 days);
    - pages whose impressions fell 30%+ against the previous 90 days.

    Each idea can be added to the calendar or as a task once.
  - **Calendar:** Idea → Planned → Writing → Review → Published → Optimization required, as a board with status and date on each card. Past dates are flagged.
- **API:** `data/tasks` and `data/content`, behind the session and CSRF checks like every other route. Input is validated: lengths, statuses, dates, and http(s) links only. Still one Vercel function.
- **Schema:** new tables `tasks` and `content_items`.
- **Nothing is published or changed on the website from these pages.**
- **Tests:** 55 API tests pass (6 new in `tests/phase4.test.mjs`). A browser check on the preview server covered adding, overdue and status changes, the inventory checks and "Add task", adding ideas to the calendar, the board, the Overview overdue item and 390 px widths. No console errors.

### SEO Command Center: fixes from live testing after Phase 4 (19 Dec 2026)

Every live endpoint was checked read-only with one login (all 200). The totals agree across summary, series, devices, countries, platforms and pages. Three bugs were found and fixed:

- **Content inventory lost URL variants.** `http://cloudopsdesk.in/` and `https://cloudopsdesk.in/` share a path, and one overwrote the other. Inventory impressions were 5,449 against 5,496 on the Search page. Variants are now added up.
- **"Main search reflected in title" judged on noise.** 20 pages failed, most on one-off searches with 1–3 impressions (for example "cloudopsdesk.weebly.com"). The check now needs 10+ impressions; below that it shows "–" with "too few to judge".
- **Operator searches counted as real searches.** Queries like `(intitle:workday) -"stock price" site:.in` became a page's top search and content gaps. They are now excluded from both.

One test was added (56 pass).

### SEO Command Center: Phase 5, traffic, conversions, keyword groups and reports (19 Dec 2026)

- **Traffic page (7 days and longer):**
  - **SEO funnel:** Search impressions → Search clicks (Search Console) → Organic Search visits → leads from those visits (Analytics), over the same dates in both sources.
    - The funnel is marked partial if either source misses days.
    - Ratios are shown only between steps from the same source.
    - A note explains why Search clicks and Analytics visits never match.
  - **Breakdowns** by channel, country, device and landing page: sessions, engagement rate, average engaged time, leads and lead rate.
  - **Leads by method and service:** read from the site's `generate_lead` parameters. GA can only report them once `method` and `service` are registered as event-scoped custom dimensions (owner task from Phase 0). Until then the page says "unavailable: not registered" with the steps to register them. GA does not backfill.
  - **Visits from AI assistants,** by referrer.
- **Keywords page:**
  - The brief's 14 categories as visible text rules over real Search Console searches, plus Brand and "Not in any group". Group totals, change against the previous period, weekly impressions/clicks and average position, and the searches in each group.
  - A country filter, from a new Search Console table of searches by country.
  - No search volumes; they are not available from Google and are never estimated. Searches using operators are left out.
- **Reports page:**
  - Weekly (Monday–Sunday), monthly and quarterly reports, each against the period before. Covers Search totals, top searches and pages, traffic and leads, channels, tasks and content work, and current index and audit status (labelled "now").
  - Partial periods and missing comparisons are stated, and shown as "–", never as zero.
  - CSV export and print / save as PDF (print stylesheet).
- **Data:**
  - New tables `gsc_query_country_daily`, `ga_dim_daily` and `app_state`.
  - The GA sync fetches each breakdown separately, so a breakdown GA rejects is recorded without failing the main sync.
  - Both new tables backfill on their first run.
- **Tests:** 62 pass (6 new in `tests/phase5.test.mjs`). Each one checks figures against the stored rows: breakdowns add up to the daily totals, funnel dates match in both sources, group totals match their searches, report totals match, and comparisons are null without data.
- **Browser check** on the preview server (desktop and 390 px): Traffic breakdowns and funnel, Keywords with the country and group in the address, Reports for each type and period, and the print layout. Fixed during the check: panels in two-column grids overflowing on mobile.

### SEO Command Center: fixes from live testing after Phase 5 (19 Dec 2026)

Ran Search Console and Analytics syncs on the live app ("Sync now"; both ok), then checked every Phase 5 endpoint (all 200, 130–250 ms).

- **Checks that passed:**
  - Channel, country, device and landing-page breakdowns each add up to Traffic's 78 sessions and 9 leads.
  - Lead method and service are registered in GA and add up to 9 leads.
  - The funnel is marked partial because data starts 6 Dec.
- **Fixed: reports compared unequal periods.** The current week had 4 days of Search Console data but was compared with the full previous week (−43% clicks). When a source's data ends before the period does (period in progress, or Search Console's delay), the previous period is now cut to the same number of days. The page says so.
- **Fixed: keyword rules missed real searches.** Live searches left in "Not in any group" were matched to groups. DevOps now includes tools (Jenkins, Terraform, Docker, Ansible, CI/CD…), plus the matching changes:

  | Rule | Now matches |
  |---|---|
  | Cloud Engineer | "cloud ops engineer", "cloud infrastructure" |
  | Career | "workday … support" and similar |
  | Training | "terraform associate" and similar |
  | Brand | "cloudops reviews" |

- **Tests:** 62 pass; both fixes are covered.

### SEO Command Center: Phase 6, external data (19 Dec 2026)

- **Bing Webmaster Tools** (free; `BING_WEBMASTER_API_KEY`; setup in `docs/admin/SETUP.md`).
  - **Synced daily:** site clicks and impressions, searches and pages with positions (weekly in Bing), crawl stats, and inbound links per page.
  - **Bing page:** KPIs, daily chart, crawling, searches and pages.
  - **Backlinks page:** links Bing knows about. It says clearly that this is partial and that a full index needs a paid provider.
  - **Errors:** a bad key is reported as a permission error and never echoes the key (it travels in the query string). A failed run keeps the last good link snapshot.
- **Competitors.**
  - **What it reads:** the owner adds up to 20 domains. Once a day (with the audit run, or "Check now"), their robots.txt and sitemap files are read. Other pages are not fetched, and no traffic or keyword estimates are made.
  - **Counting:** the first successful check is the baseline. After it, new and removed pages are tracked. "Removed" is measured against the last successful check, so a failed check removes nothing.
  - **SSRF protection** (server-side requests to owner-supplied domains):
    - domain names only, and not this site;
    - https only;
    - every hop, including redirects, must resolve to a public address (private, loopback, link-local, CGNAT, metadata and multicast ranges are refused);
    - 10 MB and 10 s limits per file, 25 sitemaps and 20,000 URLs per competitor, at most 3 redirects;
    - gzip is decompressed with an output cap.
  - **Residual risk:** DNS rebinding between the check and the request. Only logged-in admins can add domains.
- **Paid providers:** `docs/admin/PAID_DATA_PROVIDERS.md` compares DataForSEO, Serpstat, SE Ranking, Ahrefs, Semrush and Moz from their own pricing pages.
  - **Estimate for this site:** DataForSEO about $7–61 a month (arithmetic shown); subscriptions $100–649 a month.
  - **Nothing is connected;** the owner decides.
- **Integrations** lists Bing and Competitor sitemaps with setup notes. The paid providers point to the cost document.
- **Tests:** 66 pass (4 new in `tests/phase6.test.mjs`). They cover:
  - Bing date parsing and figures;
  - two-page link pagination;
  - a bad key never leaking;
  - competitor baseline, new and removed pages, gzip sitemaps, foreign-host URLs ignored;
  - a failed check keeping state;
  - refusals: a private-address domain, a redirect to `http://169.254.169.254`, and a redirect to a host resolving to the metadata address.
- **Browser check:** Bing, Backlinks and Competitors pages, desktop and 390 px, no overflow.
- **Not tested against the live Bing API:** there is no key yet. Bing announced the retirement of its SOAP/POX APIs (31 Aug 2026); the JSON endpoints used here are still documented. The first live sync will confirm them.

### SEO Command Center: Phase 7, evidence-backed AI recommendations (19 Dec 2026)

- **Facts** (`lib/ai/facts.js`): numbered facts F1…Fn, built from stored data with their source:
  - Search Console totals, pages and near-top searches;
  - URL Inspection;
  - open technical-audit issues;
  - failing content checks and content gaps;
  - keyword groups;
  - Analytics totals, lead pages, channels and the funnel;
  - Bing, when connected;
  - new competitor pages.

  A section that fails says "Data unavailable". Nothing is filled in.
- **Recommendations:**
  - **What the model must return:** title, priority, category, `evidence_ids`, explanation, action and expected benefit, and it is told not to predict numbers.
  - **What the server does:**
    - drops any recommendation without a valid fact ID;
    - shows the stored fact text as evidence, never the model's wording;
    - flags numbers in the advice that appear in no fact (ignoring paths, quoted searches, years and small counts);
    - normalises priority and category.
  - **On the page:** clearly labelled as AI suggestions to check. The number dropped is shown, and each recommendation can be added as a task once (`origin ai:<hash>`, source "AI recommendation").
- **Chat assistant:** answers from the same facts, naming the source of each figure.
- **Cost:** the AI gateway's free providers with a 24-hour cache. Nothing runs unless someone clicks. Nothing is changed on the website.
- **Tests:** 69 pass (3 new in `tests/phase7.test.mjs`, AI provider mocked). They cover:
  - facts matching stored figures;
  - the number checker;
  - uncited, unknown-ID and malformed recommendations dropped;
  - invented "250%" flagged;
  - turning a recommendation into a task, and a duplicate refused.
- **Browser check:** generate, evidence, "Add as task" then visible in Tasks, 390 px, using the mocked provider. No real AI calls were made in testing.

### SEO Command Center: code testing after Phase 7 (19 Dec 2026)

- **Code checks on the merged branch:**
  - `npm test` 69/69;
  - `npm audit`: 0 vulnerabilities;
  - ESLint (temporary config, not committed): no undefined variables, unused code, unreachable code, missing keys or hook-rule problems, including hook dependencies;
  - every route checked for its guard: session (plus CSRF on writes), cron secret, or OAuth state.
- **Live Phase 7 check:** one recommendations run on the free route.
  - Groq `openai/gpt-oss-120b` answered in 3.1 s from 65 stored figures.
  - All 8 recommendations cited valid figures; none were dropped.
  - The evidence shown was the stored facts.
  - The run is cached for 24 hours.
- **Fixed:** the number checker read "position 30," as "30,". A comma now counts only as a thousands separator. Test added.

### SEO Command Center: live UI and bug testing after #58 (19 Dec 2026)

- **Live sweep:** all 21 screens at 1440 px and 390 px, signed in, read-only.
  - No script errors and no failed API calls.
  - No "NaN"/"undefined"/"null" text and no page-level horizontal overflow.
  - Every screen ready in under 2 s.
- **Live interactions (read-only):**
  - period buttons, the 24 h view and keyword groups;
  - table sort, search, paging and CSV export;
  - country filter, report types and periods;
  - chart "Show as table", mobile menu, sign out.
- **Local preview (writes):**
  - tasks: add, change status, HTML shown as text;
  - competitors: invalid, private, IP and own-site domains rejected with clear messages; add and remove.
- **Fixed:**
  - **Keywords and Bing had no period buttons** although they use the period. Keywords silently showed 7 days after the 24 h view was picked on Traffic. Buttons now show on every page that reads the period, driven by the `period` flag in the navigation.
  - **Wrong empty-table message.** When a table search hid every row (e.g. a search kept after switching keyword group), the table said "No searches in this group". It now says nothing matches the search text, how many rows are hidden, and offers "Clear search".
  - **CSV export** wrote averages with full float precision (51.27014755959137). Now 4 decimals.
  - **Task and competitor messages** are announced to screen readers (`role="status"`).
- **Checked, not a bug:** the Monthly report lists only December, because stored data starts 6 Dec 2026.

### SEO Command Center: Bing connected, weekly search rows (19 Dec 2026)

- **Bing connected** (owner added `BING_WEBMASTER_API_KEY`). First live sync:
  - ok, 17 rows, site data from 10 Dec;
  - 3 impressions and 0 clicks;
  - 25 pages in Bing's index, 1 inbound link, crawl with 0 errors.
- **Bug:** the sync received 2 search rows, but the Searches table was empty for every period. The table only counted rows dated inside the daily window, which ends on the last daily total. Bing dates search and page rows by week, and those dates can be later.
  - **Fix:** each weekly table uses its own period (same length, ending at its latest week), and the page states the weeks shown.
  - **Sync detail:** now reports rows *stored* against rows received, with their week dates.
  - **Test:** a regression test mocks rows dated after the daily window.
- **Not yet confirmed on the live data,** which isn't read outside the app. The new sync message will show the stored rows' dates after the next sync.
