# CloudOpsDesk SEO Command Center: crawler and content-check truth audit

Date: 2026-12-19. Scope: `admin/lib/sources/crawl.js`, `inspection.js`, `pagespeed.js`, `lib/content.js`, plus related `lib/queries.js` and `lib/sync.js`, compared against an independent crawl of https://cloudopsdesk.in. The audit was read-only. No repo files were changed and admin.cloudopsdesk.in was not contacted.

Evidence files (all in `/private/tmp/claude-502/s/186905133150/scratchpad/final/c/`):
- `crawl.mjs` / `crawl.json`: independent crawl (robots, sitemap, 95 pages, internal links, images, external sample)
- `probes.mjs` / `probes.json`: URL variants (http, www, slash, case, query), 404s, /admin, /.env, /.git
- `ext.mjs` / `ext.json`: 60 external doc links + 31 external images
- `bundles/`: the main JS bundle + 37 lazy chunks, scanned for secrets and admin/API references
- `html/`: 6 raw pages used for boilerplate measurements
- `sim/`: offline scenarios that run the **real** `crawl.js` against a fake site and a fake DB (`node --import ./register.mjs sim.mjs`). There is no network and no repo change.

## Counts

| Item | Value |
|---|---|
| Sitemap files | 1 (`/sitemap.xml`, urlset, not an index), 95 `<loc>` |
| Sitemap pages crawled (status, chain, title, desc, canonical, robots meta + header, H1/H2, JSON-LD, imgs, og/twitter, lang, hreflang, bytes, SSR text) | 95 |
| Internal link targets discovered | 96 (95 sitemap + `/careers`) |
| Internal images checked (HEAD) | 57/57 = 200 |
| External links checked | 50 (wa.me/LinkedIn sample) + 60 docs links |
| External (hotlinked) images checked | 31 |
| URL-variant / security probes | 22 |
| JS files scanned | 38 |
| Offline crawler scenarios run against real crawl.js | 14 |
| Per-page comparisons with dashboard (title, desc, H1 count, canonical, words, images, schema types) | 95 × 7 = 665, **0 mismatches** |
| Total HTTP requests to the public site + externals | about 370 (max 2 concurrent) |

## Verified correct (independently reproduced)

- **URL set:** the dashboard's 95 crawl pages, the 95 indexing rows and the 95 content-inventory rows are exactly the 95 sitemap URLs. There are no trailing-slash, www, http, query or case duplicates and no missing pages.
- **"Pages without errors 95/95" and "0 issues":** correct for the rules crawl.js implements, and every sitemap page meets every rule:
  - All 95 pages return 200 with no redirects. None has noindex, in the meta tag or in the X-Robots-Tag header.
  - Exactly 1 title, 1 description and 1 self-canonical per page.
  - Titles are 31–60 characters and descriptions 70–160 characters. No titles, descriptions or H1s are duplicated.
  - Exactly 1 H1 per page. Every page has at least 1 H2.
  - All JSON-LD parses (Organization, WebSite, ItemList, WebPage, plus BreadcrumbList, FAQPage, Service, BlogPosting and Course).
  - Every image has an alt attribute (2 decorative `alt=""` per page) and width/height.
  - og:image and the full set of og/twitter tags are present, `og:url` equals the URL, and `lang="en"` is set.
  - Responses are under 310 ms. No page is orphaned. No internal link is broken or goes through a redirect.
- **`/careers` is correctly not flagged** as "not in sitemap": it is noindex, and the crawler reads the robots tag of non-sitemap link targets.
- **Content is server-rendered:** prerendered HTML has 675–1,787 words and no empty `#root`, so a raw-HTML crawler is adequate today.
- **robots.txt is parsed correctly:**
  - The `*` group's `Disallow: /api/, /_internal/, /wp-admin/, /wp-login.php` blocks no sitemap URL.
  - The AI-bot groups are ignored for Googlebot, as RFC 9309 requires (COD-019 fix holds).
- **Indexing counts:** 63 PASS + 4 NEUTRAL ("Discovered – currently not indexed") = 67 inspected, with 28 not inspected yet. The UI tooltip labels 63/67 as "out of inspected". google_canonical equals user_canonical equals the page canonical on every inspected URL.
- **Content inventory:**
  - Impressions per page equal Search Console page totals for all 95 pages. The `http://cloudopsdesk.in/` row (1 impression) is correctly merged into `/`.
  - The "Main search reflected in title" pass/fail was recomputed for all 23 judged pages and matches the code's own rule (but see CR-12).
- **"Links checked: 58"** = 1 non-sitemap page (`/careers`) + 57 internal images. This matches the independent count.
- **COD-006/020:** sitemap fetch has a timeout and index support. COD-019 is fixed. COD-015 is fixed for page and link rules only (see CR-02). COD-021 is only partly fixed (see CR-04).
- **No secrets in the public site.** Across the bundle and 37 chunks there are 0 hits for `admin.cloudopsdesk`, `AIza…`, `sk-…`, `gsk_…`, `AKIA…`, `ghp_…`, DB URLs or GA/GTM IDs. "password/token/secret" hits are all marketing or blog copy. `/api/users/` is a code sample inside a blog post.
- **Public-site hygiene:**
  - http→https and www→apex use 308. A trailing slash gets 308 to the slash-less URL, and `/index.html` gets 308 to `/`.
  - Query-string URLs return 200 with a clean canonical.
  - Unknown paths, `/.env`, `/.git/config` and `/package.json` return a real 404 page with `noindex`.
  - HSTS, nosniff, XFO and a referrer policy are present.

## (A) Dashboard / crawler defects

### CR-01: One timed-out page turns into "Broken internal link" errors on every page that links to it, plus false orphans
- Module: Technical audit (crawler). Severity **P1**. Type: Confirmed bug / Data accuracy issue. Confidence: High (reproduced with the real crawl.js, scenario S2).
- **Root cause:** `crawl.js:193-194`: a page that throws gets a row with no `status`. `crawl.js:233` puts every crawled page into `statusOf` as `{status: undefined}`, so it is never re-checked. `crawl.js:253` then treats `s.status == null` as broken and adds `broken_link` (severity **error**) to every source page, with the detail "`https://cloudopsdesk.in/ → undefined`". `crawl.js:266-270` counts inlinks only from fetched pages, so every page linked only from the failed page becomes `orphan`. `content.js:22-47` then auto-creates high-priority tasks for both.
- **Evidence (sim S2, home page times out):** `fetch_failed /`, `broken_link /a|/b|/c (https://cloudopsdesk.in/ → undefined)` and `orphan /a|/b|/c`. On the real site the home page has 94 inlinks and links to 80 pages. A single 15 s timeout on `/` would show about **1/95 "Pages without errors"**, 94 broken-link errors and up to 80 orphan warnings, all false.
- **Recommended fix:**
  - Don't seed `statusOf` with failed pages, or re-check them once.
  - Report link targets whose own fetch failed as "could not verify", not as broken.
  - Skip orphan and inlink rules (and don't write `inlinks`) when any page failed.
- **Regression test:** a mock site where `/` throws TimeoutError. Expect no `broken_link` or `orphan` issues and `inlinks` unchanged.

### CR-02: A partial crawl still runs and resolves site-wide rules (COD-015 fix incomplete); an empty sitemap wipes the audit
- Module: Technical audit. Severity **P2**. Type: Confirmed bug. Confidence: High (sim S3) / Medium-High for the empty-sitemap path (code reading).
- **Root cause:**
  - `crawl.js:263` defines `complete = !only && crawled.left === 0`. Failed fetches count as "done", so the crawl is still "complete".
  - `crawl.js:308` resolves every SITE_RULE whenever `complete` is true.
  - The duplicate check (`:272-276`) skips the failed page, so its partner no longer has a duplicate.
- **Evidence (sim S3):** `title_duplicate` was open on `/a` and `/b`. `/b` times out, and **both keys are resolved** (2 of 2), although nothing was fixed. They reopen on the next good crawl, so history flaps and "Fixed in 30 days" is inflated.
- **Same root cause, empty sitemap:** a sitemap that returns 200 with 0 `<loc>` (for example an SPA fallback or a bad build) gives `targets=[]` and `left=0`, so `complete=true`. `crawl.js:288` (`DELETE FROM crawl_pages WHERE run_id <> runId`) then deletes every page and resolves all site-rule issues.
- **Recommended fix:** set `complete` only when every target returned a status (no `error`), and refuse to run when the sitemap is empty or shrinks sharply.
- **Regression test:** open duplicate issues while one partner times out; expect them to stay open. An empty sitemap must raise an error and keep `crawl_pages`.

### CR-03: The crawl takes 53 s of a 50 s budget, so the daily audit cron never runs tasks, competitors or PageSpeed
- Module: Sync / Technical audit / PageSpeed / Tasks. Severity **P1** (stale and incomplete data presented as current). Type: Confirmed bug / Performance issue. Confidence: High.
- **Evidence:**
  - `crawl_runs` durations today: 43.3 s, 45.3 s, 51.2 s. The `sync_runs` row for crawl runs 08:53:14.6 to 08:54:07.9, which is **53.3 s**.
  - All 95 page fetches started within 0.9 s (checked_at 08:53:15.479 → 08:53:16.341) and the slowest took 186 ms, so about 48 s is spent in DB writes.
  - `lib/sync.js:59-63` (`runAll('cron', 50_000, ['crawl','tasks','competitors','pagespeed'])`) skips every later source once `Date.now() > deadline - 5000`. That condition is always true after a 45–53 s crawl.
  - The deferral is not written to `sync_runs`, so Integrations shows only the last manual "ok".
  - PageSpeed coverage is 31/95 pages, all tested manually at 08:xx today, and it can't advance through cron.
  - The function limit is 60 s (`vercel.json`). A few more blog posts will push the crawl past 60 s. The transaction then rolls back, so the audit stops updating, and the `crawl_runs` row stays `running` with no reaper.
- **Root cause:** `crawl.js:284-315` runs one awaited statement per page and per issue inside a single transaction (95+ round trips). Several sources share one 50 s budget.
- **Recommended fix:**
  - Batch the upserts (one multi-row INSERT per table).
  - Give each audit source its own cron or invocation.
  - Record "deferred" runs.
  - Add a reaper for `crawl_runs`.
- **Regression test:** add 50 ms latency per statement to a fake DB with 95 pages. Expect the crawl under 10 s, and `runAll(GROUPS.audit)` to reach pagespeed.

### CR-04: Trailing-slash normalisation makes the crawler audit a different URL from the one in the sitemap (COD-021 fix incomplete)
- Module: Technical audit / sitemap. Severity **P2** (latent; today's sitemap has no slash URLs). Type: Confirmed bug. Confidence: High (sims S4, S5).
- **Root cause:** `crawl.js:66` strips the trailing slash. `crawl.js:168-169` crawls the *normalised* URL, not the sitemap `<loc>`. `crawl.js:185` normalises the Location header. `crawl.js:214` compares the canonical "exactly" against the already-normalised URL.
- **Evidence:**
  - The real site redirects `https://cloudopsdesk.in/blog/` with 308 to `/blog` (probes.json).
  - **S4:** a sitemap listing `/blog/` gives **no** `redirect_in_sitemap`; the crawler fetched `/blog` instead.
  - **S5:** a site that consistently uses slash URLs (sitemap `/c/`, canonical `/c/`) gets the false error `redirect_in_sitemap /c (308 → https://cloudopsdesk.in/c)` and `link_to_redirect … /c → /c`.
  - Same normalisation of link hrefs (`:83`): a link to `https://www.cloudopsdesk.in/about/` (a 2-hop redirect, see probes) would be checked as `/about` and pass.
- **Recommended fix:** fetch and report the exact sitemap and href URL. Use normalisation only for grouping and dedupe, and flag variant links and canonicals as notices.
- **Regression test:** add S4 and S5 to tests.

### CR-05: The word count includes about 438 words of header, nav and footer, so "Fewer than 300 words" and the "300+ words" content check can never fail
- Module: Technical audit / Content inventory. Severity **P2**. Type: Data accuracy issue. Confidence: High.
- **Root cause:** `crawl.js:78-79,103` counts all body text. `content.js:148` reuses it.
- **Evidence:**
  - Every page carries 438–446 boilerplate words (html/ measurements).
  - `/terms`: the dashboard shows 675 words; the `<main>` content is **224**.
  - `/careers`: 536 total, **85** in main.
  - The smallest sitemap page shows 675. Sim S14: 50 words of main content are counted as 490.
  - All 95 pages "pass" the check by construction.
- **Recommended fix:** count `<main>` (or the body minus header/nav/footer/aside).
- **Regression test:** S14 should give 50.

### CR-06: External images and external links are never checked; the dashboard missed a broken homepage image
- Module: Technical audit. Severity **P2**. Type: Missing functionality (caused a missed real defect). Confidence: High.
- **Root cause:** `crawl.js:85` only counts external links. `crawl.js:89` keeps only internal images, so `broken_image` can't fire for hotlinked assets.
- **Evidence:**
  - `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/amazonwebservices/amazonwebservices-original-wordmark.svg` returns **403** ("Package size exceeded the configured limit of 50 MB") on `/` (SITE-01).
  - The dashboard shows 0 issues.
  - 3 external docs links redirect (SITE-04).
- **Recommended fix:** HEAD-check external images (high priority) and a capped sample of external links weekly. Add `broken_external_image` (error) and `external_link_redirect` (notice) rules.
- **Regression test:** a mock external image returning 403 should give a `broken_image` issue.

### CR-07: noindex detection misses `content="none"` and misreads bot-scoped X-Robots-Tag
- Module: Technical audit / Indexing. Severity **P3**. Type: Confirmed bug (latent). Confidence: High (sim S6).
- **Root cause:** `crawl.js:204`, `crawl.js:243-244` and `queries.js:250` regex-test only `/noindex/`.
- **Evidence:**
  - A sitemap page with `<meta name="robots" content="none">` (equivalent to noindex, nofollow) gave **no** `noindex` issue.
  - `X-Robots-Tag: bingbot: noindex` would be reported as a Google noindex (error).
  - Only `robots` and `googlebot` meta are read, which is correct.
- **Recommended fix:** parse directives, treat `none` as noindex, and honour a `ua:` prefix in X-Robots-Tag.
- **Regression test:** meta `none` should raise `noindex`; `X-Robots-Tag: bingbot: noindex` should not.

### CR-08: Regex HTML parsing reads only the first title, description and canonical, and misses unquoted attributes
- Module: Technical audit. Severity **P3**. Type: Confirmed bug (latent). Confidence: High (sims S9–S11).
- **Root cause:** `crawl.js:74,76,100` use `find` and `match` (first only). `crawl.js:91` requires a quoted `type`. `crawl.js:77` counts H1s inside `<noscript>`/`<template>`.
- **Evidence:**
  - `<script type=application/ld+json>` (a common minifier output) gives `schema_types=[]`, a false `schema_missing`, and a broken block would never raise `schema_invalid`.
  - Two `<title>`s, two descriptions or two canonicals are never flagged. Google ignores conflicting canonicals.
  - An empty first description hides a real second one.
  - An H1 inside `<noscript>` counts, so `h1_multiple` fires.
- **Recommended fix:** use a real HTML parser (parse5 or htmlparser2), and add `title_multiple`, `desc_multiple` and `canonical_multiple` rules.
- **Regression test:** the S9–S11 fixtures.

### CR-09: Sitemap URLs on another host (www, http-www) are silently dropped
- Module: Sitemap / Indexing / Crawl. Severity **P3**. Type: Confirmed bug (latent). Confidence: High (sim S7).
- **Root cause:** `inspection.js:20,29` filters `<loc>`s to the apex host without recording anything.
- **Evidence:** a sitemap with `https://www.cloudopsdesk.in/d` gives no page and no issue. Google would report "URL not allowed" or a redirect.
- **Recommended fix:** keep foreign-host `<loc>`s as `sitemap_foreign_url` errors instead of discarding them.
- **Regression test:** S7 should raise an issue.

### CR-10: robots.txt 5xx or timeout is treated as "allow all"
- Module: Technical audit. Severity **P3**. Type: Confirmed bug (latent). Confidence: High (sim S8, code).
- **Root cause:** `crawl.js:176`: `if (r.ok)` otherwise there are no rules, and the error is swallowed.
- **Evidence:**
  - Google treats a 5xx robots.txt as full disallow, which is a site-wide outage. The dashboard raises nothing and resolves open `robots_blocked` issues.
  - Minor, related: `ruleRegex` doesn't treat a mid-path `$` literally and doesn't percent-normalise (S12).
- **Recommended fix:** add a `robots_unreachable` error on 5xx or timeout, and skip `robots_blocked` resolution.
- **Regression test:** a 503 robots.txt should raise an error and leave issues untouched.

### CR-11: Sitemap `<lastmod>` quality is not audited
- Module: Sitemap. Severity **P4**. Type: Missing functionality. Confidence: High.
- **Evidence:** 74/95 lastmods equal the deploy date 2026-12-19 (SITE-02). The crawler reads only `<loc>` (`inspection.js:16`).
- **Recommended fix:** flag lastmod values that are all the same, in the future, or later than the content actually changed.

### CR-12: The "Main search reflected in title" tokenizer drops 2-letter terms and has no stemming
- Module: Content inventory. Severity **P4**. Type: Data accuracy issue (minor). Confidence: High.
- **Root cause:** `content.js:99` uses `w.length > 2` with no stemming.
- **Evidence:**
  - "ai ml online job support" is judged only on "job support". AI, ML, BI, QA, Go and AZ are ignored.
  - `/blog/jenkins-pipeline-failures` fails on "jenkins error" because "error" doesn't match "Failures".
  - Plural and singular forms don't match.
- **Recommended fix:** keep 2-letter alphanumeric tokens, use light stemming, and treat brand and navigational queries separately (`/` top query is "cloudopsdesk.weebly.com").

### CR-13: The audit API omits columns the rules depend on, so the UI can't show evidence
- Module: Technical audit UI/API. Severity **P4**. Type: UX / auditability. Confidence: High.
- **Evidence:** `queries.js:262-263` doesn't select `og_image`, `lang`, `viewport`, `images_no_size`, `schema_errors`, `x_robots` or `external_links`. In the snapshot these are absent for all 95 pages, so a user can't verify why a page passed those rules.

### BLOCKED
- **PageSpeed values** (31 pages, all score 100, LCP 901–1365 ms): independent PSI call returned 429 (daily quota of the shared unauthenticated key), so the values are not verified. Their distribution is plausible for a prerendered static site.
- **Live behaviour of CR-01/02/03 in production:** this needs DB access. It was reproduced with the real code against a fake DB, and CR-03 timings come from the dashboard's own run records.

## (B) Real public-site SEO issues the dashboard should catch

### SITE-01: Broken AWS logo on the homepage (P2)
- **Evidence:**
  - `components/TechStack.tsx:8` hotlinks `cdn.jsdelivr.net/gh/devicons/devicon/...amazonwebservices-original-wordmark.svg`. It returns 403 "Package size exceeded the configured limit of 50 MB" to both an audit UA and a Chrome UA.
  - All 31 devicon and wikimedia logos are hotlinked from an unversioned `/gh/` path. The other 30 return 200 today, likely from cache, and are at the same risk.
- **Fix:** self-host the SVGs in `/public`, or pin `@v2.x`.

### SITE-02: Sitemap lastmod equals the build date (P3)
- **Evidence:** `scripts/prerender.mjs:124` uses `<lastmod>${r.lastmod || today}`, so 74 static pages show 2026-12-19. Google stops trusting lastmod that changes on every deploy.
- **Fix:** use the git last-commit date per source file, or omit lastmod.

### SITE-03: 4 sitemap pages are not indexed (P3, Google-side)
- **Evidence:** `/assignment-support`, `/data-engineer-job-support`, `/full-stack-job-support` and `/salesforce-job-support` are "Discovered – currently not indexed". 28 pages are still uninspected. The pages themselves are clean (200, self-canonical, indexable, 800+ words).
- **Fix:** strengthen internal links and content. The dashboard reports this correctly.

### SITE-04: Outbound links that redirect (P4)
- **Evidence:**
  - `https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/` returns 301. It appears on `/blog/devops-interview-questions-2026` and `/blog/kubernetes-interview-questions` (`data/blogPosts.tsx:45`, `data/blogPostsInterview.tsx:252`).
  - `https://www.rfc-editor.org/rfc/rfc9457` returns 301, on `/blog/java-spring-boot-interview-questions`.
  - `linkedin.com/company/cloudopsdesk/posts/?feedView=all` returns 301.

### SITE-05: `http://www.` takes a 2-hop redirect chain (P4)
- **Evidence:** `http://www.cloudopsdesk.in/about` goes 308 to `https://www…/about`, then 308 to `https://cloudopsdesk.in/about`.

### SITE-06: A sitewide link points to the noindex `/careers` page (P4)
- **Evidence:** all 95 pages link to `/careers`, which is noindex with 85 words of main content. This is intentional per `prerender.mjs:44`, but it spends link equity on a thin page.

### SITE-07: Public `/admin` redirects to the dashboard (P4, security hygiene)
- **Evidence:**
  - `https://cloudopsdesk.in/admin` redirects with 308 to `https://admin.cloudopsdesk.in/`. `/admin/` takes 2 hops.
  - Nothing is leaked: the login page is noindex/nofollow with an X-Robots-Tag header, and the site has no secrets.
  - The redirect does advertise the admin location to scanners.
- **Fix:** consider dropping the redirect. robots.txt doesn't list admin paths, which is correct: it shouldn't be relied on for security.
