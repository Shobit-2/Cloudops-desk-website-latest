import React from 'react';
import { H2, H3, P, UL, OL, Code, C, A, X } from '../components/ArticleBlocks';
import { interviewPosts } from './blogPostsInterview';
import { interviewPosts2 } from './blogPostsInterview2';

export interface BlogPost {
  slug: string;
  title: string;
  /** Shorter <title> for search results when `title` is long (keep <= 60 chars) */
  seoTitle?: string;
  /** Used for <meta name="description"> and the blog card excerpt (keep ~150 chars) */
  description: string;
  category: string;
  /** ISO date, used for schema + sitemap */
  date: string;
  /** ISO date of the last substantive edit; shown as "Updated" and used for dateModified + sitemap lastmod */
  updated?: string;
  /** Approx. words / 200, e.g. "7 min read" */
  readTime: string;
  tags: string[];
  featured?: boolean;
  image: string;
  /** Service page this article should send readers to */
  related: { label: string; path: string };
  /** Official docs / primary sources the article relies on, rendered as a References list */
  sources?: { label: string; url: string }[];
  body: () => React.ReactElement;
}

const corePosts: BlogPost[] = [
  {
    slug: 'devops-interview-questions-2026',
    title: 'Top 15 DevOps Interview Questions for 2026 (With Answers)',
    description:
      'The DevOps interview questions hiring teams actually ask in 2026: CI/CD, Kubernetes, Terraform, monitoring and incident handling, with clear sample answers.',
    category: 'Interview Prep',
    date: '2026-12-07',
    updated: '2026-12-08',
    readTime: '6 min read',
    tags: ['Interview', 'DevOps', 'Kubernetes'],
    featured: true,
    image: '/blog/devops-interview-questions-2026.jpg',
    related: { label: 'Book a DevOps mock interview', path: '/devops-mock-interview' },
    sources: [
      { label: 'Kubernetes docs: Liveness, Readiness and Startup Probes', url: 'https://kubernetes.io/docs/concepts/workloads/pods/probes/' },
      { label: 'Kubernetes docs: Resource Management for Pods and Containers', url: 'https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/' },
      { label: 'Terraform docs: S3 backend (state locking)', url: 'https://developer.hashicorp.com/terraform/language/backend/s3' },
      { label: 'Google SRE book: Monitoring Distributed Systems (the four golden signals)', url: 'https://sre.google/sre-book/monitoring-distributed-systems/' },
    ],
    body: () => (
      <>
        <P>
          DevOps interviews in 2026 test three things: whether you understand the delivery pipeline end to end, whether you
          can run containers and infrastructure in production, and how you behave when something breaks. Below are questions
          that come up often, grouped by topic, with the kind of answer that gets a "yes" from the panel. Each section links
          to a longer question bank if you want to go deeper.
        </P>

        <H2>CI/CD</H2>
        <H3>1. Walk me through a CI/CD pipeline you built.</H3>
        <P>
          Pick one real pipeline and describe it stage by stage: trigger (PR or merge to main), build, unit tests, static
          analysis and dependency scanning, building and pushing an image with an immutable tag (the commit SHA), deploy to a
          staging environment, smoke tests, then promotion to production with an approval or automated canary. Mention how
          long it takes and one thing you improved, such as caching dependencies to cut build time. For Jenkins-specific
          questions, see our <A to="/blog/jenkins-interview-questions">Jenkins interview questions</A>.
        </P>
        <H3>2. What is the difference between continuous delivery and continuous deployment?</H3>
        <P>
          Continuous delivery means every change is always releasable but a human decides when to release. Continuous
          deployment releases every change that passes the pipeline automatically. Many teams in regulated industries keep a
          manual approval gate before production, which makes their process continuous delivery.
        </P>
        <H3>3. How do you handle secrets in a pipeline?</H3>
        <P>
          Never in the repository or in plain pipeline variables. Use the CI system's secret store or, better, short-lived
          credentials: OIDC federation from GitHub Actions or GitLab to AWS/Azure/GCP so no long-lived keys exist, and a
          secrets manager (AWS Secrets Manager, Vault) for application secrets. Mask secrets in logs.
        </P>
        <H3>4. How would you roll back a bad release?</H3>
        <P>
          Redeploy the previous immutable image tag (or <C>kubectl rollout undo</C>), and keep database migrations
          backward-compatible so the old version still works with the new schema. With blue/green or canary releases, rollback
          is just shifting traffic back.
        </P>

        <H2>Containers and Kubernetes</H2>
        <H3>5. A pod is in CrashLoopBackOff. What do you do?</H3>
        <P>
          Run <C>kubectl describe pod</C> to read events and the last state, then <C>kubectl logs --previous</C> to see why
          the container exited. Common causes are a missing config or secret, a failing liveness probe, a bad command, or the
          app exiting immediately. Check the exit code: 137 means the container was killed with SIGKILL, and{' '}
          <C>lastState.terminated.reason: OOMKilled</C> confirms it hit its memory limit. We cover each case in our{' '}
          <A to="/blog/kubernetes-production-troubleshooting">Kubernetes troubleshooting guide</A>, and there are more in
          our <A to="/blog/kubernetes-interview-questions">Kubernetes interview questions</A>.
        </P>
        <H3>6. Liveness vs readiness vs startup probes?</H3>
        <P>
          Readiness decides whether the pod receives traffic. Liveness decides whether the container gets restarted. Startup
          probes hold off the other two for slow-starting apps. A classic mistake is pointing liveness at a dependency check,
          which restarts healthy pods when the database is slow.
        </P>
        <H3>7. How do requests and limits work?</H3>
        <P>
          Requests are used by the scheduler to place pods and guarantee resources. Limits cap usage: going over the CPU limit
          causes throttling, going over the memory limit gets the container OOMKilled. Set memory request equal to limit for
          predictable workloads.
        </P>
        <H3>8. Deployment vs StatefulSet vs DaemonSet?</H3>
        <P>
          Deployments are for stateless, interchangeable pods. StatefulSets give stable network identities and per-pod
          volumes (databases, Kafka). DaemonSets run one pod per node (log shippers, node exporters).
        </P>

        <H2>Infrastructure as Code</H2>
        <H3>9. How do you manage Terraform state in a team?</H3>
        <P>
          Use a remote backend with locking and encryption at rest: S3 with native locking (<C>use_lockfile = true</C>; the
          older DynamoDB locking is deprecated), Azure Storage, GCS or HCP Terraform (formerly Terraform Cloud). Keep separate
          state per environment, and plan and apply only through CI. If you have ever fixed a stuck lock or drift, say so;
          see <A to="/blog/terraform-state-lock-errors">how to fix common Terraform state errors</A> and our{' '}
          <A to="/blog/terraform-interview-questions">Terraform interview questions</A>.
        </P>
        <H3>10. What happens if someone changes infrastructure manually?</H3>
        <P>
          That is drift. For attributes Terraform manages, the next <C>terraform plan</C> shows a diff and apply will revert
          it. Changes to attributes listed in <C>ignore_changes</C>, and resources created entirely outside Terraform, will not
          show up. Review drift first with <C>terraform plan -refresh-only</C>, catch it early with scheduled plans, then
          either bring the change into code or revert it.
        </P>
        <H3>11. When and how should you create Terraform modules?</H3>
        <P>
          Create a module when the same pattern repeats (a VPC, an EKS node group). Version modules, keep inputs minimal and
          avoid deeply nested modules that are hard to debug.
        </P>

        <H2>Monitoring and incidents</H2>
        <H3>12. What do you monitor for a web service?</H3>
        <P>
          The four golden signals: latency, traffic, errors and saturation. Alert on symptoms users feel (error rate, p95
          latency against an SLO), not on every CPU spike.
        </P>
        <H3>13. Tell me about a production incident you handled.</H3>
        <P>
          Use a clear structure: what alerted you, how you limited the impact first (rollback, scale up, failover), how you
          found the root cause, and what you changed afterwards so it cannot happen again. Blameless postmortems are a plus.
        </P>

        <H2>Cloud and fundamentals</H2>
        <H3>14. How would you design a highly available web app on AWS?</H3>
        <P>
          Multi-AZ: an ALB across at least two availability zones, an auto scaling group or EKS nodes in private subnets, RDS
          Multi-AZ, static assets on S3 behind CloudFront, and Route 53 health checks. Mention backups and a tested restore.
          Our <A to="/blog/aws-interview-questions">AWS interview questions</A> cover more design scenarios. If you already work on AWS and need help with a live task,
          see <A to="/aws-job-support">AWS job support</A>.
        </P>
        <H3>15. What happens when you type a URL in the browser?</H3>
        <P>
          Still asked. DNS resolution, TCP and TLS handshake, HTTP request to a load balancer, routing to an app instance,
          response and rendering. Mention CDNs and caching to show production thinking.
        </P>

        <H2>Other topics panels often cover</H2>
        <P>These fifteen are the core. Expect follow-ups from these areas too:</P>
        <UL>
          <li><strong>Linux and networking:</strong> reading <C>systemctl status</C> and <C>journalctl</C>, finding what fills a disk, debugging DNS with <C>dig</C>. See our <A to="/blog/linux-interview-questions">Linux interview questions</A>.</li>
          <li><strong>Docker:</strong> multi-stage builds, layer caching, keeping images small and running as a non-root user. See our <A to="/blog/docker-interview-questions">Docker interview questions</A>.</li>
          <li><strong>Git:</strong> branching strategy, merge vs rebase, recovering a lost commit with <C>git reflog</C>. See our <A to="/blog/git-interview-questions">Git interview questions</A>.</li>
          <li><strong>GitOps and Helm:</strong> how Argo CD or Flux sync a cluster from Git, and how you manage Helm values per environment.</li>
          <li><strong>Security and supply chain:</strong> image scanning in CI, generating an SBOM, signing images, and least-privilege IAM.</li>
          <li><strong>Configuration management:</strong> idempotency and roles in Ansible. See our <A to="/blog/ansible-interview-questions">Ansible interview questions</A>.</li>
          <li><strong>Behavioural questions:</strong> a disagreement with a developer, a release you pushed back on, a mistake you made. Answer with situation, task, action and result (STAR) and keep it to two minutes.</li>
        </UL>

        <H2>How to prepare</H2>
        <UL>
          <li>Prepare two real stories: one pipeline you built and one incident you resolved.</li>
          <li>Practise explaining out loud. Knowing the answer and saying it clearly in 2 minutes are different skills.</li>
          <li>Have a small project you can demo: a Terraform + Kubernetes + CI setup on GitHub.</li>
        </UL>
        <P>
          If you want honest feedback before the real thing, our engineers run{' '}
          <A to="/devops-mock-interview">DevOps mock interviews</A> using these topics, and we also help with{' '}
          <A to="/devops-resume-writing">DevOps resumes</A> that get you to the interview in the first place.
        </P>
      </>
    ),
  },
  {
    slug: 'what-is-it-job-support',
    title: 'What Is IT Job Support? How It Works and Who It Is For',
    description:
      'What IT job support is and is not, how a session works, the ethical lines to respect, common engagement models and how to choose a provider.',
    category: 'Career Guide',
    date: '2026-12-05',
    updated: '2026-12-08',
    readTime: '6 min read',
    tags: ['Job Support', 'Career', 'Ethics'],
    image: '/blog/what-is-it-job-support.jpg',
    related: { label: 'See our IT job support plans', path: '/job-support' },
    sources: [
      { label: 'IEEE-CS/ACM Software Engineering Code of Ethics and Professional Practice', url: 'https://www.computer.org/education/code-of-ethics' },
    ],
    body: () => (
      <>
        <P>
          IT job support (also called on-job support or online job support) is paid, one-to-one help from an experienced
          engineer with the work you have been assigned in your own job. It works like on-demand mentoring tied to real tasks:
          you do the work, and the engineer helps you understand the problem, unblock it and learn the stack faster. It is most
          common in the first months of a new role, after switching technologies, or when you are stuck on an issue with a
          deadline.
        </P>

        <H2>What job support is, and what it is not</H2>
        <P>Job support is:</P>
        <UL>
          <li>Explaining unfamiliar code, tools or architecture so you can work on them yourself.</li>
          <li>Debugging alongside you: reading logs, forming a hypothesis, deciding what to try next.</li>
          <li>Reviewing your approach before you raise a pull request or make a production change.</li>
          <li>Filling skill gaps quickly, for example Kubernetes basics when your team has just moved off VMs.</li>
        </UL>
        <P>Job support is not:</P>
        <UL>
          <li>Someone else doing your job while you present the result as your own.</li>
          <li>Interview impersonation, proxy interviews or real-time help during an interview or assessment.</li>
          <li>A structured course. If you need a skill from the ground up before you start a role, training is usually a better fit, for example <A to="/devops-training">DevOps training</A>.</li>
        </UL>

        <H2>Who uses job support?</H2>
        <UL>
          <li>Engineers who just joined a project using a stack they have not used in production (for example, moving from Jenkins to GitHub Actions, or from VMs to Kubernetes).</li>
          <li>New graduates (freshers) and career switchers in their first DevOps, cloud, data or QA role.</li>
          <li>Engineers whose working hours differ from their team's, such as someone working with a US or UK team from India, who need help outside local hours.</li>
          <li>Contractors who must deliver quickly on a short engagement.</li>
        </UL>

        <H2>How a job support session works</H2>
        <OL>
          <li><strong>Requirement call.</strong> You explain your role, tech stack and the kind of tasks you get. The provider matches you with an engineer who has worked on that stack.</li>
          <li><strong>Trial session.</strong> A short first session shows whether the engineer understands your stack and explains things in a way that works for you.</li>
          <li><strong>Scheduled sessions.</strong> Sessions are booked at times that fit your shift, whether that is IST, US or UK hours.</li>
          <li><strong>Working sessions.</strong> You describe the task (a failing pipeline, a Terraform change, a Spark job, a test framework) and work through it together. You stay in control of your system and your code, and you make the changes.</li>
          <li><strong>Learning as you go.</strong> A good engineer explains the why and leaves you with notes, so over a few weeks you need less help.</li>
        </OL>
        <H3>An example session</H3>
        <P>
          Say a deployment pipeline started failing after a Terraform provider upgrade. You bring the error and a description
          of the pipeline. The engineer asks what changed, explains what the error means, and suggests how to reproduce it in
          a personal sandbox. You find the breaking change in the provider's changelog together, you write the fix, and you
          note how to pin provider versions so it does not happen again. You leave able to explain the fix to your team.
        </P>

        <H2>Staying ethical and within your employer's rules</H2>
        <P>
          Getting help to learn is normal; engineers ask colleagues, forums and mentors every day. The lines to respect are
          about confidentiality and honesty, the same principles found in professional codes such as the{' '}
          <X href="https://www.computer.org/education/code-of-ethics">IEEE-CS/ACM Software Engineering Code of Ethics</X>.
        </P>
        <UL>
          <li><strong>Read your contract and company policy.</strong> Some employers restrict sharing work with outside parties or require you to disclose outside help. Follow those rules.</li>
          <li><strong>Keep confidential material confidential.</strong> Do not share proprietary source code, customer data, internal documents, credentials or VPN access unless your employer allows it. Describe the problem in general terms or reproduce it in a small sample project instead.</li>
          <li><strong>Never misrepresent work.</strong> Only submit changes you understand and can explain. If you could not defend a change in a code review, it is not ready to be yours.</li>
          <li><strong>Never use interview impersonation or live help in interviews.</strong> It misrepresents your skills to an employer, can end in dismissal when discovered, and is a clear sign to walk away from any provider that offers it.</li>
          <li><strong>Use internal help too.</strong> Your team lead, onboarding buddy and internal docs know your systems best. Outside support works best alongside them, not instead of them.</li>
        </UL>

        <H2>Typical areas of support</H2>
        <UL>
          <li><A to="/devops-job-support">DevOps</A>: Jenkins and GitHub Actions failures, Helm charts, monitoring setup, plus dedicated help for <A to="/kubernetes-job-support">Kubernetes</A> and <A to="/terraform-job-support">Terraform</A>.</li>
          <li><A to="/aws-job-support">AWS</A>, <A to="/azure-job-support">Azure</A> and <A to="/gcp-job-support">GCP</A>, or <A to="/cloud-job-support">several clouds at once</A>: IAM issues, networking, cost clean-up, migrations.</li>
          <li><A to="/data-engineer-job-support">Data engineering</A>: Spark performance, Airflow DAGs, Snowflake and dbt models.</li>
          <li><A to="/full-stack-job-support">Full stack</A>: React, Node.js, <A to="/java-job-support">Java Spring Boot</A> and <A to="/python-job-support">Python</A> APIs.</li>
          <li><A to="/qa-job-support">QA automation</A>: Selenium, Playwright, Cypress and API test frameworks.</li>
          <li><A to="/salesforce-job-support">Salesforce</A>: Apex, Lightning Web Components, Flows and integrations.</li>
          <li><A to="/ai-ml-job-support">AI/ML</A>: model deployment, MLOps pipelines, LLM and RAG applications.</li>
        </UL>

        <H2>Common engagement models</H2>
        <UL>
          <li><strong>Hourly or pay-as-you-go:</strong> suits occasional blockers, such as one hard bug or a design review before a change.</li>
          <li><strong>Weekly or task-based:</strong> a block of hours for a specific deliverable or sprint, such as a migration or a new pipeline.</li>
          <li><strong>Monthly:</strong> a fixed slot on working days, usually chosen for the first months on a new project or stack.</li>
        </UL>
        <P>
          Cost depends on the technology, the number of hours and the time-zone coverage you need. Ask for a written quote
          that states what is included, how unused hours are handled, and the cancellation and refund terms.
        </P>

        <H2>How to choose a job support provider</H2>
        <UL>
          <li>Ask who the engineer is and what they have worked on. You want someone with production experience on your stack.</li>
          <li>Check they can cover your shift hours.</li>
          <li>Confirm they will never ask for your passwords, VPN access or remote control of your work machine.</li>
          <li>Ask about their ethics policy. A provider that offers proxy interviews or offers to do your work for you is a red flag.</li>
          <li>Look for a trial session, written terms and a plan to make you independent.</li>
        </UL>

        <H2>Frequently asked questions</H2>
        <H3>Is job support legal?</H3>
        <P>
          Getting paid help to learn and solve problems is not illegal in itself. What can break the law or your contract is
          sharing confidential material, breaching an NDA or misrepresenting who did the work. Check your contract if you are
          unsure.
        </P>
        <H3>How long do people use job support?</H3>
        <P>
          It depends on the gap. The aim is to need less help over time, so most people use it for a defined period, such as
          the first weeks or months on a new stack, rather than indefinitely.
        </P>
        <H3>Is job support the same as training?</H3>
        <P>
          No. Training follows a curriculum and builds skills before you need them. Job support starts from the real tasks in
          front of you. Many people combine the two.
        </P>

        <P>
          CloudOpsDesk offers <A to="/job-support">IT job support</A> across DevOps, cloud, data, AI/ML, full stack and QA, with
          sessions in IST, US and UK hours. Tell us your stack and we will match you with an engineer.
        </P>
      </>
    ),
  },
  {
    slug: 'kubernetes-production-troubleshooting',
    title: 'Kubernetes Troubleshooting in Production: CrashLoopBackOff, OOMKilled, Pending and More',
    seoTitle: 'Fix CrashLoopBackOff, OOMKilled & Pending Pods in Kubernetes',
    description:
      'A practical guide to fixing the most common Kubernetes production errors: CrashLoopBackOff, OOMKilled, ImagePullBackOff, Pending pods and failing Services.',
    category: 'Technical',
    date: '2026-12-03',
    updated: '2026-12-08',
    readTime: '4 min read',
    tags: ['Kubernetes', 'EKS', 'SRE'],
    image: '/blog/kubernetes-production-troubleshooting.jpg',
    related: { label: 'Get Kubernetes job support', path: '/kubernetes-job-support' },
    sources: [
      { label: 'Kubernetes docs: Debug Pods', url: 'https://kubernetes.io/docs/tasks/debug/debug-application/debug-pods/' },
      { label: 'Kubernetes docs: Debug Running Pods (kubectl debug)', url: 'https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/' },
      { label: 'Kubernetes docs: Debugging DNS Resolution', url: 'https://kubernetes.io/docs/tasks/administer-cluster/dns-debugging-resolution/' },
      { label: 'Kubernetes blog: Continuing the transition from Endpoints to EndpointSlices', url: 'https://kubernetes.io/blog/2025/04/24/endpoints-deprecation/' },
      { label: 'Kubernetes docs: Node-pressure Eviction', url: 'https://kubernetes.io/docs/concepts/scheduling-eviction/node-pressure-eviction/' },
    ],
    body: () => (
      <>
        <P>
          Most Kubernetes incidents come from a small set of failure modes. This guide covers how to recognise each one and
          the commands to fix it. Start every investigation with the same three commands:
        </P>
        <Code>{`kubectl get pods -n <namespace> -o wide
kubectl describe pod <pod> -n <namespace>   # read the Events section at the bottom
kubectl get events -n <namespace> --sort-by=.lastTimestamp`}</Code>

        <H2>CrashLoopBackOff</H2>
        <P>The container starts, exits, and Kubernetes keeps restarting it with increasing delay.</P>
        <Code>{`kubectl logs <pod> -n <namespace> --previous
kubectl get pod <pod> -n <namespace> -o jsonpath='{.status.containerStatuses[0].lastState}'`}</Code>
        <UL>
          <li><strong>Exit code 1 or app error in logs:</strong> usually missing environment variables, a ConfigMap or Secret that does not exist, or a database it cannot reach.</li>
          <li><strong>Exit code 137:</strong> the container was killed with SIGKILL. If <C>lastState.terminated.reason</C> is <C>OOMKilled</C>, it hit its memory limit (see below); otherwise a failing liveness probe is a common cause.</li>
          <li><strong>No logs at all:</strong> often a wrong command or entrypoint (exit code 127 means the binary was not found, 126 that it is not executable), so check <C>command</C> and <C>args</C> in the spec. It can also mean the app writes logs to a file instead of stdout.</li>
          <li><strong>Liveness probe failures in Events:</strong> the probe fires before the app is ready. Add a startup probe or increase <C>initialDelaySeconds</C>.</li>
          <li><strong>Init:CrashLoopBackOff:</strong> an init container is failing. Read its logs with <C>kubectl logs &lt;pod&gt; -c &lt;init-container&gt; --previous</C>.</li>
        </UL>

        <H2>OOMKilled</H2>
        <P>
          The container went over its memory limit. <C>kubectl describe pod</C> shows <C>Reason: OOMKilled</C>. Check actual
          usage with <C>kubectl top pod</C> (this needs metrics-server installed in the cluster), then either raise the limit
          or fix the app. Modern JVMs (JDK 10+ and 8u191+) read the container limit, but by default use only a quarter of it
          for the heap. Set <C>-XX:MaxRAMPercentage</C> (typically 60 to 75) and leave headroom for off-heap memory such as
          metaspace and thread stacks. Very old JVMs ignore the container limit entirely.
        </P>

        <H2>ImagePullBackOff / ErrImagePull</H2>
        <UL>
          <li>Check for a typo in the image name or a tag that was never pushed. Compare with the exact tag in your registry.</li>
          <li>Private registry without credentials: create an <C>imagePullSecret</C>, or on EKS make sure the node role can read from ECR.</li>
          <li>Docker Hub rate limits: mirror images to your own registry or use a pull-through cache.</li>
        </UL>

        <H2>CreateContainerConfigError</H2>
        <P>
          The pod references a ConfigMap, Secret or key that does not exist in its namespace. <C>kubectl describe pod</C>{' '}
          names the missing object. Create it, fix the name, or mark the reference <C>optional: true</C> if the app can run
          without it.
        </P>

        <H2>Pod stuck in Pending</H2>
        <P>The scheduler cannot place the pod. The Events section tells you why:</P>
        <UL>
          <li><strong>Insufficient cpu/memory:</strong> requests are too high or the cluster is full. Lower requests or let the cluster autoscaler (or Karpenter) add nodes.</li>
          <li><strong>node(s) had untolerated taint:</strong> add a matching toleration or schedule on other nodes.</li>
          <li><strong>pod has unbound PersistentVolumeClaims:</strong> the StorageClass is missing or, on EKS, the EBS CSI driver is not installed or the volume is in a different availability zone.</li>
        </UL>

        <H2>Evicted pods</H2>
        <P>
          The kubelet evicts pods when a node runs low on memory, disk or ephemeral storage. <C>kubectl describe pod</C> shows
          the reason, and <C>kubectl describe node</C> shows the pressure condition. Set realistic memory and{' '}
          <C>ephemeral-storage</C> requests so the scheduler places pods on nodes with room, and clean up large log or temp
          files written inside containers.
        </P>

        <H2>Service returns 503 or connection refused</H2>
        <Code>{`kubectl get endpointslices -n <namespace> -l kubernetes.io/service-name=<service>
kubectl get pods -n <namespace> --show-labels`}</Code>
        <P>
          No ready endpoints means the Service selector does not match the pod labels, or the pods are not Ready. (The older{' '}
          <C>kubectl get endpoints</C> still works, but the v1 Endpoints API is deprecated since Kubernetes 1.33.) Also check
          that <C>targetPort</C> matches the port the container actually listens on. For Ingress problems, read the ingress
          controller's logs.
        </P>

        <H2>DNS failures inside the cluster</H2>
        <P>
          Test from a pod with proper DNS tools. The Kubernetes docs provide one; the busybox image's <C>nslookup</C> can give
          misleading results:
        </P>
        <Code>{`kubectl apply -f https://k8s.io/examples/admin/dns/dnsutils.yaml
kubectl exec -it dnsutils -- nslookup my-svc.my-namespace`}</Code>
        <P>
          If it fails, check the CoreDNS pods in <C>kube-system</C> and any NetworkPolicy blocking port 53. Delete the{' '}
          <C>dnsutils</C> pod when you are done.
        </P>

        <H2>Debugging a container with no shell</H2>
        <P>
          Distroless and minimal images have no shell, so <C>kubectl exec</C> does not help. Attach an ephemeral debug
          container that shares the target container's process namespace:
        </P>
        <Code>{`kubectl debug -it <pod> -n <namespace> --image=busybox:1.36 --target=<container>`}</Code>

        <H2>A habit that saves hours</H2>
        <P>
          Write down what you checked as you go. When you escalate or hand over, that list is the fastest way for someone
          else to help. If you are stuck on a production cluster at work, our engineers provide{' '}
          <A to="/kubernetes-job-support">Kubernetes job support</A> for EKS, AKS and GKE, and{' '}
          <A to="/devops-job-support">DevOps job support</A> for the CI/CD pipelines that deploy to them. Both are part of our <A to="/job-support">online job support</A>. To build these skills from the
          ground up, see our <A to="/kubernetes-training">Kubernetes training</A> and{' '}
          <A to="/cka-certification-training">CKA certification training</A>. The same scenarios also come up in our{' '}
          <A to="/blog/kubernetes-interview-questions">Kubernetes interview questions</A>.
        </P>
      </>
    ),
  },
  {
    slug: 'terraform-state-lock-errors',
    title: 'How to Fix Terraform State Lock and Drift Errors',
    description:
      'Fix "Error acquiring the state lock", state drift, resources that already exist and corrupted Terraform state, with safe commands and team best practices.',
    category: 'Tutorial',
    date: '2026-11-30',
    updated: '2026-12-10',
    readTime: '7 min read',
    tags: ['Terraform', 'IaC', 'AWS'],
    image: '/blog/terraform-state-lock-errors.jpg',
    related: { label: 'Get Terraform job support', path: '/terraform-job-support' },
    sources: [
      { label: 'Terraform docs: State locking', url: 'https://developer.hashicorp.com/terraform/language/state/locking' },
      { label: 'Terraform docs: S3 backend', url: 'https://developer.hashicorp.com/terraform/language/backend/s3' },
      { label: 'Terraform docs: Upgrading to Terraform v1.11', url: 'https://developer.hashicorp.com/terraform/language/v1.11.x/upgrade-guides' },
      { label: 'Terraform docs: terraform force-unlock', url: 'https://developer.hashicorp.com/terraform/cli/commands/force-unlock' },
      { label: 'Terraform docs: Generating configuration for imports', url: 'https://developer.hashicorp.com/terraform/language/import/generating-configuration' },
    ],
    body: () => (
      <>
        <P>
          Terraform state is the file that maps your code to real cloud resources. When it is locked, out of date or wrong,
          every plan and apply fails. Here is how to fix the errors engineers hit most often, and how to avoid them.
        </P>

        <H2>"Error acquiring the state lock"</H2>
        <P>
          Another run holds the lock, or a previous run crashed and never released it. The output looks roughly like this
          (the error message line depends on your backend):
        </P>
        <Code>{`Error: Error acquiring the state lock

Error message: <backend-specific detail>
Lock Info:
  ID:        6f1c2a9e-...
  Path:      acme-tf-state/network/prod/terraform.tfstate
  Operation: OperationTypeApply
  Who:       runner@ci-agent-12
  Version:   1.11.4
  Created:   2026-12-08 09:14:02 +0000 UTC
  Info:`}</Code>
        <P>
          First check that nobody else is running Terraform (look at your CI jobs). Only if you are sure the run is dead,
          release the lock using the ID from the message:
        </P>
        <Code>{`terraform force-unlock <LOCK_ID>`}</Code>
        <P>
          Never force-unlock while a real apply is in progress; two applies writing to the same state can corrupt it. For the
          same reason, do not work around the error with <C>-lock=false</C> on any command that writes state.
        </P>

        <H2>Reading the lock message before you act</H2>
        <P>
          The Lock Info block shows the ID, the state path, the operation, who took the lock (user and machine name) and when.
          Use it to answer three questions: is that person or CI job still running, how old is the lock, and was it a plan or
          an apply? A lock from a CI runner created two hours ago, on a job that shows as cancelled, is almost certainly
          stale. A lock created a minute ago by a colleague is not. If you use workspaces, each workspace has its own state
          and its own lock, so confirm the path matches the workspace you think you are in (<C>terraform workspace show</C>).
        </P>
        <P>
          If runs regularly collide in CI, do not force-unlock every time. Make Terraform wait for the lock instead of failing
          straight away, and make sure your pipeline does not start two runs for the same state at once (most CI tools have a
          concurrency or resource lock setting for this).
        </P>
        <Code>{`terraform plan -lock-timeout=5m -out=tfplan
terraform apply -lock-timeout=5m tfplan`}</Code>

        <H2>Where the lock is stored</H2>
        <P>
          With the S3 backend, Terraform 1.10 added native locking with a lock file next to the state in the bucket
          (<C>use_lockfile = true</C>), and it became generally available in Terraform 1.11. The older DynamoDB locking
          (<C>dynamodb_table</C>) is deprecated and will be removed in a future version; you can set both while you migrate.
          Azure Storage uses a blob lease on the state file, and GCS writes a lock file next to the state. If a force-unlock
          fails, look at the lock where it lives: a leftover lock file or DynamoDB item, or a blob lease that never broke. Fix
          it there only as a last step, and only after confirming nothing is running.
        </P>
        <Code>{`terraform {
  backend "s3" {
    bucket       = "acme-tf-state"
    key          = "network/prod/terraform.tfstate"
    region       = "ap-south-1"
    encrypt      = true
    use_lockfile = true
  }
}`}</Code>

        <H2>Drift: the plan wants to change things nobody touched</H2>
        <P>
          Someone changed a resource in the console. Run <C>terraform plan -refresh-only</C> to see what changed in the real
          world. Then decide: if the manual change should stay, update the code to match; if not, run a normal apply to
          revert it.
        </P>

        <H2>"State snapshot was created by Terraform vX.Y.Z, which is newer than current"</H2>
        <P>
          The full message reads like <C>state snapshot was created by Terraform v0.14.5, which is newer than current
          v0.13.0; upgrade to Terraform v0.14.5 or greater to work with this state</C>. You will only see this with very old
          binaries (0.12 to early 0.13). Since late 0.13 and 0.14, Terraform accepts state written by newer versions as long
          as the state format stays at version 4, which every 1.x release uses. On Terraform 1.x, version skew shows up
          differently: usually as <C>Resource instance managed by newer provider version</C>, or as a syntax error when
          someone used a language feature your binary does not have. Either way, do not edit the state by hand. Upgrade your
          local and CI binaries (and providers) to match what the team uses, then pin versions so it does not happen again:
          set <C>required_version</C> in the <C>terraform</C> block, commit <C>.terraform.lock.hcl</C> for providers, and use
          a version manager such as tfenv, or a fixed image in CI.
        </P>

        <H2>"Backend configuration changed"</H2>
        <P>
          Terraform noticed the backend block differs from what was used at the last <C>init</C>, for example a new bucket or
          key. Decide what you want. If you are moving the state to the new location, run <C>terraform init -migrate-state</C>{' '}
          and Terraform copies it over. If the old location was simply wrong locally and the state already lives in the new
          one, run <C>terraform init -reconfigure</C>. Take a <C>state pull</C> backup before either.
        </P>

        <H2>"Saved plan is stale"</H2>
        <P>
          You created a plan file, then something else changed the state before you applied it, often a second pipeline run
          or a teammate's apply. Terraform refuses to apply an outdated plan, which is the safe behaviour. Run a fresh plan,
          review it, and apply that. If this happens often, it is another sign that runs for the same state need to be
          serialised.
        </P>

        <H2>"Resource already exists"</H2>
        <P>
          The resource exists in the cloud but not in state, usually because it was created by hand or the state was lost.
          Import it instead of deleting it. In Terraform 1.5 and later you can use an import block:
        </P>
        <Code>{`import {
  to = aws_s3_bucket.logs
  id = "my-company-logs"
}`}</Code>
        <P>
          If you have not written the resource block yet, let Terraform draft it with{' '}
          <C>terraform plan -generate-config-out=generated.tf</C>, then review and tidy the generated code. Run{' '}
          <C>terraform plan</C> to confirm there are no unexpected changes, then apply.
        </P>

        <H2>Renaming or moving resources without destroying them</H2>
        <P>
          Refactoring code into modules makes Terraform think the old resource should be destroyed and a new one created.
          Use a <C>moved</C> block so it updates the address in state instead:
        </P>
        <Code>{`moved {
  from = aws_instance.web
  to   = module.web.aws_instance.this
}`}</Code>

        <H2>Removing something from state without deleting it</H2>
        <Code>{`terraform state rm aws_instance.legacy`}</Code>
        <P>
          Use this when another team or tool should own the resource from now on. In Terraform 1.7 and later, a{' '}
          <C>removed</C> block with <C>destroy = false</C> in its <C>lifecycle</C> does the same through code review.
        </P>

        <H2>Corrupted or lost state: restoring from S3 versioning</H2>
        <P>
          If you use an S3 backend, turn on bucket versioning before you need it. To restore, list the versions of the state
          object, download the last good one, check it, then push it back:
        </P>
        <Code>{`aws s3api list-object-versions --bucket acme-tf-state --prefix network/prod/terraform.tfstate
aws s3api get-object --bucket acme-tf-state --key network/prod/terraform.tfstate \\
  --version-id <VERSION_ID> restored.tfstate
terraform state pull > current-backup.tfstate
terraform state push -force restored.tfstate`}</Code>
        <P>
          <C>state push</C> normally refuses a file with a lower serial or a different lineage, and a restored older version
          always has a lower serial, so the restore needs <C>-force</C>. Take the <C>state pull</C> backup first, only force
          the push when you are sure the file is the right one, and follow the routine below.
        </P>

        <H2>A safe routine for any manual state change</H2>
        <OL>
          <li>Stop all pipelines that touch this state and tell the team.</li>
          <li>Back up the current state with <C>terraform state pull &gt; backup.tfstate</C>.</li>
          <li>Prefer code-based changes (<C>import</C>, <C>moved</C> and <C>removed</C> blocks) over <C>terraform state</C> commands, so the change is reviewed in a pull request.</li>
          <li>Run <C>terraform plan</C> and expect "No changes" or only the changes you intended.</li>
          <li>Apply, then re-enable pipelines.</li>
        </OL>
        <P>
          If you use OpenTofu, the open-source fork of Terraform, the same fixes apply with the <C>tofu</C> command, for
          example <C>tofu force-unlock</C>. If you are preparing for interviews, state locking, drift and imports come up
          often; our <A to="/blog/terraform-interview-questions">Terraform interview questions</A> cover them in question
          form.
        </P>

        <H2>Team best practices</H2>
        <UL>
          <li>Remote backend with locking and encryption (S3 with <C>use_lockfile</C>, Azure Storage, GCS or HCP Terraform, formerly Terraform Cloud).</li>
          <li>Separate state per environment and per large component, so a mistake cannot reach everything.</li>
          <li>Plan and apply only from CI, with the plan output attached to the pull request.</li>
          <li>Scheduled plan jobs to catch drift early.</li>
        </UL>

        <P>
          To build these habits properly from the start, see our <A to="/terraform-training">Terraform training</A>, which
          covers remote state, modules and pipelines hands-on, or prepare for the{' '}
          <A to="/terraform-associate-certification">Terraform Associate certification</A>.
        </P>
        <P>
          Stuck on a Terraform problem at work? Our <A to="/terraform-job-support">Terraform job support</A> engineers work
          through state issues, module refactors and pipeline failures with you over screen share. If the lock problem is
          really an S3 or IAM permission issue, <A to="/aws-job-support">AWS job support</A> covers that side. For
          everything else we cover, see <A to="/job-support">online job support</A>.
        </P>
      </>
    ),
  },
  {
    slug: 'jenkins-pipeline-failures',
    title: 'Common Jenkins Pipeline Failures and How to Fix Them',
    seoTitle: 'Jenkins Errors: 15 Pipeline Failures and How to Fix Them',
    description:
      'Fix Jenkins errors that block deployments: agent offline, disk full, credentials not found, Docker permission denied and Groovy sandbox errors.',
    category: 'Tutorial',
    date: '2026-11-26',
    updated: '2026-12-08',
    readTime: '7 min read',
    tags: ['Jenkins', 'CI/CD', 'DevOps'],
    image: '/blog/jenkins-pipeline-failures.jpg',
    related: { label: 'Get DevOps job support', path: '/devops-job-support' },
    sources: [
      { label: 'Jenkins docs: Pipeline syntax', url: 'https://www.jenkins.io/doc/book/pipeline/syntax/' },
      { label: 'Jenkins docs: sh step (Pipeline: Nodes and Processes)', url: 'https://www.jenkins.io/doc/pipeline/steps/workflow-durable-task-step/' },
      { label: 'Jenkins docs: In-process Script Approval', url: 'https://www.jenkins.io/doc/book/managing/script-approval/' },
      { label: 'Jenkins docs: Java Support Policy', url: 'https://www.jenkins.io/doc/book/platform-information/support-policy-java/' },
      { label: 'Docker docs: Linux post-installation steps (docker group)', url: 'https://docs.docker.com/engine/install/linux-postinstall/' },
    ],
    body: () => (
      <>
        <P>
          Got a Jenkins error that is blocking a deployment? Jenkins still runs a large share of enterprise CI/CD, and most
          pipeline failures fall into a handful of patterns, listed below with the error text and the fix. Always start by
          reading the full console output from the first error, not the last line. Preparing for an interview instead? See our{' '}
          <A to="/blog/jenkins-interview-questions">Jenkins interview questions</A>.
        </P>

        <H2>"There are no nodes with the label..." / agent offline</H2>
        <UL>
          <li>Check the label in <C>agent {'{ label "..." }'}</C> matches a real agent.</li>
          <li>Open Manage Jenkins → Nodes and read the agent log. Typical causes: Java version mismatch between controller and agent, SSH key changed, or the agent machine ran out of disk. Current Jenkins releases require Java 21 or newer, so upgrade agents' JDK when you upgrade the controller.</li>
          <li>For Kubernetes agents, check the pod template and the namespace quota; pending agent pods often mean the cluster is full.</li>
        </UL>

        <H2>"Waiting for next available executor"</H2>
        <P>
          The build is queued because every matching agent is busy or offline. Hover over the queued item to see what it is
          waiting for. Add executors or agents for that label, find jobs holding executors while idle (an <C>input</C> step
          inside an agent block is a common culprit), and check that the label in the Jenkinsfile is not more specific than it
          needs to be.
        </P>

        <H2>"No space left on device"</H2>
        <P>
          Old workspaces and Docker images fill the disk. Clean the workspace in a <C>post {'{ always { } }'}</C> block with{' '}
          <C>cleanWs()</C> (from the Workspace Cleanup plugin) or the built-in <C>deleteDir()</C>, set build retention with{' '}
          <C>buildDiscarder(logRotator(numToKeepStr: '20'))</C> and prune Docker images on agents regularly.
        </P>

        <H2>"Could not find credentials entry with ID..."</H2>
        <P>
          The credential ID in the Jenkinsfile does not exist, or it exists in a folder the job cannot see. Credentials
          defined inside a folder are visible only to jobs in that folder and its sub-folders.
        </P>

        <H2>Docker: "permission denied while trying to connect to the Docker daemon socket"</H2>
        <P>
          The jenkins user is not in the docker group on the agent. Adding it and restarting the agent process fixes the
          error, but docker group membership is effectively root access on that machine, so keep such agents dedicated to
          builds. On Kubernetes agents, avoid mounting the Docker socket and use a rootless builder such as BuildKit or
          Buildah. Kaniko was archived by Google in 2025, so if you rely on it, move to a maintained fork or another builder.
        </P>

        <H2>"Scripts not permitted to use method..."</H2>
        <P>
          The Groovy sandbox blocked a method. An admin can approve it under In-process Script Approval, but a better fix is
          to move the logic into a shared library or a shell step.
        </P>

        <H2>Shared library fails to load</H2>
        <P>
          Errors loading <C>@Library('my-lib@v2')</C> usually mean the version (branch or tag) does not exist, the library
          name does not match the one configured under Manage Jenkins → System or on the folder, or the credential for the
          library's repository has expired. Pin libraries to tags, not a moving branch, so a library change cannot break every
          pipeline at once.
        </P>

        <H2>Git checkout fails</H2>
        <P>
          Errors such as <C>Couldn't find any revision to build</C>, <C>Host key verification failed</C> or{' '}
          <C>Authentication failed</C> happen before any of your stages run. Check each layer in turn:
        </P>
        <UL>
          <li>The branch name in the job matches a real branch (a renamed <C>master</C> to <C>main</C> is a common cause).</li>
          <li>The credential attached to the SCM configuration is valid and has read access to the repository. Tokens expire.</li>
          <li>For SSH URLs, the agent knows the Git server's host key. Configure the Git host key verification strategy in Manage Jenkins → Security instead of turning checks off.</li>
          <li>For very large repositories, enable shallow clone and a reference repository to cut checkout time and timeouts.</li>
        </UL>

        <H2>Webhook pushes do not trigger builds</H2>
        <P>
          Check the webhook's delivery log in GitHub or GitLab first: it shows whether the request reached Jenkins and what
          status came back. Common causes are a wrong URL (for GitHub, the path ends in <C>/github-webhook/</C>), a firewall
          blocking the Git host, the trigger not enabled in the job, or a multibranch job that has not been rescanned since the
          branch was created.
        </P>

        <H2>"java.io.NotSerializableException"</H2>
        <P>
          Pipelines save their state between steps so they can survive a controller restart. If a Groovy variable holds an
          object that cannot be serialised, such as a <C>java.util.regex.Matcher</C> or an open connection, when a step like{' '}
          <C>sh</C> runs, the build fails with this error. Keep such objects inside a small method marked{' '}
          <C>@NonCPS</C>, which returns only plain values, or do the parsing in a shell or Python script instead.
        </P>
        <Code>{`@NonCPS
String extractVersion(String text) {
  def m = text =~ /version=(\\d+\\.\\d+\\.\\d+)/
  return m ? m[0][1] : null
}`}</Code>

        <H2>Builds hang and never finish</H2>
        <P>
          A build that sits for hours usually waits on something: an <C>input</C> step nobody approved, a test that never
          exits, or a command prompting for a password. Add a global timeout with{' '}
          <C>options {'{ timeout(time: 45, unit: \'MINUTES\') }'}</C>, run tools in non-interactive mode, and put{' '}
          <C>input</C> steps outside an agent block so they do not hold an executor while waiting. A thread dump from the
          build's page shows exactly which step is stuck.
        </P>

        <H2>The controller is slow or runs out of memory</H2>
        <P>
          Symptoms are a slow UI, builds queuing even though agents are free, and <C>java.lang.OutOfMemoryError</C> in the
          Jenkins log. Common causes are thousands of old builds kept on disk, huge console logs, too many plugins, and builds
          running on the controller itself. Set build retention on every job, set the controller's executors to zero, remove
          plugins nobody uses, and size the Java heap for the load. Watch the controller with the Metrics or Prometheus plugin
          so you see the trend before it falls over.
        </P>

        <H2>A plugin update broke the pipelines</H2>
        <P>
          Plugins depend on each other and on the Jenkins core version. An update can change a step's behaviour or fail to load
          after a restart. Back up <C>JENKINS_HOME</C> before updates, read the plugin changelogs, and test updates on a
          staging controller first. Teams that define plugins in a <C>plugins.txt</C> file and configuration with Configuration
          as Code can roll back by redeploying the previous versions.
        </P>

        <H2>"script returned exit code 1" with no other clue</H2>
        <P>
          Jenkins only reports that the shell command failed; the real error is in the lines just above. The <C>sh</C> step
          already runs with <C>-xe</C>, so each command is echoed and the script stops at the first failure. If you see no
          commands echoed, check whether the script starts with its own <C>#!</C> line or calls <C>set +x</C>, then make
          the tool itself verbose (<C>mvn -e</C>, <C>npm --loglevel verbose</C>). For a command that may fail on purpose,
          capture the status with <C>returnStatus: true</C> and decide in Groovy what to do, instead of letting the whole
          stage fail.
        </P>
        <Code>{`def rc = sh(script: './scripts/smoke-test.sh', returnStatus: true)
if (rc != 0) {
  unstable("Smoke test failed with exit code \${rc}")
}`}</Code>

        <H2>Pipeline works locally but fails in Jenkins</H2>
        <UL>
          <li>Different tool versions on the agent: pin them with the <C>tools</C> block or run steps inside a Docker image.</li>
          <li>Missing environment variables: print <C>sh 'env | sort'</C> (careful not to expose secrets).</li>
          <li>Network rules: the agent may not reach your artifact repository or registry.</li>
        </UL>

        <H2>A repeatable way to debug any Jenkins failure</H2>
        <OL>
          <li>Find the first error in the console output, not the last line. Search for "ERROR" or "Exception".</li>
          <li>Note which stage and which agent the failure happened on. Failures on one agent only point to that machine.</li>
          <li>Check what changed: the Jenkinsfile, the shared library version, plugins, the agent image or credentials.</li>
          <li>Use Replay on the failed build to test a small Jenkinsfile change without a new commit.</li>
          <li>Once fixed, add a guard so it cannot fail silently again: a timeout, a pinned tool version or a clearer error message.</li>
        </OL>
        <P>
          If you are preparing for a role that uses Jenkins, these failures make good interview stories. Our{' '}
          <A to="/blog/jenkins-interview-questions">Jenkins interview questions</A> cover pipelines, agents and shared
          libraries in question form, and our <A to="/blog/devops-interview-questions-2026">DevOps interview questions</A>{' '}
          cover CI/CD more broadly.
        </P>

        <P>
          Need hands-on help with a failing Jenkins pipeline at work? Our engineers provide{' '}
          <A to="/devops-job-support">DevOps job support</A> for Jenkins, GitHub Actions and GitLab CI. It is one of the stacks in our <A to="/job-support">online job support</A> service. To learn CI/CD from
          the ground up, see our <A to="/devops-training">DevOps training</A>.
        </P>
      </>
    ),
  },
  {
    slug: 'devops-resume-guide',
    title: 'How to Write a DevOps Resume That Gets Interview Calls',
    description:
      'A practical DevOps resume guide: format, ATS keywords, how to write project bullets with numbers, and the mistakes that get resumes rejected.',
    category: 'Career Guide',
    date: '2026-11-22',
    updated: '2026-12-08',
    readTime: '7 min read',
    tags: ['Resume', 'DevOps', 'Job Search'],
    image: '/blog/devops-resume-guide.jpg',
    related: { label: 'Get your DevOps resume rewritten', path: '/devops-resume-writing' },
    sources: [
      { label: 'AWS Certification: Recertification (validity period)', url: 'https://aws.amazon.com/certification/recertification/' },
      { label: 'Linux Foundation: Certification policy change 2024 (CKA validity)', url: 'https://training.linuxfoundation.org/certification-policy-change-2024/' },
      { label: 'HashiCorp: Terraform Associate (004) certification', url: 'https://developer.hashicorp.com/certifications/terraform-associate' },
    ],
    body: () => (
      <>
        <P>
          Recruiters spend seconds on a first read and most companies filter resumes through an applicant tracking system
          (ATS) first. A DevOps resume has to pass both. Here is what works.
        </P>

        <H2>Format</H2>
        <UL>
          <li>One page for under 5 years of experience, two pages at most after that.</li>
          <li>Single column, standard headings (Summary, Skills, Experience, Projects, Certifications, Education). Tables, text boxes and icons often break ATS parsing.</li>
          <li>Save as PDF unless the job portal asks for Word.</li>
        </UL>

        <H2>Summary: three lines that say who you are</H2>
        <P>
          The summary sits at the top and is often the only part read in full. Say your role, your experience, your main
          stack and the kind of work you have done. Skip phrases like "hard-working team player"; every candidate writes
          them.
        </P>
        <Code>{`DevOps Engineer with 4 years of experience running AWS workloads on EKS.
Built Terraform modules and GitHub Actions pipelines used by 8 product teams,
and set up Prometheus and Grafana alerting for production services.`}</Code>
        <P>
          Change the summary for each type of role. For an SRE post, lead with monitoring, SLOs and incident work. For a
          platform role, lead with Kubernetes, internal tooling and developer self-service. For a senior or lead role, lead
          with the scope you owned and the decisions you made, not just the tools.
        </P>

        <H2>Skills section: match the job description</H2>
        <P>
          Group skills so they are easy to scan, and use the exact names from the job post: write "Kubernetes", not just
          "K8s", and "GitHub Actions", not "GH CI".
        </P>
        <Code>{`Cloud: AWS (EC2, EKS, IAM, VPC, RDS), Azure (AKS)
CI/CD: Jenkins, GitHub Actions, Argo CD
IaC: Terraform, Ansible
Containers: Docker, Kubernetes, Helm
Monitoring: Prometheus, Grafana, ELK
Scripting: Bash, Python`}</Code>

        <H2>Experience bullets: action, tool, result</H2>
        <P>Weak bullets list duties. Strong bullets show what changed because of you.</P>
        <UL>
          <li><strong>Weak:</strong> Responsible for CI/CD pipelines.</li>
          <li><strong>Strong:</strong> Rebuilt 30 Jenkins pipelines as GitHub Actions workflows with caching, cutting average build time from 18 to 7 minutes.</li>
          <li><strong>Weak:</strong> Worked on Kubernetes.</li>
          <li><strong>Strong:</strong> Migrated 12 services from EC2 to EKS with Helm and Argo CD, reducing monthly compute cost by about 25%.</li>
        </UL>
        <P>Only use numbers you can explain in an interview. Interviewers will ask.</P>

        <H2>Turning everyday work into strong bullets</H2>
        <P>
          Many engineers think they have nothing to show because their work was "just support". Look at what you actually
          did in the last year and ask what got faster, cheaper, safer or less manual. Typical sources:
        </P>
        <UL>
          <li>A manual deployment you scripted or moved into a pipeline.</li>
          <li>Alerts you tuned so the on-call team stopped getting woken up for noise.</li>
          <li>A cost review that removed idle instances, old snapshots or oversized databases.</li>
          <li>A security fix: secrets moved out of code, IAM permissions reduced, images scanned in CI.</li>
          <li>An incident you helped resolve, and the change you made so it did not repeat.</li>
        </UL>
        <P>
          If you do not have exact numbers, use honest approximate ones ("about 40%") or describe scale instead ("for 15
          microservices"). Never invent figures you cannot defend.
        </P>

        <H2>Projects, if you are early in your career</H2>
        <P>
          A public GitHub project beats a long list of tools. Build one end-to-end setup: Terraform creates the
          infrastructure, a CI pipeline builds and scans an image, Argo CD deploys it to Kubernetes, and Prometheus and
          Grafana monitor it. Link it at the top of your resume.
        </P>

        <H2>Certifications and education</H2>
        <P>
          List certifications with the full official name and the year earned, such as AWS Certified Solutions Architect –
          Associate, Certified Kubernetes Administrator (CKA) or HashiCorp Certified: Terraform Associate (004). Know how long
          each one lasts: AWS certifications are valid for three years, the CKA for two years (for exams taken from April
          2024), and the Terraform Associate for two years. Leave out expired ones unless you are renewing them, and do not
          list exams you have not passed yet as if they were complete; "in progress" with a target month is fine. If you are
          choosing which one to take next, our <A to="/certification-guidance">certification guidance</A> can help you pick
          one that fits the roles you want, and our <A to="/certification-support">certification support</A> covers the
          exam voucher, booking and preparation.
        </P>

        <H2>A simple routine for tailoring each application</H2>
        <OL>
          <li>Copy the job description and highlight every tool, cloud service and responsibility it mentions.</li>
          <li>Make sure the ones you genuinely know appear in your skills and in at least one bullet, using the same wording.</li>
          <li>Reorder bullets so the most relevant work is at the top of each role.</li>
          <li>Rewrite the summary's first line to match the job title.</li>
          <li>Save the file with your name and the role, for example <C>Firstname_Lastname_DevOps_Engineer.pdf</C>, not <C>resume_final_v3.pdf</C>.</li>
        </OL>

        <H2>New graduates (freshers) and career switchers</H2>
        <P>
          If you are moving from support, testing or development into DevOps, put a strong projects section above your
          experience and connect your past work to DevOps skills: scripting you wrote, deployments you handled, Linux servers
          you managed. New graduates should lead with education, projects, internships and any certification. Our{' '}
          <A to="/fresher-it-resume-writing">fresher IT resume writing</A> service focuses on exactly this situation.
        </P>

        <H2>Applying abroad: regional conventions</H2>
        <UL>
          <li><strong>US and Canada:</strong> leave out photo, date of birth, marital status and full address; city and country are enough.</li>
          <li><strong>UK and Ireland:</strong> the document is usually called a CV, but the same rules apply: no photo or date of birth, and two pages is normal for experienced engineers.</li>
          <li><strong>India:</strong> some employers still expect personal details, but a resume without them is widely accepted. Follow the job post.</li>
        </UL>

        <H2>Mistakes that get DevOps resumes rejected</H2>
        <UL>
          <li>Listing every tool you have ever heard of. Keep it to what you can discuss.</li>
          <li>No dates or unexplained gaps.</li>
          <li>The same resume for every job. Adjust the summary and skills for each application.</li>
          <li>A LinkedIn profile that says something different from the resume.</li>
          <li>Generic text pasted from an AI tool. Recruiters see the same phrases many times a day. Use AI to check wording if you like, but every bullet should describe your own work in your own words.</li>
        </UL>

        <H2>Keep LinkedIn in step</H2>
        <P>
          Recruiters in India and abroad often check LinkedIn before they open the resume. Use the same job titles and dates
          on both. Put your target role and main tools in the headline, for example "DevOps Engineer | AWS, Kubernetes,
          Terraform", and turn your best two or three bullets into short paragraphs in the experience section. Add your GitHub
          project to the Featured section. Mark yourself open to work with the exact job titles you want, so recruiter
          searches find you.
        </P>

        <H2>Before you send it: a final check</H2>
        <UL>
          <li>Open the PDF on your phone. If it is hard to read there, it is hard to read for a busy recruiter too.</li>
          <li>Copy all the text from the PDF into a plain text editor. If the order is jumbled, an ATS will read it the same way.</li>
          <li>Check that your email, phone number and LinkedIn link work and appear as plain text, not inside a header image.</li>
          <li>Read every bullet out loud. Anything you stumble on needs rewriting.</li>
        </UL>

        <H2>Your resume is your interview script</H2>
        <P>
          Interviewers read your resume just before the call and pick lines to ask about. Every bullet should lead to a story
          you can tell in two minutes: the problem, what you did, which tools you used and what changed. If a line would make
          you nervous to explain, rewrite it or remove it. Once you get the call, prepare with our{' '}
          <A to="/blog/devops-interview-questions-2026">DevOps interview questions</A> and a{' '}
          <A to="/devops-mock-interview">DevOps mock interview</A>.
        </P>

        <P>
          Want an expert to write it with you? Our <A to="/devops-resume-writing">DevOps resume writing</A> service builds
          ATS-friendly resumes for DevOps and cloud roles, and our{' '}
          <A to="/resume-linkedin-optimization">resume and LinkedIn optimization</A> service brings your LinkedIn profile in
          line with it. Once your resume is ready, our <A to="/job-application">job application service</A> can apply to
          matching DevOps roles for you every day while you prepare for interviews.
        </P>
      </>
    ),
  },
];

// Newest first
export const blogPosts: BlogPost[] = [...corePosts, ...interviewPosts, ...interviewPosts2].sort((a, b) => b.date.localeCompare(a.date));

export const getPostBySlug = (slug: string | undefined) => blogPosts.find((p) => p.slug === slug);

export const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
