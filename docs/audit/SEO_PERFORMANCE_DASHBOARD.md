# SEO Performance Dashboard: baseline, targets, KPIs and reporting

**Date:** 8 December 2026

> **Baseline status:** this audit had no access to Search Console, GA4 or a backlink tool. The owner captured the first Search Console numbers on 10 Dec 2026 (two days of data); GA4, Bing and links are still **to be captured by the owner**. Technical baselines were measured and are filled in. No numbers have been invented.

## 1. Baseline (capture once, right after deploying `global-seo-audit`)

| Metric | Source | How to capture | Baseline (Dec 2026) |
|---|---|---|---|
| Organic clicks (28 days) | Search Console → Performance → Search results | Date range: last 28 days; note Clicks | **1** (only 6–7 Dec 2026 have data) |
| Impressions, average CTR, average position | Same | Same report | **120** impressions · **0.8%** CTR · position **13.8** (6–7 Dec) |
| Queries in top 10 | Same → Queries tab | Export; count rows with Position ≤ 10 | 35 queries with impressions; top-10 count to take from the export |
| Clicks by country | Same → Countries tab | Export | Impressions: India 92, US 13; a few from Pakistan, Philippines, Brazil |
| Indexed pages | Search Console → Pages | "Indexed" count (should approach 84; /careers is noindex) | 60 indexed, 9 not indexed (report lags; see below) |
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

**Search Console baseline detail (captured 10 Dec 2026, by the owner)**

Google had data for only two days (6 and 7 Dec 2026), so this is a starting point, not a 28-day baseline. Re-capture the full 28-day numbers around **5 January 2027** and replace the figures above.

| Query | Position | Note |
|---|---|---|
| devops support | 1.4 | Brought the 1 click |
| devops interview support | 3 | |
| devops online job support | 3 | |
| devops support india | 3 | |
| cloud support | 9.3 | |
| exam dumps | 28.7 | Wrong audience, see notes |

| Page | Impressions | Avg position |
|---|---|---|
| /devops-job-support | 33 | 4.6 |
| /cloud-job-support | 21 | 11.7 |
| /aws-job-support | 7 | 4.6 |
| /ai-ml-job-support | 6 | 22.5 |

**Indexing (10 Dec 2026):**
- The Pages report shows 60 indexed and 9 not indexed, but it lags. Five of the six "Crawled – currently not indexed" pages show "URL is on Google" in URL Inspection; the sixth (/privacy-policy) was not checked. The other three are one 404, one redirect and one alternate canonical, probably old or www URLs. Re-check after 7 days.
- Spot-checked "URL is on Google": cloud, Kubernetes, Python, Java, Azure and Oracle EPM job support; DevOps and AWS training; DevOps mock interview; DevOps resume writing; system design mock interview; the AWS interview questions blog post.
- Fresh crawls requested for /services and /job-support. / and /devops-job-support were already crawled after the update.

**Notes from the baseline:**
- **"exam dumps"** most likely matches the sentence "We do not use exam dumps" on /certification-guidance. The impression is harmless (position 28.7, no clicks) and the sentence is an honest policy statement, so it stays. Watch it; if dumps-type queries grow, reword it to "unofficial question banks".
- **cloudopsdesk.weebly.com is not ours** (owner confirmed, 10 Dec 2026). It is a Weebly template site called "CloudOpsDesk - Blog" with generic cloud posts dated 22–27 Aug 2025, a placeholder "Get in Touch" page and no contact details, so it doesn't collect leads. Don't link to it. Make the real brand unambiguous instead: Google Business Profile, consistent name/phone/email in directories, LinkedIn/YouTube/Facebook in `sameAs`. Report it to Weebly/Square as brand impersonation if it starts copying our content or collecting contact details, or if branded searches keep showing it. Check the "cloudopsdesk" query in Search Console monthly.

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
