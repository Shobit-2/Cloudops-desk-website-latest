# CloudOpsDesk SEO Command Center: audit and roadmap

Status: proposal, 19 Dec 2026. Nothing in this document is built yet unless marked ✅.

## 1. Audit of the current dashboard (`/admin`)

### What exists and works ✅

| Area | Implementation | Data source |
|---|---|---|
| Access | HTTP Basic auth in `api/admin.js`. Refuses to run without `ADMIN_PASSWORD`; constant-time check; 800 ms delay on failure; `no-store` and `noindex` headers | Vercel env |
| Search performance | Clicks, impressions, CTR, position per page (7/28/90 days, change against the previous period); top searches; sitemap pages with no impressions | Search Console API (Search Analytics) |
| Indexing | Index status per sitemap URL, on demand, cached in memory for 6 hours | Search Console URL Inspection API |
| Traffic | Realtime users, daily visitors, top pages, sessions by platform (LinkedIn, Facebook, dev.to, Hashnode, Quora, YouTube, AI tools, Google, Bing, direct) | GA4 Data API |
| dev.to | Views, reactions, comments per article | dev.to API |
| YouTube, Facebook | Code present, hidden until keys are set (owner's decision: later) | — |

The whole dashboard is one serverless function (436 lines) with an inline HTML page. It has no database and no dependencies, and fetches everything live when opened.

### Problems found

| # | Problem | Severity | Fix in |
|---|---|---|---|
| 1 | **Service account not yet added to Search Console or Analytics** (Google "email not found" error). Search and Analytics panels can't show data until this is done. | Blocker | Owner, now |
| 2 | Site totals (clicks, impressions) are the sum of per-page rows. Google counts impressions differently by page and by site, so this overstates the totals. Totals must come from a query with no dimension. | High (wrong numbers) | Phase 1 |
| 3 | "On the site now" adds up users per screen, so one visitor on two pages counts twice. It must use the realtime total. | High (wrong numbers) | Phase 1 |
| 4 | No history: every number is fetched live, and trends are limited to what each API returns. Search Console keeps 16 months; the URL Inspection API has no history at all. | High | Phase 1 |
| 5 | Basic auth has no logout, no persistent lockout, and resends the password on every request. | Medium | Phase 1 |
| 6 | Search Console rows are capped at 1,000; only the page and query dimensions are used (no country, device, search appearance or search type). | Medium | Phase 2 |
| 7 | The lead event (`generate_lead` with `method`, `service`, `page_path`) exists on the site, but `method` and `service` are not registered as custom dimensions in GA, so the API can't break leads down by them. | Medium | Owner + Phase 5 |
| 8 | Index checks are in memory only, so they are lost when the function restarts. | Low | Phase 1 |

### What the site already gives us

- A sitemap with 95 URLs, and prerendered HTML for every page, which makes a technical crawler simple and accurate.
- Lead tracking for WhatsApp, email, phone and quote-form clicks, sent to GA4 and the Meta Pixel after cookie consent.
- IndexNow submission (`scripts/indexnow.mjs`).

## 2. What each requested module can honestly use

| Module | Free, real data available | Needs a paid provider | Not possible |
|---|---|---|---|
| Overview | GSC totals, GA visitors and leads, index counts, own audit health | Referring domains and backlink totals (partial free data via Bing) | — |
| Search Console | Everything requested: queries, pages, country, device, search appearance, search type, comparisons, opportunity finders, cannibalisation (query × page) | — | GSC "Links" report: not available in the API |
| Keywords and rank tracking | **Actual** average position per keyword per country, from stored daily GSC data, for keywords the site already appears for | Search volume, difficulty, positions for keywords with no impressions yet, SERP tracking | Exact daily rank from Google itself |
| Technical audit | Own crawler (titles, descriptions, headings, canonicals, noindex, robots, status codes, redirects, broken links, alt text, image sizes, structured data); PageSpeed Insights API (lab Core Web Vitals) | — | Field Core Web Vitals (CrUX) unless traffic grows enough for Google to publish them |
| Indexing manager | URL Inspection API (2,000 checks/day), sitemaps API, crawler status codes | — | Requesting indexing through the API (Google's Indexing API is only for job posting and livestream pages) |
| Content manager | Inventory from the sitemap and crawl, plus GSC and GA metrics per page, freshness, internal links, and a stored content calendar | Competitor content gaps | — |
| Competitors | Manual list, with their public pages crawled for new content (sitemaps) | Their keywords, traffic and backlinks | — |
| Backlinks | Bing Webmaster Tools API (inbound links Bing knows about; partial) | Complete backlink index (new, lost, anchors, toxicity) | — |
| Traffic and conversions | GA4: channels, country, device, landing pages, engagement, AI referrals, `generate_lead` by page; funnel from Search → landing page → lead | — | Leads from WhatsApp chats that never clicked a tracked link |
| Task manager, reports | Stored tasks; auto-tasks from audit and GSC rules; weekly, monthly and quarterly reports with CSV and print-to-PDF | — | — |
| AI insights | Claude API over stored data, with evidence attached | Claude API usage (pay per use) | — |

Paid providers will be priced and compared in a separate document before anything is connected (Phase 6). Every metric in the dashboard will be labelled **Actual** (Google, GA, Bing, own crawler), **Estimate** (third-party) or **Unavailable**.

## 3. Proposed architecture

| Concern | Proposal | Why |
|---|---|---|
| Where it runs | A **separate Vercel project** in the same repo (`admin/` folder) on **admin.cloudopsdesk.in** | Keeps database, AI and admin secrets out of the public site's project; admin deploys can't break the site; the public site stays untouched. `/admin` on cloudopsdesk.in redirects to the new address. |
| Frontend | React + Vite (same stack as the site), sidebar layout, a small chart library | Needed for 10+ modules; the inline page doesn't scale. |
| Database | **Postgres (Neon free tier, via the Vercel Marketplace)** | History, tasks, keywords, content calendar, issues, sync logs. Plain SQL tables; free tier is ample for one site. |
| Sync | **Vercel Cron, once a day**: GSC (by date, query, page, country, device), GA4, URL Inspection (all URLs), crawler, PageSpeed, Bing. Incremental by date, retries with backoff, every run logged. | Dashboard reads from the database, so it's fast and keeps history beyond API limits. A "Sync now" button runs one source manually. |
| Auth | Login page, password hashed (scrypt), signed **HttpOnly, Secure, SameSite=Strict** session cookie, 12-hour expiry, logout, login rate limit stored in the database, CSRF token on every change | Replaces Basic auth. Optional later: Google sign-in restricted to the owner's account. |
| Secrets | Only in Vercel env vars, read server-side; the browser never sees keys | As today. |

## 4. Phases

Each phase ends with a PR, tests against real data, and an entry in `docs/audit/IMPLEMENTATION_REPORT.md`.

| Phase | Scope | Depends on |
|---|---|---|
| **0. Unblock** | Add the service account to Search Console (Full) and GA4 (Viewer). In GA4, register `method` and `service` as event-scoped custom dimensions and mark `generate_lead` as a key event. | Owner |
| **1. Foundation** | Separate admin project and subdomain; database and schema; login, sessions, logout, rate limit, CSRF; daily sync jobs with logs; **Integrations** page (connected, last sync, last error, permissions, freshness); port the existing views; fix problems 2, 3 and 8. | Phase 0; owner creates the Vercel project, domain and Neon database (guided prompts) |
| **2. Search Console + Overview** | Full GSC module (filters: country, device, query, page, date, search type; search appearance); opportunity finders (positions 5–20, high impressions with low CTR, losing pages, gaining queries, cannibalisation); period comparison; Overview with "What needs attention today". | 1 |
| **3. Technical audit + Indexing manager** | Crawler, issues with severity and status, mark resolved and recheck; PageSpeed; Indexing manager with every URL's sitemap, index, canonical, robots and HTTP status, plus links to the matching GSC report. | 1 |
| **4. Tasks + Content** | Task manager (auto and manual, Backlog → Completed, overdue view); content inventory and per-page optimisation checks; content calendar (Idea → Optimization Required); suggestions from real GSC queries. | 2, 3 |
| **5. Traffic, conversions, reports** | GA4 expansion (channels, country, device, engagement, AI referrals, leads by page, method and service); SEO funnel; keyword groups (your 14 categories) with tracking from stored GSC data per country; weekly, monthly and quarterly reports with CSV and PDF. | 1, Phase 0 GA setup |
| **6. External data** | Bing Webmaster Tools (free: Bing keywords, inbound links); cost and benefit comparison of keyword and backlink providers; connect one only after approval; competitor module. | Owner approval for any paid API |
| **7. AI recommendations** | Claude API reads stored data and produces recommendations with evidence, explanation, expected benefit, action and priority, labelled as recommendations. | Owner approval of an Anthropic API key (pay per use) |

## 5. Owner decisions (19 Dec 2026)

1. **Separate Vercel project on admin.cloudopsdesk.in**, built from the `admin/` folder of this repo. The public website gets no login. The old `/admin` will redirect once the new app is live.
2. **Database: Neon Postgres free tier** via the Vercel Marketplace.
3. **Vercel plan: Hobby.** Cron runs once a day (about 02:30 UTC). Note: Vercel's Hobby plan is meant for non-commercial use; moving to Pro later allows more frequent syncs.
4. AI (Phase 7, moved forward): free tiers of Groq, Google Gemini and OpenRouter (keys created 19 Dec 2026), OpenAI optional and paid-gated. Still open: any paid SEO data provider for Phase 6 (after a cost document).

Phase 1 status: built, see [SETUP.md](SETUP.md) for deployment.
AI gateway (Phase 7 foundation): built on top of Phase 1.
Phase 7 (AI recommendations that must cite stored figures, with server-side checks): built 19 Dec 2026 on the free AI providers. Phase 6 (Bing Webmaster Tools, competitor sitemaps, paid-provider cost comparison in [PAID_DATA_PROVIDERS.md](PAID_DATA_PROVIDERS.md)): built 19 Dec 2026; Bing needs the owner's free API key, and no paid provider is connected (owner decision pending). Phase 5 (traffic breakdowns, SEO funnel, keyword groups, reports): built 19 Dec 2026; lead method and service need the two GA custom dimensions registered by the owner. Phase 4 (tasks + content): built 19 Dec 2026, see the implementation report. Phase 3 (technical audit + indexing manager): built 19 Dec 2026. Phase 2 (Search Console filters, breakdowns and opportunity finders): built 19 Dec 2026, tested on simulated data; real data appears once the service account has Search Console access.

## 6. Rules carried through every phase

- No invented numbers: missing data shows as "unavailable", never as zero. A permission error is shown separately from an empty result.
- Every major metric shows its source, its last sync time and whether it's actual or an estimate.
- No automatic publishing or changes to the public website. Suggested fixes become tasks, and code changes still go through PRs.
- No unsupported indexing requests.
