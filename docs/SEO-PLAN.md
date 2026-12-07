# CloudOpsDesk SEO Plan

Goal: when someone searches for IT job support, IT training, certification prep, mock interviews or resume writing, they find cloudopsdesk.in and message us on WhatsApp.

Code-side work lives in the repo (pre-rendering, canonicals, landing pages, blog, sitemap, internal links). This file covers the work that has to happen outside the code.

---

## 1. Keyword map (one page per search intent)

| Cluster | Example searches | Page |
|---|---|---|
| Job support (hub) | it job support, online job support india, on job support | /job-support |
| Job support by tech | devops / aws / azure / kubernetes / java / python / sap / workday / servicenow / oracle epm / data engineer / qa / ai ml job support | /{tech}-job-support |
| Training (hub) | it training online india, it courses with job support | /training |
| Training by tech | devops / aws / azure / kubernetes / terraform / data engineering / ai ml training online | /{tech}-training |
| Corporate | corporate devops training, team cloud training | /corporate-training |
| Certifications | aws solutions architect associate training, cka exam preparation, az-104 training, az-400, terraform associate, gcp ace | /{cert}-certification… |
| Mock interviews | devops / java / data engineer / system design mock interview | /{role}-mock-interview |
| Resume | it resume writing service india, devops resume writing, fresher resume | /resume-linkedin-optimization, /devops-resume-writing, /fresher-it-resume-writing |
| Informational (blog) | devops / aws / kubernetes / terraform / azure / data engineer / java interview questions, kubernetes crashloopbackoff, terraform state lock | /blog/... |

Rule: never make two pages target the same search. If a new idea overlaps an existing page, improve that page instead.

---

## 2. Week 1: set up tracking (free)

1. **Google Search Console**: add the domain property `cloudopsdesk.in` (DNS TXT verification). Submit `https://cloudopsdesk.in/sitemap.xml`. Use URL Inspection → Request indexing for: `/`, `/job-support`, `/training`, `/devops-job-support`, `/sap-job-support`, `/devops-training`, `/certification-guidance`, `/mock-interview-preparation` and 2-3 blog posts.
2. **Bing Webmaster Tools**: import from Search Console. Bing powers ChatGPT search, Copilot and DuckDuckGo.
3. **Google Analytics 4**: create a property, put the `G-XXXXXXXXXX` ID in `index.html` (replace `GA_MEASUREMENT_ID`). Mark the WhatsApp button click as a key event so you can see which pages bring enquiries.
4. Remove or fill the Meta Pixel placeholder (`YOUR_PIXEL_ID`) in `index.html`.

---

## 3. Weeks 1-2: Google Business Profile (biggest free local win)

- Create it at business.google.com. Category: "Computer training school" (primary), plus "Career counselor" and "Educational consultant".
- If you do not receive customers at an office, set it up as a **service-area business** (hide the address, list cities/regions served).
- Fill every field: services list (one per page on the site, with the page URL), hours, WhatsApp number, photos (team, sessions, screenshots of training material), logo.
- Post weekly (link to a new blog post or service page).
- **Reviews**: after every successful engagement, send the review link on WhatsApp. Steady reviews matter more than a burst. Reply to every review.

---

## 4. Weeks 2-4: listings and citations (same name, phone, website everywhere)

Use exactly: **CloudOpsDesk**, **+91 95091 00704**, **https://cloudopsdesk.in**.

Training/education marketplaces in India (they rank for "X training near me" and send leads directly):
- UrbanPro, Sulekha, Justdial, Shiksha (if eligible), IndiaMART (services)

Business/tech directories:
- LinkedIn Company Page (complete, link every service), Crunchbase, Clutch / GoodFirms (corporate training), Bing Places, Apple Business Connect

---

## 5. Ongoing: content (2-4 pieces per month)

Monthly mix:
- 1-2 **interview question posts** for a stack not covered yet (Ansible, Jenkins, Docker, Linux, SQL, Python, Spark, Snowflake, ServiceNow, SAP FICO, Workday, Selenium, Playwright).
- 1 **troubleshooting post** from a real problem solved in a job support session (remove all client details): "how to fix X". These attract exactly the people who buy job support.
- 1 **update to an existing page**: add a new FAQ that customers actually asked on WhatsApp.

How to add a blog post: add an entry to `data/blogPosts.tsx` (or `data/blogPostsInterview.tsx`). How to add a service page: add an entry in `data/landing/*.ts` and a link in `data/siteLinks.ts`. `pnpm build` regenerates the sitemap and fails if a link is broken or a title is duplicated.

Every post must link to the matching service page, and every service page to 1-2 posts.

---

## 6. Ongoing: links and mentions (authority)

- **YouTube**: short videos ("Fix Kubernetes CrashLoopBackOff in 5 minutes", "AWS interview question walkthrough"), description links to the matching blog post. YouTube results show up in Google for how-to searches.
- **LinkedIn**: post 3x/week from the company page and founders' profiles: tips, interview questions, a link to the article.
- **Quora / Reddit (r/devops, r/developersIndia, r/aws, r/kubernetes)**: answer questions genuinely; link only when the article really answers the question. Spammy links get removed and hurt the brand.
- **Telegram / WhatsApp communities**: share new articles in the existing DevOps freelancers channel.
- **Guest posts**: pitch practical articles to Indian tech blogs and Medium/Hashnode/Dev.to (with a canonical link back to the original on cloudopsdesk.in).
- Avoid buying links or link packages; Google penalises them.

---

## 7. Trust (affects rankings and conversions)

- Replace unverifiable claims ("India's #1", "95% placement rate", "500+ careers launched", "200+ professionals at TCS…") with things you can show: named testimonials with permission, LinkedIn-linked reviews, short anonymised case studies with real before/after.
- Add an About page section with the real founders/engineers, their LinkedIn profiles and experience. Google rewards visible expertise for career/money topics.

---

## 8. Measure monthly (Search Console → Performance)

- Impressions and clicks per page. Pages with impressions but low clicks: rewrite title/description.
- Queries at positions 8-20: add a section/FAQ answering that query on the ranking page, and link to it from 2-3 other pages.
- WhatsApp clicks per page (GA4): double down on the clusters that bring enquiries.

Realistic timeline: indexing in 1-4 weeks; long-tail terms (SAP/Workday job support, certification prep, interview questions) start moving in 1-3 months; competitive terms ("devops training", "job support") take 6-12 months of steady content, reviews and links. Nobody can guarantee #1.
