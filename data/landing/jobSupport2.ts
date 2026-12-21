import type { LandingPageData } from './types';

const pages: LandingPageData[] = [
  // ---------------------------------------------------------------- GCP
  {
    path: '/gcp-job-support',
    cluster: 'job-support',
    navLabel: 'GCP Job Support',
    title: 'GCP Job Support: GKE, IAM, BigQuery | CloudOpsDesk',
    description:
      'GCP job support for cloud and DevOps engineers: GKE, IAM, VPC, Cloud Run, Cloud Build, BigQuery and Terraform help over screen share in IST, US and UK hours.',
    h1: 'GCP Job Support for Engineers Working on Google Cloud',
    intro: [
      'GCP job support is one-to-one help for engineers who already run workloads on Google Cloud and are stuck on a task at work. You share your screen, keep your own console and gcloud session, and an engineer who has built on GCP helps you find the cause and decide on the fix.',
      'Most of our Google Cloud sessions involve GKE, IAM, VPC networking, Cloud Run, Cloud Build, BigQuery, Pub/Sub and Terraform with the google provider. Many people come from AWS or Azure and find that GCP names and defaults are different enough to cost them days. We help you close that gap on your real work.',
    ],
    highlights: [
      'GKE, Cloud Run, Cloud Build',
      'IAM and VPC troubleshooting',
      'BigQuery and Pub/Sub',
      'Sessions in IST, US & UK hours',
    ],
    sections: [
      {
        heading: 'Google Cloud services we cover',
        bullets: [
          '**GKE:** Standard and Autopilot clusters, node pools, Workload Identity, private clusters, ingress with the GKE Ingress controller or Gateway API, and upgrade planning.',
          '**IAM:** predefined vs custom roles, service account impersonation, organization policies, conditional bindings and finding out which principal is actually making a call.',
          '**VPC:** Shared VPC, firewall rules and tags, Cloud NAT, Private Service Connect, Private Google Access and VPC Service Controls perimeters.',
          '**Cloud Run and Cloud Functions:** container startup failures, concurrency settings, VPC connectors, min instances and cold start behaviour.',
          '**Cloud Build and Artifact Registry:** build triggers, cloudbuild.yaml steps, substitutions, private pools and deploying to GKE or Cloud Run.',
          '**BigQuery and Pub/Sub:** partitioning and clustering, slot usage, scheduled queries, subscriptions, dead-letter topics and ordering keys.',
          '**Terraform on GCP:** the google and google-beta providers, project factory patterns, remote state in a GCS bucket and API enablement order.',
        ],
      },
      {
        heading: 'GCP problems we help with',
        paragraphs: ['These are the errors that most often bring Google Cloud engineers to us:'],
        bullets: [
          '`Error 403: Permission denied on resource project` or `iam.serviceAccounts.actAs` missing when a pipeline deploys to Cloud Run. We trace which service account runs the step and what it needs.',
          '`The user-provided container failed to start and listen on the port defined by the PORT environment variable` on Cloud Run. Usually a hard-coded port, a crash on boot or a missing secret.',
          'Pods on GKE stuck in `Pending` with `0/3 nodes are available: Insufficient cpu`, or Autopilot rejecting a spec because of resource rules.',
          'Workload Identity not working, so the pod falls back to the node service account and gets `403 Request had insufficient authentication scopes`.',
          '`Error 400: ... API has not been used in project ... or it is disabled` during a Terraform apply on a new project.',
          'BigQuery `Resources exceeded during query execution` or a query that scans far more bytes than expected because the partition filter is not used.',
          'Private GKE nodes that cannot pull images or reach the internet because Cloud NAT or Private Google Access is missing on the subnet.',
        ],
      },
      {
        heading: 'How a GCP session works',
        steps: [
          'Message us on WhatsApp with the service, the project setup (single project, Shared VPC, org-level policies) and the exact error text.',
          'We assign an engineer who works with that part of GCP and agree on a time slot.',
          'You share your screen. You run gcloud, kubectl or Terraform commands; the engineer reads the output with you and explains what each result tells you.',
          'Once the fix works, we go over why it failed so you can write it up for your team or ticket.',
        ],
        paragraphs: [
          'You never hand over console access or service account keys. If a change needs an org admin, we help you write a clear request with the exact role or policy needed.',
        ],
      },
      {
        heading: 'Fitting sessions around your project hours',
        paragraphs: [
          'GCP projects for US clients often have deploy windows late in the Indian evening, while UK teams want fixes before their morning standup. We book sessions in Indian daytime, in the UK overlap and through the US night shift, so the help lands close to the deadline.',
          'If you are on call for a migration weekend, tell us the dates early and we will try to line up the same engineer for each slot.',
        ],
      },
      {
        heading: 'Moving to GCP from AWS or Azure',
        paragraphs: [
          'A large share of our GCP requests come from engineers who learned another cloud first. Projects replace accounts, IAM is resource-hierarchy based, VPCs are global and subnets are regional, and GKE handles many add-ons for you. We map what you already know to the GCP way so your next tickets go faster.',
          'If you want a structured path alongside job support, see our [GCP Associate Cloud Engineer certification guidance](/gcp-associate-cloud-engineer-certification). For multi-cloud roles, our [cloud job support](/cloud-job-support) and [Kubernetes job support](/kubernetes-job-support) pages cover the overlap.',
        ],
      },
      {
        heading: 'Who asks for Google Cloud job support',
        bullets: [
          'DevOps and platform engineers who own GKE clusters and Cloud Build pipelines.',
          'Data engineers running BigQuery, Dataflow and Pub/Sub pipelines who hit IAM or quota walls.',
          'Developers deploying services to Cloud Run for the first time.',
          'Engineers writing Terraform for a new GCP landing zone or project factory.',
        ],
      },
      {
        heading: 'What to send before the session',
        bullets: [
          'The full error text, including the resource name and the principal it mentions.',
          'Output of `gcloud config list` and the project ID you are working in (mask anything sensitive).',
          'For GKE, the output of `kubectl describe` on the failing resource and recent events.',
          'For Terraform, the plan or apply error and the provider version from your lock file.',
        ],
        paragraphs: [
          'For more background on how this kind of help works, read [what IT job support is](/blog/what-is-it-job-support).',
        ],
      },
    ],
    faqs: [
      {
        question: 'What does GCP job support include?',
        answer:
          'Live help with your real Google Cloud work: GKE, IAM, networking, Cloud Run, Cloud Build, BigQuery, Pub/Sub and Terraform. You drive your own screen and the engineer guides the troubleshooting and explains the fix.',
      },
      {
        question: 'Can you help with GKE Autopilot as well as Standard clusters?',
        answer:
          'Yes. Autopilot has its own rules on resource requests, privileged pods and node selection. We help you read the admission errors and adjust your manifests to match.',
      },
      {
        question: 'I keep getting 403 errors in GCP. Can a session fix that?',
        answer:
          'Most 403 errors come from the wrong service account, a missing role, an organization policy or a VPC Service Controls perimeter. We use the error details and audit logs to find which one applies and what the smallest fix is.',
      },
      {
        question: 'Do you support BigQuery cost and performance problems?',
        answer:
          'Yes. We look at bytes scanned, partition and cluster design, query plans and slot usage, and help you rewrite the expensive parts of your queries.',
      },
      {
        question: 'Will I need to share my GCP credentials?',
        answer:
          'No. You stay logged in on your own machine and share your screen. Never send service account keys or passwords to anyone, including us.',
      },
      {
        question: 'How do I book GCP job support and what does it cost?',
        answer:
          'Send the details of your task on WhatsApp. We confirm an engineer and a time slot. Contact us for current pricing and available schedules.',
      },
    ],
    related: ['/cloud-job-support', '/kubernetes-job-support', '/terraform-job-support', '/gcp-associate-cloud-engineer-certification', '/devops-job-support'],
    schema: { type: 'Service', name: 'GCP Job Support' },
  },
  // ---------------------------------------------------------------- Terraform
  {
    path: '/terraform-job-support',
    cluster: 'job-support',
    navLabel: 'Terraform Job Support',
    title: 'Terraform Job Support: State, Modules, CI | CloudOpsDesk',
    description:
      'Terraform job support for DevOps engineers: state locks, drift, modules, providers, Terragrunt and CI pipelines. Fix your real IaC tasks with an expert, live.',
    h1: 'Terraform Job Support for Infrastructure as Code Work',
    intro: [
      'Terraform job support is for engineers who write and run Terraform at work and need a second pair of eyes on a broken plan, a locked state or a module refactor. You share your screen and run every command yourself. An engineer who has maintained Terraform codebases helps you read the plan, find the cause and choose a safe fix.',
      'We cover modules, remote state, providers, drift, import, CI pipelines, Terragrunt and policy checks across AWS, Azure and GCP. The aim is to get your change through review without breaking anything, and to leave you knowing why it works.',
    ],
    highlights: [
      'State, locks and drift',
      'Modules and Terragrunt',
      'AWS, Azure and GCP providers',
      'You run every command',
    ],
    sections: [
      {
        heading: 'Terraform areas we work on',
        bullets: [
          '**State:** S3 with DynamoDB locking, azurerm and GCS backends, Terraform Cloud workspaces, `terraform state mv` and `rm`, and `moved` blocks for refactors.',
          '**Modules:** designing inputs and outputs, versioning from a private registry or Git tags, `for_each` vs `count`, and splitting a monolith root module.',
          '**Providers:** version constraints, the dependency lock file, provider aliases for multi-region or multi-account, and upgrade notes between major versions.',
          '**Drift and import:** `import` blocks, `terraform plan -refresh-only`, and bringing hand-made resources under code without recreating them.',
          '**CI pipelines:** plan on pull request and apply on merge in GitHub Actions, GitLab CI, Azure DevOps or Jenkins, with OIDC credentials instead of long-lived keys.',
          '**Terragrunt and policy:** DRY configs with `include` and `dependency` blocks, plus Sentinel, OPA/Conftest, tflint and Checkov checks that block bad plans.',
        ],
      },
      {
        heading: 'Terraform errors we help you fix',
        bullets: [
          '`Error acquiring the state lock: ConditionalCheckFailedException` after a pipeline was cancelled halfway. We confirm no apply is running before you use `force-unlock`. Our guide on [Terraform state lock errors](/blog/terraform-state-lock-errors) explains the background.',
          'A plan that wants to destroy and recreate a database because a resource address changed. We add `moved` blocks or state moves so the plan shows no destroy.',
          '`Error: Inconsistent dependency lock file` or `Failed to query available provider packages` in CI after someone upgraded a provider locally.',
          '`Error: Invalid for_each argument ... depends on resource attributes that cannot be determined until apply`. We restructure the keys so they are known at plan time.',
          '`Error: Cycle:` between security groups, IAM roles or modules that reference each other.',
          'Drift where someone changed a setting in the console, and every plan now shows an unexpected update.',
          'Terragrunt `dependency` outputs returning mock values or failing with `detected no outputs` on a fresh environment.',
        ],
      },
      {
        heading: 'How we work through a Terraform task',
        steps: [
          'Send us the error or the goal (for example, "split this module into three without downtime"), the backend type and the Terraform and provider versions.',
          'We pick an engineer who knows your cloud and toolchain and agree a slot.',
          'On the call you run `plan` first. We read it line by line with you, especially every replace and destroy.',
          'You make the code or state change, re-plan until the diff is exactly what you expect, and then apply through your normal process.',
        ],
        paragraphs: [
          'We never ask you to apply directly to production outside your approval process. If a state change is risky, we help you take a state backup and test it in a lower environment first.',
        ],
      },
      {
        heading: 'Hours that suit release windows',
        paragraphs: [
          'Infrastructure changes often go out in a client-approved window, which for US teams is usually late night in India. We run Terraform sessions during Indian business hours, through the UK afternoon and across the US overnight, so you can have someone on the call when the change actually runs.',
          'For a planned migration or big refactor, share the schedule ahead and we will try to keep one engineer across the whole change.',
        ],
      },
      {
        heading: 'Who this is for',
        bullets: [
          'DevOps engineers who inherited a large Terraform codebase with little documentation.',
          'Cloud engineers moving from ClickOps or CloudFormation/ARM to Terraform.',
          'Teams introducing Terragrunt, workspaces or a module registry for the first time.',
          'Engineers asked to add policy-as-code or OIDC-based pipelines to existing IaC.',
        ],
      },
      {
        heading: 'Habits we encourage in Terraform code',
        bullets: [
          'Keep state small: one state per environment and per component, not one for everything.',
          'Pin provider and module versions, and commit `.terraform.lock.hcl`.',
          'Read every plan in CI as a pull request comment before anyone merges.',
          'Use `moved` and `import` blocks so refactors and adoptions are reviewed like code.',
        ],
        paragraphs: [
          'If you want structured learning on top of job support, see our [Terraform training](/terraform-training) and [Terraform Associate certification guidance](/terraform-associate-certification).',
        ],
      },
    ],
    faqs: [
      {
        question: 'What is Terraform job support?',
        answer:
          'It is live, one-to-one help with the Terraform work you are doing for your employer or client. You share your screen and run the commands; an experienced engineer helps you read plans, fix errors and structure code.',
      },
      {
        question: 'Is it safe to use terraform force-unlock?',
        answer:
          'Only after you have confirmed no other run is holding the lock. If an apply is still running, unlocking can corrupt state. In a session we check the lock ID, the pipeline history and the backend before you unlock.',
      },
      {
        question: 'Can you help me refactor modules without destroying resources?',
        answer:
          'Yes. We plan the new structure, add moved blocks or state moves, and keep re-running plan until it shows no unwanted destroy or replace actions.',
      },
      {
        question: 'Do you support Terragrunt and Terraform Cloud?',
        answer:
          'Yes. We help with Terragrunt include and dependency setup, run-all ordering, and Terraform Cloud or Enterprise workspaces, variables and run triggers.',
      },
      {
        question: 'Which clouds do you cover with Terraform?',
        answer:
          'AWS, Azure and GCP are the most common. We also see Kubernetes, Helm and Datadog providers. Tell us your providers when you message and we will match the right engineer.',
      },
      {
        question: 'Do you also work with OpenTofu?',
        answer:
          'Most Terraform concepts carry over to OpenTofu, and we can help with both. Mention which one your team uses so we account for any differences in features and registry.',
      },
    ],
    related: ['/devops-job-support', '/aws-job-support', '/azure-job-support', '/terraform-training', '/blog/terraform-state-lock-errors', '/terraform-associate-certification'],
    schema: { type: 'Service', name: 'Terraform Job Support' },
  },
  // ---------------------------------------------------------------- Linux
  {
    path: '/linux-job-support',
    cluster: 'job-support',
    navLabel: 'Linux Job Support',
    title: 'Linux Job Support for Admins and DevOps | CloudOpsDesk',
    description:
      'Linux job support for sysadmins and DevOps engineers: systemd, SELinux, LVM, disk, networking, performance and bash scripting help on your real servers, live.',
    h1: 'Linux Job Support for System Administrators and DevOps Engineers',
    intro: [
      'Linux job support is live help for people who look after Linux servers at work and have a problem they cannot crack alone. A service will not start, a disk is full, SELinux blocks something, or a box is slow and nobody knows why. You share your terminal, type every command yourself, and an experienced Linux engineer works through it with you.',
      'We support RHEL, Rocky, AlmaLinux, CentOS Stream, Ubuntu, Debian and Amazon Linux, on physical servers, VMs and cloud instances. Sessions cover systemd, permissions and SELinux, disk and LVM, networking, performance troubleshooting, bash scripting and patching.',
    ],
    highlights: [
      'RHEL, Ubuntu, Amazon Linux',
      'systemd, SELinux, LVM',
      'Performance troubleshooting',
      'You type, we guide',
    ],
    sections: [
      {
        heading: 'Linux topics we help with',
        bullets: [
          '**systemd:** unit files, overrides with `systemctl edit`, dependencies and ordering, timers that replace cron, and reading logs with `journalctl -u`.',
          '**Permissions and SELinux:** ownership, ACLs, sudoers rules, SELinux contexts, booleans, `restorecon`, and reading AVC denials with `ausearch` and `audit2why`.',
          '**Disk and LVM:** extending logical volumes and filesystems online, XFS vs ext4 growth, inode exhaustion, fstab mistakes and mounting new EBS or managed disks.',
          '**Networking:** `ip`, `ss`, `nmcli`, firewalld and iptables/nftables rules, DNS resolution with systemd-resolved, routing and MTU problems.',
          '**Performance:** load average, CPU steal, memory pressure and the OOM killer, I/O wait, and tools like `top`, `vmstat`, `iostat`, `sar` and `perf`.',
          '**Scripting and patching:** bash scripts with proper error handling, `dnf`/`yum` and `apt` patching, kernel updates, and repo or GPG key errors.',
        ],
      },
      {
        heading: 'Common Linux problems we troubleshoot',
        bullets: [
          '`Job for nginx.service failed because the control process exited with error code` with nothing obvious in the service log. Often an SELinux port label, a bad config path or a permission issue.',
          '`No space left on device` while `df -h` shows free space. Usually inodes are full, or a deleted file is still held open by a process (`lsof +L1`).',
          '`Permission denied` for a web app reading files under `/home` or a custom directory, caused by SELinux context rather than file mode.',
          'A server that drops into emergency mode after reboot because of a typo or missing UUID in `/etc/fstab`.',
          '`Out of memory: Killed process` in `dmesg` and an app that keeps restarting under load.',
          '`Error: Failed to download metadata for repo` or `NO_PUBKEY` during patching.',
          'SSH that works for one user but not another, traced to home directory permissions or `authorized_keys` mode.',
        ],
      },
      {
        heading: 'What happens during a Linux session',
        steps: [
          'Message us with the distribution and version, what changed recently and the exact error. A screenshot of the terminal is fine.',
          'We match you with an engineer who supports that distro family and confirm a slot.',
          'You share your terminal and run the commands we suggest, one at a time. We explain what each command checks and what the output means.',
          'After the fix, we note the root cause and a check you can add to monitoring or your runbook so it does not surprise you again.',
        ],
        paragraphs: [
          'You keep root access to yourself. We never ask for SSH keys, passwords or a direct login to your servers.',
        ],
      },
      {
        heading: 'When we are online for Linux support',
        paragraphs: [
          'Linux issues tend to appear during patch nights and maintenance windows. We cover Indian working hours, the late evening slot that matches UK business hours and the overnight slot used by many US support rotations.',
          'If your team runs a monthly patch cycle, you can book the same window each month so a familiar engineer is on hand when the reboots start.',
        ],
      },
      {
        heading: 'Bash scripts that survive production',
        paragraphs: [
          'Many requests are about automation rather than firefighting. We review scripts you wrote for backups, log rotation, user provisioning or health checks, and help you add `set -euo pipefail`, quoting, traps for cleanup, proper exit codes and logging. Where a script is getting too big, we talk through moving it to Ansible or Python.',
        ],
      },
      {
        heading: 'Who uses Linux job support',
        bullets: [
          'Junior sysadmins and L2 support engineers handling production tickets.',
          'DevOps and cloud engineers who now own the OS layer of EC2 or Azure VMs.',
          'Windows administrators moving into Linux-heavy teams.',
          'Developers who must debug their own app servers or containers.',
        ],
        paragraphs: [
          'Linux skills underpin most infrastructure work. See our [DevOps job support](/devops-job-support) and [AWS job support](/aws-job-support) pages for the layers above the OS, and our [Linux interview questions](/blog/linux-interview-questions) if you are preparing for a move.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Which Linux distributions do you support?',
        answer:
          'RHEL and its rebuilds such as Rocky and AlmaLinux, CentOS Stream, Ubuntu, Debian, Amazon Linux and SUSE. Tell us the version when you message so we match the right engineer.',
      },
      {
        question: 'Should I just disable SELinux to make my app work?',
        answer:
          'No. Disabling it removes a security layer and many audits will flag it. In most cases the fix is a correct file context, a port label or a boolean. We help you read the denial and apply the narrow fix.',
      },
      {
        question: 'Can you help find why a Linux server is slow?',
        answer:
          'Yes. We check CPU, memory, disk I/O and network in order, using tools you already have such as top, vmstat, iostat and sar, and narrow it down to a process or resource.',
      },
      {
        question: 'Do you help with bash scripting tasks?',
        answer:
          'Yes. We help you write new scripts and fix existing ones, with attention to error handling, quoting, logging and safe use on production servers.',
      },
      {
        question: 'Is Linux job support useful for RHCSA or interview preparation?',
        answer:
          'Job support focuses on your work tasks, but the same skills appear in exams and interviews. For interview practice, our mock interview service is the better fit.',
      },
      {
        question: 'How do I start Linux job support?',
        answer:
          'Send the distro, the problem and any error text on WhatsApp. We confirm an engineer and a time. Contact us for current pricing and schedules.',
      },
    ],
    related: ['/devops-job-support', '/aws-job-support', '/cloud-job-support', '/blog/linux-interview-questions', '/mock-interview-preparation'],
    schema: { type: 'Service', name: 'Linux Job Support' },
  },
  // ---------------------------------------------------------------- React
  {
    path: '/react-job-support',
    cluster: 'job-support',
    navLabel: 'React Job Support',
    title: 'React Job Support: Hooks, Redux, Next.js | CloudOpsDesk',
    description:
      'React job support for frontend developers: hooks, Redux, Zustand, React Query, Next.js, TypeScript, testing and performance. Pair on your own code live.',
    h1: 'React Job Support for Frontend Developers',
    intro: [
      'React job support is pair-programming help for developers who build React apps at work and are stuck on a feature, a bug or a code review comment. You share your editor and browser, write the code yourself, and a senior React developer helps you reason through it.',
      'Typical sessions cover hooks, state management with Redux Toolkit, Zustand or React Query, rendering performance, Next.js App Router, testing with Jest or Vitest and React Testing Library, and TypeScript types that refuse to compile.',
    ],
    highlights: [
      'Hooks and state management',
      'Next.js App Router',
      'TypeScript and testing',
      'Pair on your own codebase',
    ],
    sections: [
      {
        heading: 'React areas we cover',
        bullets: [
          '**Hooks:** `useEffect` dependencies and cleanup, `useMemo` and `useCallback` used correctly, custom hooks, `useRef` for DOM and mutable values, and `useReducer` for complex forms.',
          '**State management:** Redux Toolkit slices and RTK Query, Zustand stores, React Query (TanStack Query) caching and invalidation, and Context without needless re-renders.',
          '**Next.js:** App Router layouts, Server vs Client Components, data fetching and caching, route handlers, middleware and deployment on Vercel or containers.',
          '**Performance:** React DevTools Profiler, memoisation, list virtualisation, code splitting with `lazy` and Suspense, and Core Web Vitals.',
          '**Testing:** React Testing Library queries, mocking API calls with MSW, async tests that time out, and Cypress or Playwright end-to-end flows.',
          '**TypeScript:** typing props, generics in components, event types, discriminated unions for API states and strict mode errors.',
        ],
      },
      {
        heading: 'React bugs and errors we help untangle',
        bullets: [
          '`Too many re-renders. React limits the number of renders to prevent an infinite loop.` Usually a state setter called during render.',
          '`Warning: Each child in a list should have a unique "key" prop` and the subtle bugs that follow when index keys are used on reorderable lists.',
          '`Hydration failed because the initial UI does not match what was rendered on the server` in Next.js, from dates, `window` checks or random IDs.',
          'A `useEffect` that fires twice in development because of Strict Mode, or loops forever because an object dependency changes every render.',
          'Stale data after a mutation because the React Query key or RTK Query tag was not invalidated.',
          '`Type \'string | undefined\' is not assignable to type \'string\'` across a component tree after enabling strict mode.',
          'A test failing with `Unable to find an element with the text` because it does not wait for async state with `findBy` or `waitFor`.',
        ],
      },
      {
        heading: 'How a React pairing session runs',
        steps: [
          'Send the ticket summary, the error or screen recording, and your stack (React version, Next.js or Vite, state library).',
          'We assign a React developer who uses that stack and fix a time.',
          'You share your IDE and browser DevTools. You type; the developer suggests where to look, asks questions and explains the patterns behind the fix.',
          'Before ending, we check the change against your tests and lint rules so it is ready for your pull request.',
        ],
        paragraphs: [
          'Your repository stays on your machine. We do not ask for Git access, and you can blur any client branding or data on screen.',
        ],
      },
      {
        heading: 'Scheduling around sprint deadlines',
        paragraphs: [
          'Frontend work often has a demo or a sprint review at the end. We offer React sessions during the Indian day, in the evening overlap with UK teams and late at night for developers working on US product teams.',
          'If you are partway through a large feature, you can book short daily sessions across the sprint instead of one long call.',
        ],
      },
      {
        heading: 'What to share when you message us',
        bullets: [
          'The React, Next.js and TypeScript versions from `package.json`.',
          'The browser console error and the component stack it shows.',
          'A short screen recording if the bug is visual or depends on a sequence of clicks.',
          'The pull request comment or acceptance criteria you are working against.',
        ],
      },
      {
        heading: 'Who asks for React job support',
        bullets: [
          'Developers who moved from Angular or plain JavaScript and joined a React team.',
          'Backend or full stack developers asked to pick up frontend tickets.',
          'React developers moving an app from Create React App or Pages Router to Vite or the App Router.',
          'Freshers on their first project with an unfamiliar state library.',
        ],
      },
      {
        heading: 'Writing React code reviewers approve',
        paragraphs: [
          'A lot of time is lost in review cycles. We help you keep components small, push state down to where it is used, derive values instead of syncing them with effects, and write tests that check behaviour rather than implementation. That habit cuts review comments over time.',
          'For full stack work with an API behind your UI, see our [full stack job support](/full-stack-job-support) and [Node.js job support](/nodejs-job-support). Preparing for a switch? Our [React interview questions](/blog/react-interview-questions) are a good place to start.',
        ],
      },
    ],
    faqs: [
      {
        question: 'What does React job support cover?',
        answer:
          'Help with real tasks in your React codebase: hooks, state management, Next.js, performance, TypeScript and testing. You write the code over screen share and a senior developer guides you.',
      },
      {
        question: 'Do you support Next.js App Router and Server Components?',
        answer:
          'Yes. We help with layouts, Server and Client Component boundaries, data fetching and caching behaviour, and hydration errors.',
      },
      {
        question: 'Can you help me choose between Redux, Zustand and React Query?',
        answer:
          'Yes, in the context of your app. Server state usually fits React Query or RTK Query, while small client state often fits Zustand or Context. We look at what your team already uses before suggesting a change.',
      },
      {
        question: 'My React app is slow. Where do we start?',
        answer:
          'We profile it with React DevTools and the browser Performance panel, find which components re-render or block the main thread, and fix the biggest costs first.',
      },
      {
        question: 'Do you help with React Native?',
        answer:
          'We can help with shared React concepts and some React Native issues. Share the details first so we can confirm whether a suitable mobile developer is available.',
      },
      {
        question: 'How is this different from a React course?',
        answer:
          'A course follows a fixed syllabus. Job support starts from your own ticket and codebase, so you learn exactly what your current work needs.',
      },
    ],
    related: ['/full-stack-job-support', '/nodejs-job-support', '/qa-job-support', '/blog/react-interview-questions'],
    schema: { type: 'Service', name: 'React Job Support' },
  },
  // ---------------------------------------------------------------- Node.js
  {
    path: '/nodejs-job-support',
    cluster: 'job-support',
    navLabel: 'Node.js Job Support',
    title: 'Node.js Job Support: Express, NestJS, APIs | CloudOpsDesk',
    description:
      'Node.js job support for backend developers: Express, NestJS, async errors, memory leaks, event loop blocking, auth and ORMs. Debug your own code with an expert.',
    h1: 'Node.js Job Support for Backend Developers',
    intro: [
      'Node.js job support is live help for developers who build and run Node.js services at work. When an API leaks memory, hangs under load or throws an unhandled rejection in production, you share your screen and debug it with an experienced Node.js engineer. You write the code; we help you find the cause.',
      'We work with Express, NestJS and Fastify APIs, TypeScript, async error handling, memory leaks, event loop blocking, authentication with JWT and OAuth, and ORMs such as Prisma, TypeORM and Sequelize.',
    ],
    highlights: [
      'Express, NestJS, Fastify',
      'Memory leaks and event loop',
      'Prisma, TypeORM, Sequelize',
      'Evening and overnight slots',
    ],
    sections: [
      {
        heading: 'Node.js topics we support',
        bullets: [
          '**Frameworks:** Express middleware order, NestJS modules, providers and dependency injection, guards and interceptors, and Fastify plugins.',
          '**Async code:** promises vs callbacks, `async`/`await` error handling, unhandled rejections, and running work in parallel with `Promise.all` safely.',
          '**Performance:** event loop lag, CPU-heavy work moved to worker threads, streams for large files, and clustering or horizontal scaling.',
          '**Memory:** heap snapshots in Chrome DevTools, `--inspect`, growing caches, listeners that are never removed and closures holding large objects.',
          '**APIs and auth:** REST and GraphQL design, validation with class-validator or Zod, JWT and refresh tokens, Passport strategies and OAuth with an identity provider.',
          '**Data:** Prisma migrations, TypeORM relations, Sequelize transactions, MongoDB with Mongoose, Redis caching and queues with BullMQ.',
        ],
      },
      {
        heading: 'Node.js errors people bring to us',
        bullets: [
          '`FATAL ERROR: Reached heap limit Allocation failed - JavaScript heap out of memory` after a service has been running for a few hours.',
          '`UnhandledPromiseRejection` crashing the process because an `await` sits outside a try/catch or an Express handler does not pass errors to `next`.',
          '`Error [ERR_HTTP_HEADERS_SENT]: Cannot set headers after they are sent to the client` from a missing `return` after `res.send`.',
          '`MaxListenersExceededWarning: Possible EventEmitter memory leak detected`.',
          'NestJS `Nest can\'t resolve dependencies of the UserService (?)`, caused by a missing provider or a circular import.',
          'Requests that time out under load because a synchronous `JSON.parse`, crypto call or regex blocks the event loop.',
          '`ECONNRESET`, `ETIMEDOUT` or connection pool exhaustion when talking to Postgres or an upstream API.',
        ],
      },
      {
        heading: 'Inside a Node.js debugging session',
        steps: [
          'Message us with your Node version, framework, the error or symptom and when it started.',
          'We pick an engineer familiar with your framework and database and book a time.',
          'You share your editor and terminal. If needed, you start the app with `--inspect` and we read heap snapshots, CPU profiles or logs together.',
          'You apply the fix and add a test or a metric so the same failure is caught earlier next time.',
        ],
        paragraphs: [
          'We do not ask for access to your repository, servers or environment secrets. Keep `.env` files closed while sharing.',
        ],
      },
      {
        heading: 'Help when your API is under pressure',
        paragraphs: [
          'Backend incidents do not wait for office hours. Many developers we help are in India supporting US users, so peak traffic lands in the Indian night. We run Node.js sessions through the Indian day, the UK afternoon and the US overnight shift.',
          'If you are on an on-call rotation, tell us the week in advance and we will try to keep an engineer available for your shift.',
        ],
      },
      {
        heading: 'Details that speed up a Node.js session',
        bullets: [
          'Your `node -v` output and the versions of the framework and ORM from `package.json`.',
          'The full stack trace, not just the first line, plus the request that triggers it.',
          'Memory or CPU graphs from your monitoring tool if the problem builds up over time.',
          'Whether it fails locally, in a container, or only in the deployed environment.',
        ],
        paragraphs: [
          'With these in hand we can usually reproduce the issue in the first few minutes, which leaves the rest of the call for the fix and the explanation.',
        ],
      },
      {
        heading: 'Who uses Node.js job support',
        bullets: [
          'Frontend developers moving into backend work on a Node.js API.',
          'Java or .NET developers joining a NestJS team.',
          'Full stack developers who own both a React app and its Node backend.',
          'Developers asked to fix performance or memory problems in an older Express service.',
        ],
      },
      {
        heading: 'Structuring a Node.js service for the long term',
        paragraphs: [
          'Beyond the bug in front of you, we help you set up central error handling, structured logging with pino or winston, request IDs, graceful shutdown on `SIGTERM`, health checks and config loaded from the environment. These small pieces make Node services much easier to run in Docker and Kubernetes.',
          'For related work, see our [React job support](/react-job-support), [full stack job support](/full-stack-job-support) and [DevOps job support](/devops-job-support) for deploying your services.',
        ],
      },
    ],
    faqs: [
      {
        question: 'What is Node.js job support?',
        answer:
          'One-to-one help with real Node.js work: APIs, async errors, performance, memory leaks, authentication and databases. You share your screen, write the code and learn the reasoning behind each fix.',
      },
      {
        question: 'Can you help me find a memory leak in Node.js?',
        answer:
          'Yes. We take heap snapshots at intervals, compare them to see which objects keep growing, and trace them back to the code holding the reference.',
      },
      {
        question: 'Do you support NestJS?',
        answer:
          'Yes. We help with module structure, dependency injection errors, guards, pipes, interceptors, microservices transport and testing with the Nest testing module.',
      },
      {
        question: 'Which ORMs and databases do you work with?',
        answer:
          'Prisma, TypeORM, Sequelize, Mongoose and plain query builders such as Knex, with Postgres, MySQL and MongoDB being the most common. Redis for caching and queues also comes up often.',
      },
      {
        question: 'Can you help with Node.js on AWS Lambda?',
        answer:
          'Yes. Cold starts, bundle size, connection reuse with databases and timeout settings are common Lambda topics we cover.',
      },
      {
        question: 'How do I book a Node.js session?',
        answer:
          'Send your task details on WhatsApp. We match an engineer and confirm a time. Contact us for current pricing and available schedules.',
      },
    ],
    related: ['/react-job-support', '/full-stack-job-support', '/python-job-support', '/devops-job-support', '/aws-job-support'],
    schema: { type: 'Service', name: 'Node.js Job Support' },
  },
  // ---------------------------------------------------------------- Golang
  {
    path: '/golang-job-support',
    cluster: 'job-support',
    navLabel: 'Golang Job Support',
    title: 'Golang Job Support: Goroutines, gRPC | CloudOpsDesk',
    description:
      'Golang job support for Go developers: goroutines, channels, context, race conditions, gRPC microservices and Kubernetes operators. Debug your real code live.',
    h1: 'Golang Job Support for Go Developers and Platform Engineers',
    intro: [
      'Golang job support helps developers who write Go at work and are blocked by a concurrency bug, a deadlock, a failing gRPC call or an operator that will not reconcile. You share your editor and terminal, you write and run the code, and an engineer who has shipped Go services pairs with you to find the cause.',
      'Go is common in backend microservices and in cloud-native tooling around Kubernetes. Our sessions cover goroutines, channels, `context`, race conditions, error handling, gRPC and protobuf, testing, profiling, and Kubernetes controllers built with controller-runtime or Kubebuilder.',
    ],
    highlights: [
      'Goroutines, channels, context',
      'gRPC and microservices',
      'Kubernetes operators',
      'You write the code',
    ],
    sections: [
      {
        heading: 'Go topics we help with',
        bullets: [
          '**Concurrency:** goroutine lifecycles, buffered vs unbuffered channels, `select`, `sync.WaitGroup`, `sync.Mutex`, `errgroup` and worker pools.',
          '**Context:** passing `context.Context` through call chains, timeouts and cancellation, and stopping goroutines that outlive their request.',
          '**Correctness:** the race detector (`go test -race`), shared map access, closures over loop variables in older Go versions, and nil interface traps.',
          '**Microservices and gRPC:** protobuf design, generated code with buf or protoc, interceptors, deadlines, status codes, and REST gateways.',
          '**Kubernetes operators:** controller-runtime reconcilers, CRDs with Kubebuilder or Operator SDK, finalizers, owner references, status updates and envtest.',
          '**Tooling and performance:** Go modules and private modules, `pprof` CPU and heap profiles, benchmarks, table-driven tests and golangci-lint.',
        ],
      },
      {
        heading: 'Go errors and bugs we work through',
        bullets: [
          '`fatal error: all goroutines are asleep - deadlock!` from a channel send with no receiver or a WaitGroup that never reaches zero.',
          '`fatal error: concurrent map writes` in a service that only fails under load.',
          '`WARNING: DATA RACE` reported by `go test -race` in code that "works on my machine".',
          '`panic: runtime error: invalid memory address or nil pointer dereference` from a nil pointer inside an interface or an unchecked error return.',
          'gRPC `rpc error: code = DeadlineExceeded desc = context deadline exceeded` between services, traced to missing deadlines or a blocked handler.',
          'An operator stuck in a reconcile loop, or failing with `the object has been modified; please apply your changes to the latest version and try again`.',
          'Goroutine counts climbing in `pprof` because a ticker or HTTP response body is never closed.',
        ],
      },
      {
        heading: 'How a Go pairing session goes',
        steps: [
          'Send the Go version, what the code is meant to do, the error or panic output and how you reproduce it.',
          'We match you with a Go engineer who knows your area, whether that is APIs, gRPC or Kubernetes controllers.',
          'You share your screen and run tests, the race detector or pprof as we go. We explain what the output shows and why the bug happens.',
          'You write the fix and a test that would have caught it, then run the full suite before you push.',
        ],
        paragraphs: [
          'Your code stays in your repo and your cluster credentials stay on your machine. We only see what you choose to share on screen.',
        ],
      },
      {
        heading: 'Session times for Go teams',
        paragraphs: [
          'Go teams are spread across many time zones, especially in platform and infrastructure companies. We schedule Go sessions in the Indian working day, around UK office hours and through the night for developers working with US-based teams.',
          'For a feature that spans several days, such as building a new operator, a short recurring slot works better than one long call.',
        ],
      },
      {
        heading: 'Useful output to capture before we meet',
        bullets: [
          'The output of `go version` and `go env GOOS GOARCH`, and the relevant part of `go.mod`.',
          'The full panic trace or `go test -race` report, including the goroutine stacks.',
          'For leaks or slowness, a goroutine dump or a pprof profile saved from the running service.',
          'For operators, the controller logs and `kubectl describe` on the custom resource.',
        ],
        paragraphs: [
          'Goroutine stacks in particular tell us a lot. They show where each goroutine is blocked, which often points straight at the bug.',
        ],
      },
      {
        heading: 'Who asks for Golang support',
        bullets: [
          'Java, Python or Node.js developers who joined a Go team and find concurrency unfamiliar.',
          'DevOps and platform engineers writing their first Kubernetes operator or CLI tool.',
          'Backend developers moving REST services to gRPC.',
          'Go developers chasing intermittent production bugs they cannot reproduce locally.',
        ],
      },
      {
        heading: 'Idiomatic Go that passes review',
        paragraphs: [
          'Go reviewers care about small interfaces defined where they are used, errors wrapped with `%w` and checked with `errors.Is` and `errors.As`, no goroutines started without a clear way to stop them, and context as the first argument. We help you build those habits on your own code so review cycles get shorter.',
          'Go services usually run on Kubernetes. Our [Kubernetes job support](/kubernetes-job-support) and [DevOps job support](/devops-job-support) cover the deployment side, and the [system design mock interview](/system-design-mock-interview) helps if you are preparing for a senior backend role.',
        ],
      },
    ],
    faqs: [
      {
        question: 'What is Golang job support?',
        answer:
          'Live, one-to-one help with the Go code you write at work: concurrency, gRPC, microservices, testing and Kubernetes operators. You share your screen and drive; an experienced Go engineer guides you.',
      },
      {
        question: 'Can you help me fix a deadlock or race condition?',
        answer:
          'Yes. We reproduce it with tests, use the race detector and goroutine dumps, and work out which shared state or channel pattern causes it before you change the code.',
      },
      {
        question: 'Do you support writing Kubernetes operators in Go?',
        answer:
          'Yes. We help with Kubebuilder and Operator SDK projects, reconcile logic, CRD design, finalizers, status conditions and testing with envtest.',
      },
      {
        question: 'Can you help with Go performance problems?',
        answer:
          'Yes. We collect CPU and heap profiles with pprof, look at allocations and lock contention, and help you change the hot paths with benchmarks to confirm the gain.',
      },
      {
        question: 'I am new to Go from Java. Is job support suitable?',
        answer:
          'Yes. Many people we help come from Java. We explain Go conventions, such as errors as values and composition over inheritance, using your real tasks.',
      },
      {
        question: 'How do I start?',
        answer:
          'Send a short description of your Go task or error on WhatsApp. We confirm an engineer and a slot. Contact us for current pricing and schedules.',
      },
    ],
    related: ['/kubernetes-job-support', '/devops-job-support', '/java-job-support', '/system-design-mock-interview'],
    schema: { type: 'Service', name: 'Golang Job Support' },
  },
  // ---------------------------------------------------------------- Selenium
  {
    path: '/selenium-job-support',
    cluster: 'job-support',
    navLabel: 'Selenium Job Support',
    title: 'Selenium Job Support: Frameworks, Grid, CI | CloudOpsDesk',
    description:
      'Selenium job support for QA automation engineers: framework design, flaky tests and waits, Grid, TestNG/JUnit, CI runs and Playwright migration. Live help.',
    h1: 'Selenium Job Support for QA Automation Engineers',
    intro: [
      'Selenium job support is live help for test automation engineers who are stuck on a failing suite, a flaky test or a framework change at work. You share your IDE and test runner, you write the code, and an experienced automation engineer helps you find out why the test fails and how to make it stable.',
      'We work with Selenium WebDriver in Java, Python and C#, Page Object Model frameworks, TestNG and JUnit, Cucumber BDD, Selenium Grid and Docker, CI pipelines in Jenkins, GitHub Actions or Azure DevOps, and planned moves from Selenium to Playwright.',
    ],
    highlights: [
      'Flaky tests and waits',
      'TestNG, JUnit, Cucumber',
      'Grid, Docker and CI',
      'Playwright migration help',
    ],
    sections: [
      {
        heading: 'Selenium work we support',
        bullets: [
          '**Framework design:** Page Object Model and Page Factory, base classes, driver management, config per environment, test data handling and reporting with Allure or Extent Reports.',
          '**Waits and stability:** explicit waits with `WebDriverWait` and `ExpectedConditions`, why mixing implicit and explicit waits causes delays, and dealing with spinners and animations.',
          '**Locators:** stable CSS and XPath strategies, shadow DOM, iframes, dynamic IDs, and working with developers to add test IDs.',
          '**Runners:** TestNG groups, data providers, listeners and parallel runs; JUnit 5 extensions; Cucumber feature files and step definitions.',
          '**Grid and CI:** Selenium Grid 4 with Docker, headless Chrome and Firefox, running suites in Jenkins, GitHub Actions or Azure DevOps, and cloud grids.',
          '**Migration:** planning a move to Playwright, running both side by side, and deciding which tests to rewrite first.',
        ],
      },
      {
        heading: 'Selenium failures we help fix',
        bullets: [
          '`org.openqa.selenium.StaleElementReferenceException: stale element reference: element is not attached to the page document` after the page re-renders.',
          '`ElementClickInterceptedException: element click intercepted: Element is not clickable at point (x, y). Other element would receive the click`, usually an overlay or sticky header.',
          '`NoSuchElementException` that only happens in CI, caused by a different window size, slower environment or missing wait.',
          '`SessionNotCreatedException: This version of ChromeDriver only supports Chrome version ...` after a browser auto-update.',
          '`TimeoutException: Expected condition failed: waiting for visibility of element` on a page that loads data asynchronously.',
          'Tests that pass alone but fail in parallel because they share a static WebDriver or test data.',
          'Grid nodes not registering, or sessions queuing forever, in a Docker Compose or Kubernetes setup.',
        ],
      },
      {
        heading: 'How we pair on your test suite',
        steps: [
          'Message us with your language, test runner, the failing test name, the stack trace and whether it fails locally, in CI or both.',
          'We match you with an automation engineer who uses the same stack.',
          'You share your screen and run the test. We watch it fail, check the DOM and timing in DevTools, and agree on the root cause.',
          'You change the locator, wait or framework code, then rerun several times, including in parallel, to confirm it is stable.',
        ],
        paragraphs: [
          'The application under test and your test code stay on your side. We do not need logins to your test environments.',
        ],
      },
      {
        heading: 'Help that matches your release cycle',
        paragraphs: [
          'Regression runs often happen overnight before a release, so failures land on your desk first thing in the morning or late in the evening for onshore teams. We hold Selenium sessions during Indian hours, the UK overlap and the US overnight window.',
          'During a release week you can book a daily slot to clear the red tests from the previous run.',
        ],
      },
      {
        heading: 'What to collect before a Selenium session',
        bullets: [
          'The Selenium, browser and driver versions, and whether you use Selenium Manager or WebDriverManager.',
          'The full stack trace and the line of test code it points to.',
          'A screenshot or video captured at the moment of failure, if your framework saves one.',
          'The CI log for the failing run, and how often the test fails out of several runs.',
        ],
        paragraphs: [
          'Knowing the failure rate matters. A test that fails one run in ten needs a different approach from one that fails every time.',
        ],
      },
      {
        heading: 'Who uses Selenium job support',
        bullets: [
          'Manual testers who have moved into an automation role.',
          'Automation engineers who inherited a framework that nobody documented.',
          'SDETs asked to run suites in parallel in CI or on a Grid for the first time.',
          'Teams evaluating whether to move from Selenium to Playwright.',
        ],
      },
      {
        heading: 'Cutting flakiness for good',
        paragraphs: [
          'Most flaky Selenium tests come from timing, shared state or brittle locators. We help you remove `Thread.sleep`, wait for a specific condition instead, isolate test data per test, reset state between runs and retry only where it makes sense. A stable suite is what makes testers trusted on a team.',
          'For API testing and wider QA work, see our [QA automation job support](/qa-job-support). Preparing for interviews? Read our [Selenium interview questions](/blog/selenium-interview-questions) and consider a [mock interview](/mock-interview-preparation).',
        ],
      },
    ],
    faqs: [
      {
        question: 'What does Selenium job support include?',
        answer:
          'Help with your real automation tasks: framework design, failing and flaky tests, Grid setup, CI runs and reporting. You run the tests and write the code while an experienced engineer guides you.',
      },
      {
        question: 'Which languages do you support for Selenium?',
        answer:
          'Java with TestNG or JUnit is the most common, followed by Python with pytest and C# with NUnit. Tell us your stack and we will match the right engineer.',
      },
      {
        question: 'How do you fix flaky Selenium tests?',
        answer:
          'We find the real cause first: timing, state, data or locators. Then we replace fixed sleeps with explicit waits, isolate data and stabilise locators, and rerun the test many times to confirm.',
      },
      {
        question: 'Can you help us migrate from Selenium to Playwright?',
        answer:
          'Yes. We help you plan the order of migration, set up the Playwright project alongside the existing suite and convert tests while keeping coverage.',
      },
      {
        question: 'Do you help with Cucumber BDD frameworks?',
        answer:
          'Yes. We help with feature file structure, step definition reuse, hooks, sharing state between steps and running Cucumber tests in parallel.',
      },
      {
        question: 'How do I book a Selenium session?',
        answer:
          'Share your test stack and the failing test on WhatsApp. We confirm an engineer and a time. Contact us for current pricing and schedules.',
      },
    ],
    related: ['/qa-job-support', '/java-job-support', '/python-job-support', '/blog/selenium-interview-questions', '/mock-interview-preparation'],
    schema: { type: 'Service', name: 'Selenium Job Support' },
  },
  // ---------------------------------------------------------------- Power BI
  {
    path: '/power-bi-job-support',
    cluster: 'job-support',
    navLabel: 'Power BI Job Support',
    title: 'Power BI Job Support: DAX, Modeling, RLS | CloudOpsDesk',
    description:
      'Power BI job support for BI developers and analysts: DAX, data modeling, Power Query, performance, RLS, gateways and deployment pipelines. Fix reports live.',
    h1: 'Power BI Job Support for BI Developers and Analysts',
    intro: [
      'Power BI job support is one-to-one help for analysts and BI developers who build reports at work and get stuck on a measure, a slow model or a refresh that fails in the service. You share Power BI Desktop or the service on screen, make every change yourself, and an experienced Power BI developer helps you understand what is going on.',
      'Sessions cover DAX, star schema data modeling, Power Query (M), report performance, row-level security, on-premises data gateways, workspaces and deployment pipelines.',
    ],
    highlights: [
      'DAX and data modeling',
      'Power Query and refresh',
      'RLS and gateways',
      'Your data stays on your screen',
    ],
    sections: [
      {
        heading: 'Power BI areas we cover',
        bullets: [
          '**DAX:** `CALCULATE` and filter context, context transition, time intelligence with a proper date table, `SUMX` and other iterators, variables, and measures vs calculated columns.',
          '**Data modeling:** star schema design, relationship direction and cardinality, role-playing dates, bridge tables for many-to-many, and removing unused columns.',
          '**Power Query:** query folding, merging and appending, parameters, incremental refresh setup, and handling messy Excel and SharePoint sources.',
          '**Performance:** Performance Analyzer, DAX Studio and VertiPaq Analyzer, reducing model size, and Import vs DirectQuery vs composite models.',
          '**Security:** static and dynamic row-level security with `USERPRINCIPALNAME()`, object-level security and testing roles with "View as".',
          '**Service and deployment:** on-premises data gateway setup, scheduled refresh, workspaces and apps, deployment pipelines and sharing permissions.',
        ],
      },
      {
        heading: 'Power BI problems we help solve',
        bullets: [
          'A measure that returns the same total on every row, or a blank, because the filter context is not what you expect.',
          '`A circular dependency was detected` when adding a calculated column or relationship.',
          'Scheduled refresh failing with `The credentials provided for the SQL source are invalid` or `Unable to connect to the data source` through the gateway.',
          '`Expression.Error: The column \'X\' of the table wasn\'t found` after the source file or table changed.',
          'Visuals that take many seconds to load because of a large flat table, high-cardinality columns or bi-directional relationships.',
          'Time intelligence measures such as YTD or same period last year giving wrong results because the date table is not marked or is incomplete.',
          'RLS that works in Desktop but users in the service still see all rows, or see nothing.',
        ],
      },
      {
        heading: 'How a Power BI session works',
        steps: [
          'Send a short description, the measure or query involved, any error text and whether the issue is in Desktop or the service.',
          'We assign a Power BI developer and book a slot.',
          'You share your screen. We look at the model view, the DAX or M code and the refresh history together, and the developer explains what each part is doing.',
          'You make the change and check the numbers against a figure the business already trusts.',
        ],
        paragraphs: [
          'Business data is sensitive. You can work on a copy with masked or sample data, and we never ask for access to your tenant or workspace.',
        ],
      },
      {
        heading: 'Scheduling around reporting deadlines',
        paragraphs: [
          'BI work peaks at month end and before leadership reviews. We run Power BI sessions in Indian business hours, during the UK working afternoon and in late-night slots for analysts supporting US stakeholders.',
          'If a quarterly report is due, book a few sessions across that week so you have help both when building and when validating the numbers.',
        ],
      },
      {
        heading: 'Preparing your report for a session',
        bullets: [
          'The exact measure or query, copied as text, and the number you expected to see.',
          'A screenshot of the model view showing the tables and relationships involved.',
          'The refresh history entry with its error details, if the problem is in the service.',
          'The Power BI Desktop version, and whether the dataset uses Import, DirectQuery or both.',
        ],
        paragraphs: [
          'An expected number from a trusted source, such as a finance extract, lets us test each change against something real instead of guessing.',
        ],
      },
      {
        heading: 'Who uses Power BI job support',
        bullets: [
          'Excel analysts who have moved into Power BI development.',
          'BI developers coming from Tableau, Qlik or SSRS.',
          'Data engineers who must also deliver reports on top of their pipelines.',
          'Developers handed a complex report built by someone who has since left.',
        ],
      },
      {
        heading: 'Getting the model right first',
        paragraphs: [
          'Most hard DAX problems are really model problems. A clean star schema with one date table, single-direction relationships and narrow fact tables makes measures shorter and reports faster. We often spend part of a session fixing the model so the measure you were fighting becomes simple.',
          'If your reports sit on top of a warehouse, our [Snowflake job support](/snowflake-job-support) and [data engineer job support](/data-engineer-job-support) cover the upstream side. For interview practice on SQL, see our [SQL interview questions](/blog/sql-interview-questions).',
        ],
      },
    ],
    faqs: [
      {
        question: 'What is Power BI job support?',
        answer:
          'Live help with your own Power BI work: DAX measures, data models, Power Query, refresh problems, security and deployment. You do the work on screen and an experienced developer guides you.',
      },
      {
        question: 'Can you help me write complex DAX measures?',
        answer:
          'Yes. We start from what the business wants to see, check the model, and build the measure step by step with variables so you understand how filter context affects it.',
      },
      {
        question: 'My Power BI report is slow. Can you help?',
        answer:
          'Yes. We use Performance Analyzer and DAX Studio to find which visuals and measures are slow, then fix model size, relationships and DAX patterns that cause the delay.',
      },
      {
        question: 'Do you help with gateway and refresh errors?',
        answer:
          'Yes. We check gateway status, data source credentials, privacy levels and query folding, and help you get scheduled or incremental refresh working.',
      },
      {
        question: 'Do you support Microsoft Fabric?',
        answer:
          'We can help with Power BI items inside Fabric workspaces, such as semantic models and reports. For other Fabric workloads, share the details first so we can confirm the right person is available.',
      },
      {
        question: 'How do I get started?',
        answer:
          'Message us on WhatsApp with your report problem. We confirm a developer and a time. Contact us for current pricing and schedules.',
      },
    ],
    related: ['/data-engineer-job-support', '/snowflake-job-support', '/ai-ml-job-support', '/blog/sql-interview-questions'],
    schema: { type: 'Service', name: 'Power BI Job Support' },
  },
  // ---------------------------------------------------------------- Snowflake
  {
    path: '/snowflake-job-support',
    cluster: 'job-support',
    navLabel: 'Snowflake Job Support',
    title: 'Snowflake Job Support: Tuning, Snowpipe, dbt | CloudOpsDesk',
    description:
      'Snowflake job support for data engineers: warehouse sizing and cost, query tuning, Snowpipe, streams and tasks, RBAC and dbt. Solve your real tickets live.',
    h1: 'Snowflake Job Support for Data Engineers and Analysts',
    intro: [
      'Snowflake job support is live help for data engineers and analytics engineers who work in Snowflake and need to fix a slow query, a broken pipeline or a permissions mess. You share Snowsight or your SQL client, run every statement yourself, and an engineer who has built on Snowflake helps you read the query profile and choose the fix.',
      'Our sessions cover virtual warehouse sizing and cost, query tuning, clustering, Snowpipe and COPY INTO, streams and tasks, role-based access control, and dbt projects running on Snowflake.',
    ],
    highlights: [
      'Warehouse cost and sizing',
      'Query profile tuning',
      'Snowpipe, streams and tasks',
      'dbt on Snowflake',
    ],
    sections: [
      {
        heading: 'Snowflake topics we support',
        bullets: [
          '**Warehouses and cost:** sizing, auto-suspend and auto-resume, multi-cluster warehouses, resource monitors, and finding expensive queries in `ACCOUNT_USAGE` views.',
          '**Query tuning:** reading the query profile, partition pruning, spilling to local and remote storage, exploding joins, clustering keys and search optimization.',
          '**Loading:** stages and file formats, `COPY INTO` options, Snowpipe with auto-ingest from S3, Azure Blob or GCS, and handling bad records.',
          '**Change processing:** streams on tables and views, tasks and task graphs, dynamic tables, `MERGE` patterns for SCD Type 2.',
          '**Security:** role hierarchy, future grants, database roles, masking policies, row access policies and service users for tools.',
          '**dbt with Snowflake:** incremental models, `merge` and `delete+insert` strategies, snapshots, tests, warehouse selection per model and CI runs.',
        ],
      },
      {
        heading: 'Snowflake issues we help resolve',
        bullets: [
          '`SQL compilation error: Object \'DB.SCHEMA.TABLE\' does not exist or not authorized`. Usually a role or grant problem, not a missing table.',
          '`Insufficient privileges to operate on schema` when a dbt run or service user tries to create a table.',
          'A query with huge "Bytes spilled to remote storage" in the profile, running for many minutes on a large warehouse.',
          '`Number of columns in file does not match that of the corresponding table` or `Numeric value \'\' is not recognized` during `COPY INTO`.',
          'Snowpipe files that never load. We check `SYSTEM$PIPE_STATUS`, `COPY_HISTORY` and the cloud event notification setup.',
          'A task graph that stopped running because the root task is suspended or the owner role lost a grant.',
          'Credit usage jumping after a warehouse was left without auto-suspend or a BI tool kept it awake.',
        ],
      },
      {
        heading: 'How a Snowflake session works',
        steps: [
          'Send the query ID or SQL, the error text, the warehouse size and the role you are using.',
          'We assign a Snowflake engineer, ideally one who also knows your loading tool or dbt setup.',
          'You share your screen and open the query profile or history. We walk through the plan with you and find where the time or the error comes from.',
          'You change the SQL, model, grant or pipe and compare the new profile or result with the old one.',
        ],
        paragraphs: [
          'We never ask for Snowflake credentials. Use a role with only the access you normally have, and mask sensitive columns when sharing results on screen.',
        ],
      },
      {
        heading: 'Support across data pipeline schedules',
        paragraphs: [
          'Nightly loads often finish, or fail, in the early Indian morning, while US analysts start asking questions late in the Indian evening. We offer Snowflake sessions throughout the Indian day, around UK office hours and in the US overnight window.',
          'If you are moving a pipeline from an older warehouse, share your cutover dates and we will try to keep the same engineer for each step.',
        ],
      },
      {
        heading: 'What to have open before a Snowflake call',
        bullets: [
          'The query ID from Query History, so we can open the profile directly.',
          'The output of `SELECT CURRENT_ROLE(), CURRENT_WAREHOUSE()` for the session that failed.',
          'For grant issues, the result of `SHOW GRANTS TO ROLE` for the role involved.',
          'For dbt, the compiled SQL from the `target` folder and the model config.',
        ],
        paragraphs: [
          'Most permission errors become clear once we see the active role next to the grants. Having both ready saves a lot of back and forth.',
        ],
      },
      {
        heading: 'Who uses Snowflake job support',
        bullets: [
          'Data engineers migrating from Teradata, Oracle, Redshift or SQL Server to Snowflake.',
          'Analytics engineers building dbt models who need help with incremental logic.',
          'Platform teams asked to cut Snowflake credit usage.',
          'Analysts who now own permissions and data loads as well as reports.',
        ],
      },
      {
        heading: 'Keeping Snowflake fast and affordable',
        paragraphs: [
          'Cost and speed are linked. Right-sized warehouses with short auto-suspend, separate warehouses for loading, transformation and BI, filters that allow pruning, and clustering only where it pays off will usually fix both. We help you apply these steps to your own workload rather than in theory.',
          'Many Snowflake pipelines are fed by Spark or Airflow. See our [PySpark job support](/pyspark-job-support) and [data engineer job support](/data-engineer-job-support), and the [data engineer interview questions](/blog/data-engineer-interview-questions) if you are planning your next role.',
        ],
      },
    ],
    faqs: [
      {
        question: 'What is Snowflake job support?',
        answer:
          'One-to-one help with your Snowflake work: query tuning, loading, streams and tasks, access control, cost and dbt. You run everything in your account while an experienced engineer guides you.',
      },
      {
        question: 'Can you help reduce our Snowflake costs?',
        answer:
          'Yes. We review warehouse usage and query history with you, find the queries and settings that burn the most credits, and agree on changes like sizing, auto-suspend and query rewrites.',
      },
      {
        question: 'Why does my Snowflake query spill to remote storage?',
        answer:
          'The warehouse does not have enough memory for the operation, often a large join or sort. Fixes include filtering earlier, reducing columns, fixing join keys or using a larger warehouse for that step only.',
      },
      {
        question: 'Do you support dbt projects on Snowflake?',
        answer:
          'Yes. We help with model structure, incremental strategies, snapshots, tests, macros and dbt runs in CI against Snowflake.',
      },
      {
        question: 'Can you help debug Snowpipe that is not loading files?',
        answer:
          'Yes. We check the pipe status, copy history, stage path, file format and the cloud storage notification setup to find where files are being missed.',
      },
      {
        question: 'How do I book a Snowflake session?',
        answer:
          'Send your query ID or a description of the problem on WhatsApp. We confirm an engineer and a time. Contact us for current pricing and schedules.',
      },
    ],
    related: ['/data-engineer-job-support', '/pyspark-job-support', '/power-bi-job-support', '/data-engineering-training', '/blog/data-engineer-interview-questions'],
    schema: { type: 'Service', name: 'Snowflake Job Support' },
  },
  // ---------------------------------------------------------------- PySpark
  {
    path: '/pyspark-job-support',
    cluster: 'job-support',
    navLabel: 'PySpark Job Support',
    title: 'PySpark Job Support: Databricks, Delta Lake | CloudOpsDesk',
    description:
      'PySpark job support for data engineers: DataFrames, joins and skew, partitions, memory errors, Databricks, Delta Lake and UDF tuning. Fix Spark jobs live.',
    h1: 'PySpark Job Support for Data Engineers',
    intro: [
      'PySpark job support is live help for data engineers whose Spark jobs fail, run for hours or produce wrong numbers. You share your notebook or IDE and the Spark UI, run the code yourself, and an engineer who has tuned Spark pipelines helps you read what the cluster is telling you.',
      'We cover DataFrame transformations, joins and data skew, partitioning and shuffles, executor memory errors, Databricks jobs and clusters, Delta Lake tables, Structured Streaming and the cost of Python UDFs. Jobs on EMR, Dataproc, Synapse and plain Spark on Kubernetes are also in scope.',
    ],
    highlights: [
      'Joins, skew and shuffles',
      'Memory and executor errors',
      'Databricks and Delta Lake',
      'Spark UI walkthroughs',
    ],
    sections: [
      {
        heading: 'PySpark areas we work on',
        bullets: [
          '**DataFrames and Spark SQL:** window functions, explode and nested JSON, null handling, schema evolution and reading CSV, Parquet, JSON and Avro correctly.',
          '**Joins and skew:** broadcast joins, sort-merge joins, salting hot keys, Adaptive Query Execution skew handling, and avoiding accidental cross joins.',
          '**Partitions:** `repartition` vs `coalesce`, `spark.sql.shuffle.partitions`, partitioned writes and the small files problem.',
          '**Memory and executors:** executor and driver memory, memory overhead, `collect()` and `toPandas()` on large data, caching and when to unpersist.',
          '**Databricks and Delta Lake:** jobs and workflows, cluster policies, `MERGE INTO`, `OPTIMIZE` and Z-ordering, time travel, Unity Catalog permissions and Auto Loader.',
          '**UDF performance:** replacing Python UDFs with built-in functions, pandas UDFs with Arrow, and spotting UDFs in the physical plan.',
        ],
      },
      {
        heading: 'Spark errors we help you get past',
        bullets: [
          '`java.lang.OutOfMemoryError: Java heap space` or `GC overhead limit exceeded` on the driver after a `collect()` or a large broadcast.',
          '`Container killed by YARN for exceeding memory limits` or `ExecutorLostFailure (executor exited caused by one of the running tasks)`.',
          'One task out of hundreds running far longer than the rest in the Spark UI, a classic sign of a skewed join key.',
          '`AnalysisException: Cannot resolve column name` or ambiguous column errors after a self join.',
          '`org.apache.spark.SparkException: Job aborted due to stage failure` hiding a Python exception inside a UDF.',
          'Delta `ConcurrentAppendException` or `MERGE` failing because multiple source rows match the same target row.',
          'Thousands of tiny output files that make downstream reads slow.',
        ],
      },
      {
        heading: 'How a PySpark session works',
        steps: [
          'Send the job or notebook name, the error trace, cluster details (node type, number of workers, Spark or Databricks runtime version) and the rough data size.',
          'We pick an engineer who works on the same platform, whether that is Databricks, EMR or Dataproc.',
          'You share the Spark UI and your code. We look at stages, tasks, shuffle sizes and the physical plan with `explain()` to find the bottleneck.',
          'You apply the change, rerun on a sample or full data, and compare run time and output counts with the previous run.',
        ],
        paragraphs: [
          'You keep workspace access and tokens to yourself. If data is confidential, run the session against a sample or a dev table with masked values.',
        ],
      },
      {
        heading: 'Help around batch windows',
        paragraphs: [
          'Spark batches usually run overnight and must be finished before business users log in. We cover the Indian working day, the UK afternoon and the US night shift, so you can get help while a job is still inside its SLA window.',
          'If a large backfill or migration is planned, share the dates and we will try to keep one engineer across those runs.',
        ],
      },
      {
        heading: 'Information that helps us diagnose a Spark job',
        bullets: [
          'A link or screenshot of the failed stage in the Spark UI, with task duration and shuffle read sizes.',
          'The output of `df.explain()` for the slow query, and the Spark config values you have changed.',
          'Row counts and approximate sizes of the main input tables.',
          'Driver and executor logs around the time of the failure.',
        ],
        paragraphs: [
          'The physical plan and stage metrics together usually show whether the problem is skew, a missing broadcast, too few partitions or plain data volume.',
        ],
      },
      {
        heading: 'Who uses PySpark job support',
        bullets: [
          'Python developers and SQL analysts who have moved into data engineering.',
          'Engineers moving pipelines from Hive, Informatica or SSIS to Spark and Databricks.',
          'Data engineers asked to cut cluster cost or run time on existing jobs.',
          'Teams adopting Delta Lake, Unity Catalog or Structured Streaming for the first time.',
        ],
      },
      {
        heading: 'Reading the Spark UI with confidence',
        paragraphs: [
          'The Spark UI answers most performance questions once you know where to look: the stage with the biggest shuffle, the task with the longest duration, spill to disk and the SQL tab plan. We go through it with you on your own jobs so you can diagnose the next slow run alone.',
          'Spark output often lands in a warehouse or lakehouse. See our [Snowflake job support](/snowflake-job-support), [data engineer job support](/data-engineer-job-support) and [Python job support](/python-job-support). For structured learning, look at our [data engineering training](/data-engineering-training).',
        ],
      },
    ],
    faqs: [
      {
        question: 'What is PySpark job support?',
        answer:
          'Live help with your real Spark work in Python: failing jobs, slow joins, memory errors, Databricks and Delta Lake. You run the code and share the Spark UI while an experienced engineer guides you.',
      },
      {
        question: 'How do you fix data skew in PySpark?',
        answer:
          'We confirm skew in the Spark UI, then choose a fix: broadcasting the small side, enabling Adaptive Query Execution skew join handling, salting the hot key or filtering bad keys before the join.',
      },
      {
        question: 'Why does my Spark job run out of memory?',
        answer:
          'Common causes are collecting large data to the driver, too few partitions, large broadcasts, skewed partitions and wide rows. We check which one applies before changing memory settings.',
      },
      {
        question: 'Do you support Databricks and Delta Lake?',
        answer:
          'Yes. We help with Databricks jobs, cluster settings, notebooks, Auto Loader, Delta MERGE, OPTIMIZE, vacuum and Unity Catalog grants.',
      },
      {
        question: 'Are Python UDFs really that slow?',
        answer:
          'Regular Python UDFs move each row between the JVM and Python, which adds a lot of overhead. Built-in functions are usually much faster, and pandas UDFs are a better option when custom Python is needed.',
      },
      {
        question: 'How do I start PySpark job support?',
        answer:
          'Send your error trace or job description on WhatsApp. We confirm an engineer and a slot. Contact us for current pricing and schedules.',
      },
    ],
    related: ['/data-engineer-job-support', '/snowflake-job-support', '/python-job-support', '/data-engineering-training', '/data-engineer-mock-interview', '/blog/data-engineer-interview-questions', '/blog/sql-interview-questions'],
    schema: { type: 'Service', name: 'PySpark Job Support' },
  },

  // ---------------------------------------------------- Azure Data Engineer
  {
    path: '/azure-data-engineer-job-support',
    cluster: 'job-support',
    navLabel: 'Azure Data Engineer Job Support',
    title: 'Azure Data Engineer Job Support: ADF, Databricks',
    description:
      'Azure data engineer job support for Data Factory, Databricks, Synapse, ADLS Gen2 and Delta Lake. Fix failing pipelines and slow Spark jobs with an engineer.',
    h1: 'Azure Data Engineer Job Support',
    intro: [
      '**Azure data engineer job support** is live help with the data platform work you are doing on Microsoft Azure. That might be an Azure Data Factory pipeline that fails on a self-hosted integration runtime, a Databricks job that ran in ten minutes last week and now takes two hours, or a 403 from ADLS Gen2 that only happens in production. An engineer who builds on the same services works through it with you.',
      'You keep your own access and do the work. We share the screen with you, read the logs and the Spark UI together, explain what Azure is doing, and help you choose the fix.',
    ],
    highlights: [
      'Data Factory & Synapse pipelines',
      'Databricks & Delta Lake',
      'ADLS Gen2 security',
      'Quotes in INR, USD or GBP',
    ],
    sections: [
      {
        heading: 'Azure data services we help with',
        bullets: [
          '**Azure Data Factory and Synapse pipelines:** copy activities, data flows, linked services, self-hosted and Azure integration runtimes, parameterised pipelines, triggers including tumbling windows, and CI/CD with the publish branch or ARM templates.',
          '**Azure Databricks:** job and cluster configuration, notebooks and workflows, Unity Catalog permissions, Databricks Asset Bundles, and Spark performance tuning.',
          '**Delta Lake:** MERGE and upsert patterns, schema evolution, OPTIMIZE and Z-ordering, VACUUM retention, time travel and concurrent write conflicts.',
          '**ADLS Gen2:** folder layout for bronze, silver and gold layers, Azure RBAC versus POSIX ACLs, managed identities and service principals, firewall and Private Endpoint access.',
          '**Synapse Analytics:** serverless SQL over the lake, dedicated SQL pools, distribution and indexing choices, and COPY or PolyBase loads.',
          '**Streaming:** Event Hubs, Structured Streaming checkpoints, Auto Loader and late-arriving data.',
          '**Microsoft Fabric:** lakehouses, pipelines and notebooks for teams moving from Synapse or Databricks.',
        ],
      },
      {
        heading: 'Typical Azure data issues we troubleshoot',
        bullets: [
          'An ADF copy activity times out through a self-hosted integration runtime. We check the IR node health, its network path to the source and the parallel copy settings.',
          'A Databricks job slows down as data grows. We open the Spark UI, look for skewed partitions, large shuffles and spill to disk, then test fixes such as salting a join key or changing the partition count.',
          'A Delta MERGE fails with ConcurrentAppendException. We look at which jobs write to the same table and how partitioning and merge conditions can keep them apart.',
          'Reading from ADLS Gen2 returns 403 AuthorizationPermissionMismatch. We check whether the identity has a Storage Blob Data role, whether folder ACLs block it, and whether a firewall rule is involved.',
          'A dedicated SQL pool query is slow after a load. We check the table distribution, skew across distributions and whether statistics are up to date.',
          'An ADF release to the test factory overwrites parameters. We review the ARM template parameter file and the global parameters for each environment.',
        ],
      },
      {
        heading: 'How a session works',
        steps: [
          'Send the error message, the service involved and a short description of the pipeline or job on WhatsApp.',
          'We confirm an engineer who works with that part of Azure and agree a time slot in IST, UK or US hours.',
          'In the session you share your screen. We trace the problem from the failed run to its cause using monitoring views, driver logs, the Spark UI or query plans.',
          'You make the change in your own environment and rerun the job to confirm it works.',
          'If the fix is a pattern you will reuse, we talk it through so you can apply it to the next pipeline yourself.',
        ],
      },
      {
        heading: 'Who uses Azure data engineer job support',
        bullets: [
          'SQL, ETL and BI developers moving into Azure data engineering.',
          'Data engineers who know AWS or on-premises Hadoop and have joined an Azure project.',
          'Engineers who have taken over a Data Factory or Databricks setup built by someone else.',
          'Teams planning a lakehouse migration from Synapse or on-premises SQL Server.',
        ],
      },
      {
        heading: 'Getting the most from a session',
        paragraphs: [
          'Have the failed run open before the call: the ADF run ID, the Databricks job run or the slow query. For Spark problems, a run that shows the issue matters more than the code alone, because most of the evidence is in the Spark UI. Note roughly how much data the job reads and how that has changed.',
          'We never ask for your passwords, keys, tokens or connection strings, and we do not take copies of your data.',
        ],
      },
      {
        heading: 'Related help',
        paragraphs: [
          'For Spark code and performance outside Azure, see [PySpark job support](/pyspark-job-support). For Snowflake work, see [Snowflake job support](/snowflake-job-support). For the infrastructure around the data platform, such as VNets, Private Endpoints and Azure DevOps pipelines, see [Azure job support](/azure-job-support). Preparing for a new role? Read the [data engineer interview questions](/blog/data-engineer-interview-questions) or book a [data engineer mock interview](/data-engineer-mock-interview).',
        ],
      },
    ],
    faqs: [
      {
        question: 'What is Azure data engineer job support?',
        answer:
          'It is live help with your Azure data work, such as Data Factory pipelines, Databricks jobs, Delta Lake tables, Synapse and ADLS Gen2 access. You share your screen and make every change yourself; we help you find the cause and the fix.',
      },
      {
        question: 'Can you help with Databricks performance problems?',
        answer:
          'Yes. We go through the Spark UI with you to find skew, large shuffles, spill and small-file problems, and test changes such as broadcast joins, repartitioning, OPTIMIZE or cluster sizing.',
      },
      {
        question: 'Do you support Azure Data Factory CI/CD?',
        answer:
          'Yes. We help with Git integration, the publish branch, ARM template parameters, global parameters and release pipelines in Azure DevOps or GitHub Actions.',
      },
      {
        question: 'Do you need access to my Azure subscription or data?',
        answer:
          'No. You use your own access and share your screen. We never ask for credentials and do not copy your data.',
      },
      {
        question: 'Which time zones do you cover?',
        answer:
          'We have sessions in Indian business hours and in slots that suit UK and US working hours. Tell us your time zone when you book.',
      },
      {
        question: 'How much does Azure data engineer job support cost?',
        answer:
          'It depends on how many hours you need and the services involved. Message us on WhatsApp for a quote in INR, USD or GBP.',
      },
    ],
    related: ['/data-engineer-job-support', '/azure-job-support', '/pyspark-job-support', '/snowflake-job-support', '/data-engineering-training', '/data-engineer-mock-interview', '/blog/azure-interview-questions', '/blog/data-engineer-interview-questions'],
    schema: { type: 'Service', name: 'Azure Data Engineer Job Support' },
  },
];

export default pages;
