import React from 'react';
import type { BlogPost } from './blogPosts';
import { H2, H3, P, UL, OL, Code, C, A, X } from '../components/ArticleBlocks';

export const interviewPosts: BlogPost[] = [
  // ---------------------------------------------------------------- AWS
  {
    slug: 'aws-interview-questions',
    title: 'AWS Interview Questions and Answers (2026 Edition)',
    description:
      'AWS interview questions and answers for 2026: IAM, VPC networking, EC2, S3, RDS, DynamoDB, security and design scenarios, with short, accurate sample answers.',
    category: 'Interview Prep',
    date: '2026-12-06',
    updated: '2026-12-10',
    readTime: '10 min read',
    tags: ['AWS', 'Interview', 'Cloud'],
    image: '/blog/aws-interview-questions.jpg',
    related: { label: 'Explore AWS training', path: '/aws-training' },
    sources: [
      { label: 'AWS IAM: policy evaluation logic', url: 'https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html' },
      { label: 'AWS Organizations: resource control policies (RCPs)', url: 'https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_rcps.html' },
      { label: 'AWS Lambda: SnapStart', url: 'https://docs.aws.amazon.com/lambda/latest/dg/snapstart.html' },
      { label: 'Amazon VPC: regional NAT gateways', url: 'https://docs.aws.amazon.com/vpc/latest/userguide/nat-gateways-regional.html' },
      { label: 'Amazon EKS: Pod Identity', url: 'https://docs.aws.amazon.com/eks/latest/userguide/pod-identities.html' },
    ],
    body: () => (
      <>
        <P>
          These AWS interview questions and answers cover what cloud, DevOps and solutions architect panels ask in 2026.
          Interviewers rarely want a list of 200 services. They want to see that you understand identity, networking and
          storage well enough to build something secure, and that you can reason through a failure. Each answer below is the
          short version you should be able to say in under two minutes.
        </P>

        <H2>IAM and identity</H2>
        <H3>1. What is the difference between an IAM user and an IAM role?</H3>
        <P>
          A user has long-term credentials (password, access keys) and belongs to one person or system. A role has no
          long-term credentials. Anyone or anything allowed by its trust policy assumes it and gets temporary credentials from
          STS. Prefer roles everywhere: EC2 instance profiles, Lambda execution roles, cross-account access and CI pipelines
          using OIDC federation. For people, the current recommendation is IAM Identity Center (single sign-on with permission
          sets that become roles in each account) rather than individual IAM users.
        </P>
        <H3>2. How does AWS evaluate a request against policies?</H3>
        <P>
          Everything starts as an implicit deny. An explicit <C>Deny</C> in any applicable policy always wins. Otherwise the
          request needs an <C>Allow</C>, and it must also fit inside every guardrail that applies: Service Control Policies
          and Resource Control Policies at the organization level, permission boundaries on the principal, and session
          policies. Resource-based policies (an S3 bucket policy) matter too. Within one account, an Allow in either the
          identity policy or the resource policy is usually enough. Across accounts, both sides must allow it: the caller's
          identity policy and the resource policy in the other account. KMS is stricter: the key policy must allow access,
          either directly or by delegating to IAM policies.
        </P>
        <H3>3. How should an application on EC2 get AWS credentials?</H3>
        <P>
          Attach an IAM role through an instance profile. The SDK picks up temporary credentials from the instance metadata
          service automatically. Enforce IMDSv2 (session tokens) to block SSRF-style credential theft. Never put access keys in
          code, AMIs or environment files.
        </P>

        <H2>VPC and networking</H2>
        <H3>4. What makes a subnet public or private?</H3>
        <P>
          A public subnet has a route table entry sending <C>0.0.0.0/0</C> to an Internet Gateway. A private subnet does not.
          Instances in private subnets reach the internet for updates through a NAT Gateway. The classic zonal design puts
          one NAT Gateway in a public subnet per AZ in production, so an AZ failure does not cut outbound traffic for the
          others. Since late 2025 AWS also offers a regional NAT Gateway that spans AZs automatically and does not need a
          public subnet in each AZ; it is worth mentioning if the interviewer asks about newer options.
        </P>
        <H3>5. Security groups vs network ACLs?</H3>
        <UL>
          <li>Security groups attach to network interfaces, are stateful (return traffic is allowed automatically) and only support allow rules.</li>
          <li>NACLs attach to subnets, are stateless (you must allow ephemeral return ports) and support allow and deny rules, evaluated in number order.</li>
          <li>Most teams do the real work in security groups and leave NACLs fairly open, using them only to block known bad ranges.</li>
        </UL>
        <H3>6. Gateway endpoints vs interface endpoints?</H3>
        <P>
          Both let private resources reach AWS services without the internet. Gateway endpoints exist only for S3 and
          DynamoDB, are added as route table targets and have no hourly charge. Interface endpoints (PrivateLink) create ENIs
          with private IPs in your subnets and work for most other services, with an hourly and per-GB cost. A common
          follow-up: gateway endpoints also save NAT Gateway data processing charges for S3-heavy workloads.
        </P>
        <H3>7. VPC peering or Transit Gateway?</H3>
        <P>
          Peering is a one-to-one connection, is not transitive and gets messy past a handful of VPCs. Transit Gateway is a hub
          that many VPCs and on-premises connections attach to, with its own route tables. Peering is cheaper for a few VPCs;
          Transit Gateway scales better for a multi-account setup.
        </P>

        <H2>Compute</H2>
        <H3>8. Which EC2 purchasing options would you use, and when?</H3>
        <P>
          On-Demand for unpredictable or short workloads. Savings Plans or Reserved Instances for steady baseline usage. Spot for
          fault-tolerant work such as batch jobs, CI runners or stateless workers that can handle a two-minute interruption
          notice. A strong answer mixes them, for example a Savings Plan for the baseline and Spot in the auto scaling group for
          bursts.
        </P>
        <H3>9. ALB vs NLB?</H3>
        <P>
          The Application Load Balancer works at layer 7: path and host routing, HTTP headers, WAF integration, authentication.
          The Network Load Balancer works at layer 4: TCP/UDP, very high throughput, static IPs per AZ and source IP
          preservation. Use ALB for web apps and APIs, NLB for non-HTTP protocols or when clients need fixed IPs.
        </P>
        <H3>10. What are Lambda cold starts and how do you reduce them?</H3>
        <P>
          A cold start happens when Lambda creates a new execution environment: it downloads the code, starts the runtime and
          runs your init code. Reduce it with smaller packages, lighter runtimes, initialising clients outside the handler,
          SnapStart (supported for Java, Python and .NET runtimes, it restores from a snapshot of the initialised environment)
          and provisioned concurrency for latency-sensitive paths. Know the timeout: since November 2026, on-demand functions can run for up
          to 30 minutes (it was 15 minutes from 2018 until then). For longer multi-step work use Step Functions or Lambda
          durable functions, and use ECS or Batch for heavy, long-running compute.
        </P>

        <H3>11. ECS or EKS for containers?</H3>
        <P>
          ECS is AWS-native, simpler to run and integrates tightly with IAM, ALB and CloudWatch. EKS is managed Kubernetes:
          more moving parts, but portable skills, a large ecosystem (Helm, operators, Argo CD) and a common platform if you
          also run on other clouds. Both can run on Fargate to avoid managing nodes. Pick ECS for small teams that only use
          AWS, EKS when Kubernetes is already the company standard. Our{' '}
          <A to="/blog/kubernetes-interview-questions">Kubernetes interview questions</A> cover the EKS side in more depth.
        </P>
        <H3>12. How do pods on EKS get AWS permissions?</H3>
        <P>
          Map the pod's Kubernetes ServiceAccount to an IAM role so the pod receives short-lived credentials. EKS Pod Identity
          is the newer, simpler option: an agent add-on plus an association created through the EKS API, with no OIDC provider
          per cluster and trust policies that can be reused across clusters. IRSA (IAM roles for service accounts) still works
          and is common in existing clusters. Either way, avoid relying on the node's instance role for application access.
        </P>
        <H2>Storage and databases</H2>
        <H3>13. How do you control S3 costs?</H3>
        <P>
          Choose storage classes by access pattern (Standard, Intelligent-Tiering, Standard-IA, Glacier tiers) and automate
          transitions with lifecycle rules. Expire old object versions and abort incomplete multipart uploads, which quietly
          add up.
        </P>
        <Code>{`{
  "Rules": [{
    "ID": "logs-to-glacier",
    "Filter": { "Prefix": "logs/" },
    "Status": "Enabled",
    "Transitions": [{ "Days": 30, "StorageClass": "GLACIER" }],
    "NoncurrentVersionExpiration": { "NoncurrentDays": 90 },
    "AbortIncompleteMultipartUpload": { "DaysAfterInitiation": 7 }
  }]
}`}</Code>
        <H3>14. RDS Multi-AZ vs read replicas?</H3>
        <P>
          Multi-AZ is for availability: a synchronous standby in another AZ with automatic failover, and the standby does not
          serve reads in the classic setup. Read replicas are for scaling reads: asynchronous copies that can also be promoted
          for disaster recovery, including in another region. Many production databases use both.
        </P>
        <H3>15. How do you choose a DynamoDB partition key?</H3>
        <P>
          Pick a high-cardinality attribute that spreads reads and writes evenly, such as a user ID or order ID. A low-cardinality
          key like a status or a date creates hot partitions and throttling. Design the table from access patterns first, then
          add a sort key and global secondary indexes for the queries you need.
        </P>

        <H3>16. SQS vs SNS vs EventBridge?</H3>
        <P>
          SQS is a queue: one consumer group pulls messages, which buffers load and lets workers retry. SNS is pub/sub: it
          pushes each message to many subscribers (SQS queues, Lambda, HTTP endpoints). EventBridge is an event bus with
          content-based routing rules, schemas, cross-account buses and many AWS and SaaS sources. A common pattern is SNS or
          EventBridge fanning out to one SQS queue per consumer, with a dead-letter queue on each.
        </P>

        <H2>Security and operations</H2>
        <H3>17. CloudTrail vs CloudWatch vs AWS Config?</H3>
        <P>
          CloudTrail records API calls: who did what, when and from where. CloudWatch holds metrics, logs and alarms for how
          your resources perform. Config records resource configuration over time and evaluates it against rules, such as "no
          public S3 buckets". In an audit question, mention all three plus an organization trail sent to a locked-down log
          account.
        </P>
        <H3>18. Explain envelope encryption with KMS.</H3>
        <P>
          KMS generates a data key. You encrypt the data locally with the plaintext data key, store the encrypted data key next
          to the data and throw away the plaintext key. To decrypt, KMS decrypts the data key, which never requires the KMS key
          to leave the service. This is how S3, EBS and RDS encryption work behind the scenes.
        </P>
        <H3>19. A user gets 403 Access Denied on an S3 object. How do you debug it?</H3>
        <OL>
          <li>Confirm which identity is calling: <C>aws sts get-caller-identity</C>.</li>
          <li>Check the identity policy, the bucket policy and any SCP or permission boundary for an explicit deny.</li>
          <li>If the object is KMS-encrypted, check the caller has <C>kms:Decrypt</C> on the key and the key policy allows it.</li>
          <li>Check Block Public Access, object ownership settings and VPC endpoint policies if traffic goes through an endpoint.</li>
        </OL>
        <Code>{`aws sts get-caller-identity
aws s3api get-bucket-policy --bucket my-bucket
aws s3api head-object --bucket my-bucket --key reports/q3.csv`}</Code>

        <H2>Architecture scenarios</H2>
        <H3>20. Design a highly available three-tier web application.</H3>
        <P>
          Route 53 to CloudFront for static content and caching, an ALB across at least two AZs, application instances in an
          auto scaling group (or ECS/EKS) in private subnets, and RDS Multi-AZ or Aurora in isolated database subnets. Add
          ElastiCache for sessions, Secrets Manager for credentials, and alarms on 5xx rate and latency. State what happens when
          one AZ fails: the ALB stops routing to it and the ASG replaces capacity in the healthy AZs.
        </P>
        <H3>21. What disaster recovery strategies exist on AWS?</H3>
        <P>
          From cheapest and slowest to most expensive and fastest: backup and restore, pilot light (core data replicated,
          compute off), warm standby (scaled-down copy running) and multi-site active-active. Tie your choice to the business
          RPO and RTO rather than picking the fanciest option. If asked about frameworks, the AWS Well-Architected Framework
          has six pillars: operational excellence, security, reliability, performance efficiency, cost optimization and
          sustainability.
        </P>
        <H3>22. How would you cut an AWS bill by 30% without hurting reliability?</H3>
        <P>
          Start with Cost Explorer grouped by service and tag. Typical wins: stopping idle instances and rightsizing
          under-utilised ones, Savings Plans for
          steady usage, Spot for batch and CI, Graviton instances where the software supports ARM, S3 lifecycle rules, deleting
          unattached EBS volumes and old snapshots, and VPC endpoints to reduce NAT charges. Say how you would measure the
          result.
        </P>

        <H2>How to prepare for an AWS interview</H2>
        <UL>
          <li>Build one small project end to end: a VPC with public and private subnets, an ALB, an auto scaling group and RDS, ideally in Terraform. Our <A to="/blog/terraform-interview-questions">Terraform interview questions</A> pair well with this.</li>
          <li>Prepare one real troubleshooting story (an IAM deny, a broken route, a throttled table) and tell it in order: symptom, checks, fix, prevention.</li>
          <li>Draw architectures on paper while you talk. Most panels ask you to sketch at least once.</li>
          <li>If you plan to certify, the <A to="/aws-solutions-architect-associate-certification">AWS Solutions Architect Associate</A> syllabus overlaps heavily with these questions. For DevOps roles, see the <A to="/aws-devops-engineer-professional-certification">AWS DevOps Engineer Professional</A> guidance.</li>
          <li>Interviewing for multi-cloud roles? Compare the equivalent services in our <A to="/blog/azure-interview-questions">Azure interview questions</A>, and see the <A to="/blog/devops-interview-questions-2026">DevOps interview questions</A> for CI/CD and containers.</li>
        </UL>
        <P>
          For structured learning, our <A to="/aws-training">AWS training</A> is hands-on and built around real tasks. If you
          want to hear how your answers land with an experienced engineer, book an{' '}
          <A to="/aws-mock-interview">AWS mock interview</A>. Already in an AWS role and stuck on a task? Our{' '}
          <A to="/aws-job-support">AWS job support</A> pairs you with an engineer over screen share. If the work spans Azure
          or GCP as well, see <A to="/cloud-job-support">cloud job support</A>.
        </P>
      </>
    ),
  },

  // ---------------------------------------------------------------- Kubernetes
  {
    slug: 'kubernetes-interview-questions',
    title: 'Kubernetes Interview Questions and Answers for 2026',
    description:
      'Kubernetes interview questions with clear answers: architecture, workloads, Services, Ingress, storage, scheduling, RBAC, autoscaling and troubleshooting.',
    category: 'Interview Prep',
    date: '2026-12-02',
    updated: '2026-12-10',
    readTime: '10 min read',
    tags: ['Kubernetes', 'Interview', 'CKA'],
    image: '/blog/kubernetes-interview-questions.jpg',
    related: { label: 'Explore Kubernetes training', path: '/kubernetes-training' },
    sources: [
      { label: 'Kubernetes docs: cluster components', url: 'https://kubernetes.io/docs/concepts/overview/components/' },
      { label: 'Kubernetes docs: sidecar containers', url: 'https://kubernetes.io/docs/concepts/workloads/pods/sidecar-containers/' },
      { label: 'Kubernetes docs: liveness, readiness and startup probes', url: 'https://kubernetes.io/docs/concepts/workloads/pods/probes/' },
      { label: 'Kubernetes docs: Pod quality of service classes', url: 'https://kubernetes.io/docs/concepts/workloads/pods/pod-qos/' },
      { label: 'Kubernetes blog: Ingress NGINX retirement', url: 'https://kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/' },
    ],
    body: () => (
      <>
        <P>
          Kubernetes interview questions in 2026 go beyond "what is a pod". Panels expect you to know how the control plane
          makes decisions, how traffic reaches a container and how you debug a cluster at 2 a.m. The questions below are grouped
          the way most technical rounds flow: architecture, workloads, networking, storage, scheduling, security, then
          troubleshooting.
        </P>

        <H2>Architecture</H2>
        <H3>1. What are the control plane components and what does each do?</H3>
        <UL>
          <li><C>kube-apiserver</C>: the only component that talks to etcd; validates and stores every object.</li>
          <li><C>etcd</C>: the key-value store holding cluster state. Back it up.</li>
          <li><C>kube-scheduler</C>: assigns unscheduled pods to nodes based on resources, affinity and taints.</li>
          <li><C>kube-controller-manager</C>: runs control loops (Deployment, ReplicaSet, Node, Job controllers) that move actual state toward desired state.</li>
          <li><C>cloud-controller-manager</C>: on cloud clusters, integrates with the provider for nodes, routes and LoadBalancer Services.</li>
          <li>On every node: <C>kubelet</C> runs pods through the container runtime (containerd or CRI-O), and <C>kube-proxy</C> or an eBPF CNI programs Service routing.</li>
        </UL>
        <H3>2. What happens when you run kubectl apply on a Deployment?</H3>
        <P>
          kubectl sends the manifest to the API server, which authenticates, authorises (RBAC), runs admission controllers and
          stores the object in etcd. The Deployment controller creates a ReplicaSet, the ReplicaSet controller creates pods, the
          scheduler binds each pod to a node, and the kubelet on that node pulls the image and starts the containers. The
          components coordinate by watching the API server rather than calling each other. The main exception is the API
          server connecting to the kubelet for <C>kubectl logs</C>, <C>exec</C> and <C>port-forward</C>.
        </P>

        <H2>Workloads</H2>
        <H3>3. How does a rolling update work, and how do you control it?</H3>
        <P>
          The Deployment creates a new ReplicaSet and shifts pods across gradually. <C>maxSurge</C> sets how many extra pods can
          exist during the rollout and <C>maxUnavailable</C> how many can be missing. Readiness probes gate progress, so a broken
          version stalls instead of taking everything down.
        </P>
        <Code>{`kubectl rollout status deployment/api
kubectl rollout history deployment/api
kubectl rollout undo deployment/api --to-revision=3`}</Code>
        <H3>4. When would you use a StatefulSet?</H3>
        <P>
          When pods need a stable identity: predictable names (<C>db-0</C>, <C>db-1</C>), stable DNS through a headless Service,
          ordered start and stop, and a dedicated PersistentVolumeClaim per pod through <C>volumeClaimTemplates</C>. Typical
          uses are databases, Kafka, ZooKeeper and Elasticsearch.
        </P>
        <H3>5. Deployment vs StatefulSet vs DaemonSet?</H3>
        <P>
          A Deployment runs interchangeable replicas for stateless apps. A StatefulSet gives each replica a stable name and its
          own volume. A DaemonSet runs one pod on every node (or every matching node), which suits log collectors, monitoring
          agents and CNI plugins. Configuration reaches pods through ConfigMaps and Secrets, mounted as files or injected as
          environment variables; mounted files update in place, environment variables only change when the pod restarts.
        </P>
        <H3>6. Explain liveness, readiness and startup probes.</H3>
        <P>
          Readiness decides whether a pod receives Service traffic; failing it removes the pod from endpoints without a
          restart. Liveness decides whether the container is stuck; failing it restarts the container. A startup probe holds off
          the other two until a slow-starting app is up. A common mistake is pointing liveness at a check that depends on the
          database, so a database blip restarts every pod at once.
        </P>
        <H3>7. Requests, limits and QoS classes?</H3>
        <P>
          Requests are what the scheduler reserves when placing a pod. Limits cap usage: going over the CPU limit throttles the
          container, going over the memory limit gets it OOMKilled. Kubernetes derives a QoS class from these: Guaranteed
          (requests equal limits for every container), Burstable (some requests set) and BestEffort (none set). Under node
          memory pressure, BestEffort pods are evicted first. Namespaces can enforce defaults and caps with LimitRange and
          ResourceQuota.
        </P>
        <H3>8. Job vs CronJob, and what are the gotchas?</H3>
        <P>
          A Job runs pods until a set number complete successfully. A CronJob creates Jobs on a schedule. Watch{' '}
          <C>backoffLimit</C> for retries, <C>activeDeadlineSeconds</C> to kill runaway jobs, <C>concurrencyPolicy: Forbid</C> to
          stop overlapping runs, and history limits so finished pods do not pile up.
        </P>

        <H3>9. What are sidecar and init containers used for?</H3>
        <P>
          Init containers run to completion, in order, before the app containers start: waiting for a dependency, running a
          migration or fetching config. Sidecars run alongside the app for the pod's whole life: a log shipper, a service mesh
          proxy or a secrets agent. Native sidecars (beta and on by default in v1.29, stable in v1.33) are declared as init
          containers with{' '}
          <C>restartPolicy: Always</C>, which start before the app and shut down after it. That fixes the old problem of Jobs
          never completing because a proxy sidecar kept running.
        </P>
        <H2>Networking</H2>
        <H3>10. Explain the Service types.</H3>
        <P>
          ClusterIP gives a stable internal virtual IP and DNS name. NodePort opens the same port on every node. LoadBalancer
          asks the cloud provider for an external load balancer. ExternalName returns a CNAME. A headless Service (
          <C>clusterIP: None</C>) returns pod IPs directly, which StatefulSets rely on.
        </P>
        <H3>11. Ingress vs Gateway API?</H3>
        <P>
          Ingress defines HTTP routing rules that an ingress controller (for example Traefik, HAProxy, F5 NGINX Ingress Controller or the AWS Load Balancer Controller)
          implements. Gateway API is the newer, more expressive model that splits responsibilities: platform teams own{' '}
          <C>Gateway</C> objects, app teams own <C>HTTPRoute</C> objects. It supports header matching, traffic splitting and
          more protocols without controller-specific annotations. Know that the community ingress-nginx controller was{' '}
          <X href="https://kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/">retired</X> in March 2026 and no longer
          receives releases or security fixes, so clusters still running it should migrate now, to Gateway API or another
          maintained controller. Interviewers increasingly ask how you would plan that migration.
        </P>
        <H3>12. How do NetworkPolicies work?</H3>
        <P>
          By default every pod can reach every other pod. Once a NetworkPolicy selects a pod, only traffic the policy allows is
          permitted in the direction it covers. Policies only take effect if the CNI enforces them (Calico and Cilium do). A
          common pattern is a default-deny policy per namespace and then explicit allows.
        </P>
        <Code>{`apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny-ingress
  namespace: payments
spec:
  podSelector: {}
  policyTypes: ["Ingress"]`}</Code>

        <H2>Storage</H2>
        <H3>13. PV, PVC and StorageClass: how do they fit together?</H3>
        <P>
          A PersistentVolumeClaim is the request ("10Gi, ReadWriteOnce"). A StorageClass describes how to provision it (EBS gp3,
          Azure Disk, Ceph). With dynamic provisioning the CSI driver creates a PersistentVolume and binds it to the claim. Know
          the access modes and the reclaim policy: <C>Delete</C> removes the disk with the claim, <C>Retain</C> keeps it.
        </P>

        <H2>Scheduling and scaling</H2>
        <H3>14. Taints and tolerations vs node affinity?</H3>
        <P>
          Taints repel: a node with a taint only accepts pods that tolerate it. Affinity attracts: it tells a pod which nodes it
          prefers or requires. To dedicate GPU nodes to ML workloads you need both: a taint so other pods stay off, and affinity
          so ML pods land there.
        </P>
        <H3>15. What is a PodDisruptionBudget?</H3>
        <P>
          It limits how many pods of an application can be down during voluntary disruptions such as node drains and cluster
          upgrades. Without one, draining nodes can take every replica down at once. Too strict a PDB (for example{' '}
          <C>minAvailable</C> equal to the replica count) blocks drains forever.
        </P>
        <H3>16. HPA vs Cluster Autoscaler vs Karpenter?</H3>
        <P>
          The Horizontal Pod Autoscaler changes replica counts from metrics such as CPU or custom metrics. When new pods cannot
          be scheduled, the Cluster Autoscaler adds nodes from predefined node groups. Karpenter does the same job by choosing
          instance types per pending workload, which is often faster and cheaper. HPA on CPU only works if pods have CPU
          requests set.
        </P>

        <H2>Security</H2>
        <H3>17. How does RBAC work?</H3>
        <P>
          A Role (namespaced) or ClusterRole lists verbs on resources. A RoleBinding or ClusterRoleBinding grants it to users,
          groups or ServiceAccounts. Test permissions with:
        </P>
        <Code>{`kubectl auth can-i delete pods -n payments --as=system:serviceaccount:payments:deployer`}</Code>
        <H3>18. How should a pod get cloud credentials?</H3>
        <P>
          Through workload identity, not static keys in Secrets: IRSA or EKS Pod Identity on AWS, Workload Identity on AKS and
          GKE. The pod's ServiceAccount maps to a cloud role and receives short-lived tokens. Also mention Pod Security Standards
          (restricted profile), running as non-root and read-only root filesystems.
        </P>

        <H3>19. Are Kubernetes Secrets actually secret?</H3>
        <P>
          Not by default. Secret values are only base64-encoded, and anyone with <C>get</C> on Secrets in a namespace can read
          them. Protect them with tight RBAC, encryption at rest for etcd (a KMS provider on managed clusters), and ideally an
          external store synced in with the External Secrets Operator or the Secrets Store CSI driver. ConfigMaps are for
          non-sensitive settings only.
        </P>
        <H2>Troubleshooting</H2>
        <H3>20. A pod is stuck in Pending. What do you check?</H3>
        <P>
          <C>kubectl describe pod</C> and read the events. The usual reasons: insufficient CPU or memory for the requests, a
          taint with no matching toleration, an affinity rule nothing satisfies, or an unbound PVC (often a zone mismatch
          between the volume and available nodes).
        </P>
        <H3>21. A pod is in CrashLoopBackOff or shows OOMKilled. What do you do?</H3>
        <P>
          CrashLoopBackOff means the container keeps exiting and Kubernetes waits longer between restarts. Read{' '}
          <C>kubectl logs POD --previous</C> for the last crash and <C>kubectl describe pod</C> for the exit code and reason.
          Exit code 137 with reason <C>OOMKilled</C> means the container passed its memory limit: raise the limit or fix the
          memory use. Other common causes are a missing ConfigMap or Secret, a bad command, and a liveness probe that fails
          too early.
        </P>
        <Code>{`kubectl logs api-7d9f8 --previous
kubectl describe pod api-7d9f8 | grep -A5 "Last State"
kubectl get events -n payments --sort-by=.lastTimestamp`}</Code>
        <H3>22. ImagePullBackOff?</H3>
        <P>
          Wrong image name or tag, a private registry without <C>imagePullSecrets</C> or node IAM permissions, registry rate
          limits, or an architecture mismatch (an amd64-only image on ARM nodes). The event message usually says which.
        </P>
        <H3>23. A node shows NotReady. Where do you start?</H3>
        <P>
          Describe the node for conditions such as MemoryPressure or DiskPressure, then check the kubelet and container runtime
          on the node (<C>journalctl -u kubelet</C>), disk space, and whether the CNI pods on that node are healthy. Cordon and
          drain it if workloads are affected. Our{' '}
          <A to="/blog/kubernetes-production-troubleshooting">Kubernetes production troubleshooting guide</A> walks through
          more of these cases.
        </P>
        <H3>24. Users see intermittent 502s after a deployment. Why?</H3>
        <P>
          Usually pods receive traffic before they are ready or get killed while still serving. Fix with a real readiness probe,
          a <C>preStop</C> sleep so the load balancer deregisters the pod first, a sensible{' '}
          <C>terminationGracePeriodSeconds</C>, and an app that handles SIGTERM by finishing in-flight requests.
        </P>

        <H3>25. How do you upgrade a cluster with minimal risk?</H3>
        <P>
          Read the release notes for removed APIs and check your manifests and Helm charts for them first. Upgrade the control
          plane one minor version at a time, then add-ons (CNI, CoreDNS, kube-proxy), then node groups by creating new nodes and
          draining old ones. PodDisruptionBudgets and multiple replicas keep apps up during the drain. Try it in a staging
          cluster first, and take an etcd snapshot beforehand on self-managed clusters.
        </P>
        <Code>{`ETCDCTL_API=3 etcdctl snapshot save /backup/etcd-snap.db \\
  --endpoints=https://127.0.0.1:2379 \\
  --cacert=/etc/kubernetes/pki/etcd/ca.crt \\
  --cert=/etc/kubernetes/pki/etcd/server.crt \\
  --key=/etc/kubernetes/pki/etcd/server.key`}</Code>
        <H2>How to prepare for a Kubernetes interview</H2>
        <UL>
          <li>Run a local cluster (kind or minikube) and break it on purpose: wrong image tag, missing ConfigMap, impossible resource requests. Fix each from events and logs.</li>
          <li>Get fast with kubectl. Many interviews include a live terminal task, and the <A to="/cka-certification-training">CKA certification</A> is entirely hands-on.</li>
          <li>Prepare one story about a production issue you fixed, with the commands you ran.</li>
          <li>Expect Kubernetes rounds to drift into CI/CD and GitOps (Helm, Argo CD or Flux), so be ready to explain how an image gets from a commit to the cluster. Our <A to="/blog/docker-interview-questions">Docker</A>, <A to="/blog/linux-interview-questions">Linux</A> and <A to="/blog/devops-interview-questions-2026">DevOps interview questions</A> cover the neighbouring topics.</li>
        </UL>
        <P>
          Our <A to="/kubernetes-training">Kubernetes training</A> covers these topics with labs. For practice under pressure,
          book a <A to="/devops-mock-interview">DevOps mock interview</A> focused on Kubernetes. If you already run clusters at
          work and need help with a specific task, see <A to="/kubernetes-job-support">Kubernetes job support</A>.
        </P>
      </>
    ),
  },

  // ---------------------------------------------------------------- Terraform
  {
    slug: 'terraform-interview-questions',
    title: 'Terraform Interview Questions and Answers (2026)',
    description:
      'Terraform interview questions with practical answers: state, backends, count vs for_each, modules, import, lifecycle rules, CI workflows and real scenarios.',
    category: 'Interview Prep',
    date: '2026-11-28',
    updated: '2026-12-08',
    readTime: '10 min read',
    tags: ['Terraform', 'IaC', 'Interview'],
    image: '/blog/terraform-interview-questions.jpg',
    related: { label: 'Explore Terraform training', path: '/terraform-training' },
    sources: [
      { label: 'Terraform docs: S3 backend', url: 'https://developer.hashicorp.com/terraform/language/backend/s3' },
      { label: 'Terraform docs: ephemeral values', url: 'https://developer.hashicorp.com/terraform/language/manage-sensitive-data/ephemeral' },
      { label: 'Terraform docs: write-only arguments', url: 'https://developer.hashicorp.com/terraform/language/manage-sensitive-data/write-only' },
      { label: 'Terraform docs: tests', url: 'https://developer.hashicorp.com/terraform/language/tests' },
      { label: 'OpenTofu documentation', url: 'https://opentofu.org/docs/intro/' },
    ],
    body: () => (
      <>
        <P>
          Terraform interview questions test whether you have used it in a team, not just on a laptop. Expect questions on
          state, refactoring without destroying resources, and how changes get from a pull request to production. Below are the
          questions we hear most, with answers you can adapt to your own experience.
        </P>

        <H2>Core concepts</H2>
        <H3>1. What does Terraform state do?</H3>
        <P>
          State maps the resources in your code to real objects in the cloud (resource addresses to IDs) and stores their last
          known attributes. Terraform uses it to work out what to create, change or destroy. It can also contain secrets in plain
          text, so it must be stored remotely, encrypted and access-controlled.
        </P>
        <H3>2. What happens during plan and apply?</H3>
        <P>
          <C>plan</C> refreshes state against the real infrastructure, compares it with the configuration and shows the
          proposed changes. <C>apply</C> executes a plan. In CI, save the plan to a file and apply exactly that file so what was
          reviewed is what runs.
        </P>
        <Code>{`terraform init
terraform plan -out=tfplan
terraform show -no-color tfplan   # post this to the pull request
terraform apply tfplan`}</Code>
        <H3>3. What is the dependency lock file?</H3>
        <P>
          <C>.terraform.lock.hcl</C> records the exact provider versions and checksums selected by <C>init</C>. Commit it so
          every machine and pipeline uses the same provider build. Upgrade deliberately with <C>terraform init -upgrade</C>.
        </P>

        <H2>State and backends</H2>
        <H3>4. How do you set up remote state for a team?</H3>
        <P>
          Use a remote backend with locking: S3, Azure Storage with blob leases, GCS, or HCP Terraform. On S3, set{' '}
          <C>use_lockfile = true</C> (Terraform 1.10 and later) to lock with a file in the bucket; the older DynamoDB lock table
          is deprecated. Enable versioning on the bucket so you can recover a corrupted state, and split state per environment
          and per component to keep the blast radius small.
        </P>
        <Code>{`terraform {
  backend "s3" {
    bucket       = "acme-tf-state"
    key          = "prod/network/terraform.tfstate"
    region       = "eu-west-1"
    encrypt      = true
    use_lockfile = true
  }
}`}</Code>
        <H3>5. A state lock is stuck. What do you do?</H3>
        <P>
          First confirm no run is still active (check CI). Only then release it with <C>terraform force-unlock LOCK_ID</C>.
          Forcing the unlock while another apply is running can corrupt state. Our post on{' '}
          <A to="/blog/terraform-state-lock-errors">Terraform state lock errors</A> covers the common causes.
        </P>
        <H3>6. How do you rename or move a resource without destroying it?</H3>
        <P>
          Use a <C>moved</C> block in code so the change is reviewed and applies everywhere. The older way is{' '}
          <C>terraform state mv</C>, which changes state immediately and is easy to forget in other environments.
        </P>
        <Code>{`moved {
  from = aws_instance.web
  to   = module.web.aws_instance.this
}`}</Code>
        <H3>7. How do you bring existing infrastructure under Terraform?</H3>
        <P>
          Write an <C>import</C> block with the resource address and cloud ID, run plan, and fix the configuration until the plan
          shows no changes. <C>terraform plan -generate-config-out=generated.tf</C> can draft the configuration for you, but
          review it before committing.
        </P>

        <H2>Language features</H2>
        <H3>8. count vs for_each?</H3>
        <P>
          <C>count</C> creates a list indexed by number. Removing an item from the middle shifts indexes, so Terraform plans
          changes, often replacements, for every instance after it. <C>for_each</C> takes a map or set and keys each instance by a stable string, so
          removing one item only affects that one. Use <C>count</C> mainly for on/off toggles (<C>count = var.enabled ? 1 : 0</C>).
        </P>
        <Code>{`resource "aws_s3_bucket" "this" {
  for_each = toset(["logs", "artifacts", "backups"])
  bucket   = "acme-dev-\${each.key}"
}

# Instances are addressed as aws_s3_bucket.this["logs"], not aws_s3_bucket.this[0]`}</Code>
        <H3>9. Variables vs locals vs outputs?</H3>
        <P>
          Variables are inputs set by the caller. Locals are computed values inside a module, useful for naming conventions and
          common tags. Outputs expose values to the calling module or to <C>terraform output</C>. Mark sensitive outputs with{' '}
          <C>sensitive = true</C>, keeping in mind this only hides them in CLI output, not in state.
        </P>
        <H3>10. Which lifecycle arguments have you used?</H3>
        <UL>
          <li><C>create_before_destroy</C>: build the replacement first, for example for launch templates or certificates.</li>
          <li><C>prevent_destroy</C>: block accidental deletion of databases and state buckets.</li>
          <li><C>ignore_changes</C>: ignore attributes changed outside Terraform, such as an ASG's desired capacity managed by autoscaling.</li>
          <li><C>replace_triggered_by</C>: force replacement when a related resource changes.</li>
        </UL>
        <H3>11. How do you force Terraform to recreate one resource?</H3>
        <P>
          Use <C>terraform apply -replace=ADDRESS</C>, for example to rebuild a broken instance. It shows the replacement in the
          plan so it can be reviewed. The older <C>terraform taint</C> command is deprecated because it changed state before
          anyone saw a plan.
        </P>
        <H3>12. How do you validate inputs and catch bad values early?</H3>
        <P>
          Add <C>validation</C> blocks to variables (allowed environments, CIDR format, name length), and use{' '}
          <C>precondition</C> and <C>postcondition</C> blocks inside <C>lifecycle</C> to check assumptions about data sources
          or resources. Errors then appear at plan time with a clear message instead of as a cryptic API failure halfway
          through an apply.
        </P>
        <H3>13. What are check blocks, and how do you test Terraform code?</H3>
        <P>
          A <C>check</C> block runs assertions after plan and apply and reports failures as warnings without blocking the run,
          which suits health checks such as "the endpoint returns 200". For real tests, <C>terraform test</C> (1.6 and later)
          runs <C>.tftest.hcl</C> files that plan or apply a module, assert on the results and destroy what they created.
          Mock providers let you run plan-only tests without cloud credentials.
        </P>
        <H3>14. When do you need depends_on?</H3>
        <P>
          Rarely. Terraform infers dependencies from references. Use <C>depends_on</C> only for hidden dependencies, such as an
          IAM policy that must exist before a Lambda function can work even though no attribute links them.
        </P>

        <H3>15. What are data sources used for?</H3>
        <P>
          A data source reads something Terraform does not manage in this configuration: the latest AMI, an existing VPC, a
          secret, or the current account ID. It lets one stack consume another team's resources without importing them. For
          outputs of another Terraform stack, <C>terraform_remote_state</C> works, but many teams prefer publishing values to
          SSM Parameter Store or similar so stacks are less tightly coupled.
        </P>
        <Code>{`data "aws_caller_identity" "current" {}

data "aws_vpc" "shared" {
  tags = { Name = "shared-services" }
}`}</Code>
        <H3>16. How do you deploy to several regions or accounts from one configuration?</H3>
        <P>
          Declare extra provider configurations with an <C>alias</C> and pass them to resources or modules explicitly. Pin
          provider and Terraform versions with constraints such as <C>~&gt; 5.0</C>, which allows 5.x updates but not 6.0.
        </P>
        <Code>{`provider "aws" {
  region = "eu-west-1"
}

provider "aws" {
  alias  = "us"
  region = "us-east-1"
}

module "cdn_cert" {
  source    = "./modules/acm"
  providers = { aws = aws.us }
}`}</Code>
        <H2>Modules and structure</H2>
        <H3>17. How do you design a good module?</H3>
        <P>
          One clear purpose (a VPC, an EKS cluster), a small set of well-named inputs with types and validation, useful outputs
          and sensible defaults. Pin module versions with a Git tag or registry version. Avoid wrapping a single resource in a
          module, and avoid deep nesting that makes plans hard to read.
        </P>
        <H3>18. Workspaces or separate directories for environments?</H3>
        <P>
          CLI workspaces share one configuration and backend, which suits identical short-lived copies. HCP Terraform
          workspaces are different: each has its own state, variables, permissions and run history, closer to a separate
          root module. Most teams prefer a
          directory (or a separate root module and state) per environment, because prod often differs from dev and separate
          backends allow separate permissions. Tools like Terragrunt help reduce duplication in that layout.
        </P>

        <H2>Workflow and security</H2>
        <H3>19. What does a Terraform CI/CD pipeline look like?</H3>
        <OL>
          <li>On pull request: <C>fmt -check</C>, <C>validate</C>, tflint, a security scanner such as Checkov or Trivy, then plan, with the plan posted to the PR.</li>
          <li>Policy checks with OPA/Conftest or Sentinel, for example "no public S3 buckets".</li>
          <li>On merge: apply the reviewed plan, with a manual approval for production.</li>
          <li>Cloud credentials through OIDC federation, not stored access keys.</li>
        </OL>
        <H3>20. How do you handle secrets?</H3>
        <P>
          Do not hardcode them or commit tfvars files containing them. Read them from a secrets manager through a data source, or
          let the service generate them (for example RDS managing the master password in Secrets Manager). On Terraform 1.10
          and later, ephemeral resources and values are never written to state or plan files, and from 1.11 write-only
          arguments (such as <C>password_wo</C> on supported resources) pass secrets to a provider without storing them.
          Anything else can still land in state, so restrict and encrypt the backend.
        </P>
        <H3>21. Someone changed a resource in the console. What now?</H3>
        <P>
          That is drift. Run <C>terraform plan -refresh-only</C> to see what changed. Either update the code to match and accept
          it into state, or apply to revert it. Prevent repeats with scheduled drift-detection plans and limited console write
          access.
        </P>
        <H3>22. How do you stop managing a resource without destroying it?</H3>
        <P>
          Use a <C>removed</C> block (Terraform 1.7 and later) with <C>lifecycle {'{'} destroy = false {'}'}</C>, then delete the
          resource block. The change goes through plan and review like any other. The older <C>terraform state rm</C> does the
          same thing immediately on one machine, with no review.
        </P>
        <Code>{`removed {
  from = aws_s3_bucket.legacy_logs

  lifecycle {
    destroy = false
  }
}`}</Code>
        <H3>23. What is OpenTofu?</H3>
        <P>
          A community fork of Terraform under the Linux Foundation. In August 2023 HashiCorp moved Terraform from the Mozilla
          Public License 2.0 to the Business Source License 1.1; OpenTofu forked the last MPL version and stays MPL 2.0. It
          joined the CNCF in 2025. It remains largely compatible with Terraform configurations, and has added features of its
          own such as native state encryption. HashiCorp itself is now part of IBM. Interviewers ask this to check you follow
          the ecosystem; a short neutral answer is enough.
        </P>

        <H3>24. Terraform vs Ansible: when do you use which?</H3>
        <P>
          Terraform is declarative provisioning: it creates and tracks cloud resources such as networks, clusters and
          databases, and keeps state so it can compute changes and destroy what it built. Ansible is mainly configuration
          management and orchestration: it connects to servers over SSH or WinRM and runs ordered tasks such as installing
          packages or editing config files, without a state file. Many teams use both: Terraform builds the VMs, Ansible
          configures them. With containers and managed services, the Ansible part often shrinks to image builds. See our{' '}
          <A to="/blog/ansible-interview-questions">Ansible interview questions</A> for that side.
        </P>
        <H3>25. How do you upgrade a provider to a new major version safely?</H3>
        <P>
          Read the provider's upgrade guide, because major versions remove or rename arguments. Bump the version constraint in
          one root module, run <C>terraform init -upgrade</C>, fix deprecation warnings and run plan in a non-production
          environment. The goal is a plan with no unexpected replacements. Then roll the change through the other stacks one
          at a time.
        </P>
        <H2>How to prepare for a Terraform interview</H2>
        <UL>
          <li>Build a small repo with a VPC module, two environments and remote state. Be ready to explain every file.</li>
          <li>Practise refactoring: convert a <C>count</C> resource to <C>for_each</C> using <C>moved</C> blocks and get a clean plan.</li>
          <li>Read real plan output carefully. Knowing "forces replacement" when you see it is a common test.</li>
          <li>If you want a certificate as well, see our <A to="/terraform-associate-certification">Terraform Associate certification</A> guidance and check the official exam page for the current version.</li>
        </UL>
        <P>
          Our <A to="/terraform-training">Terraform training</A> goes through these topics with hands-on labs. To rehearse
          answers out loud, book a <A to="/devops-mock-interview">DevOps mock interview</A>. If you work with Terraform daily and
          want an engineer alongside you on a hard change, look at <A to="/terraform-job-support">Terraform job support</A>, or{' '}
          <A to="/cloud-job-support">cloud job support</A> when the change spans more than one provider.
          Cloud-specific rounds often follow, so our <A to="/blog/aws-interview-questions">AWS</A> and{' '}
          <A to="/blog/azure-interview-questions">Azure interview questions</A> are worth a read too.
        </P>
      </>
    ),
  },

  // ---------------------------------------------------------------- Azure
  {
    slug: 'azure-interview-questions',
    title: 'Azure Interview Questions and Answers for 2026',
    seoTitle: 'Azure Interview Questions and Answers: 40 for 2026',
    description:
      '40 Azure interview questions with answers for freshers and experienced engineers: Azure AD (Entra ID), RBAC, networking, AKS, Bicep, cost and outage scenarios.',
    category: 'Interview Prep',
    date: '2026-11-24',
    updated: '2026-12-13',
    readTime: '13 min read',
    tags: ['Azure', 'Interview', 'Cloud'],
    image: '/blog/azure-interview-questions.jpg',
    related: { label: 'Explore Azure training', path: '/azure-training' },
    sources: [
      { label: 'Microsoft Entra: workload identity federation', url: 'https://learn.microsoft.com/en-us/entra/workload-id/workload-identity-federation' },
      { label: 'Microsoft Entra Cloud Sync overview', url: 'https://learn.microsoft.com/en-us/entra/identity/hybrid/cloud-sync/what-is-cloud-sync' },
      { label: 'Azure RBAC roles vs Entra ID roles', url: 'https://learn.microsoft.com/en-us/azure/role-based-access-control/rbac-and-directory-admin-roles' },
      { label: 'Azure virtual network peering', url: 'https://learn.microsoft.com/en-us/azure/virtual-network/virtual-network-peering-overview' },
      { label: 'AKS: Microsoft Entra Workload ID', url: 'https://learn.microsoft.com/en-us/azure/aks/workload-identity-overview' },
    ],
    body: () => (
      <>
        <P>
          These 40 Azure interview questions and answers cover cloud engineer, administrator and DevOps roles, which focus on
          identity, governance and networking far more than candidates expect. Many companies run Azure because of Microsoft 365 and Entra ID, so how
          access is controlled matters as much as which compute service you pick. Here are the questions that come up most,
          grouped by topic, followed by Azure AD (Entra ID) questions, separate sets for freshers and experienced
          engineers, and a scenario round.
        </P>

        <H2>Identity and access</H2>
        <H3>1. What is Microsoft Entra ID, and how is it different from Active Directory?</H3>
        <P>
          Entra ID (formerly Azure AD) is Microsoft's cloud identity service: users, groups, app registrations, single sign-on,
          conditional access and MFA. On-premises Active Directory Domain Services uses Kerberos, LDAP, OUs and Group Policy.
          In hybrid setups they are connected through Microsoft Entra Connect Sync or the lighter Entra Cloud Sync, but they
          are not the same product.
        </P>
        <H3>2. Azure RBAC roles vs Entra ID roles?</H3>
        <P>
          Azure RBAC controls access to Azure resources (Owner, Contributor, Reader, plus resource-specific roles), assigned at
          management group, subscription, resource group or resource scope. Entra ID roles control the directory itself (Global
          Administrator, User Administrator). A user can be Owner of a subscription without any directory admin rights.
        </P>
        <H3>3. Managed identity vs service principal?</H3>
        <P>
          Both are identities for applications. A service principal you create yourself needs a credential: a secret, a
          certificate or a federated credential. With secrets and certificates you must handle rotation; federated
          credentials (workload identity federation) trust tokens from an external issuer such as GitHub Actions and store
          no secret. A managed identity is a service principal that Azure manages for you, with no credentials to handle.
          System-assigned identities live and die with one resource; user-assigned identities are standalone and can be shared
          across resources.
        </P>
        <Code>{`az webapp identity assign -g rg-app -n app-orders
az role assignment create \\
  --assignee <principal-id> \\
  --role "Key Vault Secrets User" \\
  --scope /subscriptions/<sub>/resourceGroups/rg-app/providers/Microsoft.KeyVault/vaults/kv-orders`}</Code>

        <H2>Governance</H2>
        <H3>4. Explain the resource hierarchy.</H3>
        <P>
          Management groups contain subscriptions, subscriptions contain resource groups, and resource groups contain
          resources. RBAC assignments and policies set higher up are inherited below. A common design uses separate subscriptions
          for production and non-production under management groups that carry the guardrails.
        </P>
        <H3>5. Azure Policy vs RBAC?</H3>
        <P>
          RBAC controls who can act. Policy controls what the resulting resources may look like, whoever creates them. Policy
          can deny (no public IPs, only approved regions), audit, append or modify (add tags), and deploy-if-not-exists (turn on
          diagnostic settings). Initiatives group several policies together.
        </P>
        <H3>6. What are resource locks?</H3>
        <P>
          <C>CanNotDelete</C> allows changes but blocks deletion; <C>ReadOnly</C> blocks both. Locks apply even to Owners. Be
          careful with ReadOnly: it can break operations that look like reads but are POST calls, such as listing storage
          account keys.
        </P>

        <H2>Networking</H2>
        <H3>7. NSG vs Azure Firewall?</H3>
        <P>
          Network Security Groups are stateful layer 3/4 allow/deny rules on subnets or NICs, free and distributed. Azure
          Firewall is a managed, centralised firewall with FQDN filtering, threat intelligence and (in Premium) TLS inspection,
          usually placed in a hub VNet with user-defined routes sending traffic through it.
        </P>
        <H3>8. Service endpoint vs private endpoint?</H3>
        <P>
          A service endpoint keeps traffic to a PaaS service on the Azure backbone and lets the service restrict access to your
          subnet, but the service still has a public IP. A private endpoint gives the service a private IP inside your VNet and
          can have public access turned off completely. Private endpoints need DNS: a private DNS zone such as{' '}
          <C>privatelink.blob.core.windows.net</C> linked to the VNet. Broken DNS is the classic private endpoint problem.
        </P>
        <H3>9. Load Balancer, Application Gateway, Front Door or Traffic Manager?</H3>
        <UL>
          <li>Azure Load Balancer: regional, layer 4, TCP/UDP.</li>
          <li>Application Gateway: regional, layer 7, path routing, TLS termination, optional WAF.</li>
          <li>Front Door: global layer 7 entry point with CDN, WAF and fast failover between regions.</li>
          <li>Traffic Manager: global DNS-based routing; clients connect directly to the endpoint it returns.</li>
        </UL>
        <H3>10. How does hub-and-spoke networking work?</H3>
        <P>
          A hub VNet holds shared services (firewall, VPN or ExpressRoute gateway, Bastion). Spoke VNets for each workload peer
          with the hub. Peering is not transitive, so spoke-to-spoke traffic routes through the hub firewall with UDRs, or you
          use Azure Virtual WAN to manage it.
        </P>

        <H3>11. VNet peering vs VPN gateway vs ExpressRoute?</H3>
        <P>
          VNet peering connects two Azure VNets over the Microsoft backbone with low latency; it works across regions but is
          not transitive. A VPN gateway connects a VNet to on-premises (or another network) over encrypted tunnels across the
          internet. ExpressRoute is a private circuit through a connectivity provider, with more predictable latency and
          bandwidth, used when on-premises traffic is heavy or regulated. Many enterprises use ExpressRoute with a VPN as backup.
        </P>
        <H3>12. How do admins reach VMs that have no public IP?</H3>
        <P>
          Azure Bastion provides RDP and SSH through the portal or native client over TLS, without exposing ports 3389 or 22 to
          the internet. Alternatives are a VPN or ExpressRoute connection into the VNet. Combine it with just-in-time VM access
          in Defender for Cloud and Entra ID login for Linux and Windows VMs so access is time-limited and audited.
        </P>
        <H2>Compute and storage</H2>
        <H3>13. App Service, AKS, Container Apps or Functions?</H3>
        <P>
          App Service for standard web apps and APIs with little ops effort. Functions for event-driven code with
          consumption-based scaling. Container Apps for containerised microservices that need scale-to-zero and Dapr or KEDA
          without managing Kubernetes. AKS when you need full Kubernetes control, custom networking or many teams on one
          platform. Justify your choice by team skills and operational cost, not only features.
        </P>
        <H3>14. What should you know about AKS?</H3>
        <P>
          Node pools: a system pool for cluster add-ons and user pools for workloads, each with its own VM size and
          autoscaling. Networking: Azure CNI (with overlay mode to save VNet address space) is the usual choice. Identity:
          Microsoft Entra Workload ID lets pods use a managed identity through a federated credential instead of stored
          secrets. Our <A to="/blog/kubernetes-interview-questions">Kubernetes interview questions</A> cover the platform itself.
        </P>
        <H3>15. Availability sets vs availability zones?</H3>
        <P>
          Availability sets spread VMs across fault and update domains within one datacenter. Availability zones place VMs in
          physically separate datacenters within a region, protecting against a full datacenter failure. Zones are the
          preferred choice where the region supports them. For identical VMs that grow and shrink with load, use a Virtual
          Machine Scale Set spread across zones, with autoscale rules on CPU, queue length or a schedule.
        </P>
        <H3>16. Which storage redundancy options exist?</H3>
        <P>
          LRS (copies within one datacenter), ZRS (across zones in the region), GRS (LRS plus async copy to the paired region),
          GZRS (ZRS plus async copy to the paired region), and read-access variants RA-GRS and RA-GZRS. Blob access tiers (hot,
          cool, cold, archive) are a separate decision about cost versus access frequency.
        </P>
        <H3>17. Azure SQL Database vs SQL Managed Instance?</H3>
        <P>
          SQL Database is a managed single database or elastic pool, best for new cloud apps. Managed Instance offers near-full
          SQL Server compatibility (SQL Agent, cross-database queries, CLR), so it suits lift-and-shift of existing SQL Server
          workloads.
        </P>

        <H3>18. How would you design an application to survive a region outage?</H3>
        <P>
          Deploy the app in two regions behind Front Door, replicate data with geo-replication or failover groups for Azure SQL
          and GZRS or object replication for storage, and keep infrastructure in code so the second region matches the first.
          Decide between active-active and active-passive from the RPO and RTO the business accepts, and run a failover test,
          because an untested plan usually fails on DNS, secrets or firewall rules.
        </P>
        <H2>DevOps and monitoring</H2>
        <H3>19. How do Azure DevOps pipelines authenticate to Azure?</H3>
        <P>
          Through a service connection. Prefer workload identity federation, which uses OIDC tokens instead of a stored client
          secret, the same model GitHub Actions uses with <C>azure/login</C>. Scope the identity to the resource groups it needs.
        </P>
        <H3>20. How do you investigate an issue with Azure Monitor?</H3>
        <P>
          Send diagnostic settings and Application Insights data to a Log Analytics workspace, then query with KQL. Interviewers
          like seeing that you can write a basic query:
        </P>
        <Code>{`AppRequests
| where TimeGenerated > ago(1h)
| summarize failures = countif(Success == false), total = count() by bin(TimeGenerated, 5m)
| extend failureRate = round(100.0 * failures / total, 2)
| order by TimeGenerated desc`}</Code>
        <H3>21. How do alerts reach the on-call engineer?</H3>
        <P>
          Azure Monitor alert rules (metric, log search or activity log alerts) fire when a condition is met and call an
          action group. The action group defines who and what is notified: email, SMS, a webhook, an ITSM tool, a Logic App
          or a Function. Reuse a small number of action groups per team so routing changes in one place.
        </P>
        <H3>22. How do you protect secrets in Azure?</H3>
        <P>
          Store them in Key Vault, use the RBAC permission model, grant apps access through managed identities, enable soft
          delete and purge protection, and reach the vault through a private endpoint in production. App Service can reference
          Key Vault secrets directly in app settings.
        </P>

        <H3>23. How do you keep Azure costs under control?</H3>
        <P>
          Set budgets and alerts in Cost Management per subscription or resource group, and enforce tags with Policy so every
          cost has an owner. Then act on the usual items: rightsizing from Azure Advisor, autoscale and shutdown schedules for
          non-production, reservations or savings plans for steady workloads, Spot VMs for interruptible jobs, cheaper storage
          tiers for old data, and deleting orphaned disks and public IPs.
        </P>
        <H3>24. ARM templates, Bicep or Terraform?</H3>
        <P>
          ARM templates are the JSON format Azure Resource Manager deploys. Bicep is a cleaner language that compiles to ARM,
          with support for new resource types and API versions as soon as Azure releases them, and no state file because Azure
          itself is the source of truth. Terraform uses a state file but works across clouds and SaaS providers. Teams that are
          Azure-only often pick Bicep; multi-cloud teams usually standardise on Terraform (see our{' '}
          <A to="/blog/terraform-interview-questions">Terraform interview questions</A>).
        </P>
        <H3>25. A deployment fails with a policy error. How do you diagnose it?</H3>
        <P>
          The error code <C>RequestDisallowedByPolicy</C> names the policy assignment and definition that denied the request.
          Check the assignment's scope and parameters, compare the template with the rule (a missing tag or a disallowed
          region is typical), and fix the template. If the resource genuinely needs an exception, request a policy exemption
          for that scope instead of removing the assignment.
        </P>
        <H2>Azure AD (Entra ID) interview questions</H2>
        <P>
          Many job descriptions still say "Azure AD". The product is now Microsoft Entra ID, and interviewers accept either
          name. These questions come up in administrator, cloud security and IAM interviews.
        </P>
        <H3>26. What is Conditional Access?</H3>
        <P>
          Policies that decide how a sign-in is handled based on signals: who the user is, the app, the device's compliance
          state, the location and the sign-in risk. The result can be allow, block, require MFA, require a compliant or
          hybrid-joined device, or limit the session. It needs Entra ID P1 or higher. A good answer mentions testing new
          policies in report-only mode and keeping two emergency "break-glass" accounts excluded, so a bad policy cannot lock
          everyone out.
        </P>
        <H3>27. What is Privileged Identity Management (PIM)?</H3>
        <P>
          PIM gives just-in-time admin access. Instead of being a permanent Global Administrator or Owner, a user is made{' '}
          <em>eligible</em> and activates the role for a few hours when needed, with MFA, a justification and optional
          approval. Every activation is logged, and access reviews remove eligibility nobody uses. It needs Entra ID P2 or
          Entra ID Governance. Interviewers like hearing that you have zero standing Global Administrators except break-glass
          accounts.
        </P>
        <H3>28. App registration vs enterprise application?</H3>
        <P>
          An app registration is the application's global definition in its home tenant: client ID, redirect URIs, secrets or
          certificates, and the API permissions it asks for. An enterprise application is the service principal, the local
          instance of that app in a tenant, where you assign users, grant consent and set up single sign-on. A multi-tenant
          app has one registration and one service principal in every tenant that uses it.
        </P>
        <H3>29. How does single sign-on work with Entra ID?</H3>
        <P>
          The app trusts Entra ID as its identity provider. For modern apps that is OpenID Connect: the app redirects the user
          to Entra ID, the user signs in once (with Conditional Access applied), and Entra ID returns an ID token and access
          token. Older enterprise apps use SAML, where Entra ID sends a signed assertion. Either way the app never sees the
          password, and disabling the user in Entra ID ends access to every connected app.
        </P>
        <H3>30. B2B guests vs Entra External ID?</H3>
        <P>
          B2B collaboration invites partners into your workforce tenant as guest users, who sign in with their own work or
          personal accounts and get access you control. Entra External ID for customers is a separate tenant type for
          customer-facing apps with sign-up, branding and social logins. It is Microsoft's successor to Azure AD B2C, which
          is no longer sold to new customers.
        </P>

        <H2>Questions for freshers (0 to 2 years)</H2>
        <H3>31. What are regions, availability zones and region pairs?</H3>
        <P>
          A region is a set of datacenters in one geography, such as Central India. Availability zones are physically
          separate datacenters inside one region, each with its own power, cooling and network. Spreading VMs across zones
          protects against a datacenter failure. Many regions are paired with another region in the same geography for
          disaster recovery and staggered platform updates, but some newer regions have no pair, so check before you rely on
          pairing (see question 18).
        </P>
        <H3>32. IaaS vs PaaS vs SaaS, with Azure examples?</H3>
        <UL>
          <li>IaaS: you manage the operating system and everything above it. Azure Virtual Machines.</li>
          <li>PaaS: Azure runs the platform and you deploy code or data. App Service, Azure SQL Database, Functions.</li>
          <li>SaaS: a finished application you use. Microsoft 365.</li>
        </UL>
        <P>
          Follow up with the trade-off: PaaS removes patching work but limits what you can change, which is why lift-and-shift
          migrations often start on VMs and move to PaaS later.
        </P>
        <H3>33. What is a resource group? Can a resource belong to two?</H3>
        <P>
          A resource group is a container for resources that share a lifecycle: deploy them together, give access together,
          delete them together. A resource belongs to exactly one resource group, though you can move it to another. The
          group has a location, but that only sets where its metadata is stored; the resources inside can be in other regions.
        </P>
        <H3>34. How do you create a VM from the Azure CLI?</H3>
        <Code>{`az group create --name rg-demo --location centralindia

az vm create \\
  --resource-group rg-demo \\
  --name vm-web-01 \\
  --image Ubuntu2204 \\
  --size Standard_B2s \\
  --admin-username azureuser \\
  --generate-ssh-keys \\
  --public-ip-address ""`}</Code>
        <P>
          The empty <C>--public-ip-address</C> keeps the VM private, which is the answer interviewers hope for. Reach it
          through Bastion (question 12), and delete the whole resource group when you finish practising so it stops costing
          money.
        </P>

        <H2>Questions for experienced engineers (3+ years)</H2>
        <H3>35. How do you structure Bicep for several environments?</H3>
        <P>
          One main template built from small modules, and one parameter file per environment. Run <C>what-if</C> in the
          pipeline before every deployment so reviewers see exactly what will change.
        </P>
        <Code>{`// main.bicep
param location string = resourceGroup().location
param env string

module storage 'modules/storage.bicep' = {
  name: 'storage-\${env}'
  params: {
    location: location
    env: env
  }
}

// prod.bicepparam
using './main.bicep'
param env = 'prod'

# pipeline step
az deployment group what-if --resource-group rg-app-prod --parameters prod.bicepparam`}</Code>
        <H3>36. What is an Azure landing zone?</H3>
        <P>
          A ready-made environment that new workloads move into, with identity, networking, policy and monitoring already in
          place. Microsoft's Cloud Adoption Framework design uses a management group hierarchy: a platform branch
          (identity, management, connectivity subscriptions with the hub network) and a landing zones branch (corp and online),
          with policies assigned at management group level. New applications get their own subscription from a standard
          process, often called subscription vending, so every team starts with the same guardrails.
        </P>
        <H3>37. How do you secure an AKS cluster?</H3>
        <UL>
          <li>Entra ID integration with Azure RBAC for Kubernetes, and local accounts disabled.</li>
          <li>Workload identity for pods instead of secrets in the cluster (see question 14).</li>
          <li>A private cluster or authorised IP ranges for the API server.</li>
          <li>Network policies so pods can only reach what they need.</li>
          <li>Pull images from Azure Container Registry with the kubelet's managed identity, and scan them.</li>
          <li>Automatic node image and Kubernetes upgrades on a planned schedule, plus Microsoft Defender for Containers.</li>
        </UL>

        <H2>Scenario round</H2>
        <H3>38. A VM cannot reach a storage account through its private endpoint. Where do you look first?</H3>
        <P>
          DNS, almost every time. Resolve the storage name from the VM. If it returns a public IP, the private DNS zone{' '}
          <C>privatelink.blob.core.windows.net</C> is missing, has no record for the account, or is not linked to the VM's
          virtual network. With custom DNS servers, they must forward Azure zones to <C>168.63.129.16</C>. Only after DNS is
          right do you check NSGs and the storage firewall.
        </P>
        <Code>{`nslookup mystorage.blob.core.windows.net
# good: mystorage.privatelink.blob.core.windows.net -> 10.20.1.5
# bad:  a public IP, so traffic never uses the private endpoint`}</Code>
        <H3>39. The monthly bill jumped 40%. How do you investigate?</H3>
        <OL>
          <li>Open Cost analysis, group by service, then by resource, and compare with last month.</li>
          <li>Check the usual causes: Log Analytics ingestion after someone turned on verbose logs, data transfer out, VMs or disks left running after a test, and a SKU changed to premium.</li>
          <li>Use tags to find the owning team and ask what changed.</li>
          <li>Prevent a repeat: budgets with alerts, cost anomaly alerts, and a policy that requires an owner tag.</li>
        </OL>
        <H3>40. An App Service returns 503 right after a deployment. What do you do?</H3>
        <P>
          Restore service first: if you deployed to a staging slot and swapped, swap back. Then find the cause in the log
          stream and deployment logs; a wrong startup command, a missing app setting or a failed dependency at startup are
          common. Check that the health check path still returns 200. Next time, deploy to a slot, let it warm up, and swap
          only when it is healthy.
        </P>
        <Code>{`AppServiceHTTPLogs
| where TimeGenerated > ago(1h)
| summarize requests = count(), errors = countif(ScStatus >= 500) by bin(TimeGenerated, 5m)
| order by TimeGenerated asc`}</Code>

        <H2>How to prepare for an Azure interview</H2>
        <UL>
          <li>Deploy a hub-and-spoke lab with a private endpoint and fix the DNS yourself at least once.</li>
          <li>Practise scoping a role assignment and a policy assignment from the CLI, and explaining why you chose that scope.</li>
          <li>Learn enough KQL to filter, summarise and chart. It shows up in admin and SRE rounds.</li>
          <li>If you are targeting a certificate, see our guidance for <A to="/azure-az-104-certification">AZ-104 (Administrator)</A> and <A to="/azure-az-400-certification">AZ-400 (retiring on 1 February 2027) and its successor AZ-401</A>, and check the official Microsoft exam page for the current skills outline.</li>
        </UL>
        <P>
          Our <A to="/azure-training">Azure training</A> uses labs built around these scenarios. If you already work on Azure
          and need an engineer beside you on a real task, see <A to="/azure-job-support">Azure job support</A> or our broader{' '}
          <A to="/cloud-job-support">cloud job support</A>, and for interview practice book a{' '}
          <A to="/devops-mock-interview">cloud and DevOps mock interview</A>. Preparing for a multi-cloud role? Our{' '}
          <A to="/blog/aws-interview-questions">AWS interview questions</A> cover the AWS equivalents.
        </P>
      </>
    ),
  },

  // ---------------------------------------------------------------- Data engineering
  {
    slug: 'data-engineer-interview-questions',
    title: 'Data Engineer Interview Questions: SQL, Spark, Modeling, Pipelines',
    seoTitle: 'Data Engineer Interview Questions: 22 Answered (2026)',
    description:
      '22 data engineer interview questions with answers: SQL, Spark tuning, Kafka, data modeling, SCDs, CDC, Airflow and data quality, for 2026 interviews.',
    category: 'Interview Prep',
    date: '2026-11-18',
    updated: '2026-12-08',
    readTime: '9 min read',
    tags: ['Data Engineering', 'Spark', 'SQL'],
    image: '/blog/data-engineer-interview-questions.jpg',
    related: { label: 'Book a data engineer mock interview', path: '/data-engineer-mock-interview' },
    sources: [
      { label: 'Apache Spark: performance tuning and AQE', url: 'https://spark.apache.org/docs/latest/sql-performance-tuning.html' },
      { label: 'Apache Airflow: deadline alerts', url: 'https://airflow.apache.org/docs/apache-airflow/stable/howto/deadline-alerts.html' },
      { label: 'Apache Airflow: assets and data-aware scheduling', url: 'https://airflow.apache.org/docs/apache-airflow/stable/authoring-and-scheduling/assets.html' },
      { label: 'Apache Kafka documentation', url: 'https://kafka.apache.org/documentation/' },
      { label: 'Debezium documentation (CDC)', url: 'https://debezium.io/documentation/reference/stable/' },
    ],
    body: () => (
      <>
        <P>
          These 22 data engineer interview questions follow the four rounds most interviews use: SQL, Spark or another processing engine, data modeling,
          and pipeline design. The SQL round is often live coding, so speed matters. The design rounds are about trade-offs:
          late data, reruns, cost and correctness. Here are the questions that appear most often, with answers you can build on.
        </P>

        <H2>SQL for data engineers</H2>
        <P>
          Expect the usual window functions, joins and deduplication; our{' '}
          <A to="/blog/sql-interview-questions">SQL interview questions</A> cover those fundamentals. Data engineering rounds
          then add warehouse-scale problems like the two below.
        </P>
        <H3>1. Find each user's streaks of consecutive active days (gaps and islands).</H3>
        <Code>{`WITH days AS (
  SELECT DISTINCT user_id, activity_date
  FROM user_activity
),
grouped AS (
  SELECT user_id, activity_date,
         activity_date - CAST(ROW_NUMBER() OVER (
           PARTITION BY user_id ORDER BY activity_date
         ) AS INT) AS grp
  FROM days
)
SELECT user_id, MIN(activity_date) AS streak_start,
       MAX(activity_date) AS streak_end, COUNT(*) AS days
FROM grouped
GROUP BY user_id, grp;`}</Code>
        <P>
          Consecutive dates minus a running row number give the same value, so each streak becomes one group. Deduplicate
          first, or repeated dates break the trick. Date arithmetic syntax varies: PostgreSQL subtracts an integer directly,
          other engines need <C>DATEADD</C> or <C>DATE_SUB</C>.
        </P>
        <H3>2. Load only new and changed rows into a target table.</H3>
        <Code>{`MERGE INTO dim_customer AS t
USING (
  SELECT * FROM (
    SELECT *, ROW_NUMBER() OVER (
      PARTITION BY customer_id ORDER BY updated_at DESC
    ) AS rn
    FROM staging_customers
  ) d WHERE rn = 1
) AS s
ON t.customer_id = s.customer_id
WHEN MATCHED AND s.updated_at > t.updated_at THEN
  UPDATE SET name = s.name, email = s.email, updated_at = s.updated_at
WHEN NOT MATCHED THEN
  INSERT (customer_id, name, email, updated_at)
  VALUES (s.customer_id, s.name, s.email, s.updated_at);`}</Code>
        <P>
          The interview points: deduplicate the batch first (MERGE fails or behaves unpredictably when several source rows
          match one target row), guard against older records overwriting newer ones, and keep the job rerunnable.
        </P>
        <H2>Spark</H2>
        <H3>3. Narrow vs wide transformations?</H3>
        <P>
          Narrow transformations (<C>map</C>, <C>filter</C>, <C>select</C>) work within a partition. Wide transformations (
          <C>groupBy</C>, <C>join</C>, <C>distinct</C>, <C>repartition</C>) need a shuffle across the cluster and create a stage
          boundary. Shuffles are where most Spark jobs spend their time.
        </P>
        <H3>4. What does lazy evaluation mean in Spark?</H3>
        <P>
          Transformations only build a logical plan. Nothing runs until an action (<C>count</C>, <C>write</C>, <C>collect</C>).
          This lets the Catalyst optimizer push filters down, prune columns and choose join strategies. Use{' '}
          <C>df.explain()</C> to read the physical plan.
        </P>
        <H3>5. repartition vs coalesce?</H3>
        <P>
          <C>repartition(n)</C> does a full shuffle and can increase or decrease partitions, giving even sizes.{' '}
          <C>coalesce(n)</C> only reduces partitions by merging existing ones without a full shuffle, which is cheaper but can
          leave partitions uneven. Use coalesce before writing to avoid thousands of tiny files. Because coalesce adds no
          shuffle boundary, it can also cut the parallelism of the whole upstream stage; if that stage is heavy, prefer{' '}
          <C>repartition(n)</C> so the computation keeps its parallelism.
        </P>
        <H3>6. How many shuffle partitions should a job use?</H3>
        <P>
          The default for <C>spark.sql.shuffle.partitions</C> is 200, which is too many for small data and too few for very
          large joins. A common target is partitions of roughly 100 to 200 MB. Adaptive Query Execution (on by default since
          Spark 3.2) can coalesce small shuffle partitions at runtime, so you can start with a higher number and let AQE merge them.
        </P>
        <H3>7. How do you handle data skew in a join?</H3>
        <P>
          Spot it in the Spark UI: one task runs far longer than others in the same stage. Fixes: broadcast the small table,
          enable Adaptive Query Execution's skew join handling, filter out null or default keys that pile into one partition, or
          salt the hot key by adding a random suffix and replicating the other side.
        </P>
        <Code>{`from pyspark.sql.functions import broadcast

enriched = orders.join(broadcast(countries), "country_code", "left")`}</Code>
        <H3>8. When do you cache or persist a DataFrame?</H3>
        <P>
          When the same DataFrame is reused by several actions, such as a cleaned dataset that feeds three aggregations. Do not
          cache everything: it uses executor memory and can cause spills. Unpersist when finished.
        </P>

        <H2>Streaming and storage</H2>
        <H3>9. Explain Kafka topics, partitions, consumer groups and offsets.</H3>
        <P>
          A topic is a named log split into partitions. Order is guaranteed only within a partition, so the message key (for
          example an order ID) decides which events stay in order. Consumers in one group share the partitions, with each
          partition read by one consumer at a time, so partition count caps a group's parallelism. Each group commits offsets
          to record its position; committing after processing gives at-least-once delivery, which is why sinks must be
          idempotent.
        </P>
        <H3>10. Avro, Parquet or JSON: which file format where?</H3>
        <P>
          JSON and CSV are easy to read but large, slow to scan and carry no enforced schema. Avro is row-based with an
          embedded schema and well-defined schema evolution, which suits streaming and Kafka messages (often with a schema
          registry). Parquet and ORC are columnar, compress well and let engines skip columns and row groups, which suits
          analytical tables. A typical lake lands raw data as-is and stores curated layers in Parquet under a table format.
        </P>
        <H3>11. What is the medallion architecture?</H3>
        <P>
          Bronze holds raw data as ingested, kept for replay. Silver holds cleaned, deduplicated and conformed data. Gold holds
          business-level aggregates and dimensional models that BI tools read. The value is that each layer can be rebuilt from
          the one below. In cloud warehouses such as Snowflake, BigQuery or Redshift, the same idea applies, and cost control
          comes from partition or clustering keys that let queries prune data, plus auto-suspend and right-sized compute.
        </P>

        <H2>Data modeling</H2>
        <H3>12. Star schema vs snowflake schema?</H3>
        <P>
          A star schema has a central fact table joined to denormalised dimension tables, which means simple, fast queries for
          BI. A snowflake schema normalises dimensions into sub-tables, which saves space but adds joins. Most analytics teams
          prefer star schemas.
        </P>
        <H3>13. What is the grain of a fact table and why does it matter?</H3>
        <P>
          The grain is what one row represents, for example "one order line" or "one customer per day". Declare it before
          adding columns. Mixing grains in one table causes double counting, which is a favourite interview trap.
        </P>
        <H3>14. Explain slowly changing dimensions Type 1 and Type 2.</H3>
        <P>
          Type 1 overwrites the old value, so history is lost. Type 2 closes the current row (sets <C>valid_to</C> and{' '}
          <C>is_current = false</C>) and inserts a new row with a new surrogate key, so facts keep pointing to the version that
          was valid when they happened. In a lakehouse this is usually a <C>MERGE</C> statement.
        </P>

        <H2>Pipelines and design</H2>
        <H3>15. What makes a pipeline idempotent, and why does it matter?</H3>
        <P>
          Running it twice for the same input gives the same result. Retries and backfills then become safe. Techniques:
          overwrite a partition for the run date instead of appending, use MERGE/upsert on a business key, and drive every run by
          a logical date parameter rather than "now".
        </P>
        <H3>16. Full load vs incremental load vs CDC?</H3>
        <P>
          Full loads are simple but costly for big tables. Incremental loads pick up rows changed since a watermark such as{' '}
          <C>updated_at</C>, but miss hard deletes. Change data capture reads the database log (Debezium, AWS DMS, native
          connectors) and captures inserts, updates and deletes in order. Expect follow-ups on the initial snapshot, schema
          changes in the source, and applying deletes downstream with MERGE.
        </P>
        <H3>17. How do you handle late-arriving data?</H3>
        <P>
          In batch, reprocess a lookback window (for example the last three days of partitions) on every run. In streaming, use
          event time with watermarks so the engine knows how long to wait before finalising a window, and route very late
          events to a correction path.
        </P>
        <H3>18. Batch or streaming, and what does exactly-once really mean?</H3>
        <P>
          Choose streaming only when the business needs results in seconds or minutes, because it costs more to build and run.
          Many "real-time" requirements are met by micro-batches every few minutes. Exactly-once in practice means
          exactly-once effect: the engine checkpoints offsets and state (Spark Structured Streaming, Flink), and the sink is
          idempotent or transactional, so a replay after failure does not create duplicates.
        </P>
        <H3>19. What are the key Airflow concepts?</H3>
        <P>
          A DAG defines tasks and dependencies. Each run has a logical date. Operators do the work, sensors wait for
          conditions, XComs pass small metadata between tasks (not datasets). Keep tasks idempotent and set retries. For
          lateness alerts, Airflow 3.0 removed SLAs and Airflow 3.1 added deadline alerts in their place (SLAs still exist on
          Airflow 2). Airflow 3 also renamed Datasets to Assets, which let a DAG run when an upstream task updates a table
          instead of on a fixed schedule. Do not put heavy processing on the Airflow workers: trigger Spark, dbt or the
          warehouse instead.
        </P>
        <H3>20. Why Parquet, and what do Delta Lake and Iceberg add?</H3>
        <P>
          Parquet is columnar and compressed, so queries read only the columns they need and skip row groups using statistics.
          Table formats like Delta Lake and Apache Iceberg add ACID transactions, schema evolution, time travel and MERGE on top
          of files in object storage.
        </P>
        <H3>21. How do you partition a large table, and what is the small files problem?</H3>
        <P>
          Partition by a column most queries filter on and with moderate cardinality, usually a date. Partitioning by a
          high-cardinality column such as user ID creates millions of tiny files. Small files slow down every read because the
          engine spends its time listing and opening files. Fix it by compacting regularly (<C>OPTIMIZE</C> in Delta Lake,
          rewrite procedures in Iceberg) and by controlling output partitions before writing.
        </P>
        <H3>22. How do you check data quality?</H3>
        <P>
          Tests at each layer: row counts against the source, not-null and uniqueness on keys, accepted values, referential
          checks and freshness. Tools include dbt tests and Great Expectations. Decide which failures stop the pipeline and
          which only alert. Schema changes from upstream teams are a common cause of breakage, so many teams agree data
          contracts (expected columns, types and freshness) with source owners and check them at ingestion.
        </P>

        <H2>How to prepare for a data engineer interview</H2>
        <UL>
          <li>Solve SQL problems daily for two weeks: window functions, gaps and islands, self-joins, deduplication. Brush up on Python too; our <A to="/blog/python-interview-questions">Python interview questions</A> cover the basics many coding rounds start with.</li>
          <li>Run a Spark job locally, open the Spark UI and learn to find the shuffle and the slow stage.</li>
          <li>Design one pipeline end to end on paper: source, ingestion, storage layers, transformations, orchestration, quality checks and how you rerun a failed day. Pipeline design rounds borrow from <A to="/system-design-mock-interview">system design interviews</A>.</li>
          <li>Prepare one story about a data incident: wrong numbers in a dashboard and how you traced them.</li>
        </UL>
        <P>
          To practise these rounds with an experienced engineer, book a{' '}
          <A to="/data-engineer-mock-interview">data engineer mock interview</A>. If you need to build the skills first, see our{' '}
          <A to="/data-engineering-training">data engineering training</A>. Already in a data role and stuck on a pipeline? Our{' '}
          <A to="/data-engineer-job-support">data engineer job support</A> works through it with you, with dedicated help for{' '}
          <A to="/pyspark-job-support">PySpark</A>, <A to="/snowflake-job-support">Snowflake</A> and{' '}
          <A to="/azure-data-engineer-job-support">Azure Data Factory and Databricks</A>. If your pipelines feed
          machine learning models, <A to="/ai-ml-job-support">AI/ML job support</A> covers feature pipelines and model serving.
        </P>
      </>
    ),
  },

  // ---------------------------------------------------------------- Java / Spring Boot
  {
    slug: 'java-spring-boot-interview-questions',
    title: 'Java and Spring Boot Interview Questions and Answers (2026)',
    seoTitle: 'Spring Boot Interview Questions: 25 with Java Answers (2026)',
    description:
      '25 Java and Spring Boot interview questions with answers: HashMap, streams, concurrency, auto-configuration, @Transactional, JPA N+1 and microservices.',
    category: 'Interview Prep',
    date: '2026-11-12',
    updated: '2026-12-10',
    readTime: '9 min read',
    tags: ['Java', 'Spring Boot', 'Interview'],
    image: '/blog/java-spring-boot-interview-questions.jpg',
    related: { label: 'Book a Java mock interview', path: '/java-mock-interview' },
    sources: [
      { label: 'OpenJDK: JDK 25', url: 'https://openjdk.org/projects/jdk/25/' },
      { label: 'Spring Boot 4.0 release notes', url: 'https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Release-Notes' },
      { label: 'RFC 9457: Problem Details for HTTP APIs', url: 'https://www.rfc-editor.org/rfc/rfc9457.html' },
      { label: 'Spring Framework: @MockitoBean', url: 'https://docs.spring.io/spring-framework/reference/testing/annotations/integration-spring/annotation-mockitobean.html' },
      { label: 'Spring Security: CSRF', url: 'https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html' },
    ],
    body: () => (
      <>
        <P>
          These 25 Spring Boot and Java interview questions follow the path most rounds take: core Java and collections, concurrency, then
          Spring internals, persistence and microservices. Senior rounds add design and production debugging. The answers below
          are written to be said out loud in a minute or two, with a short snippet where code makes the point faster.
        </P>

        <H2>Core Java</H2>
        <H3>1. Why must equals and hashCode be overridden together?</H3>
        <P>
          Hash-based collections find the bucket with <C>hashCode</C> and then compare with <C>equals</C>. If two equal objects
          return different hash codes, a <C>HashMap</C> or <C>HashSet</C> will not find the existing entry and you get
          duplicates or failed lookups. Records generate both for you.
        </P>
        <H3>2. Why is String immutable in Java?</H3>
        <P>
          Immutability lets the JVM share string literals through the string pool, makes strings safe to use as HashMap keys
          (the hash code can be cached), and makes them thread-safe without locking. It also matters for security: a file path
          or class name cannot be changed after it has been checked. Use <C>StringBuilder</C> when building strings in a loop.
        </P>
        <H3>3. How does HashMap work internally?</H3>
        <P>
          It is an array of buckets. The key's hash picks a bucket; collisions are stored in a linked list that turns into a
          balanced tree once a bucket grows past a threshold. When the size passes capacity times the load factor (0.75 by
          default), the table doubles and entries are redistributed. It is not thread-safe: use <C>ConcurrentHashMap</C> for
          shared access.
        </P>
        <H3>4. Checked vs unchecked exceptions?</H3>
        <P>
          Checked exceptions (<C>IOException</C>) must be declared or caught; unchecked ones extend <C>RuntimeException</C> and
          do not. Spring favours unchecked exceptions, and by default <C>@Transactional</C> only rolls back on unchecked
          exceptions and errors, which is a common follow-up.
        </P>
        <H3>5. Which modern Java features do you use?</H3>
        <P>
          Records for immutable data carriers, sealed classes to restrict hierarchies, pattern matching for <C>instanceof</C> and{' '}
          <C>switch</C>, text blocks, and virtual threads (final in Java 21) for high-concurrency blocking I/O. Spring Boot 3
          and Spring Boot 4 (released November 2025 on Spring Framework 7) both require Java 17 or later. New projects in 2026
          typically target Java 21 or Java 25, the latest LTS release.
        </P>
        <Code>{`sealed interface Payment permits Card, BankTransfer {}
record Card(String last4) implements Payment {}
record BankTransfer(String iban) implements Payment {}

String describe(Payment p) {
  return switch (p) {
    case Card c         -> "Card ending " + c.last4();
    case BankTransfer b -> "Transfer from " + b.iban();
  };
}`}</Code>
        <H3>6. How do streams work, and what are the common pitfalls?</H3>
        <P>
          A stream is a lazy pipeline: intermediate operations (<C>filter</C>, <C>map</C>, <C>sorted</C>) do nothing until a
          terminal operation (<C>collect</C>, <C>reduce</C>, <C>forEach</C>) runs. Lambdas implement functional interfaces such
          as <C>Function</C>, <C>Predicate</C> and <C>Supplier</C>. Pitfalls: side effects inside lambdas, reusing a consumed
          stream, and reaching for <C>parallelStream()</C> on small or blocking workloads.
        </P>
        <Code>{`Map<String, Long> ordersPerCity = orders.stream()
    .filter(o -> o.status() == Status.PAID)
    .collect(Collectors.groupingBy(Order::city, Collectors.counting()));`}</Code>
        <H3>7. How does garbage collection work, and which collector would you choose?</H3>
        <P>
          Most objects die young, so the heap is split into generations and short-lived objects are collected cheaply. G1 is
          the default collector and balances throughput and pause times for most services. ZGC (with a generational mode from Java 21)
          keeps pauses very short on large heaps, at some CPU cost. Pick from measured GC logs and latency targets, not by
          default tuning flags copied from the internet.
        </P>

        <H2>Concurrency</H2>
        <H3>8. synchronized vs ReentrantLock vs volatile?</H3>
        <P>
          <C>volatile</C> guarantees visibility of a single variable across threads but not atomicity of compound actions like{' '}
          <C>count++</C>. <C>synchronized</C> gives mutual exclusion and visibility with simple syntax. <C>ReentrantLock</C> adds
          tryLock with timeouts, interruptible locking, fairness and multiple conditions. For counters, <C>AtomicLong</C> or{' '}
          <C>LongAdder</C> is usually the better answer.
        </P>
        <H3>9. How would you call three services in parallel and combine the results?</H3>
        <Code>{`var price = CompletableFuture.supplyAsync(() -> pricing.get(id), pool);
var stock = CompletableFuture.supplyAsync(() -> inventory.get(id), pool);
var rating = CompletableFuture.supplyAsync(() -> reviews.get(id), pool);

ProductView view = CompletableFuture.allOf(price, stock, rating)
    .thenApply(v -> new ProductView(price.join(), stock.join(), rating.join()))
    .orTimeout(2, TimeUnit.SECONDS)
    .join();`}</Code>
        <P>
          Mention using your own executor rather than the common pool for blocking calls, and handling failures with{' '}
          <C>exceptionally</C> or <C>handle</C>. With virtual threads, plain blocking code in a virtual-thread executor is another
          valid approach.
        </P>

        <H2>Spring core and Spring Boot</H2>
        <H3>10. What are IoC and dependency injection, and which injection style do you prefer?</H3>
        <P>
          The Spring container creates objects (beans) and wires their dependencies instead of the classes creating them.
          Constructor injection is preferred: dependencies are explicit, fields can be final, the class is easy to unit test,
          and circular dependencies fail fast.
        </P>
        <H3>11. How does Spring Boot auto-configuration work?</H3>
        <P>
          Starters bring libraries onto the classpath. Auto-configuration classes, listed in the{' '}
          <C>AutoConfiguration.imports</C> file, create beans conditionally with annotations such as{' '}
          <C>@ConditionalOnClass</C> and <C>@ConditionalOnMissingBean</C>. If you define your own bean, Boot backs off. Run with{' '}
          <C>--debug</C> to see the conditions evaluation report.
        </P>
        <H3>12. What bean scopes exist?</H3>
        <P>
          Singleton (default, one per container), prototype (new instance per injection), and web scopes: request, session and
          application. Injecting a prototype into a singleton only happens once, so use <C>ObjectProvider</C> if you need a fresh
          instance each time.
        </P>
        <H3>13. How do you manage configuration across environments?</H3>
        <P>
          Profiles (<C>application-dev.yml</C>, <C>application-prod.yml</C>) activated with <C>spring.profiles.active</C>,
          type-safe <C>@ConfigurationProperties</C> classes, and environment variables or a secrets manager for credentials.
          Actuator exposes health, metrics and info endpoints; restrict which ones are public.
        </P>

        <H3>14. @Component vs @Service vs @Bean?</H3>
        <P>
          <C>@Component</C> marks a class for component scanning; <C>@Service</C>, <C>@Repository</C> and <C>@Controller</C> are
          specialisations that document intent, and <C>@Repository</C> also translates persistence exceptions. <C>@Bean</C> is a
          method in a <C>@Configuration</C> class that returns an object, which you use for third-party classes you cannot
          annotate or when creation needs logic.
        </P>
        <H2>Data access and transactions</H2>
        <H3>15. What is the N+1 query problem and how do you fix it?</H3>
        <P>
          Loading a list of entities runs one query, then accessing a lazy association on each runs one more query per row. Fix
          it with a fetch join, an <C>@EntityGraph</C>, batch fetching, or a DTO projection that selects only what the screen
          needs. Turn on SQL logging in tests to catch it.
        </P>
        <Code>{`@Query("select o from Order o join fetch o.items where o.customer.id = :customerId")
List<Order> findWithItems(@Param("customerId") Long customerId);`}</Code>
        <H3>16. Why does @Transactional sometimes not work?</H3>
        <P>
          Spring applies transactions through a proxy. Calling a <C>@Transactional</C> method from another method in the same
          class bypasses the proxy, so no transaction starts. The same happens with private methods. Other causes: catching the
          exception yourself, or throwing a checked exception without <C>rollbackFor</C>.
        </P>
        <H3>17. How do you page through data and prevent lost updates with Spring Data JPA?</H3>
        <P>
          Repository methods accept a <C>Pageable</C> and return a <C>Page</C> or <C>Slice</C>; use <C>Slice</C> or keyset
          pagination when counting every row is too slow. For concurrent edits, add a <C>@Version</C> field: JPA checks it on
          update and throws an optimistic locking exception if someone else changed the row first, which the API can turn
          into a 409 Conflict.
        </P>
        <H3>18. Explain REQUIRED vs REQUIRES_NEW propagation.</H3>
        <P>
          <C>REQUIRED</C> (default) joins the current transaction or starts one. <C>REQUIRES_NEW</C> suspends the current
          transaction and runs in a new one that commits or rolls back independently, useful for audit logs that must be saved
          even if the main operation fails.
        </P>
        <H3>19. What causes LazyInitializationException?</H3>
        <P>
          Accessing a lazy association after the persistence context has closed, typically in a controller or during JSON
          serialisation. Fetch what you need inside the service transaction or map to a DTO. Do not rely on open-session-in-view
          as the fix in production APIs.
        </P>

        <H3>20. How do you test a Spring Boot application?</H3>
        <P>
          Plain unit tests with JUnit 5 and Mockito for services, using constructor injection so no Spring context is needed.
          Slice tests for layers: <C>@WebMvcTest</C> with MockMvc for controllers and <C>@DataJpaTest</C> for repositories. A
          few <C>@SpringBootTest</C> integration tests with Testcontainers running a real database, because an in-memory database
          hides dialect differences. To replace a bean with a mock in a Spring test, use <C>@MockitoBean</C> (Spring Framework
          6.2+). The older <C>@MockBean</C> was deprecated in Spring Boot 3.4 and removed in Spring Boot 4.0, so code that
          still uses it will not compile after an upgrade.
        </P>
        <H2>REST, security and microservices</H2>
        <H3>21. How do you handle errors and validation in a REST API?</H3>
        <P>
          Validate request bodies with Bean Validation (<C>@Valid</C>, <C>@NotBlank</C>, <C>@Size</C>) and centralise error
          handling in a <C>@RestControllerAdvice</C> that maps exceptions to status codes. Spring supports the Problem Details
          format of RFC 9457 (which replaced RFC 7807) through <C>ProblemDetail</C> for consistent error bodies.
        </P>
        <H3>22. How does Spring Security process a request?</H3>
        <P>
          A chain of servlet filters runs before the controller: authentication filters build an <C>Authentication</C> and store
          it in the <C>SecurityContext</C>, then authorization rules decide access. For stateless APIs, configure a{' '}
          <C>SecurityFilterChain</C> bean as an OAuth2 resource server that validates JWTs and set session creation to
          stateless. CSRF protection can be disabled for pure bearer-token APIs, but it must stay on when authentication relies
          on cookies or a browser session.
        </P>
        <H3>23. How do you stop one slow service from taking down others?</H3>
        <P>
          Timeouts on every outbound call, retries with backoff only for idempotent operations, a circuit breaker
          (Resilience4j) to fail fast while a dependency is unhealthy, bulkheads to cap concurrent calls, and a fallback
          response where it makes sense. Add tracing with Micrometer and OpenTelemetry so you can see where the latency
          actually is.
        </P>
        <H3>24. How do you keep data consistent across microservices?</H3>
        <P>
          Avoid distributed transactions. Use the saga pattern with compensating actions, and the transactional outbox pattern
          so a database change and its event are written in the same local transaction and published reliably afterwards.
          Consumers must be idempotent because messages can arrive more than once.
        </P>

        <H3>25. A Spring Boot service slowly runs out of memory in production. How do you investigate?</H3>
        <P>
          Check heap and GC metrics in Actuator or your monitoring first, and confirm container memory limits match the JVM
          settings (<C>-XX:MaxRAMPercentage</C>). Take a heap dump and open it in Eclipse MAT to find the dominator objects.
          Common culprits: unbounded caches, static collections that only grow, ThreadLocals not cleared in pooled threads, and
          loading whole result sets into memory instead of paging.
        </P>
        <Code>{`jcmd <pid> GC.heap_info
jcmd <pid> GC.heap_dump /tmp/orders-heap.hprof
jcmd <pid> Thread.print > /tmp/threads.txt`}</Code>
        <H2>How to prepare for a Java Spring Boot interview</H2>
        <UL>
          <li>Build one small service with a current Spring Boot version: REST endpoints, JPA with a relation, validation, global error handling, security and tests with Testcontainers.</li>
          <li>Reproduce the N+1 problem and the self-invocation transaction bug yourself. Explaining something you have seen is far more convincing.</li>
          <li>Practise one design question, such as an order service with payments, which often leads into a <A to="/system-design-mock-interview">system design round</A>.</li>
          <li>Revise collections and concurrency the night before; they still open most rounds. If the role involves containers or data work, our <A to="/blog/docker-interview-questions">Docker</A>, <A to="/blog/kubernetes-interview-questions">Kubernetes</A> and <A to="/blog/sql-interview-questions">SQL interview questions</A> cover the follow-up rounds.</li>
        </UL>
        <P>
          To rehearse with an engineer who asks follow-up questions the way real panels do, book a{' '}
          <A to="/java-mock-interview">Java mock interview</A>. For broader preparation across rounds, see our{' '}
          <A to="/interview-preparation">interview preparation</A> service. If you are already working on a Java project and
          need guidance on a task, our <A to="/java-job-support">Java job support</A> pairs you with an experienced developer.
        </P>
      </>
    ),
  },
];
