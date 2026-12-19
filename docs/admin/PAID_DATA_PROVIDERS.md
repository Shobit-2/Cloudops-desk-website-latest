# Paid SEO data providers: costs and benefits

Researched 19 Dec 2026 from each provider's own pricing or documentation pages (linked). Prices change, so check them again before paying. **Nothing here is connected.** Any provider needs the owner's approval first (roadmap rule: no paid APIs without documented costs and approval).

## What free sources already give, and what they can't

| Need | Free source in the dashboard | Gap |
|---|---|---|
| Clicks, impressions, average position for searches the site already appears for | Google Search Console (actual) | Searches with no impressions yet; exact daily rank |
| Bing searches and positions | Bing Webmaster Tools (actual) | Same gap as above |
| Inbound links | Bing Webmaster Tools (partial: links Bing knows about) | Full backlink index, new and lost links, referring domains, anchors |
| Competitors' new pages | Their public sitemaps (actual) | Their traffic, keywords and backlinks |
| Search volume and keyword difficulty | None (Google provides neither) | Only available from paid providers, as **estimates** |

## Providers compared

| Provider | Pricing model | Cheapest way to get API access | Data | Commitment |
|---|---|---|---|---|
| **DataForSEO** | Pay as you go; the balance never expires | **$50 minimum deposit** ($1 trial credit) | SERP (rank checks), Google Ads search volume, keyword difficulty and competitor keywords (Labs), backlinks and referring domains | None |
| **Serpstat** | Credits | **$20 one-time for 50,000 credits** (valid 12 months); Team plan $100/month with 200K credits/month (the Individual plan has no API) | Volume, difficulty, competitor keywords, backlinks, rank tracker | None for the pack; 1 request per second on Team |
| **SE Ranking** | Credits | $50 wallet (250K credits, no expiry); $29/month add-on to a paid plan; $179/month standalone (billed yearly) | Volume, difficulty, backlinks, SERP, competitors | 14-day trial with 100K credits |
| **Ahrefs** | Subscription (API v3 from Lite) | **Lite $129/month**: 200,000 units, at least 50 units per request (at most 4,000 requests a month) | Backlinks, referring domains, keywords, competitor keywords, ranks | Monthly |
| **Semrush** | Subscription plus API units | About **$599/month** (SEO API plan) or an eligible plan plus $100/month per 1M units | Volume, difficulty, competitor keywords, backlinks | Monthly; unused units expire |
| **Moz API** | Row-based plans | Not verified (moz.com could not be checked; third-party sites mention about $20/month) | Domain Authority, links, keyword metrics | Not verified |

Sources:
- DataForSEO: https://dataforseo.com/pricing and https://dataforseo.com/update/pricing-update-in-dataforseo-apis
- Serpstat: https://serpstat.com/page/pricing-plans/ and https://help.serpstat.com/en/articles/15956919-serpstat-api
- SE Ranking: https://seranking.com/api-pricing.html
- Ahrefs: https://ahrefs.com/pricing and https://help.ahrefs.com/en/articles/6559232-about-api-v3
- Semrush: https://www.semrush.com/pricing/semrush-api/ and https://www.semrush.com/kb/1664-seo-api

## DataForSEO unit prices

| Item | Price | Source |
|---|---|---|
| Google organic SERP, per 10 results | Standard $0.0006 · Priority $0.0012 · Live $0.002 | https://dataforseo.com/pricing/google-serp/google-organic-serp-api |
| Google Ads search volume, per task (up to 1,000 keywords) | Standard $0.06 · Live $0.09 | https://dataforseo.com/pricing/keywords-data/google-ads |
| Backlinks summary, per target | about $0.024 ($0.024 per task + $0.000036 per row) | https://dataforseo.com/pricing/backlinks/backlinks |
| Labs (difficulty, competitor keywords) | $0.012 per task + $0.00012 per item | https://dataforseo.com/pricing |

## Estimate for CloudOpsDesk

Assumptions: 300 tracked searches in one market, this site plus 5 competitors. One SERP check shows every site's position, so competitors add no rank-check cost.

| Item | Low | High |
|---|---|---|
| Rank checks, daily (Standard) | Top 10: 300 × 30 × $0.0006 = **$5.40** | Top 100: 300 × 30 × 10 × $0.0006 = **$54.00** |
| Search volume, once a month | $0.06 | $0.09 |
| Backlink summaries for 6 sites | Weekly: 6 × 4.3 × $0.024 ≈ **$0.62** | Daily: 6 × 30 × $0.024 = **$4.33**, plus weekly referring-domain lists ≈ $1.55 |
| Competitor keywords (5 sites, 1,000 each) | 5 × $0.132 = **$0.66** | $0.66 |
| **Total per month** | **≈ $7** | **≈ $61** |

The cheapest subscription alternatives cost $100–649 a month for the same workload.

## Recommendation

1. **Connect Bing Webmaster Tools first.** It's free and adds Bing searches, crawl stats and partial inbound links. The dashboard is ready for it: set `BING_WEBMASTER_API_KEY`.
2. **If paid data is wanted, use DataForSEO.** A $50 deposit lasts about 7 months at the low setting (top-10 daily rank checks), with no subscription. Search volumes and difficulty would be labelled **Estimate (DataForSEO)** everywhere; positions from rank checks would be labelled separately from Search Console's actual average position.
3. The subscription tools are only worth it if their own web interfaces are also wanted.

**Decision needed from the owner:** approve or decline DataForSEO (and a monthly spending cap) before anything is built against it.
