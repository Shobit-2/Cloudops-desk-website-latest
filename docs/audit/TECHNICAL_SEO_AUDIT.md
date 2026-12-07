# Technical SEO Audit: cloudopsdesk.in

**Date:** 8 December 2026
**Source of truth:** the live site, https://cloudopsdesk.in, crawled on 8 Dec 2026.
**Fixes:** branch `global-seo-audit`, built and re-tested locally.

Status labels: **Fixed** = done in the branch and verified · **Owner** = needs a business decision or information · **Rec** = recommendation, not yet done.

---

## 1. Crawl and indexability

| Check | Live result | After fixes |
|---|---|---|
| URLs in sitemap | 83, all HTTP 200 | 85 (adds `/privacy-policy`, `/terms`) |
| URLs found through internal links but missing from the sitemap | 0 | 0 |
| Orphan pages (no internal links in) | 0 (fewest links in: 1, on 2 blog posts) | 0 (fewest: `/blog/react-interview-questions` with 2) |
| robots.txt | Allows everything, lists the sitemap and allows the AI crawlers | Unchanged (fine) |
| Canonical tags | One per page, self-referencing, correct on all 83 | Same; the 404 page has none, which is correct |
| Meta robots | Duplicate tags: a static `index, follow` plus each page's own tag. The 404 page carried both `index` and `noindex` | One tag per page: `index, follow, max-image-preview:large, max-snippet:-1`, or `noindex, follow` on the 404 page (**Fixed T-09**) |
| Unknown URLs | Real HTTP 404 with a noindex page | Same |
| www and http redirects | www → apex returns a 308 (set in Vercel domain settings); http → https works | Same |
| Duplicate titles or descriptions | 0 | 0 (checked at build time; the build fails if any appear) |
| One H1 per page | Yes, on all 83 | Yes, on all 85 |

## 2. Rendering: the biggest finding (**Fixed T-01**)

The pages were prerendered, but React's streaming renderer split any page larger than about 12 KB into two parts:

- `<main>` held only `<div role="status" aria-label="Loading page content">`;
- the real content sat in `<div hidden id="S:0">` outside `<main>`, with a `$RC(...)` script that moved it in after JavaScript ran.

Google renders JavaScript and still indexed the pages. But Bing, AI answer engines, social link previews and any crawler that doesn't run JS saw an **empty `<main>`** on all 83 pages. It also delayed the largest paint on the homepage to 5.6 s (simulated).

**Fix:** `entry-server.tsx` now calls `prerenderToNodeStream` with `progressiveChunkSize: Infinity`, so every resolved page is written inline.

**Verified:** `<main>` now contains the full text, for example 1,192 words on `/devops-job-support` and 1,616 on `/blog/sql-interview-questions`. A browser check of all 86 URLs (85 pages plus the 404) found 0 hydration or console errors.

## 3. Core Web Vitals and performance

Lighthouse 12 mobile simulation (Moto G Power, slow 4G). "Fixed" numbers come from a local build served with gzip; re-measure on production after deploy.

| Page | Perf (live → fixed) | LCP | CLS | TBT |
|---|---|---|---|---|
| `/` | 57 → **98** | 5.6 s → **2.1 s** | 0 → 0 | 600 ms → **0 ms** |
| `/devops-job-support` | 89 → **97** | 3.7 s → **2.3 s** | 0 → 0 | 0 → 0 |
| `/blog/sql-interview-questions` | 86 → **92** | 4.0 s → **3.0 s** | 0 → 0 | 10 → 0 ms |
| `/blog` | 76 → **91** | 6.4 s → **3.1 s** | 0 → 0 | 10 → 0 ms |

Real-device check on the live site, unthrottled Chrome: average LCP was 1.3 s on mobile, 1.2 s on tablet and 1.5 s on desktop, and CLS was at most 0.009 on all 249 page views.

Targets: LCP ≤ 2.5 s (met on service pages; blog pages are about 3 s simulated, see Rec below), INP ≤ 200 ms (TBT 0 ms suggests yes; confirm with field data in Search Console), CLS ≤ 0.1 (met).

| ID | Change | Status |
|---|---|---|
| T-02 | Self-hosted Outfit variable font (32 KB woff2, preloaded) with a size-matched Arial fallback. This removed two third-party connections and the late text reflow (blog CLS had been 0.173 before this) | **Fixed** |
| T-06 | GA4 and the Meta Pixel (~280 KB) now load when the browser is idle after page load, not at load | **Fixed** |
| T-07 | Blog cards use 640 px WebP thumbnails (about 9 KB each instead of about 52 KB JPEG); the article cover gets `fetchpriority="high"` | **Fixed** |
| T-17 | Cache headers: fonts 1 year (immutable), blog images 7 days plus stale-while-revalidate | **Fixed** |
| C-10 | `/blog` downloads all article bodies (77 KB) just to list cards. Split metadata from bodies once the blog has 40+ posts | Rec |
| — | Blog article LCP is the cover image (about 3 s simulated). Serving AVIF/WebP via `<picture>` would bring it under 2.5 s | Rec |

## 4. On-page elements

- **Titles:** 85 unique, 30–65 characters. Blog posts use `seoTitle` when the title is long.
- **Meta descriptions:** 85 unique, 110–170 characters. The build warns when one falls outside that range.
- **Heading hierarchy:** footer boilerplate headings (an `h2` slogan and `h3` column labels) were repeated on every page and showed up in every page's outline. They're now styled `<p>` (**Fixed T-14**).
- **Images:** every content image has `alt` text, and blog cover alt text now says what the image is (`"<category> cover: <title>"`). Explicit width and height are set on blog images.
- **URL structure:** short, lowercase, hyphenated, no trailing slash (`cleanUrls`, `trailingSlash:false`). No changes needed. No URLs were changed, so no redirects were needed.

## 5. Internal linking

- Every service page links to its cluster hub and its related pages; the footer links to all 85 pages.
- Blog → service links were generic before (for example, the Kubernetes posts didn't link `/kubernetes-job-support`). Each article now links to the matching job-support, training, certification or mock-interview page and to related question banks (**Fixed B-04**).
- "More articles" showed the same 3 posts on every article. It's now "Related articles", chosen by shared tags and category (**Fixed B-02**).
- The logo was a `<div onClick>`, so not a crawlable link. It's now `<Link to="/">` (**Fixed T-11**).

## 6. Structured data

| Type | Where | Notes |
|---|---|---|
| Organization | All pages | Was `["Organization","LocalBusiness"]` with no street address; LocalBusiness requires one, so the type is invalid there. It's now `Organization`, for a remote-first business: global description, `priceRange` removed (**Fixed T-13**). `numberOfEmployees` 10–50 and `foundingDate` 2023 still need the owner to confirm (**Owner C-04**) |
| WebSite, ItemList | All pages | The ItemList promoted "Live Interview Support". It's now "Interview Preparation" |
| WebPage + BreadcrumbList | All but the homepage | OK |
| Service | 41 service pages | OK, with `areaServed`. No prices, ratings or offers, which is correct because none are published |
| Course | 14 training pages | Name, description and provider only; no invented course instances or prices |
| FAQPage | 58 pages | Valid. Google shows FAQ rich results only for authoritative government and health sites since 2023, but the markup is harmless and helps AI answers |
| BlogPosting | 21 posts | `dateModified` now uses `updated`; `citation` lists the verified sources; the author is "CloudOpsDesk engineering team", linked to /about. A **named Person author** needs real people (**Owner C-05**) |
| Person | — | Not added. No real author or mentor profiles exist yet, and the brief forbids inventing them |
| Review / AggregateRating | — | None, which is correct. No fabricated ratings; the "4.9/5" text claim was removed (**Fixed C-02**) |

## 7. Mobile and accessibility

| ID | Issue | Status |
|---|---|---|
| T-03 | Pages scrolled sideways on mobile (501 px wide on a 390 px screen) on 4 pages, including the homepage. Causes: decorative blobs and long unbreakable code strings. All 85 pages re-tested at 360 and 390 px | **Fixed** |
| T-10 | `<button>` nested inside `<a>` (9 places) | **Fixed** |
| T-11 | Services dropdown: no `aria-expanded`, Escape didn't close it, and hidden links were still reachable with Tab | **Fixed** |
| T-12 | Mobile menu could be cut off on short screens with no way to scroll | **Fixed** |
| T-15 | Low-contrast blog chips, metadata and footer labels | **Fixed** |
| C-08 | White text on `sky-500` buttons is 2.8:1 (needs 4.5:1) | Kept by owner (brand colour) |
| C-09 | Many 10–11 px uppercase labels | Rec |

Lighthouse accessibility is 96 on all templates. The remaining deductions are C-08 and C-09.

## 8. Analytics, consent and conversion tracking

- GA4 (G-X3GCH9XYFV) uses Consent Mode v2, denied by default. The Meta Pixel stays revoked until the visitor accepts. The banner works, and its choice persists (tested).
- **Lead events added (T-04):** `generate_lead` in GA4 and `Contact`/`Lead` in Meta, sent for WhatsApp, email and phone clicks and quote-form submissions, with `method`, `page_path` and `service`.
  - **Action for you:** GA4 → Admin → Events → mark `generate_lead` as a Key event.
- **SPA page views for the Meta Pixel (T-05):** added.

## 9. International SEO

- **hreflang:** not appropriate today. There is one English site with no localized variants, and adding hreflang to a single language version gives no benefit.
- **Currency:** no prices are published anywhere, so there is no currency to localize. Publishing price ranges in INR, USD and GBP would reduce friction for international buyers (**Owner C-05**). Competitors that show USD pricing are listed in COMPETITOR_ANALYSIS.xlsx.
- **Country landing pages:** not created. The autocomplete data shows real demand differences only for broad terms (UK "CV", US "resume", "job support" meaning disability services in the US, government schemes in SG/AU). Country pages are justified only with genuinely different content (time zones, payment methods, local hiring norms). See GLOBAL_SEO_ROADMAP.md, Month 4.
- **Time zones:** the site states IST/US/UK coverage. A "How remote support works across time zones" section is proposed in CONTENT_GAP_ANALYSIS.md.

## 10. Security and best practices

- HTTPS everywhere; Lighthouse best practices score is 100.
- No secrets in client code. Contact data is limited to the public WhatsApp number and Gmail address.
- The quote form stores nothing server-side; it opens WhatsApp with the message pre-filled. The new privacy policy says so.
- All 130 outbound links resolve, including the new article references.
- No new runtime dependencies were added. The only additions are the self-hosted font, images and small code changes.
