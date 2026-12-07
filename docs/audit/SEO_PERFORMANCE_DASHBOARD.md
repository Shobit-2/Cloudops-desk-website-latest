# SEO Performance Dashboard: baseline, targets, KPIs and reporting

**Date:** 8 December 2026

> **Baseline status:** this audit had no access to Search Console, GA4 or a backlink tool, so the traffic baseline below is still **to be captured by the owner**. Technical baselines were measured and are filled in. No numbers have been invented.

## 1. Baseline (capture once, right after deploying `global-seo-audit`)

| Metric | Source | How to capture | Baseline (Dec 2026) |
|---|---|---|---|
| Organic clicks (28 days) | Search Console → Performance → Search results | Date range: last 28 days; note Clicks | _to fill_ |
| Impressions, average CTR, average position | Same | Same report | _to fill_ |
| Queries in top 10 | Same → Queries tab | Export; count rows with Position ≤ 10 | _to fill_ |
| Clicks by country | Same → Countries tab | Export | _to fill_ |
| Indexed pages | Search Console → Pages | "Indexed" count (should approach 85) | _to fill_ |
| Organic sessions | GA4 → Reports → Acquisition → Traffic acquisition | Session default channel group = Organic Search | _to fill_ |
| Organic leads | GA4 → Events → `generate_lead` | Filter to Organic Search; break down by `method`, page, country | _from deploy date_ |
| Bing clicks | Bing Webmaster → Search Performance | Last 30 days | _to fill_ |
| Referring domains | Search Console → Links → Top linking sites | Count | _to fill_ |
| Google reviews | Google Business Profile | Count and average | 0 (no GBP yet) |

**Technical baseline (measured in this audit)**

| Metric | Live before fixes | Fixed build |
|---|---|---|
| Lighthouse mobile performance, `/` | 57 | 98 (local, gzip) |
| Mobile LCP, `/` (simulated) | 5.6 s | 2.1 s |
| Mobile LCP, `/blog/sql-interview-questions` | 4.0 s | 3.0 s |
| CLS (all templates) | 0–0.009 | 0 |
| Pages whose `<main>` content is visible without JS | 0 / 83 | 85 / 85 |
| Pages that scroll sideways on mobile | 4 | 0 |
| Blog average quality score | 76.5 / 100 (before corrections) | 66 technical errors corrected |
| Lighthouse SEO / Best practices / Accessibility | 100 / 100 / 96 | 100 / 100 / 96 |

## 2. Targets (operating goals)

| Metric | 3 months (Mar 2027) | 6 months (Jun 2027) |
|---|---|---|
| Organic clicks | Growth from baseline | 2–3× baseline |
| Organic qualified leads (`generate_lead` from Organic Search) | Baseline established | 2× baseline |
| Quality articles (live, reviewed) | 30 | 45–60 |
| Important service pages fully optimised | All existing service pages | All, plus 4–6 new P1 pages |
| Core Web Vitals (Search Console field data) | All URLs "Good" | Maintain |
| Keywords in top 10 | Track baseline | Grow top-10 count each month |
| International traffic | Measure by country | Grow the US, UK, CA, AE and SG share |
| Google reviews | 5+ | 15+ |
| Referring domains | +5 relevant | +15 relevant |

## 3. KPIs and where to read them

| KPI | Definition | Tool |
|---|---|---|
| Organic leads | `generate_lead` events with session source = Organic Search | GA4 Explore → Free form: rows = Landing page; columns = Country; values = Event count (`generate_lead`) |
| Lead mix | Leads split by `method` (whatsapp, email, phone, quote_form) | GA4 custom dimension `method` (register it as an event-scoped dimension) |
| Service demand | Quote-form leads by `service` | GA4 custom dimension `service` |
| Content ROI | Organic sessions and leads per blog post | GA4 landing-page report, filtered to `/blog/` |
| CTR opportunities | Pages with impressions > 500 and CTR < 2% | Search Console Pages tab |
| Cannibalisation | Queries where 2+ of our URLs appear | Search Console Queries → Pages |
| Technical health | Indexed vs submitted, CWV status, crawl errors | Search Console Pages + Core Web Vitals |
| Build-time SEO checks | Canonical, title, H1, duplicates, broken internal links | Run `npm run build`; the build fails on any problem |

**Set up once in GA4:**
1. Admin → Events → mark `generate_lead` as a Key event.
2. Admin → Custom definitions → add event-scoped dimensions `method`, `service` and `page_path`.
3. Link Search Console to GA4 (Admin → Product links).

Meta: use Events Manager to check that `Contact` and `Lead` events arrive. They only fire for visitors who accept cookies.

## 4. Reporting rhythm

| When | What | Time needed |
|---|---|---|
| Weekly (Monday) | Leads by page and country (GA4); any new Search Console errors | 15 min |
| Monthly (1st) | Fill in the table below; top gaining and losing queries; 3 actions for the month | 1 h |
| Quarterly | Compare against targets; update GLOBAL_SEO_ROADMAP.md | 2 h |

### Monthly log

| Month | Organic clicks | Impressions | Avg position | Top-10 keywords | Organic leads | Top country | Notes |
|---|---|---|---|---|---|---|---|
| Dec 2026 (baseline) | | | | | | | Audit fixes deployed |
| Jan 2027 | | | | | | | |
| Feb 2027 | | | | | | | |
| Mar 2027 | | | | | | | |
| Apr 2027 | | | | | | | |
| May 2027 | | | | | | | |
| Jun 2027 | | | | | | | |
