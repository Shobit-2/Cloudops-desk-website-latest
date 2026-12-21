import type { LandingPageData } from './types';

const pages: LandingPageData[] = [
  // ---------------------------------------------------------------- HUB
  {
    path: '/training',
    cluster: 'training',
    navLabel: 'IT Training Programs',
    title: 'IT Training Online in India | CloudOpsDesk',
    description:
      'IT training online in India: live DevOps, cloud, Kubernetes, data and AI/ML classes with working engineers, hands-on labs and IT courses with job support after.',
    h1: 'IT Training Online: Live, Hands-On Courses With Job Support After',
    intro: [
      'CloudOpsDesk runs IT training online in India for people who want to do the work, not just watch videos about it. Classes are live. Your trainer is an engineer who uses these tools at work. You build things in your own lab, break them, and fix them with help.',
      'Training does not stop at the last module. When you finish, you can move into interview preparation, resume help and, if you want it, job support for your first months in a new role. That is why many learners see these as IT courses with job support rather than a one-time class.',
    ],
    highlights: [
      'Live 1-on-1 or small-group classes',
      'Labs on real cloud accounts',
      'Resume-ready projects',
      'IST, US & UK time slots',
      'Interview prep and optional job support',
    ],
    sections: [
      {
        heading: 'How our IT training online works',
        paragraphs: [
          'Each course mixes short explanations with long hands-on blocks. The trainer shares a screen, then you repeat the task on your own machine or cloud account while they watch and correct.',
        ],
        bullets: [
          '**Live sessions:** 1-on-1 for a fully custom pace, or a small group if you prefer learning with others. Ask us which option is open for your course.',
          '**Working engineers as trainers:** people who handle pipelines, clusters and data jobs in real teams, so examples come from actual tickets and outages.',
          '**Real cloud labs:** you work in your own AWS, Azure or GCP account (free tier or trial where possible). We show you how to set billing alerts and clean up resources so you do not get surprise bills.',
          '**Projects for your resume:** every course ends with a project you can push to GitHub and explain line by line in an interview.',
          '**After the course:** mock interviews, resume and LinkedIn review, and optional on-job support once you start work.',
        ],
      },
      {
        heading: 'Who these IT courses are for',
        bullets: [
          '**Freshers** who know basic programming and want a first role in DevOps, cloud or data. Pair the course with our [fresher IT resume writing](/fresher-it-resume-writing) service.',
          '**Career switchers** from support, testing, networking or non-IT roles who need a structured path and real projects to show.',
          '**Working professionals** who are moving to a new stack at work, for example from Jenkins to GitHub Actions, or from VMs to Kubernetes.',
          '**Teams** that need the same skills across several engineers. See our [corporate training](/corporate-training) page for team programs built around your stack.',
        ],
      },
      {
        heading: 'Our training courses',
        bullets: [
          '[DevOps training](/devops-training): Linux, Git, CI/CD, Docker, Kubernetes, Terraform, Ansible, monitoring and a capstone project.',
          '[AWS training](/aws-training): IAM, VPC, EC2, S3, RDS, Lambda, containers on ECS/EKS, infrastructure as code and cost control.',
          '[Azure training](/azure-training): Entra ID, networking, VMs, App Service, AKS, Bicep and Azure DevOps pipelines.',
          '[Kubernetes training](/kubernetes-training): cluster architecture, workloads, networking, storage, security, Helm and troubleshooting.',
          '[Terraform training](/terraform-training): HCL, providers, state, modules, workspaces, CI pipelines, testing and policy as code.',
          '[Data engineering training](/data-engineering-training): SQL, Python, PySpark, Airflow, Kafka, dbt, Snowflake or Databricks, and a full pipeline project.',
          '[AI/ML training](/ai-ml-training): Python, machine learning, deep learning, LLM apps with RAG, vector databases, MLOps and deployment.',
        ],
      },
      {
        heading: 'What happens after training',
        paragraphs: [
          'Finishing a syllabus is only half the goal. The other half is getting hired and doing well in the first few months.',
        ],
        steps: [
          'We review your project and help you describe it clearly on your resume.',
          'You practise with [mock interviews](/mock-interview-preparation) that match the role you are targeting.',
          'We help refresh your resume and LinkedIn profile around the skills you just learned.',
          'Once you join a company, you can choose [online job support](/job-support): an engineer pairs with you on your real tasks while you stay in control of your system and code.',
        ],
      },
      {
        heading: 'Training vs. certification prep',
        paragraphs: [
          'Our courses teach you to do the job. Certification prep teaches you to pass a specific exam. They overlap, but they are not the same. If you have an exam date in mind, look at our [certification guidance](/certification-guidance) as well. Many learners take a course first and then do focused exam prep.',
        ],
      },
      {
        heading: 'How to get started',
        steps: [
          'Message us with your background, the course you want and your preferred time zone.',
          'We have a short call to check your current level and goals.',
          'We suggest a format (1-on-1 or group) and share current schedules and fees.',
          'You set up your lab accounts with our checklist and start the first session.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Is your IT training online only, or are there classroom batches?',
        answer:
          'All our training is delivered online through live video sessions. This lets us run classes in IST as well as US and UK time slots.',
      },
      {
        question: 'Do your IT courses come with job support?',
        answer:
          'Yes, as an option. After training you can take interview preparation, resume help and later on-job support. We do not promise placement, but we help you prepare well for interviews and for the work itself.',
      },
      {
        question: 'How long does each course take?',
        answer:
          'Most programs take 4 to 12 weeks at about 6-8 hours a week (an hour on weekdays plus weekend practice): Terraform about 3-4 weeks, Kubernetes 5-6, AWS or Azure 6-8, and DevOps, data engineering or AI/ML 10-12. With more time each week you finish sooner; we agree a plan in the first session.',
      },
      {
        question: 'Do I need to pay for cloud accounts during training?',
        answer:
          'Most labs fit within free tiers or trial credits, but some services (for example managed Kubernetes or NAT gateways) can cost money. We show you how to set budget alerts and tear down resources after each lab.',
      },
      {
        question: 'Which course should I start with?',
        answer:
          'If you are new to infrastructure, DevOps training gives the widest base. If you already know Linux and scripting, a focused AWS, Azure or Kubernetes course may suit you better. Tell us your background and we will suggest an order.',
      },
      {
        question: 'Do you offer weekend classes?',
        answer: 'Ask us. Slots depend on trainer availability and the format you choose.',
      },
    ],
    related: ['/devops-training', '/aws-training', '/corporate-training', '/certification-guidance', '/tech-mentorship', '/job-support'],
    schema: { type: 'Service', name: 'IT Training Online' },
  },

  // ---------------------------------------------------------------- DEVOPS
  {
    path: '/devops-training',
    cluster: 'training',
    navLabel: 'DevOps Training',
    title: 'DevOps Training Online | Live Classes | CloudOpsDesk',
    description:
      'DevOps training online with live classes: Linux, Git, CI/CD, Docker, Kubernetes, Terraform, Ansible and cloud, plus interview preparation and resume help.',
    h1: 'DevOps Training Online With Hands-On Labs and Interview Prep',
    intro: [
      'Our DevOps training online takes you from Linux basics to deploying a containerised app on Kubernetes through an automated pipeline. Every topic is taught live by a working DevOps engineer, and every topic ends with you doing it yourself.',
      'People often search for a DevOps course with placement assistance. We do not promise placement. What we do offer is interview preparation and resume help after the course, so you can explain your work clearly and handle technical rounds.',
    ],
    highlights: ['Live classes with DevOps engineers', 'Module-by-module labs', 'Capstone CI/CD project', 'Interview prep and resume help'],
    sections: [
      {
        heading: 'Who this DevOps course is for',
        bullets: [
          'System admins and support engineers who want to move into DevOps or SRE roles.',
          'Developers who want to own their build, deploy and monitoring setup.',
          'Testers who already write automation and want to work on pipelines.',
          'Freshers with some scripting knowledge who are ready to put in steady practice.',
        ],
      },
      {
        heading: 'Prerequisites',
        paragraphs: [
          'You should be comfortable using a computer terminal and have basic programming logic (loops, conditions, variables) in any language. A laptop with at least 8 GB RAM helps with local Docker and Kubernetes labs. No prior cloud experience is needed.',
        ],
      },
      {
        heading: 'DevOps training syllabus',
        steps: [
          '**Linux and shell:** file system, permissions, processes, systemd, networking commands (ss, curl, dig), package managers and Bash scripting with exit codes and error handling.',
          '**Git:** branching, merge vs. rebase, resolving conflicts, pull requests, tags and a simple branching strategy for a team.',
          '**CI/CD:** Jenkins pipelines (declarative Jenkinsfile, agents, credentials) and GitHub Actions workflows; build, test, scan and deploy stages; artifacts and versioning.',
          '**Docker:** images vs. containers, writing lean Dockerfiles, multi-stage builds, volumes, networks, Docker Compose and pushing to a registry.',
          '**Kubernetes:** Pods, Deployments, Services, Ingress and Gateway API, ConfigMaps, Secrets, probes, resource limits, Helm charts, and debugging CrashLoopBackOff and ImagePullBackOff.',
          '**Terraform:** providers, resources, variables, outputs, remote state with locking, modules, and plan/apply in a pipeline.',
          '**Ansible:** inventory, playbooks, roles, handlers, templates and idempotent server configuration.',
          '**Cloud basics (AWS focus):** IAM, VPC, EC2, S3, load balancers and a managed Kubernetes cluster.',
          '**Monitoring and logging:** Prometheus metrics, Grafana dashboards, alert rules, and centralised logs with the ELK/EFK stack or CloudWatch.',
          '**Capstone project:** build a full delivery pipeline for a sample microservice app (described below).',
        ],
      },
      {
        heading: 'Projects you build',
        bullets: [
          'A Bash script that checks disk, memory and service health on a Linux server and sends an alert.',
          'A Jenkins or GitHub Actions pipeline that builds a Docker image, runs tests, scans the image and pushes it to a registry.',
          'Terraform code that creates a VPC, subnets and a Kubernetes cluster on AWS, with state stored remotely.',
          '**Capstone:** code push triggers a pipeline that builds, tests and deploys the app to Kubernetes with Helm, with Prometheus and Grafana watching it. You document the design in a README you can share with recruiters.',
        ],
      },
      {
        heading: 'A typical DevOps lab session',
        paragraphs: [
          'Say the topic is Docker in a pipeline. The trainer starts with a working Jenkinsfile, then removes one piece: the registry credentials. Your build now fails with an authentication error at the push stage. You read the console log, find which step failed, add the credentials binding correctly and rerun. Next, the image is 1 GB because the Dockerfile copies the whole repo; you rewrite it as a multi-stage build and compare sizes. Small, real problems like these come up again in interviews and on the job.',
        ],
      },
      {
        heading: 'How classes run',
        paragraphs: [
          'Classes are live on video, either 1-on-1 or in a small group. The trainer explains a concept briefly, demonstrates it, then you do it on your own setup while sharing your screen. When something breaks, you debug it together. That debugging is where most of the learning happens. If you want session recordings, ask us about it when you enrol.',
        ],
      },
      {
        heading: 'After the course: interview preparation and resume help',
        paragraphs: [
          'Once you finish, you can book a [DevOps mock interview](/devops-mock-interview) with scenario questions on pipelines, Kubernetes and Terraform. We can also rework your CV through [DevOps resume writing](/devops-resume-writing) so your capstone project reads like real experience. For a head start, read our list of [DevOps interview questions](/blog/devops-interview-questions-2026). If you land a role and need help with tasks in the first months, [DevOps job support](/devops-job-support) is available.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Is this a DevOps course with placement assistance?',
        answer:
          'We do not guarantee or arrange placement. After the course we provide interview preparation, mock interviews and resume help, which is what most learners need to clear DevOps interviews on their own.',
      },
      {
        question: 'How long is the DevOps training online?',
        answer:
          'Typically 10-12 weeks at about 6-8 hours a week (an hour on weekdays plus weekend practice). If you already use Linux and Git at work it is often closer to 8 weeks.',
      },
      {
        question: 'Do I need coding knowledge to learn DevOps?',
        answer:
          'You need basic scripting logic. You do not need to be a developer, but you will write Bash, YAML and some Python or Groovy during the course.',
      },
      {
        question: 'Which CI/CD tools are covered, Jenkins or GitHub Actions?',
        answer:
          'Both. Jenkins is still common in Indian service companies, and GitHub Actions is widespread in product teams. If your target job uses GitLab CI or Azure Pipelines, tell us and we can adjust the labs.',
      },
      {
        question: 'What does a DevOps engineer do day to day?',
        answer:
          'Typical work includes keeping CI/CD pipelines green, writing Terraform for new environments, handling Kubernetes deployments and alerts, and helping developers ship safely. The course mirrors that mix so you know what the job feels like before your first interview.',
      },
      {
        question: 'Are weekend batches available?',
        answer: 'Ask us. Weekend and evening slots depend on current trainer schedules.',
      },
      {
        question: 'Can I get a certification after this course?',
        answer:
          'The course prepares you for the work. If you also want an exam such as CKA or Terraform Associate, see our [CKA certification training](/cka-certification-training) for focused prep.',
      },
    ],
    related: ['/devops-mock-interview', '/devops-resume-writing', '/devops-job-support', '/kubernetes-training', '/terraform-training', '/blog/devops-interview-questions-2026', '/blog/jenkins-interview-questions', '/blog/jenkins-pipeline-failures', '/terraform-associate-certification'],
    schema: { type: 'Course', name: 'DevOps Training Online' },
  },

  // ---------------------------------------------------------------- AWS
  {
    path: '/aws-training',
    cluster: 'training',
    navLabel: 'AWS Training',
    title: 'AWS Training Online | Hands-On Labs | CloudOpsDesk',
    description:
      'AWS training online with live labs: IAM, VPC, EC2, S3, RDS, Lambda, ECS/EKS, CloudFormation or Terraform, CloudWatch and cost control, plus interview prep.',
    h1: 'AWS Training Online: Build Real Infrastructure, Not Slides',
    intro: [
      'This AWS training online is for people who want to design and run workloads on AWS with confidence. You work in your own AWS account from the first class, guided live by an engineer who manages AWS environments at work.',
      'By the end you will have built a three-tier app, a serverless API and a container platform, all defined as code and monitored with CloudWatch.',
    ],
    highlights: ['Your own AWS account labs', 'Live sessions with cloud engineers', 'Infrastructure as code', 'Cost and security habits'],
    sections: [
      {
        heading: 'Who should take this AWS course',
        bullets: [
          'Engineers moving from on-premise servers or another cloud to AWS.',
          'Developers who deploy to AWS but do not fully understand the networking and IAM underneath.',
          'DevOps learners who want deeper AWS skills than a general course gives.',
          'Anyone planning the AWS Solutions Architect Associate exam who wants hands-on practice first.',
        ],
        paragraphs: [
          'If you work for a US or UK client and your team is moving workloads to AWS, tell us the services in use. We can weight the labs toward them, for example more ECS and RDS, or more Lambda and DynamoDB.',
        ],
      },
      {
        heading: 'Prerequisites',
        paragraphs: [
          'Basic Linux commands and a general idea of how web apps work (client, server, database). You will need an AWS account with a payment method; we help you set up a budget alert and MFA on the root user before any lab.',
        ],
      },
      {
        heading: 'AWS training syllabus',
        steps: [
          '**IAM:** users, groups, roles, policies, permission boundaries, reading an AccessDenied error and fixing the policy.',
          '**VPC:** CIDR planning, public and private subnets, route tables, internet and NAT gateways, security groups vs. NACLs, VPC endpoints.',
          '**EC2:** instance types, AMIs, user data, EBS volumes and snapshots, Auto Scaling groups and Application Load Balancers.',
          '**S3:** buckets, storage classes, lifecycle rules, versioning, bucket policies, encryption and static website hosting with CloudFront.',
          '**RDS:** engines, Multi-AZ, read replicas, parameter groups, backups and connecting securely from private subnets.',
          '**Lambda and serverless:** functions, triggers, API Gateway, environment variables, IAM execution roles and common timeout issues.',
          '**Containers:** ECR, ECS on Fargate, and an introduction to EKS with node groups and the AWS Load Balancer Controller.',
          '**Infrastructure as code:** CloudFormation templates and stacks, an introduction to AWS CDK, and the same setup in Terraform for comparison.',
          '**CloudWatch:** metrics, logs, alarms, dashboards and a look at CloudTrail for auditing.',
          '**Cost management:** Cost Explorer, budgets, tagging, right-sizing and spotting common bill surprises like idle NAT gateways.',
        ],
      },
      {
        heading: 'Projects you build',
        bullets: [
          'A three-tier web app: ALB in public subnets, EC2 Auto Scaling group in private subnets, RDS in isolated subnets.',
          'A serverless API using API Gateway, Lambda and DynamoDB, deployed with CDK or CloudFormation.',
          'A containerised service on ECS Fargate with images pulled from ECR and logs in CloudWatch.',
          'A cost and security review of your own account using budgets, tags and IAM Access Analyzer.',
        ],
      },
      {
        heading: 'AWS mistakes you learn to catch',
        paragraphs: [
          'Much of the course is spent on problems that confuse people in their first AWS role. We set them up on purpose so you meet them in class first.',
        ],
        bullets: [
          'An EC2 instance in a private subnet cannot reach the internet because the route table has no NAT gateway route.',
          'A Lambda function times out because it sits in a VPC without a path to the service it calls.',
          'An S3 upload fails with AccessDenied even though the IAM policy looks right, because the bucket policy or KMS key policy blocks it.',
          'An ALB health check marks every target unhealthy because the security group or health check path is wrong.',
          'A CloudFormation stack is stuck in UPDATE_ROLLBACK_FAILED and you need to recover it without deleting production data.',
        ],
      },
      {
        heading: 'How classes run',
        paragraphs: [
          'Sessions are live and hands-on, 1-on-1 or in a small group, in IST, US or UK time slots. You build everything in your own account while the trainer watches and helps you read errors. After each lab, you tear resources down so costs stay low. Ask us if you need recordings.',
        ],
      },
      {
        heading: 'After the course',
        paragraphs: [
          'If you want a certification, continue with [AWS Solutions Architect Associate prep](/aws-solutions-architect-associate-certification), or later the [AWS DevOps Engineer Professional](/aws-devops-engineer-professional-certification) track. For interviews, read our [AWS interview questions](/blog/aws-interview-questions) and book a mock interview. Once you are working on AWS projects, [AWS job support](/aws-job-support) is there if you get stuck on a real task.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Is this AWS training online suitable for beginners?',
        answer:
          'Yes, if you know basic Linux and how web apps work. We start with IAM and networking because most AWS problems later come from gaps there.',
      },
      {
        question: 'Will I pay AWS charges during the course?',
        answer:
          'Some labs use services outside the free tier, such as NAT gateways, RDS Multi-AZ or EKS. Costs stay small if you delete resources after each lab, and we show you how to set budget alerts first.',
      },
      {
        question: 'Does the course prepare me for the AWS Solutions Architect Associate exam?',
        answer:
          'It covers most of the hands-on skills behind the exam. For exam-specific practice, add our certification prep. Always check the official AWS exam guide for the current domains.',
      },
      {
        question: 'Do you teach Terraform or CloudFormation?',
        answer: 'Both. CloudFormation and CDK are AWS-native; Terraform is widely used across clouds. You build the same stack in each to see the difference.',
      },
      {
        question: 'How long does AWS training take?',
        answer: 'Typically 6-8 weeks at about 6-8 hours a week (an hour on weekdays plus weekend practice). Engineers already working near AWS often finish in 4-5 weeks.',
      },
      {
        question: 'Do you cover AWS networking in depth?',
        answer:
          'Yes. VPC design is one of the longest modules because routing, security groups and endpoints cause most real AWS outages and many interview questions. You will draw your network before building it and explain each route table entry.',
      },
      {
        question: 'Can I join weekend sessions?',
        answer: 'Ask us about current weekend and evening slots.',
      },
    ],
    related: ['/aws-solutions-architect-associate-certification', '/aws-devops-engineer-professional-certification', '/aws-job-support', '/terraform-training', '/blog/aws-interview-questions'],
    schema: { type: 'Course', name: 'AWS Training Online' },
  },

  // ---------------------------------------------------------------- AZURE
  {
    path: '/azure-training',
    cluster: 'training',
    navLabel: 'Azure Training',
    title: 'Azure Training Online: Admin & Infrastructure Labs (AZ-104)',
    description:
      'Azure training online for admins and cloud engineers: Entra ID, RBAC, VNets, AKS, Bicep, live labs and an AZ-104 pathway. Azure DevOps course separate.',
    h1: 'Azure Training Online with Live Labs',
    intro: [
      'Our Azure training online covers running infrastructure on Microsoft Azure, with an introduction to deploying to it through pipelines. You learn live from an engineer who works with Azure subscriptions daily. For a full course on pipelines, Boards and release processes, see our [Azure DevOps training](/azure-az-400-certification).',
      'Many Indian IT teams serve enterprise clients that standardise on Microsoft. This course is built around the tasks those teams actually get: setting up RBAC, networking for private apps, AKS clusters and YAML pipelines.',
    ],
    highlights: ['Labs in your own subscription', 'Identity, networking and AKS', 'Bicep and Terraform', 'AZ-104 pathway'],
    sections: [
      {
        heading: 'Who this course suits',
        bullets: [
          'Windows or VMware admins moving into cloud roles.',
          'AWS engineers who now have Azure clients and need to map concepts across.',
          '.NET and Java developers who deploy to App Service or AKS.',
          'Build and release engineers moving from classic release pipelines to YAML pipelines.',
        ],
        paragraphs: [
          'You do not need to choose between "Azure admin" and "Azure DevOps" tracks up front. Most roles want a bit of both, and the course is built that way. If you only need one side, we can trim the other.',
        ],
      },
      {
        heading: 'Prerequisites',
        paragraphs: [
          'Basic networking (IP addresses, subnets, DNS) and comfort with either PowerShell or Bash. You need an Azure subscription; a free account or Pay-As-You-Go with a budget alert works for most labs.',
        ],
      },
      {
        heading: 'Azure training syllabus',
        steps: [
          '**Identity:** Microsoft Entra ID users and groups, RBAC role assignments at different scopes, managed identities and service principals.',
          '**Governance:** management groups, subscriptions, resource groups, tags, Azure Policy and resource locks.',
          '**Networking:** VNets, subnets, NSGs, VNet peering, Private Endpoints, Azure DNS, Application Gateway and Load Balancer.',
          '**Compute:** Virtual Machines, VM Scale Sets, App Service plans and deployment slots, Azure Functions.',
          '**Storage and data:** storage accounts, blob tiers, SAS tokens, Azure Files and Azure SQL Database basics.',
          '**Containers:** Azure Container Registry, AKS cluster creation, node pools, ingress and connecting AKS to ACR.',
          '**Infrastructure as code:** ARM templates, Bicep and Terraform with the azurerm provider.',
          '**Monitoring:** Azure Monitor, Log Analytics workspaces, KQL queries, alerts and Application Insights.',
          '**Azure DevOps:** Boards and Repos basics, YAML pipelines, stages and environments, service connections, variable groups, Key Vault integration and approvals.',
        ],
      },
      {
        heading: 'Projects you build',
        bullets: [
          'A hub-and-spoke network with peering and a private App Service reachable only through a Private Endpoint.',
          'A Bicep template that deploys a web app, storage account and Key Vault with managed identity access.',
          'An Azure DevOps YAML pipeline that builds a container, pushes it to ACR and deploys to AKS with a manual approval before production.',
          'A Log Analytics dashboard and alert that catches failed requests from Application Insights.',
        ],
      },
      {
        heading: 'Real Azure tasks we practise',
        paragraphs: [
          'Enterprise Azure work is often less about creating resources and more about permissions, networking and governance. These are typical tickets we turn into labs:',
        ],
        bullets: [
          'A pipeline fails with an authorization error because the service connection\'s service principal has no role on the target resource group.',
          'An App Service cannot reach a SQL database after public access was disabled, so you add VNet integration and a Private Endpoint and fix the DNS zone link.',
          'An Azure Policy blocks a deployment because a required tag is missing, and you update the Bicep template to pass.',
          'AKS pods fail with ImagePullBackOff because the cluster identity lacks the AcrPull role on the registry.',
          'A Key Vault reference in App Service shows an error until the app\'s managed identity is given access to secrets.',
        ],
      },
      {
        heading: 'How classes run',
        paragraphs: [
          'Live 1-on-1 or small-group sessions, scheduled in IST or aligned with US and UK working hours. You do each lab in the Azure portal first, then repeat it with the CLI or Bicep, so you understand both. Between sessions you get small practice tasks, such as adding a new subnet and NSG rule through Bicep, which the trainer reviews at the start of the next class. Ask us about recordings if you need them.',
        ],
      },
      {
        heading: 'After the course',
        paragraphs: [
          'For certification, continue with [AZ-104 Azure Administrator prep](/azure-az-104-certification). For pipelines and the DevOps exams (AZ-400 until 1 February 2027, then AZ-401), see our [Azure DevOps training](/azure-az-400-certification). Review our [Azure interview questions](/blog/azure-interview-questions) before a technical round. If you start an Azure role and hit tricky tasks, [Azure job support](/azure-job-support) pairs you with an engineer.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Does this Azure training online include Azure DevOps?',
        answer:
          'Yes. Azure DevOps YAML pipelines, service connections, environments and approvals are a full module, tied to an AKS deployment project.',
      },
      {
        question: 'Is the course aligned to AZ-104 or AZ-400?',
        answer:
          'The infrastructure modules cover much of the AZ-104 skill set. The pipeline module is an introduction; for AZ-400 (retiring 1 February 2027) or its successor AZ-401, use our Azure DevOps training page. Exam objectives change, so check the official Microsoft study guide and add our focused cert prep if you plan to sit an exam.',
      },
      {
        question: 'I know AWS. Will this be repetitive?',
        answer:
          'No. We can skip the general cloud basics and focus on how Azure differs: Entra ID and RBAC scopes, resource groups, Private Endpoints and Azure DevOps.',
      },
      {
        question: 'Do you teach Bicep or Terraform for Azure?',
        answer: 'Both. Bicep is Azure-native and many Microsoft-focused teams use it; Terraform is common in multi-cloud teams.',
      },
      {
        question: 'How long is the Azure course?',
        answer: 'Typically 6-8 weeks at about 6-8 hours a week (an hour on weekdays plus weekend practice), including the Azure DevOps pipeline modules.',
      },
      {
        question: 'Do you cover Microsoft Entra ID and identity in detail?',
        answer:
          'Yes. Identity is where many Azure tasks get stuck: role assignments at the wrong scope, missing permissions for a managed identity, or a service principal with an expired secret. You practise each of these and learn when to use workload identity federation instead of secrets.',
      },
      {
        question: 'Can classes run in US evening hours?',
        answer: 'Ask us. We schedule across IST, US and UK time slots depending on trainer availability.',
      },
    ],
    related: ['/azure-az-104-certification', '/azure-az-400-certification', '/azure-job-support', '/kubernetes-training', '/blog/azure-interview-questions'],
    schema: { type: 'Course', name: 'Azure Training Online' },
  },

  // ---------------------------------------------------------------- KUBERNETES
  {
    path: '/kubernetes-training',
    cluster: 'training',
    navLabel: 'Kubernetes Training',
    title: 'Kubernetes Training Online | Live Labs | CloudOpsDesk',
    description:
      'Kubernetes training online with live labs: architecture, workloads, networking, storage, RBAC, Helm and troubleshooting broken clusters. CKA/CKAD prep path.',
    h1: 'Kubernetes Training Online: From First Pod to Fixing Broken Clusters',
    intro: [
      'This Kubernetes training online is hands-on from the first session. You run clusters locally and in the cloud, deploy real apps, and spend a lot of time fixing things that are deliberately broken. That is the skill teams pay for.',
      'Your trainer is an engineer who runs Kubernetes in production. Questions like "why is my Service not routing traffic" get answered with kubectl, not theory.',
    ],
    highlights: ['kind, kubeadm and managed clusters', 'Break-and-fix labs', 'Helm and GitOps basics', 'CKA / CKAD pathway'],
    sections: [
      {
        heading: 'Who should take Kubernetes training',
        bullets: [
          'DevOps engineers who use Docker but have not run workloads on Kubernetes.',
          'Developers whose team is moving apps to EKS, AKS or GKE.',
          'Ops engineers who now get paged for Kubernetes incidents.',
          'Anyone planning the CKA or CKAD exam who needs strong command-line practice.',
        ],
        paragraphs: [
          'If your team already runs clusters, bring a sanitised description of the setup you work with, such as the ingress controller, CNI plugin and deployment tool. We can use similar components in the labs so the course maps directly to your daily work. Do not share credentials or private config; a description is enough.',
        ],
      },
      {
        heading: 'Prerequisites',
        paragraphs: [
          'Comfort with Linux and Docker: you should be able to build an image and run a container. Basic YAML. A laptop that can run Docker with a few GB of free memory for local clusters.',
        ],
      },
      {
        heading: 'Kubernetes training syllabus',
        steps: [
          '**Architecture:** API server, etcd, scheduler, controller manager, kubelet, kube-proxy and container runtimes.',
          '**Cluster setup:** local clusters with kind or minikube, a kubeadm cluster on VMs, and a managed cluster on EKS or AKS.',
          '**Workloads:** Pods, ReplicaSets, Deployments, rolling updates and rollbacks, DaemonSets, StatefulSets, Jobs and CronJobs.',
          '**Configuration:** ConfigMaps, Secrets, environment variables, resource requests and limits, liveness, readiness and startup probes.',
          '**Networking:** Services (ClusterIP, NodePort, LoadBalancer), CoreDNS, Gateway API (Gateway and HTTPRoute), Ingress and how to migrate off the retired ingress-nginx controller, and NetworkPolicies.',
          '**Storage:** Volumes, PersistentVolumes, PersistentVolumeClaims, StorageClasses and dynamic provisioning.',
          '**Scheduling:** node selectors, affinity, taints and tolerations, and Horizontal Pod Autoscaler with metrics-server.',
          '**Security:** ServiceAccounts, RBAC Roles and ClusterRoles, Pod Security Standards and image pull secrets.',
          '**Packaging and delivery:** Helm charts and values, Kustomize overlays, and a GitOps intro with Argo CD.',
          '**Troubleshooting:** CrashLoopBackOff, ImagePullBackOff, Pending pods, OOMKilled containers, failing probes, NotReady nodes, and etcd backup and restore.',
        ],
      },
      {
        heading: 'Projects you build',
        bullets: [
          'A multi-service app (frontend, API, database) with Ingress, Secrets and a StatefulSet for the database.',
          'A Helm chart for that app with separate values files for dev and prod.',
          'An RBAC setup where a developer group can deploy only to its own namespace.',
          'A troubleshooting drill: the trainer breaks a cluster in several ways and you find and fix each fault against the clock.',
        ],
      },
      {
        heading: 'How we teach Kubernetes debugging',
        paragraphs: [
          'Most Kubernetes courses show the happy path. We teach a repeatable order of checks you can use under pressure:',
        ],
        steps: [
          'Check the object status with kubectl get and look at the READY, STATUS and RESTARTS columns.',
          'Read events with kubectl describe: scheduling failures, failed mounts and probe failures show up here.',
          'Read container logs, including the previous container with --previous after a crash.',
          'Check the path to the pod: Service selectors and endpoints, Ingress rules, NetworkPolicies and DNS from a debug pod.',
          'Check the node: kubelet status, disk and memory pressure, and taints that block scheduling.',
        ],
      },
      {
        heading: 'How classes run',
        paragraphs: [
          'Live 1-on-1 or small-group sessions on video. You type every command yourself; the trainer watches your terminal and asks you to explain what you see in kubectl describe and kubectl logs. Sessions run in IST, US or UK slots. Between classes you get short exercises, like writing a NetworkPolicy that allows only the API to reach the database, and we review them together. Ask us if you want recordings.',
        ],
      },
      {
        heading: 'After the course',
        paragraphs: [
          'For certification, move to our [CKA certification training](/cka-certification-training), which focuses on exam-style tasks under time pressure; CKAD prep can be arranged too. Read [Kubernetes interview questions](/blog/kubernetes-interview-questions) and our guide to [Kubernetes production troubleshooting](/blog/kubernetes-production-troubleshooting). If you join a team running Kubernetes, [Kubernetes job support](/kubernetes-job-support) helps with real incidents and tickets.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Do I need to know Docker before Kubernetes training?',
        answer:
          'Yes. You should be able to write a Dockerfile, build an image and run a container. If you are not there yet, our DevOps training covers Docker first.',
      },
      {
        question: 'Does this Kubernetes training online prepare me for CKA?',
        answer:
          'It builds the core skills the CKA tests, especially troubleshooting and cluster maintenance. For exam speed and practice tasks, add our CKA prep. Check the official Linux Foundation page for the current curriculum.',
      },
      {
        question: 'Is the course based on EKS, AKS or GKE?',
        answer:
          'The core is cloud-neutral and taught on kind and kubeadm. We then deploy to a managed cluster; tell us which cloud your job uses and we will use that one.',
      },
      {
        question: 'Is Helm included?',
        answer: 'Yes. You write a Helm chart from scratch and also learn to read and override charts from public repositories.',
      },
      {
        question: 'How long does Kubernetes training take?',
        answer: 'Typically 5-6 weeks at about 6-8 hours a week (an hour on weekdays plus weekend practice), assuming you are comfortable with Linux and Docker. Add 1-2 weeks if you are not.',
      },
      {
        question: 'Is Kubernetes hard to learn?',
        answer:
          'The concepts are not hard on their own, but there are many of them and they connect in ways that are easy to miss. Learning in a live session helps because you can ask why a pod is Pending the moment it happens, instead of searching forums for hours.',
      },
      {
        question: 'Are there weekend batches?',
        answer: 'Ask us about current weekend slots.',
      },
    ],
    related: ['/cka-certification-training', '/kubernetes-job-support', '/devops-training', '/blog/kubernetes-interview-questions', '/blog/kubernetes-production-troubleshooting'],
    schema: { type: 'Course', name: 'Kubernetes Training Online' },
  },

  // ---------------------------------------------------------------- TERRAFORM
  {
    path: '/terraform-training',
    cluster: 'training',
    navLabel: 'Terraform Training',
    title: 'Terraform Training Online | Live Classes | CloudOpsDesk',
    description:
      'Terraform training online: HCL, providers, remote state, modules, workspaces, CI pipelines, testing and policy as code, with live labs and Associate exam prep.',
    h1: 'Terraform Training: Write Infrastructure as Code Teams Can Trust',
    intro: [
      'Our Terraform training teaches you to write infrastructure code that other engineers can review, reuse and run safely. Classes are live, and you work on real cloud resources in AWS or Azure from the first lab.',
      'We spend as much time on state, modules and pipelines as on syntax. Those are the areas where Terraform goes wrong in real teams, from lock errors to drift to accidental resource replacement.',
    ],
    highlights: ['AWS or Azure provider labs', 'Remote state and locking', 'Reusable modules', 'Terraform Associate pathway'],
    sections: [
      {
        heading: 'Who this Terraform course is for',
        bullets: [
          'Cloud engineers who still create resources by clicking in the console.',
          'DevOps engineers who inherited Terraform code and are nervous about running apply.',
          'Developers on platform teams who need to write modules for others.',
          'People preparing for the HashiCorp Terraform Associate exam.',
        ],
        paragraphs: [
          'If you already write basic Terraform, we can skip the first modules and spend the time on state surgery, module design and pipelines, which is where most intermediate users have gaps.',
        ],
      },
      {
        heading: 'Prerequisites',
        paragraphs: [
          'Working knowledge of one cloud (AWS or Azure): you should know what a VPC or VNet, a VM and a storage bucket are. Basic Git. Terraform installed on your machine; we help with setup in the first session.',
        ],
      },
      {
        heading: 'Terraform training syllabus',
        steps: [
          '**HCL basics:** blocks, arguments, expressions, variables with types and validation, locals, outputs and the core init, plan, apply, destroy workflow.',
          '**Providers:** configuring providers, version constraints, the dependency lock file, and using multiple provider aliases for regions or accounts.',
          '**Resources and data sources:** dependencies, count vs. for_each, dynamic blocks, lifecycle rules (prevent_destroy, create_before_destroy, ignore_changes).',
          '**State:** what state holds, remote backends (S3 with locking, Azure Storage), state commands (list, show, mv, rm), import blocks and moved blocks, and fixing a stuck state lock.',
          '**Modules:** writing a module with clear inputs and outputs, versioning modules, using registry modules, and structuring a repo for many environments.',
          '**Workspaces and environments:** CLI workspaces vs. separate directories per environment, and when each approach fits.',
          '**Terraform in CI:** running fmt, validate and plan on pull requests, saving plans, apply with approvals in GitHub Actions or Azure Pipelines, and OIDC instead of long-lived keys.',
          '**Testing:** terraform test, validation rules, preconditions and postconditions, and static checks with tflint and checkov.',
          '**Policy as code:** an introduction to OPA/Conftest checks on plan output, and how Sentinel fits in HCP Terraform.',
        ],
      },
      {
        heading: 'Projects you build',
        bullets: [
          'A reusable network module (VPC or VNet with subnets) used by dev and prod configurations.',
          'A full environment (network, compute, database, storage) built from your own modules with remote state.',
          'A pull-request pipeline that posts the plan for review and applies only after approval.',
          'A refactoring exercise: move resources into a module using moved blocks without destroying anything.',
        ],
      },
      {
        heading: 'Terraform problems covered in class',
        paragraphs: [
          'Reading a plan correctly is the most important Terraform skill, so we practise it on cases that catch people out:',
        ],
        bullets: [
          'A small rename in code shows as destroy and recreate in the plan, and you fix it with a moved block instead of deleting a database.',
          'A plan run fails with "Error acquiring the state lock" after a cancelled pipeline, and you confirm it is safe before running force-unlock.',
          'Someone changed a security group in the console; the next plan shows drift, and you decide whether to import the change or revert it.',
          'A count-based list of resources shifts when one item is removed, so you switch to for_each with stable keys.',
          'A provider upgrade changes a default value, and you pin versions and read the changelog before upgrading again.',
        ],
      },
      {
        heading: 'How classes run',
        paragraphs: [
          'Live 1-on-1 or small-group sessions. Every lab ends with terraform destroy so cloud costs stay low. The trainer reviews your code like a teammate would on a pull request, pointing out naming, variable design and risky lifecycle settings. Your code lives in your own GitHub repository from day one, so by the end you have a clean commit history that shows how your modules grew. Ask us about recordings if you need them.',
        ],
      },
      {
        heading: 'After the course',
        paragraphs: [
          'Ready for the exam? Continue with [Terraform Associate certification prep](/terraform-associate-certification). Read our guide on [Terraform state lock errors](/blog/terraform-state-lock-errors) and practise with [Terraform interview questions](/blog/terraform-interview-questions). If you join a team that uses Terraform heavily, [DevOps job support](/devops-job-support) can help with real module and pipeline work.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Is Terraform training useful if my company uses CloudFormation or Bicep?',
        answer:
          'Yes. The concepts (state, plans, modules, drift) carry over, and Terraform is widely listed in job descriptions across clouds. Many teams also use Terraform alongside native tools.',
      },
      {
        question: 'Which cloud is used in the Terraform labs?',
        answer: 'AWS by default, or Azure if that matches your job. The Terraform concepts are the same; only the provider resources change.',
      },
      {
        question: 'Does the course cover OpenTofu?',
        answer:
          'We focus on Terraform, and we explain where OpenTofu is compatible and where it differs so you can work with either.',
      },
      {
        question: 'Will this prepare me for the Terraform Associate exam?',
        answer:
          'The syllabus covers most exam topics in practice. For exam-style questions, add our focused prep, and check the official HashiCorp exam page for the current objectives and version.',
      },
      {
        question: 'How long is the Terraform training?',
        answer: 'Typically 3-4 weeks at about 6-8 hours a week (an hour on weekdays plus weekend practice), if you already know one cloud platform.',
      },
      {
        question: "Can I bring my company's Terraform code to class?",
        answer:
          'Please do not share private company code or credentials. You can describe the structure (modules, backends, environments) and we will build a similar layout with sample code, so the lessons transfer directly to your work.',
      },
      {
        question: 'Do you run weekend Terraform classes?',
        answer: 'Ask us about current weekend availability.',
      },
    ],
    related: ['/terraform-associate-certification', '/blog/terraform-state-lock-errors', '/blog/terraform-interview-questions', '/aws-training', '/devops-training'],
    schema: { type: 'Course', name: 'Terraform Training Online' },
  },

  // ---------------------------------------------------------------- DATA ENGINEERING
  {
    path: '/data-engineering-training',
    cluster: 'training',
    navLabel: 'Data Engineering Training',
    title: 'Data Engineering Course Online | CloudOpsDesk',
    description:
      'Data engineering course online: SQL, Python, PySpark, Airflow, Kafka, dbt, Snowflake or Databricks and cloud data services, ending in a full pipeline project.',
    h1: 'Data Engineering Course Online: Build Pipelines End to End',
    intro: [
      'This data engineering course online teaches you to move, clean and model data at scale. You write SQL and PySpark, orchestrate jobs with Airflow, stream events with Kafka and model a warehouse with dbt, all in live sessions with a working data engineer.',
      'The course ends with one complete pipeline you design yourself. It becomes the main project on your resume and the story you tell in interviews.',
    ],
    highlights: ['SQL and PySpark heavy', 'Batch and streaming', 'Snowflake or Databricks', 'Full pipeline project'],
    sections: [
      {
        heading: 'Who this data engineering course is for',
        bullets: [
          'SQL developers, ETL developers and BI analysts who want to move into data engineering.',
          'Software engineers who want to work on data platforms.',
          'Freshers with good SQL and Python who want a focused path.',
          'Informatica or SSIS developers moving to cloud and open-source tools.',
        ],
        paragraphs: [
          'If you already work as an ETL developer, most of your logic skills carry over. The big changes are writing transformations in code instead of a GUI, thinking in distributed partitions, and owning deployment and monitoring of your own jobs.',
        ],
      },
      {
        heading: 'Prerequisites',
        paragraphs: [
          'Basic SQL (SELECT, JOIN, GROUP BY) and basic Python (functions, lists, dictionaries). We sharpen both in the first modules. A laptop that can run Docker helps for local Airflow and Kafka.',
        ],
      },
      {
        heading: 'Data engineering syllabus',
        steps: [
          '**Advanced SQL:** window functions, CTEs, query plans, indexing basics, and slowly changing dimensions.',
          '**Python for data:** file handling, pandas, working with APIs, logging and writing testable transformation code.',
          '**Data modelling:** star and snowflake schemas, facts and dimensions, and the medallion (bronze, silver, gold) pattern.',
          '**Spark and PySpark:** DataFrames, transformations vs. actions, partitions, joins and shuffles, handling skew, and reading the Spark UI.',
          '**Airflow:** DAGs, operators, sensors, scheduling, retries, backfills and passing data between tasks.',
          '**Kafka:** topics, partitions, consumer groups, offsets, and a basic streaming job with Spark Structured Streaming.',
          '**Warehouse and lakehouse:** Snowflake (warehouses, stages, COPY INTO) or Databricks (Delta Lake, jobs, Unity Catalog basics), based on your target role.',
          '**dbt:** models, sources, tests, documentation, incremental models and running dbt in a schedule.',
          '**Cloud data services:** S3 and Glue on AWS, or ADLS and Data Factory on Azure, plus IAM and cost basics for data jobs.',
          '**Data quality and ops:** testing data, alerting on failed runs, and handling late or duplicate records.',
        ],
      },
      {
        heading: 'The pipeline project',
        paragraphs: [
          'You build a pipeline that pulls data from a public API and a streaming source, lands raw files in cloud storage, cleans them with PySpark, loads them into Snowflake or Databricks, models them with dbt and schedules everything in Airflow. You add data tests and a simple dashboard on top. The trainer reviews the design the way a senior engineer would in a design review.',
        ],
      },
      {
        heading: 'Production issues you practise fixing',
        paragraphs: [
          'Data pipelines rarely fail loudly. They run, but produce wrong or late data. We build these cases into the labs:',
        ],
        bullets: [
          'A PySpark join runs for hours because one key holds most of the rows; you find the skew in the Spark UI and fix it with salting or a broadcast join.',
          'A daily Airflow DAG reruns after a failure and loads the same day twice; you make the load idempotent with partition overwrites or MERGE.',
          'A Kafka consumer falls behind and lag keeps growing; you look at partitions and consumer counts to see why.',
          'A source system adds a new column and the pipeline breaks; you handle schema changes and add a dbt test that would have caught it.',
          'Too many small files slow down queries on the lake; you compact them and adjust how data is written.',
        ],
      },
      {
        heading: 'How classes run',
        paragraphs: [
          'Live sessions, 1-on-1 or in a small group, in IST, US or UK slots. You write all code yourself; the trainer helps you read stack traces and Spark UI output when jobs fail. Most labs run locally in Docker or on small cloud resources, and we show you how to stop clusters and warehouses after use so costs stay low. Ask us if you need recordings.',
        ],
      },
      {
        heading: 'After the course',
        paragraphs: [
          'Prepare for interviews with our [data engineer interview questions](/blog/data-engineer-interview-questions) and a [data engineer mock interview](/data-engineer-mock-interview) that covers SQL, Spark and pipeline design. We can rewrite your resume around your pipeline project. Once you start working, [data engineer job support](/data-engineer-job-support) helps with real tasks like slow Spark jobs or failing DAGs.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Is this data engineering course online suitable for non-programmers?',
        answer:
          'You need basic SQL and some Python. If you only know SQL, tell us and we will spend more time on Python at the start.',
      },
      {
        question: 'Snowflake or Databricks: which one is taught?',
        answer:
          'We cover the one that fits your target jobs, and explain how the other differs. Look at job listings in your city or for your client and tell us what appears most.',
      },
      {
        question: 'Is real-time streaming included?',
        answer: 'Yes. Kafka basics and a Spark Structured Streaming job are part of the syllabus and the final project.',
      },
      {
        question: 'Which cloud is used, AWS or Azure?',
        answer: 'Either. We use AWS (S3, Glue) or Azure (ADLS, Data Factory) based on your goals.',
      },
      {
        question: 'How long is the data engineering course?',
        answer: 'Typically 10-12 weeks at about 6-8 hours a week (an hour on weekdays plus weekend practice), including the end-to-end pipeline project.',
      },
      {
        question: 'Is system design covered for data engineering interviews?',
        answer:
          'Yes, at the level data roles need: designing batch vs. streaming pipelines, choosing partition keys, handling late data and planning for reprocessing. For broader practice, a [system design mock interview](/system-design-mock-interview) is also available.',
      },
      {
        question: 'Do you have weekend data engineering classes?',
        answer: 'Ask us. Weekend slots depend on current trainer schedules.',
      },
    ],
    related: ['/data-engineer-mock-interview', '/data-engineer-job-support', '/blog/data-engineer-interview-questions', '/ai-ml-training', '/training', '/blog/sql-interview-questions'],
    schema: { type: 'Course', name: 'Data Engineering Course Online' },
  },

  // ---------------------------------------------------------------- AI/ML
  {
    path: '/ai-ml-training',
    cluster: 'training',
    navLabel: 'AI/ML Training',
    title: 'AI/ML Training & Generative AI Course | CloudOpsDesk',
    description:
      'AI/ML training online and a generative AI course in one: Python, machine learning, deep learning, RAG apps with LangChain or LlamaIndex, MLOps and deployment.',
    h1: 'AI/ML Training and Generative AI Course, Taught Live',
    intro: [
      'Our AI/ML training covers classic machine learning and modern LLM apps in one path. You start with Python and data handling, train and evaluate models, then build and deploy a retrieval-augmented generation (RAG) app. Sessions are live with an engineer who builds ML systems at work.',
      'If you are looking for a generative AI course specifically, you can start at the LLM modules once your Python is solid. We focus on building working apps, not on hype.',
    ],
    highlights: ['ML fundamentals to LLM apps', 'RAG with vector databases', 'MLOps and deployment', 'Portfolio projects on GitHub'],
    sections: [
      {
        heading: 'Who this AI/ML course is for',
        bullets: [
          'Software developers who want to add ML and LLM features to their products.',
          'Data analysts moving into data science or ML engineering.',
          'Data engineers who need to support ML pipelines.',
          'Graduates with maths and Python basics who want a practical, project-based route.',
        ],
        paragraphs: [
          'If your goal is to build LLM features inside an existing product, we can lean the course toward APIs, RAG and evaluation. If you want data scientist roles, we spend more time on statistics, modelling and experiment design.',
        ],
      },
      {
        heading: 'Prerequisites',
        paragraphs: [
          'Python basics are required. School-level maths (algebra, basic statistics and probability) is enough to start; we explain the maths you need as it comes up. Access to a GPU is not required at the start; we use free notebook environments and hosted model APIs where it helps.',
        ],
      },
      {
        heading: 'AI/ML training syllabus',
        steps: [
          '**Python for ML:** NumPy, pandas, Matplotlib, Jupyter, and clean project structure.',
          '**Machine learning basics:** regression, classification, decision trees, random forests, gradient boosting, train/test splits, cross-validation and metrics (precision, recall, F1, ROC-AUC) with scikit-learn.',
          '**Feature work:** handling missing data, encoding, scaling, class imbalance and data leakage.',
          '**Deep learning:** neural networks, backpropagation, CNNs for images, an intro to transformers, built in PyTorch.',
          '**LLM fundamentals:** tokens, embeddings, context windows, prompting patterns and calling model APIs.',
          '**RAG apps:** chunking documents, embedding models, vector databases (FAISS, Chroma, pgvector or Pinecone), retrieval quality and citations, built with LangChain or LlamaIndex.',
          '**Evaluating LLM apps:** test sets, measuring answer quality and handling hallucinations.',
          '**MLOps:** experiment tracking with MLflow, model versioning, reproducible pipelines and monitoring for drift.',
          '**Deployment:** serving a model with FastAPI, packaging in Docker and deploying to a cloud service.',
        ],
      },
      {
        heading: 'Projects you build',
        bullets: [
          'A churn or fraud classifier with proper validation and a written evaluation of trade-offs.',
          'An image classifier in PyTorch using transfer learning.',
          'A RAG chatbot that answers questions over a set of PDFs and shows the sources it used.',
          'An end-to-end deployment: a model tracked in MLflow, served via FastAPI in Docker, with basic monitoring.',
        ],
      },
      {
        heading: 'What makes an AI/ML project hold up in interviews',
        paragraphs: [
          'Interviewers have seen many copied notebooks. They ask why you made each choice. We push you to answer questions like these for every project:',
        ],
        bullets: [
          'Why did you pick this metric? Accuracy can look high on an imbalanced dataset while the model misses most fraud cases.',
          'How did you prevent data leakage between training and test data, especially with time-based data?',
          'In your RAG app, how did you choose chunk size and overlap, and how did you check that the right passages were retrieved?',
          'What happens when the model or the data changes after deployment, and how would you notice?',
          'What does it cost to run, and how would you reduce latency or token usage?',
        ],
      },
      {
        heading: 'How classes run',
        paragraphs: [
          'Live 1-on-1 or small-group sessions in IST, US or UK slots. You code in notebooks first, then move the work into proper Python modules and APIs, because that is what employers expect. Model API usage in the labs is small, and we show you how to set spending limits on any API account you create. Ask us if you need recordings.',
        ],
      },
      {
        heading: 'After the course',
        paragraphs: [
          'We help you present your projects on GitHub and on your resume through [resume and LinkedIn optimization](/resume-linkedin-optimization), and you can practise ML and system questions in [mock interviews](/mock-interview-preparation). If you need the data side too, pair this with [data engineering training](/data-engineering-training). Once you are in an ML role, [AI/ML job support](/ai-ml-job-support) helps with real model and pipeline tasks.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Is this a generative AI course or a machine learning course?',
        answer:
          'Both. The first half covers machine learning and deep learning; the second half covers LLM apps, RAG and deployment. If you already know ML, you can focus on the generative AI modules.',
      },
      {
        question: 'Do I need strong maths for AI/ML training?',
        answer:
          'No. Basic algebra and statistics are enough to start. We explain concepts like gradients and loss functions with code and plots, not long derivations.',
      },
      {
        question: 'Which LLMs and frameworks do you use?',
        answer:
          'We use hosted model APIs and open-weight models, with LangChain or LlamaIndex for RAG. Tools in this space change quickly, so we focus on patterns that carry across frameworks.',
      },
      {
        question: 'Do I need a GPU?',
        answer: 'Not to start. Free notebook environments and model APIs cover most labs. We tell you when a GPU would speed things up.',
      },
      {
        question: 'How long is the AI/ML course?',
        answer: 'Typically 10-12 weeks at about 6-8 hours a week (an hour on weekdays plus weekend practice) for the full program; the LLM and RAG modules alone take about 4 weeks if you already know Python and ML basics.',
      },
      {
        question: 'Should I learn data engineering before AI/ML?',
        answer:
          'Not necessarily. You need enough data skills to clean and load data, which this course covers. If you want to build ML platforms or work with large datasets, adding data engineering training later is a good next step.',
      },
      {
        question: 'Are weekend AI/ML classes available?',
        answer: 'Ask us about current weekend and evening slots.',
      },
    ],
    related: ['/ai-ml-job-support', '/data-engineering-training', '/resume-linkedin-optimization', '/mock-interview-preparation', '/training'],
    schema: { type: 'Course', name: 'AI/ML Training Online' },
  },

  // ---------------------------------------------------------------- Mentorship
  {
    path: '/tech-mentorship',
    cluster: 'training',
    navLabel: 'Tech Mentorship',
    title: 'Tech Mentorship Program: 1:1 & Group | CloudOpsDesk',
    description:
      'Tech mentorship with working engineers: 1:1 or group sessions of 1 to 3 hours, once a day on weekdays, for freshers, career switchers and experienced engineers.',
    h1: 'Tech Mentorship Program with Working Engineers',
    intro: [
      'Our **tech mentorship program** pairs you with an engineer who does the work you want to do. Sessions run once a day on weekdays, last between one and three hours, and can be one-to-one or in a small group. Together you decide what to learn, build and practise, and the mentor keeps you moving.',
      'It suits anyone in tech: a fresher choosing a direction, a tester or support engineer moving into development or DevOps, or an experienced engineer stepping up to a senior role or a new stack.',
    ],
    highlights: [
      '1:1 or group sessions',
      '1 to 3 hours per session',
      'Once a day, Monday to Friday',
      'All experience levels',
    ],
    sections: [
      {
        heading: 'How the mentorship works',
        bullets: [
          '**Session length:** 1 to 3 hours. Short sessions suit reviews and questions; longer ones suit hands-on work such as building a pipeline or debugging a project together. The length depends on your goal and your tech stack.',
          '**Frequency:** once a day, Monday to Friday. Weekends are off, which gives you time to practise on your own.',
          '**Format:** one-to-one sessions if you want the plan built entirely around you, or group sessions with other learners on the same track.',
          '**Time zones:** slots in Indian, UK and US hours, agreed when you start.',
        ],
      },
      {
        heading: 'What a mentor helps with',
        bullets: [
          '**A learning plan:** what to learn first, what to skip, and in what order, for a target role such as DevOps engineer, cloud engineer, data engineer or full stack developer.',
          '**Hands-on projects:** building something real, with review of your code, infrastructure or pipelines as you go.',
          '**Code and design reviews:** feedback on how you structure code, name things, test and document.',
          '**Career moves:** choosing between offers, preparing for a promotion conversation, or planning a switch into a new area.',
          '**Interview readiness:** turning what you have built into clear answers, with practice questions along the way.',
          '**Working habits:** reading unfamiliar codebases, writing tickets and pull requests, and handling on-call or production issues calmly.',
        ],
      },
      {
        heading: '1:1 or group: which to choose',
        paragraphs: [
          '**One-to-one** mentorship is best when your goal is specific: a role change, a stack you need to learn for a new job, or a project you want reviewed in depth. Every minute is spent on your work.',
          '**Group** mentorship works well when several people share a goal, such as learning Kubernetes or preparing for cloud roles. You learn from other people\'s questions and mistakes as well as your own, and the cost is shared.',
        ],
      },
      {
        heading: 'Who the mentorship is for',
        bullets: [
          'Freshers and students who want direction and a portfolio project.',
          'Testers, support engineers and system administrators moving into development, DevOps or cloud.',
          'Developers learning a new stack or moving from frontend to full stack.',
          'Experienced engineers preparing for senior, lead or architect roles.',
          'Engineers returning to tech after a career break.',
        ],
      },
      {
        heading: 'Getting started',
        steps: [
          'Message us on WhatsApp with your current role, your goal and the technologies you work with.',
          'We match you with a mentor whose work fits your goal and suggest a session length and format.',
          'The first session sets the plan: what you will learn, build and practise, and how you will measure progress.',
          'Daily weekday sessions follow, with work to try between them.',
          'We review progress with you regularly and adjust the plan as your goal gets closer.',
        ],
      },
      {
        heading: 'Mentorship, training or job support?',
        paragraphs: [
          'Mentorship is guidance built around your own goal. If you want a structured syllabus for one tool, see our [training programs](/training), such as [DevOps training](/devops-training) or [AWS training](/aws-training). If you already have a job and need help with tasks at work, [IT job support](/job-support) is the better fit. Read [how we work](/ethics) for what we will and won\'t do.',
        ],
      },
    ],
    faqs: [
      {
        question: 'How long is each mentorship session?',
        answer:
          'Between 1 and 3 hours. The length depends on what you are working on and your tech stack; we suggest a length when you start and adjust it as needed.',
      },
      {
        question: 'How often are sessions held?',
        answer:
          'Once a day, Monday to Friday. Weekends are off.',
      },
      {
        question: 'Is the mentorship one-to-one or in a group?',
        answer:
          'Both are available. Choose one-to-one for a plan built entirely around you, or a group if you share a goal with others.',
      },
      {
        question: 'Who can join the tech mentorship program?',
        answer:
          'Anyone working in or moving into tech: freshers, career switchers, and experienced engineers aiming for senior roles or a new stack.',
      },
      {
        question: 'Which technologies do mentors cover?',
        answer:
          'Mentors work across DevOps, cloud (AWS, Azure and GCP), Kubernetes, data engineering, AI/ML, full stack development, Java, Python and QA automation. Tell us your goal and we match a mentor to it.',
      },
      {
        question: 'How much does mentorship cost?',
        answer:
          'It depends on session length, one-to-one or group, and how many weeks you need. Message us on WhatsApp for a quote in INR, USD or GBP.',
      },
    ],
    related: ['/training', '/job-support', '/interview-preparation', '/resume-linkedin-optimization', '/devops-training', '/aws-training'],
    schema: { type: 'Service', name: 'Tech Mentorship Program' },
  },
];

export default pages;
