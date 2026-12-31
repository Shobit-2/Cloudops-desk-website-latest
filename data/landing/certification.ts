import type { LandingPageData } from './types';

const pages: LandingPageData[] = [
  // ---------------------------------------------------------------------------
  // Certification support (hub for "certification support" searches)
  // ---------------------------------------------------------------------------
  {
    path: '/certification-support',
    cluster: 'certification',
    navLabel: 'Certification Support',
    title: 'IT Certification Support | Exam Vouchers, Prep & Booking',
    description:
      'IT certification support from study plan to exam day: discounted exam vouchers, booking help, hands-on prep and retake planning for AWS, Azure, GCP and more.',
    h1: 'IT Certification Support, From Study Plan to Exam Day',
    intro: [
      "CloudOpsDesk certification support covers everything around an IT certification, not only the studying. We help you pick the right exam, build a study plan from the official exam guide, get the exam voucher at a [discounted price](/vouchers), book the exam, prepare with hands-on labs and practice reviews, and get ready for exam day.",
      "You can use one part or all of it. Some people only want the voucher and booking help; others want a mentor through every week of preparation. Everything is arranged with our team on WhatsApp or by phone, in IST, US or UK hours. There is no online payment on this website.",
    ],
    highlights: ['Discounted exam vouchers', 'Exam booking help', 'Study plan from the official guide', 'Hands-on labs & practice reviews', 'No exam dumps'],
    sections: [
      {
        heading: 'What our certification support covers',
        bullets: [
          "**Choosing the right certification**: which exam fits your role, experience and the jobs you are applying for, and in what order to take them.",
          "**Readiness check and study plan**: a week-by-week plan built from the provider's official exam guide and your available hours, with the weak areas you need to cover first.",
          "**Exam voucher**: the voucher for your exam at a discounted price, with the price, region and validity confirmed with you on WhatsApp before you pay. See [all certification exam vouchers](/vouchers).",
          "**Booking and scheduling**: help choosing online-proctored or test-centre delivery, creating the exam account, picking a slot that suits your time zone, and checking the ID and system requirements.",
          "**Preparation**: one-to-one or small-group sessions, hands-on labs in real cloud accounts and clusters, and reviews of timed practice so you understand why an answer is right.",
          "**Exam day and after**: a check-in checklist, what to do if something goes wrong during an online exam, sharing your badge on LinkedIn, and a focused retake plan if you need one.",
        ],
      },
      {
        heading: 'How it works',
        steps: [
          "Message us on WhatsApp with the certification you want, your target date and your current experience.",
          "We suggest a support option and, if you want a voucher, confirm its current price, availability and regional terms.",
          "You pay our team directly. For a voucher, we deliver it once our supplier confirms it and help you redeem it and book the exam.",
          "Your preparation starts: study plan, sessions, labs and practice reviews, scheduled around your job.",
          "Before the exam we run a final readiness review and go through the exam-day checklist with you.",
        ],
      },
      {
        heading: 'Certifications we support',
        paragraphs: [
          "We support cloud, DevOps, Kubernetes, security and project management certifications. Detailed preparation guides are available for [AWS Solutions Architect Associate](/aws-solutions-architect-associate-certification), [AWS DevOps Engineer Professional](/aws-devops-engineer-professional-certification), [CKA](/cka-certification-training), [Azure AZ-104](/azure-az-104-certification), [Azure DevOps AZ-400](/azure-az-400-certification), [Terraform Associate](/terraform-associate-certification) and [Google Cloud Associate Cloud Engineer](/gcp-associate-cloud-engineer-certification).",
          "Discounted vouchers are listed on our [exam voucher page](/vouchers), with current prices in INR and USD. If your certification is not listed, message us and we will check whether we can help.",
        ],
      },
      {
        heading: 'Support options',
        bullets: [
          "**Exam voucher only**: the voucher at our quoted price, with help redeeming it and booking the exam.",
          "**Certification preparation**: a mentor, study plan, labs and practice reviews for the exam you are taking.",
          "**Voucher + preparation**: both, from the first study session to exam day.",
          "**Customised support**: for teams, several certifications, or a specific part you need help with. Corporate teams can also see our [corporate training](/corporate-training).",
        ],
      },
      {
        heading: 'What we never do',
        paragraphs: [
          "Certification support has to stay within the certification provider's rules, or the certificate is worthless. We do not use or share exam dumps or leaked questions, we never take an exam for someone else or help anyone cheat during an exam, and we do not promise a pass. What we offer is preparation that makes you able to pass on your own, and practical help with everything around the exam.",
        ],
      },
    ],
    faqs: [
      { question: 'What is certification support?', answer: "Help with everything around an IT certification: choosing the exam, a study plan, the exam voucher, booking, preparation and exam-day readiness. You can take one part, such as the voucher and booking help, or the whole package." },
      { question: 'Can I buy only the exam voucher?', answer: 'Yes. Choose the voucher on our exam voucher page and message us on WhatsApp. We confirm the current price, availability and regional terms before you pay, then help you redeem it and book the exam.' },
      { question: 'Do you guarantee that I will pass?', answer: 'No. Nobody can honestly guarantee a pass. We prepare you properly with a plan from the official exam guide, hands-on labs and practice reviews, and if you do not pass we help you build a focused retake plan.' },
      { question: 'Do you provide exam dumps or take the exam for me?', answer: 'No. Using dumps or a proxy breaks the certification provider’s rules and can get a certificate revoked. Our support is preparation and practical help only.' },
      { question: 'Is the support online?', answer: 'Yes. Sessions run online, one-to-one or in small groups, in IST, US and UK hours. Everything else is arranged on WhatsApp or by phone.' },
      { question: 'How do I pay?', answer: 'There is no online payment on this website. Our team confirms the price with you on WhatsApp or by phone and shares the payment details directly.' },
      { question: 'Which certifications do you support?', answer: 'Cloud (AWS, Azure, Google Cloud), DevOps and Kubernetes (CKA, Terraform), security and project management certifications. If yours is not listed on our site, message us and we will tell you honestly whether we can help.' },
    ],
    related: ['/vouchers', '/certification-guidance', '/aws-solutions-architect-associate-certification', '/cka-certification-training', '/azure-az-104-certification', '/training'],
    schema: { type: 'Service', name: 'IT Certification Support' },
  },
  // ---------------------------------------------------------------------------
  // AWS Solutions Architect Associate (SAA-C03)
  // ---------------------------------------------------------------------------
  {
    path: '/aws-solutions-architect-associate-certification',
    cluster: 'certification',
    navLabel: 'AWS Solutions Architect Associate',
    title: 'AWS Solutions Architect Associate Training | SAA-C03',
    description:
      "AWS Solutions Architect Associate training for SAA-C03: a phased study plan, hands-on labs, scenario practice questions and weak-area reviews. No dumps.",
    h1: 'AWS Solutions Architect Associate Training and SAA-C03 Preparation',
    intro: [
      "Our AWS Solutions Architect Associate training helps you prepare for the SAA-C03 exam by building real architectures, not by memorising answers. You work through VPCs, IAM, storage, databases and high availability in your own AWS account, then practise the scenario questions the exam is known for.",
      "SAA-C03 preparation is one-to-one or in small groups, scheduled around your job in IST, US or UK hours. We do not use exam dumps. We teach you to read a requirement, spot the constraint that matters, and pick the right service.",
    ],
    highlights: ['SAA-C03 exam domains', 'Hands-on AWS labs', 'Scenario practice questions', 'No exam dumps', 'IST, US & UK shifts'],
    sections: [
      {
        heading: 'Who the SAA-C03 certification is for',
        paragraphs: [
          "The AWS Certified Solutions Architect – Associate is aimed at people who design or build systems on AWS. It suits cloud engineers, system administrators moving to cloud, developers who deploy to AWS, and DevOps engineers who want to prove they understand architecture trade-offs.",
          "It is often listed in job posts for cloud engineer, AWS engineer, solutions architect (junior to mid level) and cloud support roles. The certificate alone will not get you hired, but it gives recruiters a clear signal and gives you a structured way to fill gaps in your AWS knowledge.",
        ],
      },
      {
        heading: 'SAA-C03 exam overview',
        paragraphs: [
          "The exam is run by Amazon Web Services. Questions are multiple choice (one correct answer) and multiple response (two or more correct answers). Most are short scenarios: a company needs X, with constraint Y, what should a solutions architect do?",
          "AWS publishes four content domains in the official exam guide:",
        ],
        bullets: [
          '**Design Secure Architectures** – IAM policies and roles, multi-account access, encryption with KMS, securing VPCs with security groups and NACLs.',
          '**Design Resilient Architectures** – Multi-AZ and multi-Region design, Auto Scaling, load balancing, decoupling with SQS and SNS, backup and recovery.',
          '**Design High-Performing Architectures** – choosing the right storage, database, compute and caching (EBS vs EFS vs S3, RDS vs DynamoDB, CloudFront, ElastiCache).',
          '**Design Cost-Optimized Architectures** – S3 storage classes, Savings Plans and Spot, right-sizing, data transfer costs.',
        ],
      },
      {
        heading: 'Fees, duration and question count',
        paragraphs: [
          "Exam fee, time limit, number of questions, passing score and the retirement date of the current version all change from time to time. Please check the official AWS Certification page for SAA-C03 before you book. We will help you read the exam guide, but we will not quote numbers that may be out of date.",
        ],
      },
      {
        heading: 'How we prepare you for SAA-C03',
        bullets: [
          '**Study plan** built from your current AWS experience, not a fixed syllabus. A sysadmin and a developer start from different places.',
          '**Hands-on labs** in your own AWS account using the Free Tier where possible: build a three-tier VPC, an Auto Scaling group behind an ALB, cross-Region S3 replication, an RDS Multi-AZ setup.',
          '**Practice questions** that we review together. For every wrong answer we ask: which word in the question should have changed your choice?',
          '**Weak-area review** after each practice set. If you keep mixing up Gateway and Interface VPC endpoints, we go back to the lab rather than reading more notes.',
          '**Exam-day tips**: flagging long questions, eliminating two options fast, and watching for words like "least operational overhead" or "most cost-effective".',
        ],
      },
      {
        heading: 'Study plan by phase',
        steps: [
          'Baseline: a short diagnostic quiz and a chat about your AWS work so far.',
          'Core services: IAM, VPC, EC2, S3, RDS and DynamoDB, each with a small lab.',
          'Architecture patterns: high availability, decoupling, caching, hybrid connectivity (VPN, Direct Connect) and disaster recovery strategies.',
          'Domain-wise practice: question sets mapped to the four domains, with review of every mistake.',
          'Full-length timed practice and a final weak-area pass before you book the exam.',
        ],
      },
      {
        heading: 'Common SAA-C03 mistakes',
        bullets: [
          'Picking the most powerful service instead of the one that meets the stated constraint with the least effort.',
          'Confusing S3 storage classes and lifecycle rules, especially Glacier retrieval options.',
          'Not knowing when to use SQS vs SNS vs EventBridge vs Kinesis.',
          'Ignoring the words "serverless" or "managed" in a question, which usually rule out EC2-based answers.',
          'Studying only videos and never building anything, so security group vs NACL behaviour stays abstract.',
        ],
      },
      {
        heading: 'After the exam: training, job support and interviews',
        paragraphs: [
          "Many candidates take SAA-C03 alongside broader [AWS training](/aws-training) so the knowledge sticks. If you already work on AWS and hit real problems, our [AWS job support](/aws-job-support) pairs you with an engineer over screen share. When you start applying, an [AWS-focused mock interview](/mock-interview-preparation) and our list of [AWS interview questions](/blog/aws-interview-questions) help you explain your designs out loud. See all exams on our [certification guidance](/certification-guidance) page.",
        ],
      },
    ],
    faqs: [
      {
        question: 'Is AWS Solutions Architect Associate good for beginners?',
        answer:
          "It is an associate-level exam, so some hands-on AWS time helps. Complete beginners can take it, but many start with Cloud Practitioner or spend a few weeks building basic labs first. We assess your level and adjust the plan.",
      },
      {
        question: 'Do you provide SAA-C03 exam dumps?',
        answer:
          "No. We do not use or share exam dumps. Using them breaks the AWS certification agreement and leaves you unable to answer interview questions. We use our own practice questions and labs.",
      },
      {
        question: 'How long does SAA-C03 preparation take?',
        answer:
          "Typically 4-6 weeks at 6-8 hours a week if you use AWS at work, and 6-8 weeks if you are new to cloud. We set phase goals after the first session and adjust them to your practice scores.",
      },
      {
        question: 'What is the SAA-C03 exam fee and passing score?',
        answer:
          "These details are set by AWS and can change. Check the official AWS Certification page for the current fee, duration, question count and scoring.",
      },
      {
        question: 'Will I need my own AWS account for the labs?',
        answer:
          "Yes, labs run in your own account so you see real billing and permissions. We show you how to set budgets and alerts and how to clean up resources after each lab.",
      },
      {
        question: 'Can you help me pass on the first attempt?',
        answer:
          "We cannot guarantee a result, and no honest provider can. What we do is make sure you understand each domain, practise under time pressure, and fix weak areas before you book.",
      },
    ],
    related: ['/aws-training', '/aws-job-support', '/aws-devops-engineer-professional-certification', '/certification-guidance', '/certification-support', '/blog/aws-interview-questions'],
    schema: { type: 'Course', name: 'AWS Solutions Architect Associate (SAA-C03) Preparation' },
  },

  // ---------------------------------------------------------------------------
  // AWS DevOps Engineer Professional (DOP-C02)
  // ---------------------------------------------------------------------------
  {
    path: '/aws-devops-engineer-professional-certification',
    cluster: 'certification',
    navLabel: 'AWS DevOps Engineer Professional',
    title: 'AWS DevOps Engineer Professional Prep | DOP-C02',
    description:
      "AWS DevOps Engineer Professional preparation for DOP-C02: CodePipeline, CloudFormation, monitoring and incident labs with mentor-reviewed practice. No dumps.",
    h1: 'AWS DevOps Engineer Professional Preparation (DOP-C02)',
    intro: [
      "AWS DevOps Engineer Professional preparation is different from associate study. DOP-C02 questions are long, the answer options look alike, and most of them test how services work together: CodePipeline with CloudFormation, CloudWatch with EventBridge and Systems Manager, Organizations with Config.",
      "We help working engineers prepare with labs that copy real delivery pipelines and incident response flows, plus practice questions that train you to read long scenarios quickly. Sessions run in IST, US and UK hours. We do not use exam dumps.",
    ],
    highlights: ['DOP-C02 exam domains', 'Pipeline & IaC labs', 'Long-scenario practice', 'No exam dumps', 'Flexible time zones'],
    sections: [
      {
        heading: 'Who should take the DevOps Engineer Professional exam',
        paragraphs: [
          "AWS recommends this exam for people who provision, operate and manage distributed systems on AWS. In practice it suits DevOps engineers, SREs, platform engineers and senior cloud engineers who already build CI/CD and infrastructure as code on AWS.",
          "It helps for senior DevOps, SRE and cloud platform roles where hiring managers want proof that you can automate deployments, design for failure and handle compliance at scale. Holding an associate certification first is common but not required by AWS.",
        ],
      },
      {
        heading: 'DOP-C02 exam overview',
        paragraphs: [
          "The exam is offered by Amazon Web Services and uses multiple choice and multiple response questions. Expect lengthy scenarios with several valid-looking answers. The official exam guide lists six domains:",
        ],
        bullets: [
          '**SDLC Automation** – source stages, CodeBuild, CodeDeploy, CodePipeline, artifact management and testing stages.',
          '**Configuration Management and IaC** – CloudFormation (StackSets, change sets, custom resources), CDK, Systems Manager, multi-account setup.',
          '**Resilient Cloud Solutions** – Multi-AZ and multi-Region design, Auto Scaling, Route 53 failover, backup and DR strategies.',
          '**Monitoring and Logging** – CloudWatch metrics, logs and alarms, X-Ray, log aggregation across accounts.',
          '**Incident and Event Response** – EventBridge rules, Systems Manager Automation, auto-remediation with Lambda and Config.',
          '**Security and Compliance** – IAM at scale, Organizations and SCPs, Config rules, Security Hub, GuardDuty, secrets handling.',
        ],
      },
      {
        heading: 'Check volatile details on the official page',
        paragraphs: [
          "AWS sets the fee, exam length, number of questions and passing score, and may change them or retire DOP-C02 for a newer version. Always confirm these on the official AWS Certification page for the DevOps Engineer – Professional exam before booking.",
        ],
      },
      {
        heading: 'Our preparation approach',
        bullets: [
          '**Study plan** that starts from what you already run at work. If you use GitHub Actions or Jenkins daily, we map that knowledge to CodePipeline and CodeBuild instead of starting from zero.',
          '**Hands-on labs**: blue/green and canary deployments with CodeDeploy, a CloudFormation StackSet across accounts, an EventBridge rule that triggers SSM Automation to fix a non-compliant resource.',
          '**Practice questions** focused on reading speed. We teach you to read the last line first, find the key requirement, then scan the options for the one that meets it.',
          '**Weak-area review**: we track which domain your wrong answers come from and plan the next session around it.',
          '**Exam-day tips**: managing fatigue across a long exam, when to flag and move on, and how to compare two nearly identical answers.',
        ],
      },
      {
        heading: 'DOP-C02 study plan by phase',
        steps: [
          'Gap check: review your current AWS and CI/CD experience against the six domains.',
          'Delivery pipelines: CodeBuild, CodeDeploy deployment types, CodePipeline actions and cross-account deployments.',
          'Infrastructure as code: CloudFormation deep dive, StackSets, drift detection, and where CDK fits.',
          'Operations: CloudWatch, X-Ray, EventBridge, SSM Automation and incident runbooks.',
          'Governance and security: Organizations, SCPs, Config, Security Hub and secrets.',
          'Timed full-length practice, then a final pass on your two weakest domains.',
        ],
      },
      {
        heading: 'Mistakes we see often',
        bullets: [
          'Treating it like an associate exam and running out of time on long scenarios.',
          'Mixing up CodeDeploy deployment configurations for EC2, Lambda and ECS.',
          'Not knowing the difference between CloudFormation change sets, drift detection and stack policies.',
          'Choosing a custom Lambda script when a managed feature (Config remediation, SSM Automation) does the job.',
          'Skipping multi-account topics because the candidate works in a single account at their job.',
        ],
      },
      {
        heading: 'Connect your certification to your career',
        paragraphs: [
          "Pair the exam with practical [DevOps training](/devops-training) if you want a broader base in Jenkins, Docker, Kubernetes and Terraform. Engineers already in a DevOps role can use [DevOps job support](/devops-job-support) for live work problems. Before interviews, a [DevOps mock interview](/devops-mock-interview) checks whether you can explain your pipeline choices clearly. You may also want to review [common Jenkins pipeline failures](/blog/jenkins-pipeline-failures).",
        ],
      },
    ],
    faqs: [
      {
        question: 'Do I need an associate certification before DOP-C02?',
        answer:
          "AWS does not require one, but the exam assumes solid hands-on AWS experience. Many candidates hold the Developer or SysOps Administrator Associate first. We can help you decide based on your background.",
      },
      {
        question: 'How hard is the AWS DevOps Engineer Professional exam?',
        answer:
          "It is a professional-level exam with long scenarios and close answer options. People who struggle usually lack multi-account or deployment-strategy experience, so our labs focus there.",
      },
      {
        question: 'Do you use DOP-C02 dumps?',
        answer:
          "No. We do not use or share dumps. Our practice questions are written to teach the concept behind each answer so you can handle any wording on exam day.",
      },
      {
        question: 'Is CodeCommit still important for the exam?',
        answer:
          "AWS has changed the availability of some developer tools over time. Follow the services listed in the current official exam guide and we will adjust the plan to match it.",
      },
      {
        question: 'Can I prepare while working full time?',
        answer:
          "Yes. Most of our candidates work full time. We schedule sessions in IST, US or UK hours and keep labs small enough to finish in an evening.",
      },
      {
        question: 'Where can I check the DOP-C02 exam fee and duration?',
        answer:
          "On the official AWS Certification page for the DevOps Engineer – Professional exam. These details can change, so we do not publish them here.",
      },
    ],
    related: ['/devops-training', '/aws-job-support', '/devops-mock-interview', '/aws-solutions-architect-associate-certification', '/certification-guidance', '/certification-support'],
    schema: { type: 'Course', name: 'AWS DevOps Engineer Professional (DOP-C02) Preparation' },
  },

  // ---------------------------------------------------------------------------
  // CKA
  // ---------------------------------------------------------------------------
  {
    path: '/cka-certification-training',
    cluster: 'certification',
    navLabel: 'CKA Kubernetes Certification',
    title: 'CKA Certification Training & Exam Prep | CloudOpsDesk',
    description:
      "CKA certification training with hands-on kubectl practice, cluster troubleshooting drills and timed mock tasks. CKA exam preparation for working engineers.",
    h1: 'CKA Certification Training and CKA Exam Preparation',
    intro: [
      "Our CKA certification training is built around one fact: the Certified Kubernetes Administrator exam is hands-on. You solve tasks on live clusters from a terminal. Reading notes is not enough. You need fast, accurate kubectl skills and a calm troubleshooting habit.",
      "CKA exam preparation with us means daily terminal practice, real broken-cluster scenarios, and timed mock tasks reviewed by an engineer who works with Kubernetes. We also guide candidates for CKAD and CKS. Sessions run in IST, US and UK hours.",
    ],
    highlights: ['Performance-based exam prep', 'Broken-cluster drills', 'kubectl speed practice', 'CKAD & CKS guidance', 'No exam dumps'],
    sections: [
      {
        heading: 'Who the CKA is for',
        paragraphs: [
          "The CKA is run by the Cloud Native Computing Foundation (CNCF) with The Linux Foundation. It is meant for people who install, configure and maintain Kubernetes clusters: DevOps engineers, platform engineers, SREs and system administrators moving into container platforms.",
          "It is one of the most recognised Kubernetes credentials and appears in job posts for Kubernetes administrator, platform engineer and DevOps roles. Because it is practical, interviewers often treat it as proof that you can actually work in a cluster.",
        ],
      },
      {
        heading: 'CKA exam overview',
        paragraphs: [
          "The CKA is a performance-based, online proctored exam. You get a set of tasks to complete on real clusters using the command line. There are no multiple-choice questions. The official curriculum groups tasks into these domains:",
        ],
        bullets: [
          '**Cluster Architecture, Installation and Configuration** – kubeadm, RBAC, upgrades, etcd backup and restore, Helm and Kustomize.',
          '**Workloads and Scheduling** – Deployments, rolling updates, ConfigMaps and Secrets, resource limits, node affinity and taints.',
          '**Services and Networking** – Services, Ingress and Gateway API, NetworkPolicies, CoreDNS.',
          '**Storage** – StorageClasses, PersistentVolumes and PersistentVolumeClaims, access modes and reclaim policies.',
          '**Troubleshooting** – failing nodes, broken kubelets, crashing pods, network and DNS issues, reading logs and events.',
        ],
      },
      {
        heading: 'Check the official curriculum and exam page',
        paragraphs: [
          "The CNCF updates the curriculum and the Kubernetes version used in the exam from time to time. The fee, duration, passing score and retake policy can also change. Check the official Linux Foundation CKA page and the CNCF curriculum before you schedule.",
        ],
      },
      {
        heading: 'How our CKA preparation works',
        bullets: [
          '**Study plan** by domain, weighted toward troubleshooting and cluster maintenance because those tasks take the most time.',
          '**Hands-on labs** on a kubeadm cluster you build yourself, plus kind or minikube for quick drills.',
          '**Speed practice**: imperative commands (kubectl create, kubectl run --dry-run=client -o yaml), aliases, and finding answers in the official Kubernetes docs quickly.',
          '**Broken-cluster drills**: a stopped kubelet, a wrong static pod manifest, a bad CNI config, an etcd restore. You fix them while explaining your steps.',
          '**Weak-area review and exam-day tips**: setting the right context before every task, skipping a hard task and returning, and verifying each answer before moving on.',
        ],
      },
      {
        heading: 'CKA study plan by phase',
        steps: [
          'Foundations: pods, deployments, services and the kubectl workflow until it feels natural.',
          'Cluster operations: build a cluster with kubeadm, upgrade it, back up and restore etcd.',
          'Security and networking: RBAC, ServiceAccounts, NetworkPolicies, Gateway API, Ingress and DNS.',
          'Storage and scheduling: PV/PVC, StorageClasses, taints, tolerations and affinity.',
          'Troubleshooting sprints: timed broken-cluster scenarios.',
          'Full mock tasks under exam conditions, then review of every slow or wrong task.',
        ],
      },
      {
        heading: 'Common CKA mistakes',
        bullets: [
          'Forgetting to switch kubectl context, then solving the task on the wrong cluster.',
          'Writing YAML by hand instead of generating it with --dry-run and editing.',
          'Not checking the kubelet with systemctl and journalctl when a node shows NotReady.',
          'Restoring etcd but not pointing the static pod manifest at the restored data directory.',
          'Spending too long on one task instead of moving on and coming back.',
        ],
      },
      {
        heading: 'CKAD and CKS',
        paragraphs: [
          "**CKAD** (Certified Kubernetes Application Developer) focuses on designing, deploying and debugging applications on Kubernetes. **CKS** (Certified Kubernetes Security Specialist) covers cluster hardening, supply chain security and runtime security, and requires an active CKA. Both are also hands-on, so the same terminal practice applies.",
        ],
      },
      {
        heading: 'Beyond the exam',
        paragraphs: [
          "If you want a deeper course covering production patterns, see our [Kubernetes training](/kubernetes-training). For real cluster issues at work, [Kubernetes job support](/kubernetes-job-support) connects you with an engineer over screen share. Our guide to [Kubernetes production troubleshooting](/blog/kubernetes-production-troubleshooting) and the [Kubernetes interview questions](/blog/kubernetes-interview-questions) list are useful once you start interviewing.",
        ],
      },
    ],
    faqs: [
      {
        question: 'Is the CKA exam multiple choice?',
        answer:
          "No. The CKA is performance-based. You complete tasks on live Kubernetes clusters using the command line, so hands-on practice is the core of preparation.",
      },
      {
        question: 'Can I use the Kubernetes documentation during the CKA?',
        answer:
          "The exam rules have allowed access to specific official documentation sites. The allowed resources can change, so check the current Linux Foundation candidate handbook. We train you to find pages in the docs quickly either way.",
      },
      {
        question: 'Should I take CKA or CKAD first?',
        answer:
          "Choose CKA if you manage clusters or work in DevOps or platform roles. Choose CKAD if you mainly build and deploy applications. CKS needs an active CKA, so security-focused engineers usually start with CKA.",
      },
      {
        question: 'Do you share CKA exam questions or dumps?',
        answer:
          "No. We do not use dumps and they would break the exam rules. We give you our own practice tasks and broken-cluster scenarios.",
      },
      {
        question: 'What do I need for CKA exam preparation labs?',
        answer:
          "A laptop that can run a few virtual machines or containers, or a small cloud account. We help you set up a kubeadm cluster plus a lightweight kind cluster for fast drills.",
      },
      {
        question: 'How long is CKA certification valid?',
        answer:
          "The validity period and renewal rules are set by the Linux Foundation and have changed before. Check the official CKA page for the current policy.",
      },
    ],
    related: ['/kubernetes-training', '/kubernetes-job-support', '/blog/kubernetes-production-troubleshooting', '/devops-mock-interview', '/certification-guidance', '/certification-support', '/gcp-associate-cloud-engineer-certification', '/terraform-associate-certification'],
    schema: { type: 'Course', name: 'CKA Certification Training and Exam Preparation' },
  },

  // ---------------------------------------------------------------------------
  // Azure AZ-104
  // ---------------------------------------------------------------------------
  {
    path: '/azure-az-104-certification',
    cluster: 'certification',
    navLabel: 'Azure AZ-104',
    title: 'AZ-104 Training | Azure Administrator Certification',
    description:
      "AZ-104 training for the Azure Administrator certification: Entra ID, networking, storage and VM labs, domain-wise practice and weak-area review. No dumps.",
    h1: 'AZ-104 Training for the Azure Administrator Certification',
    intro: [
      "Our AZ-104 training prepares you for the Microsoft Azure Administrator certification with labs in a real Azure subscription. You manage users in Microsoft Entra ID, build virtual networks, configure storage, deploy VMs and set up monitoring, the same tasks an Azure admin does at work.",
      "Preparation is one-to-one or in small groups, scheduled in IST, US or UK hours. We do not use exam dumps. We focus on understanding how Azure behaves so you can handle any question format Microsoft uses.",
    ],
    highlights: ['AZ-104 exam domains', 'Azure portal & CLI labs', 'Case-study practice', 'No exam dumps', 'Evening & weekend sessions'],
    sections: [
      {
        heading: 'Who the Azure Administrator certification is for',
        paragraphs: [
          "AZ-104 earns the Microsoft Certified: Azure Administrator Associate credential. It suits system administrators, Windows and Linux admins moving to cloud, support engineers, and anyone who manages Azure resources day to day.",
          "The certification is common in job posts for Azure administrator, cloud engineer, cloud operations and infrastructure support roles. It is a prerequisite for the DevOps Engineer Expert certification (whose AZ-400 exam retires on 1 February 2027) and a useful base before the Azure Solutions Architect Expert exam.",
        ],
      },
      {
        heading: 'AZ-104 exam overview',
        paragraphs: [
          "The exam is delivered by Microsoft. Question types vary and can include multiple choice, drag-and-drop, case studies and other formats described on Microsoft Learn. The official study guide lists five skill areas:",
        ],
        bullets: [
          '**Manage Azure identities and governance** – Entra ID users and groups, RBAC, Azure Policy, resource locks, tags, management groups and cost management.',
          '**Implement and manage storage** – storage accounts, redundancy options, Blob and Files, SAS tokens, access tiers and lifecycle management.',
          '**Deploy and manage Azure compute resources** – VMs, availability sets and zones, scale sets, ARM and Bicep templates, App Service and container options.',
          '**Implement and manage virtual networking** – VNets, subnets, peering, NSGs, Azure DNS, load balancers and private endpoints.',
          '**Monitor and maintain Azure resources** – Azure Monitor, Log Analytics and KQL basics, alerts, Azure Backup and Site Recovery.',
        ],
      },
      {
        heading: 'Exam fee, length and renewal',
        paragraphs: [
          "Microsoft sets the fee (which varies by country), the exam length, number of questions and passing score, and updates the skills outline regularly. Microsoft role-based certifications need renewal through a free online assessment on Microsoft Learn. Check the official AZ-104 page and study guide for current details before booking.",
        ],
      },
      {
        heading: 'Our AZ-104 preparation approach',
        bullets: [
          '**Study plan** that follows the official skills outline and starts with whatever you already manage at work.',
          '**Hands-on labs** in your own subscription: hub-and-spoke VNet peering, an NSG that blocks the wrong port and how to find it with IP flow verify, a storage account with lifecycle rules, Azure Backup for a VM.',
          '**Portal, CLI and PowerShell**: you practise each task in more than one way, because questions may show commands as well as portal screens.',
          '**Practice questions and case studies**, reviewed together so you see why each wrong option is wrong.',
          '**Weak-area review and exam-day tips**: handling case studies, reading every requirement in a multi-part question, and pacing.',
        ],
      },
      {
        heading: 'AZ-104 study plan by phase',
        steps: [
          'Orientation: subscriptions, resource groups, the portal, Cloud Shell and cost controls for your lab account.',
          'Identity and governance: Entra ID, RBAC scopes, Azure Policy and locks.',
          'Networking: VNets, peering, NSGs, DNS, load balancing and VPN gateway concepts.',
          'Compute and storage: VMs, scale sets, templates, App Service, storage accounts and file shares.',
          'Monitoring and backup: Azure Monitor, alerts, Log Analytics queries and recovery services vaults.',
          'Mixed practice sets and case studies, then a final review of weak areas.',
        ],
      },
      {
        heading: 'Common AZ-104 mistakes',
        bullets: [
          'Confusing Entra ID roles with Azure RBAC roles.',
          'Not knowing which storage redundancy option (LRS, ZRS, GRS, GZRS) survives which failure.',
          'Forgetting that VNet peering is not transitive by default.',
          'Mixing up NSG rule priority order and default rules.',
          'Skipping the monitoring and backup domain because it seems easy.',
        ],
      },
      {
        heading: 'A sample troubleshooting review',
        paragraphs: [
          "A typical review: a VM in a peered VNet cannot reach a storage account. We walk through the NSG effective rules, the storage firewall settings and the private endpoint DNS zone until you can find the cause in under five minutes.",
        ],
      },
      {
        heading: 'Training, job support and interviews',
        paragraphs: [
          "For a full course beyond the exam, see our [Azure training](/azure-training). If you already work on Azure and face real tickets, [Azure job support](/azure-job-support) pairs you with an experienced engineer. Practise explaining your answers with our [Azure interview questions](/blog/azure-interview-questions), and when you are ready for DevOps, move on to [AZ-400 preparation](/azure-az-400-certification).",
        ],
      },
    ],
    faqs: [
      {
        question: 'Is AZ-104 good for freshers?',
        answer:
          "Freshers can take it, but it assumes some practical Azure experience. Many freshers start with AZ-900 and lab time. We look at your background and suggest the right order.",
      },
      {
        question: 'Do I need AZ-900 before AZ-104?',
        answer:
          "No. AZ-900 is not a prerequisite. It can help if you are new to cloud concepts, but people with admin experience often go straight to AZ-104.",
      },
      {
        question: 'Does AZ-104 include labs in the exam?',
        answer:
          "Microsoft has used different question formats over time, including interactive items in some exams. Check the current exam format on Microsoft Learn. Our hands-on practice prepares you either way.",
      },
      {
        question: 'How do I renew the Azure Administrator certification?',
        answer:
          "Microsoft offers a free online renewal assessment on Microsoft Learn before your certification expires. Check your Microsoft Learn profile for the renewal window.",
      },
      {
        question: 'Do you provide AZ-104 dumps?',
        answer:
          "No. We do not use dumps. They break Microsoft exam policy and do not prepare you for real admin work or interviews.",
      },
      {
        question: 'How much does AZ-104 training cost?',
        answer:
          "It depends on the format (one-to-one or group) and how many sessions you need. Contact us on WhatsApp for current pricing and schedules.",
      },
    ],
    related: ['/azure-training', '/azure-job-support', '/cloud-job-support', '/azure-az-400-certification', '/blog/azure-interview-questions', '/certification-guidance', '/certification-support', '/gcp-associate-cloud-engineer-certification'],
    schema: { type: 'Course', name: 'AZ-104 Azure Administrator Certification Training' },
  },

  // ---------------------------------------------------------------------------
  // Azure AZ-400
  // ---------------------------------------------------------------------------
  {
    path: '/azure-az-400-certification',
    cluster: 'certification',
    navLabel: 'Azure DevOps (AZ-400 / AZ-401)',
    title: 'AZ-401 & AZ-400 Certification Prep: Azure DevOps Training',
    description:
      "AZ-401 replaces AZ-400 on 1 Feb 2027. Azure DevOps training with live labs and prep for either exam: pipelines, GitHub, security. No dumps.",
    h1: 'Azure DevOps Training and Certification: AZ-400 and AZ-401',
    intro: [
      "**Important:** Microsoft retires the AZ-400 exam and the DevOps Engineer Expert certification on **1 February 2027**. Its successor is **Exam AZ-401: Designing and Implementing Microsoft Agentic DevOps Solutions**, which leads to the **Microsoft Certified: Agentic DevOps Engineer Expert** certification and is in beta as of December 2026. If you can sit AZ-400 before February, we help you prepare now. If not, we prepare you for AZ-401. The pipeline, GitHub and security skills on this page apply to both.",
      "Our Azure DevOps training works with or without an exam. For certification it prepares you for AZ-400 or AZ-401. The exam covers both Azure DevOps and GitHub, so you practise YAML pipelines, branching strategies, release gates, package feeds and security scanning on real projects.",
      "Sessions are one-to-one or small group, in IST, US or UK hours. We do not use exam dumps. You will build and break pipelines until the concepts behind each question make sense.",
    ],
    highlights: ['AZ-400 until 1 Feb 2027, then AZ-401', 'Azure DevOps & GitHub', 'YAML pipeline labs', 'No exam dumps', 'IST, US & UK shifts'],
    sections: [
      {
        heading: 'Who AZ-400 is for',
        paragraphs: [
          "AZ-400 is for engineers who design and run CI/CD, source control and delivery processes on Microsoft platforms. It fits DevOps engineers, build and release engineers, developers who own their pipelines, and Azure admins moving into DevOps.",
          "To earn the DevOps Engineer Expert certification, Microsoft requires that you also hold either the Azure Administrator Associate (AZ-104) or the Azure Developer Associate (AZ-204). Check the official certification page for the current prerequisite rules. The credential helps for Azure DevOps engineer, release engineer and platform roles in organisations that use Microsoft tooling.",
        ],
      },
      {
        heading: 'AZ-400 or AZ-401: which exam should you take?',
        paragraphs: [
          "Both are expert-level DevOps exams from Microsoft, and as of December 2026 they share the same five skill areas. The difference is timing and focus: AZ-401 adds agentic AI tooling to the DevOps process. Details below are from the two exam pages on Microsoft Learn, checked on 13 December 2026.",
        ],
        bullets: [
          '**AZ-400** (Designing and Implementing Microsoft DevOps Solutions): leads to DevOps Engineer Expert. The exam, the certification and its renewal assessments retire on **1 February 2027**. Pass before then for it to count. The certification also requires AZ-104 or AZ-204.',
          '**AZ-401** (Designing and Implementing Microsoft Agentic DevOps Solutions): leads to Agentic DevOps Engineer Expert. In beta, English only, passing score 700. Microsoft\'s certification page lists AZ-401 as the only required exam.',
          '**Our advice:** if your exam date is before February 2027 and you already know Azure DevOps, take AZ-400. Otherwise prepare for AZ-401. Beta exams can change before final release, so read the AZ-401 study guide again before you book.',
        ],
      },
      {
        heading: 'AZ-401 skills measured',
        paragraphs: [
          "From the AZ-401 study guide on Microsoft Learn (updated 30 November 2026):",
        ],
        bullets: [
          '**Design and implement processes and communications:** 15 to 20%',
          '**Design and implement a source control strategy:** 10 to 15%',
          '**Design and implement build and release pipelines:** 35 to 40%',
          '**Design and implement a security and compliance plan:** 15 to 20%',
          '**Implement an instrumentation strategy:** 15 to 20%',
        ],
      },
      {
        heading: 'Azure DevOps training without an exam',
        paragraphs: [
          "Many people want Azure DevOps skills for a new role, not a certificate. The same labs work as a training course: you set up the tools a delivery team uses every day, in your own Azure DevOps organisation and GitHub account.",
        ],
        bullets: [
          '**Azure Boards and GitHub Projects:** work items, sprints and linking commits to tickets.',
          '**Azure Repos and GitHub:** branching, pull request policies and protected branches.',
          '**Azure Pipelines:** multi-stage YAML, templates, environments with approvals, and self-hosted agents.',
          '**Azure Artifacts:** package feeds for NuGet, npm or Maven.',
          '**GitHub Actions:** workflows that deploy to Azure with OIDC instead of stored secrets.',
          '**Security:** service connections with workload identity, Key Vault variable groups, and secret and dependency scanning.',
        ],
      },
      {
        heading: 'AZ-400 exam overview',
        paragraphs: [
          "The exam is delivered by Microsoft and may use multiple choice, case studies, drag-and-drop and other question types listed on Microsoft Learn. The official study guide groups skills into these areas:",
        ],
        bullets: [
          '**Design and implement processes and communications** – Azure Boards, GitHub Projects, traceability, dashboards and team notifications.',
          '**Design and implement a source control strategy** – branching (trunk-based, feature, release), pull request policies, Git LFS, repository structure.',
          '**Design and implement build and release pipelines** – YAML pipelines, agents and pools, templates, GitHub Actions workflows, deployment strategies, package management with Azure Artifacts.',
          '**Develop a security and compliance plan** – service connections, managed identities, Key Vault, secret scanning, dependency scanning, GitHub Advanced Security.',
          '**Implement an instrumentation strategy** – Azure Monitor, Application Insights, Log Analytics and KQL for pipeline and app telemetry.',
        ],
      },
      {
        heading: 'Volatile exam details',
        paragraphs: [
          "Fee, exam length, question count, passing score and skill weightings are set by Microsoft and are updated regularly, and AZ-401 is still in beta. Read the official AZ-400 or AZ-401 study guide on Microsoft Learn before you start and again before you book.",
        ],
      },
      {
        heading: 'How we prepare you',
        bullets: [
          '**Study plan** mapped to the official skills outline, adjusted for whether you know Azure DevOps, GitHub, or both.',
          '**Hands-on labs**: a multi-stage YAML pipeline with environments and approvals, a reusable template, a self-hosted agent, a GitHub Actions workflow using OIDC to deploy to Azure, and Key Vault-backed variable groups.',
          '**Practice questions and case studies** reviewed line by line, especially questions that ask for the option with the least administrative effort.',
          '**Weak-area review** after each practice set, with a lab to fix the gap rather than more reading.',
          '**Exam-day tips**: reading case-study requirements before the questions, and spotting answers that mix Azure DevOps and GitHub terms wrongly.',
        ],
      },
      {
        heading: 'AZ-400 study plan by phase',
        steps: [
          'Check prerequisites and current experience with Azure DevOps and GitHub.',
          'Source control and work tracking: branching strategies, PR policies, Boards and GitHub Projects.',
          'Pipelines: YAML structure, stages and jobs, templates, agents, artifacts and deployment patterns.',
          'Security and compliance: service connections, secrets, scanning and policy.',
          'Instrumentation: Application Insights, alerts and KQL basics.',
          'Mixed practice and case studies, then targeted review before booking.',
        ],
      },
      {
        heading: 'Common AZ-400 mistakes',
        bullets: [
          'Studying only Azure DevOps and ignoring GitHub Actions and GitHub security features.',
          'Not understanding the difference between classic release pipelines and multi-stage YAML.',
          'Confusing variable groups, pipeline variables and runtime parameters.',
          'Treating instrumentation as a minor topic and losing marks on KQL and Application Insights questions.',
          'Booking the exam without the AZ-104 or AZ-204 prerequisite planned.',
        ],
      },
      {
        heading: 'A typical AZ-400 lab session',
        paragraphs: [
          "A typical session starts with a question you got wrong, for example which approval mechanism blocks a production deployment until a change ticket is closed. We open your Azure DevOps project, add an environment with a check, run the pipeline and watch it wait. Then we build the same control in GitHub with environment protection rules. Seeing both side by side makes the exam options easy to tell apart.",
        ],
      },
      {
        heading: 'Linked services',
        paragraphs: [
          "If you need the AZ-104 prerequisite first, start with our [AZ-104 preparation](/azure-az-104-certification). For a broad course, see [DevOps training](/devops-training). Engineers already working on Azure pipelines can get [Azure job support](/azure-job-support) for real issues. Before interviews, book a [DevOps mock interview](/devops-mock-interview).",
        ],
      },
    ],
    faqs: [
      {
        question: 'Is AZ-400 being retired?',
        answer:
          "Yes. Microsoft retires the AZ-400 exam, the DevOps Engineer Expert certification and its renewal assessments on 1 February 2027. Pass AZ-400 before that date for it to count. The successor is AZ-401, which leads to the Agentic DevOps Engineer Expert certification and is in beta as of December 2026.",
      },
      {
        question: 'What is AZ-401?',
        answer:
          "Exam AZ-401: Designing and Implementing Microsoft Agentic DevOps Solutions. Passing it earns Microsoft Certified: Agentic DevOps Engineer Expert. As of December 2026 it is in beta, offered in English, with a passing score of 700, and it covers the same five skill areas as AZ-400 with weightings listed in its study guide.",
      },
      {
        question: 'Do you offer Azure DevOps training without the exam?',
        answer:
          "Yes. The labs on this page work as a standalone Azure DevOps course: Boards, Repos, YAML pipelines, Artifacts, GitHub Actions and pipeline security, in your own Azure DevOps organisation.",
      },
      {
        question: 'What is the prerequisite for Azure DevOps Engineer Expert?',
        answer:
          "Microsoft requires an associate certification, currently Azure Administrator Associate (AZ-104) or Azure Developer Associate (AZ-204), alongside passing AZ-400. Confirm the current rules on Microsoft Learn.",
      },
      {
        question: 'Does AZ-400 cover GitHub?',
        answer:
          "Yes. The skills outline includes GitHub repos, GitHub Actions and GitHub security features alongside Azure DevOps. We include labs for both.",
      },
      {
        question: 'Can I take AZ-400 before AZ-104?',
        answer:
          "Microsoft lets you sit the exam, but the Expert certification is awarded only once you also hold the prerequisite associate certification. Many people plan both together.",
      },
      {
        question: 'Do you use AZ-400 dumps?',
        answer:
          "No. We do not use dumps. Our practice questions and labs teach the reasoning so you can handle new questions and real pipeline work.",
      },
      {
        question: 'Is AZ-400 useful if my company uses Jenkins?',
        answer:
          "Yes. The concepts of branching, pipelines, artifacts and security scanning transfer directly. The certification also helps if you plan to move to a company that uses Microsoft tooling.",
      },
      {
        question: 'What do I need for AZ-400 labs?',
        answer:
          "An Azure subscription, a free Azure DevOps organisation and a GitHub account. We help you set budgets so lab resources do not run up costs, and show you how to clean up after each session.",
      },
    ],
    related: ['/azure-az-104-certification', '/devops-training', '/azure-job-support', '/devops-mock-interview', '/certification-guidance', '/certification-support', '/blog/azure-interview-questions'],
    schema: { type: 'Course', name: 'Azure DevOps Training and AZ-400 / AZ-401 Certification Preparation' },
  },

  // ---------------------------------------------------------------------------
  // Terraform Associate
  // ---------------------------------------------------------------------------
  {
    path: '/terraform-associate-certification',
    cluster: 'certification',
    navLabel: 'Terraform Associate',
    title: 'Terraform Associate Certification: Exam Prep with Labs',
    description:
      "Terraform Associate certification preparation for the HashiCorp exam: state, modules, workspaces and HCP Terraform labs, plus practice questions. No dumps.",
    h1: 'Terraform Associate Certification Preparation',
    intro: [
      "Terraform Associate certification preparation is about knowing exactly how Terraform behaves: what terraform plan reads, when state is locked, how modules pass values, what happens when you run terraform import. The HashiCorp exam tests these details, and so do real jobs.",
      "We prepare you with short, focused labs on AWS, Azure or GCP (whichever you use), plus practice questions and a review of your weak areas. Sessions fit IST, US and UK working hours. We do not use exam dumps.",
    ],
    highlights: ['HashiCorp exam objectives', 'Labs on AWS, Azure or GCP', 'State & module deep dives', 'No exam dumps', 'Flexible scheduling'],
    sections: [
      {
        heading: 'Who the Terraform Associate is for',
        paragraphs: [
          "The HashiCorp Certified: Terraform Associate is an entry-level certification for cloud engineers, DevOps engineers, developers and operations staff who use or plan to use Terraform for infrastructure as code.",
          "It is a good first IaC credential and shows up in DevOps, cloud engineer and platform engineer job posts. It is also a natural partner to a cloud certification such as SAA-C03 or AZ-104, because most cloud teams provision through Terraform.",
        ],
      },
      {
        heading: 'Terraform Associate exam overview',
        paragraphs: [
          "The exam is run by HashiCorp and taken online with a proctor. Questions are objective-style, such as multiple choice and multiple select. HashiCorp publishes exam objectives that cover these topic areas:",
        ],
        bullets: [
          '**Infrastructure as code concepts** and the purpose of Terraform, including multi-cloud and provider-agnostic use.',
          '**Terraform basics** – providers, the dependency lock file, provisioners and when to avoid them.',
          '**Core workflow** – init, validate, fmt, plan, apply and destroy.',
          '**Working outside the core workflow** – import, state commands, taint/replace behaviour, and debugging with TF_LOG.',
          '**Modules** – sources, inputs and outputs, versioning and the public registry.',
          '**State** – backends, locking, remote state, drift and sensitive data in state.',
          '**Configuration** – variables, outputs, locals, data sources, functions, dynamic blocks, count and for_each.',
          '**HCP Terraform capabilities** – workspaces, remote runs, policy and private registry concepts.',
        ],
      },
      {
        heading: 'Exam version and logistics',
        paragraphs: [
          "HashiCorp releases new versions of the Terraform Associate exam, and the fee, duration and question count can change with them. Check the official HashiCorp certification page for the current exam version, objectives and booking details. We align our study plan with whichever version you will sit. If you are close to a version change, we help you decide whether to book now or wait for the new objectives.",
        ],
      },
      {
        heading: 'How we prepare you',
        bullets: [
          '**Study plan** that follows the current official objectives and skips what you already use daily.',
          '**Hands-on labs**: a remote backend with locking, a reusable module with typed variables and validation, for_each over a map, importing an existing resource, and recovering from a stuck state lock.',
          '**Practice questions** that test exact behaviour, for example what terraform plan -refresh-only does or where provider versions are pinned.',
          '**Weak-area review** after each set, followed by a quick lab to confirm the concept.',
          '**Exam-day tips**: reading every option in multiple-select questions, and trusting what you saw in your lab over what you half-remember from a video.',
        ],
      },
      {
        heading: 'Study plan by phase',
        steps: [
          'Setup: install Terraform, configure one cloud provider and a remote backend.',
          'Core workflow and configuration language: variables, outputs, locals, expressions and functions.',
          'State: remote state, locking, state commands, import and drift.',
          'Modules: writing, versioning and consuming modules from the registry.',
          'HCP Terraform and workspaces: what each feature does and when you would use it.',
          'Mixed practice questions and a final review of weak objectives.',
        ],
      },
      {
        heading: 'Common mistakes',
        bullets: [
          'Mixing up CLI workspaces with HCP Terraform workspaces.',
          'Not knowing which commands change state and which only read it.',
          'Confusing count and for_each, and what happens to resources when list order changes.',
          'Assuming secrets are safe in state because a variable is marked sensitive.',
          'Studying only theory and never running terraform import or state mv.',
        ],
      },
      {
        heading: 'A quick state self-test',
        paragraphs: [
          "A quick self-test we use: rename a resource in your code and run terraform plan. If you cannot predict that Terraform wants to destroy and recreate it, and explain how a moved block or terraform state mv avoids that, the state objectives need more lab time.",
        ],
      },
      {
        heading: 'Keep building after the exam',
        paragraphs: [
          "For deeper project work, see our [Terraform training](/terraform-training). If you are fighting a real lock or state issue at work, read our guide to [Terraform state lock errors](/blog/terraform-state-lock-errors) or get [DevOps job support](/devops-job-support). Before interviews, practise with our [Terraform interview questions](/blog/terraform-interview-questions).",
        ],
      },
    ],
    faqs: [
      {
        question: 'Is Terraform Associate worth it for DevOps engineers?',
        answer:
          "It is a widely recognised IaC credential and a useful addition to a cloud certification. Its main value is forcing you to learn Terraform behaviour precisely, which helps in interviews and daily work.",
      },
      {
        question: 'Which cloud provider should I use for Terraform practice?',
        answer:
          "The exam is not tied to one cloud. Use whichever you work with or plan to work with. We run labs on AWS, Azure or GCP.",
      },
      {
        question: 'Which Terraform Associate exam version should I prepare for?',
        answer:
          "Check the HashiCorp certification page for the version currently offered. Objectives differ slightly between versions, and we follow the one you will sit.",
      },
      {
        question: 'Are there hands-on tasks in the Terraform Associate exam?',
        answer:
          "The Associate exam uses objective-style questions rather than live lab tasks. Hands-on practice is still the fastest way to answer them correctly.",
      },
      {
        question: 'Do you provide Terraform Associate dumps?',
        answer:
          "No. We do not use dumps. We give you labs and our own practice questions so you understand Terraform rather than memorise answers.",
      },
      {
        question: 'Can I combine Terraform prep with a cloud certification?',
        answer:
          "Yes. Many candidates pair it with AWS, Azure or GCP preparation. We can build a combined plan so the labs support both exams.",
      },
    ],
    related: ['/terraform-training', '/blog/terraform-state-lock-errors', '/blog/terraform-interview-questions', '/devops-job-support', '/certification-guidance', '/certification-support', '/gcp-associate-cloud-engineer-certification'],
    schema: { type: 'Course', name: 'HashiCorp Terraform Associate Certification Preparation' },
  },

  // ---------------------------------------------------------------------------
  // Google Cloud ACE
  // ---------------------------------------------------------------------------
  {
    path: '/gcp-associate-cloud-engineer-certification',
    cluster: 'certification',
    navLabel: 'Google Cloud ACE',
    title: 'Associate Cloud Engineer Certification Prep (Google Cloud)',
    description:
      "GCP Associate Cloud Engineer certification prep: exam format and fees, gcloud commands, IAM, VPC and GKE labs, and practice questions with answers. No dumps.",
    h1: 'Google Cloud (GCP) Associate Cloud Engineer Certification Preparation',
    intro: [
      "Google Cloud Associate Cloud Engineer preparation needs more command-line practice than most people expect. The exam asks how you would deploy, configure and secure resources, and many answers depend on knowing the right gcloud, gsutil or kubectl command and the right IAM role.",
      "We prepare you with labs in your own Google Cloud project, practice questions mapped to the official exam guide, and regular review of the topics you miss. Sessions run in IST, US and UK hours. We do not use exam dumps.",
    ],
    highlights: ['Official ACE exam sections', 'gcloud CLI practice', 'GKE & Compute Engine labs', 'No exam dumps', 'IST, US & UK shifts'],
    sections: [
      {
        heading: 'Who the Associate Cloud Engineer certification is for',
        paragraphs: [
          "The Google Cloud Certified Associate Cloud Engineer (ACE) is for people who deploy applications, monitor operations and manage enterprise solutions on Google Cloud. It suits cloud engineers, system administrators, DevOps engineers and developers working with GCP.",
          "It is a common requirement for GCP cloud engineer and cloud operations roles, and a good base before professional-level exams such as Professional Cloud Architect or Professional Data Engineer.",
        ],
      },
      {
        heading: 'ACE exam overview',
        paragraphs: [
          "The exam is offered by Google Cloud and uses multiple choice and multiple select questions. The official exam guide organises skills into these sections:",
        ],
        bullets: [
          '**Setting up a cloud solution environment** – resource hierarchy (organisation, folders, projects), billing accounts and budgets, enabling APIs, installing and configuring the gcloud CLI.',
          '**Planning and implementing a cloud solution** – Compute Engine, GKE, Cloud Run and Cloud Functions, Cloud Storage classes, Cloud SQL, Spanner, Bigtable and Firestore, VPC and firewall rules, load balancing.',
          '**Ensuring successful operation of a cloud solution** – managed instance groups, GKE node pools and workloads, snapshots and images, Cloud Monitoring and Cloud Logging.',
          '**Configuring access and security** – IAM roles (basic, predefined, custom), service accounts, policy inheritance and audit logs.',
        ],
      },
      {
        heading: 'Associate Cloud Engineer exam format, fee and validity',
        paragraphs: [
          "These are the details on Google Cloud's Associate Cloud Engineer certification page as of December 2026. Google changes them from time to time, so check that page before you book.",
        ],
        bullets: [
          '**Length:** 2 hours.',
          '**Questions:** 50 to 60, multiple choice and multiple select.',
          '**Registration fee:** USD 125, plus tax where applicable.',
          '**Languages:** English, Japanese, Spanish and Portuguese.',
          '**Delivery:** online-proctored from home, or at a test centre.',
          '**Prerequisites:** none. Google recommends 6 months or more of hands-on Google Cloud experience.',
          '**Validity:** 3 years.',
        ],
      },
      {
        heading: 'Renewing the Associate Cloud Engineer certification',
        paragraphs: [
          "From 180 days before your certification expires, you can renew by taking either the full exam again or a shorter renewal exam: 1 hour, 20 multiple choice and multiple select questions, USD 75, in English or Japanese. Passing either one gives you another 3 years. Once you pick a path you stay on it until you pass or the certification expires, so decide before you register.",
        ],
      },
      {
        heading: 'Our preparation approach',
        bullets: [
          '**Study plan** built from your background. AWS or Azure engineers get a mapping of familiar services to GCP equivalents to save time.',
          '**Hands-on labs**: create a project hierarchy with budgets, a custom-mode VPC with firewall rules, a managed instance group behind a load balancer, a GKE cluster with a deployment, and a Cloud Run service.',
          '**CLI fluency**: gcloud config configurations, gcloud compute, gcloud container clusters get-credentials, and gcloud storage commands, so command-based questions feel familiar.',
          '**Practice questions and weak-area review**, with a short lab for any concept you miss twice.',
          '**Exam-day tips**: watching for "least privilege", choosing predefined roles over basic ones, and picking the managed option when the question asks for minimal operations work.',
        ],
      },
      {
        heading: 'ACE study plan by phase',
        steps: [
          'Environment setup: projects, billing, APIs, Cloud Shell and gcloud configurations.',
          'Compute: Compute Engine, instance templates and MIGs, GKE, Cloud Run and Cloud Functions.',
          'Storage and databases: choosing between Cloud Storage, Cloud SQL, Spanner, Bigtable, Firestore and BigQuery.',
          'Networking: VPCs, subnets, firewall rules, Cloud NAT and load balancers.',
          'IAM and operations: roles, service accounts, logging, monitoring and alerts.',
          'Full practice sets, then targeted review before you book.',
        ],
      },
      {
        heading: 'gcloud commands to know for the Associate Cloud Engineer exam',
        paragraphs: [
          "Many questions describe a task and offer four commands that look almost the same. Run each of these in your own project until you can read them at a glance:",
        ],
        bullets: [
          '`gcloud config configurations create dev` and `gcloud config set project PROJECT_ID`: switch between projects and accounts without mistakes.',
          '`gcloud projects add-iam-policy-binding PROJECT_ID --member=user:dev@example.com --role=roles/run.developer`: grant a predefined role at project level.',
          '`gcloud iam service-accounts add-iam-policy-binding SA_EMAIL --member=user:dev@example.com --role=roles/iam.serviceAccountUser`: let someone act as one service account, not all of them.',
          '`gcloud compute instances create web-1 --zone=asia-south1-a --machine-type=e2-medium --no-address`: a VM with no external IP.',
          '`gcloud compute instance-groups managed set-autoscaling`: autoscaling for a managed instance group.',
          '`gcloud container clusters get-credentials CLUSTER --region=REGION`: point kubectl at a GKE cluster.',
          '`gcloud run deploy SERVICE --image=IMAGE --region=REGION`: deploy to Cloud Run.',
          '`gcloud storage cp` and `gcloud storage buckets update --default-storage-class=NEARLINE`: copy objects and change a bucket\'s default class.',
        ],
      },
      {
        heading: 'Associate Cloud Engineer practice questions with answers',
        paragraphs: [
          "Four questions written in the style of the exam, with the reasoning we look for in review sessions. They are our own questions, not copied from any exam.",
          "**1. A developer must deploy new revisions to an existing Cloud Run service in one project, but must not be able to change IAM. What do you grant?** `roles/run.developer` on the project (or on the service), plus `roles/iam.serviceAccountUser` on the service account the Cloud Run service runs as, because deploying needs permission to act as that account. Not Editor, and not Owner.",
          "**2. VMs without external IPs must download OS updates from the internet. What is the simplest option?** Cloud NAT on the VPC's Cloud Router for that region. The VMs keep no external IP, and nothing on the internet can start a connection to them.",
          "**3. Compliance logs must be kept for 7 years and will almost never be read. Which Cloud Storage class keeps the cost lowest?** Archive. It has the lowest storage price and a 365-day minimum storage duration, which does not matter for data kept for years. Coldline (90-day minimum) and Nearline (30-day minimum) cost more per GB stored.",
          "**4. An app needs a relational database with strong consistency across regions on several continents. Which service?** Spanner. Cloud SQL is regional, Bigtable is wide-column NoSQL, and Firestore is a document database.",
        ],
      },
      {
        heading: 'Associate Cloud Engineer vs Cloud Digital Leader vs Professional Cloud Architect',
        bullets: [
          '**Cloud Digital Leader** is the foundational certification. It tests what Google Cloud products do and why a business would use them, with no hands-on configuration. Good for managers, sales and people new to cloud.',
          '**Associate Cloud Engineer** is hands-on: deploying, operating and securing resources, often from the command line. It is the usual first certification for engineers.',
          '**Professional Cloud Architect** tests design decisions across whole systems, including case studies. Most people take it after the Associate exam and some real project work.',
        ],
      },
      {
        heading: 'Common ACE mistakes',
        bullets: [
          'Granting basic roles like Editor when a predefined role fits the requirement.',
          'Confusing service account roles: using a service account vs being able to act as one.',
          'Not knowing which database fits global consistency, wide-column, or relational needs.',
          'Forgetting that firewall rules in GCP apply at the VPC level and use network tags or service accounts as targets.',
          'Relying only on the console and never running gcloud commands.',
        ],
      },
      {
        heading: 'A sample IAM review question',
        paragraphs: [
          "A typical review question: a developer needs to deploy to Cloud Run in one project but must not change IAM. Which role do you grant, and at which level of the hierarchy? The answer is practice question 1 above. In a session we go one step further: grant the roles in your own project, then sign in as the developer and check what they can and cannot do.",
        ],
      },
      {
        heading: 'Next steps with CloudOpsDesk',
        paragraphs: [
          "If you work across clouds, our [cloud job support](/cloud-job-support) covers real GCP, AWS and Azure issues. GKE users can strengthen their Kubernetes base with [CKA certification training](/cka-certification-training). Add [Terraform Associate preparation](/terraform-associate-certification) if your team provisions GCP with Terraform, and book a [mock interview](/mock-interview-preparation) once you start applying.",
        ],
      },
    ],
    faqs: [
      {
        question: 'Is the Google Cloud Associate Cloud Engineer exam hard?',
        answer:
          "It is an associate exam, but it covers many services and expects you to know commands and IAM details. Candidates who practise in a real project find it much more manageable.",
      },
      {
        question: 'Do I need experience before ACE preparation?',
        answer:
          "Google recommends some hands-on Google Cloud experience. If you are new, we start with core concepts and labs before moving to exam practice.",
      },
      {
        question: 'I know AWS. How do I prepare for GCP ACE faster?',
        answer:
          "We map AWS services to GCP equivalents (for example EC2 to Compute Engine, S3 to Cloud Storage, EKS to GKE) and focus on what differs, such as the project hierarchy and IAM model.",
      },
      {
        question: 'Do you use ACE exam dumps?',
        answer:
          "No. We do not use dumps. Our practice questions and labs build real GCP skills that also help in interviews.",
      },
      {
        question: 'How much does the Associate Cloud Engineer exam cost, and how long is it?',
        answer:
          "As of December 2026, Google Cloud lists a USD 125 registration fee (plus tax) for a 2-hour exam with 50 to 60 questions. The renewal exam is USD 75 for 1 hour. Check the official certification page before booking, as these can change.",
      },
      {
        question: 'What should I take after Associate Cloud Engineer?',
        answer:
          "Common next steps are Professional Cloud Architect, Professional Cloud DevOps Engineer or Professional Data Engineer, depending on your role. We can help you plan the order.",
      },
    ],
    related: ['/cloud-job-support', '/cka-certification-training', '/terraform-associate-certification', '/mock-interview-preparation', '/certification-guidance', '/certification-support'],
    schema: { type: 'Course', name: 'Google Cloud Associate Cloud Engineer Certification Preparation' },
  },
];

export default pages;
