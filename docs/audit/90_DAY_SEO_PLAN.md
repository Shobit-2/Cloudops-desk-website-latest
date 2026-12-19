# CloudOpsDesk 90-Day Search Plan (14 Dec 2026 to 14 Mar 2027)

**Goal:** when someone looks for IT job support, mock interviews, resume writing, training or mentorship, CloudOpsDesk should be one of the answers they see. That applies to:
- **search engines:** Google, Bing, DuckDuckGo, Yahoo, Ecosia;
- **AI assistants:** ChatGPT, Gemini and Google AI Overviews, Perplexity, Copilot, Claude;
- **maps:** Google Maps, Apple Maps, Bing Maps;
- **every device:** phone and desktop.

**Be realistic:** nobody can guarantee the number 1 spot on Google, or a mention by an AI assistant. What we control is how strong the signals are that they rely on. All four have to be strong at the same time:

| Signal | What it means | Where it comes from |
|---|---|---|
| **Findable** | Every page is crawled and indexed, on every engine | Search Console, Bing Webmaster, sitemap, IndexNow |
| **Useful** | Pages answer the question better than competitors | Service pages, blog articles, FAQs |
| **Trusted** | Real reviews, real people, consistent business details | Google Business Profile, reviews, directories, LinkedIn |
| **Talked about** | Other websites and communities mention and link to us | Guest articles, communities, podcasts, partner listings |

AI assistants mostly repeat what they find on the web: our site, Bing and Google results, reviews, LinkedIn, Reddit, directories and articles that mention us. The same four signals therefore also decide whether ChatGPT or Gemini recommends CloudOpsDesk.

**Who does what**
- **Owner:** you or your team. Needs your accounts, clients or decisions.
- **Dev:** Claude, in this repo. Pages, articles, fixes and reports.

**Starting point (baseline, 10 Dec 2026)**
- **Search Console:** 1 click, 120 impressions, average position 13.8.
- **Pages:** 89 in the sitemap, all live.
- **Brand:** new logo live; favicon fixed for Google.
- **Not set up yet:** Google Business Profile, reviews and booking link.

---

## The weekly routine (every week, all 13 weeks)

These repeat every week. The week-by-week plan below adds one-off tasks on top.

| # | Task | Who | Time |
|---|---|---|---|
| R1 | **2 LinkedIn posts** on the CloudOpsDesk company page (ideas in the "LinkedIn post bank" section). Mentors and staff reshare them from their own profiles | Owner | 45 min |
| R2 | **Ask 2–3 happy clients for a Google review** when their work finishes (see "Review rules") | Owner | 15 min |
| R3 | **Reply to every new Google review** within 2 days, good or bad | Owner | 10 min |
| R4 | **1 new blog article** from the content list, checked by a mentor for accuracy | Dev writes, mentor checks | 30 min of review |
| R5 | **Answer 2–3 real questions** on Reddit (r/devops, r/aws, r/dataengineering, r/cscareerquestions), Quora or AWS re:Post. Be helpful first; link to our guide only when it really answers the question | Owner or a mentor | 45 min |
| R6 | **Monday check:** Search Console (clicks, impressions, new queries, indexing errors) and GA4 leads by service. Write 3 numbers in the tracking table at the end of this file | Owner | 15 min |
| R7 | **Request indexing** for any page that was added or changed that week (Google URL Inspection; Bing gets it automatically once IndexNow is set up in week 2) | Owner | 5 min |

About 3 hours a week for the owner.

---

## Month 1: get found and get trusted (14 Dec 2026 to 10 Jan 2027)

### Week 1: 14–20 Dec: claim every profile

| Task | Who |
|---|---|
| **Google Business Profile:** create it as a *service-area business* (no public address needed). Use the name "CloudOpsDesk" exactly, the category "Career counselor" or "Educational consultant" plus secondary categories that fit, the phone, website, hours (Mon–Fri), the new logo and a cover image from `docs/brand/`. Request verification | Owner |
| **LinkedIn company page:** new logo and banner from `docs/brand/`, the website, a "Services" list and an About text that matches the website's wording. Ask every employee and mentor to list CloudOpsDesk as their employer, so the page shows real people | Owner |
| **Search Console:** resubmit `sitemap.xml` (89 URLs); request indexing for the 4 new pages, `/` and `/ethics` | Owner |
| **Bing Webmaster Tools:** add the site (you can import it from Search Console), submit the sitemap and check 3 URLs. Bing results also feed ChatGPT search, Copilot, DuckDuckGo, Yahoo and Ecosia | Owner |
| **Update the profile pictures:** Gmail, WhatsApp Business and YouTube get the new logo, so the brand looks the same everywhere | Owner |
| **PageSpeed Insights** on `/`, `/devops-job-support` and one blog post (mobile). Send me the numbers | Owner |
| **Article:** ATS resume guide + free IT resume template (content list #1) | Dev |

### Week 2: 21–27 Dec: maps, Bing and the first reviews (holiday week: lighter)

| Task | Who |
|---|---|
| **Bing Places for Business:** import from Google Business Profile once it is verified | Owner |
| **Apple Business Connect:** claim the business so it shows on Apple Maps and in Siri answers | Owner |
| **First review requests:** send the review link to 5 past clients you know were happy (see "Review rules") | Owner |
| **IndexNow:** add a key file and a deploy step that tells Bing and Yandex the moment a page changes | Dev |
| **Google Business Profile URL:** add it to the website's `sameAs` schema and to `/testimonials` once it's live | Dev |
| **Article:** AWS certification path 2026 (#2) | Dev |

### Week 3: 28 Dec – 3 Jan: directories with consistent details (holiday week: lighter)

Use the **same** name, phone, email, website and description everywhere. Inconsistent details confuse both Google and AI assistants.

| Task | Who |
|---|---|
| **Indian directories:** Justdial, Sulekha, UrbanPro (training and tutoring), IndiaMART. One accurate listing each | Owner |
| **Global profiles:** Crunchbase company profile, and a mentor profile on ADPList for each mentor who agrees | Owner |
| **Keep a list** of every profile's URL in a shared sheet, so we can update them all at once later | Owner |
| **Article:** Azure certification path 2026 (#3) | Dev |

### Week 4: 4–10 Jan: first measurement and a trust page

| Task | Who |
|---|---|
| **Export Search Console** data for the last 28 days (queries, pages, countries, devices) and send it to me | Owner |
| **Dashboard update:** compare with the baseline, find pages that get impressions but no clicks, and list them for title fixes | Dev |
| **Pricing / How it works page:** how a booking works, what happens in the first session, payment methods, and quotes in INR, USD or GBP. Owner decides whether to show price ranges | Owner gives details → Dev builds |
| **Booking link:** create a free Cal.com or Calendly page for a "15-minute free consultation" and send me the link. I'll put it next to the WhatsApp buttons | Owner → Dev |
| **Article:** Spark interview questions (#4) | Dev |

**End of Month 1 checkpoint:**
- Google Business Profile is verified.
- 5 or more real Google reviews.
- Bing is indexing the site.
- 8 LinkedIn posts are published.
- Listed in 6 or more directories with identical details.

---

## Month 2: depth and authority (11 Jan to 7 Feb 2027)

### Week 5: 11–17 Jan: fix what Google is already showing

| Task | Who |
|---|---|
| **Titles and descriptions:** rewrite them on pages with impressions but a low click rate (from the week 4 export) | Dev |
| **Time zones section:** on `/job-support` and `/contact`, show the real hours you cover for India, UK, US and Australia | Owner gives hours → Dev |
| **Google Business Profile posts:** start one post a week on the profile (repost your LinkedIn update). Add 5–10 photos: logo, team at work (no client screens), a session setup | Owner |
| **Article:** Kafka interview questions (#5) | Dev |

### Week 6: 18–24 Jan: real people behind the brand

| Task | Who |
|---|---|
| **Anonymous mentor profiles:** 3–8 profiles with role, years of experience and stacks, but no names (owner decision). Shown on /about and as reviewers on articles. This tells Google and AI tools that real experts check the content | Owner gives details → Dev |
| **Case studies:** 2–3 anonymised stories. Example: "Data engineer, UK fintech: Databricks job slowed from 10 min to 2 h; cause was skew; fixed in one session". Only real cases, with the client's permission, no names | Owner gives facts → Dev writes |
| **Article:** Databricks interview questions (#7). It supports the new Azure Data Engineer page | Dev |

### Week 7: 25–31 Jan: get mentioned on other websites

| Task | Who |
|---|---|
| **Republish 2 troubleshooting articles** on dev.to and Hashnode with a canonical link back to our site: the Terraform state lock article and the Kubernetes production troubleshooting article. These earn links and are read by AI crawlers | Dev prepares, owner posts from the company account |
| **YouTube:** first 2 short videos (60–90 s): "What is IT job support?" and "3 mistakes on DevOps resumes". Link the website in the description. YouTube also appears in Google and AI answers | Owner records, Dev writes scripts |
| **Article:** Snowflake interview questions (#6) | Dev |

### Week 8: 1–7 Feb: lead magnet and second checkpoint

| Task | Who |
|---|---|
| **Free downloads:** an ATS resume checklist PDF and a DevOps roadmap PDF. Share them on LinkedIn; they get shared and linked | Dev makes, owner shares |
| **Expand 3 question banks** (DevOps, AWS, Kubernetes) to about 40 questions each, split into fresher, experienced and scenario sections | Dev |
| **Review push:** a second round of review requests to clients who finished in January | Owner |
| **Article:** Airflow interview questions (#8) | Dev |

**End of Month 2 checkpoint:**
- 15 or more Google reviews.
- 16 LinkedIn posts published.
- Booking link is live.
- Pricing / How it works page is live.
- 2 or more external articles link to us.
- Compare clicks and impressions with January.

---

## Month 3: expand and go global (8 Feb to 14 Mar 2027)

### Week 9: 8–14 Feb: new service pages

| Task | Who |
|---|---|
| **P2 pages:** `/mlops-training`, plus `/dotnet-job-support` if you can staff it. Confirm the staffing first | Owner confirms → Dev |
| **Article:** SRE interview questions (#9) | Dev |
| **Podcast pitches:** pitch a mentor to 2 DevOps or cloud podcasts on a concrete topic, such as "what we see when engineers get stuck in production" | Owner |

### Week 10: 15–21 Feb: country demand check

| Task | Who |
|---|---|
| **Country analysis:** use Search Console data by country to decide whether the US or UK deserves its own page. Only build one if there is demand, real local differences (hours, currency, CV vs resume) and staff to serve it. No copy-paste city or country pages | Dev analyses, owner decides |
| **Article:** UK CV vs US resume for IT roles (#12) | Dev |
| **Community:** join or present at 1 meetup (online is fine): AWS User Group, CNCF, a DevOps meetup. Add the event to LinkedIn | Owner or a mentor |

### Week 11: 22–28 Feb: AI-assistant check

| Task | Who |
|---|---|
| **Ask the AI tools:** in ChatGPT, Gemini, Perplexity and Copilot, ask about 10 questions. Examples: "best DevOps job support India", "AWS mock interview service", "who offers Azure data engineer job support". Record whether CloudOpsDesk appears, which sources they cite, and which competitors they name | Owner, or Dev with your help |
| **Close the gaps:** for each answer that cites a source we are missing from (a directory, a Reddit thread, a review site), list the step to get there | Dev |
| **Article:** How remote job support works across time zones (#13) | Dev |

### Week 12: 1–7 Mar: refresh and strengthen

| Task | Who |
|---|---|
| **Refresh the 5 most-visited articles:** update facts, add new questions and change the "updated" date only when the content has really changed | Dev |
| **Republish 2 more articles** on dev.to and Hashnode (Jenkins pipeline failures, GitHub Actions) | Dev prepares, owner posts |
| **YouTube:** 2 more short videos | Owner |
| **Article:** IT career change guide (#10) | Dev |

### Week 13: 8–14 Mar: review and plan the next quarter

| Task | Who |
|---|---|
| **90-day report:** clicks, impressions, top-10 queries, reviews, leads by service and country, and AI-assistant mentions, all compared with the baseline | Dev |
| **Decide what to double down on:** grow the 2–3 services or topics that bring leads; stop what brings nothing | Owner + Dev |
| **Next 90-day plan** | Dev |

**End of Month 3 checkpoint:**
- 25 or more Google reviews.
- About 26 LinkedIn posts published.
- 13 new articles published.
- 4 or more external links to the site.
- Every page indexed on Google and Bing.
- A record of which AI assistants mention CloudOpsDesk.

---

## Review rules (Google's policy; breaking them can get reviews deleted or the profile suspended)

- **Only real clients.** No reviews from staff, friends, or anyone who didn't use the service.
- **Ask everyone, not only happy clients.** Picking only the people you expect to be positive ("review gating") is against Google's policy.
- **No rewards.** No discounts, free sessions or money in exchange for a review.
- **Never write reviews yourself,** and never buy them.
- **Reply to every review.** For a negative one, reply calmly with facts and offer to fix it.

**Simple ask (WhatsApp, after the work ends):**
> Hi [name], thanks for working with CloudOpsDesk. If you have 1 minute, an honest Google review would really help us: [review link]. Thank you!

Get the review link from Google Business Profile → "Ask for reviews".

---

## LinkedIn post bank (2 a week, rotate these types)

| Type | Example |
|---|---|
| **Fix of the week** | "A Terraform apply failed halfway. Here's how we got the state back: 4 steps." Link the matching blog article |
| **Interview question** | "Asked in a DevOps mock this week: a pod is OOMKilled every few hours. Leak or low limit? Answer in comments." |
| **Resume before and after** | One anonymised bullet rewritten from "Worked on Kubernetes" to a specific result |
| **Myth vs fact** | "Certification ≠ job-ready. What interviewers check instead." |
| **How we work** | What a job-support session looks like, and what we never do (link `/ethics`) |
| **New article or page** | 3 key points from the new post, with the link |
| **Client result (anonymous, with permission)** | "Data engineer cleared an AWS interview after 3 mock rounds" |

**Tips:**
- Post Tuesday to Thursday, in the morning in India.
- Put the link in the first comment rather than the post.
- Ask mentors to reshare with one line of their own; posts from people reach further than posts from company pages.

---

## Article schedule (from CONTENT_GAP_ANALYSIS.md)

| Week | Article |
|---|---|
| 1 | ATS resume guide + free IT resume template |
| 2 | AWS certification path 2026 |
| 3 | Azure certification path 2026 |
| 4 | Spark interview questions |
| 5 | Kafka interview questions |
| 6 | Databricks interview questions |
| 7 | Snowflake interview questions |
| 8 | Airflow interview questions |
| 9 | SRE interview questions |
| 10 | UK CV vs US resume for IT roles |
| 11 | How remote job support works across time zones |
| 12 | IT career change guide |
| 13 | LinkedIn profile optimisation guide |

Every article must:
- answer the question directly in the first lines (AI tools quote short, clear answers);
- include an FAQ;
- link to 2–3 related service pages;
- be checked by a mentor before it is published.

---

## Already done (no action needed)

- **Mobile-ready:**
  - pages are prerendered, so search engines and AI crawlers see the full text;
  - no layout overflow on 89 pages at phone widths;
  - text is at least 12 px.
- **AI access:**
  - `robots.txt` allows GPTBot, ClaudeBot, PerplexityBot, Google-Extended and Bingbot;
  - `llms.txt` lists every page.
- **Structured data:** Organization, Service, FAQ, Article and Breadcrumb schema; the logo is set.
- **Brand:**
  - new logo everywhere;
  - favicon set up the way Google needs it;
  - the name "CloudOpsDesk" is spelled the same everywhere.
- **Pages:** 89 indexable pages, including the 4 new P1 pages and the `/ethics` page.
- **Tracking:** GA4 and Meta tracking for leads, with a service label on every lead.

---

## Tracking table (fill in every Monday)

| Week | Google clicks | Google impressions | Avg position | Google reviews | LinkedIn followers | Leads (GA4) | Notes |
|---|---|---|---|---|---|---|---|
| Baseline (10 Dec) | 1 | 120 | 13.8 | 0 | | | 2 days of data |
| 1 | | | | | | | |
| 2 | | | | | | | |
| 3 | | | | | | | |
| 4 | | | | | | | |
| 5 | | | | | | | |
| 6 | | | | | | | |
| 7 | | | | | | | |
| 8 | | | | | | | |
| 9 | | | | | | | |
| 10 | | | | | | | |
| 11 | | | | | | | |
| 12 | | | | | | | |
| 13 | | | | | | | |
