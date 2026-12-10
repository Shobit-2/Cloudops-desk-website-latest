# C. Blog-by-blog audit (21 posts)

Audit date: 10 Dec 2026. Every post was read in full: paragraphs, code, links and metadata. Technical claims were checked against official documentation, and the source is cited for each finding. Markings: **VERIFIED** = checked; **SUGGESTION** = improvement. Severity: P0 critical · P1 high · P2 medium · P3 low.

---

## Blog audit, batch 1 (cloudopsdesk.in), checked 2026-12-10

Scope: devops-interview-questions-2026, what-is-it-job-support, kubernetes-production-troubleshooting, terraform-state-lock-errors, jenkins-pipeline-failures, devops-resume-guide.
Method: I read the full source in `data/blogPosts.tsx` (lines 31–996), parsed the built `dist/blog/<slug>.html` for title, meta, H1, headings, image alt text and links, checked that every internal link resolves to a file in `dist/`, made an HTTP request to every external link (all 23 return 200), and checked the non-obvious claims against official docs.

Site-wide notes (they apply to all six posts, so they are not repeated per post):
- Each page has exactly one H1. Below it, H2/H3 are in logical order. The template adds `References`, `Related articles` and `Start Your Transformation` as H2s after the body. SUGGESTION P3: "Start Your Transformation" is a generic marketing H2. Make it a non-heading element or give it a specific heading.
- The cover image alt text is auto-generated as "`<Category>` cover: `<Title>`" (e.g. "Tutorial cover: How to Fix Terraform State Lock and Drift Errors"). It only repeats the title and does not describe the image. SUGGESTION P3: write a short alt that describes the image, or use `alt=""` if the image is decorative.
- No post emits FAQPage schema. This matters only for what-is-it-job-support, the one post with an FAQ. Google limits FAQ rich results to government and health sites, so this is a SUGGESTION P3 at most.
- All internal links resolve to real files in `dist/`. No broken links were found.

---

## Post 1: devops-interview-questions-2026

### 1 Title and URL
"Top 15 DevOps Interview Questions for 2026 (With Answers)": https://cloudopsdesk.in/blog/devops-interview-questions-2026
- Title: 57 chars. Meta description: 156 chars. Canonical is correct. 1 H1. The count of 15 matches the H3s.

### 2 Overall quality
6.5/10. The answers are accurate and current (S3 `use_lockfile`, OIDC, `-refresh-only`), but several are one or two sentences and read as headlines rather than model answers.
The year in the slug and title goes stale in three weeks. One promise in the intro ("Each section links…") is not kept.

### 3 Technical inaccuracies
None found. I checked: DynamoDB locking deprecated in favour of `use_lockfile` (HashiCorp S3 backend doc), exit 137 = SIGKILL, the probe semantics (kubernetes.io probes page), the four golden signals (Google SRE book).

### 4 Grammar and language
- "Still asked." (Q15) is a sentence fragment. P3.
- "with the kind of answer that gets a "yes" from the panel" is a salesy, unverifiable promise. P3 SUGGESTION.

### 5 Outdated information
- The slug, title and H1 are tied to "2026", and the post was published 2026-12-07. From January 2027 the title reads as last year's list. SUGGESTION P2: drop the year from the title (keep the slug, or 301 it), or plan a "2027" refresh with a redirect.
- Q15 "DNS resolution, TCP and TLS handshake" ignores HTTP/3 over QUIC (UDP), which a 2026 panel may probe. SUGGESTION P3.

### 6 SEO issues
- The intro says "Each section links to a longer question bank if you want to go deeper." The "Monitoring and incidents" section (Q12–Q13) has no link. VERIFIED from source lines 137–147. P3.
- The meta description says "The DevOps interview questions hiring teams actually ask". This is an unsupported claim; "actually" is filler. SUGGESTION P3.
- The probes reference URL (`/docs/concepts/configuration/liveness-readiness-startup-probes/`) redirects to `/docs/concepts/workloads/pods/probes/`. Update it to the final URL. VERIFIED (curl). P3.

### 7 Missing information
- Q11 (modules), Q12 (monitoring) and Q15 (URL) are 1–3 sentences each and have no example answer or follow-up. Interview-prep readers expect "what a strong answer includes" and "common follow-ups". SUGGESTION P2.
- The page has no internal link to `/blog/devops-resume-guide` (it links only to the resume service) or to `/blog/jenkins-pipeline-failures` (a natural fit for Q1/Q13). SUGGESTION P3.
- Observability tooling (Prometheus/Grafana/OpenTelemetry) and platform engineering get no question, even though 2026 JDs commonly ask about them. SUGGESTION P3.

### 8 Sentences to correct
| Quote | Problem | Suggested wording | Severity | Verified/Suggestion |
|---|---|---|---|---|
| "Each section links to a longer question bank if you want to go deeper." | False for "Monitoring and incidents" | "Most sections link to a longer question bank…", or add a link in the monitoring section | P3 | VERIFIED |
| "Still asked." | Fragment | "This classic still comes up." | P3 | Suggestion |
| "Top 15 DevOps Interview Questions for 2026 (With Answers)" | Year goes stale on 1 Jan 2027 | "Top 15 DevOps Interview Questions (With Sample Answers)" | P2 | Suggestion |
| "DNS resolution, TCP and TLS handshake, HTTP request to a load balancer…" | Omits HTTP/3/QUIC | "…TCP and TLS handshake (or QUIC for HTTP/3)…" | P3 | Suggestion |

### 10 Overall recommendation
Revise. Deepen the thin answers, fix the year and the intro claim, and add 2 internal links.

---

## Post 2: what-is-it-job-support

### 1 Title and URL
"What Is IT Job Support? How It Works and Who It Is For": https://cloudopsdesk.in/blog/what-is-it-job-support
- Title: 54 chars. Meta description: 140 chars (at the floor). 1 H1. Headings are logical (H2 sections, H3 FAQ items, H3 example).

### 2 Overall quality
7/10. Clear, honest and ethically careful, with a good worked example.
It never mentions screen sharing, which is how the company's own service pages say sessions run. That leaves the confidentiality advice incomplete and inconsistent with the service.

### 3 Technical inaccuracies
None found.

### 4 Grammar and language
- "Engineers whose working hours differ from their team's, such as someone working with a US or UK team from India, who need help outside local hours." Two relative clauses stacked on one subject; awkward. P3.
- "If you could not defend a change in a code review, it is not ready to be yours." Awkward. P3.

### 5 Outdated information
None found.

### 6 SEO issues
- The meta description is 140 chars, at the bottom of the target range, and does not include "online job support" or "India", the terms this audience searches. SUGGESTION P3.
- The page has an FAQ section but no FAQPage schema (see the site-wide note). SUGGESTION P3.
- It does not link to any other blog post. The troubleshooting posts (Kubernetes, Terraform, Jenkins) are concrete examples of "typical areas of support". SUGGESTION P3.

### 7 Missing information
- **The screen-share model is not mentioned.** `dist/job-support.html` and `dist/devops-job-support.html` say "Share your task or issue via screen share" and "we guide over screen share". The post says "Do not share proprietary source code, customer data, internal documents… unless your employer allows it". Screen-sharing your employer's code and consoles is exactly that kind of sharing, yet the post's "How a job support session works" never says how sessions are conducted. VERIFIED (grep of the built service pages). P2. Add a paragraph on what is and is not appropriate to show on a screen share.
- There is no indication of price range or typical hours (e.g. INR/USD per hour or month), which is a primary question for this search intent. SUGGESTION P2.

### 8 Sentences to correct
| Quote | Problem | Suggested wording | Severity | Verified/Suggestion |
|---|---|---|---|---|
| "You describe the task (a failing pipeline, a Terraform change, a Spark job, a test framework) and work through it together." | Hides the delivery method; the service pages say sessions are via screen share | "You describe the task… and work through it together, usually over a screen share. Show only what your employer allows; use a sandbox copy where you can." | P2 | VERIFIED |
| "Engineers whose working hours differ from their team's, such as someone working with a US or UK team from India, who need help outside local hours." | Awkward stacked clauses | "Engineers in India working US or UK hours who need help outside Indian business hours." | P3 | Suggestion |
| "If you could not defend a change in a code review, it is not ready to be yours." | Awkward | "If you could not defend a change in code review, do not submit it." | P3 | Suggestion |

### 10 Overall recommendation
Keep, with a small revision: add the screen-share/confidentiality paragraph and indicative pricing.

---

## Post 3: kubernetes-production-troubleshooting

### 1 Title and URL
H1 "Kubernetes Troubleshooting in Production: CrashLoopBackOff, OOMKilled, Pending and More" (88 chars). `<title>` uses seoTitle "Fix CrashLoopBackOff, OOMKilled & Pending Pods in Kubernetes" (60 chars, at the limit). https://cloudopsdesk.in/blog/kubernetes-production-troubleshooting
- Meta description: 155 chars. 1 H1, all H2s.

### 2 Overall quality
7.5/10. Accurate, current (EndpointSlices, Endpoints deprecation in 1.33, `kubectl debug --target`, JVM `MaxRAMPercentage`) and command-led.
One scheduler event is mapped to the wrong cause, a couple of diagnoses are oversimplified, and at ~800 words it is short for a "production troubleshooting" guide.

### 3 Technical inaccuracies
- **Pending / PVC section mixes two different scheduler events.** The post says: "pod has unbound PersistentVolumeClaims: the StorageClass is missing or, on EKS, the EBS CSI driver is not installed or the volume is in a different availability zone." The scheduler emits "pod has unbound immediate PersistentVolumeClaims" when a claim is not bound. A PV in another AZ is already bound and fails with a different reason, "node(s) didn't match PersistentVolume's node affinity" (older versions: "had volume node affinity conflict"). VERIFIED against kubernetes/kubernetes `pkg/scheduler/framework/plugins/volumebinding/volume_binding.go` and `binder.go` (ErrReasonNodeConflict). P2.
- "Liveness probe failures in Events: the probe fires before the app is ready. Add a startup probe or increase `initialDelaySeconds`." This presents one cause as the only one. Liveness also fails when the app deadlocks, when `timeoutSeconds` (default 1s) is too short under load, or when the probe checks a dependency (the interview post itself warns about this). SUGGESTION P2.
- "Exit code 137 … otherwise a failing liveness probe is a common cause." On a liveness failure the kubelet sends SIGTERM first and SIGKILL only after the grace period, so a well-behaved app exits 143, not 137. SUGGESTION P3.
- "No logs at all: often a wrong command or entrypoint (exit code 127 means the binary was not found…)" With containerd, a missing entrypoint binary usually fails at start with `reason: StartError` / `RunContainerError` and exit code 128. 127 appears when a shell wrapper runs a missing command. SUGGESTION P3 (not verified against a source).

### 4 Grammar and language
None found. The prose is tight.

### 5 Outdated information
- SUGGESTION P3: also show `kubectl events --for pod/<pod>`, the dedicated command, alongside `kubectl get events --sort-by=.lastTimestamp`.

### 6 SEO issues
- The seoTitle is exactly 60 chars; adding "Kubernetes" at the front pushes the key term late. Acceptable. SUGGESTION P3: "Kubernetes Troubleshooting: CrashLoopBackOff, OOMKilled, Pending" (61), or keep as is.
- It links to no other blog post except the Kubernetes interview questions. It could link `/blog/devops-interview-questions-2026` (Q5–Q7 reference this post) and `/blog/docker-interview-questions`. SUGGESTION P3.

### 7 Missing information
- Common production failures are not covered: node NotReady, a Deployment rollout stuck (`ProgressDeadlineExceeded`, `kubectl rollout status`), CPU throttling (limits causing latency), RBAC "forbidden" errors, and HPA not scaling (no metrics). For a post titled "…and More", 4 min is thin. SUGGESTION P2.
- The ImagePullBackOff section gives no command (e.g. `kubectl describe pod` event text such as "manifest unknown" vs "unauthorized"). SUGGESTION P3.

### 8 Sentences to correct
| Quote | Problem | Suggested wording | Severity | Verified/Suggestion |
|---|---|---|---|---|
| "pod has unbound PersistentVolumeClaims: the StorageClass is missing or, on EKS, the EBS CSI driver is not installed or the volume is in a different availability zone." | AZ mismatch produces a different event ("node(s) didn't match PersistentVolume's node affinity") | "pod has unbound immediate PersistentVolumeClaims: the StorageClass is missing or, on EKS, the EBS CSI driver is not installed. node(s) didn't match PersistentVolume's node affinity: the volume is in a different availability zone from the available nodes; use `volumeBindingMode: WaitForFirstConsumer`." | P2 | VERIFIED |
| "Liveness probe failures in Events: the probe fires before the app is ready. Add a startup probe or increase initialDelaySeconds." | Oversimplified; misses timeouts, hangs and dependency checks | "…either the probe starts before the app is ready (add a startup probe), the timeout is too short under load (raise `timeoutSeconds`), or the endpoint checks a dependency (make liveness check only the process itself)." | P2 | Suggestion |
| "otherwise a failing liveness probe is a common cause." | Liveness kills start with SIGTERM; 137 only if the app ignores it | "…otherwise something sent SIGKILL, e.g. a liveness-probe restart where the app did not exit on SIGTERM within the grace period." | P3 | Suggestion |

### 10 Overall recommendation
Revise. Fix the PVC event mapping and broaden the liveness diagnosis, then add 3–4 more failure modes to justify "production" and "and more".

---

## Post 4: terraform-state-lock-errors

### 1 Title and URL
"How to Fix Terraform State Lock and Drift Errors": https://cloudopsdesk.in/blog/terraform-state-lock-errors
- Title: 48 chars. Meta description: 154 chars. 1 H1, logical H2s.

### 2 Overall quality
6.5/10. The locking material is strong and current (`use_lockfile` experimental in 1.10, GA in 1.11, DynamoDB deprecated; `removed` blocks in 1.7; import blocks in 1.5).
The "newer than current" section describes an error that modern 1.x binaries do not raise in the example given, and the S3 restore recipe will fail as written.

### 3 Technical inaccuracies
- **The version-mismatch section uses an example that does not happen on modern Terraform.** The post's example error is "state snapshot was created by Terraform v1.9.0, which is newer than current v1.5.7". The strict CLI-version check on state was relaxed in later v0.13.x and v0.14.x. HashiCorp's Martin Atkins wrote that those versions "will accept any state snapshot created by a version greater than the first one that introduced this relaxation… as long as the state snapshot format remains at the current version 4". All 1.x releases still write format 4, so v1.5.7 does not reject a v1.9.0 snapshot on version grounds. The real downgrade failures today are provider-schema errors (e.g. "Resource instance managed by newer provider version") or new language features. The sentence "It is most common with old (pre-1.0) binaries, but the fix is the same for any version" understates this. VERIFIED: https://discuss.hashicorp.com/t/running-apply-with-different-terraform-patch-versions/20143 and the v1.x compatibility promises page ("You might also be able to downgrade to an earlier v1.x release, but that isn't guaranteed"). P1.
- **The S3 restore recipe fails in the common case.** The code block ends with `terraform state push restored.tfstate`. An older "last good" version has a lower serial than the current state, and the post itself says "state push refuses a file with a lower serial". So the push as shown is rejected unless the current state is gone. The recipe needs `-force` (after backup), or the reader must bump the serial. VERIFIED: the logic follows from the post's own statement, which matches the `state push` docs. P2.

### 4 Grammar and language
- "Here is how to fix the errors engineers hit most often, and how to avoid them." Generic opener. P3 SUGGESTION.

### 5 Outdated information
- See the version-mismatch item in section 3. It describes a pre-0.14 behaviour as current. P1.

### 6 SEO issues
- The title promises "Drift", but the drift section is three sentences. Searchers looking for drift fixes get little. SUGGESTION P2.
- The References list cites the 1.11 upgrade guide (`/language/v1.11.x/upgrade-guides`), a versioned URL. Fine, but the current S3 backend page already covers `use_lockfile`. P3.
- It does not link to `/blog/devops-interview-questions-2026`, which links here. SUGGESTION P3.

### 7 Missing information
- Drift: there is no mention of `terraform apply -refresh-only` to accept real-world changes into state, or of drift detection in HCP Terraform. SUGGESTION P2.
- The note that, with `use_lockfile`, the lock object is `<key>.tflock` (useful when "look at the lock where it lives") is missing, as is the S3 IAM permission needed on that object. SUGGESTION P3.

### 8 Sentences to correct
| Quote | Problem | Suggested wording | Severity | Verified/Suggestion |
|---|---|---|---|---|
| "The full message reads like state snapshot was created by Terraform v1.9.0, which is newer than current v1.5.7; upgrade to Terraform v1.9.0 or greater to work with this state." | Fabricated example: 1.x binaries accept newer format-4 snapshots | Use a realistic pre-0.14 example (e.g. "created by Terraform v0.14.5, which is newer than current v0.13.0"), and add: "On Terraform 1.x you will more often see 'Resource instance managed by newer provider version'; fix it by upgrading the provider." | P1 | VERIFIED |
| "It is most common with old (pre-1.0) binaries, but the fix is the same for any version." | Misleading; the CLI check only exists in old binaries (≤ early 0.13/0.12) | "You will only see this with very old binaries (0.12 to early 0.13); on 1.x, version skew shows up as provider or feature errors instead." | P1 | VERIFIED |
| "terraform state push restored.tfstate" (code block) | Rejected when the restored file has a lower serial, which is the normal case | Add a line: "Because the restored file is older, Terraform rejects it unless you run `terraform state push -force restored.tfstate` after taking a `state pull` backup." | P2 | VERIFIED |
| "Run terraform plan -refresh-only to see what changed in the real world. Then decide: if the manual change should stay, update the code to match; if not, run a normal apply to revert it." | Missing the step that records drift in state | "…if the change should stay, update the code and run `terraform apply -refresh-only` to record it in state…" | P2 | Suggestion |

### 10 Overall recommendation
Revise. Rewrite the version-mismatch section and fix the restore recipe, then expand drift.

---

## Post 5: jenkins-pipeline-failures

### 1 Title and URL
"Common Jenkins Pipeline Failures and How to Fix Them": https://cloudopsdesk.in/blog/jenkins-pipeline-failures
- Title: 52 chars. Meta description: 143 chars. 1 H1, logical H2s.

### 2 Overall quality
8/10. The broadest and most accurate post in the batch. Java 21 minimum is correct, Kaniko archived is correct, `sh -xe` is correct, the `@NonCPS` example is correct.
One fix (move sandbox-blocked code into a shared library) is misleading without the trusted-library caveat, and there is some repetition.

### 3 Technical inaccuracies
- **"Scripts not permitted to use method…" fix.** The post says "a better fix is to move the logic into a shared library or a shell step." Only global, trusted libraries run outside the sandbox. "Folder-scoped libraries are always 'untrusted'" and "untrusted global libraries… run in the Groovy sandbox just like typical Pipeline scripts". So moving code into a folder-level or untrusted library gives the same error. VERIFIED: https://www.jenkins.io/doc/book/pipeline/shared-libraries/. P2.

### 4 Grammar and language
- Repetition: "Always start by reading the full console output from the first error, not the last line." (intro) is repeated as "Find the first error in the console output, not the last line." (debug routine step 1). P3.
- "an `input` step inside an agent block is a common culprit" (executor section) is repeated in "put `input` steps outside an agent block so they do not hold an executor" (hang section). P3.

### 5 Outdated information
None found. I checked: Java 21/25 are the supported versions and Java 17 support ended with 2.541.3 LTS / 2.544 weekly (jenkins.io Java support policy). The Kaniko repo is archived (GitHub API: `archived: true`, last push 2025-06-03).

### 6 SEO issues
- The meta description (143) lists only 5 of the ~15 errors covered. It could name "NotSerializableException" or "script returned exit code 1", which are high-volume queries. SUGGESTION P3.
- There are no links to `/blog/kubernetes-production-troubleshooting` (relevant to K8s agents) or `/blog/docker-interview-questions`. SUGGESTION P3.

### 7 Missing information
- The Kaniko line could name the maintained fork (Chainguard's `kaniko` fork) so readers know where to go. SUGGESTION P3.

### 8 Sentences to correct
| Quote | Problem | Suggested wording | Severity | Verified/Suggestion |
|---|---|---|---|---|
| "An admin can approve it under In-process Script Approval, but a better fix is to move the logic into a shared library or a shell step." | Only trusted (global, not folder-level) libraries bypass the sandbox | "…a better fix is to move the logic into a trusted global shared library (folder-level libraries still run in the sandbox) or into a shell step." | P2 | VERIFIED |
| "Find the first error in the console output, not the last line." | Repeats the intro almost verbatim | "Find the first error in the console output; search for 'ERROR' or 'Exception'." | P3 | Suggestion |

### 10 Overall recommendation
Keep. Make one P2 fix and remove the repetition.

---

## Post 6: devops-resume-guide

### 1 Title and URL
"How to Write a DevOps Resume That Gets Interview Calls": https://cloudopsdesk.in/blog/devops-resume-guide
- Title: 54 chars. Meta description: 141 chars. 1 H1, logical H2s.

### 2 Overall quality
7.5/10. Practical, specific and honest ("Only use numbers you can explain"). The certification validity facts check out.
It has no full sample resume, and a few claims are asserted without support.

### 3 Technical inaccuracies
None found. I checked: AWS certifications are valid for 3 years (aws.amazon.com recertification). The LF 24-month period applies to exams taken from 1 April 2024 (LF policy page). Terraform Associate (004) is the current exam and is valid 2 years (developer.hashicorp.com).

### 4 Grammar and language
- "Recruiters spend seconds on a first read and most companies filter resumes through an applicant tracking system (ATS) first." Two unsourced generalisations. Many Indian SMEs and referral hires skip an ATS. SUGGESTION P3.

### 5 Outdated information
- The skills example and bullet guidance include no 2026-era areas common in DevOps JDs: DevSecOps/supply-chain (SBOM, image signing), platform engineering/IDPs (Backstage), FinOps, and OpenTelemetry. The interview post lists supply chain as a topic, so the resume guide should too. SUGGESTION P3.

### 6 SEO issues
- The meta description is 141 chars, at the floor. "ATS-friendly" and "examples" are likely query terms and are missing. SUGGESTION P3.
- There is no complete sample resume or template, which is the dominant intent for "DevOps resume" searches. SUGGESTION P2.

### 7 Missing information
- A full one-page example (fresher and experienced) is missing. SUGGESTION P2.
- No guidance on how to describe on-call/SRE metrics (MTTR, uptime SLO) in bullets, although the summary section mentions SRE roles. SUGGESTION P3.

### 8 Sentences to correct
| Quote | Problem | Suggested wording | Severity | Verified/Suggestion |
|---|---|---|---|---|
| "Recruiters spend seconds on a first read and most companies filter resumes through an applicant tracking system (ATS) first." | Unsourced absolute claim | "Recruiters skim resumes quickly, and many companies, especially larger ones and job portals, screen them through an applicant tracking system (ATS) first." | P3 | Suggestion |
| "Cloud: AWS (EC2, EKS, IAM, VPC, RDS), Azure (AKS)…" (skills block) | No security or supply-chain line | Add "Security: Trivy, SBOM (Syft), image signing (Cosign), IAM least privilege" | P3 | Suggestion |

### 10 Overall recommendation
Keep. Add a full sample resume and a 2026-current skills line.

---

## Sources consulted
- https://www.jenkins.io/doc/book/platform-information/support-policy-java/ (Java 21/25 supported, Java 17 ended 2.541.3/2.544)
- https://www.jenkins.io/doc/book/pipeline/shared-libraries/ (folder-scoped libraries untrusted, sandboxed)
- https://api.github.com/repos/GoogleContainerTools/kaniko (archived: true, last push 2025-06-03)
- https://discuss.hashicorp.com/t/running-apply-with-different-terraform-patch-versions/20143 (state version check relaxed in later 0.13/0.14, format v4)
- https://developer.hashicorp.com/terraform/language/v1-compatibility-promises (downgrade within v1.x not guaranteed)
- https://developer.hashicorp.com/terraform/language/backend/s3 (use_lockfile, DynamoDB deprecation)
- https://developer.hashicorp.com/certifications/terraform-associate (004, 2-year validity)
- https://training.linuxfoundation.org/certification-policy-change-2024/ (24-month period from 1 Apr 2024)
- https://raw.githubusercontent.com/kubernetes/kubernetes/master/pkg/scheduler/framework/plugins/volumebinding/volume_binding.go and binder.go (scheduler event strings)
- https://kubernetes.io/docs/tasks/administer-cluster/dns-debugging-resolution/ (dnsutils commands)
- HTTP status checks (curl) on all 23 external links in the six posts: all 200; one (probes doc) redirects
- Built pages in /Users/gkmit/code/practice/Cloudops-desk-website-latest/dist/ (blog/*.html, job-support.html, devops-job-support.html)


---

## Blog audit, batch 2: AWS, Kubernetes, Terraform, Azure, Data Engineer interview questions

Audit date: 2026-12-10. Source file: `data/blogPostsInterview.tsx` (lines 7-1217). Built pages: `dist/blog/<slug>.html`.

Checks that apply to all five posts (not repeated per post unless something differs):
- All internal links (37 unique targets across the five posts) resolve to a real file in `dist/`. VERIFIED (shell check of every `A to=` target).
- All 25 external source URLs return HTTP 200. The Kubernetes probes URL (`/docs/concepts/configuration/liveness-readiness-startup-probes/`) redirects to `/docs/concepts/workloads/pods/probes/`. VERIFIED (curl).
- Each page has one H1, H2 sections, and H3 questions. Canonical and og:image are present. Schema is BlogPosting + BreadcrumbList. There is no FAQPage schema and no FAQ section. VERIFIED (built HTML).
- Cover image alt follows a template: "Interview Prep cover: <title>". It repeats the title and says nothing about the image. SUGGESTION (P3): describe what the image shows, or use alt="" if it is decorative.
- None of the five posts has a FAQ block. Google has limited FAQ rich results to authoritative government and health sites since 2023, so adding FAQPage schema would gain little. The numbered Q&A format already covers that search intent. SUGGESTION only: no action needed.

---

## Post 1: AWS Interview Questions and Answers (2026 Edition)

### 1 Title and URL
- URL: https://cloudopsdesk.in/blog/aws-interview-questions
- `<title>`: "AWS Interview Questions and Answers (2026 Edition)" (50 chars, OK)
- Meta description: 158 chars (OK)
- Dates: published 2026-12-06, updated 2026-12-08. About 1,930 words, labelled "10 min read".

### 2 Overall quality
**7/10.** Tight, accurate answers on IAM, VPC, storage and security, with clean code.
One P1: the Lambda timeout fact went out of date three weeks before the "updated" date. Two questions also sit under the wrong H2.

### 3 Technical inaccuracies
- **P1, VERIFIED: the Lambda maximum timeout is no longer 15 minutes.** The post says "Remember the 15-minute maximum timeout: long jobs belong in Step Functions, ECS or Batch." On 19 Nov 2026 AWS raised the limit for on-demand Event Functions to 30 minutes for synchronous, asynchronous and ESM invocations. On Lambda Managed Instances, async and ESM invocations can run up to 90 minutes (since Sept 2026). Durable functions can run up to 1 year. AWS wording: "AWS Lambda now supports a 30-minute function timeout for Event Functions that run on demand, doubling the previous 15-minute limit". Source: https://aws.amazon.com/blogs/compute/announcing-30-minute-timeout-for-on-demand-aws-lambda-event-functions/ (published 2026-11-19). The post was "updated" on 2026-12-08, so a reader will take 15 minutes as current.
- **P3, VERIFIED: the regional NAT Gateway claim is understated.** The post says it "does not need a public subnet in each AZ". The AWS docs say "you do not need a public subnet in your VPC to host a regional NAT Gateway". It needs no public subnet at all. Source: https://docs.aws.amazon.com/vpc/latest/userguide/nat-gateways-regional.html. The same page says regional NAT gateways do not support private NAT. That is a useful caveat the post leaves out.

### 4 Grammar and language
- **P3, VERIFIED:** "book a AWS mock interview" (rendered text in `dist/blog/aws-interview-questions.html`). It should be "book an AWS mock interview".
- No AI-pattern wording or keyword stuffing found. The prose is plain and direct.

### 5 Outdated information
- Lambda 15-minute timeout (see section 3). P1.
- **SUGGESTION (P2):** Q10 sends long jobs to "Step Functions, ECS or Batch" but leaves out Lambda durable functions. These are AWS's own answer for long-running, checkpointed multi-step work (up to 1 year per execution). Source: https://docs.aws.amazon.com/lambda/latest/dg/durable-functions.html

### 6 SEO issues
- **P2, VERIFIED: questions sit under the wrong H2.** "16. SQS vs SNS vs EventBridge?" is under the H2 "Storage and databases". Messaging is neither storage nor a database. Move it to its own H2 ("Messaging and integration") or to "Architecture scenarios". This weakens the outline Google reads from headings.
- Title, description and heading count are fine. No broken links.

### 7 Missing information
- SUGGESTION (P3): Q19 (S3 403 debugging) misses the most common surprise. S3 returns 403 instead of 404 for a missing key when the caller lacks `s3:ListBucket`. Add one bullet.
- SUGGESTION (P3): Q11/Q16 could mention EKS Auto Mode, which runs Karpenter-based node management for you, as the current low-ops EKS option.
- SUGGESTION (P3): SnapStart for Python and .NET has caching and restore charges; for Java it has no extra cost. That is worth one clause, because interviewers ask about cost. Source: https://docs.aws.amazon.com/lambda/latest/dg/snapstart.html

### 8 Sentences to correct

| Quote | Problem | Suggested wording | Severity | Verified/Suggestion |
|---|---|---|---|---|
| "Remember the 15-minute maximum timeout: long jobs belong in Step Functions, ECS or Batch." | Out of date since 19 Nov 2026 (30 min on demand, 90 min async/ESM on Managed Instances, 1 year for durable executions) | "Lambda Event Functions now time out at 30 minutes on demand (90 minutes for async and event-source invocations on Lambda Managed Instances). For longer multi-step work use Lambda durable functions or Step Functions, and use ECS or Batch for heavy long-running compute." | P1 | Verified |
| "Since late 2025 AWS also offers a regional NAT Gateway that spans AZs automatically and does not need a public subnet in each AZ" | It needs no public subnet at all; private NAT is not supported | "Since late 2025 AWS also offers a regional NAT Gateway that expands across AZs automatically and needs no public subnet at all (it does not support private NAT, so keep zonal NAT for that)." | P3 | Verified |
| "book a AWS mock interview" | Article error | "book an AWS mock interview" | P3 | Verified |

### 10 Overall recommendation
**Revise.** Fix the Lambda timeout, re-home Q16 under a messaging H2, and fix "a AWS".

---

## Post 2: Kubernetes Interview Questions and Answers for 2026

### 1 Title and URL
- URL: https://cloudopsdesk.in/blog/kubernetes-interview-questions
- `<title>`: "Kubernetes Interview Questions and Answers for 2026" (51 chars, OK)
- Meta description: 154 chars (OK)
- About 1,900 words, 25 questions.

### 2 Overall quality
**8/10.** Accurate and practical, with good troubleshooting depth and correct version facts (native sidecars beta/default in v1.29, stable in v1.33; QoS eviction order).
The ingress-nginx advice is too narrow for Dec 2026, and in-place pod resize (GA in v1.35) is missing.

### 3 Technical inaccuracies
- **P2, VERIFIED: the ingress-nginx recommendation is too narrow and in the wrong tense.** The post says "Know that the community ingress-nginx controller was retired, with best-effort maintenance ending in March 2026, so new clusters should plan for Gateway API or another maintained controller." The Kubernetes blog says that after March 2026 "there will be no further releases, no bugfixes, and no updates to resolve any security vulnerabilities". It also says SIG Network and the Security Response Committee "recommend that all Ingress NGINX users begin migration ... immediately". Limiting the advice to "new clusters" misleads anyone running existing clusters, which is a security problem. Source: https://kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/
- **P3, VERIFIED:** In the same answer, "NGINX" is listed first as an example ingress controller ("(NGINX, Traefik, AWS Load Balancer Controller)"), two sentences before the post says it is retired. Either name the maintained F5 NGINX Ingress Controller explicitly or drop it.

### 4 Grammar and language
None found. The wording is clean.

### 5 Outdated information
- **SUGGESTION (P2):** Q7 (requests, limits and QoS) does not mention in-place pod resize. It went GA in v1.35 (Dec 2025): CPU and memory can be changed without restarting the pod. Interviewers in 2026 ask about it, especially alongside VPA. Source: https://kubernetes.io/blog/2025/12/19/kubernetes-v1-35-in-place-pod-resize-ga/
- **SUGGESTION (P3):** In the etcd backup, `ETCDCTL_API=3` has been unnecessary since etcd 3.4 (v3 is the default). It is harmless but dated.

### 6 SEO issues
- **P3, VERIFIED (structure):** The heading for Q5 is "Deployment vs StatefulSet vs DaemonSet?", but the answer also covers ConfigMaps and Secrets ("Configuration reaches pods through ConfigMaps and Secrets..."). Anyone searching for that topic won't find it from the outline. Split it into its own H3 ("How do ConfigMaps and Secrets reach a pod?").
- SUGGESTION: Q4 ("When would you use a StatefulSet?") and Q5 overlap. Merge the StatefulSet sentence from Q5 into Q4.

### 7 Missing information
- SUGGESTION (P3): Q24 could mention the native `sleep` preStop action in place of `sleep` in an exec hook, because distroless images often have no shell. I did not confirm its GA version, so treat this as an optional addition.
- SUGGESTION (P3): Q5 says mounted ConfigMap files "update in place". Add the common gotcha: volumes mounted with `subPath` never receive updates.
- SUGGESTION (P3): Q18 mentions IRSA and Pod Identity but does not link the AWS post's Q12, which covers them. Q18 also mentions AKS Workload Identity; link the Azure post's Q14.

### 8 Sentences to correct

| Quote | Problem | Suggested wording | Severity | Verified/Suggestion |
|---|---|---|---|---|
| "Know that the community ingress-nginx controller was retired, with best-effort maintenance ending in March 2026, so new clusters should plan for Gateway API or another maintained controller." | Upstream advice is for all users to migrate now; since March 2026 it gets no security fixes | "The community ingress-nginx controller was retired in March 2026 and no longer receives security fixes, so existing clusters should migrate now, to Gateway API or another maintained ingress controller." | P2 | Verified |
| "an ingress controller (NGINX, Traefik, AWS Load Balancer Controller)" | Names the retired controller as an example | "an ingress controller (Traefik, HAProxy, F5 NGINX Ingress Controller, AWS Load Balancer Controller)" | P3 | Verified |
| "mounted files update in place, environment variables only change when the pod restarts" | Omits the subPath exception | "mounted files update in place (except subPath mounts), environment variables only change when the container restarts" | P3 | Suggestion |

### 10 Overall recommendation
**Keep, with minor revisions** (ingress-nginx wording, in-place resize, Q5 split).

---

## Post 3: Terraform Interview Questions and Answers (2026)

### 1 Title and URL
- URL: https://cloudopsdesk.in/blog/terraform-interview-questions
- `<title>`: "Terraform Interview Questions and Answers (2026)" (48 chars, OK)
- Meta description: 156 chars (OK)
- About 1,880 words, 25 questions.

### 2 Overall quality
**8/10.** Strong team-workflow focus, and the facts on moved/removed/import blocks, ephemeral values (1.10) and write-only arguments (1.11) are correct.
The S3 native locking version is slightly wrong, and the multi-region example predates AWS provider v6.

### 3 Technical inaccuracies
- **P2, VERIFIED: S3 native locking was not GA in 1.10.** The post says "On S3, set `use_lockfile = true` (Terraform 1.10 and later) to lock with a file in the bucket". `use_lockfile` was experimental in 1.10, and the 1.11 upgrade guide says "S3 native state locking is now generally available" and that "we've deprecated the DynamoDB-related arguments". For a team setup answer, say 1.11. Source: https://developer.hashicorp.com/terraform/language/v1.11.x/upgrade-guides

### 4 Grammar and language
- P3, SUGGESTION: Q18 has a stray line break mid-sentence in the source ("Most teams prefer a\n directory"). It renders fine, so this is cosmetic in source only. No rendered grammar errors found.

### 5 Outdated information
- **P2, VERIFIED: the multi-region answer predates AWS provider v6.** Q16 shows provider aliases for multi-region and uses `~> 5.0` as the example constraint. AWS provider 6.0 (GA mid-2025) added a per-resource `region` argument, so one provider block can manage several regions. Aliases still work and are not deprecated. A 2026 answer should mention both, and the example constraint should be `~> 6.0`. Source: https://registry.terraform.io/providers/hashicorp/aws/6.0.0/docs/guides/enhanced-region-support and https://www.hashicorp.com/en/blog/terraform-aws-provider-6-0-now-generally-available
- Note: the current Terraform docs are at v1.17.x (https://developer.hashicorp.com/terraform/language/backend/s3). The "1.x and later" version notes in the post are still valid.

### 6 SEO issues
None found. Headings are logical, and the title and description are within limits.

### 7 Missing information
- SUGGESTION (P3): Q21 says "update the code to match and accept it into state" but does not name the command. Add `terraform apply -refresh-only`.
- SUGGESTION (P3): Q19 (CI pipeline) could link the existing `/blog/devops-interview-questions-2026` and `/blog/jenkins-interview-questions` posts.

### 8 Sentences to correct

| Quote | Problem | Suggested wording | Severity | Verified/Suggestion |
|---|---|---|---|---|
| "On S3, set use_lockfile = true (Terraform 1.10 and later) to lock with a file in the bucket; the older DynamoDB lock table is deprecated." | Experimental in 1.10; GA (and DynamoDB deprecation) in 1.11 | "On S3, set use_lockfile = true (generally available from Terraform 1.11) to lock with a file in the bucket; DynamoDB locking is deprecated." | P2 | Verified |
| "Pin provider and Terraform versions with constraints such as ~> 5.0, which allows 5.x updates but not 6.0." | Example pins a superseded AWS provider major | "Pin provider and Terraform versions with constraints such as ~> 6.0, which allows 6.x updates but not 7.0. With AWS provider v6 you can also set region per resource instead of declaring an alias per region." | P2 | Verified |
| "Either update the code to match and accept it into state, or apply to revert it." | Doesn't say how to accept drift into state | "Either update the code to match and run terraform apply -refresh-only to accept it into state, or run a normal apply to revert it." | P3 | Suggestion |

### 10 Overall recommendation
**Keep, with minor revisions** (locking version, provider v6 note).

---

## Post 4: Azure Interview Questions and Answers for 2026

### 1 Title and URL
- URL: https://cloudopsdesk.in/blog/azure-interview-questions
- `<title>`: "Azure Interview Questions and Answers for 2026" (46 chars, OK)
- Meta description: 160 chars (OK, at the upper limit)
- About 1,830 words, 25 questions.

### 2 Overall quality
**8/10.** Accurate on identity, governance, private endpoints, locks and KQL, and the CLI and KQL samples are valid.
The main gap is outbound internet access, which changed for new VNets in 2026. One scenario question sits under the wrong H2.

### 3 Technical inaccuracies
None found. I checked the RBAC vs Entra roles, lock behaviour, NSG statefulness, Firewall Premium TLS inspection, storage redundancy and `RequestDisallowedByPolicy` claims.

### 4 Grammar and language
None found.

### 5 Outdated information
- **SUGGESTION (P2), VERIFIED context:** The networking section never explains how VMs reach the internet. For API versions released after 31 March 2026, subnets in new VNets default to `defaultOutboundAccess = false` (private subnets). VMs then need explicit egress through NAT Gateway, a public IP or Standard Load Balancer outbound rules. Things like Windows activation and updates break without it. This comes up in 2026 admin interviews, and the post doesn't mention Azure NAT Gateway at all. Source: https://learn.microsoft.com/en-us/azure/virtual-network/ip-services/default-outbound-access

### 6 SEO issues
- **P3, VERIFIED (structure):** "18. How would you design an application to survive a region outage?" is under the H2 "Compute and storage". It is an architecture/DR scenario. Move it to its own "Architecture scenarios" H2, as the AWS post does.

### 7 Missing information
- See section 5 (default outbound access / NAT Gateway). Add a Q: "How do VMs in a private subnet reach the internet?"
- SUGGESTION (P3): Q24 (ARM/Bicep/Terraform) could mention Bicep deployment stacks, which manage and delete resources as a unit. It is the usual follow-up to "Bicep has no state file".
- SUGGESTION (P3): Q14 (AKS) does not link to the Kubernetes post's Q18 on workload identity. The current link goes to the Kubernetes post in general, which is fine.

### 8 Sentences to correct

| Quote | Problem | Suggested wording | Severity | Verified/Suggestion |
|---|---|---|---|---|
| (H2 "Compute and storage") "18. How would you design an application to survive a region outage?" | Scenario placed under a compute/storage heading | Move under a new H2 "Architecture scenarios" | P3 | Verified |
| (missing) | No egress question despite the 2026 default-outbound change | Add: "New VNets now create private subnets by default, so VMs need explicit outbound access: an Azure NAT Gateway on the subnet (preferred), a public IP, or Standard Load Balancer outbound rules." | P2 | Suggestion |

### 10 Overall recommendation
**Keep, with minor revisions** (add egress/NAT Gateway question, move Q18).

---

## Post 5: Data Engineer Interview Questions: SQL, Spark, Modeling, Pipelines

### 1 Title and URL
- URL: https://cloudopsdesk.in/blog/data-engineer-interview-questions
- `<title>` (seoTitle): "Data Engineer Interview Questions: Spark, SQL, Pipelines" (56 chars, OK). The H1 is the longer 64-char title, which is fine.
- Meta description: 159 chars (OK)
- About 1,830 words, 22 questions. It is the only post in this set without a year in the title, which is fine for evergreen content.

### 2 Overall quality
**7.5/10.** The SQL (gaps and islands, deduplicated MERGE) and Spark (coalesce vs repartition, AQE default since 3.2, default 200 shuffle partitions) answers are correct and useful.
The Airflow answer has a factual slip for Airflow 3, Q10 and Q20 repeat each other, and current Spark 4 and Kafka 4 behaviour is missing.

### 3 Technical inaccuracies
- **P2, VERIFIED: "Each run has a logical date" is false on Airflow 3.** Since Airflow 3.0, asset-triggered runs and API-triggered runs without a logical date get `logical_date = None`. Their task context also has no data interval. Sources: https://airflow.apache.org/docs/apache-airflow/3.0.0/release_notes.html and https://airflow.apache.org/docs/apache-airflow/stable/installation/upgrading_to_airflow3.html
- **P3, VERIFIED: the Assets sentence suggests the rename created the feature.** The post says "Airflow 3 also renamed Datasets to Assets, which let a DAG run when an upstream task updates a table". Data-aware scheduling already existed as Datasets in Airflow 2.4+. The rename did not add the capability.
- **P3, VERIFIED: deadline alerts are experimental.** The Airflow docs say "Deadline Alerts are new in Airflow 3.1 and should be considered experimental." The post presents them as a direct replacement with no caveat. Source: https://airflow.apache.org/docs/apache-airflow/stable/howto/deadline-alerts.html (the SLA removal in 3.0 itself is correct).

### 4 Grammar and language
- P3: "which let a DAG run" reads as past tense; it should be "which lets". It is covered in the rewrite below.

### 5 Outdated information
- **SUGGESTION (P2), VERIFIED fact:** Nothing in the SQL or Spark sections mentions that Spark 4.0 turned `spark.sql.ansi.enabled` on by default. Casts and overflows that returned NULL in Spark 3 now raise errors (`try_cast` is the escape hatch). This is a 2026 interview favourite and a common migration break. Source: https://spark.apache.org/docs/4.0.0/sql-migration-guide.html
- **SUGGESTION (P3), VERIFIED fact:** Q9 says "partition count caps a group's parallelism". That is true for consumer groups, but Kafka 4.2 (Feb 2026) made share groups ("Queues for Kafka", KIP-932) production-ready, and they lift that cap. Kafka 4.0 also removed ZooKeeper (KRaft only). Add one sentence each. Source: https://kafka.apache.org/blog/2026/02/17/apache-kafka-4.2.0-release-announcement/

### 6 SEO issues
- **P2, VERIFIED (repetition):** Q20 "Why Parquet, and what do Delta Lake and Iceberg add?" repeats Q10. Q10 already says Parquet is "columnar, compress well and let engines skip columns and row groups". Q20 says "Parquet is columnar and compressed, so queries read only the columns they need and skip row groups using statistics." Merge them: keep the format comparison in Q10 and make Q20 only about table formats ("What do Delta Lake and Iceberg add over plain Parquet?").
- P3: Q11 (medallion) closes with unrelated warehouse cost advice ("cost control comes from partition or clustering keys ... plus auto-suspend"). Move it to its own question or cut it.
- The meta description mentions "Kafka" and "CDC", and both are covered. No keyword stuffing.

### 7 Missing information
- Spark 4 ANSI default and Kafka share groups/KRaft (see section 5).
- SUGGESTION (P3): Q2 updates `dim_customer` in place, which is SCD Type 1, but the post never says so. Q14 then explains SCD types. Add "this is a Type 1 upsert" to Q2 and link the two.

### 8 Sentences to correct

| Quote | Problem | Suggested wording | Severity | Verified/Suggestion |
|---|---|---|---|---|
| "A DAG defines tasks and dependencies. Each run has a logical date." | False on Airflow 3 for asset- and API-triggered runs | "A DAG defines tasks and dependencies. Scheduled runs have a logical date; in Airflow 3, asset-triggered and some API-triggered runs have none, so code must not assume it." | P2 | Verified |
| "Airflow 3 also renamed Datasets to Assets, which let a DAG run when an upstream task updates a table instead of on a fixed schedule." | Implies the rename added the feature; tense | "Data-aware scheduling, called Datasets in Airflow 2.4+ and renamed Assets in Airflow 3, lets a DAG run when an upstream task updates a table instead of on a fixed schedule." | P3 | Verified |
| "For lateness alerts, Airflow 3.0 removed SLAs and Airflow 3.1 added deadline alerts in their place (SLAs still exist on Airflow 2)." | Omits that deadline alerts are experimental | "For lateness alerts, Airflow 3.0 removed SLAs; Airflow 3.1 added deadline alerts as an experimental replacement (SLAs still exist on Airflow 2)." | P3 | Verified |
| "Parquet is columnar and compressed, so queries read only the columns they need and skip row groups using statistics." | Repeats Q10 almost word for word | Delete; retitle Q20 "What do Delta Lake and Iceberg add over plain Parquet?" | P2 | Verified |
| "Consumers in one group share the partitions, with each partition read by one consumer at a time, so partition count caps a group's parallelism." | Ignores share groups (production-ready in Kafka 4.2) | Append: "Kafka 4.2's share groups (queues) remove that cap by letting several consumers read one partition, at the cost of per-partition ordering." | P3 | Suggestion |

### 10 Overall recommendation
**Revise.** Fix the Airflow answer, merge Q10 and Q20, and add Spark 4 ANSI and Kafka 4.x notes.

---

## Sources consulted
- https://aws.amazon.com/blogs/compute/announcing-30-minute-timeout-for-on-demand-aws-lambda-event-functions/ (19 Nov 2026)
- https://docs.aws.amazon.com/lambda/latest/dg/durable-functions.html
- https://docs.aws.amazon.com/lambda/latest/dg/snapstart.html
- https://docs.aws.amazon.com/vpc/latest/userguide/nat-gateways-regional.html
- https://kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/
- https://kubernetes.io/docs/concepts/workloads/pods/sidecar-containers/
- https://kubernetes.io/docs/concepts/workloads/pods/pod-qos/
- https://kubernetes.io/blog/2025/12/19/kubernetes-v1-35-in-place-pod-resize-ga/
- https://developer.hashicorp.com/terraform/language/backend/s3
- https://developer.hashicorp.com/terraform/language/v1.11.x/upgrade-guides
- https://registry.terraform.io/providers/hashicorp/aws/6.0.0/docs/guides/enhanced-region-support
- https://www.hashicorp.com/en/blog/terraform-aws-provider-6-0-now-generally-available
- https://learn.microsoft.com/en-us/azure/virtual-network/ip-services/default-outbound-access
- https://airflow.apache.org/docs/apache-airflow/stable/howto/deadline-alerts.html
- https://airflow.apache.org/docs/apache-airflow/3.0.0/release_notes.html
- https://airflow.apache.org/docs/apache-airflow/stable/installation/upgrading_to_airflow3.html
- https://spark.apache.org/docs/4.0.0/sql-migration-guide.html
- https://kafka.apache.org/blog/2026/02/17/apache-kafka-4.2.0-release-announcement/
- Local: `data/blogPostsInterview.tsx`, `dist/blog/*.html` (meta, headings, link targets), curl status checks of all source URLs


---

## Blog audit, batch 3: Java/Spring Boot, Docker, Linux, Jenkins, Ansible interview questions

Audit date: 2026-12-10. Read-only. Source: `data/blogPostsInterview.tsx` (Java) and `data/blogPostsInterview2.tsx` (the rest). Built HTML: `dist/blog/<slug>.html`.

Checks common to all five posts (VERIFIED from built HTML):
- Exactly one H1 per page. H2/H3 order is logical. The questions are numbered H3s.
- Every internal link resolves to a file in `dist/`. Checked: `/blog/docker-interview-questions`, `/blog/kubernetes-interview-questions`, `/blog/sql-interview-questions`, `/blog/devops-interview-questions-2026`, `/blog/linux-interview-questions`, `/blog/jenkins-pipeline-failures`, `/blog/terraform-interview-questions`, `/system-design-mock-interview`, `/java-mock-interview`, `/interview-preparation`, `/java-job-support`, `/kubernetes-training`, `/devops-mock-interview`, `/devops-job-support`, `/devops-training`, `/linux-job-support`.
- Every external reference link returned HTTP 200 (curl -L, 2026-12-10).
- Cover image alt text is the generic pattern "Interview Prep cover: <title>". That passes, but it does not describe the image (SUGGESTION, P3, applies to all five posts).
- No FAQ section and no FAQPage JSON-LD on any of the five. The schema present is WebPage, BlogPosting and BreadcrumbList. For "X interview questions" queries a short FAQ block could win rich results (SUGGESTION, P3).
- The closing CTA paragraphs follow the same template in every post ("…engineers can work through it with you (over screen share)"). This reads as boilerplate across the set (SUGGESTION, P3).

---

## Post 1: java-spring-boot-interview-questions

### 1 Title and URL
"Java and Spring Boot Interview Questions and Answers (2026)" (59 chars). https://cloudopsdesk.in/blog/java-spring-boot-interview-questions

### 2 Overall quality
**8/10.** The answers are accurate, compact and pitched at the right level, with good coverage of transactions and JPA traps. The testing advice predates Spring Boot 4 (JUnit 5, @MockBean "deprecated"), which clashes with the post's own claim that it is a 2026 article built around Boot 4.

### 3 Technical inaccuracies
- **P2 VERIFIED.** Q20: "the older `@MockBean` is deprecated since Spring Boot 3.4." This is incomplete enough to mislead. The Spring Boot 4.0 Migration Guide says "`@MockBean` and `@SpyBean` support has been removed in this release, in favor of `@MockitoBean` and `@MockitoSpyBean`." On Boot 4, code that uses @MockBean does not compile. Source: https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide
- **P3 SUGGESTION.** Q3: "collisions are stored in a linked list that turns into a balanced tree once a bucket grows past a threshold." This omits a second condition. The bin only treeifies once the table has at least 64 buckets (MIN_TREEIFY_CAPACITY). Below that, HashMap resizes instead. Experienced interviewers ask this follow-up. (From the OpenJDK HashMap source; not re-fetched.)

### 4 Grammar and language
- **P3.** "Pick from measured GC logs and latency targets, not by default tuning flags copied from the internet." The sentence is garbled ("not by default tuning flags"). Rewrite: "Choose based on GC logs and latency targets, not on tuning flags copied from the internet."
- Other wording is clean and not noticeably AI-sounding.

### 5 Outdated information
- **P2 VERIFIED.** Q20: "Plain unit tests with JUnit 5 and Mockito". Spring Boot 4.0 manages `org.junit.jupiter:junit-jupiter` **6.0.3**, which means JUnit 6. Source: https://docs.spring.io/spring-boot/4.0/appendix/dependency-versions/coordinates.html
- **P2 VERIFIED.** Q5 says "Spring Boot 3 and Spring Boot 4 … both require Java 17 or later", which treats 3.x as a current choice. By Dec 2026 open-source support has ended for every 3.x line (3.5.x OSS ended 2026-06-30). The current line is 4.2.x (released 2026-11) and 4.0.x OSS ends 2026-12-31. Source: https://api.spring.io/projects/spring-boot/generations. The post should say Boot 4.x is the current line and 3.x is commercial-support only.
- **P3 VERIFIED.** Q7: "ZGC (with a generational mode from Java 21)". Since JDK 24 (JEP 490) ZGC is generational only, because the non-generational mode was removed. On Java 25 the answer is simply "ZGC is generational". Source: https://openjdk.org/jeps/490 (JEP listed as Integrated, JDK 24)
- **P3 SUGGESTION.** The post does not mention Jackson 3, the default JSON library in Boot 4 per the 4.0 Migration Guide. Upgrade questions often lead to it.

### 6 SEO issues
- The title is 59 chars and the description 155 chars, both within limits. The description mentions "collections", which is covered only by one HashMap answer (P3).
- No FAQ schema (see common notes).
- Internal links are good (Docker, Kubernetes, SQL posts, mock interview, job support).

### 7 Missing information
- **SUGGESTION P3.** Spring Boot 4 changes that interviewers now ask about are missing: Jackson 3, JSpecify null-safety annotations, and the modularised starters (for example `spring-boot-starter-webmvc-test`).
- **SUGGESTION P3.** No question on `record` limitations or on Java 21+ structured concurrency and scoped values, which are common "modern Java" follow-ups.

### 8 Sentences to correct
| Quote | Problem | Suggested wording | Severity | Verified/Suggestion |
|---|---|---|---|---|
| "To replace a bean with a mock in a Spring test, use @MockitoBean; the older @MockBean is deprecated since Spring Boot 3.4." | @MockBean was removed in Boot 4.0, not just deprecated | "…use `@MockitoBean` (Spring Framework 6.2+). `@MockBean` was deprecated in Spring Boot 3.4 and removed in Spring Boot 4.0." | P2 | VERIFIED |
| "Plain unit tests with JUnit 5 and Mockito for services…" | Boot 4 ships JUnit 6 (Jupiter 6.0.x) | "Plain unit tests with JUnit (JUnit 6 on Spring Boot 4, JUnit 5 on Boot 3) and Mockito…" | P2 | VERIFIED |
| "Spring Boot 3 and Spring Boot 4 (released November 2025 on Spring Framework 7) both require Java 17 or later." | Does not say 3.x is out of OSS support in 2026 | "Spring Boot 4 (November 2025, on Spring Framework 7) requires Java 17 or later; open-source support for all 3.x lines ended in 2026, so new work targets Boot 4.x." | P2 | VERIFIED |
| "ZGC (with a generational mode from Java 21) keeps pauses very short…" | Non-generational ZGC was removed in JDK 24 | "ZGC (generational since Java 21, and generational-only since Java 24) keeps pauses very short…" | P3 | VERIFIED |
| "collisions are stored in a linked list that turns into a balanced tree once a bucket grows past a threshold." | Omits the table-size condition | "…turns into a red-black tree when a bucket holds more than 8 entries and the table has at least 64 buckets (otherwise the table is resized instead)." | P3 | SUGGESTION |
| "Pick from measured GC logs and latency targets, not by default tuning flags copied from the internet." | Garbled phrasing | "Choose based on GC logs and latency targets, not on tuning flags copied from the internet." | P3 | VERIFIED (grammar) |

### 10 Overall recommendation
**Revise.** Fix the testing paragraph (JUnit 6, @MockBean removed) and the Boot 3/4 support framing.

---

## Post 2: docker-interview-questions

### 1 Title and URL
"Docker Interview Questions and Answers (2026)". The `<title>` tag is "Docker Interview Questions and Answers (2026) | CloudOpsDesk" (60 chars). https://cloudopsdesk.in/blog/docker-interview-questions

### 2 Overall quality
**8.5/10.** The answers are technically strong and practical (ufw bypass, secret mounts, exit codes, Compose health conditions), and the image tags are current (golang:1.27, node:24-slim and postgres:18 all exist on Docker Hub). The errors are small omissions, not wrong claims.

### 3 Technical inaccuracies
- **P3 VERIFIED.** Q25 says `docker system prune` removes "stopped containers, dangling images and unused networks", then adds "On CI agents, also prune the build cache with `docker builder prune`". That implies system prune leaves the build cache alone. The docs say it removes "unused containers, networks, images (both dangling and unused), unused build cache, and optionally, volumes". Source: https://docs.docker.com/reference/cli/docker/system/prune/
- **P3 VERIFIED.** Q10 lists the drivers as bridge, host, none, overlay and macvlan, and omits the built-in **ipvlan** driver. Source: https://docs.docker.com/engine/network/drivers/

### 4 Grammar and language
None found. The prose is tight and conversational.

### 5 Outdated information
- **P3 SUGGESTION.** The multi-stage example uses `gcr.io/distroless/static-debian12`. A `static-debian13` image is now published (its gcr.io manifest returned 200), and Debian 12 is past its regular security-support window. Consider moving the example to debian13.
- **P3 SUGGESTION.** Q12: "using iptables NAT rules". Docker now offers an nftables firewall backend (still experimental per the docs). One clause would future-proof the answer. Source: https://docs.docker.com/engine/network/packet-filtering-firewalls/

### 6 SEO issues
- The `<title>` is exactly 60 chars including the brand suffix, so it sits at the limit. The description is 157 chars. No issues beyond the common notes.

### 7 Missing information
- **SUGGESTION P3.** No mention of the `docker init`, `docker scout` or SBOM/provenance attestations (`--sbom`, `--provenance`) that come up in 2026 supply-chain questions. Q21 says "sign images" without naming a tool (cosign/Notation).
- **SUGGESTION P3.** Q16 could mention the `STOPSIGNAL` instruction and the `--stop-timeout` / `stop_grace_period` (Compose) settings.

### 8 Sentences to correct
| Quote | Problem | Suggested wording | Severity | Verified/Suggestion |
|---|---|---|---|---|
| "Then remove stopped containers, dangling images and unused networks with docker system prune…On CI agents, also prune the build cache with docker builder prune." | system prune already removes unused build cache | "`docker system prune` removes stopped containers, unused networks, dangling images and unused build cache; add `-a` for all unused images and `--volumes` only if no data is needed. Use `docker builder prune` (with `--filter until=…`) when you want to trim only the build cache." | P3 | VERIFIED |
| "bridge (the default…), host (…), none, overlay (…) and macvlan (…)." | Omits ipvlan | "…, macvlan (the container gets its own MAC address) and ipvlan (shares the parent interface's MAC, with L2/L3 modes)." | P3 | VERIFIED |
| "FROM gcr.io/distroless/static-debian12" | Older Debian base when debian13 is available | "FROM gcr.io/distroless/static-debian13" | P3 | SUGGESTION |

### 10 Overall recommendation
**Keep** (minor edits).

---

## Post 3: linux-interview-questions

### 1 Title and URL
H1: "Linux Interview Questions for DevOps and SysAdmins". `<title>` (seoTitle): "Linux Interview Questions for DevOps & SysAdmins" (48 chars). https://cloudopsdesk.in/blog/linux-interview-questions

### 2 Overall quality
**8.5/10.** It is accurate and practical: the sshd drop-in precedence, the `Wants=network-online.target` subtlety and LimitNOFILE vs limits.conf are details many such posts get wrong, and this one gets them right. Only small simplifications remain.

### 3 Technical inaccuracies
None found that are outright wrong. Simplifications:
- **P3 SUGGESTION.** Q19: "`-e` exits on the first failing command". This is the usual simplification. Bash ignores `-e` for commands in `if`/`while` conditions and in `&&`/`||` lists except the last, which interviewers often probe. Source: bash(1), `set -e` description, https://man7.org/linux/man-pages/man1/bash.1.html
- **P3 SUGGESTION.** Q21: "disk with `iostat -x 1` (high `%util` and await)". `%util` is unreliable on SSD/NVMe and RAID devices that serve requests in parallel. Await and queue size are the better signals.

### 4 Grammar and language
None found.

### 5 Outdated information
None found. The commands are current (ss, ip, journalctl, dnf, nft).

### 6 SEO issues
- **P3 SUGGESTION.** The 48-char `<title>` leaves room. Unlike the sibling posts it carries no "and Answers" or "2026". Example: "Linux Interview Questions and Answers for DevOps (2026)" (54 chars).
- The H1 ("and") and the title ("&") differ slightly, which is harmless.

### 7 Missing information
- **SUGGESTION P3.** No question on users and groups (`useradd`, `/etc/passwd` vs `/etc/shadow`), on SELinux modes (only `ausearch` is mentioned), or on cgroups/namespaces, which the Docker post links here for.

### 8 Sentences to correct
| Quote | Problem | Suggested wording | Severity | Verified/Suggestion |
|---|---|---|---|---|
| "-e exits on the first failing command" | Oversimplified; exceptions apply | "`-e` exits when a command fails, except inside `if`/`while` conditions and `&&`/`\|\|` chains" | P3 | SUGGESTION |
| "disk with iostat -x 1 (high %util and await)" | %util misleading on SSD/NVMe | "disk with `iostat -x 1` (rising `r_await`/`w_await` and queue size; `%util` alone is unreliable on SSDs)" | P3 | SUGGESTION |

### 10 Overall recommendation
**Keep.**

---

## Post 4: jenkins-interview-questions

### 1 Title and URL
H1: "Jenkins Interview Questions and Answers (2026)". `<title>`: "Jenkins Interview Questions and Answers 2026" (44 chars). https://cloudopsdesk.in/blog/jenkins-interview-questions

### 2 Overall quality
**8/10.** It is solid and current on the Java baseline, the input/agent-allocation detail and the Pipeline Graph View, but one security bullet is outdated. The example Jenkinsfile also has a post-block flaw that a careful interviewer would notice.

### 3 Technical inaccuracies
- **P2 VERIFIED.** Q4 example: `post { always { junit 'build/test-results/**/*.xml'; cleanWs() } }`. If the Test stage fails before any XML is written, `junit` fails the build on missing results, and `cleanWs()` in the same block is not reached. The plugin docs say `allowEmptyResults` changes "the default behavior of failing a build on missing test result files". The workspace cleanup belongs in the `cleanup` condition, which the post itself lists later. Source: https://www.jenkins.io/doc/pipeline/steps/junit/
- **P3 VERIFIED.** "Blue Ocean is deprecated and no longer receives updates". The plugin page says it "will not receive further functionality updates" but "will only receive selective updates for significant security issues or functional defects." Source: https://plugins.jenkins.io/blueocean/
- **P3 SUGGESTION.** Q15 recommends "role-based or matrix authorization", but the JCasC example uses `loggedInUsersCanDoAnything`, which is the opposite of least privilege. Use a `globalMatrix` or `roleBased` snippet, or say the example is minimal.

### 4 Grammar and language
- **P3.** "fix a build that broke at 2 a.m." and "The answers below are short, practical and based on how Jenkins is run in real teams." These are stock, AI-sounding intro phrases.

### 5 Outdated information
- **P2 VERIFIED.** Q15: "Keep agent-to-controller access control enabled (the default) so agents cannot read or write controller files." Since Jenkins 2.326 this control is "always enabled" and cannot be switched off, so advising to "keep it enabled" is out of date. Source: https://www.jenkins.io/doc/book/security/controller-isolation/
- **P3 VERIFIED (imprecise).** Q1: "Java 17 support ended in 2026". The support policy gives the last weekly with Java 17 as 2.544 (December 2025) and the last LTS as 2.541.3 (March 2026). The statement is defensible for LTS but should name the releases. Source: https://www.jenkins.io/doc/book/platform-information/support-policy-java/

### 6 SEO issues
- **P3 VERIFIED.** The heading hierarchy is odd: "### More pipeline details interviewers ask about" is an unnumbered H3 under the H2 "Troubleshooting", after Q20 "Jenkins vs GitHub Actions". Neither Q20 nor that list is troubleshooting. Move them under a "Comparisons and extras" H2.
- The 44-char title and 158-char description are fine.

### 7 Missing information
- **SUGGESTION P3.** No question on `when { changeRequest() }` or PR-only stages in Multibranch, on the `lock`/`milestone` steps for concurrent deploys, or on the `disableConcurrentBuilds` option. These are all common follow-ups.

### 8 Sentences to correct
| Quote | Problem | Suggested wording | Severity | Verified/Suggestion |
|---|---|---|---|---|
| "Keep agent-to-controller access control enabled (the default) so agents cannot read or write controller files." | Cannot be disabled since 2.326 | "Agent-to-controller access control has been always on since Jenkins 2.326; keep agents on separate machines and never give them controller filesystem access." | P2 | VERIFIED |
| `always { junit 'build/test-results/**/*.xml'; cleanWs() }` | junit fails on missing results and skips cleanWs | `always { junit testResults: 'build/test-results/**/*.xml', allowEmptyResults: true }` plus `cleanup { cleanWs() }` | P2 | VERIFIED |
| "Blue Ocean is deprecated and no longer receives updates" | It still gets security/defect fixes | "Blue Ocean is deprecated and gets only security and critical bug fixes; the Pipeline Graph View plugin is the maintained replacement." | P3 | VERIFIED |
| "current releases need Java 21 or 25 (Java 17 support ended in 2026)" | Imprecise end point | "current releases need Java 21 or 25 (the last releases on Java 17 were weekly 2.544 in December 2025 and LTS 2.541.3 in March 2026)" | P3 | VERIFIED |
| "fix a build that broke at 2 a.m." | Cliché | "fix a broken build quickly" | P3 | SUGGESTION |

### 10 Overall recommendation
**Revise** (two P2 fixes, heading move).

---

## Post 5: ansible-interview-questions

### 1 Title and URL
H1: "Ansible Interview Questions and Answers (2026)". `<title>`: "Ansible Interview Questions and Answers 2026" (44 chars). https://cloudopsdesk.in/blog/ansible-interview-questions

### 2 Overall quality
**8/10.** It is accurate on handlers (order, flush points), import vs include, config lookup order and retry files. Two scenario answers would mislead in practice: run_once in a rolling deploy, and a rescue block that silently swallows a failed migration.

### 3 Technical inaccuracies
- **P2 VERIFIED.** Q21: "`run_once: true` runs a task on one host only, such as a database migration during a rolling deploy." Rolling deploys use `serial`, and the docs say "When used together with `serial`, tasks marked as `run_once` will be run on one host in *each* serial batch." The migration would run once per batch. The docs recommend a `when: inventory_hostname == ansible_play_hosts_all[0]` condition instead. Source: https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_strategies.html
- **P2 VERIFIED.** Q25 example: the `rescue` section only runs `debug`. Per the docs, when rescue succeeds "Ansible reverts the failed status of the original task for the run and continues to run the play as if the original task had succeeded." A failed migration therefore lets the play carry on and deploy. Add `ansible.builtin.fail` (or `meta: end_host`) at the end of the rescue, and say so. Source: https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_blocks.html
- **P3 VERIFIED.** Q19: "enable SSH pipelining and ControlPersist". ControlPersist is already on by default (`ssh_args` default `-C -o ControlMaster=auto -o ControlPersist=60s`), while pipelining defaults to false. The advice should be "enable pipelining and raise ControlPersist". Source: https://docs.ansible.com/ansible/latest/collections/ansible/builtin/ssh_connection.html
- **P3 SUGGESTION.** Q6 handler pattern: if `nginx -t` fails, the bad config stays on disk. On the next run the template is unchanged, so neither handler is notified, and the broken file is applied silently at the next nginx restart. Mention reverting (template `backup: true` plus a rescue) or validating a full config with `validate`.

### 4 Grammar and language
None found.

### 5 Outdated information
None found. FQCNs are used, and ansible-core, execution environments and AWX are covered correctly.

### 6 SEO issues
- The 44-char title and 150-char description are fine. No FAQ schema (common note).

### 7 Missing information
- **SUGGESTION P3.** Nothing on Event-Driven Ansible or on `ansible-pull`, and no mention of the `--force-handlers` / `force_handlers` behaviour when a host fails after a notify. These are common follow-ups to the handler question.

### 8 Sentences to correct
| Quote | Problem | Suggested wording | Severity | Verified/Suggestion |
|---|---|---|---|---|
| "run_once: true runs a task on one host only, such as a database migration during a rolling deploy." | With serial, run_once runs once per batch | "`run_once: true` runs a task on one host per batch; with `serial`, that means once per batch, so for a one-off migration use `when: inventory_hostname == ansible_play_hosts_all[0]` or a separate play." | P2 | VERIFIED |
| rescue: `- name: Notify on failure / ansible.builtin.debug` | Rescue clears the failure; play continues after a failed migration | Add after the debug task: `- ansible.builtin.fail: msg: "Migration failed, stopping"`, and a sentence: "A successful rescue marks the host as not failed, so re-raise the error if the play must stop." | P2 | VERIFIED |
| "Raise forks, enable SSH pipelining and ControlPersist…" | ControlPersist is on by default | "Raise `forks`, enable SSH `pipelining` (off by default) and lengthen `ControlPersist` (60s by default)…" | P3 | VERIFIED |
| "Handlers run in the order they are defined, so a failed nginx -t stops the play before the reload." | Correct order, but leaves broken config on disk | Add: "The broken file stays on disk, so revert it in a rescue (or keep `backup: true`) rather than relying on the next run." | P3 | SUGGESTION |

### 10 Overall recommendation
**Revise** (fix Q21 and the Q25 example).

---

## Sources consulted
- https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide
- https://docs.spring.io/spring-boot/4.0/appendix/dependency-versions/coordinates.html (junit-jupiter 6.0.3)
- https://api.spring.io/projects/spring-boot/generations (support dates)
- https://openjdk.org/jeps/490 (via search index; page returned 403 to the fetcher)
- https://docs.docker.com/reference/cli/docker/system/prune/
- https://docs.docker.com/engine/network/drivers/
- https://docs.docker.com/engine/network/packet-filtering-firewalls/
- Docker Hub API (golang:1.27, node:24-slim, postgres:18) and gcr.io distroless manifests (static-debian12/13)
- https://man7.org/linux/man-pages/man1/bash.1.html
- https://www.jenkins.io/doc/book/platform-information/support-policy-java/
- https://www.jenkins.io/doc/book/security/controller-isolation/
- https://www.jenkins.io/doc/pipeline/steps/junit/
- https://plugins.jenkins.io/blueocean/
- https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_strategies.html
- https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_blocks.html
- https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_handlers.html
- https://docs.ansible.com/ansible/latest/collections/ansible/builtin/ssh_connection.html


---

## Blog audit, batch 4: interview-question posts (5 posts)

Audit date: 2026-12-10. Source: `data/blogPostsInterview2.tsx`. Built pages: `dist/blog/<slug>.html`.

These checks passed on all five posts, so they are not repeated below:
- Each page has exactly one H1, with H2 sections and H3 questions.
- Every internal `<A to=...>` link resolves to a file in `dist/`.
- Every external reference returned HTTP 200 (checked with curl on 2026-12-10).
- The cover `<img>` has descriptive alt text ("Interview Prep cover: ..."), with width and height set.
- Canonical URLs are correct.
- There is BlogPosting JSON-LD with datePublished and dateModified (2026-12-08).
- The read times match the word counts (about 1,700 to 1,950 words each).

Two problems are shared by all five posts:
- **Off-topic related articles (VERIFIED, P2, SEO).** All five pages show the same three related articles: `/blog/devops-interview-questions-2026`, `/blog/aws-interview-questions` and `/blog/kubernetes-interview-questions`. On the Python, SQL, React and Selenium pages they are off-topic. These pages should cross-link each other and the data, QA and frontend posts instead.
- **No FAQ section or FAQPage schema (SUGGESTION, P3).** The Q&A format already serves the search intent, so this is optional.
- **Repeated closing text (SUGGESTION, P3).** Every closing paragraph uses the same template: "...engineers pair with you over screen share while you stay/keep in control of your code". Across the site this reads as boilerplate.

---

## Post 1: python-interview-questions

### 1 Title and URL
"Python Interview Questions and Answers (2026)". https://cloudopsdesk.in/blog/python-interview-questions

### 2 Overall quality
**8/10.** Accurate, tight and practical. The code samples run, and the stated outputs are correct (`add_item` gives [1] then [1, 2]; `merge_ranges` gives [[1, 6], [8, 10]]). The main gap: the post is dated Dec 2026 but stops at Python 3.14, although 3.15 shipped on 9 Oct 2026.

### 3 Technical inaccuracies
- **Q2 (P3, VERIFIED).** "Changing b changes a" is only true for *mutation*. Rebinding (`b = [9]`) leaves `a` untouched. The sentence conflates the two, which is the exact confusion the question tests.
- **Q4 (P3, VERIFIED).** "Use `is` only for singletons such as None, True and False". PEP 8 says to compare None with `is`, but not to compare booleans with `is` at all ("Worse: `if greeting is True:`"). Source: https://peps.python.org/pep-0008/#programming-recommendations
- **Q16 code comment (P3, VERIFIED).** `# at most 20 requests in flight`: the limit is the `limit` parameter. 20 is only the default.

### 4 Grammar and language
- The H3s "4. is vs ==?", "10. Generators vs lists?" and "12. Instance, class and static methods?" are fragments with question marks. They are acceptable in a Q&A list but read clipped (P3, SUGGESTION).
- The H2 "Coding task" is singular but holds three items, one of which (Q27) is not a task (P3).

### 5 Outdated information
- **Python 3.15 is missing (P2, VERIFIED).** 3.15 was released on 9 Oct 2026 (https://docs.python.org/3/whatsnew/3.15.html). A "(2026)" post updated on 2026-12-08 should mention:
  - lazy imports (PEP 810, `lazy import json`)
  - UTF-8 as the default encoding (PEP 686), which changes the behaviour of `open(path)` in the Q10 example on Windows
  - the free-threaded stable ABI (`abi3t`, PEP 803)
- **Q17 profiling advice (P2, VERIFIED).** It recommends `py-spy` to "sample a running process without code changes". Python 3.15 ships `profiling.sampling`, a built-in sampling profiler that attaches by PID (`python -m profiling.sampling attach 1234`). `cProfile` is now an alias of `profiling.tracing`. Source: https://docs.python.org/3/library/profiling.html
- **Q15 is still correct.** The free-threaded build is optional in 3.15 (https://docs.python.org/3/howto/free-threading-python.html). It should still add one line on 3.15: the official macOS installer now includes free-threading by default, and `abi3t` is new.

### 6 SEO issues
- The title (60 characters with the brand suffix) and the description (148 characters) are within limits.
- The related articles are off-topic (see the shared problems at the top).
- There is no link to `/blog/react-interview-questions` or `/blog/git-interview-questions`. Git is relevant to every Python role (P3).

### 7 Missing information
These are suggestions, not errors:
- `__init__` vs `__new__`, `__slots__`, and lambda/map/filter vs comprehensions. These are common screening questions.
- The 3.15 features listed in section 5.
- `asyncio.TaskGroup` is mentioned but not shown.

### 8 Sentences to correct
| Quote | Problem | Suggested wording | Severity | Verified/Suggestion |
|---|---|---|---|---|
| "assigning `b = a` does not copy a list, so changing `b` changes `a`." | This holds for mutation only. Rebinding `b` does not affect `a`. | "assigning `b = a` does not copy a list, so mutating it through `b` (for example `b.append(4)`) also changes `a`." | P3 | Verified |
| "Use `is` only for singletons such as `None`, `True` and `False`." | PEP 8 discourages `is True` / `is False`. | "Use `is` for identity checks against singletons such as `None` (and sentinel objects). Don't compare booleans with `is True`; write `if flag:`." | P3 | Verified (PEP 8) |
| "`py-spy` samples a running process without code changes." | Python 3.15 now has a built-in equivalent. | "`py-spy`, or on Python 3.15+ the built-in `python -m profiling.sampling attach <pid>`, samples a running process without code changes." | P2 | Verified |
| "Python 3.13 added an experimental free-threaded (no-GIL) build, and Python 3.14 made it officially supported, but it is still a separate, optional build." | Correct, but it stops at 3.14. | Add: "Python 3.15 (October 2026) keeps it optional but adds a stable ABI for free-threaded extensions (`abi3t`)." | P3 | Suggestion |
| `sem = asyncio.Semaphore(limit)          # at most 20 requests in flight` | The comment hard-codes the default value. | `# at most \`limit\` requests in flight` | P3 | Verified |

### 10 Overall recommendation
**Revise.** Add a short Python 3.15 section and fix the three small wording issues.

---

## Post 2: sql-interview-questions

### 1 Title and URL
"SQL Interview Questions and Answers with Examples". https://cloudopsdesk.in/blog/sql-interview-questions

### 2 Overall quality
**7.5/10.** Correct queries, a good shared schema, and real-world traps such as NOT IN with NULL and half-open date ranges. However, there is one wrong cross-reference, a misleading claim about IN and NULL, a stale point about indexes, and some sections are filed under the wrong heading.

### 3 Technical inaccuracies
- **Q19 (P2, VERIFIED).** "EXISTS ... handles NULLs safely, which makes it the safer default". For *positive* membership, `IN` and `EXISTS` give the same rows in a WHERE clause: a NULL `IN` result is treated as false. The NULL trap only applies to `NOT IN` vs `NOT EXISTS`, which Q3 already covers. Source (PostgreSQL docs): "if there are no equal right-hand values and at least one right-hand row yields null, the result of the IN construct will be null, not false". https://www.postgresql.org/docs/current/functions-subquery.html
- **Q5 (P2, VERIFIED).** The anti-join bullet says "(as in the departments query above)", but the departments query is Q7, *below* it.
- **Q21 (P2, VERIFIED).** "A composite index used without its leading column" is listed as a reason the index is not used. PostgreSQL 18+ (the docs are now at version 19) can use B-tree *skip scan* for this when the leading column has few distinct values. Oracle and MySQL 8.0.13+ also have skip scan. Source: https://www.postgresql.org/docs/current/indexes-multicolumn.html
- **Q15 (P3, VERIFIED by running the query by hand).** `CASE WHEN revenue > COALESCE(LAG(revenue) ..., 0) THEN 'up'` labels the first day "up" whenever revenue > 0, even though there is no previous day. COALESCE to 0 invents a comparison.
- **Intro (P3, VERIFIED).** "Syntax is standard SQL that runs on PostgreSQL". `created_at::date` (Q14, Q15) is PostgreSQL-specific, not standard SQL. Q27 even says so.

### 4 Grammar and language
- The language is clean. The structure has three problems:
  - Q9 (UNION) sits under the "Joins" H2.
  - The deadlock paragraph sits under the H3 "25. What are isolation levels?".
  - Q27 (dialect differences) sits under "Indexes, performance and transactions".
- Fix: move these items, or give them their own headings (P3).

### 5 Outdated information
- The skip-scan point (Q21) above.
- No other outdated claims found. The defaults (PostgreSQL Read Committed, InnoDB Repeatable Read), the TRUNCATE behaviour and the MySQL implicit commit are all correct.

### 6 SEO issues
- **Inconsistent title format (P3, VERIFIED).** The `<title>` (49 characters) has no "| CloudOpsDesk" suffix and no year, while the other four posts have the suffix. og:title is the same.
- The description is 150 characters, which is fine.
- The related articles are off-topic (DevOps, AWS, Kubernetes) for a SQL post (P2, see the shared problems at the top).
- No internal link to `/blog/selenium-interview-questions`, although the intro mentions QA interviews (P3).

### 7 Missing information
- **Nth-highest query (P2, SUGGESTION).** Q10 says "Follow up with the general version for the Nth highest using DENSE_RANK()" but gives no code. This is one of the most searched SQL interview queries.
- **Recursive CTE (P3).** Q17 describes a recursive CTE but shows no example, although the schema already has `manager_id`.
- **Window function order (P3).** Q1's logical order leaves out where window functions are evaluated (after HAVING, before DISTINCT and ORDER BY).
- **Other gaps (P3).** No questions on upsert (`INSERT ... ON CONFLICT` / `MERGE`), `GROUP BY ROLLUP`, or `CHAR` vs `VARCHAR`.

### 8 Sentences to correct
| Quote | Problem | Suggested wording | Severity | Verified/Suggestion |
|---|---|---|---|---|
| "`EXISTS` stops at the first match and handles NULLs safely, which makes it the safer default for correlated checks." | For positive checks, IN and EXISTS behave the same with NULLs. The danger is only in NOT IN. | "Both usually produce the same plan for positive checks. The difference matters for the negated forms: `NOT IN` returns no rows if the subquery yields a NULL, while `NOT EXISTS` does not have this problem, so prefer `NOT EXISTS`." | P2 | Verified (postgresql.org) |
| "written with `NOT EXISTS` or a LEFT JOIN with `IS NULL` (as in the departments query above)." | The query is below (Q7). | "...(see question 7 below)." | P2 | Verified |
| "A composite index used without its leading column." | Outdated: PostgreSQL 18+, Oracle and MySQL 8.0.13+ can skip-scan. | "A composite index used without its leading column; some databases (PostgreSQL 18+, Oracle, MySQL 8.0.13+) can skip-scan it, but only when the leading column has few distinct values." | P2 | Verified |
| "CASE WHEN revenue > COALESCE(LAG(revenue) OVER (ORDER BY day), 0) THEN 'up' ELSE 'down or flat' END" | The first day is reported as "up". | `CASE WHEN LAG(revenue) OVER w IS NULL THEN 'first day' WHEN revenue > LAG(revenue) OVER w THEN 'up' ELSE 'down or flat' END ... WINDOW w AS (ORDER BY day)` | P3 | Verified |
| "Syntax is standard SQL that runs on PostgreSQL; other databases differ slightly." | `::date` is a PostgreSQL extension. | "Queries are written for PostgreSQL; question 27 lists the main differences in other databases." | P3 | Verified |

### 10 Overall recommendation
**Revise.** Fix the IN/EXISTS claim and the wrong cross-reference, add the skip-scan nuance and the Nth-highest code, and regroup the misplaced items.

---

## Post 3: react-interview-questions

### 1 Title and URL
"React Interview Questions and Answers (2026)". https://cloudopsdesk.in/blog/react-interview-questions

### 2 Overall quality
**7/10.** The fundamentals are accurate: hooks rules, Strict Mode, error boundaries are still class-only, React Compiler 1.0, and the `useActionState` code is valid. However, "What changed in React 19?" stops at 19.0. React 19.1, 19.2 (Oct 2025) and 19.3 (Sep 2026) are absent from a post marketed as 2026.

### 3 Technical inaccuracies
- **Q21 (P3, VERIFIED).** "They do not catch errors in event handlers or async code". react.dev lists an exception: errors thrown inside a `startTransition` function *are* caught. The list of what is not caught also includes server-side rendering and the boundary itself. Source: https://react.dev/reference/react/Component
- **Q19 (P3, SUGGESTION).** "works out the minimal DOM changes". React's reconciliation is a heuristic O(n) diff, not a minimal edit script.
- **Q17 (P3, SUGGESTION).** "Components that need state, effects or browser APIs are marked with 'use client'". The directive marks a *module* (and its imports) as a client boundary, not individual components.
- **Q18 bullet (P3, SUGGESTION).** "useOptimistic ... rolls back if the request fails". The optimistic value is replaced by the real state when the action settles, whether it succeeds or fails. "Rolls back on failure" is only the visible effect when the state did not change.

### 4 Grammar and language
None found that is an error. "Props vs state?" and similar fragment H3s are acceptable for Q&A.

### 5 Outdated information
- **React 19.2 and 19.3 are missing (P2, VERIFIED).** The latest is 19.3.0 (9 Sep 2026, https://react.dev/versions).
  - 19.2 (1 Oct 2025) added `<Activity>`, `useEffectEvent` and Performance Tracks.
  - 19.3 added View Transitions and Fragment Refs (https://react.dev/blog).
  - `useEffectEvent` directly affects the answers to Q7 and Q9 (it is the official way to read non-reactive values in an effect).
- **The RSC answer ignores the Dec 2025 vulnerabilities (P3, SUGGESTION).** These were the critical RCE in React Server Components (fixed in 19.0.1 / 19.1.2 / 19.2.1) and the follow-up DoS/source-exposure issues. They are a likely 2026 interview talking point.
- **Create React App deprecation is not mentioned (P3, SUGGESTION).** CRA was deprecated in Feb 2025; Vite or frameworks are now recommended. This is a common "how would you start a new React app?" question.

### 6 SEO issues
- The title (59 characters) and the description (158 characters) are fine.
- The related articles are DevOps, AWS and Kubernetes, which do not fit a frontend post (P2, see the shared problems at the top).
- There is no link to a JavaScript or TypeScript post, even though the prep section says "React questions often turn into JavaScript questions" (P3).

### 7 Missing information
- `useEffectEvent`, `<Activity>`, the React 19.3 features, and server actions (`'use server'`), which pair with the React 19 Actions section.
- `useLayoutEffect` vs `useEffect`.
- Portals.
- How React Compiler changes the answer to Q23 (manual `useMemo` would usually be unnecessary).

### 8 Sentences to correct
| Quote | Problem | Suggested wording | Severity | Verified/Suggestion |
|---|---|---|---|---|
| "18. What changed in React 19?" (the list covers 19.0 only) | Leaves out 19.2 and 19.3, which shipped before the post's update date. | Add bullets: "React 19.2 (Oct 2025): `<Activity>` to hide UI while keeping its state, `useEffectEvent` for non-reactive logic inside effects. React 19.3 (Sep 2026): View Transitions and Fragment refs." | P2 | Verified (react.dev/versions, react.dev/blog) |
| "They do not catch errors in event handlers or async code; handle those with try/catch." | Incomplete. Errors inside `startTransition` are caught, and SSR errors and errors in the boundary itself are not. | "They do not catch errors in event handlers, ordinary async callbacks such as `setTimeout`, server-side rendering, or the boundary itself. Errors thrown inside a `startTransition` function are the exception: boundaries do catch those." | P3 | Verified |
| "React compares the new tree with the previous one and works out the minimal DOM changes." | The diff is heuristic, not minimal. | "...and uses a fast heuristic diff (by element type and key) to decide which DOM changes to make." | P3 | Suggestion |
| "Components that need state, effects or browser APIs are marked with `'use client'`." | The directive applies to modules and boundaries. | "Files containing components that need state, effects or browser APIs start with `'use client'`, which marks a client boundary." | P3 | Suggestion |
| "`useOptimistic` shows the expected result immediately and rolls back if the request fails." | The optimistic state is discarded when the action finishes, whatever the outcome. | "`useOptimistic` shows the expected result while an action runs; when it finishes, React switches back to the real state, so a failed update simply disappears." | P3 | Suggestion |

### 10 Overall recommendation
**Revise.** Bring Q18 up to React 19.3 and add `useEffectEvent`, then tighten the error-boundary wording.

---

## Post 4: selenium-interview-questions

### 1 Title and URL
"Selenium Interview Questions and Answers (2026)" (the `<title>` is "Selenium Interview Questions and Answers 2026"). https://cloudopsdesk.in/blog/selenium-interview-questions

### 2 Overall quality
**8/10.** Accurate and current. It covers Selenium Manager (4.6+), BiDi vs CDP, the new headless mode, the cookie-domain rule and shadow roots needing CSS selectors. The Java code is valid. One claim about CSS is outdated, and Grid 4 is described contradictorily.

### 3 Technical inaccuracies
- **Q6 (P2, VERIFIED).** "XPath can ... traverse to parents or preceding siblings, which CSS cannot." CSS `:has()` selects a parent or previous sibling based on its descendants or following elements, and has been Baseline across browsers since Dec 2023 (https://developer.mozilla.org/en-US/docs/Web/CSS/:has). CSS still cannot match by text, so that part stands.
- **Q21 (P3, VERIFIED).** "A hub-and-node system rebuilt in version 4 ... It can run in standalone, hub-and-node or fully distributed mode". This calls Grid 4 a hub-and-node system and then lists hub-and-node as only one of three modes. Source: https://www.selenium.dev/documentation/grid/

### 4 Grammar and language
None found.

### 5 Outdated information
- **No version context (P3, SUGGESTION).** The post gives no current version. The latest stable release is Selenium 4.51.0 (Oct 2026), and Selenium 5 is not released (selenium.dev/blog).
- **Selenium 4.51 change for Java users (P3, SUGGESTION).** Starting with 4.51, `ExpectedCondition` no longer implements Guava's `Function`. This is relevant to custom-condition code in Java framework questions.

### 6 SEO issues
- **Title mismatch (P3).** The `<title>` "Selenium Interview Questions and Answers 2026" (45 characters) has no brand suffix and does not match the H1/og pattern used by the other posts ("(2026) | CloudOpsDesk").
- The description is 159 characters, which is fine.
- The related articles (DevOps, AWS, Kubernetes) do not fit (P2, see the shared problems at the top).
- There is no link to `/blog/sql-interview-questions`, although QA roles get SQL questions (P3).

### 7 Missing information
- An example of WebDriver BiDi in practice: network interception or console log listening, which Q16 only names.
- `driver.switchTo().newWindow(WindowType.TAB)` is mentioned only as "new window and tab APIs".
- No question on Java and TestNG version requirements, or on handling authentication pop-ups through BiDi.

### 8 Sentences to correct
| Quote | Problem | Suggested wording | Severity | Verified/Suggestion |
|---|---|---|---|---|
| "XPath can select by visible text and traverse to parents or preceding siblings, which CSS cannot." | CSS `:has()` (Baseline since Dec 2023) can select parents. | "XPath can select by visible text, which CSS cannot. Modern CSS can also select a parent with `:has()` (for example `tr:has(td.invoice)`), but XPath is still more flexible for moving around the DOM." | P2 | Verified (MDN) |
| "A hub-and-node system rebuilt in version 4 with components such as the router, distributor and session map." | Contradicts the next sentence, which says hub-and-node is only one mode. | "Grid 4 is a rewrite built from separate components (router, distributor, session map, new-session queue, event bus and nodes). It can run as a single standalone process, as a hub with nodes, or fully distributed." | P3 | Verified |

### 10 Overall recommendation
**Keep, with minor revisions.** Fix the CSS parent claim and the Grid description, and align the title tag.

---

## Post 5: git-interview-questions

### 1 Title and URL
"Git Interview Questions and Answers (2026)". https://cloudopsdesk.in/blog/git-interview-questions

### 2 Overall quality
**7.5/10.** Strong conceptual answers (`--force-with-lease` plus `--force-if-includes`, reflog, rulesets, switch/restore). However:
- The description of `git pull` is now outdated.
- The intro promises an answer ("recover a commit someone force-pushed away") that the post never gives.
- The worktree example can fail as written.

### 3 Technical inaccuracies
- **Q5 (P2, VERIFIED).** "pull is fetch plus a merge (or rebase, if configured)". Current git-pull docs say `--ff-only` "is the default when no method for reconciling divergent histories is provided". If the branches have diverged and no config is set, `git pull` now fails instead of merging. Source: https://git-scm.com/docs/git-pull
- **Q27 (P3, VERIFIED).** `git worktree add ../hotfix main` fails if `main` is already checked out in another worktree. The docs say it "refuses to create a new worktree when <commit-ish> is a branch name and is already checked out by another worktree". Committing a hotfix directly on `main` is also poor practice. Source: https://git-scm.com/docs/git-worktree
- **Q15 (P3, SUGGESTION).** "Uncommitted changes discarded with --hard cannot be recovered this way" is true for reflog. However, changes that had been *staged* survive as dangling blobs and can often be found with `git fsck --lost-found`. This is a useful extra point for the interview.

### 4 Grammar and language
None found.

### 5 Outdated information
- The `git pull` default (Q5, above).
- **Git 3.0 is not mentioned (P3, SUGGESTION).** Git 3.0 has not been released, but its planned breaking changes are documented: `main` as the default initial branch, a SHA-256 default for new repositories, and reftable refs. Interviewers in 2026 may ask about them. Source: https://git-scm.com/docs/BreakingChanges

### 6 SEO issues
- The title (57 characters) and the description (154 characters) are fine.
- The related articles (DevOps, AWS, Kubernetes) are acceptable for Git, but they duplicate the in-body links to the DevOps posts.
- No link to the React, Python or Selenium posts, whose prep sections link *to* this post (P3).

### 7 Missing information
- **Recovering a force-pushed commit (P2, VERIFIED).** The intro says interviewers ask "how you would recover a commit someone force-pushed away", but no answer covers it. Possible answers:
  - the pusher's or a teammate's local reflog
  - `git fetch` output showing the old SHA
  - the hosting platform's push or activity log
  - then `git push origin <old-sha>:refs/heads/<branch>`
- **Secret-removal follow-up (P3).** Q21 should mention that forks, PR refs and caches on hosted platforms may keep the secret, so you may need to contact the platform.
- **Other topics (P3).** Signed commits (GPG/SSH), `git rerere`, and `git log -S` (the "pickaxe") are not covered.

### 8 Sentences to correct
| Quote | Problem | Suggested wording | Severity | Verified/Suggestion |
|---|---|---|---|---|
| "`pull` is fetch plus a merge (or rebase, if configured) into your current branch." | Current Git defaults to fast-forward only and fails on diverged branches unless `pull.rebase` / `pull.ff` or `--rebase` / `--no-rebase` is set. | "`pull` is fetch plus an integration step. By default, current Git only fast-forwards and stops if your branch has diverged; choose `--rebase` or `--no-rebase` (or set `pull.rebase`) to say how to combine them." | P2 | Verified (git-scm.com/docs/git-pull) |
| "...and how you would recover a commit someone force-pushed away." | The post never answers this. | Add a question: "Someone force-pushed over your commits. How do you recover them?", using reflog on any clone that still has them, then `git push origin <sha>:refs/heads/<branch>`. | P2 | Verified |
| "`git worktree add ../hotfix main` checks out a second branch in another directory..." | Fails if `main` is checked out elsewhere, and encourages committing on `main`. | "`git worktree add -b hotfix/login ../hotfix origin/main` creates a new branch in a second directory from the same repository..." | P3 | Verified (git-worktree docs) |
| "Uncommitted changes discarded with `--hard` cannot be recovered this way." | True, but staged content is often recoverable. | Add: "If the changes had been staged with `git add`, `git fsck --lost-found` can often still find them as dangling blobs." | P3 | Suggestion |

### 10 Overall recommendation
**Revise.** Correct the `git pull` default, answer the force-push recovery question the intro promises, and fix the worktree example.

---

## Sources consulted
- https://peps.python.org/pep-0008/ (comparisons to singletons and booleans)
- https://docs.python.org/3/howto/free-threading-python.html (3.15 docs, free-threading status)
- https://docs.python.org/3/whatsnew/3.15.html (3.15 release date, PEP 810/686/803/799)
- https://docs.python.org/3/library/profiling.html (profiling.sampling, cProfile alias)
- https://www.postgresql.org/docs/current/functions-subquery.html (IN/NOT IN NULL semantics)
- https://www.postgresql.org/docs/current/indexes-multicolumn.html (PostgreSQL 19 docs, B-tree skip scan)
- https://react.dev/versions and https://react.dev/blog (19.2, 19.3, RSC advisories, CRA sunset)
- https://react.dev/reference/react/Component (error boundaries)
- https://www.selenium.dev/documentation/webdriver/bidi/ and https://www.selenium.dev/documentation/grid/
- Selenium blog 2026 release posts (4.51.0, Oct 2026; Selenium 5 not released)
- https://developer.mozilla.org/en-US/docs/Web/CSS/:has
- https://git-scm.com/docs/git-pull, https://git-scm.com/docs/git-worktree, https://git-scm.com/docs/BreakingChanges
- Built HTML in `dist/blog/*.html` (title, meta, H1/H2, img alt, JSON-LD, link resolution); curl status checks of every external reference link


---

