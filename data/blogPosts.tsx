import React from 'react';
import { H2, H3, P, UL, OL, Code, C, A } from '../components/ArticleBlocks';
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
  readTime: string;
  tags: string[];
  featured?: boolean;
  image: string;
  /** Service page this article should send readers to */
  related: { label: string; path: string };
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
    readTime: '12 min read',
    tags: ['Interview', 'DevOps', 'Kubernetes'],
    featured: true,
    image: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=1200&q=80',
    related: { label: 'Book a DevOps mock interview', path: '/mock-interview-preparation' },
    body: () => (
      <>
        <P>
          DevOps interviews in 2026 test three things: whether you understand the delivery pipeline end to end, whether you
          can run containers and infrastructure in production, and how you behave when something breaks. Below are the
          questions we see most often in the mock interviews we run, grouped by topic, with the kind of answer that gets a
          "yes" from the panel.
        </P>

        <H2>CI/CD</H2>
        <H3>1. Walk me through a CI/CD pipeline you built.</H3>
        <P>
          Pick one real pipeline and describe it stage by stage: trigger (PR or merge to main), build, unit tests, static
          analysis and dependency scanning, building and pushing an image with an immutable tag (the commit SHA), deploy to a
          staging environment, smoke tests, then promotion to production with an approval or automated canary. Mention how
          long it takes and one thing you improved, such as caching dependencies to cut build time.
        </P>
        <H3>2. What is the difference between continuous delivery and continuous deployment?</H3>
        <P>
          Continuous delivery means every change is always releasable but a human decides when to release. Continuous
          deployment releases every change that passes the pipeline automatically. Most regulated companies run continuous
          delivery.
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
          app exiting immediately. Check the exit code: 137 usually means OOMKilled. We cover each case in our{' '}
          <A to="/blog/kubernetes-production-troubleshooting">Kubernetes troubleshooting guide</A>.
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
          Remote backend (S3 with DynamoDB locking, Azure Storage, GCS or Terraform Cloud), encryption at rest, separate state
          per environment, and plan/apply only through CI. If you have ever fixed a stuck lock or drift, say so; see{' '}
          <A to="/blog/terraform-state-lock-errors">how to fix common Terraform state errors</A>.
        </P>
        <H3>10. What happens if someone changes infrastructure manually?</H3>
        <P>
          That is drift. The next <C>terraform plan</C> shows a diff and apply will revert it. Detect it with scheduled plans,
          then either import the change into code or revert it.
        </P>
        <H3>11. Modules: when and how?</H3>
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
        </P>
        <H3>15. What happens when you type a URL in the browser?</H3>
        <P>
          Still asked. DNS resolution, TCP and TLS handshake, HTTP request to a load balancer, routing to an app instance,
          response and rendering. Mention CDNs and caching to show production thinking.
        </P>

        <H2>How to prepare</H2>
        <UL>
          <li>Prepare two real stories: one pipeline you built and one incident you resolved.</li>
          <li>Practise explaining out loud. Knowing the answer and saying it clearly in 2 minutes are different skills.</li>
          <li>Have a small project you can demo: a Terraform + Kubernetes + CI setup on GitHub.</li>
        </UL>
        <P>
          If you want honest feedback before the real thing, our engineers run{' '}
          <A to="/mock-interview-preparation">DevOps mock interviews</A> using these exact topics, and we also help with{' '}
          <A to="/resume-linkedin-optimization">DevOps resumes</A> that get you to the interview in the first place.
        </P>
      </>
    ),
  },
  {
    slug: 'what-is-it-job-support',
    title: 'What Is IT Job Support? How It Works and Who It Is For',
    description:
      'IT job support explained: how on-job support sessions work, what tasks experts help with, costs, time zones and how to choose a provider in India.',
    category: 'Career Guide',
    date: '2026-12-05',
    readTime: '7 min read',
    tags: ['Job Support', 'Career', 'India'],
    image: 'https://images.unsplash.com/photo-1553877522-43269d4ea984?w=1200&q=80',
    related: { label: 'See our IT job support plans', path: '/job-support' },
    body: () => (
      <>
        <P>
          IT job support (also called on-job support or proxy-free task support) is when an experienced engineer helps you,
          usually over screen share, with the work you have been assigned in your current job. It is most common in the first
          few months of a new role, after switching technologies, or when you are stuck on a production issue with a deadline.
        </P>

        <H2>Who uses job support?</H2>
        <UL>
          <li>Engineers who just joined a project using a stack they have not used in production (for example, moving from Jenkins to GitHub Actions, or from VMs to Kubernetes).</li>
          <li>Freshers and career switchers in their first DevOps, cloud, data or QA role.</li>
          <li>Professionals working US or UK shifts from India who need help outside their team's hours.</li>
          <li>Contractors who must deliver quickly on a short engagement.</li>
        </UL>

        <H2>How a job support session works</H2>
        <OL>
          <li><strong>Requirement call.</strong> You explain your role, tech stack and the kind of tasks you get. The provider matches you with an engineer who has worked on that stack.</li>
          <li><strong>Scheduled sessions.</strong> Most plans are a fixed number of hours per day or per month, at times that fit your shift (IST, US or UK hours).</li>
          <li><strong>Screen-share working sessions.</strong> You share your screen, walk through the task (a failing pipeline, a Terraform change, a Spark job, a test framework) and work through it together. You stay in control of your system and your code.</li>
          <li><strong>Learning as you go.</strong> A good engineer explains the why, so over a few weeks you need less help.</li>
        </OL>

        <H2>Typical tasks we help with</H2>
        <UL>
          <li><A to="/devops-job-support">DevOps</A>: Jenkins and GitHub Actions failures, Terraform state problems, Kubernetes and EKS debugging, Helm charts, monitoring setup.</li>
          <li><A to="/aws-job-support">AWS</A> and <A to="/cloud-job-support">Azure/GCP</A>: IAM issues, networking, cost clean-up, migrations.</li>
          <li><A to="/data-engineer-job-support">Data engineering</A>: Spark performance, Airflow DAGs, Snowflake and dbt models.</li>
          <li><A to="/full-stack-job-support">Full stack</A>: React, Node.js, Java Spring Boot and Python APIs.</li>
          <li><A to="/qa-job-support">QA automation</A>: Selenium, Playwright, Cypress and API test frameworks.</li>
          <li><A to="/ai-ml-job-support">AI/ML</A>: model deployment, MLOps pipelines, LLM and RAG applications.</li>
        </UL>

        <H2>What does it cost?</H2>
        <P>
          Pricing depends on the technology, the number of hours and the time zone. Most providers offer hourly, task-based or
          monthly plans. Monthly plans with a fixed daily slot work out cheapest if you need regular help. Ask for a short
          trial session before committing to a month.
        </P>

        <H2>How to choose a job support provider</H2>
        <UL>
          <li>Ask who the engineer is and what they have worked on. You want someone with production experience on your stack.</li>
          <li>Check they can cover your shift hours.</li>
          <li>Make sure your company's code and credentials stay on your machine; you should never be asked to share passwords.</li>
          <li>Look for a trial session and clear refund terms.</li>
        </UL>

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
    readTime: '11 min read',
    tags: ['Kubernetes', 'EKS', 'SRE'],
    image: 'https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=1200&q=80',
    related: { label: 'Get DevOps job support', path: '/devops-job-support' },
    body: () => (
      <>
        <P>
          Most Kubernetes incidents come from a small set of failure modes. This guide covers how to recognise each one and
          the commands to fix it. Start every investigation with the same two commands:
        </P>
        <Code>{`kubectl get pods -n <namespace> -o wide
kubectl describe pod <pod> -n <namespace>   # read the Events section at the bottom`}</Code>

        <H2>CrashLoopBackOff</H2>
        <P>The container starts, exits, and Kubernetes keeps restarting it with increasing delay.</P>
        <Code>{`kubectl logs <pod> -n <namespace> --previous
kubectl get pod <pod> -n <namespace> -o jsonpath='{.status.containerStatuses[0].lastState}'`}</Code>
        <UL>
          <li><strong>Exit code 1 or app error in logs:</strong> usually missing environment variables, a ConfigMap or Secret that does not exist, or a database it cannot reach.</li>
          <li><strong>Exit code 137:</strong> killed, usually OOMKilled (see below) or a failing liveness probe.</li>
          <li><strong>No logs at all:</strong> the command or entrypoint is wrong. Check <C>command</C> and <C>args</C> in the spec.</li>
          <li><strong>Liveness probe failures in Events:</strong> the probe fires before the app is ready. Add a startup probe or increase <C>initialDelaySeconds</C>.</li>
        </UL>

        <H2>OOMKilled</H2>
        <P>
          The container went over its memory limit. <C>kubectl describe pod</C> shows <C>Reason: OOMKilled</C>. Check actual
          usage with <C>kubectl top pod</C>, then either raise the limit or fix the app. For JVM apps, make sure the heap is
          sized relative to the container limit (for example <C>-XX:MaxRAMPercentage=75</C>), otherwise the JVM assumes it
          has the whole node.
        </P>

        <H2>ImagePullBackOff / ErrImagePull</H2>
        <UL>
          <li>Typo in the image name or a tag that was never pushed. Check the exact tag in your registry.</li>
          <li>Private registry without credentials: create an <C>imagePullSecret</C>, or on EKS make sure the node role can read from ECR.</li>
          <li>Docker Hub rate limits: mirror images to your own registry.</li>
        </UL>

        <H2>Pod stuck in Pending</H2>
        <P>The scheduler cannot place the pod. The Events section tells you why:</P>
        <UL>
          <li><strong>Insufficient cpu/memory:</strong> requests are too high or the cluster is full. Lower requests or let the cluster autoscaler (or Karpenter) add nodes.</li>
          <li><strong>node(s) had untolerated taint:</strong> add a matching toleration or schedule on other nodes.</li>
          <li><strong>pod has unbound PersistentVolumeClaims:</strong> the StorageClass is missing or, on EKS, the EBS CSI driver is not installed or the volume is in a different availability zone.</li>
        </UL>

        <H2>Service returns 503 or connection refused</H2>
        <Code>{`kubectl get endpoints <service> -n <namespace>
kubectl get pods -n <namespace> --show-labels`}</Code>
        <P>
          Empty endpoints means the Service selector does not match the pod labels, or the pods are not Ready. Also check
          that <C>targetPort</C> matches the port the container actually listens on. For Ingress problems, read the ingress
          controller's logs.
        </P>

        <H2>DNS failures inside the cluster</H2>
        <P>
          Test from a debug pod: <C>kubectl run tmp --rm -it --image=busybox -- nslookup my-svc.my-namespace</C>. If it
          fails, check the CoreDNS pods in <C>kube-system</C> and any NetworkPolicy blocking port 53.
        </P>

        <H2>A habit that saves hours</H2>
        <P>
          Write down what you checked as you go. When you escalate or hand over, that list is the fastest way for someone
          else to help. If you are stuck on a production cluster at work, our engineers provide{' '}
          <A to="/devops-job-support">DevOps job support</A> for Kubernetes, EKS, AKS and GKE, and the same topics come up in
          our <A to="/blog/devops-interview-questions-2026">DevOps interview questions</A>.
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
    readTime: '9 min read',
    tags: ['Terraform', 'IaC', 'AWS'],
    image: 'https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?w=1200&q=80',
    related: { label: 'Get DevOps job support', path: '/devops-job-support' },
    body: () => (
      <>
        <P>
          Terraform state is the file that maps your code to real cloud resources. When it is locked, out of date or wrong,
          every plan and apply fails. Here is how to fix the errors engineers hit most often, and how to avoid them.
        </P>

        <H2>"Error acquiring the state lock"</H2>
        <P>
          Another run holds the lock, or a previous run crashed and never released it. First check that nobody else is
          running Terraform (look at your CI jobs). The error message shows a Lock ID and who created it. Only if you are
          sure the run is dead:
        </P>
        <Code>{`terraform force-unlock <LOCK_ID>`}</Code>
        <P>
          Never force-unlock while a real apply is in progress; two applies writing to the same state can corrupt it.
        </P>

        <H2>Drift: the plan wants to change things nobody touched</H2>
        <P>
          Someone changed a resource in the console. Run <C>terraform plan -refresh-only</C> to see what changed in the real
          world. Then decide: if the manual change should stay, update the code to match; if not, run a normal apply to
          revert it.
        </P>

        <H2>Reading the lock message before you act</H2>
        <P>
          The lock error is more useful than it looks. It prints a block called Lock Info with the ID, the state path, the
          operation (for example <C>OperationTypeApply</C>), who took the lock (user and machine name) and when. Use it to
          answer three questions: is that person or CI job still running, how old is the lock, and was it a plan or an apply?
          A lock from a CI runner created two hours ago, on a job that shows as cancelled, is almost certainly stale. A lock
          created a minute ago by a colleague is not.
        </P>
        <P>
          If runs regularly collide in CI, do not force-unlock every time. Make Terraform wait for the lock instead of failing
          straight away, and make sure your pipeline does not start two runs for the same state at once (most CI tools have a
          concurrency or resource lock setting for this).
        </P>
        <Code>{`terraform plan  -lock-timeout=5m
terraform apply -lock-timeout=5m tfplan`}</Code>

        <H2>Where the lock is stored</H2>
        <P>
          With the S3 backend, older setups keep the lock in a DynamoDB table, and newer Terraform versions can also lock with
          a lock file in the bucket itself (the <C>use_lockfile</C> setting). Check the S3 backend documentation for the
          version you run before changing this. Azure Storage uses a blob lease on the state file, and GCS writes a lock file
          next to the state. If a force-unlock fails, look at the lock where it lives: a leftover DynamoDB item, or a blob
          lease that never broke. Fix it there only as a last step, and only after confirming nothing is running.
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

        <H2>"State snapshot was created by Terraform vX, which is newer than current"</H2>
        <P>
          Someone ran a newer Terraform version against the same state, and the state format moved forward. Older versions
          then refuse to read it. Do not try to edit the version field by hand. Upgrade your local and CI binaries to at least
          that version, then pin the version so it does not happen again: set <C>required_version</C> in the
          <C> terraform</C> block and use a version manager such as tfenv, or a fixed image in CI.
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
        <P>Run <C>terraform plan</C> to confirm there are no unexpected changes, then apply.</P>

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
        <P>Use this when another team or tool should own the resource from now on.</P>

        <H2>Corrupted or lost state</H2>
        <P>
          If you use an S3 backend, turn on bucket versioning so you can restore an earlier version of the state file. Before
          any manual state surgery, take a copy with <C>terraform state pull &gt; backup.tfstate</C>.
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
          If you are preparing for interviews, state locking, drift and imports come up often; our{' '}
          <A to="/blog/terraform-interview-questions">Terraform interview questions</A> cover them in question form.
        </P>

        <H2>Team best practices</H2>
        <UL>
          <li>Remote backend with locking (S3 with locking, Azure Storage, GCS or Terraform Cloud) and encryption.</li>
          <li>Separate state per environment and per large component, so a mistake cannot reach everything.</li>
          <li>Plan and apply only from CI, with the plan output attached to the pull request.</li>
          <li>Scheduled plan jobs to catch drift early.</li>
        </UL>

        <P>
          To build these habits properly from the start, see our <A to="/terraform-training">Terraform training</A>, which
          covers remote state, modules and pipelines hands-on.
        </P>
        <P>
          Stuck on a Terraform problem at work? Our <A to="/devops-job-support">DevOps job support</A> engineers work through
          state issues, module refactors and pipeline failures with you over screen share.
        </P>
      </>
    ),
  },
  {
    slug: 'jenkins-pipeline-failures',
    title: 'Common Jenkins Pipeline Failures and How to Fix Them',
    description:
      'Fix Jenkins errors that block deployments: agent offline, disk full, credentials not found, Docker permission denied and Groovy sandbox errors.',
    category: 'Tutorial',
    date: '2026-11-26',
    readTime: '8 min read',
    tags: ['Jenkins', 'CI/CD', 'DevOps'],
    image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1200&q=80',
    related: { label: 'Get DevOps job support', path: '/devops-job-support' },
    body: () => (
      <>
        <P>
          Jenkins still runs a large share of enterprise CI/CD, and most pipeline failures fall into a handful of patterns.
          Always start by reading the full console output from the first error, not the last line.
        </P>

        <H2>"There are no nodes with the label..." / agent offline</H2>
        <UL>
          <li>Check the label in <C>agent {'{ label "..." }'}</C> matches a real agent.</li>
          <li>Open Manage Jenkins → Nodes and read the agent log. Typical causes: Java version mismatch between controller and agent, SSH key changed, or the agent machine ran out of disk.</li>
          <li>For Kubernetes agents, check the pod template and the namespace quota; pending agent pods often mean the cluster is full.</li>
        </UL>

        <H2>"No space left on device"</H2>
        <P>
          Old workspaces and Docker images fill the disk. Add <C>cleanWs()</C> in a <C>post {'{ always { } }'}</C> block,
          set build retention with <C>buildDiscarder(logRotator(numToKeepStr: '20'))</C> and prune Docker images on agents
          regularly.
        </P>

        <H2>"Could not find credentials entry with ID..."</H2>
        <P>
          The credential ID in the Jenkinsfile does not exist, or it exists in a folder the job cannot see. Credentials
          defined inside a folder are only visible to jobs in that folder.
        </P>

        <H2>Docker: "permission denied while trying to connect to the Docker daemon socket"</H2>
        <P>
          The jenkins user is not in the docker group on the agent. Add it and restart the agent process. On Kubernetes
          agents, prefer building images with Kaniko or BuildKit rather than mounting the Docker socket.
        </P>

        <H2>"Scripts not permitted to use method..."</H2>
        <P>
          The Groovy sandbox blocked a method. An admin can approve it under In-process Script Approval, but a better fix is
          to move the logic into a shared library or a shell step.
        </P>

        <H2>Git checkout fails</H2>
        <P>
          Errors such as <C>Couldn't find any revision to build</C>, <C>Host key verification failed</C> or
          <C> Authentication failed</C> happen before any of your stages run. Check each layer in turn:
        </P>
        <UL>
          <li>The branch name in the job matches a real branch (a renamed <C>master</C> to <C>main</C> is a common cause).</li>
          <li>The credential attached to the SCM configuration is valid and has read access to the repository. Tokens expire.</li>
          <li>For SSH URLs, the agent knows the Git server's host key. Configure the Git host key verification strategy in Manage Jenkins → Security instead of turning checks off.</li>
          <li>For very large repositories, enable shallow clone and a reference repository to cut checkout time and timeouts.</li>
        </UL>

        <H2>"java.io.NotSerializableException"</H2>
        <P>
          Pipelines save their state between steps so they can survive a controller restart. If a Groovy variable holds an
          object that cannot be serialised, such as a <C>java.util.regex.Matcher</C> or an open connection, when a step like
          <C> sh</C> runs, the build fails with this error. Keep such objects inside a small method marked{' '}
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
          <C>options {'{ timeout(time: 45, unit: \'MINUTES\') }'}</C>, run tools in non-interactive mode, and put
          <C> input</C> steps outside an agent block so they do not hold an executor while waiting. A thread dump from the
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
          Jenkins only reports that the shell command failed; the real error is in the lines just above. If the output is
          empty, the command probably failed quietly. Add <C>set -x</C> at the top of the <C>sh</C> block to print each command
          as it runs, and make tools verbose (<C>mvn -e</C>, <C>npm --loglevel verbose</C>). For a command that may fail on
          purpose, capture the status with <C>returnStatus: true</C> and decide in Groovy what to do, instead of letting the
          whole stage fail.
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
          libraries in question form.
        </P>

        <P>
          Need hands-on help with a failing pipeline at work? Our engineers provide{' '}
          <A to="/devops-job-support">DevOps job support</A> for Jenkins, GitHub Actions and GitLab CI. Also see{' '}
          <A to="/blog/devops-interview-questions-2026">CI/CD interview questions</A>.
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
    readTime: '6 min read',
    tags: ['Resume', 'DevOps', 'Job Search'],
    image: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=1200&q=80',
    related: { label: 'Get your resume rewritten', path: '/resume-linkedin-optimization' },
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
          Change the summary for each type of role. For an SRE post, lead with monitoring and incident work. For a platform
          role, lead with Kubernetes and internal tooling.
        </P>

        <H2>Skills section: match the job description</H2>
        <P>
          Group skills so they are easy to scan, and use the exact names from the job post: "Kubernetes" not "K8s only",
          "GitHub Actions" not "GH CI".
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
          List certifications with the full name and the year earned, such as AWS Certified Solutions Architect – Associate,
          Certified Kubernetes Administrator (CKA) or HashiCorp Terraform Associate. Leave out expired ones unless you are
          renewing them, and do not list exams you have not passed yet as if they were complete; "in progress" with a target
          month is fine. If you are choosing which one to take next, our{' '}
          <A to="/certification-guidance">certification guidance</A> can help you pick one that fits the roles you want.
        </P>

        <H2>A simple routine for tailoring each application</H2>
        <OL>
          <li>Copy the job description and highlight every tool, cloud service and responsibility it mentions.</li>
          <li>Make sure the ones you genuinely know appear in your skills and in at least one bullet, using the same wording.</li>
          <li>Reorder bullets so the most relevant work is at the top of each role.</li>
          <li>Rewrite the summary's first line to match the job title.</li>
          <li>Save the file with your name and the role, for example <C>Firstname_Lastname_DevOps_Engineer.pdf</C>, not <C>resume_final_v3.pdf</C>.</li>
        </OL>

        <H2>Freshers and career switchers</H2>
        <P>
          If you are moving from support, testing or development into DevOps, put a strong projects section above your
          experience and connect your past work to DevOps skills: scripting you wrote, deployments you handled, Linux servers
          you managed. Freshers should lead with education, projects, internships and any certification. Our{' '}
          <A to="/fresher-it-resume-writing">fresher IT resume writing</A> service focuses on exactly this situation.
        </P>

        <H2>Mistakes that get DevOps resumes rejected</H2>
        <UL>
          <li>Listing every tool you have ever heard of. Keep it to what you can discuss.</li>
          <li>No dates or unexplained gaps.</li>
          <li>The same resume for every job. Adjust the summary and skills for each application.</li>
          <li>A LinkedIn profile that says something different from the resume.</li>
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
          you nervous to explain, rewrite it or remove it. For a resume written specifically for DevOps and cloud roles, see
          our <A to="/devops-resume-writing">DevOps resume writing</A> service.
        </P>

        <P>
          Want an expert to rewrite it for you? Our <A to="/resume-linkedin-optimization">resume and LinkedIn optimization</A>{' '}
          service writes ATS-friendly DevOps resumes, and once you get the call, prepare with our{' '}
          <A to="/blog/devops-interview-questions-2026">DevOps interview questions</A> and a{' '}
          <A to="/mock-interview-preparation">mock interview</A>.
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
