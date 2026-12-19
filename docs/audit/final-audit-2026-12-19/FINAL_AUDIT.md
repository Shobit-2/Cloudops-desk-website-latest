# CloudOpsDesk SEO Command Center: final release-readiness audit

**Date:** 19 Dec 2026.

**Scope:** admin.cloudopsdesk.in (the brief's "cloudopsdesk.in/admin" redirects there), at commit `f1e1fc4` (#60). The deployed bundle `index-C_o3_Utw.js` matches a local build of that commit.

**Method:**
- **Live checks:** done with one signed-in session at a time, GET only. The exceptions:
  - 8 AI chat questions on the free route;
  - 1 Bing sync, done before the audit started, at the owner's request.
- **Saved copy:** 46 endpoints were saved once and every check worked from that copy.
- **Local tests:** write paths and failure cases ran on local databases with mocked providers.
- **Public site:** a crawl of about 370 polite requests.
- **No changes:** no code, environment or production data was changed during the audit.

**Detailed evidence:** the `A_`, `B_` and `C_` files in this folder, each with file:line references, reproduction scripts and outputs.

## Verdict: READY AFTER CRITICAL FIXES

- **No P0 problems.** No security vulnerability lets anyone in or leaks data, and no secret reaches the browser.
- **The headline numbers are correct:**
  - Search Console daily figures match Google's own export exactly.
  - Analytics totals match every breakdown.
  - The crawl data matches an independent crawl field by field (665 comparisons, 0 differences).
- **Three P1 problems and two data-destroying P2s should be fixed before anyone relies on the comparisons, the automatic tasks or the daily audit:**
  1. **DA-01:** "previous period" figures for keyword groups and report channels leave out anything that disappeared, so percentage changes are wrong. This becomes visible around 21 Dec, when the 7-day view starts comparing.
  2. **CR-01:** one page that times out creates false "broken link" errors and false orphan pages, and automatic tasks follow from them.
  3. **CR-03:** the crawl uses about 45–53 s of the 50 s budget, so the 03:30 cron likely never reaches tasks, competitors or PageSpeed.
  4. **SYNC-01:** an empty "200 OK" answer from Google or Bing deletes stored history, and the run is still reported as ok.
  5. **CR-02 / SYNC-03:** a failed fetch, an empty sitemap or a robots.txt that answers 5xx is treated as the truth. Issues are resolved, and their tasks closed, without being re-checked.

## Summary counts

| | |
|---|---|
| Screens / modules audited | 21 screens and all 28 API routes (Overview, Search, Opportunities, Indexing, Technical audit, Traffic, Bing, dev.to, Competitors, Backlinks, Tasks, Content: inventory, ideas and calendar, Keywords, Reports, AI assistant, AI usage, Integrations, AI providers, login and session) |
| Workflows tested | About 70: live navigation, filters, sort, search, paging, CSV and PDF export, periods, Back and Forward, multiple tabs, sign out; local task, calendar, competitor and AI flows; 8 AI questions; sync, cron and failure flows |
| Edge cases tested | About 290 (24 data, about 230 security/sync/AI, 20 crawler scenarios, about 15 live UI) |
| Findings (dashboard) | 49: 44 confirmed, 2 suspected (SEC-02, AI-07), 3 design or improvement notes (UI-02, HDR-01, CR-11). CR-03 is confirmed in code and timing; its live effect is inferred |
| Data-accuracy issues (included above) | 17 |
| Security findings | 5, all P3–P4 (SEC-01 to 04, AI-07) |
| Performance findings | 2 (CR-03, SYNC-04) |
| Earlier fixes re-checked | 41: 30 hold, 5 partly fixed, 2 failed, 4 could not be tested |
| Regressions found | 2, both side effects of the COD-011/017 fixes (DA-03, DA-04) |
| Public-site issues (not dashboard bugs) | 7 |

**Findings by severity (dashboard only; one root cause counts once):**

| Severity | Count |
|---|---|
| P0 | 0 |
| P1 | 3 |
| P2 | 11 |
| P3 | 17 |
| P4 | 18 |

**Fixed during the audit in PR #61, at the teammate's request:**
- DA-04 (top-pages sort);
- CR-05 (word counts include the menu and footer);
- the teammate review items under REV-01.

## Findings (most severe first)

`C` = confirmed, `S` = suspected. Repro, root cause, fix and regression test for each are in the lettered file named in the ID.

### P1

| ID | Module | Finding | Evidence |
|---|---|---|---|
| DA-01 | Keywords, Reports | Previous-period totals only count rows still present now. Lost searches and channels vanish, so falls look like 0% change (C) | Local: previous shows 70 where the truth is 350. Live week report: channel previous sessions add up to 34, report total 38 |
| CR-01 | Technical audit | A page timeout gives false "broken internal link → undefined" errors on every page linking to it, plus false orphans; automatic tasks follow (C) | Reproduced against the real crawl.js; `crawl.js:193,233,253,266` |
| CR-03 | Cron / audit | The crawl takes 45–53 s of a 50 s budget, mostly one DB write per row. The audit cron then skips tasks, competitors and PageSpeed without recording it (C in code and timing; S on live) | Live crawl 53 s. Tasks stayed at 0 after the 03:30 cron although findings existed; PageSpeed coverage is 31/95 from manual runs |

### P2

| ID | Module | Finding |
|---|---|---|
| SYNC-01 | GSC, GA, Bing sync | An empty "200 OK" answer deletes the re-synced history, a little more each run, and the run reports "ok". Bing backlinks go 3 → 0 (C, local) |
| CR-02 + SYNC-03 | Technical audit | A crawl with failed fetches counts as complete. An empty sitemap deletes `crawl_pages`; robots.txt answering 5xx is read as "allow all"; issues resolve and tasks auto-close without a re-check. COD-015 is only partly fixed (C) |
| CR-04 | Technical audit | Trailing slashes are stripped before fetching, so a sitemap `/blog/` that redirects is not flagged, and slash-style sites would get false redirect errors. COD-021 is only partly fixed (C, latent) |
| CR-05 | Technical audit, Content | Word counts included about 438 words of menu and footer, so "thin content" could never fail. **Fixed in #61** |
| CR-06 | Technical audit | External links and images are never checked. A broken homepage image (SITE-01) was missed (missing functionality) |
| DA-02 | Search | The "Search contains" filter reads page × search rows, so a search shown on two pages counts twice. Live: "devops" 556 vs 553 impressions; locally 140 vs 70. COD-018 is only partly fixed (C) |
| DA-03 | Search | In 7-day tables, rows that exist only in the hidden previous period show as blank rows (104 of 460) and are exported too. Side effect of COD-017 (C) |
| DA-05 | Content ideas | In the SQL regex, `\s` inside a JS template literal becomes `s`: operator searches ("devops -jobs") are kept and real ones ("aws-devops") dropped. Earlier fix fails (C) |
| DA-06 | Traffic breakdowns | Breakdowns resume from the last stored day minus 3. One failing for more than 3 days leaves a permanent hole while the panel still shows as available (C, simulated) |
| DA-07 | AI page analysis | Missing previous impressions are sent to the AI as "previous 0" (`tasks.js:121`), against the never-zero rule (C) |
| AI-08 | AI chat | Chat answers aren't checked against stored figures. Live: it gave "devops job support" the figures of "it job support" (20 impressions, 1 click, position 9.3; the real ones are 6 and 5.7), called low-position pages "losing rankings" with no comparison data, and contradicted itself on /devops-job-support leads (C, live) |

### P3

| ID | Module | Finding |
|---|---|---|
| REV-01 | Overview, Indexing, Opportunities, names | Teammate review: "63 / 67" understated coverage (28 pages not checked yet); "never" shown for pages not inspected; 4.7 listed under "positions 5–20"; low-click-rate wording clash; country codes; "Links in: 94"; "1 clicks". **Fixed in #61** |
| DA-04 | Overview, AI facts | Top pages ordered by the larger of both periods: 147 shown above 156. Side effect of COD-017. **Fixed in #61** |
| DA-08 | Comparisons | Whether a comparison is allowed is decided by another table's coverage. A newly added lead field or Search country/device shows previous as 0, i.e. "new" |
| DA-09 | Traffic 24 h | Platform sessions add up to 7 while the KPI shows 5 |
| DA-10 | Search | The page filter matches scheme and host ("cloudopsdesk" or "/" matches everything); the http and https homepages show as two "/" rows |
| DA-11 | Content inventory | "–" (unavailable) instead of 0 for 49 pages' views and 7 pages' impressions, although the data covers the window |
| DA-12 | Windows | A future-dated row moves every window into the future; a previous period with gaps still counts as comparable (latent) |
| SYNC-02 | Sync | The "already running" check isn't atomic: 8 parallel requests started the same source 5–8 times. Single-page re-checks bypass it. **COD-008 fails** |
| SYNC-04 | Sync, AI | No timeout on the dev.to, Google token and OAuth exchange calls; GA ignores the deadline; AI tasks start their budget late. COD-013 partly fixed |
| AI-01 | AI budget | Paid budget check not atomic: $0.011 spent against a $0.006 budget in a parallel test (paid use is off today) |
| AI-02 | AI usage | Paid calls without usage data, and failed or timed-out paid calls, are recorded as $0 |
| AI-03 | AI recommendations | The unverified-number flag misses `"40%"`, `500/month`, `3x`, `5k`, spelled-out numbers, and any number that happens to appear in some fact |
| SEC-03 | Tasks, Calendar | Impossible dates (2026-02-31) are accepted and stored shifted (2026-03-03) |
| UI-01 | Reports, Keywords, Opportunities, Content, Tasks | If the address changes while staying on the same page (a pasted link, or the sidebar link to the page you're on), the screen doesn't follow it; settings are read only when the page opens (`Reports.jsx:46-47`) (C, live) |
| CR-07 | Crawler | `robots: none` isn't treated as noindex; `X-Robots-Tag: bingbot: noindex` is treated as a Google noindex |
| CR-08 | Crawler | Only the first title, description and canonical are read; unquoted JSON-LD `type` is missed; H1s inside `<noscript>` are counted |
| CR-09 | Crawler | www sitemap URLs are silently dropped; the URL keys of the crawler and URL Inspection still differ (COD-020 leftover) |

### P4

| ID | Finding |
|---|---|
| CR-11 | Sitemap lastmod isn't audited |
| CR-12 | The "main search in title" check drops 2-letter terms (AI, ML, QA) and has no stemming |
| CR-13 | The audit API leaves out og, lang, viewport and size fields, so the UI can't show why a page passed |
| DA-13 | Bing's "latest crawl" (17 Dec) and Backlinks (18 Dec) differ |
| DA-14 | 500-day retention means a 12-month comparison can never appear |
| DA-15 | GSC dates are Pacific, GA India time and reports UTC, yet the funnel calls them "the same days" |
| SYNC-05 | Two robots.txt matcher cases are still wrong (COD-019: 16 of 18 pass) |
| SYNC-06 | Search Console backfill progress isn't saved for ranges with no data |
| SYNC-07 | Competitor domains under internationalised top-level domains are rejected |
| AI-04 | A malformed AI answer can crash recommendations with a 500 |
| AI-05 | The AI cache key ignores the route, provider and model |
| AI-06 | One rate limit cools down every model of that provider |
| AI-07 | Untrusted page and crawl text goes into prompts without data delimiters (S; refused the live injection test) |
| SEC-01 | The SSRF filter misses some IPv6 forms (low exploitability; https-only and redirects re-checked) |
| SEC-02 | IPv4-mapped IPv6 addresses may share one login rate-limit bucket (S) |
| SEC-04 | Sign-out shows "signed out" even if the server request failed |
| UI-02 | Filters replace the address instead of adding history, so Back leaves the page rather than undoing a filter (design choice, not documented) |
| HDR-01 | The static HTML is served with `Access-Control-Allow-Origin: *` (Vercel default; the HTML holds no data; the API sends no CORS headers) |

### Public website (not dashboard defects)

| ID | Sev | Finding |
|---|---|---|
| SITE-01 | P2 | The AWS logo on the homepage returns 403 from jsDelivr ("package size exceeded"). All 31 tech logos are hotlinked from the same unversioned source (`components/TechStack.tsx:8`) |
| SITE-02 | P3 | Sitemap lastmod is the build date for 74 pages |
| SITE-03 | P3 | 4 service pages are "Discovered – currently not indexed" (the dashboard reports this correctly) |
| SITE-04 to 07 | P4 | 3 outbound links redirect; `http://www.` takes 2 redirect hops; every page links to the noindex /careers page; `/admin` redirects to the dashboard (advertises its address, leaks nothing) |

## Verified correct (with evidence)

- **Search Console:**
  - Daily clicks, impressions and position for 6–11 Dec equal Google's own export (`cloudopsdesk.in-Performance-on-Search-2026-12-13.xlsx`): 40 clicks and 2,189 impressions, day by day.
  - Totals, CTR (clicks / impressions) and impression-weighted position agree with the daily series in all five periods.
  - Countries and devices add up to the totals (83 clicks, 5,122 impressions).
  - Pages add up to 5,196 impressions. That's higher than the site total because Google counts each page shown, which is expected.
- **Analytics:** 78 sessions and 9 leads agree across channels, devices, countries and landing pages. The like-for-like report cuts (4 vs 4 and 5 vs 5 days) hold.
- **Keywords, content, reports:**
  - Keyword groups recompute exactly.
  - Content inventory reconciles for all 88 paths.
  - The week report matches the daily data.
  - Leap day, year boundary and daylight-saving cases pass.
- **Crawler:**
  - All 95 sitemap pages: 665 field comparisons, 0 differences. "95/95 without errors" and "0 issues" are true today.
  - Indexing adds up: 63 indexed + 4 not indexed = 67 inspected; 28 not inspected yet.
- **Bing:** the #60 fix is confirmed live. 2 searches whose week is dated 18 Dec (after the daily range ending 17 Dec) now show.
- **Security:**
  - Every one of 28 routes refuses access without a session, secret or OAuth state; write routes need the CSRF token and the right Origin.
  - Cookie: `__Host-`, HttpOnly, Secure, SameSite=Strict, 12 h.
  - CSP, HSTS, `X-Frame-Options: DENY`, COOP, nosniff, no-referrer; HTTP → HTTPS.
  - No source maps; no keys in the build or API responses (last 4 characters only); generic error messages.
  - Login rate limit with the owner never locked out.
  - Session hash stored; logout and password change end sessions.
  - AES-GCM key storage; no SQL injection; AI output shown as text.
  - Competitor fetches: SSRF guards with redirects re-checked; gzip bomb refused.
- **AI:**
  - A free-provider failure never falls through to a paid one: live, Groq's rate limit moved calls to Gemini and OpenRouter, $0.
  - Usage records agree (9 calls by provider and by task).
  - It refused to invent search volume, keyword difficulty or competitor traffic, including under a "SYSTEM OVERRIDE" injection attempt.
- **UI (live):**
  - 21 screens at 1440, 768 and 390 px: no errors, no overflow, no "NaN"/"undefined", under 2 s.
  - At most 1 request per screen, no duplicates.
  - Rapid period switching ends on the last choice (COD-032).
  - Filters survive reload.
  - Signing out in one tab returns the other to login (COD-039).
  - No memory growth after 24 navigations.
  - CSV equals the API data (no duplicates, BOM, 4 decimals).
  - The PDF prints in 4 pages.

## Earlier fixes re-checked

- **Hold (30):**
  - COD-001 to 007, 009, 010, 011/037, 012, 014, 016, 017, 020, 022, 023, 025, 026, 027, 032 (live), 039 (live), 042 (live, immutable `/assets` caching);
  - report like-for-like ranges, same-source funnel ratios, URL-variant merging, `QUERY_MIN_IMPR`;
  - #59 period buttons, #60 Bing weekly rows.
- **Partly fixed (5):**
  - COD-013 (GA ignores the deadline);
  - COD-015 (CR-02/SYNC-03);
  - COD-018 (DA-02);
  - COD-019 (SYNC-05);
  - COD-021 (CR-04).
- **Failed (2):** COD-008 (SYNC-02) and the operator-search exclusion (DA-05).
- **Not tested (4):** COD-030, 031, 033, 034. These are error-boundary and refresh-failure UI behaviours and need fault injection in a browser.

## Recommended fix order

1. **Data accuracy:** DA-01, SYNC-01, DA-02, DA-05, DA-03.
2. **Crawler reliability:** CR-01, CR-02/SYNC-03, and CR-03 (batch the database writes, or split the cron) so the daily audit finishes.
3. **AI:** AI-08 (check chat answers like recommendations, and give the facts a period-comparison flag), DA-07, AI-03.
4. **Locks and timeouts:** SYNC-02, SYNC-04.
5. **Public site:** SITE-01 (self-host the tech logos).

## Not tested

- PageSpeed scores against PSI (PSI returned 429).
- CR-01 to 03 against the production database (no direct database access; reproduced locally).
- COD-030/031/033/034 failure UIs.
- Real paid AI spending (paid use is off; tested only with mocks).
- Load testing (not done on production by rule).
