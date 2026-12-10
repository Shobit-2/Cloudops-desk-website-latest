# B. Page-by-page audit (68 pages)

Audit date: 10 Dec 2026. Every page's visible text, metadata, headings, CTAs and links were read in full from the built HTML, which is identical to the live site. Findings marked **VERIFIED** were checked against the page text and, for technical or vendor facts, against the official source cited. Findings marked **SUGGESTION** are improvements, not defects. Severity: P0 critical · P1 high · P2 medium · P3 low.

Contents:
1. Core and service pages (26, including /careers)
2. Job-support landing pages (19)
3. Training, certification, interview and resume landing pages (24)

---

## Part 1: Content audit: core pages (cloudopsdesk.in)

Source: rendered HTML in `dist/*.html`, plus `pages/*.tsx`, `components/*.tsx`, `App.tsx` and `index.html` in `/Users/gkmit/code/practice/Cloudops-desk-website-latest`. FAQ answers were read from each page's FAQPage JSON-LD, because the accordion answers are not in the prerendered DOM.

Checks that passed on every page, so they get no rows below:
- Each page has exactly one H1.
- Every title is 60 characters or fewer.
- Every internal link in these pages resolves to a built page.

Severity: P0 critical, P1 high, P2 medium, P3 low.
VERIFIED means confirmed in the code or the rendered text. SUGGESTION means a judgement call or something to check outside the repo.

---

## / (home)

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| FAQPage schema with no visible FAQ | `App.tsx` passes `schema={homeFaqSchema}` (5 Q&As), but `Home` renders only Hero, CareerServices, Expertise, Engagement and QuoteForm. No FAQ appears on the page. | P1 | VERIFIED | Render a visible FAQ on the home page using these Q&As, or remove `homeFaqSchema`. Google's structured-data policy requires marked-up content to be visible. |
| Package promises placement, which other pages deny | Corporate Training package: "Placement Assistance". /services: "We do not promise placement." /ethics: "Promise placements… we don't". | P1 | VERIFIED | Remove "Placement Assistance" or replace it with "Interview & resume prep after training". |
| "No corporate contracts" sits above a corporate package | "Flexible support packages built for individuals. No corporate contracts — just real help…" The third card is "Corporate Training". | P2 | VERIFIED | Drop "No corporate contracts", or move Corporate Training out of this individual-packages block. |
| Internal jargon shown to visitors | Hero badge "B2C Focus / Individual Support". Section label "B2C Career Services". | P2 | VERIFIED | Replace with plain wording such as "For individual professionals", or remove. |
| Fake code-file label in the hero | "career-roadmap.tsx" appears as visible text above the service cards. | P3 | VERIFIED | Remove it, or use a label a visitor understands. |
| Outcome promise in H1 | "Land Your Dream Tech Role. Fast." The site says elsewhere "We do not promise jobs". | P2 | SUGGESTION | Use something like "Get unstuck at work, get ready for interviews", which matches what the site actually delivers. |
| "Always on standby" claim vs shift-based reality | "Your expert, always on standby." Elsewhere: "we will tell you honestly how soon an engineer can join". | P2 | VERIFIED | Say "Help in IST, US and UK shifts". |
| Unverifiable claim | "Mock interviews with engineers who run real hiring rounds"; "a niche few providers cover well" (SAP/Oracle EPM). | P3 | SUGGESTION | Soften to "engineers who interview candidates in their own jobs", and drop the "few providers" comparison. |
| No social proof on the home page | `Testimonials` and `Mentorship` are lazy-imported in `App.tsx` but never rendered. The home page has no reviews and no mentorship section. | P2 | VERIFIED | Add 2–3 testimonial cards with a link to /testimonials, and the confirmed mentorship block (1–3 h sessions, Mon–Fri, 1:1 or group). Otherwise delete the dead imports. |
| India-only meta while targeting a global audience | Meta: "…for DevOps, Cloud, Data & AI pros in India." Schema `areaServed` lists IN, US, UK and CA, and pages talk about US/UK shifts. | P2 | VERIFIED | Use "…for IT professionals in India, the US and UK", or drop the geography. |
| Card links point to differently named anchors | "Interview Prep" links to `/services#interview-support`, while /interview-support is a separate service (Interview Day Prep). "Corporate Training" links to `#corporate-training`, a section titled "Training & Career Switch". | P3 | VERIFIED | Rename the anchors to `#interview-preparation` and `#training`, or link the cards straight to /interview-preparation, /corporate-training and so on. |
| Quote form misses some services | Dropdown: Corporate Training, Interview Preparation, On-Job Support, Profile Marketing, Career Switch & Growth Training, Interview Day Prep, Certification Preparation. Mock Interview, Resume-only, Assignment Support and Mentorship are missing. | P3 | VERIFIED | Add the missing options, or add "Other". |
| Nav labels don't match their targets | Nav "Java / Python Job Support" goes to /full-stack-job-support, although /java-job-support and /python-job-support exist. "AWS / Azure Job Support" goes to /cloud-job-support, although /aws-job-support and /azure-job-support exist. "Profile Marketing" and "Job Application" both go to /job-application. | P2 | VERIFIED | Point each label at its own page and remove the duplicate entry. |

## /services

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Wording reads like covert proxy work | "pairs you with an experienced engineer who works **behind the scenes** — helping you … write clean code, and deliver on your tasks." | P1 | VERIFIED | Replace with "guides you over screen share while you do the work", and link /ethics. |
| Availability claims contradict every other page | "Real-Time Task Support: **Round-the-clock availability**…"; "'Panic Button' Emergency Line: **Instant access** to a senior engineer". Elsewhere: "we will tell you honestly how soon an engineer can join". | P1 | VERIFIED | Remove "round-the-clock", "instant" and "Panic Button". Say "urgent requests by WhatsApp; we confirm how soon an engineer can join". |
| Applying and outreach on the client's behalf | "with your approval, apply to roles…"; "We send 20-30 targeted applications a week… with tailored cover letters"; "Direct outreach to hiring managers and recruiters". | P1 | VERIFIED | State whose account sends the applications. If staff log in to the client's LinkedIn or Naukri, that breaks those platforms' rules on account sharing. Offer "we shortlist roles and draft messages; you send them". The /job-application page does not mention "20-30 a week". Align the two pages or drop the figure. |
| Service hub doesn't link to its own service pages | The four H2 sections link only to /contact through "Get Started". There are no body links to /job-support, /resume-linkedin-optimization, /mock-interview-preparation, /interview-preparation, /job-application or /corporate-training. | P1 | VERIFIED | Add a "Learn more" link in each section to the matching landing page. |
| Meta promises services the page doesn't cover | Meta: "…certification guidance & corporate training." The page has no Certification Guidance, Assignment Support or Mentorship section, and Corporate Training appears only inside "Training & Career Switch". | P2 | VERIFIED | Add short sections with links for Certification Guidance, Assignment Support, Corporate Training and Mentorship, or trim the meta. |
| Heading skip | Each H2 is followed directly by H4 items ("ATS-Optimized Resume Writing", etc.), with no H3. | P3 | VERIFIED | Make the feature items H3. |
| Training outcome promise | "take you from beginner to interview-ready in 10-12 weeks". | P2 | SUGGESTION | Use "typical programmes run 10–12 weeks". |
| AI-sounding filler | "In today's hyper-competitive tech job market… we engineer your entire professional brand… we handle it all"; "position yourself as a thought leader"; "a senior mentor on speed dial". | P3 | VERIFIED | Cut it. Keep the concrete deliverables. |
| Non-IT scope contradicts the "IT engineers" positioning | FAQ: resumes "available for professionals in all domains — IT, marketing, finance, operations, HR". /resume-linkedin-optimization meta: "Written by IT engineers and recruiters". | P2 | VERIFIED | Pick one position. If non-IT is offered, say who writes those resumes. Otherwise remove non-IT from the FAQs on /services, /about, /resume-linkedin-optimization and in `homeFaqSchema`. |
| Pricing wording invites cheating-intent buyers | FAQ: "project-based pricing for resumes **and assignments**". | P2 | VERIFIED | Say "per-session pricing for assignment guidance and review". |
| "Senior" overused and unverifiable | 4 uses of "senior engineer/mentor". Other pages say "working engineers". | P3 | SUGGESTION | Standardise on "working engineers" (the confirmed fact is trainers with 8+ years). |

## /about

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Measures success by the client's employer tickets | "We judge our work by what you achieve: **tickets closed**, interviews cleared, certifications passed." | P1 | VERIFIED | Say "tasks you delivered yourself" or "skills you can use without us". "Tickets closed" reads as though CloudOpsDesk closes the employer's tickets. |
| Promised link is missing | "Read real client stories on our testimonials page." The text has no link (AboutPage.tsx line 118). | P2 | VERIFIED | Link "testimonials page" to /testimonials. |
| Same stat block shown twice | The "50+ / 1-on-1 / IST·US·UK / Free" block appears twice: once under the intro and again (with "12hrs" and "NDA" added) after Our Mission. | P2 | VERIFIED | Keep one block. |
| Country list differs on every page | Global Reach: "India, US, Canada, UK, and the Middle East". Who We Help: "US, UK, Canada and Australia". FAQ: adds "Singapore". | P2 | VERIFIED | Use one canonical list on all pages. Add Australia/AEST to the shift coverage, or stop naming Australian clients. |
| Team section has no people | "Founded by industry practitioners…"; "A curated network of industry practitioners". There is no founder name, no registered entity and no LinkedIn of any person. Mentor anonymity is deliberate, but the founders are also anonymous. | P2 | SUGGESTION | Name at least the founder or legal entity, or link the company LinkedIn page here. This matters for E-E-A-T and corporate buyers. |
| Probation framing | FAQ: "employees on probation needing support". | P2 | SUGGESTION | Remove it. It reads as helping people pass probation on someone else's skill. |
| Unsupported comparative claim | FAQ: "delivers results significantly faster than passive learning"; "making geography irrelevant". | P3 | SUGGESTION | Remove "significantly faster" or back it up. |
| Mission cliché | "To democratize access to high-quality tech career support…" | P3 | SUGGESTION | Use plain language. |

## /contact

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Copy says the form is submitted; it actually opens WhatsApp | "Fill out the form below and we'll get back to you within 12 hours." `QuoteForm.tsx` only opens `wa.me` with a pre-filled message, and there is no email field. | P2 | VERIFIED | Say "Send us a WhatsApp message (the form below pre-fills it) or email us." Add an email alternative for visitors without WhatsApp, such as corporate buyers or people in regions where WhatsApp is blocked at work. |
| Gmail address undermines trust | "cloudopsdesk@gmail.com" on every page and in the schema. | P2 | SUGGESTION | Use a domain address (for example hello@cloudopsdesk.in), especially for corporate training. |
| No business identity | "Location: Remote — Worldwide". The terms say "based in India". There is no legal name or address. | P2 | SUGGESTION | Add the registered business name and city, or at least "India (remote team)". |
| Strong page otherwise | The "What to Send", time-zone and "do not send passwords" sections are clear and specific. | — | — | Keep. |

## /testimonials

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Testimonial describes covert work, and the photo identifies a US federal contractor | Eric, "Enterprise DevSecOps · Job Support": "Having CloudOpsDesk as my **'behind-the-scenes' consultant ensured every deployment was flawless**. Their technical oversight is my secret weapon…" `components/eric.jpg` shows him in front of an **"Accenture Federal Services"** sign, wearing an ID badge. | P0 | VERIFIED (text and photo) | Remove this testimonial or rewrite it with the client's consent, for example "helped me learn the stack in my first months". Use a photo without employer branding or a badge. As written, it tells readers an outside firm secretly oversaw deployments at a federal contractor. That contradicts /ethics and exposes both the client and CloudOpsDesk. |
| Generic, AI-sounding quotes | Stanley: "completely transformed my professional presence… optimized my entire workflow to attract high-tier opportunities. Game changer." Mary: "Simply the best in the business." Honorine: "Their corporate training is unmatched… zero hesitation." | P1 | SUGGESTION | Use specific, verifiable details: what the client was stuck on, what they did, and the outcome. Get written approval for each quote. |
| Vague identities | 4 of 6 entries are first name only ("Stanley", "Mary", "Honorine", "Eric") with roles like "Client Engagement", "Engineering Partner" and "DevOps Strategist". There are no dates or companies. | P2 | VERIFIED | Use the full name (where consented), real job title and a date. The LinkedIn URLs help; keep them. |
| One photo may not be a genuine personal photo | `honorine.jpeg` is a 736×1261 polished studio portrait. 736 px wide is a typical Pinterest save size, and the format differs from the other square LinkedIn-style photos. The other five look like genuine personal photos. | P2 | SUGGESTION | Confirm Honorine supplied this photo. If not, use initials. |
| Service label uses a retired name | Mary: "Interview Support". The service is now called "Interview Day Prep", and "interview support" is the search term for proxy interviews. | P2 | VERIFIED | Relabel to "Interview Preparation" or "Interview Day Prep". |
| H1 to H3 skip | The carousel name (H3 "Samson Muriithi") appears before the H2 "All Client Reviews". | P3 | VERIFIED | Make the carousel names non-heading text or H2. |
| Meta oversells | "Read real reviews…" There are only 6 reviews, with no third-party platform such as Google or Trustpilot. | P3 | SUGGESTION | Link a Google Business or Trustpilot profile when one exists. |

## /blog (listing)

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Intro promises topics that don't exist | "DevOps tips, **freelancing strategies**, career advice…" Meta: "…**job market trends**". No listed post covers freelancing or market trends. | P2 | VERIFIED | Describe what is actually there: interview question guides, troubleshooting tutorials and career guides. |
| Meta too short | 131 characters. | P3 | VERIFIED | Extend to 140–160 and name the real topics, for example "DevOps, AWS, Kubernetes, Terraform interview questions and troubleshooting guides". |
| Generic H1 | "Insights & Knowledge Hub". | P3 | SUGGESTION | Use "IT Interview Questions, Troubleshooting Guides and Career Tips". |
| No author or expertise signal on the listing | Cards show only date and read time. | P3 | SUGGESTION | Add "Reviewed by a CloudOpsDesk engineer (8+ yrs)" or a team byline. |

## /privacy-policy

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Screen-share data is not covered | The policy covers only enquiry data. The core service has engineers viewing clients' work screens, which can include employer code, logs and third-party personal data. | P1 | VERIFIED | Add a section saying what engineers may see during sessions, that it is not recorded or stored (unless that is untrue), how session recordings work (the mock-interview FAQ offers recordings), and the retention period. |
| No controller or legal details | There is no legal entity name or address, no retention periods, no legal basis, and no grievance officer or contact under India's DPDP Act 2023. UK and EU visitors get no GDPR rights statement. | P1 | SUGGESTION | Add the entity name and address, retention periods, rights (access, correction, erasure), a DPDP grievance contact and response time, and a UK GDPR section because UK clients are targeted. |
| "Meta Pixel sends nothing" when declined is slightly overstated | `index.html` still injects `connect.facebook.net/en_US/fbevents.js` for every visitor. Events are revoked, but loading the script sends the visitor's IP address and user agent to Meta. | P2 | VERIFIED | Load fbevents.js only after consent, or change the wording to "the Meta Pixel script loads but sends no events". |
| Lead events not described | `trackLead` sends `generate_lead` and Meta `Lead`/`Contact` events, including service, page path and link text, on WhatsApp, mailto and form clicks. | P3 | VERIFIED | Add: "When you click WhatsApp or email links we record that a contact was started (no message content)." |
| Third-party asset hosts not listed | The home page loads logos from cdn.jsdelivr.net, upload.wikimedia.org and jmeter.apache.org. | P3 | VERIFIED | Self-host the logos, which also helps performance, or list these hosts under "Services we rely on". |

## /terms

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Missing standard clauses | There is no governing law or jurisdiction, no limitation of liability (important when guiding production changes), no dispute process and no legal entity. | P1 | SUGGESTION | Add governing law (India, city courts), a liability cap, a disclaimer for production changes the client makes, and the entity name. |
| Vague IP clause | "Intellectual property… remains with the respective parties as agreed." | P2 | VERIFIED | State plainly that the client and their employer own the client's work, and that CloudOpsDesk keeps its training materials. |
| No client duty about employer rules | The terms say "Do not share information your employer forbids", but not "you are responsible for confirming your employment contract permits outside help". | P2 | SUGGESTION | Add that sentence. /ethics already says it; the terms should too. |

## /ethics

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Strong page, but contradicted elsewhere | "Do 'proxy' job support… we don't." It conflicts with /services "works behind the scenes", the Eric testimonial, and the careers roles "build… cloud architectures for our international clients". | P1 | VERIFIED | Fix the contradicting pages (listed in Cross-page issues). |
| Not linked from the highest-risk pages | The "How we work… Read our ethics" block is missing on /qa-job-support, /assignment-support, /interview-support and /services. Only the footer link exists there. | P2 | VERIFIED | Add the same "How we work" block to those pages. |

## /careers (noindex)

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Job ads describe consulting, not career services | "help us grow and deliver great products to our clients"; "Help build and manage scalable cloud architectures for our international clients". CloudOpsDesk sells coaching, so this implies staff build client infrastructure. | P1 | VERIFIED | Rewrite the roles to match the business (job-support engineer or mentor, career coach, trainer), or remove the page. It is noindex but linked from every footer. |
| Hybrid with no office | "Remote / Hybrid" — no office location anywhere on the site. | P3 | VERIFIED | Say "Remote", or name the city. |
| Heading skip | H1 goes straight to H3 for the job titles. | P3 | VERIFIED | Make the job titles H2. |
| Meta short | 126 characters. Irrelevant while the page is noindex. | P3 | VERIFIED | — |

## /job-support

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Employer-confidentiality risk is built into the service | "First session: you walk the engineer through your project setup on a screen share". FAQ: "We sign NDAs and do not share your… company information". The client's NDA with CloudOpsDesk does not bind the employer, and showing employer code or systems to a third party often breaches employment contracts. | P1 | SUGGESTION | Put the employer check up front: "Check your contract allows outside help; reproduce issues in a sandbox where possible." /ethics already says this; move it into the hero or first section. |
| Fear-based, cover-for-me framing | "Fear of job loss due to inability to deliver on daily tasks?"; FAQ: "employees on probation wanting to make a strong impression". | P1 | VERIFIED | Reframe around learning: "New stack, tight deadline? Get guided while you learn." Drop "probation". |
| Overclaim | "100% Confidential"; "NDA signed, your details stay private". Communications run through Gmail and WhatsApp. | P2 | SUGGESTION | Use "Confidential: NDA on request; we never ask for credentials." |
| "Affordable" with no prices | "Affordable Pricing — Flexible monthly plans". No figures are published. | P3 | SUGGESTION | Use "Hourly, weekly or monthly plans; quotes in INR/USD/GBP". |
| Mixed seniority claims | H1 intro: "from **senior engineers**". Card: "Engineers who use these tools on real projects". Other pages say "working engineers". | P3 | VERIFIED | Standardise on "working engineers (trainers 8+ yrs)". |
| Emoji icons in domain list and H3 cards | "⚙️ DevOps", "🔒 100% Confidential"… | P3 | SUGGESTION | Use SVG icons. Emoji render inconsistently and look templated. |
| Good, specific sections | "How to Choose the Right Job Support Plan" and "What the First Week… Looks Like" are concrete and useful. | — | — | Keep. Copy this pattern elsewhere. |

## /devops-job-support

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Possibly outdated Helm flag | "adding `--atomic` and a sensible timeout to the upgrade step". Helm 4 (Nov 2025) deprecates `--atomic` in favour of `--rollback-on-failure`. | P3 | SUGGESTION | Use "`--atomic` (Helm 3) / `--rollback-on-failure` (Helm 4)". |
| India-only title | "DevOps Job Support India \| Real-Time Help \| CloudOpsDesk", while the body targets US, UK and Australian clients. | P2 | SUGGESTION | Drop "India" from the title, or make a deliberate keyword decision for each page. |
| Australian clients named but no Australian shift | "Contract engineers working remotely for US, UK or Australian clients". Shifts offered are IST, US and UK only. | P2 | VERIFIED | Add AEST coverage, or remove "Australian". |
| AI-ish filler | "can be the difference between success and struggle"; FAQ "Absolutely. Production incident resolution is one of our core strengths." | P3 | VERIFIED | Cut it. |
| FAQ says "implement fixes" | "Our experts help you diagnose issues, implement fixes, and conduct root cause analysis." | P2 | VERIFIED | Say "help you diagnose and apply fixes yourself". |
| Technical content is accurate | Jenkins, Terraform lock, Pending/CrashLoopBackOff, Helm "another operation", ArgoCD and the time-zone maths (US morning = IST evening, UK morning = IST afternoon) are all correct. | — | — | Keep. |

## /aws-job-support

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Unverifiable certification claim | "Our **certified AWS architects**…"; "AWS certified solution architects". Not supported anywhere and not among the confirmed facts. Wrong product name ("solution" should be "Solutions"). | P1 | SUGGESTION | Remove it, or state "engineers holding AWS certifications such as Solutions Architect Associate", only if true. |
| Doing the client's deliverables | FAQ: "We also help **prepare architecture documentation for stakeholder review**"; "help you… pass security audits". | P1 | VERIFIED | Say "review the architecture documents you write". Drop "pass security audits". |
| Title wording | "AWS Job Support India \| Cloud Support — CloudOpsDesk". "Cloud Support" is easily confused with AWS's own Support plans. | P3 | SUGGESTION | Use "AWS Job Support: IAM, VPC, EKS Help \| CloudOpsDesk". |
| Technical content is accurate | NAT in private subnet, SCP vs identity policy, UPDATE_ROLLBACK_FAILED with skip-resources, EKS access entries. | — | — | Keep. |
| Cert abbreviation ambiguity | "AWS SAA, SAP, DVA" — "SAP" clashes with the SAP ERP service the site also sells. | P3 | VERIFIED | Write "Solutions Architect Professional". |

## /cloud-job-support

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Outdated product name | Azure card: "AKS, Functions, ARM, VNet, SQL, **AD**, DevOps". Azure AD was renamed Microsoft Entra ID in 2023. | P2 | VERIFIED | Change to "Entra ID". |
| Outdated product name | FAQ: "Cloud Functions". Renamed Cloud Run functions in 2024. | P3 | VERIFIED | Use "Cloud Run functions". |
| Implies CloudOpsDesk executes | "Cloud migration planning **& execution**"; FAQ: "preparing architecture documentation and diagrams for stakeholder presentations". | P1 | VERIFIED | Say "migration planning and guidance while you execute"; "review the documents you prepare". |
| Compliance overreach | FAQ: "compliance frameworks (SOC 2, HIPAA, PCI DSS), security auditing". Screen-sharing HIPAA or PCI environments with an outsider is itself a compliance problem. | P1 | SUGGESTION | Remove the named frameworks, or add "concepts only; never share regulated data on screen". |
| Heading skip | H1 goes straight to H3 for the "AWS", "Azure" and "GCP" cards. | P3 | VERIFIED | Add an H2 ("Platforms we cover") or make the cards non-headings. |
| Strong differentiator | The "Where to Look First on Each Cloud" table is accurate and useful. | — | — | Keep. Consider moving it higher on the page. |

## /full-stack-job-support

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| FAQ contradicts the "you write the code" rule | FAQ: "guides you through the solution in real-time — **writing code together**". Body: "You always write and commit the code yourself". | P1 | VERIFIED | Change the FAQ to "you write the code while the engineer explains and reviews". |
| Impress-your-lead framing | FAQ: "PR descriptions that **impress your tech lead**"; "deliver steadily during your **probation period**". | P2 | VERIFIED | Say "clear PR descriptions". Drop "probation". |
| Unsupported claims | "Our experts have extensive experience with both greenfield and brownfield projects"; "This holistic approach ensures you are equipped to handle any task your team throws at you." | P3 | SUGGESTION | Cut, or make it specific. |
| Meta, title and H1 disagree on scope | Title "React, Node & Java Help"; H1 "Full Stack Developer Job Support India"; the body lists .NET, Vue and Angular too. | P3 | SUGGESTION | Remove "India" from the H1. |

## /data-engineer-job-support

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Misleading privacy statement | "**Data stays on your screen**, and we never ask for database passwords". Data shown on a shared screen is seen by the engineer. | P1 | VERIFIED | Say "Use masked or sample data; we don't copy or store what you show us." |
| India-only meta and H2 | Meta: "from senior data engineers in India". H2: "The Growing Demand for Data Engineers in India" (generic and unsourced). | P2 | VERIFIED | Remove "in India" from the meta. Replace the H2 with something useful, such as "What data engineers get stuck on". |
| Repeated "core strength" claim | FAQ: "pipeline debugging and performance optimization are **our core strengths**". The same claim appears on the DevOps, AWS, interview-prep and resume pages. | P3 | VERIFIED | Cut. |
| Technical content is accurate | Skew/salting, AQE, Delta ConcurrentAppendException, dbt unique_key duplicates. Time maths: US 8 am ET = IST evening, correct. | — | — | Keep. |

## /ai-ml-job-support

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Possibly stale tool | FAQ: "model serving (**TorchServe**, TF Serving, FastAPI)". TorchServe is no longer actively maintained (2025). | P3 | SUGGESTION | Replace with vLLM, Triton or BentoML. |
| Same privacy misstatement | "You keep any confidential data on your own screen." | P2 | VERIFIED | Same fix as /data-engineer-job-support. |
| Strong, current page | MLflow aliases replacing stages, GPU device plugin, KV-cache sizing and RAG eval are accurate and current. | — | — | Keep. |

## /qa-job-support

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Missing the ethics block every other job-support page has | No "How we work… Read our ethics" section (present on /job-support, devops, aws, cloud, full-stack, data and ai-ml). | P2 | VERIFIED | Add it. |
| Seniority claim | Meta: "with a **senior SDET**"; intro: "Our senior QA engineers". | P3 | SUGGESTION | Use "working SDETs". |
| Generic intro section | "QA Automation: Essential for Modern Software Delivery… The demand for skilled QA automation engineers continues to grow…" | P3 | VERIFIED | Cut or shorten. The page's specific sections carry the value. |
| Technical content is accurate | ThreadLocal WebDriver, Playwright strict mode, JMeter correlation. | — | — | Keep. |

## /resume-linkedin-optimization

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Duplicate badge | "ATS-Friendly Format · First Draft in 3 Working Days · ATS Optimized". | P3 | VERIFIED | Replace one ATS badge with "2 revision rounds". |
| ATS myth and "keyword density" | "many resumes are filtered out by software before a human sees them"; FAQ: "keyword density… that score well in the ATS scans most large companies use". Most ATSs don't auto-score or auto-reject on keyword density; rejections come mostly from knockout questions and recruiter searches. | P2 | SUGGESTION | Say "ATS software parses your resume and recruiters search it by keyword; clean parsing and the right terms help you show up". Drop "keyword density". |
| Unverifiable author claim | Meta: "Written by IT engineers **and recruiters**." The body says "Our IT-focused writers". | P2 | SUGGESTION | Keep "recruiters" only if true, and use the same wording in meta and body. |
| Gaming wording | "Skills endorsement strategy"; "Experience section with SEO keywords"; "to get you noticed by **top recruiters**". | P3 | SUGGESTION | Use "skills that match target roles"; drop "top". |
| Non-IT contradicts IT positioning | Card "All Domains Covered: …Non-IT"; FAQ "marketing, finance, operations, HR". | P2 | VERIFIED | See /services. |
| Inconsistent "achievement metrics" | It says resumes include "achievement metrics", but none of the four before/after examples has a number. That is honest, but it mismatches the "Quantifiable achievement formatting" bullet. | P3 | VERIFIED | Add one example with an honest number, or reword the bullet as "impact-focused bullets". |
| Specialty claim repeated | FAQ: "We specialize in career transition resumes". /interview-preparation: "Domain transitions are our specialty". | P3 | VERIFIED | Cut. |

## /mock-interview-preparation

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Self-contradiction on "real company questions" | Intro: "Realistic simulations with **real company questions**"; list: "Technical round simulations with real questions". Body: "typical of each field, **not copies of any company's papers**". FAQ: "realistic questions of the kind asked". | P1 | VERIFIED | Remove "real company questions" everywhere, including `homeFaqSchema` ("realistic interview simulations with real company questions"). It implies leaked interview content. |
| Cliché opener shared with another page | "Crack your dream tech job with our expert-led…". /interview-preparation opens with "Crack your dream tech job with our expert interview preparation services". | P2 | VERIFIED | Write a distinct opener for each page. |
| Inflated outcome | "simulated interview practice **dramatically improves** your performance". | P3 | SUGGESTION | Use "helps". |
| Inconsistent deliverable name | Badge "Written Feedback Report"; list "Detailed scorecard & feedback"; How It Works "detailed feedback report". | P3 | VERIFIED | Pick one: "written scorecard". |
| Search-intent overlap | See Cross-page issues. | P1 | VERIFIED | — |

## /interview-preparation

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Cannibalises /mock-interview-preparation | Both pages list the same round types (technical screening, system design, DSA, behavioural/STAR, project deep dive), and both offer mock interviews with written feedback. The FAQ admits "Our preparation packages often include mock interviews". | P1 | VERIFIED | Make this page the programme (study plan, 2–4 week plan, project story, negotiation) and the mock page the single-session product. Remove the duplicated round lists from one of them and cross-link with one sentence. |
| Odd grouping | H3 "HR & Culture Fit: **Salary negotiation**, motivation…" | P3 | VERIFIED | Move salary negotiation to its own line ("Offer stage"). |
| "Specialty" overclaim | FAQ: "Domain transitions are our specialty." | P3 | VERIFIED | Cut. |
| Intensive promise | FAQ: "intensive preparation programs that can be completed in 5-7 days". It is not described anywhere else. | P3 | VERIFIED | Describe it on the page, or remove it. |

## /interview-support

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| URL keyword attracts proxy-interview searches | The slug `/interview-support` and the old label "Interview Support" (still on the Mary testimonial). In the Indian market "interview support" usually means proxy or live-assisted interviews. Title and H1 now say "Interview Day Prep", which is good. | P1 | SUGGESTION | 301-redirect to `/interview-day-prep` and update internal links and the testimonial label. Expect and accept some lost proxy-seeking traffic. |
| Between-round debriefs may breach candidate rules | "In multi-round loops, call us after each round. We go over **what was asked**…" (20–30 min). Many employers' assessment terms forbid sharing questions, and virtual on-site breaks are often shorter than 20 minutes. | P1 | SUGGESTION | Add: "Only where the employer's rules allow; we never discuss live assessment content." Consider limiting debriefs to multi-day loops. |
| Missing the standard ethics block | It has its own "What we don't do" section (good) but not the standard /ethics link. It links /blog/what-is-it-job-support instead. | P3 | VERIFIED | Also link /ethics. |
| Good page | Clear hero and a strong "The interview itself is all you." | — | — | Keep. |

## /job-application

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Implies operating the client's accounts | "Your accounts. Tell us how you want profile changes and applications handled"; "Weekly progress report on profile views & calls"; "LinkedIn, Indeed, Glassdoor profile boost". View counts are visible only inside the client's account. LinkedIn's User Agreement forbids sharing accounts. | P1 | VERIFIED | State plainly: "You stay logged in; we draft and you post/send; you share a screenshot of your stats." If staff do log in, disclose it and the risk. |
| Service has three names | H1 "Job Application"; nav "Profile Marketing" and "Job Application" (both to this URL); footer "Job Application Support"; on-page H2 "How Our Profile Marketing Works"; testimonial "Profile Marketing". | P2 | VERIFIED | Pick one name (for example "Job Search & Profile Marketing") and use it everywhere. Change the H1 from the bare "Job Application". |
| Overclaims | "Direct connection with hiring managers"; "Most IT professionals waste months… getting zero callbacks. The problem is not your skills — it is your visibility." | P2 | SUGGESTION | Use "Outreach to relevant recruiters". Drop the "not your skills" claim, which contradicts the page's own "Honest Expectations" section. |
| Unclear platform claim | "Glassdoor profile boost". Glassdoor has little recruiter-searchable candidate-profile functionality. | P3 | SUGGESTION | Remove Glassdoor, or say what is actually done there. |
| Spelling mixed on one page | "Profile Optimisation" / "Optimisation" alongside "optimized", "optimize". | P3 | VERIFIED | Pick one spelling site-wide. US spelling dominates. |
| Good page | "Honest Expectations" and "What You Stay in Control Of" are strong. | — | — | Keep. |

## /certification-guidance

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Possibly retired exam name | AWS card: "SA, Developer, **SysOps**, DevOps Pro". AWS replaced SysOps Administrator Associate with CloudOps Engineer – Associate (2025). | P2 | SUGGESTION | Check against aws.amazon.com/certification and update. |
| "All Certifications Covered" list is inconsistent | The list omits AWS Solutions Architect **Associate**, which the page recommends first, and adds "Scrum Master, PMP", which is outside the stated tech scope. | P2 | VERIFIED | Rename the heading "Certifications we prepare for", add SAA, and remove PMP/Scrum unless there is a coach for them. |
| Unverifiable claim | "Doubt clearing sessions with **certified experts**". | P2 | SUGGESTION | Use "working engineers" ("doubt clearing" is Indian English; use "Q&A sessions" for a global audience). |
| Materials promise | FAQ: "complete curated resource package including **our study guides, practice exams**… You do not need to purchase any additional materials." | P2 | SUGGESTION | Make sure the practice exams are original, not dumps. Soften "do not need to purchase" because labs may need a paid cloud account. |
| Heading skip | H1 goes straight to H3 for the "AWS", "Azure", "GCP" and "K8s & Terraform" cards. | P3 | VERIFIED | Add an H2. |
| Accurate | The AZ-400 prerequisite and partner-status statements are correct, and the "check the official page" advice is good. | — | — | Keep. |

## /assignment-support

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| CTA wording matches academic-cheating intent | H2 "⚡ Urgent Assignment?"; button "🆘 **Get Urgent Assignment Help — WhatsApp Now**"; pre-filled "I have an urgent assignment and need guidance"; "Have a deadline tonight or tomorrow?" | P1 | VERIFIED | Rename to "Take-home review before your deadline". Remove 🆘 and "urgent assignment help". Pre-fill "I have a take-home task from [company], due [date]". |
| No advice to check the employer's rules | Many take-homes say "complete independently". The page offers design discussions and debugging during the task, but never says to check the brief's rules. | P1 | SUGGESTION | Add: "If the brief forbids outside help, we only do a post-submission review and follow-up practice." |
| Missing ethics block | No "How we work… /ethics" section. | P2 | VERIFIED | Add it. |
| Cliché | "standard part of the hiring process at top tech companies… an impressive submission can fast-track you to the offer". | P3 | SUGGESTION | Tone it down. |
| Good page | The "Your Work, Your Submission" section and the FAQ "Will you write the assignment for me? No." are clear. | — | — | Keep. |

## /corporate-training

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Scope differs from home and services | H1 "DevOps, DevSecOps & Cloud" only. Home package: "All Tech Domains Covered… Placement Assistance". Home FAQ schema: "DevOps, Cloud, Full Stack, Data Engineering, and AI/ML". | P2 | VERIFIED | Decide the corporate scope and align the H1, the home card and the schema. |
| Delivery-mode contradiction | "Flexible scheduling (online)". FAQ: "On-site training is available in major Indian cities". | P2 | VERIFIED | Say "Online, or on-site in [cities]". |
| Unrealistic at stated scale | "teams as small as 3 and as large as 50 per batch… Each batch gets a dedicated trainer" plus "Zero slides — 100% terminal & console work". | P2 | SUGGESTION | Cap hands-on batches (for example 20) or add lab assistants. |
| Unverifiable popularity claim | FAQ: "Most popular options are the 4-week DevOps program…" | P3 | SUGGESTION | Use "Common formats are…". |
| Lab-cost ambiguity | "Real cloud environments, not sandboxed simulators". It doesn't say who pays the cloud bill. | P3 | SUGGESTION | State it: our accounts, or yours. |
| B2C CTA on a B2B page | The only CTAs are WhatsApp and a Gmail address ("Start Your Transformation" form). There is no "request a proposal" path and no corporate email. | P2 | VERIFIED | Add "Request a training proposal", with email and a short brief form (team size, stack, dates). |
| Indian English for a global B2B audience | "Post-training support & doubt clearing"; "reach out with doubts". | P3 | VERIFIED | Use "questions". |
| Missing H2 for the module list | The H2 "Our Training Approach" contains both the approach H3s and the curriculum H3s (DevOps & SRE, DevSecOps…). | P3 | VERIFIED | Add an H2 "What we teach". |

---

## Cross-page issues

### 1. Proxy-work signals contradict /ethics (P0/P1, VERIFIED)
The /ethics page is good, but several pages undercut it:
- Testimonial (Eric): "'behind-the-scenes' consultant ensured every deployment was flawless… technical oversight is my secret weapon". The photo shows an Accenture Federal Services sign and an ID badge. **P0.**
- /services: "an experienced engineer who works behind the scenes… write clean code, and deliver on your tasks".
- /services: "Round-the-clock availability", "'Panic Button' Emergency Line… Instant access".
- /about: "tickets closed".
- /careers: "build and manage scalable cloud architectures for our international clients".
- /full-stack FAQ: "writing code together"; /aws and /cloud FAQs: "prepare architecture documentation… for stakeholder review"; /cloud: "migration… execution".
- /job-support and /about FAQs: "employees on probation"; "Fear of job loss".
- /about: "Indians working remotely for clients in the US, UK…" combined with job support. This is the standard pitch of proxy providers.
- The /interview-support slug and the "Interview Support" testimonial label.
- /assignment-support: "🆘 Get Urgent Assignment Help".

Fix all of these together. One contradicting line is enough for a reader, a payment processor or an ad reviewer (Meta Pixel ads are running) to classify the business as proxy support.

### 2. Employer confidentiality (P1, SUGGESTION)
Every job-support page has the client screen-share employer systems and code. "Data stays on your screen" (data-engineer) and "keep any confidential data on your own screen" (ai-ml) are misleading, because the engineer sees whatever is shared. The privacy policy doesn't cover this data at all. Fix:
- Add one consistent sentence to every job-support hero: "Check that your contract allows outside help. Mask data or use a sandbox."
- Add a privacy section on session data.

### 3. Duplicate or cannibalising pages (P1, VERIFIED)
- **/mock-interview-preparation vs /interview-preparation**: same round lists, same STAR, system design and DSA coverage, the same "Crack your dream tech job" opener, and both offer mocks with written feedback. Word-level overlap is low (about 9% of 6-word phrases), but the search intent is identical. Make mock = single session or product and prep = multi-week programme, and remove the repeated lists.
- **/interview-support** overlaps with both. Its distinct angle (same-day) is good; keep it narrow.
- **/job-support vs /devops-job-support vs /cloud-job-support vs /aws-job-support**: the text is different (4–6% overlap), but every page uses the same template: hero, "Problems We Help You Solve", "A Typical Session" (6 steps), "Support across IST, US and UK shifts", "Who This Is For", FAQ, "How we work". The shift section explains the same IST/UK/US overlap on 7 pages. /cloud and /aws compete for "AWS job support". Fix:
  - Write the shift explanation once (on /job-support or /contact) and link to it.
  - Keep /cloud about multi-cloud.
  - Have /aws link to /cloud only for multi-cloud work.
- **/services vs home**: same four service blocks with the same taglines ("Get noticed before you even apply.", "Your expert, always on standby.", "Upskill. Switch. Grow.", "Walk in confident and prepared."). Give /services the detail and links, and keep the home page as a summary.
- **Nav duplicates**: "Profile Marketing" and "Job Application" go to the same URL. "Java / Python Job Support" goes to /full-stack while /java-job-support and /python-job-support exist. "AWS / Azure Job Support" goes to /cloud while /aws-job-support and /azure-job-support exist.

### 4. Inconsistent facts (VERIFIED)

| Fact | Variants |
|---|---|
| Who delivers | "senior engineers" (/job-support, /devops, /data, /full-stack, /qa, /services ×4); "working engineers" (home, /about, /cloud, /ai-ml); "certified AWS architects" (/aws); "certified experts" (/certification); "IT engineers and recruiters" (/resume meta). Confirmed fact: trainers 8+ yrs. **Standardise.** (P2) |
| Availability | "Round-the-clock", "Instant access" (/services) vs "IST, US & UK shifts, weekend and urgent slots on request" (/job-support) vs "message us any time and we will tell you how quickly" (/devops). Home FAQ schema: mock interviews "including weekends". Mentorship (confirmed): Mon–Fri. (P1) |
| Countries | India, US, Canada, UK, Middle East (/about); + Australia (/about, /devops); + Singapore (/about FAQ, /job-application FAQ); schema `areaServed`: IN, US, UK, CA. There is no Australian time zone in the shift list. (P2) |
| Placement | "Placement Assistance" (home) vs "We do not promise placement" (/services, /ethics, /terms). (P1) |
| Profile marketing | "We send 20-30 targeted applications a week" (/services) vs no volume and "Tell us how you want… applications handled" (/job-application). (P2) |
| Service names | Profile Marketing / Job Application / Job Application Support; Interview Support / Interview Day Prep; On-Job Support / IT Job Support; Corporate Training / Training & Career Switch / Career Switch & Growth Training. (P2) |
| Non-IT clients | Offered in the /services, /about, /resume and home-schema FAQs, but the brand is "IT engineers". (P2) |
| Corporate scope | "DevOps, DevSecOps & Cloud" (/corporate-training) vs "All Tech Domains" (home) vs DevOps, Cloud, Full Stack, Data, AI/ML (home schema). Online-only vs on-site in Indian cities. (P2) |
| Spelling | Mixed US and UK spelling ("optimisation"/"optimization", "programmes"/"programs", "practise"/"practice") on the same pages. (P3) |
| Consistent (good) | 12-hour reply, free consultation, INR/USD/GBP quotes, resume first draft in 3 working days, first session in 1–2 working days. |

### 5. Structured data and SEO (VERIFIED)
- **FAQ answers are not in the prerendered HTML.** `FAQSection.tsx` renders an answer only when `openIndex === index`, so crawlers see the questions as buttons and the answers only in JSON-LD. Render all answers in the DOM (hide them with CSS or `<details>`). (P2)
- The home page has FAQPage schema but no visible FAQ. (P1)
- Heading skips: /services (H2→H4), /about (H2→H4), /cloud and /certification (H1→H3), /testimonials (H1→H3), /careers (H1→H3).
- Meta below 140 characters: /blog (131); /careers (126, noindex).
- "India" in titles and metas (/services, /about, /devops, /aws, /data, /full-stack H1, /qa H1, home meta) conflicts with the US, UK and global targeting. Choose deliberately per page; for a global audience, keep "India" off the generic hub pages.

### 6. AI-sounding and templated language (P2/P3, VERIFIED)
- "Absolutely." opens FAQ answers on 7 pages.
- "core strength(s)", "specialty" and "we specialize" appear on 5 pages.
- "Start Your Transformation" is on every page.
- Other examples: "hyper-competitive", "engineer your entire professional brand", "democratize access", "thought leader", "Game changer", "secret weapon", "Simply the best in the business", "the difference between success and struggle", "Crack your dream tech job" (×2), "Land Your Dream Tech Role. Fast."
- Emoji bullets and icons appear in most service-page lists.

The specific technical sections (problems, typical session, cloud lookup table) are strong. The generic "Why X matters" intros and FAQ boilerplate weaken them. Cut the generic parts.

### 7. Trust and identity gaps (P2, SUGGESTION)
- No legal entity, address or named founder anywhere.
- A Gmail address is the only email.
- Privacy and terms lack DPDP and UK GDPR basics, governing law and a liability cap.
- No third-party review profile.

For a 2025 company selling to overseas professionals and corporate teams, these are the main reasons a visitor might not trust the site.


---

## Part 2: Job-support landing pages: content audit (19 pages)

Source: `data/landing/jobSupport.ts`, `data/landing/jobSupport2.ts`, rendered by `pages/LandingPage.tsx`, checked against `dist/*.html`. Audit date: 2026-12-10.

## How the checks were done

- **Title and description length:** measured from `<title>` and `<meta name="description">` in `dist/<path>.html`.
- **H1 count:** counted `<h1` in each dist file. Every page has exactly 1.
- **Internal links:** every markdown link and `related[]` path was resolved to a file in `dist/`. **All exist. No broken links.**
- **Duplication:** 5-word shingle overlap across all 19 pages, using a script over the parsed data. Results are in the last section.
- **Vendor facts:** checked against the vendor URLs cited inline.
- **Labels:** "VERIFIED" means I confirmed the issue from the repo, the dist output or a vendor doc. "SUGGESTION" is editorial judgement.

## Issues that affect every page (fix once)

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| **Blog links in "Related services" show the raw URL as the button label** | `labelFor()` falls back to the path when it is not in `data/siteLinks.ts`. The rendered SAP page shows: `Related services IT Job Support Oracle EPM Job Support Workday Job Support Mock Interviews /blog/what-is-it-job-support`. Affected paths: `/blog/what-is-it-job-support` (SAP, Workday, ServiceNow, Oracle EPM), `/blog/java-spring-boot-interview-questions` (Java), `/blog/azure-interview-questions` (Azure), `/blog/kubernetes-production-troubleshooting` (K8s), `/blog/terraform-state-lock-errors` (Terraform), `/blog/linux-interview-questions` (Linux), `/blog/react-interview-questions` (React), `/blog/selenium-interview-questions` (Selenium), `/blog/sql-interview-questions` (Power BI), `/blog/data-engineer-interview-questions` (Snowflake). **10 paths across 13 pages.** | P1 | VERIFIED (dist/sap-job-support.html) | Add the blog posts to a label map, for example a `blogLinks` group or a label lookup from blog data. Or allow `related` entries to be `{path, label}` objects. |
| **Text meant to follow a list renders above it** | In `LandingPage.tsx`, `s.paragraphs` render before `s.bullets` and `s.steps`. The dist SAP page reads: "How a session runs — **We never ask for your SAP user ID or password**… [then] Send a short note on WhatsApp…". Text that only makes sense after the list appears first. Java: "It also helps developers who…" appears before the list it says "also" to. Selenium: "Knowing the failure rate matters" appears before the bullet about failure rate. Snowflake: "Most permission errors become clear once we see the active role next to the grants" appears before the bullets that ask for them. Also affected: SAP ("With these details…"), ServiceNow Habits ("We point these out…"), Java Information ("With these to hand…"), K8s (×4), GCP (×2), Terraform (×2), Linux (×2), React, Node (×2), Go (×2), Power BI (×2), PySpark (×2). | P1 | VERIFIED (dist/sap-job-support.html, dist/java-job-support.html) | Add an `outro` field to the section type and render it after the bullets and steps. Move every trailing paragraph listed here into `outro`. |
| **"US night shift" / "US overnight" wording is backwards** | SAP: "overlapping UK working hours and US night-shift hours". Terraform: "across the US overnight". Selenium: "the US overnight window". Snowflake: "in the US overnight window". PySpark: "the US night shift". Node: "the US overnight shift". The meaning is the Indian night shift that covers the US business day. Read literally, it says sessions run during US nighttime. | P2 | VERIFIED (text) | Use one phrase everywhere: "late-night IST slots that overlap the US working day". |
| **Ethics framing: masking client data is presented as optional, and screen-sharing employer systems is never flagged** | SAP FAQ: "Mask any client-sensitive data before the session **if your project requires it**." Workday: "**If your project rules require it**, use test data or blur personal fields." Workday is HR PII. The default reads as "show us employee data unless told otherwise". No page tells the user to check their employer's policy on outside help, yet pages invite production work: ServiceNow "help on a P2 ticket", Java "on call… production debugging", Terraform "someone on the call when the change actually runs", ADE "a 403 from ADLS Gen2 that only happens in production". | P1 | SUGGESTION (consistency and ethics risk) | Make masking the default on every page: "Always hide personal and client data; use test data where you can." Add one line to EthicsNote: "Check your employer's or client's policy on outside help before sharing screens." Soften the Terraform line to "we can review your plan before the window". |
| **The confidentiality statement is inconsistent across pages** | Java and Python have no on-page statement about credentials or data; they rely only on the EthicsNote. Others repeat it 2–3 times (Azure: section text plus FAQ). | P3 | VERIFIED | Fine to rely on EthicsNote. If the page copy covers it, give each page one short line. |
| **Templated page skeleton** | 18 of 19 pages follow the same 7-block order: topics → errors → how a session works → time-zone section → who uses it → what to send → related links. FAQ 1 is always "What is/does X job support…" and the last FAQ is always booking or pricing. See the duplication section below. | P2 | VERIFIED (measured) | Lexical duplication is low, so this is not urgent. Cut the time-zone section to one line on most pages, or make it a shared component, and use the space for stack-specific content such as a worked example or a version-migration note. |

---

## /sap-job-support
Title 58 ✓ · Desc 159 ✓ · H1 1 ✓ · Links OK

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| SuccessFactors is grouped with BASIS | "**BASIS and SuccessFactors:** transport management (STMS), client copies… ; Employee Central and integration basics." SuccessFactors is a separate cloud HCM suite with no relation to Basis. The two-item heading reads as a filler merge. | P3 | VERIFIED (product scope) | Split into two bullets, or drop SuccessFactors from the intro if coverage is thin. The highlights already omit it. |
| ECC end-of-maintenance is missing | The page mentions "ECC to S/4HANA migration" but not the 2027 end of mainstream maintenance. That deadline is the main reason for migration work in Dec 2026. | P3 | SUGGESTION | Add one line: "with ECC mainstream maintenance ending in 2027, many teams are mid-conversion". |
| Rendering order | "We never ask for your SAP user ID…" appears above the steps. "With these details the consultant…" appears above the bullets. | P1 | VERIFIED | See the issues for every page above. |
| Masking framed as optional | FAQ: "Mask any client-sensitive data before the session if your project requires it." | P1 | SUGGESTION | "Always mask client data." |
| Weak related links | `related` includes Workday and Oracle EPM but no SAP-specific training or interview page. It also includes `/blog/what-is-it-job-support`, which renders as a raw path. | P2 | VERIFIED | Fix the label. Add an SAP interview or training page if one exists. |

The technical content is accurate: F110, OBYC, VKOA, WE02/BD87/WE20, IDoc status 51/56, ST22, ST05/SAT, ATC, CVI and ACDOCA are all correct.

## /workday-job-support
Title 52 ✓ · Desc 155 ✓ · H1 1 ✓ · Links OK

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Masking framed as optional on an HR PII system | "Workday holds sensitive employee and financial data… **If your project rules require it**, use test data or blur personal fields." | P1 | SUGGESTION | "Always use test data or blur personal fields; never show real employee records." |
| Self-contradictory troubleshooting example | "A security change that **was activated** but has no effect. We check **pending** security policy changes…" If it was activated, the fix is not pending changes. | P3 | VERIFIED (logic) | "A security change that seems to have no effect. We check whether it was activated with Activate Pending Security Policy Changes, and group membership." |
| No current integration tooling named | Integrations covers EIB, Core Connector, Cloud Connect, Studio and PECI/PICOF only. There is no mention of Workday Extend/Orchestrate, which newer projects use. | P3 | SUGGESTION | Add "Workday Extend and Orchestrate basics" only if you can staff them. Otherwise leave as is. |
| Repeated stock phrase | Intro: "a second pair of experienced eyes". Terraform uses "a second pair of eyes". | P3 | VERIFIED | Reword one of them. |
| Rendering order | Not affected: section paragraphs here come before lists by design. | — | — | — |

Accurate: Core Connector: Worker, Cloud Connect for Benefits, PECI/PICOF, BIRT, matrix/composite reports, and two major releases a year.

## /servicenow-job-support
Title 55 ✓ · Desc 156 ✓ · H1 1 ✓ · Links OK

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Outdated product framing | "**Flow Designer and IntegrationHub:**" and the highlight "Scripting & Flow Designer". Since Washington DC, Flow Designer opens inside **Workflow Studio**, which combines Flow Designer, Integration Hub, Decision Builder and Playbooks. The correct spelling is "Integration Hub", two words. Source: https://www.servicenow.com/docs/r/washingtondc/build-workflows/workflow-studio/exploring-workflow-studio.html | P2 | VERIFIED | "**Workflow Studio (Flow Designer, Integration Hub):**". Fix the spelling throughout, including the FAQ. |
| Service Portal only; no Next Experience | Covers "Service Portal: widgets… AngularJS basics" but not UI Builder, Workspaces or Employee Center, where most new UI work happens in 2026. | P2 | SUGGESTION | Add "UI Builder and configurable workspaces (Next Experience)". |
| Shaky technical example | "A before business rule updates a field, but an **after** rule overwrites it." An after rule runs after the database write. It can only overwrite the field with a second `current.update()`, which the same page calls an anti-pattern. | P3 | VERIFIED (platform behaviour) | "…but a second before rule with a higher order number overwrites it." |
| Conflict with the sub-production claim | Intro: "You use your own **sub-production** instance". Hours section: "help on a **P2 ticket**". P2 tickets are production incidents. | P2 | VERIFIED (text) | "…reproduce the P2 in a sub-production clone". |
| Rendering order | "We point these out as they come up…" appears above the Habits bullets. | P1 | VERIFIED | See the issues for every page. |

## /oracle-epm-job-support
Title 59 ✓ · Desc 150 ✓ · H1 1 ✓ · Links OK

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Outdated module name | FCCS bullet: "configurable consolidation rules and **close manager**". Close Manager was renamed **Task Manager** in about 2019. Source: Oracle Customer Connect, "Close Manager Renamed to EPM Task Manager" (https://community.oracle.com/customerconnect/discussion/486742/see-whats-new-in-oracle-tax-reporting-cloud-for-19-02) | P2 | VERIFIED | "…and Task Manager (formerly Close Manager)". |
| Product names given as legacy acronyms only | "**Planning (PBCS / EPBCS)**", "**FCCS**", "**ARCS**". Oracle sells these as Planning, Financial Consolidation and Close, and Account Reconciliation, under EPM Standard/Enterprise. PBCS/EPBCS were retired as SKUs in 2019. | P3 | VERIFIED | Keep the acronyms for SEO but lead with the current names: "Planning (formerly PBCS/EPBCS)". |
| "Data Management" presented as current | Highlight: "Data Management & EPM Automate". Section: "Data Integration / Data Management". Oracle has been turning off Data Management features since 23.07 and directs users to Data Integration. New features ship only in Data Integration. Source: https://blogs.oracle.com/proactivesupportepm/data-management-to-data-integration | P2 | VERIFIED | Highlight "Data Integration & EPM Automate". Section "Data Integration (formerly Data Management)". |
| Awkward wording | "EPM work **bunches** around month-end" | P3 | SUGGESTION | "EPM work peaks around month-end…" |

Accurate: Groovy rules in Calculation Manager, edited-cells pattern, EPM Automate, Transaction Matching, BSO/ASO and the monthly updates.

## /java-job-support
Title 59 ✓ · Desc 159 ✓ · H1 1 ✓ · Links OK

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Version currency | FAQ: "Many projects still run Java 8 or 11 alongside newer LTS releases". There is no mention of Java 21/25 or Spring Boot 3→4. Spring Boot 4 released Nov 2025, and its migration is the biggest Java ticket source in 2026. | P2 | SUGGESTION | Add a bullet: "Upgrades: Java 17/21/25, Spring Boot 2→3→4, javax→jakarta". |
| Dated client choice | "service-to-service calls with **Feign** or WebClient". Spring Cloud OpenFeign is feature-complete/maintenance; Spring now pushes `RestClient` and HTTP interface clients. | P3 | SUGGESTION | "Feign, RestClient or WebClient". |
| Ethics phrasing | "we go over the diff together so you can **defend it in code review**". This implies presenting guided work as fully your own. | P3 | SUGGESTION | "…so you understand every line before code review." |
| Rendering order | "It also helps developers…" (Good fit for) and "With these to hand…" appear above their lists. | P1 | VERIFIED | See the issues for every page. |
| Fragment heading | "Good fit for" | P3 | SUGGESTION | "Who Java job support suits". |
| No confidentiality line on the page | Nothing on the page covers credentials or repo access, unlike the Node/React pages. | P3 | VERIFIED | Optional: add one line. |

Accurate: UnsatisfiedDependencyException, LazyInitializationException, OOMKilled vs heap, Eclipse MAT/VisualVM, HikariCP.

## /python-job-support
Title 50 ✓ · Desc 158 ✓ · H1 1 ✓ · Links OK

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Missing current tooling | Packaging: "virtualenv, pip, Poetry, pyproject.toml". **uv** is now the most common new-project tool and is not mentioned. | P3 | SUGGESTION | Add "uv". |
| Short title | "Python Job Support: Django, FastAPI \| CloudOpsDesk" is 50 chars, so 10 chars of keyword space go unused. | P3 | VERIFIED | e.g. "Python Job Support: Django, FastAPI, pandas \| CloudOpsDesk" (58). |
| AI-style aphorism | "Fixing the bug is half the job. Code review is the other half." | P3 | SUGGESTION | Cut it and start with "We also point out what reviewers flag…". |
| Rendering order | "A typical request: a script written by a former colleague…" appears above the bullets. | P1 | VERIFIED | See the issues for every page. |
| No confidentiality line on the page | Same as Java. | P3 | VERIFIED | Optional. |

## /azure-job-support
Title 56 ✓ · Desc 154 ✓ · H1 1 ✓ · Links OK

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Outdated AKS networking choice | "**AKS:** node pools, **Azure CNI versus kubenet**". Kubenet retires 31 March 2028; Microsoft recommends **Azure CNI Overlay**. Source: https://learn.microsoft.com/en-us/azure/aks/concepts-network-legacy-cni | P2 | VERIFIED | "Azure CNI Overlay, kubenet migration before the 2028 retirement". |
| Ingress not covered | "ingress" is listed generically. Given the ingress-nginx retirement (see K8s), App Gateway for Containers / Gateway API is the current answer on AKS. | P3 | SUGGESTION | Add "Application Gateway for Containers / Gateway API". |
| Good: current naming | Uses "Entra ID" throughout. No "Azure AD" found. | — | VERIFIED | Keep. |

Accurate: AuthorizationFailed, AcrPull on kubelet identity, Private DNS zone links, correlation ID in the activity log.

## /kubernetes-job-support
Title 58 ✓ · Desc 156 ✓ · H1 1 ✓ · Links OK

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| **Recommends a retired project** | "ingress controllers such as **NGINX Ingress**, cert-manager". Kubernetes SIG Network retired ingress-nginx in March 2026: no more releases or security fixes. Gateway API is the recommended successor and is not mentioned anywhere on the page. Sources: https://kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/ and https://kubernetes.io/blog/2026/01/29/ingress-nginx-statement/ | P1 | VERIFIED | "Ingress and **Gateway API**, including migrating off the retired ingress-nginx controller". This is also a strong 2026 selling point; add an FAQ. |
| EKS identity is dated | "Amazon EKS (IAM roles for service accounts…)". **EKS Pod Identity** has been the AWS-recommended path since late 2023. | P3 | SUGGESTION | "IRSA and EKS Pod Identity". |
| Rendering order | Four sections have trailing paragraphs above their lists. Example: "Paste the output with any secrets… removed" appears above the commands. | P1 | VERIFIED | See the issues for every page. |
| Cliché | "Clusters break at inconvenient times" | P3 | SUGGESTION | Optional rewording. |

Accurate: Pod Security admission (not PSP), `kubectl auth can-i`, `--previous`, `--sort-by=.lastTimestamp`, Karpenter.

## /gcp-job-support
Title 50 ✓ · Desc 157 ✓ · H1 1 ✓ · Links OK

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Outdated product name | "**Cloud Run and Cloud Functions:**". Renamed **Cloud Run functions** in Aug 2024. Source: https://cloud.google.com/blog/products/serverless/google-cloud-functions-is-now-cloud-run-functions | P2 | VERIFIED | "Cloud Run and Cloud Run functions (formerly Cloud Functions)". |
| Wrong HTTP code in a quoted error | "`Error 400: ... API has not been used in project ... or it is disabled`". The real error is **403 SERVICE_DISABLED** and the text says "…has not been used in project N **before** or it is disabled". Sources: https://docs.cloud.google.com/service-usage/docs/enable-disable and the Terraform google provider common-issues guide. | P2 | VERIFIED | "`Error 403: … API has not been used in project … before or it is disabled`". |
| Quoted error text is paraphrased | Cloud Run: "failed to start and listen on the port defined by the PORT environment variable". The real message is "…listen on the port defined provided by the PORT=8080 environment variable". GKE: "`0/3 nodes are available: Insufficient cpu`". The real format is "0/3 nodes are available: 3 Insufficient cpu." People search the exact string. | P3 | VERIFIED (known message formats) | Use the exact strings. |
| Dated names and features | "Workload Identity" is now "Workload Identity Federation for GKE". "VPC connectors": Direct VPC egress is now Google's recommended option for Cloud Run. | P3 | SUGGESTION | Update both. |
| Rendering order | "You never hand over console access…" appears above the steps. The blog link appears above "What to send". | P1 | VERIFIED | See the issues for every page. |

## /terraform-job-support
Title 56 ✓ · Desc 158 ✓ · H1 1 ✓ · Links OK

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Deprecated locking presented as the default | "**State:** S3 with **DynamoDB locking**". Terraform 1.10 added S3-native locking (`use_lockfile`), and 1.11 deprecated `dynamodb_table`. Source: https://developer.hashicorp.com/terraform/language/backend/s3 | P2 | VERIFIED | "S3 backend with native lockfile (`use_lockfile`) or legacy DynamoDB locking, and migrating between them". Keep the ConditionalCheckFailedException example, labelled as DynamoDB. |
| Outdated product name | "Terraform Cloud workspaces". FAQ: "Do you support Terragrunt and **Terraform Cloud**?" and "Terraform Cloud or Enterprise workspaces". Renamed **HCP Terraform** on 22 April 2024. Source: https://developer.hashicorp.com/terraform/cloud-docs | P2 | VERIFIED | "HCP Terraform (formerly Terraform Cloud) and Terraform Enterprise". |
| Deprecated Terragrunt command | FAQ: "Terragrunt include and dependency setup, **run-all** ordering". `run-all` is deprecated in favour of `terragrunt run --all`. Source: https://terragrunt.gruntwork.io/docs/migrate/cli-redesign | P3 | VERIFIED | "`run --all` (formerly `run-all`) ordering". |
| Ethics and production framing | "so you can have someone on the call **when the change actually runs**". | P2 | SUGGESTION | "…so your plan is reviewed before the window." |
| Rendering order | "We never ask you to apply directly to production…" appears above the steps. The training links appear above the Habits bullets. | P1 | VERIFIED | See the issues for every page. |

Accurate: lock-file errors, for_each unknown-at-plan error, `moved`/`import` blocks, `-refresh-only`, Terragrunt "detected no outputs", and the OpenTofu FAQ is good.

## /linux-job-support
Title 54 ✓ · Desc 158 ✓ · H1 1 ✓ · Links OK

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Distro list differs between intro and FAQ | The intro lists "RHEL, Rocky, AlmaLinux, CentOS Stream, Ubuntu, Debian and Amazon Linux". The FAQ adds "**SUSE**". | P3 | VERIFIED | Add SUSE/SLES to the intro or drop it from the FAQ. |
| FAQ 1 breaks the pattern used everywhere else | This is the only page without a "What is Linux job support?" FAQ. That is actually good variety, so no action. | — | — | — |
| Internal link gap | FAQ: "our mock interview service is the better fit". This is unlinked text even though `/mock-interview-preparation` is in `related`. | P3 | VERIFIED | Link it. |
| Rendering order | "You keep root access to yourself…" appears above the steps. | P1 | VERIFIED | See the issues for every page. |

Accurate: `lsof +L1`, the inode-exhaustion explanation, `audit2why`, the dnf "Failed to download metadata for repo" error, NO_PUBKEY, `set -euo pipefail`.

## /react-job-support
Title 55 ✓ · Desc 152 ✓ · H1 1 ✓ · Links OK

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Quoted error is the React 18 wording | "`Hydration failed because the initial UI does not match what was rendered on the server` in Next.js". React 19, which Next.js 15/16 use, prints "Hydration failed because the server rendered HTML didn't match the client." Source: https://react.dev/errors/418 | P2 | VERIFIED | Quote the React 19 string and add "(React 18: 'initial UI does not match…')". |
| Next.js 16 rename missing | "route handlers, **middleware**". Next.js 16 renamed middleware to **proxy** (`proxy.ts`). Source: https://nextjs.org/docs/messages/middleware-to-proxy | P3 | VERIFIED | "middleware/proxy (renamed in Next.js 16)". |
| React Compiler absent | "`useMemo` and `useCallback` used correctly". React Compiler 1.0 (Oct 2025) auto-memoises, so manual memoisation advice is shifting. | P3 | SUGGESTION | Add "and when React Compiler makes them unnecessary". |
| Rendering order | "Your repository stays on your machine…" appears above the steps. | P1 | VERIFIED | See the issues for every page. |

Accurate: the "Too many re-renders" text, the key-prop warning, the RTL "Unable to find an element with the text" message, CRA→Vite (CRA deprecated Feb 2025).

## /nodejs-job-support
Title 57 ✓ · Desc 160 ✓ (at the limit) · H1 1 ✓ · Links OK

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Express 5 ignored | "an Express handler does not pass errors to `next`". Express 5 (npm `latest` since 2025) forwards rejected promises from async handlers automatically. The advice is Express 4 only. | P3 | SUGGESTION | "…in Express 4 (Express 5 forwards async errors automatically)". Also add Express 4→5 migration as a topic. |
| Description at 160 chars | Any edit will push it over the limit. | P3 | VERIFIED | Trim to about 150. |
| Cliché | "Backend incidents do not wait for office hours." | P3 | SUGGESTION | Optional. |
| Rendering order | "We do not ask for access to your repository…" appears above the steps. "With these in hand…" appears above the bullets. | P1 | VERIFIED | See the issues for every page. |

Accurate: the heap-limit FATAL message, ERR_HTTP_HEADERS_SENT, MaxListenersExceededWarning, and the Nest "can't resolve dependencies" format.

## /golang-job-support
Title 51 ✓ · Desc 157 ✓ · H1 1 ✓ · Links OK

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Technically loose claim | "Goroutine counts climbing in `pprof` because **a ticker** or HTTP response body **is never closed**". A ticker is stopped, not closed, and an unstopped ticker does not create goroutines. Since Go 1.23, unreferenced unstopped tickers are garbage-collected. The leak is a goroutine looping on `ticker.C` with no exit. | P3 | VERIFIED (Go 1.23 release notes on timers) | "…because a goroutine looping on a ticker has no exit path, or an HTTP response body is never closed". |
| Rendering order | "Your code stays in your repo…" appears above the steps. "Goroutine stacks in particular…" appears above the bullets. | P1 | VERIFIED | See the issues for every page. |

Accurate: the deadlock, concurrent-map-writes, DATA RACE, nil-deref and DeadlineExceeded strings; the optimistic-lock conflict message; the loop-variable fix in Go 1.22.

## /selenium-job-support
Title 57 ✓ · Desc 155 ✓ · H1 1 ✓ · Links OK

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Quoted exception text is dated | "`stale element reference: element is not attached to the page document`". Recent ChromeDriver builds usually report "stale element reference: stale element not found…". The old text still appears in many search queries. | P3 | SUGGESTION (I could not confirm the exact ChromeDriver changelog entry) | Keep the old string and add the newer variant. |
| AI-style line | "A stable suite is what makes testers trusted on a team." | P3 | SUGGESTION | Cut it. |
| Rendering order | "Knowing the failure rate matters…" appears **before** the bullet it refers to. | P1 | VERIFIED | See the issues for every page. |

Accurate: ElementClickInterceptedException text, SessionNotCreatedException version text, Grid 4, Selenium Manager.

## /power-bi-job-support
Title 55 ✓ · Desc 156 ✓ · H1 1 ✓ · Links OK

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Outdated term and internal inconsistency | Prep bullet: "whether the **dataset** uses Import, DirectQuery or both". The FAQ on the same page says "semantic models". Datasets were renamed semantic models in Nov 2023. Source: https://learn.microsoft.com/power-bi/connect-data/service-datasets-rename | P2 | VERIFIED | "whether the semantic model uses Import, DirectQuery, Direct Lake or composite". |
| Missing Direct Lake / Fabric storage mode | Performance covers "Import vs DirectQuery vs composite models" only. | P3 | SUGGESTION | Add Direct Lake if you can staff it, since the page already offers Fabric help. |
| Rendering order | "Business data is sensitive…" appears above the steps. "An expected number from a trusted source…" appears above the bullets. | P1 | VERIFIED | See the issues for every page. |

Accurate: the circular-dependency error, the SQL-credentials gateway error, Expression.Error column-not-found, USERPRINCIPALNAME, View as, DAX Studio/VertiPaq Analyzer.

## /snowflake-job-support
Title 59 ✓ · Desc 155 ✓ · H1 1 ✓ · Links OK

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Rendering order | "Most permission errors become clear once we see the active role…" appears above the bullets that ask for the role. "We never ask for Snowflake credentials" appears above the steps. | P1 | VERIFIED | See the issues for every page. |
| Missing 2026 auth change | Snowflake is phasing out single-factor password sign-in for users and pushing key-pair or OAuth auth for service users. This is a common 2026 ticket and is not covered. | P3 | SUGGESTION | Add "moving service users to key-pair/OAuth auth" under Security. |

Accurate: the "does not exist or not authorized" error, the schema-privilege error, the COPY column-count error, SYSTEM$PIPE_STATUS, COPY_HISTORY, task graphs, dynamic tables, TYPE=SERVICE users. This is the most technically accurate page in the set.

## /pyspark-job-support
Title 58 ✓ · Desc 154 ✓ · H1 1 ✓ · Links OK

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Outdated tuning advice | "`OPTIMIZE` and **Z-ordering**", with the FAQ "OPTIMIZE, vacuum". Databricks: "recommends liquid clustering for all new tables". Source: https://docs.databricks.com/aws/en/delta/clustering | P2 | VERIFIED | "OPTIMIZE, liquid clustering (and Z-ordering on older tables)". |
| Outdated product name | "Databricks **jobs and workflows**". Workflows/Jobs were renamed **Lakeflow Jobs** in June 2025. Source: https://docs.databricks.com/aws/en/resources/product-name-changes | P3 | VERIFIED | "Lakeflow Jobs (formerly Workflows)". |
| Dated error string | "`AnalysisException: Cannot resolve column name`". Spark 3.4+/4.x report `[UNRESOLVED_COLUMN.WITH_SUGGESTION] A column or function parameter with name … cannot be resolved`. | P3 | SUGGESTION | Quote the error-class form as well. |
| Oversimplified FAQ | "Regular Python UDFs move **each row** between the JVM and Python". Rows are pickled in batches; the overhead is per-row serialisation and invocation. | P3 | SUGGESTION | "serialise every row between the JVM and Python". |
| Rendering order | "You keep workspace access and tokens…" appears above the steps. | P1 | VERIFIED | See the issues for every page. |

Accurate: the YARN memory-limit text, ExecutorLostFailure, ConcurrentAppendException, the MERGE multiple-match error, AQE skew, pandas UDFs with Arrow.

## /azure-data-engineer-job-support
Title **48, no brand** · Desc **163 ✗** · H1 1 ✓ · Links OK

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Description too long | "Azure data engineer job support for Data Factory, Databricks, Synapse, ADLS Gen2 and Delta Lake. Fix failing pipelines and slow Spark jobs with a working engineer." is 163 chars. | P2 | VERIFIED (measured) | "Azure data engineer job support for Data Factory, Databricks, Fabric, Synapse and ADLS Gen2. Fix failing pipelines and slow Spark jobs live." (about 140) |
| Only title without the "\| CloudOpsDesk" suffix | "Azure Data Engineer Job Support: ADF, Databricks". All 18 other pages end in "\| CloudOpsDesk". | P2 | VERIFIED | "Azure Data Engineer Job Support: ADF, Fabric \| CloudOpsDesk" (58). |
| Synapse leads, Fabric comes last | Highlights: "Data Factory & **Synapse** pipelines". Fabric is the final bullet, framed only as "for teams moving from Synapse". Microsoft has positioned Fabric as Synapse's successor; Synapse gets no new feature investment. | P2 | SUGGESTION | Add Fabric to the title or highlights ("Fabric, Data Factory & Synapse"). Move the Fabric bullet up and widen it to Data Factory in Fabric, Warehouse and Direct Lake. |
| Outdated Databricks names | "Databricks **Asset Bundles**". Now **Declarative Automation Bundles**. "notebooks and **workflows**" is now Lakeflow Jobs. "OPTIMIZE and **Z-ordering**": liquid clustering is now recommended. Source: https://docs.databricks.com/aws/en/resources/product-name-changes | P2 | VERIFIED | Use the current names, with "(formerly …)" for search. |
| Dated CI/CD wording | "CI/CD with the publish branch or ARM templates". Microsoft now recommends automated publish with the `@microsoft/azure-data-factory-utilities` npm package. | P3 | SUGGESTION | Add "automated publish (npm utilities)". |
| Wrong direction | Intro: "**We** share the screen with you". On every other page the user shares. | P3 | VERIFIED | "You share your screen; we read the logs…". |
| Odd phrase and keyword bolding | Desc: "with a **working engineer**". Intro starts with a bolded exact-match keyword: "**Azure data engineer job support** is…". This is the only page that does it, and it looks like SEO stuffing. | P3 | SUGGESTION | "with an experienced engineer". Remove the bold. |
| Generic H1 | "Azure Data Engineer Job Support" is the only H1 without a qualifier. | P3 | SUGGESTION | "Azure Data Engineer Job Support for ADF, Databricks and Fabric". |

Accurate: AuthorizationPermissionMismatch 403, Storage Blob Data roles vs POSIX ACLs, SHIR troubleshooting, dedicated pool distribution skew.

---

## Cross-page duplication (measured)

**Method.** I extracted every visible text field (h1, intro, highlights, section headings, paragraphs, bullets, steps, FAQs), stripped the markdown and built 5-word shingles per page. I then computed pairwise overlap as shared shingles ÷ the smaller page's shingle count. Word counts range from 893 (Python) to 1,127 (GCP).

**Lexical duplication is low.**
- The highest pair overlap is **2.7%** (Azure ↔ Azure Data Engineer). Next are 2.0% (Snowflake ↔ PySpark), 1.9% (Selenium ↔ Snowflake) and 1.8% (SAP ↔ ServiceNow).
- Per page, the share of 5-grams that also appear on 4 or more other pages is **0.0%–1.5%**. Highest: Snowflake 1.5%, Linux 1.3%, Selenium 1.2%.
- **No section or FAQ is copy-pasted between pages.** This is not thin or duplicate content in the classic sense.

**The 13 phrases that appear on 6 or more of the 19 pages** are all boilerplate:
- "you share your screen and" (10 pages)
- "contact us for current pricing" (8)
- "works through it with you" (7)
- "on whatsapp we confirm an engineer" (7)
- "is one to one help with" (6)
- "job support is live help" (6)
- "for current pricing and schedules" (6)

**Structural templating is high.** This is the real risk.

1. **Same section skeleton.** 18 of 19 pages use topics → errors → "how a session works" → time-zone section → "who uses" → "what to send" → related. Terraform, Linux and ADE drop one block.
2. **Time-zone section on 18 pages**, all saying the same thing in reworded form:
   - SAP: "We schedule SAP sessions in Indian daytime, overlapping UK working hours and US night-shift hours"
   - Azure: "We have Azure sessions in Indian business hours and in the evening and late-night slots that match UK and US schedules."
   - K8s: "We offer Kubernetes sessions in Indian daytime, as well as evening and night slots that overlap UK and US working hours."
   - Snowflake: "We offer Snowflake sessions throughout the Indian day, around UK office hours and in the US overnight window."
   - PySpark: "We cover the Indian working day, the UK afternoon and the US night shift"

   Each is followed by a near-identical second paragraph:
   - SAP: "we will try to keep the same consultant available"
   - GCP: "we will try to line up the same engineer for each slot"
   - Terraform: "we will try to keep one engineer across the whole change"
   - Snowflake: "we will try to keep the same engineer for each step"
   - PySpark: "we will try to keep one engineer across those runs"

   That is about 80–100 words per page, roughly 10% of each page, of spun filler. Search engines and readers will see the pattern.
3. **FAQ bookends.** FAQ 1 is "What is/does X job support [include/cover]?" on 18 of 19 pages (all except Linux). The last FAQ is a booking or price question on 15 pages, with spun answers:
   - Golang: "We confirm an engineer and a slot. Contact us for current pricing and schedules."
   - PySpark: "We confirm an engineer and a slot. Contact us for current pricing and schedules."
   - Selenium, Snowflake, Linux: "We confirm an engineer and a time. Contact us for current pricing and schedules."

   Golang and PySpark match word for word apart from the opening clause.
4. **"What is X job support?" answers follow one formula.** "It is one-to-one help… [list]… You share your screen… an experienced [role] guides you." This is shared by SAP, ServiceNow, Oracle EPM, Python, K8s, GCP, Terraform, Golang, Power BI, Snowflake and PySpark.

**Recommendation (P2).**
- Replace the 18 time-zone sections with a single shared component line (or one site-wide "Hours" page link). Use the freed space for one stack-specific worked example per page; the "A typical request…" paragraphs on Python and K8s are good models.
- Drop or vary the generic "What is X job support?" FAQ. Replace it with a stack-specific question, such as the existing good ones: "Should I just disable SELinux?", "Is it safe to use terraform force-unlock?", "Are Python UDFs really that slow?".
- Merge the booking FAQ into the page CTA.

The stack-specific sections (error strings, topic bullets) are distinct and mostly accurate, and they are the pages' main asset.


---

## Part 3: Landing-page content audit: training, certification, mock-interview and resume pages (24 pages)

Audited: 10 Dec 2026. Sources: `data/landing/training.ts`, `data/landing/certification.ts`, `data/landing/interview.ts`, renderer `pages/LandingPage.tsx`, built HTML in `dist/*.html`. Read-only; no repo file was changed.

## Mechanical checks (all 24 pages, measured on dist HTML)

| Check | Result |
|---|---|
| Title ≤60 | All pass (42–56 chars). |
| Description 140–160 | 23 pass. **Fails: /software-engineer-resume-writing at 165.** |
| Exactly one H1 | All 24 pass. |
| Internal links resolve to a file in dist/ | All resolve. No broken links. |
| Related-link labels | **Bug on 15 pages:** blog paths in `related[]` render the raw URL as the link text. For example, dist/devops-training.html shows the chip text `/blog/devops-interview-questions-2026`. Cause: `labelFor()` in `pages/LandingPage.tsx:15-16` only looks up `siteLinkGroups`, which has no blog entries, so it falls back to `?? path`. |
| Pass-rate / placement / guarantee claims | None found. The pages say plainly that placement and pass results are not guaranteed (DevOps FAQ, SAA FAQ). This is a strength. |

Pages hit by the raw-URL related-link bug (P1, VERIFIED in dist): /devops-training, /aws-training, /azure-training, /kubernetes-training, /terraform-training, /data-engineering-training, /aws-solutions-architect-associate-certification, /cka-certification-training, /azure-az-104-certification, /terraform-associate-certification, /devops-mock-interview, /java-mock-interview, /data-engineer-mock-interview, /devops-resume-writing, /aws-mock-interview.
**Fix:** make `labelFor` fall back to the blog post title (look it up in the blog data), or add a `label` per related item. Also rename the H2 "Related services" to "Related services and guides", since half the chips are articles.

## Certification facts verified (official sources, fetched 10 Dec 2026)

| Exam | Official facts | Source |
|---|---|---|
| SAA-C03 | 65 questions (50 scored + 15 unscored), 130 min, pass 720/1000, USD 150, Pearson VUE test centre or online, valid 3 yrs. Domains: Secure 30%, Resilient 26%, High-Performing 24%, Cost-Optimized 20%. No successor version announced. | https://aws.amazon.com/certification/certified-solutions-architect-associate/ ; https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/solutions-architect-associate-03.html |
| DOP-C02 | 75 questions (65 scored + 10 unscored), 180 min, pass 750, USD 300, valid 3 yrs, no prerequisite (2+ yrs experience recommended). Domains: SDLC 22%, Config Mgmt & IaC 17%, Resilient 15%, Monitoring 15%, Incident 14%, Security 17%. | https://aws.amazon.com/certification/certified-devops-engineer-professional/ ; https://docs.aws.amazon.com/aws-certification/latest/devops-engineer-professional-02/devops-engineer-professional-02.html |
| SysOps → CloudOps | SOA-C02 "SysOps Administrator – Associate" was replaced on 30 Sep 2025 by SOA-C03 "CloudOps Engineer – Associate". | https://aws.amazon.com/blogs/training-and-certification/exam-update-and-new-name-for-operations-certification ; https://aws.amazon.com/certification/certified-cloudops-engineer-associate |
| CodeCommit | Returned to general availability for new customers on 24 Nov 2025. | https://aws.amazon.com/blogs/devops/aws-codecommit-returns-to-general-availability |
| CKA | Online proctored and performance-based, 2 h, USD 445, **Kubernetes v1.37**, one free retake, 2 Killer.sh simulator sessions, **valid 2 years**. Domains: Troubleshooting 30%, Cluster Arch/Install/Config 25%, Services & Networking 20%, Workloads & Scheduling 15%, Storage 10%. | https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/ |
| AZ-104 | Skills measured as of 17 Apr 2026: Identities & governance 20–25%, Storage 15–20%, Compute 20–25%, Networking 15–20%, Monitor & maintain 10–15%. Pass 700. Renews every year through a free online assessment. The outline no longer lists a VPN gateway. | https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-104 |
| AZ-400 | **"This certification, related exam, and renewal assessments will be retired on February 1, 2027."** Replaced by Agentic DevOps Engineer Expert (exam **AZ-401**, in beta, general availability expected December). New prerequisite: AZ-401 plus GH-300 or AZ-104. Current AZ-400 outline (as of 27 Jul 2026): **Design and implement** processes and communications 10–15%, Source control 10–15%, Build & release pipelines **50–55%**, Security & compliance 10–15%, Instrumentation 5–10%. Pass 700. | https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-400 ; https://techcommunity.microsoft.com/blog/skills-hub-blog/new-microsoft-certified-agentic-devops-engineer-expert/4528356 |
| Terraform Associate | Current version **004** (003 retired 8 Jan 2026). 1 h, multiple choice, online proctored, USD 70.50, no free retake, valid 2 yrs, tests **Terraform 1.12**. 8 objectives: IaC with Terraform; Terraform fundamentals; Core Terraform workflow; Terraform configuration; Terraform modules; Terraform state management; Maintain infrastructure with Terraform; HCP Terraform. | https://developer.hashicorp.com/certifications/terraform-associate ; https://developer.hashicorp.com/certifications/infrastructure-automation |
| GCP ACE | 2 h, 50–60 MC/MS questions, USD 125, online or onsite proctored, valid 3 yrs, no prerequisite, 6+ months experience recommended. **New renewal exam:** 1 h, 20 questions, USD 75. Four sections, which match the page. | https://cloud.google.com/learn/certification/cloud-engineer |
| Ingress NGINX | The community ingress-nginx project was retired in March 2026. Gateway API is the recommended replacement. | https://kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/ ; https://kubernetes.io/blog/2026/01/29/ingress-nginx-statement/ |

Note: every certification page avoids stating numbers on purpose ("we will not quote numbers that may be out of date"). So none of them is *wrong* on fee, duration or score, but all of them are thin. The exam-*structure* claims they do make were checked against the sources above.

---

## /training

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| The duration FAQ contradicts itself: it says 4–12 weeks, then gives Terraform as 3–4 weeks | "Most programs take 4 to 12 weeks … Terraform about 3-4 weeks" | P3 | VERIFIED | "Most programs take 3 to 12 weeks…" |
| The weekend FAQ answer gives no information | "Do you offer weekend classes?" → "Ask us. Slots depend on trainer availability…" | P3 | VERIFIED | Give a real answer (for example "Yes, Saturday/Sunday slots in IST for most courses") or delete the FAQ. The same thin FAQ appears on 7 training pages. |
| Keyword-stuffed phrasing: "IT training online" appears in the title, description, H1, intro, an H2 and an FAQ, and the intro tells the reader how *they* see it | "That is why many learners see these as IT courses with job support rather than a one-time class." | P3 | VERIFIED | Cut the sentence. Use the keyword in the title, H1 and one H2 only. |
| The H1 reads awkwardly | "IT Training Online: Live, Hands-On Courses With Job Support After" | P3 | SUGGESTION | "Live, Hands-On IT Training Online, With Interview and Job Support After" |
| Job support framing is acceptable, but the training page has no link to the ethics/how-we-work page (EthicsNote only renders on `*-job-support` paths) | Step 4 "an engineer pairs with you on your real tasks while you stay in control…" | P3 | VERIFIED (LandingPage.tsx:111) | Add "[how we work](/ethics)" after the step, as the tech-mentorship page already does. |
| The "AZ-104 / AZ-400" pathway is implied through the Azure link, and AZ-400 retires 1 Feb 2027 | see /azure-training | P2 | VERIFIED | See the Azure and AZ-400 rows below. |

## /devops-training

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| The related chip shows a raw URL | `/blog/devops-interview-questions-2026` shown as link text | P1 | VERIFIED (dist) | Fix `labelFor` (see top). |
| The Kubernetes module teaches Ingress only, with no Gateway API. Ingress NGINX (the default most learners use) was retired in March 2026, and the CKA tests Gateway API | "Services, Ingress, ConfigMaps…" | P2 | VERIFIED | Add "Gateway API (HTTPRoute) and migrating off ingress-nginx" to the Kubernetes module. |
| The intro is a meta sentence that reads like SEO copy | "People often search for a DevOps course with placement assistance. We do not promise placement." | P3 | SUGGESTION | "We don't promise placement. We do give you interview preparation and resume help…" Keep the keyword in the FAQ only. |
| The certification FAQ names Terraform Associate but links only to CKA | "exam such as CKA or Terraform Associate, see our [CKA certification training]…" | P3 | VERIFIED | Also link /terraform-associate-certification. |
| The syllabus has no GitOps, although the Kubernetes course covers Argo CD and GitOps is standard in 2026 DevOps job descriptions | syllabus steps 1–10 | P3 | SUGGESTION | Add "GitOps intro with Argo CD" to the Kubernetes or capstone step. |
| The blog slug "-2026" will look stale within weeks | `/blog/devops-interview-questions-2026` | P3 | SUGGESTION | Move to an evergreen slug and add a 301 redirect. |

## /aws-training

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| The related chip shows a raw URL | `/blog/aws-interview-questions` | P1 | VERIFIED (dist) | Fix `labelFor`. |
| The IAM module teaches IAM users and groups as the base, while AWS guidance for human access is IAM Identity Center with temporary credentials | "**IAM:** users, groups, roles, policies, permission boundaries…" | P3 | SUGGESTION | Add "IAM Identity Center (SSO) for human access; why long-lived IAM user keys are avoided". |
| Only 5 related links. Interview-heavy learners are not pointed to the AWS mock page | related[] has no /aws-mock-interview | P3 | VERIFIED | Add `/aws-mock-interview`. Also link it in "After the course", which says only "book a mock interview". |
| SAA FAQ: good, uses no numbers. Optional: say SAA-C03 is still the current version | "Always check the official AWS exam guide" | P3 | SUGGESTION | "As of Dec 2026 the exam is SAA-C03." |

## /azure-training

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Sells an "AZ-400 pathway" without saying AZ-400 and the DevOps Engineer Expert retire on 1 Feb 2027 (replaced by AZ-401) | description: "Prep for AZ-104 and AZ-400 too."; highlight "AZ-104 / AZ-400 pathway"; FAQ "Is the course aligned to AZ-104 or AZ-400?" | P1 | VERIFIED (learn.microsoft.com AZ-400 study guide) | Change to "AZ-104 / AZ-401 pathway". Add one line: "AZ-400 retires on 1 Feb 2027. New candidates should plan for AZ-401 (Agentic DevOps Engineer Expert)." |
| The related chip shows a raw URL | `/blog/azure-interview-questions` | P1 | VERIFIED (dist) | Fix `labelFor`. |
| The Azure DevOps module has no AI or agentic content, which is now the focus of Microsoft's replacement DevOps credential | syllabus step 9 | P3 | SUGGESTION | Add "GitHub Copilot / agentic workflows in pipelines (AZ-401 scope)" once the AZ-401 outline is confirmed. |

## /kubernetes-training

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Networking teaches Ingress controllers but not Gateway API. That is outdated in Dec 2026 (ingress-nginx retired in Mar 2026, and Gateway API is in the CKA curriculum). The page also advertises a "CKA / CKAD pathway" | "**Networking:** Services (ClusterIP, NodePort, LoadBalancer), CoreDNS, Ingress controllers, and NetworkPolicies." | P1 | VERIFIED (kubernetes.io blog; LF CKA page) | Add "Gateway API (Gateway, HTTPRoute), and migrating from ingress-nginx". Add one lab that moves an Ingress to an HTTPRoute. |
| Two related chips show raw URLs | `/blog/kubernetes-interview-questions`, `/blog/kubernetes-production-troubleshooting` | P1 | VERIFIED (dist) | Fix `labelFor`. |
| The negative-parallelism "AI tell" phrasing repeats | "That is the skill teams pay for." / "get answered with kubectl, not theory." / "Most Kubernetes courses show the happy path." | P3 | SUGGESTION | Keep one. Cut "Most Kubernetes courses show the happy path", which is an unsupported claim about competitors. |

## /terraform-training

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Two related chips show raw URLs | `/blog/terraform-state-lock-errors`, `/blog/terraform-interview-questions` | P1 | VERIFIED (dist) | Fix `labelFor`. |
| The Associate FAQ is vague even though the current version is known | "check the official HashiCorp exam page for the current objectives and version" | P3 | VERIFIED | "The current exam is Terraform Associate (004), based on Terraform 1.12 (as of Dec 2026)." |
| The syllabus is otherwise current (import blocks, moved blocks, `terraform test`, OIDC, OpenTofu FAQ). No outdated tools found | — | — | VERIFIED | None. |

## /data-engineering-training

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| The related chip shows a raw URL | `/blog/data-engineer-interview-questions` | P1 | VERIFIED (dist) | Fix `labelFor`. |
| The lakehouse module mentions only Delta Lake. Apache Iceberg is now widely listed in data job descriptions (Snowflake, Databricks, AWS S3 Tables) | "**Warehouse and lakehouse:** Snowflake … or Databricks (Delta Lake, jobs, Unity Catalog basics)" | P3 | SUGGESTION | Add "open table formats: Delta Lake and Apache Iceberg". |
| The title loses "Training", which the URL and navLabel use | "Data Engineering Course Online \| CloudOpsDesk" (45 chars) | P3 | SUGGESTION | "Data Engineering Course & Training Online \| CloudOpsDesk" (55). |

## /ai-ml-training

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| A "Generative AI course" in Dec 2026 with no agents, tool or function calling, MCP, structured outputs or fine-tuning. The LLM content stops at RAG, which is a 2024-era syllabus | syllabus steps 5–7: "LLM fundamentals … RAG apps … Evaluating LLM apps" | P2 | SUGGESTION | Add a module: "LLM agents: tool/function calling, MCP servers, structured outputs, guardrails; when to fine-tune (LoRA) vs RAG". Add an agent project. |
| Thin AI-ish line | "We focus on building working apps, not on hype." | P3 | SUGGESTION | Delete it. The syllabus already shows the focus. |
| Related list lacks a mock interview for ML. That is fine, but /mock-interview-preparation is generic | — | P3 | SUGGESTION | No change required. |

## /tech-mentorship

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| The facts match the owner's brief (1–3 h, once a day Mon–Fri, 1:1 or group, all levels, INR/USD/GBP) | — | — | VERIFIED | None. |
| The same fact is repeated five times on one page (description, intro, highlights, bullets, two FAQs) | "1 to 3 hours" / "once a day, Monday to Friday" | P3 | VERIFIED | Keep it in the highlights and the FAQ. Use the "How it works" bullet for *what* happens in a long vs short session instead. |
| Bolded keyword in the intro reads as SEO copy | "Our **tech mentorship program** pairs you…" | P3 | SUGGESTION | Remove the bold. (The same pattern is on all 8 interview/resume pages.) |
| No price anchor or minimum term | "how many weeks you need" | P3 | SUGGESTION | State the minimum engagement (for example "minimum 2 weeks"), if that is true. |

## /aws-solutions-architect-associate-certification

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| The H2 promises numbers and then refuses to give them. That is poor value for users and for search, since this is the most-searched query for the exam. The facts are stable and verified | H2 "Fees, duration and question count" → "we will not quote numbers that may be out of date." | P2 | VERIFIED (aws.amazon.com SAA page and exam guide) | "As of Dec 2026: 65 questions (50 scored), 130 minutes, passing score 720/1000, USD 150, test centre or online proctored, valid 3 years. Confirm on the official page before booking." |
| Domain bullets omit the official weightings | "AWS publishes four content domains…" | P3 | VERIFIED | Add 30% / 26% / 24% / 20%. |
| The same refusal is repeated in an FAQ | FAQ "What is the SAA-C03 exam fee and passing score?" → "Check the official AWS Certification page" | P2 | VERIFIED | Answer it: "USD 150; pass mark 720 on a 100–1,000 scale (Dec 2026)." |
| Raw-URL related chip | `/blog/aws-interview-questions` | P1 | VERIFIED (dist) | Fix `labelFor`. |
| Wrong noun: SAA-C03 is the exam code, not the certification | H2 "Who the SAA-C03 certification is for" | P3 | VERIFIED | "Who the SAA-C03 exam is for". |
| Links to the generic mock page although an AWS mock page exists | "an [AWS-focused mock interview](/mock-interview-preparation)" | P2 | VERIFIED | Link to `/aws-mock-interview`. |

## /aws-devops-engineer-professional-certification

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Uses an outdated certification name. SysOps Administrator – Associate was renamed CloudOps Engineer – Associate (SOA-C03) on 30 Sep 2025 | "Many candidates hold the Developer or SysOps Administrator Associate first." | P2 | VERIFIED (AWS T&C blog) | "…the Developer or CloudOps Engineer – Associate (formerly SysOps Administrator) first." |
| The CodeCommit FAQ is evasive and its framing is out of date. CodeCommit returned to general availability on 24 Nov 2025 | "AWS has changed the availability of some developer tools over time." | P3 | VERIFIED (AWS DevOps blog) | "CodeCommit returned to general availability in Nov 2025 and is listed in the DOP-C02 in-scope services; know it alongside GitHub/CodeConnections." |
| The H2 "Check volatile details on the official page" is filler, and an FAQ repeats it | "AWS sets the fee, exam length…"; FAQ "we do not publish them here." | P2 | VERIFIED | "As of Dec 2026: 75 questions (65 scored), 180 minutes, pass 750/1000, USD 300, valid 3 years." |
| Domain list correct; weightings missing | six domains listed | P3 | VERIFIED | Add 22/17/15/15/14/17%. |
| "Holding an associate certification first is common but not required by AWS" is correct | — | — | VERIFIED | None. |

## /cka-certification-training

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| The validity FAQ dodges a question whose answer is known (2 years since 2024) | "How long is CKA certification valid?" → "Check the official CKA page" | P2 | VERIFIED (LF CKA page) | "2 years from the date you pass (Dec 2026)." |
| Omits the strongest exam facts: Kubernetes version, price, duration, free retake, simulator | H2 "Check the official curriculum and exam page" | P2 | VERIFIED | "As of Dec 2026: 2 hours, USD 445, Kubernetes v1.37, one free retake, two Killer.sh simulator sessions included." |
| Domain list correct (includes Helm, Kustomize, Gateway API), but no weightings, and the 30% Troubleshooting weight is the page's own argument | "weighted toward troubleshooting…" | P3 | VERIFIED | Add 30/25/20/15/10%. |
| The documentation FAQ hedges in the past tense | "The exam rules have allowed access to specific official documentation sites." | P3 | SUGGESTION | "You can use kubernetes.io/docs and the other sites listed in the current Candidate Handbook." |
| The CKS statement is correct | "requires an active CKA" | — | VERIFIED (common knowledge, consistent with LF) | None. |
| Raw-URL related chip | `/blog/kubernetes-production-troubleshooting` | P1 | VERIFIED (dist) | Fix `labelFor`. |

## /azure-az-104-certification

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Tells readers to go on to AZ-400 prep, which retires on 1 Feb 2027 | "when you are ready for DevOps, move on to [AZ-400 preparation]"; "It is also a prerequisite path for AZ-400" | P1 | VERIFIED (MS Learn AZ-400 study guide) | "…move on to AZ-401 (Agentic DevOps Engineer Expert), for which AZ-104 remains an accepted prerequisite." |
| The study plan teaches a topic no longer in the Apr 2026 outline | "Networking: VNets, peering, NSGs, DNS, load balancing and VPN gateway concepts." | P3 | VERIFIED (outline lists Bastion, UDRs, service and private endpoints; no VPN gateway) | Replace with "user-defined routes, Azure Bastion, service vs private endpoints". |
| The five skill areas are correct, but weightings are missing | — | P3 | VERIFIED | Add 20–25 / 15–20 / 20–25 / 15–20 / 10–15%, pass 700. |
| The highlight contradicts other pages: the training pages answer weekend questions with "Ask us" and mentorship says "Weekends are off" | highlight "Evening & weekend sessions" | P2 | VERIFIED (internal inconsistency) | Use one company-wide statement about weekend availability. |
| Understates AZ-104's role for the Architect Expert (AZ-305 requires the Azure Administrator Associate) | "a useful base before the Azure Solutions Architect Expert exam" | P3 | SUGGESTION (verify on the MS credential page) | "…and the required prerequisite for the Azure Solutions Architect Expert." |
| Raw-URL related chip | `/blog/azure-interview-questions` | P1 | VERIFIED (dist) | Fix `labelFor`. |

## /azure-az-400-certification

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| **Sells prep for an exam that retires in 7 weeks.** Microsoft: "This certification, related exam, and renewal assessments will be retired on February 1, 2027." Replaced by AZ-401 / Agentic DevOps Engineer Expert. The page says nothing about this, and the 6-phase study plan alone could run past the retirement date | whole page; title "AZ-400 Training \| Azure DevOps Engineer Expert Prep" | **P0** | VERIFIED (learn.microsoft.com AZ-400 study guide; Microsoft Tech Community post 4528356) | Add a banner at once: "AZ-400 retires 1 Feb 2027. Book by mid-January only if you are already near ready; otherwise prepare for AZ-401." Then rebuild the page as `/azure-az-401-certification` with a 301 redirect from this URL. |
| The prerequisite text is correct for AZ-400 but wrong for its successor: AZ-401 requires GH-300 or AZ-104, and AZ-204 is no longer an option | "requires … either the Azure Administrator Associate (AZ-104) or the Azure Developer Associate (AZ-204)"; mistake bullet "without the AZ-104 or AZ-204 prerequisite" | P1 | VERIFIED | Keep it for AZ-400 and add the AZ-401 rule beside it. |
| The domain name is wrong | "**Configure processes and communications**" | P3 | VERIFIED | "Design and implement processes and communications". |
| Misses that pipelines are half the exam, and over-weights instrumentation (the smallest domain at 5–10%) | "Treating instrumentation as a minor topic and losing marks on KQL…" | P2 | VERIFIED (pipelines 50–55%, instrumentation 5–10%) | Say that build and release pipelines are 50–55% of the exam. Reword the instrumentation bullet. |
| The H2 "Volatile exam details" is filler | "…are updated regularly. Read the official AZ-400 study guide…" | P2 | VERIFIED | Replace with the retirement notice and pass mark 700. |

## /terraform-associate-certification

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| The objective list follows the retired **003** structure (9 areas such as "purpose of Terraform" and "Working outside the core workflow"). The current **004** exam has 8 different objectives | bullets "Infrastructure as code concepts and the purpose of Terraform", "Working outside the core workflow – import, state commands, taint/replace…", "Configuration" | P2 | VERIFIED (developer.hashicorp.com/certifications/terraform-associate) | Replace with the 004 list: IaC with Terraform; Terraform fundamentals; Core Terraform workflow; Terraform configuration; Terraform modules; Terraform state management; Maintain infrastructure with Terraform; HCP Terraform. |
| The version hedge is stale. 004 has been the only version since 8 Jan 2026 | "If you are close to a version change, we help you decide whether to book now or wait"; FAQ "Check the HashiCorp certification page for the version currently offered." | P2 | VERIFIED | "The current exam is Terraform Associate (004), based on Terraform 1.12." |
| Logistics withheld although verified: 1 h, USD 70.50, no free retake, valid 2 years, online proctored | H2 "Exam version and logistics" | P2 | VERIFIED | State them with "as of Dec 2026". "No free retake" matters to Indian buyers. |
| "Questions are objective-style, such as multiple choice and multiple select": HashiCorp's page says only "multiple-choice" | — | P3 | VERIFIED | "Multiple-choice questions (some may have more than one answer)", or just "multiple choice". |
| "entry-level": HashiCorp calls it foundational. Fine | — | — | VERIFIED | None. |
| Two raw-URL related chips | `/blog/terraform-state-lock-errors`, `/blog/terraform-interview-questions` | P1 | VERIFIED (dist) | Fix `labelFor`. |

## /gcp-associate-cloud-engineer-certification

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| The intro names a legacy CLI that Google has replaced with `gcloud storage`. The page's own bullet uses `gcloud storage`, so it contradicts itself | "the right gcloud, gsutil or kubectl command" | P3 | SUGGESTION (Google recommends gcloud storage over gsutil) | "the right gcloud or kubectl command" |
| Outdated product name. Cloud Functions has been "Cloud Run functions" since 2024, and the v4.0 exam guide uses the new name | "Cloud Run and Cloud Functions" (×2) | P3 | SUGGESTION | "Cloud Run (services, jobs and Cloud Run functions)". |
| The fee FAQ dodges, and the new cheaper renewal exam is a useful fact | FAQ "These details can change, so we do not list them here." | P2 | VERIFIED (cloud.google.com ACE page) | "As of Dec 2026: 2 hours, 50–60 questions, USD 125, valid 3 years; renewal exam 1 hour, 20 questions, USD 75." |
| The four exam sections match the official ones | — | — | VERIFIED | None. |
| "Google recommends some hands-on experience" can be made precise | — | P3 | VERIFIED | "Google recommends 6+ months of hands-on Google Cloud experience." |

## /devops-mock-interview

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Two raw-URL related chips | `/blog/devops-interview-questions-2026`, `/blog/kubernetes-interview-questions` | P1 | VERIFIED (dist) | Fix `labelFor`. |
| Unsupported generalisation, delivered as fact | "Most candidates know the tools. They fail on depth" | P3 | SUGGESTION | "A common pattern: candidates know the tools but…" |
| The session-length FAQ does not answer the question | "How long is a DevOps mock interview session?" → "It depends on how many rounds you choose." | P3 | VERIFIED | Give a range: "about 60 minutes per round". |
| The page is a near-clone of /aws-mock-interview (see duplication) | — | P2 | VERIFIED | Differentiate, for example with a sample excerpt from a written gap report. |

## /java-mock-interview

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Out-of-date Java scope for Dec 2026. Java 21 and 25 are the LTS releases, and Spring Boot 3/4 are current. Virtual threads, pattern matching, sealed classes and the jakarta namespace are standard interview topics | "**Java 8 and later features:** streams, lambdas, Optional, records"; FAQ "streams, lambdas, Optional and records" | P2 | SUGGESTION | "Modern Java (17/21/25): records, sealed classes, pattern matching for switch, virtual threads; Spring Boot 3+ (Jakarta EE, observability)". |
| Implied track record. The company was founded in 2025, so "many practice rounds" is unverifiable | "After many practice rounds, the same weak spots come up again and again." | P3 | SUGGESTION | "These weak spots come up often in Java interviews:" |
| Raw-URL related chip | `/blog/java-spring-boot-interview-questions` | P1 | VERIFIED (dist) | Fix `labelFor`. |

## /data-engineer-mock-interview

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Raw-URL related chip | `/blog/data-engineer-interview-questions` | P1 | VERIFIED (dist) | Fix `labelFor`. |
| No open table formats beyond Delta (Iceberg) | "file formats like Parquet and Delta" | P3 | SUGGESTION | Add Iceberg. |
| The H1 is bare and duplicates the title keyword only | "Data Engineer Mock Interview" | P3 | SUGGESTION | "Data Engineer Mock Interview: SQL, Spark and Pipeline Design". |

## /system-design-mock-interview

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| The H1 is bare, the same as the title | "System Design Mock Interview" | P3 | SUGGESTION | "System Design Mock Interview for Senior and Lead Engineers". |
| The description is fine, but "learn how seniors are judged" is awkward | description | P3 | SUGGESTION | "…and see how senior candidates are scored." |
| No AI/LLM system prompts (for example designing a RAG or LLM-serving system), which are increasingly common in 2026 design rounds | "Others on request: notification service…" | P3 | SUGGESTION | Add "an LLM-backed search/RAG service" to the list. |
| Content is otherwise strong and specific. No factual issues | — | — | VERIFIED | None. |

## /aws-mock-interview

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| Raw-URL related chip | `/blog/aws-interview-questions` | P1 | VERIFIED (dist) | Fix `labelFor`. |
| Highlight order differs from every other page ("IST, UK & US" vs "IST, US & UK"). Trivial | highlight | P3 | VERIFIED | Standardise. |
| Steps 3–5 copy /devops-mock-interview almost word for word | "no notes, follow-up questions and a time limit"; "You can book another round later to check that the gaps are closed." | P2 | VERIFIED | Rewrite with AWS-specific detail (for example whiteboarding a two-AZ VPC). |
| The title has no brand. That is acceptable, but every sibling page has one | "AWS Mock Interview with a Working Cloud Engineer" | P3 | SUGGESTION | Optional: "AWS Mock Interview with a Cloud Engineer \| CloudOpsDesk" (52). |

## /devops-resume-writing

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| The ATS claim implies a pass or guarantee. There is no universal "ATS keyword check", and the page body itself correctly says only that the format *parses* | description: "passes ATS keyword checks" | P2 | VERIFIED | "…uses an ATS-friendly layout that parses cleanly, with keywords only where they are true…" |
| No turnaround time, and revisions are unbounded. Buyers always ask both | highlight "Revisions based on your feedback"; steps give no timeline | P2 | VERIFIED (absent) | State "first draft in N working days; up to N revision rounds". |
| Risky ethical framing: "described like real work" can read as passing projects off as employment | "home-lab or certification projects described like real work, with honest scope." | P3 | SUGGESTION | "…described with the same detail as work projects, clearly labelled as personal projects." |
| Raw-URL related chip | `/blog/devops-resume-guide` | P1 | VERIFIED (dist) | Fix `labelFor`. |
| The "Before/After" monitoring example claims an outcome with no metric, which weakens the "real numbers" message | "reducing noise by removing duplicate alerts." | P3 | SUGGESTION | "…cutting pages per week from ~40 to ~12 (use your real numbers)". |

## /fresher-it-resume-writing

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| The highlight wording invites misrepresentation for freshers | "Projects written like real work" | P2 | SUGGESTION | "Projects described clearly: stack, scope, your role". |
| Keyword-stuffed H1 and bolded keywords | H1 "Resume for Freshers in IT: Writing Service in India"; intro "**resume for freshers in IT** … **fresher resume writing service in India**" | P3 | VERIFIED | H1 "Fresher IT Resume Writing Service in India". Drop the bold. |
| No turnaround or revision count | "We revise based on your feedback" | P2 | VERIFIED (absent) | Same as the DevOps resume row. |
| AZ-900 and AWS Cloud Practitioner advice is current (CLF-C02, AZ-900 still offered). No issue | — | — | VERIFIED | None. |

## /software-engineer-resume-writing

| Issue | Quote/evidence | Severity | Verified/Suggestion | Recommended fix |
|---|---|---|---|---|
| The description is over the limit at 165 chars | "Resume writing service for software engineers: backend, frontend, full stack and mobile. Achievement-led bullets, ATS-friendly layout, written by working developers." | P3 | VERIFIED (measured) | "Resume writing for software engineers: backend, frontend, full stack and mobile. Achievement-led bullets, ATS-friendly layout, written by working developers." (157) |
| Awkward phrasing | "One page is usually enough for under about ten years of experience" | P3 | VERIFIED | "One page is usually enough below roughly ten years of experience…" |
| A pricing note used as a highlight chip is weak | highlight "Quotes in INR, USD or GBP" | P3 | SUGGESTION | Replace with "India, US & UK formats". |
| No turnaround or revision count | steps 3–5 | P2 | VERIFIED (absent) | As above. |
| No link to a frontend/full-stack mock, only Java and system design. Fine given what exists | — | — | — | None. |

---

## Cross-page duplication (measured)

| Pattern | Measured examples | Severity | Fix |
|---|---|---|---|
| The same duration parenthetical on every training FAQ | "(an hour on weekdays plus weekend practice)" appears **8×** in training.ts (hub plus 7 courses), always after "about 6-8 hours a week" | P3 | State it once on /training. Course pages say "about 6–8 hours a week". |
| The weekend FAQ is cloned with zero information | 7 training pages: "Are weekend batches available?" / "Do you run weekend Terraform classes?" → "Ask us about current weekend…". This also conflicts with the AZ-104 highlight "Evening & weekend sessions" and the mentorship "Weekends are off" | P2 | Decide on one true answer. Delete the FAQ where it adds nothing. |
| The "Ask us about recordings" closer is cloned | "Ask us if you need recordings." / "Ask us about recordings if you need them." closes the "How classes run" section on 7 training pages | P3 | State the recordings policy once. |
| The certification pages share one skeleton | All 7 cert pages have the same five bullets **Study plan / Hands-on labs / Practice questions / Weak-area review / Exam-day tips**, a "Study plan by phase" numbered list, a "Common X mistakes" list, a "check the official page" H2 with no numbers, and a dumps FAQ ("We do not use dumps" ×7; "We do not use exam dumps." in 6 intros; "No exam dumps"/"No dumps" in 6 highlights and 6 descriptions) | P2 | Replace the "check the official page" H2 with a verified "Exam facts (as of Dec 2026)" table per exam, which differentiates the pages and answers the top query. Keep the no-dumps stance in one FAQ, not in description + intro + highlight + FAQ. |
| The shift line is cloned | "IST, US & UK shifts/time slots" or "in IST, US or UK hours" appears in highlights or intros on 19 of 24 pages | P3 | Keep it in highlights. Remove it from intros. |
| The DevOps and AWS mock pages are near-clones | Steps: "We agree on the rounds and a time slot in IST, US or UK hours." vs "We agree the rounds and a time slot in IST, UK or US hours."; "You can book a second round later to check whether the gaps are closed." vs "You can book another round later to check that the gaps are closed."; the FAQ "Will the questions match…" → "We do not claim to know any company's exact/actual questions" on both | P2 | Rewrite the AWS page process around AWS-specific rounds (design whiteboard, IAM policy reading). |
| The resume pages share copy | "Send your current resume and two or three job descriptions you are targeting on WhatsApp." identical on DevOps and SWE; FAQ "Do you add skills I do not have? No. Listing tools you cannot discuss tends to fail you in the technical round." identical on both; "A stronger resume brings tougher questions" vs "A better resume brings harder questions" | P3 | Vary the process and FAQ. Add page-specific detail such as turnaround. |
| Bolded keyword in the first sentence on every interview and resume page | "A **DevOps mock interview** is…", "Our **Java mock interview**…", "A **data engineer mock interview**…", "A **system design mock interview**…", "An **AWS mock interview**…", "Our **DevOps resume writing service**…", "Our **software engineer resume writing**…", plus mentorship | P3 | Remove the bold. It reads as SEO copy and does nothing for ranking. |
| "Not X" negative-parallelism tic across pages | "not just watch videos about it" (/training), "Build Real Infrastructure, Not Slides" (/aws-training H1), "not by memorising answers" (SAA), "with kubectl, not theory" (k8s), "not on hype" (AI/ML), "not by…" etc. | P3 | Keep at most one per page. |

## Top priorities

1. **P0** /azure-az-400-certification: AZ-400 retires on 1 Feb 2027 (replaced by AZ-401). Add a notice now and plan the AZ-401 page. Fix the AZ-400 references on /azure-training and /azure-az-104-certification (P1).
2. **P1** The related-links bug renders raw `/blog/...` URLs as link text on 15 pages. It is a one-function fix in `pages/LandingPage.tsx`.
3. **P1** /kubernetes-training (and the DevOps Kubernetes module) teaches Ingress only. Ingress NGINX was retired in March 2026 and the CKA tests Gateway API.
4. **P2** The Terraform Associate page lists the retired 003 objectives. The current exam is 004 (Terraform 1.12, USD 70.50, 1 h, 2-year validity).
5. **P2** All 7 certification pages refuse to give exam facts that are verified and stable. Add a dated "Exam facts" table per page. Also: the DOP-C02 page uses the old "SysOps" name, the resume pages give no turnaround or revision limits, and the DevOps resume description says "passes ATS keyword checks".
