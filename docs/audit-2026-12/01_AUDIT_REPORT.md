# CloudOpsDesk website audit: pre-launch review (10 Dec 2026)

**Scope:**
- All 89 indexable URLs, plus `/careers` and the 404 page. That is 25 core and service pages, 43 landing pages and 21 blog posts (inventory: `00_INVENTORY_AND_PROGRESS.md`).
- The source code on `SEO_Updations` at `98d888b`.
- The live site at https://cloudopsdesk.in.

**Detail files:**
- `02_PAGE_BY_PAGE_AUDIT.md`: section B, every page.
- `03_BLOG_BY_BLOG_AUDIT.md`: section C, every blog post, using the 10-point format.

**Method:**
- **Content:** every page and every post was read in full. Technical and vendor facts were checked against official documentation, and the URL is cited with each finding.
- **Crawling:** every live URL was crawled and compared with the local build.
- **Functional QA:** headless Chrome on the live site at 360, 768 and 1280 px.
- **Performance:** Lighthouse 12 (mobile).
- **Code:** reviewed by hand, plus `npm audit` and `tsc`.
- **No changes:** nothing in the repo or on the live site was modified during the audit. No real enquiries were sent; the form test intercepted the WhatsApp hand-off.

**Labels used throughout:**
- **VERIFIED:** reproduced or checked against a source.
- **SUGGESTION:** an improvement, not a defect.
- **Severity:**
  - P0: critical (legal or reputational exposure, security, a major failure);
  - P1: high;
  - P2: medium;
  - P3: low.

**Limitations:**
- **PageSpeed Insights API:** its daily quota was exhausted, so Lighthouse ran locally against the live site. These are lab numbers; there is no field (CrUX) data.
- **Meta Pixel:** event delivery could not be observed from headless Chrome (see F-04).
- **Competitors:** the data is from the 8 Dec 2026 research in `docs/audit/COMPETITOR_ANALYSIS.xlsx` and was not crawled again.
- **No paid SEO tools:** there are no traffic, backlink or keyword-volume figures, and none were invented.
- **Post-June-2026 facts:** several findings concern vendor changes after June 2026 (AWS Lambda, Microsoft certifications, React, Python, Kubernetes ingress). The reviewers checked each against the vendor source they cite. I re-checked the two with the largest impact myself: the Lambda timeout and the AZ-400 retirement.

---

## A. Executive summary

**Overall health: technically strong, but held back by content and trust risks.** The engineering is in better shape than most sites in this market:
- **Live vs source:** all 89 live pages match the source exactly.
- **Crawling:** no broken internal links, clean 308 canonical redirects and a real 404 status.
- **Mobile:** no layout overflow on 90 pages at 3 widths, and no JavaScript errors.
- **Lighthouse (mobile):** Performance 97–99 and SEO 100.

The weaknesses are what the site *says* rather than how it is built.

**Critical issues needing immediate attention:**
1. **A testimonial reads as covert proxy work, and it identifies the client (P0).** Eric's quote calls CloudOpsDesk his "'behind-the-scenes' consultant" who "ensured every deployment was flawless … my secret weapon". His photo shows him in front of an **Accenture Federal Services** sign wearing an ID badge, and the card links to his LinkedIn.
   - It contradicts `/ethics`.
   - It exposes a named client.
   - Payment processors, ad reviewers (Meta ads run on this site) and that employer could read it as evidence of proxy work.
2. **Other wording also signals proxy work (P1).**
   - `/services`: "works behind the scenes … deliver on your tasks"; "Panic Button".
   - The careers copy: "build … cloud architectures for our international clients".
   - The full-stack FAQ: "writing code together".
   - A "Placement Assistance" promise on the home page, which `/services`, `/ethics` and the Terms all contradict.
   - A visitor only needs to see one of these lines to stop trusting the ethics page.
3. **A certification page sells prep for an exam that is being retired (P1).** Microsoft retires AZ-400 and the DevOps Engineer Expert certification on **1 Feb 2027**: "This certification, related exam, and renewal assessments will be retired on February 1, 2027" ([Microsoft Learn](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-400)). `/azure-az-400-certification`, `/azure-training` and `/azure-az-104-certification` don't mention it.
4. **FAQ answers on 63 pages are hidden from search engines and AI crawlers (P1).** `FAQSection` only renders an answer after a click. The prerendered HTML therefore has the questions but not the answers, which exist only in the JSON-LD. The home page carries FAQPage schema but shows no FAQ at all. This undercuts the "AI and search can read everything" design and breaks Google's rule that structured data must match visible content.
5. **Dependencies have known high-severity advisories (P1).** `npm audit` reports high-severity issues in `react-router` / `react-router-dom` 7.12, `vite` 6.4.1 and `postcss`. Real-world exposure is low: the site is static, the RSC and server features aren't used, and the vite issues affect the dev server only. They are still cheap to patch.

**Biggest weaknesses:**
- **Outdated technical facts:**
  - Lambda's maximum timeout is now 30 minutes, not 15;
  - the community ingress-nginx controller was retired in March 2026, and the CKA now tests Gateway API;
  - Terraform Associate is on exam 004, and native S3 state locking is now the recommended approach;
  - Spring Boot 4 removed `@MockBean`;
  - Azure "AD" is now Entra ID; Cloud Functions are now Cloud Run functions; Databricks recommends liquid clustering.

  These sit in posts marked "updated 8 Dec 2026".
- **Templated landing pages.** The 26 job-support pages share one 7-block layout and a reworded time-zone section. Measured verbatim overlap is low (at most 2.7%), but the pattern is obvious and the space is used poorly.
- **Two template bugs:**
  - "Related services" buttons show raw paths such as `/blog/what-is-it-job-support` on 28 pages;
  - `LandingPage` renders a section's closing paragraph *above* its list on about 17 pages.
- **Thin trust layer:**
  - no named or profiled experts (anonymous profiles are agreed but not built);
  - no reviews;
  - no legal entity in the privacy policy, no data retention period, and no India DPDP Act grievance contact or UK GDPR section.

**Biggest opportunities:**
- **Timely articles where competitors are stale:**
  - ingress-nginx → Gateway API migration;
  - the AZ-400 → new Agentic DevOps certification transition;
  - Terraform Associate 004;
  - Spring Boot 4 testing changes.
- **Make FAQ answers crawlable.** It's a small code fix that affects 63 pages.
- **Add dated "exam facts" tables to the 7 certification pages.** Searchers want those facts, and the pages currently leave them out.
- **Turn the ethical positioning into a real differentiator.** Of the 24 competitors reviewed, 6 use proxy wording, and 2 openly advertise "proxy support". The site is already ahead of them, once it stops contradicting itself.

---

## B. Page-by-page audit

See `02_PAGE_BY_PAGE_AUDIT.md`: 68 pages, one table per page with | Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |, plus a cross-page section.

**Highest-severity page findings:**

| Page | Issue | Sev. |
|---|---|---|
| `/testimonials` (and the home carousel) | Eric testimonial: covert-work wording, an employer-identifying photo and a LinkedIn link | P0 |
| `/services`, `/about`, `/careers`, `/full-stack-job-support`, `/aws-job-support`, `/cloud-job-support`, `/assignment-support` | Wording that implies doing the client's work ("behind the scenes", "deliver on your tasks", "writing code together", "migration execution", "🆘 urgent assignment help") | P1 |
| `/` | "Placement Assistance" in the Corporate Training package contradicts /services, /ethics and the Terms | P1 |
| `/` | FAQPage schema with no visible FAQ | P1 |
| `/mock-interview-preparation` | The intro promises "real company questions"; the body says "not copies of any company's papers" (the home FAQ schema repeats the claim) | P1 |
| `/job-application` | Implies staff work inside the client's LinkedIn and Naukri accounts, which LinkedIn's User Agreement forbids | P1 |
| `/privacy-policy` | No legal entity, retention period, DPDP grievance officer or UK/EU basis; doesn't cover screen-share session data | P1 |
| `/azure-az-400-certification` | Sells prep for a retiring exam; the first skill area is named wrongly | P1 |
| `/kubernetes-training`, `/kubernetes-job-support`, DevOps K8s module | Teach or recommend NGINX Ingress only; the controller was retired in March 2026 and Gateway API is missing | P1 |
| 28 landing pages | Raw `/blog/...` paths shown as button labels | P1 |
| `/data-engineer-job-support`, `/ai-ml-job-support` | "Data stays on your screen": misleading while a third party watches a screen share of the employer's data | P1 |
| `/terraform-associate-certification` | Lists retired 003 objectives; the current exam is 004 | P2 |
| `/aws-devops-engineer-professional-certification` | Old "SysOps Administrator" name; out-of-date CodeCommit answer | P2 |
| `/services` | Doesn't link to its own service pages | P2 |
| Navbar | "Java / Python" goes to /full-stack and "AWS / Azure" goes to /cloud, though dedicated pages exist | P2 |
| `/azure-data-engineer-job-support`, `/software-engineer-resume-writing`, `/blog` | Meta description 163 / 165 / 131 characters | P3 |

---

## C. Blog-by-blog audit

See `03_BLOG_BY_BLOG_AUDIT.md`. Each of the 21 posts has the full 10-point review: title and URL, quality score, technical inaccuracies, grammar, outdated information, SEO, missing information, sentences to correct with suggested wording, and a recommendation.

| # | Post | Score | Recommendation | Most important issue |
|---|---|---|---|---|
| 1 | devops-interview-questions-2026 | 6.5/10 | Revise | "2026" in the title goes stale on 1 Jan; the monitoring section has none of the links its intro promises |
| 2 | what-is-it-job-support | 7/10 | Keep, small fixes | Never mentions screen sharing, which the service pages rely on |
| 3 | kubernetes-production-troubleshooting | 7.5/10 | Revise | Files the volume AZ mismatch under the wrong scheduler event (P2) |
| 4 | terraform-state-lock-errors | 6.5/10 | Revise | **P1:** "created by Terraform v1.9.0, newer than current v1.5.7" doesn't happen on 1.x; the restore recipe omits `-force` |
| 5 | jenkins-pipeline-failures | 8/10 | Keep | A shared library doesn't escape the sandbox if it's a folder-level library |
| 6 | devops-resume-guide | 7.5/10 | Keep, small fixes | — |
| 7 | aws-interview-questions | 7/10 | Revise | **P1:** the Lambda maximum timeout is now 30 min ([AWS, 19 Nov 2026](https://aws.amazon.com/blogs/compute/announcing-30-minute-timeout-for-on-demand-aws-lambda-event-functions/)); a question sits under the wrong H2 |
| 8 | kubernetes-interview-questions | 8/10 | Revise | ingress-nginx is retired; in-place pod resize is GA in v1.35 |
| 9 | terraform-interview-questions | 8/10 | Revise | `use_lockfile` was GA in 1.11, not 1.10; AWS provider v6 `region` argument |
| 10 | azure-interview-questions | 8/10 | Keep, small additions | Private subnets by default; NAT Gateway |
| 11 | data-engineer-interview-questions | 7.5/10 | Revise | Airflow 3 logical date; Q20 repeats Q10; Spark 4 ANSI mode |
| 12 | java-spring-boot-interview-questions | 8/10 | Revise | `@MockBean` was removed in Boot 4 (not just deprecated); JUnit 6; Boot 3.x support |
| 13 | docker-interview-questions | 8.5/10 | Keep | Minor: ipvlan; prune and build cache |
| 14 | linux-interview-questions | 8.5/10 | Keep | Simplifications of `set -e` and `%util` |
| 15 | jenkins-interview-questions | 8/10 | Revise | Agent→controller security can't be disabled; `junit` with no reports blocks `cleanWs()` |
| 16 | ansible-interview-questions | 8/10 | Revise | `run_once` with `serial` runs once per batch; a rescue block that only prints a message hides the failure |
| 17 | python-interview-questions | 8/10 | Revise | Stops at 3.14; 3.15 is out |
| 18 | sql-interview-questions | 7.5/10 | Revise | "EXISTS handles NULLs safely" vs `IN` is wrong (the trap is `NOT IN`) |
| 19 | react-interview-questions | 7/10 | Revise | Covers 19.0 only (19.2 and 19.3 are missing) |
| 20 | selenium-interview-questions | 8/10 | Keep, small fixes | "CSS can't select parents": `:has()` can |
| 21 | git-interview-questions | 7.5/10 | Revise | `git pull` defaults have changed; the force-push recovery the intro promises is never answered |


**Across all posts:**
- **Off-topic related articles.** Every post shows the same three, which are off-topic for the Python, SQL, React, Selenium and Git posts.
- **Templated alt text:** "Interview Prep cover: <title>".
- **No FAQ blocks.** That's acceptable: numbered Q&A already covers the intent.
- **"2026" in titles** needs a yearly refresh plan.

---

## D. Technical SEO report (all 89 URLs, VERIFIED)

| Check | Result |
|---|---|
| Live vs source | 89/89 identical HTML, ignoring asset hashes |
| Status codes | 89/89 return 200; unknown URL → real **404**; `/careers` 200 with noindex |
| Redirects | `http://`, `www.`, a trailing slash and `/index.html` each → canonical in **one 308 hop**. Mixed-case URLs return 404 (acceptable) |
| Titles | 89 unique; one outside 30–60 characters (`/privacy-policy`, 29). Two titles have no brand suffix (`/azure-data-engineer-job-support`, `/aws-mock-interview`); harmless |
| Meta descriptions | 89 unique; three out of range (163, 165, 131) |
| Canonical / og:url | All self-referencing and correct |
| H1 | Exactly one on every page. Heading-level skips (H1→H3 or H2→H4) on `/services`, `/cloud-job-support`, `/certification-guidance`, `/about`, `/testimonials` (P3) |
| Open Graph / Twitter | og:title, description, image, url and type, plus twitter:card, title and image, on every page |
| Structured data | Valid JSON on all pages. Organization and WebSite (89), WebPage (89), ItemList (89), BreadcrumbList (88), FAQPage (63), Service (45), BlogPosting (21), Course (14) |
| **FAQPage vs visible content** | **P1:** the answers aren't in the HTML (collapsed accordion renders nothing); the home FAQ schema has no visible FAQ at all |
| FAQ rich results | Since Aug 2023 Google shows FAQ rich results only for authoritative government and health sites. The schema still helps AI and Bing, so keep it, but make the content visible |
| robots.txt | Allows everything, explicitly allows GPTBot, ClaudeBot, PerplexityBot and Google-Extended; lists the sitemap |
| Sitemap | 89 URLs; no noindex or redirecting URLs; `lastmod` on posts |
| llms.txt | Present and lists every key page |
| Internal links | **0 broken** across all pages |
| External links | 88/89 return 200; 7 redirect (docs.ansible.com moved, a kubernetes.io page moved, rfc-editor). linkedin.com/in/… returns 999 (bot block, not broken) |
| Images | All have alt text and dimensions; blog covers are JPG at full size (see performance) |
| International | `lang="en"`, no hreflang (correct for a single English site). **Positioning leaks India-only intent:** the home meta description ends "for DevOps, Cloud, Data & AI pros in India"; `/training` title "IT Training Online in India"; `/fresher-it-resume-writing` "India". The schema `areaServed` is a 5-country list on landing pages but "Worldwide" elsewhere |
| Blog architecture | 21 posts on a single `/blog` listing with no categories, pagination or search. Fine at this size; add category hubs beyond about 40 posts |
| E-E-A-T | Author is "CloudOpsDesk engineering team" on every post; no reviewer profiles; no external reviews. Weakest pillar |

**Core Web Vitals (Lighthouse 12, mobile, live site; lab data only):**

| Page | Perf | A11y | BP | SEO | FCP | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|---|
| `/` | 99 | 96 | 100 | 100 | 1.6 s | 1.7 s | 0 ms | 0 |
| `/devops-job-support` | 99 | 96 | 100 | 100 | 1.6 s | 1.7 s | 0 ms | 0 |
| `/blog/sql-interview-questions` | 97 | 96 | 100 | 100 | 1.6 s | **2.5 s** | 0 ms | 0 |
| `/tech-mentorship` | 99 | 96 | 100 | 100 | 1.6 s | 1.7 s | 0 ms | 0 |

What still costs points:
- **Blog LCP:** the cover JPG isn't responsive or WebP (about 36 KiB to save).
- **Unused JavaScript:** gtag (78 KiB) and fbevents (50 KiB). Also the `blogPosts` chunk (307 KB raw, holding all 21 posts), which every post page loads.
- **Colour contrast:** the brand colour, kept by owner decision.

---

## E. UI/UX and functional QA (live site, VERIFIED)

| Area | Result |
|---|---|
| Responsive | **0 overflow** on 90 pages at 360, 768 and 1280 px (270 page loads) |
| Errors | **0** page errors, **0** console errors, **0** failed same-origin requests, **0** broken images. (4 navigation timeouts under 6-way parallel load; each URL loads in about 0.3 s when retried, so not a site issue) |
| Desktop nav | Services dropdown opens; `aria-expanded` updates; Escape closes it; logo returns to `/` |
| Mobile nav | Menu opens; links navigate; menu closes after navigation |
| Theme toggle | Works and persists across reloads |
| Quote form (`/contact`) | An empty submit is blocked ("Please select an item in the list"). A valid submit opens `wa.me/919509100704` with the message pre-filled (intercepted; nothing was sent). All 3 fields have `<label for>` |
| 404 | Real 404 status, branded page |
| Blog | 21 posts listed; no search, filter or pagination (acceptable at this size) |
| Skip link | **None.** Keyboard users must tab through about 100 nav links on every page (P2) |

Functional issues found:
- **E-01 (P2), the form promise depends on the visitor.** The quote form says "we'll reach out within 12 hours", but submitting only opens WhatsApp with a draft message. If the visitor doesn't press Send, or has no WhatsApp on desktop, nothing reaches you, and there is no email fallback.
  - *Repro:* `/contact` → fill the form → Submit → a new tab opens wa.me; close it, and no enquiry exists.
  - *Fix:* change the copy to "Press Send in WhatsApp to reach us", show the email address as an alternative, and track `generate_lead` only as "WhatsApp opened".
- **E-02 (P3), the logo link blocks new tabs.** It calls `preventDefault()` on every click, so Ctrl/Cmd-click and middle-click can't open the home page in a new tab (`components/Navbar.tsx:120`). Only intercept plain left clicks.
- **E-03 (P1), the FAQ accordion.** Answers aren't in the DOM until clicked (see D). Render every answer and hide it with CSS or `<details>`.
- **E-04 (P1), section order in the landing template.** `pages/LandingPage.tsx:91–103` renders paragraphs before bullets and steps, so closing text appears above its list. Example: "We never ask for your SAP user ID…" sits above the session steps. Add an `outro` field rendered after the list.
- **E-05 (P1), "Related services" labels.** `labelFor()` (`pages/LandingPage.tsx:14`) falls back to the raw path for blog URLs; 28 pages are affected. Look up blog titles from `blogPosts`.

---

## F. Code architecture and security findings

| ID | Finding | Sev. | Evidence | Impact | Remediation | Effort |
|---|---|---|---|---|---|---|
| F-01 | High-severity advisories in direct dependencies | P1 | `npm audit`: `react-router(-dom)` 7.12 (turbo-stream RCE in RSC features; XSS in RSC redirects), `vite` ≤6.4.3 (dev-server path traversal and file read), `postcss` ≤8.5.22; transitive `rollup`, `nanoid`, `picomatch`, `browserslist`, `source-map-js` | Static site that doesn't use RSC or data routers, so exploitability is low; build machine and dev server exposure | `npm update react-router-dom vite postcss` within major versions; re-run the build and prerender checks | 1 h |
| F-02 | Two lockfiles that disagree | P2 | `package-lock.json` has react 19.2.3; `pnpm-lock.yaml` has react-dom 19.2.0 | Vercel and the Dockerfile may install different versions than local `npm` | Keep one package manager (pnpm, used by the Dockerfile) and delete the other lockfile | 15 min |
| F-03 | Missing security headers | P2 | Live response has only `strict-transport-security`. No `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` or `frame-ancestors`/`X-Frame-Options`; no CSP. The unused `nginx.conf` *does* set some | Clickjacking and MIME sniffing; weaker security grade | Add a `headers` block for `/(.*)` in `vercel.json`. Start CSP in report-only mode (allow gtag, fbevents, the fonts) | 1–2 h |
| F-04 | Tracking scripts load before consent | P1 (privacy) | With no choice or after **Decline**: `gtag/js` and `fbevents.js` both load, and GA4 sends cookieless `g/collect` pings (`gcs=G100`). No cookies are set (verified). With **Accept**: `_ga`, `_ga_*` and `_fbp` cookies; GA `gcs=G111`. Meta `/tr` events could not be observed in headless Chrome, so confirm them in Events Manager → Test events | For EU/UK visitors, loading third-party scripts and sending pings before consent is widely treated as needing consent. The code comment and policy say the Pixel "sends nothing", but the script load itself sends the IP to Meta | Inject `fbevents.js` only after consent (and optionally gtag too: "basic" consent mode); update the privacy policy wording | 1 h |
| F-05 | All blog content in one chunk | P2 | `dist/assets/blogPosts-*.js` is 307 KB raw; every post page downloads all 21 posts. `LandingPage-*.js` is 299 KB (all 43 pages) | Extra JS on mobile; grows with every post | Split into one module per post (dynamic `import()` keyed by slug), or render posts from prerendered HTML without hydrating the post body | 3–4 h |
| F-06 | Dead deployment configs | P3 | `Dockerfile`, `docker-compose.yml`, `nginx.conf` and `metadata.json` (still "CloudOps Desk", "High-fidelity visual blueprint") are unused on Vercel; root `SEO_*.md` files are stale | Confusion; config drift (nginx sets headers Vercel doesn't) | Delete them, or document Docker as a supported alternative and keep it in sync | 15 min |
| F-07 | No secrets exposed | — | `git grep` shows only public IDs (GA `G-X3GCH9XYFV`, Pixel ID), which are public by design; no `.env` files; the form needs no API key | — | — | — |
| F-08 | TypeScript | — | `tsc --noEmit` passes with no errors | — | Consider `"strict": true` if it isn't set | — |
| F-09 | Prerender architecture | — | Good: build-time HTML for every route, self-checks for titles, canonicals, sitemap and links. Client still hydrates the full page | — | Keep | — |
| F-10 | Unverified Meta Pixel delivery | P2 | `fbq.getState()` reports 1 PageView but no `/tr` request in headless Chrome | You can't tell whether Meta ads optimise on real events | Check Events Manager → Test events from a normal browser after accepting cookies | 10 min (owner) |

---

## G. Content gap analysis

The 15 gaps in `docs/audit/CONTENT_GAP_ANALYSIS.md` §3 still stand and are scheduled in `docs/audit/90_DAY_SEO_PLAN.md`. This audit adds **timely gaps**: vendor changes from the last 9 months that the site gets wrong today, and that searchers are actively looking up.

| # | Article / page | Why now | Links to |
|---|---|---|---|
| 1 | **Migrating from ingress-nginx to Gateway API** | The community controller was retired in March 2026, and the CKA now tests Gateway API | /kubernetes-job-support, /cka-certification-training |
| 2 | **AZ-400 retirement: what to take instead** | Retires 1 Feb 2027; the new Agentic DevOps Engineer Expert certification replaces it | /azure-az-400-certification (rewrite), /azure-training |
| 3 | **Terraform Associate 004 study guide** | The exam objectives changed from 003 | /terraform-associate-certification |
| 4 | **Spring Boot 4 testing: replacing @MockBean** | `@MockBean` removed; JUnit 6 | /java-job-support, /java-mock-interview |
| 5 | **AWS Lambda 30-minute timeout: what changes** | New in Nov 2026 | /aws-job-support, /aws-mock-interview |
| 6 | **Databricks liquid clustering vs Z-ordering** | Now the recommended default | /azure-data-engineer-job-support, /pyspark-job-support |
| 7 | **Terraform S3 native state locking (no DynamoDB)** | GA in 1.11; the DynamoDB table is deprecated | /terraform-job-support, the state-lock post |
| 8 | **Exam-facts tables** on all 7 certification pages | Searchers want exact facts (questions, time, pass mark, price), and the pages leave them out | Certification pages |
| 9 | **Anonymous mentor profiles** (role, years, stacks) | E-E-A-T; agreed by the owner, not built | /about, blog bylines |
| 10 | **Refund, rescheduling and confidentiality policy page** | Competitors show refund guarantees; buyers abroad need this before paying | /terms, /contact |

---

## Competitor and industry benchmarking

Source: 24 competitors from the 8 Dec 2026 research (`docs/audit/COMPETITOR_ANALYSIS.xlsx`). Not copied, only compared.

| Capability | Best-in-class example | CloudOpsDesk | Gap |
|---|---|---|---|
| Transparent pricing | Ecorp and Solpany (USD hour bundles); IT JobSupport (pricing page explaining engagement models) | "Quotes in INR, USD or GBP", no figures | **High.** At least publish engagement models and a "from" range |
| Third-party reviews | MindMajix (Trustpilot 4.7, Course Report 4.8); KodeKloud and ThinkCloudly (Trustpilot) | 6 on-site testimonials, no third-party reviews | **High.** GBP and Trustpilot |
| Expert profiles | Aced (coach profiles with employer history); Codementor (expert reviews, time zone per expert) | None (names withheld) | **High.** Anonymous profiles |
| Free first step | Ecorp (15-minute free demo); TopResume (free resume review) | "Free consultation" via WhatsApp | Medium. Add a booking link |
| Refund or guarantee | HKR (refund guarantee) | None stated | Medium |
| Tech coverage pages | Proxy Tech Support (130+), Ecorp (about 85), KBS (about 23) | 27 job-support pages | Fine. Quality matters more than count; don't build thin pages |
| Topical authority | MindMajix (huge tutorial and interview-question library) | 21 posts | Medium. The 90-day plan adds 13 |
| Ethical positioning | RKIT Labs ("100% proxy-free") | /ethics page, **contradicted by own copy** | **Fix the contradictions** and it's a real differentiator: 6 of 24 competitors use proxy wording |
| Technical SEO and speed | Most competitors run dated WordPress, ASP.NET or .php sites | Lighthouse 97–99, prerendered, clean schema | **CloudOpsDesk leads** |

---

## H. Prioritised action plan

Effort: XS < 1 h · S 1–4 h · M 1–2 days · L > 2 days.

### P0: critical (this week)

| # | Issue | Affected | Why it matters | Fix | Effort |
|---|---|---|---|---|---|
| 1 | Eric testimonial: covert-work wording, an employer-identifying photo, a LinkedIn link | `components/Testimonials.tsx`, `/testimonials`, home | Legal and reputational exposure for the client and the business; contradicts /ethics; can trigger ad or payment account reviews | Remove it now. Re-add only with the client's written consent, honest wording ("helped me ramp up on the stack"), and a photo without employer branding | XS |

### P1: high (next 1–2 weeks)

| # | Issue | Affected | Why | Fix | Effort |
|---|---|---|---|---|---|
| 2 | Wording that implies proxy work | /services, /about, /careers, /full-stack, /aws, /cloud, /assignment-support, the "Interview Support" testimonial label | One line undermines /ethics | Rewrite per `02_…` cross-page §1 | S |
| 3 | "Placement Assistance" promise | Home, Corporate Training card | Contradicts the Terms | Remove | XS |
| 4 | "Real company questions" claim | /mock-interview-preparation, home FAQ schema | Misleading | Align with the body text | XS |
| 5 | FAQ answers not crawlable; home FAQ schema with no visible FAQ | `components/FAQSection.tsx`, 63 pages, `data/homeFaqSchema.ts` | Schema/content mismatch; AI and search miss the answers | Always render the answers (`<details>`/CSS); show the home FAQ or drop its schema | S |
| 6 | AZ-400 retirement | /azure-az-400-certification, /azure-training, /azure-az-104-certification | Selling prep for a retiring exam | Banner with the date; add the replacement certification; plan a 301 after 1 Feb 2027 | S |
| 7 | Outdated vendor facts | Lambda timeout (AWS post), ingress-nginx (K8s post, training, job support), Terraform state-lock P1, `@MockBean`, SQL EXISTS | Factual errors in "updated" posts | Apply the corrections in `03_…` and `02_…` | M |
| 8 | Raw blog paths as button labels | `pages/LandingPage.tsx:14`, 28 pages | Looks broken | Look up titles from `blogPosts` | XS |
| 9 | Closing text above lists | `pages/LandingPage.tsx:91–103`, about 17 pages | Text reads in the wrong order | Add an `outro` field | S |
| 10 | Dependency advisories | `package.json` | Known highs | Patch updates | XS |
| 11 | Tracking scripts before consent | `index.html:100–178`, privacy policy | EU/UK compliance | Load the Pixel (and optionally gtag) after consent; fix the wording | S |
| 12 | Privacy policy gaps | `/privacy-policy` | DPDP Act, UK GDPR, session data | Add legal entity, retention, grievance officer, screen-share data handling | S (owner input) |
| 13 | LinkedIn/Naukri account handling | /job-application | Breaches platform rules if staff log in as the client | State that you prepare and the client applies; no logins | XS |
| 14 | "Data stays on your screen" | /data-engineer, /ai-ml | Misleading | Say what you see, and tell clients to check their employer's policy on outside help | XS |

### P2: medium (this month)

| # | Issue | Affected | Fix | Effort |
|---|---|---|---|---|
| 15 | India-only phrases in global pages | Home meta, /training title, schema `areaServed` | Remove "in India" where the service is global; one `areaServed` value | S |
| 16 | Templated job-support blocks | 26 job-support pages | Replace the per-page time-zone section with one shared line; spend the space on stack-specific cases | M |
| 17 | Thin certification pages | 7 certification pages | Dated exam-facts table, cited to the official page | M |
| 18 | Off-topic related posts on blog pages | `pages/BlogPostPage.tsx` | Pick related posts by category or tag | S |
| 19 | Security headers | `vercel.json` | Add nosniff, Referrer-Policy, Permissions-Policy, frame-ancestors; CSP report-only | S |
| 20 | Single lockfile | repo | Keep pnpm | XS |
| 21 | Blog chunk size | `data/blogPosts*.tsx` | Per-post modules | S–M |
| 22 | Blog cover images | `public/blog/*.jpg` | WebP plus `srcset` | S |
| 23 | Skip-to-content link | `App.tsx` | Add `<a href="#main">` | XS |
| 24 | Nav targets | `components/Navbar.tsx` | "Java / Python" → /java-job-support and /python-job-support; "AWS / Azure" → /aws-job-support and /azure-job-support | XS |
| 25 | /services has no links to service pages | `pages/ServicesPage.tsx` | Link each card | XS |
| 26 | Overlap: /mock-interview-preparation vs /interview-preparation | Both pages | Separate intents (practice rounds vs preparation plan) and cross-link | S |
| 27 | Quote form promise | `components/QuoteForm.tsx` | Copy fix and email fallback | XS |
| 28 | Resume pages: turnaround and revisions | 4 resume pages | State turnaround and revision count | XS (owner input) |
| 29 | "2026" in blog titles | 14 posts | Plan a January refresh to "2027", but only where content is really updated | S |

### P3: low

| # | Issue | Fix | Effort |
|---|---|---|---|
| 30 | Heading-level skips on 5 pages | Use H2 before H3 | XS |
| 31 | 3 meta descriptions out of range; /privacy-policy title 29 chars | Adjust | XS |
| 32 | Redirecting external links (7) | Update to final URLs | XS |
| 33 | Templated blog alt text | Describe the image or use `alt=""` | XS |
| 34 | Logo blocks Ctrl/Cmd-click | Only intercept plain clicks | XS |
| 35 | Dead Docker, nginx and metadata files | Delete or document | XS |
| 36 | Grammar items ("a AWS" and others) | See `03_…` §8 tables | S |

---

## What was verified vs. what is a recommendation

- **Verified directly:**
  - live vs source match;
  - status codes, redirects, titles, descriptions, canonicals, headings and schema validity for all 89 URLs;
  - internal and external links;
  - mobile overflow, console errors and images at 3 widths;
  - nav, theme and form behaviour;
  - consent behaviour (scripts, pings and cookies);
  - Lighthouse scores;
  - `npm audit` and `tsc`;
  - the FAQ rendering defect;
  - the raw-path labels;
  - the Eric testimonial and photo;
  - the Lambda 30-minute timeout and the AZ-400 retirement (official sources).
- **Verified by reviewers against cited sources:** the other technical and vendor facts in `02_…` and `03_…`, each with its source URL.
- **Recommendations (not defects):** everything marked SUGGESTION, the benchmarking gaps and the content gap list.
