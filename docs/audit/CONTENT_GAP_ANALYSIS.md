# Content Gap Analysis: CloudOpsDesk

**Date:** 8 December 2026

**Inputs:**
- `GLOBAL_KEYWORD_RESEARCH.xlsx`: 517 keywords; real Google Autocomplete signals across 12 countries; no invented volumes.
- `COMPETITOR_ANALYSIS.xlsx`: 24 competitors and 33 search-results samples.
- `COMPLETE_BLOG_AUDIT.xlsx`.
- The page inventory in `COMPLETE_WEBSITE_AUDIT.xlsx`.

**Rule applied throughout:** build a page only if it can say something different and true. No pages that just swap in a city or country name, no doorway pages, no proxy or exam-dump topics.

---

## 1. Trust and conversion pages: biggest gap, needs your input

These matter more than any new keyword page. International buyers decide on trust before they message.

| Gap | Why it matters | What we need from you | Effort |
|---|---|---|---|
| **Pricing / "How engagement works"** (hourly, weekly, monthly, task-based) with **ranges in INR, USD and GBP** | Competitors with visible USD pricing convert foreign visitors without a sales chat: Ecorp ($329 for 10 h up to $1,999 for 100 h), Solpany ($260/week, $620/month), ThinkCloudly ($799 course). There's currently no price anywhere on the site | Real price ranges, or "from" prices, per service, and the payment methods you accept (UPI, PayPal, Wise, cards) | 1 day |
| **Mentor / expert profiles** (name or initials, years, stacks, certifications, LinkedIn) | The strongest E-E-A-T signal for Google and for buyers. Coaching platforms (MentorCruise, Aced, IGotAnOffer) all show them; India job-support sites mostly don't, so this sets you apart | 3–8 real mentors who agree to be listed, with photo, bio and LinkedIn | 1–2 days |
| **"Our ethics: what we do and don't do"** | The job-support market is full of "proxy" offers (proxytechsupport.com, kbstraining, Intellimindz "DevOps Proxy Job Support"). RKIT Labs markets "100% proxy-free". Being clearly ethical is a trust advantage, but **only after /interview-support is resolved (issue C-01)** | Your decision on /interview-support | 0.5 day |
| **Time zones and remote delivery** (sample session windows in EST/PST, GMT/BST, AEST, GST, SGT against IST) | International visitors' first question is "will you be available when I work?" | Which windows you can actually staff | 0.5 day |
| **Case studies** (anonymised: problem → approach → outcome) | Proves real experience; good for AI answers and links | 3–5 real engagements, with client permission or fully anonymised | 2 days |
| **Google Business Profile + review links** | Third-party reviews are missing; MindMajix, KodeKloud and Scale.jobs show Trustpilot or Course Report ratings | Verify GBP; ask your Samson/Rudrappan-style clients for Google reviews | Ongoing |
| **Online booking** (Calendly or Cal.com for the free consultation) | RKIT Labs and Aced use booking; some visitors won't use WhatsApp | A booking link and the slots you offer | 1 hour |
| **Business identity** on /about and /contact (legal name, city, registration if any) | Trust for foreign buyers and ad platforms | The details you're comfortable publishing | 1 hour |

## 2. New service landing pages (demand evidence found)

Each would use the existing `data/landing` template with real, specific content of 1,200+ words: typical tasks, stacks and an FAQ. **Only build the ones you can actually staff.**

| Path | Target keywords | Evidence | Priority |
|---|---|---|---|
| `/azure-data-engineer-job-support` | azure data engineer job support, azure databricks job support | Strongest unserved niche: appeared under both "azure job support" and "data engineer job support" in all 12 countries, plus 5 suggestions of its own | **P1** |
| `/aws-mock-interview` | aws devops mock interview, aws mock interview | Suggested under "devops mock interview" in all 12 countries | **P1** |
| `/software-engineer-resume-writing` | resume writing services for software engineer | The phrase plus a "best" variant came back in all 7 countries checked | **P1** |
| `/tech-mentorship` | technical mentorship program, software engineer mentorship | 10 suggestions for each seed in all countries; "program/platform" modifiers show people comparing options | **P1** |
| `/mlops-training` | mlops training, mlops training online | 10 suggestions in all 7 countries checked, including Singapore | P2 |
| `/dotnet-job-support` | dotnet job support | Suggested in US/IN/GB/CA; the site already claims .NET coverage | P2 |
| `/salesforce-job-support` | salesforce job support services | Suggested in US/IN/GB/CA | P2 (only if staffed) |
| `/angular-job-support`, `/informatica-job-support` | angular / informatica job support | Suggested | P3 |
| Broaden `/oracle-epm-job-support` → Oracle Fusion/HCM | oracle fusion job support, oracle hcm job support | The current page covers EPM only | P3 |
| `/docker-job-support`, `/jenkins-job-support`, `/ansible-job-support` | Docker/Jenkins/Ansible job support | Competitors have them; CloudOpsDesk only has blog posts on these | P3: start by linking the blog posts to `/devops-job-support` (done) |
| `/databricks-job-support`, `/kafka-job-support`, `/airflow-job-support` | Databricks/Kafka/Airflow job support | Competitors have them | P3 |

## 3. Blog: topical authority roadmap

Current coverage is in the "Category architecture" sheet of `COMPLETE_BLOG_AUDIT.xlsx`. The gaps, in priority order:

| # | Article | Target keyword(s) | Why |
|---|---|---|---|
| 1 | **ATS resume guide + free IT resume template** | ats resume, ats resume format, ats resume template | The widest range of autocomplete suggestions of any seed; UAE, SG and CA variants; leads into resume services |
| 2 | **AWS certification path (2026)** | aws certification path, aws certifications list | Returned in US/GB/CA/AU/IN/AE/SG; links to the cert pages |
| 3 | **Azure certification path (2026)** | azure certification path, azure certification roadmap | Returned in all countries checked |
| 4 | **Spark interview questions** | spark interview questions (scenario-based, for data engineer) | 10 long-tail suggestions |
| 5 | **Kafka interview questions** | kafka interview questions | 10 long-tail suggestions |
| 6 | **Snowflake interview questions** | snowflake interview questions | Supports `/snowflake-job-support` |
| 7 | **Databricks interview questions** | databricks interview questions | Supports the Azure DE page |
| 8 | **Airflow interview questions** | airflow interview questions | Airflow 3 changes give a fresh angle |
| 9 | **SRE interview questions** | sre interview questions | No SRE content on the site yet |
| 10 | **IT career change guide / career change to DevOps** | it career change, career change at 40 | 10 suggestions; feeds training |
| 11 | **LinkedIn profile optimisation guide** | linkedin profile optimization checklist | Heavy do-it-yourself demand; leads into the paid service |
| 12 | **UK CV vs US resume for IT roles** | it cv writing service uk | UK/IE/AU say "CV" |
| 13 | **How remote IT job support works across time zones** | remote job support from india, devops job support us | International intent |
| 14 | **GitHub Actions interview questions** | github actions interview questions | Competes with the Jenkins content |
| 15 | **GCP ACE study guide** | gcp associate cloud engineer | No GCP content on the site yet |

**Depth upgrades for existing posts:**
- Expand the question banks from 21–30 to about 40 questions, split into fresher, experienced and scenario sections.
- Mentor names can't be published (owner decision). Use anonymous expert profiles (role, years, stacks) and keep the "CloudOpsDesk engineering team" author.

**Consolidation:** none needed now. The two overlaps found were fixed (B-03).

## 4. Pages that exist but are weak

| Page | Problem | Recommendation |
|---|---|---|
| `/interview-support` | Offered covert live-interview help (C-01) | **Done:** rewritten as interview-day preparation, with an explicit "What we don't do" section |
| `/careers` | 85 words | **Done:** set to noindex and removed from the sitemap. Re-index once it lists real roles and a hiring process |
| `/testimonials` | 352 words, 7 reviews | Add more verified reviews (with LinkedIn links, as now) and link to Google reviews once GBP is live |
| `/contact` | No booking, no business hours by time zone | Add booking and time windows |
| `/corporate-training` | "8+ yrs trainers" and "100%" claims are unverified | Confirm or soften; add a sample agenda and team-size options |

## 5. Lead magnets (for links and leads)

- A free ATS resume checklist (PDF), plus a "send us your resume for a 5-point review" offer on WhatsApp.
- A DevOps roadmap PDF, linked from the training pages.
- A mock interview scorecard template.
