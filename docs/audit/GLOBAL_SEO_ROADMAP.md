# Global SEO Roadmap: 6 months (Dec 2026 to Jun 2027)

**Positioning:** *Your global IT career and technical growth partner.* This is a remote-first, ethical service run by working engineers, covering the whole career path: learn → get hired → succeed on the job.

**What this plan assumes:**
- The `global-seo-audit` branch is merged and deployed.
- /interview-support is resolved (C-01): rewritten as interview-day preparation in this branch.
- Owner time is about 3–4 hours a week, plus mentors writing or reviewing one article a week.

Who does what: **Dev** = code or content work in the repo (Claude can do this) · **Owner** = needs your information, accounts or decisions.

These are operating goals, not guaranteed Google outcomes.

**Week-by-week tasks for 14 Dec 2026 to 14 Mar 2027:** see [90_DAY_SEO_PLAN.md](90_DAY_SEO_PLAN.md).

---

## Month 1 (Dec 2026): foundation

| # | Task | Who | Done when |
|---|---|---|---|
| 1 | Merge and deploy `global-seo-audit`. Re-run PageSpeed Insights on `/`, `/devops-job-support` and one blog post | Owner + Dev | Mobile LCP ≤ 2.5 s on service pages |
| 2 | ~~Decide on /interview-support~~ Done: rewritten as interview-day prep | Dev | Page and nav updated ✅ |
| 3 | GA4: mark `generate_lead` as a Key event; check events in Realtime | **Owner** | Leads visible by page and country |
| 4 | Search Console: resubmit the sitemap (84 URLs; /careers is noindex); request indexing for `/privacy-policy`, `/terms` and the 10 queued pages; export the **baseline** (see SEO_PERFORMANCE_DASHBOARD.md) | **Owner** | Baseline sheet saved |
| 5 | Bing Webmaster: confirm the sitemap import; check URL Inspection on 3 pages | **Owner** | Indexed |
| 6 | Google Business Profile (service-area business, no public address needed; owner is setting it up); ask 5 past clients for reviews. Then add the GBP link to `sameAs` and /testimonials | **Owner** | GBP verified, first reviews |
| 7 | ~~Confirm claims (C-04)~~ Done: owner confirmed; founding year corrected to 2025. Telegram removed; chat is WhatsApp-only (C-07) | Done | ✅ |
| 8 | Add Search Console query data to the keyword sheet; fill in "Current ranking" | Dev | ✅ 11 Dec (2 days of data; refresh with the 28-day export in January) |

## Month 2 (Jan 2027): trust and landing pages

| # | Task | Who |
|---|---|---|
| 1 | **Pricing / How it works** page. Currencies (INR/USD/GBP) are already stated; add figures and payment methods if the owner wants them public | Owner gives prices → Dev builds |
| 2 | **Mentor profiles** (3–8 real people), linked as authors on blog posts (adds Person schema) | Owner → Dev |
| 3 | ~~**Ethics / acceptable use** page~~ Done 11 Dec 2026: `/ethics`, linked from the footer and all 32 job-support pages | Dev ✅ |
| 4 | **Time zones and remote delivery** section on /job-support and /contact | Owner gives windows → Dev |
| 5 | ~~New P1 landing pages~~ Done 10 Dec 2026: `/azure-data-engineer-job-support`, `/aws-mock-interview`, `/software-engineer-resume-writing`, `/tech-mentorship` | Dev ✅ |
| 6 | Online booking link (Cal.com or Calendly) next to the WhatsApp buttons | Owner |
| 7 | ~~12 px minimum text (C-09)~~ Done 11 Dec 2026. Brand button colour (C-08) is kept by owner decision | Dev ✅ |

## Month 3 (Feb 2027): content authority

| # | Task |
|---|---|
| 1 | Publish 8–10 articles from CONTENT_GAP_ANALYSIS.md §3, starting with the ATS resume guide, AWS and Azure certification paths, and Spark/Kafka/Snowflake/Airflow/SRE questions. Each is reviewed by a named mentor |
| 2 | Expand the 5 most-visited question banks to about 40 questions (fresher / experienced / scenario) |
| 3 | 3 anonymised case studies |
| 4 | Lead magnets: ATS checklist PDF and DevOps roadmap PDF |
| 5 | Cross-post 2 troubleshooting articles to dev.to or Hashnode with a canonical link back |

## Month 4 (Mar 2027): global reach

| # | Task |
|---|---|
| 1 | Analyse Search Console by country. Build country pages **only** where there is demand, a real difference and staff to serve it. Likely candidates: **USA** (resume vs CV, EST/PST windows, USD pricing) and **UK** ("CV" wording, GMT/BST, GBP). Each must hold genuinely local content: hours, payment, local hiring norms, real local client stories. **No city-swap pages; no hreflang** (it's all one English site) |
| 2 | UAE/Singapore: certification and ATS-resume content (strong autocomplete signals there) instead of country pages |
| 3 | Start outreach (see Backlinks below): 4 guest-article pitches, 2 podcast pitches |
| 4 | Apply to the ADPList mentor listing; post the company profile on Crunchbase |

## Month 5 (Apr 2027): growth

| # | Task |
|---|---|
| 1 | Pages with high impressions and click-through below 2%: rewrite titles and descriptions (Search Console) |
| 2 | P2 landing pages: `/mlops-training`, `/dotnet-job-support`, more if staffed |
| 3 | 6–8 more articles; refresh any post older than 6 months (update the `updated` date only when the content really changed) |
| 4 | Speed up the funnel: test WhatsApp CTA wording and add the booking option on the top 10 pages |

## Month 6 (May–Jun 2027): optimise and plan

| # | Task |
|---|---|
| 1 | Compare against the baseline: clicks, impressions, top-10 keywords, leads by country and service |
| 2 | Merge overlapping content and remove pages that bring neither traffic nor leads (check links first) |
| 3 | Expand the 2–3 clusters that bring leads; drop the ones that don't |
| 4 | Write the next 6-month plan |

---

## Backlink and authority plan (ongoing, from Month 2)

Earn links; don't buy them. No private blog networks, link farms, mass guest posts or link swaps.

| Channel | Examples (verified live) | Action |
|---|---|---|
| Developer publishing | dev.to, Hashnode, freeCodeCamp (write-for-us), DigitalOcean write program, Civo, Honeybadger | Repurpose the troubleshooting posts (Terraform state lock, K8s CrashLoopBackOff, Jenkins failures) as genuine tutorials with a canonical link or byline link |
| Vendor communities | AWS Community Builders, CNCF Ambassadors / community.cncf.io, Microsoft MVP, AWS re:Post | Mentors apply individually; answer re:Post questions with links to the relevant guide where it genuinely helps |
| Mentor listings | ADPList | Free mentor profiles that link back |
| Directories (relevant only) | Google Business Profile, Sulekha (techjobs), Justdial, IndiaMART, Crunchbase | One accurate listing each, with consistent name, phone and URL |
| Review sites | Course Report, SwitchUp (training) | List the training programs and collect reviews |
| Podcasts | DevOps Paradox, Arrested DevOps, The Cloudcast | Pitch a mentor on a concrete topic (e.g. "what we see in production incidents") |
| Communities | r/devops, Meetup, the KodeKloud community | Be useful; no self-promotion spam |

## AI search and answer engines

- Done: content is in the raw HTML (T-01), `llms.txt` lists every page, robots.txt allows the AI crawlers, and articles cite primary sources.
- Next:
  - named authors with real credentials;
  - consistent brand name "CloudOpsDesk" everywhere (done 8 Dec 2026: logo, footer, About, schema and form text now say "CloudOpsDesk");
  - FAQ blocks with short, direct answers;
  - a factual company page on Crunchbase and LinkedIn.
- Showing up in AI answers can't be guaranteed. It follows from being cited, accurate and consistent.
