import type { LandingPageData } from './types';

const pages: LandingPageData[] = [
  // ---------------------------------------------------------------------------
  // DevOps mock interview
  // ---------------------------------------------------------------------------
  {
    path: '/devops-mock-interview',
    cluster: 'interview',
    navLabel: 'DevOps Mock Interview',
    title: 'DevOps Mock Interview & Preparation | CloudOpsDesk',
    description:
      "DevOps mock interview with a working engineer: CI/CD, Kubernetes, Terraform, cloud, Linux and troubleshooting rounds, plus a written report on your gaps.",
    h1: 'DevOps Mock Interview with a Practising Engineer',
    intro: [
      "A **DevOps mock interview** is a practice round run the way real DevOps panels run them. An engineer who works with pipelines, clusters and cloud accounts every day asks you the questions, pushes on your answers, and then tells you plainly where you lost marks.",
      "Most candidates know the tools. They fail on depth: they can define a Kubernetes Service but cannot explain why a pod is stuck in CrashLoopBackOff. Our DevOps interview preparation focuses on that gap, so you walk into the real interview having already been asked the follow-up question.",
    ],
    highlights: [
      '1-on-1 video sessions',
      'Written gap report after each round',
      'IST, US & UK time slots',
      'Fresher to senior/lead roles',
    ],
    sections: [
      {
        heading: 'Rounds covered in a DevOps mock interview',
        paragraphs: [
          "You pick the rounds that match the job description. A full mock usually mixes several of these:",
        ],
        bullets: [
          "**CI/CD:** Jenkins declarative pipelines, GitHub Actions, GitLab CI, build caching, artifact versioning, blue-green and canary releases, rollback strategy.",
          "**Kubernetes:** pod lifecycle, Deployments vs StatefulSets, Services and Ingress, resource requests and limits, HPA, RBAC, Helm charts, probes.",
          "**Terraform and IaC:** state files and remote backends, state locking, modules, workspaces, drift, import, and how you structure code for many environments.",
          "**Cloud (AWS / Azure / GCP):** VPC design, IAM roles and policies, load balancers, autoscaling, managed databases, cost basics.",
          "**Linux and networking:** processes, systemd, disk and memory troubleshooting, DNS, TCP handshakes, TLS, ports and firewalls.",
          "**Scenario and troubleshooting:** a broken system is described and you talk through how you find the cause.",
          "**Behavioral:** incidents you handled, on-call stories, disagreements with developers, and how you explain your current project.",
        ],
      },
      {
        heading: 'Sample questions you may be asked in the session',
        paragraphs: [
          "These are the kind of questions the interviewer uses. The point is not the first answer; it is the second and third follow-up.",
        ],
        bullets: [
          "A deployment rolled out, but users still see the old version. Walk me through what you check.",
          "Your Terraform apply failed halfway. What state is your infrastructure in now, and what do you do next?",
          "A pod shows OOMKilled every few hours. How do you tell a memory leak from a limit that is set too low?",
          "How would you keep secrets out of a Jenkins pipeline and out of build logs?",
          "Explain what happens, step by step, when you type a URL that points to an app behind an AWS Application Load Balancer.",
          "A Linux server shows high load average but low CPU usage. What could cause that?",
          "How do you design a pipeline so a bad release can be rolled back in minutes?",
        ],
      },
      {
        heading: 'How the session works',
        steps: [
          "Share your resume, the job description and your target level (for example, DevOps Engineer or Senior SRE) on WhatsApp.",
          "We agree on the rounds and a time slot in IST, US or UK hours.",
          "The mock runs 1-on-1 over video, in interview conditions: no notes, follow-up questions, time pressure.",
          "At the end you get spoken feedback, then a written report listing weak topics, answers that need restructuring, and what to study next.",
          "You can book a second round later to check whether the gaps are closed.",
        ],
      },
      {
        heading: 'What the written feedback covers',
        paragraphs: [
          "The report is specific. Instead of \"improve Kubernetes\", it says something like: \"Could not explain how a Service finds its pods; review label selectors and Endpoints.\" It also notes how you communicated: whether you jumped to tools before understanding the problem, whether you asked clarifying questions, and whether your project story was clear in two minutes.",
          "Many candidates also find their resume claims more than they can defend. If that comes up, we point it out, and you can fix it through our [DevOps resume writing service](/devops-resume-writing).",
        ],
      },
      {
        heading: 'Who this is for',
        bullets: [
          "System administrators and support engineers moving into DevOps roles.",
          "DevOps engineers with a few years of experience aiming for senior or SRE titles.",
          "Engineers in India preparing for interviews with product companies or US/UK clients.",
          "Anyone who has cleared the screening call but keeps failing the technical round.",
        ],
      },
      {
        heading: 'How to prepare before your mock',
        paragraphs: [
          "Read through our [DevOps interview questions guide](/blog/devops-interview-questions-2026) and be ready to describe one pipeline and one production issue from your own work. If Kubernetes is a weak area, the [Kubernetes interview questions](/blog/kubernetes-interview-questions) post is a good warm-up. If you need to learn a tool from scratch rather than practise answering, start with [DevOps training](/devops-training) first.",
        ],
      },
    ],
    faqs: [
      {
        question: 'What is a DevOps mock interview?',
        answer:
          "It is a practice interview with an experienced DevOps engineer that copies the format of a real one. You answer technical and scenario questions live, then get feedback on your gaps and how you explained things.",
      },
      {
        question: 'Can I choose only the Kubernetes or Terraform round?',
        answer:
          "Yes. Tell us which rounds you want. Many people book a focused round on their weakest area before doing a full mixed mock.",
      },
      {
        question: 'Do you take mock interviews for freshers in DevOps?',
        answer:
          "Yes. For freshers we focus more on Linux, Git, basic CI/CD, Docker and one cloud provider, and on how to talk about lab projects honestly.",
      },
      {
        question: 'Will the questions match the company I am interviewing with?',
        answer:
          "We use the job description you share to pick topics and difficulty. We do not claim to know any company's exact questions; the aim is to make you ready for the kind of questions that role usually asks.",
      },
      {
        question: 'How long is a DevOps mock interview session?',
        answer:
          "It depends on how many rounds you choose. Message us with your target role and we will suggest a format and share current pricing.",
      },
      {
        question: 'Is DevOps interview preparation useful if I already work in DevOps?',
        answer:
          "Often more so. Working engineers know their own setup well but are rarely asked to explain it out loud or compare it with alternatives, which is exactly what interviewers test.",
      },
    ],
    related: [
      '/mock-interview-preparation',
      '/devops-resume-writing',
      '/devops-training',
      '/blog/devops-interview-questions-2026',
      '/blog/kubernetes-interview-questions',
      '/system-design-mock-interview',
      '/assignment-support',
      '/job-application', '/blog/jenkins-interview-questions'],
    schema: { type: 'Service', name: 'DevOps Mock Interview' },
  },

  // ---------------------------------------------------------------------------
  // Java mock interview
  // ---------------------------------------------------------------------------
  {
    path: '/java-mock-interview',
    cluster: 'interview',
    navLabel: 'Java Mock Interview',
    title: 'Java Mock Interview Online: Core Java & Spring Boot',
    description:
      "Java mock interview covering core Java, collections, concurrency, JVM, Spring Boot, microservices, coding and system design, with clear feedback after.",
    h1: 'Java Mock Interview and Spring Boot Interview Preparation',
    intro: [
      "Our **Java mock interview** puts you in front of an experienced Java developer who asks the questions backend panels actually ask: from HashMap internals to how your Spring Boot service behaves when a downstream API times out.",
      "Java interviews reward precise answers. Saying \"ArrayList is faster\" is not enough; you need to say when and why. The session shows you which answers sound vague, which concepts you are unsure of, and how to explain your own microservices project with confidence.",
    ],
    highlights: [
      'Core Java to system design',
      '1-on-1 live coding round',
      'Spring Boot & microservices focus',
      'IST, US & UK slots',
    ],
    sections: [
      {
        heading: 'Topics covered in a Java mock interview',
        bullets: [
          "**Core Java:** OOP principles, immutability, equals and hashCode contract, String pool, exceptions (checked vs unchecked), generics and type erasure.",
          "**Collections:** HashMap internals and resizing, ConcurrentHashMap, TreeMap ordering, fail-fast vs fail-safe iterators, choosing the right collection.",
          "**Concurrency:** threads vs ExecutorService, synchronized vs ReentrantLock, volatile and visibility, CompletableFuture, deadlocks and how to detect them.",
          "**JVM:** heap and stack, class loading, garbage collectors, reading a GC log, OutOfMemoryError types and heap dumps.",
          "**Java 8 and later features:** streams, lambdas, Optional, records, and when streams hurt readability.",
          "**Spring Boot:** auto-configuration, bean scopes, dependency injection, @Transactional pitfalls, profiles, Actuator, exception handling with @ControllerAdvice.",
          "**Microservices:** service-to-service calls, retries and circuit breakers, API gateways, config management, distributed tracing, data consistency across services.",
        ],
      },
      {
        heading: 'Sample Java and Spring Boot interview questions',
        bullets: [
          "Two keys have the same hashCode. Explain exactly what HashMap does on put and get.",
          "Why might a @Transactional method not roll back when it is called from another method in the same class?",
          "How would you find the cause of an application that slowly runs out of heap over two days?",
          "What is the difference between @Component, @Service and @Repository, and does it change behaviour?",
          "Your service calls a payment API that sometimes takes 30 seconds. How do you protect your own service?",
          "Write a method that returns the first non-repeating character in a string, then tell me its time complexity.",
          "How do you keep data consistent when an order service and an inventory service each have their own database?",
        ],
      },
      {
        heading: 'Coding round (DSA)',
        paragraphs: [
          "Many Java roles include a live coding round. We run it the same way: a problem on a shared editor, you think aloud, and the interviewer asks about edge cases and complexity. Typical areas are arrays and strings, hash maps, two pointers, sliding window, linked lists, trees and basic dynamic programming. Feedback covers correctness, code readability and whether you explained your approach before you started typing.",
        ],
      },
      {
        heading: 'System design round for senior Java developers',
        paragraphs: [
          "For senior and lead roles, the mock adds a design round. You might be asked to design an order management service or a notification system using Spring Boot microservices, then defend choices about caching, messaging with Kafka or RabbitMQ, and database design. If design is your main weak point, book a dedicated [system design mock interview](/system-design-mock-interview).",
        ],
      },
      {
        heading: 'Where Java candidates usually lose marks',
        paragraphs: [
          "After many practice rounds, the same weak spots come up again and again. The mock is designed to expose them early:",
        ],
        bullets: [
          "Explaining Spring annotations by name only, without saying what the framework does behind them, such as proxies for @Transactional or @Async.",
          "Knowing that HashMap is not thread-safe but not being able to say what actually goes wrong under concurrent writes.",
          "Describing a microservices project without knowing how services find each other, how configuration is loaded, or where logs and traces go.",
          "Jumping into code before confirming the input, edge cases and expected output.",
          "Giving a textbook answer on garbage collection but never having read a GC log or taken a heap dump.",
          "Talking about \"we\" for the whole project, so the interviewer cannot tell what you built yourself. A clear, specific resume helps here, and our [resume and LinkedIn optimization](/resume-linkedin-optimization) service can rewrite vague project lines.",
        ],
      },
      {
        heading: 'How the session runs',
        steps: [
          "Send your resume and the job description on WhatsApp, and say which rounds you want.",
          "We fix a slot that suits your time zone.",
          "The 1-on-1 video mock runs in real interview conditions.",
          "You get spoken feedback straight after, followed by written notes on weak topics and what to revise.",
        ],
      },
      {
        heading: 'Before you book',
        paragraphs: [
          "Skim our [Java and Spring Boot interview questions](/blog/java-spring-boot-interview-questions) list and mark the ones you cannot answer without looking. Be ready to draw your current project's architecture in a few boxes. If you are already in a Java role and stuck on real tasks rather than interviews, [Java job support](/java-job-support) is the better fit.",
        ],
      },
    ],
    faqs: [
      {
        question: 'What does a Java mock interview include?',
        answer:
          "Core Java, collections, concurrency, JVM basics, Spring Boot and microservices questions, plus an optional live coding round and, for senior roles, a system design round. You choose the mix.",
      },
      {
        question: 'Is this suitable for Spring Boot interview preparation only?',
        answer:
          "Yes. You can book a round that covers only Spring Boot and microservices, including REST design, JPA and Hibernate issues, transactions and service communication.",
      },
      {
        question: 'Do you cover Java interviews for freshers?',
        answer:
          "Yes. For freshers the focus is OOP, core Java, collections, basic SQL and simple coding problems, and on explaining college or internship projects clearly.",
      },
      {
        question: 'Which Java version do you prepare for?',
        answer:
          "We focus on features commonly used in current projects, such as streams, lambdas, Optional and records. If a job description names a specific version, tell us and we will cover the features that matter for it.",
      },
      {
        question: 'Can I practise only the DSA coding round?',
        answer:
          "Yes. A coding-only mock is useful if you clear theory rounds but freeze when asked to write code live.",
      },
    ],
    related: [
      '/mock-interview-preparation',
      '/system-design-mock-interview',
      '/java-job-support',
      '/blog/java-spring-boot-interview-questions',
      '/full-stack-job-support',
      '/assignment-support',
      '/resume-linkedin-optimization', '/job-application',
    ],
    schema: { type: 'Service', name: 'Java Mock Interview' },
  },

  // ---------------------------------------------------------------------------
  // Data engineer mock interview
  // ---------------------------------------------------------------------------
  {
    path: '/data-engineer-mock-interview',
    cluster: 'interview',
    navLabel: 'Data Engineer Mock Interview',
    title: 'Data Engineer Mock Interview | SQL, Spark | CloudOpsDesk',
    description:
      "Data engineer mock interview with SQL window functions, Spark, data modeling, Airflow pipelines and cloud data platform scenarios. Get detailed feedback after.",
    h1: 'Data Engineer Mock Interview',
    intro: [
      "A **data engineer mock interview** with us is a live practice round led by someone who builds pipelines for a living. You write SQL, reason about Spark jobs, design tables and explain how you would fix a pipeline that broke at 3 a.m.",
      "Data engineering interviews have moved past \"what is ETL\". Panels now ask you to write a window function on the spot, explain why a Spark job has one task running for an hour, and choose between a star schema and a wide table. The mock makes you practise exactly that.",
    ],
    highlights: [
      'Live SQL on a shared editor',
      'Spark & pipeline scenarios',
      'Written feedback on gaps',
      'IST, US & UK shifts',
    ],
    sections: [
      {
        heading: 'What the data engineering mock covers',
        bullets: [
          "**SQL:** joins, GROUP BY with HAVING, CTEs, window functions (ROW_NUMBER, RANK, LAG, LEAD, running totals), deduplication, query plans and indexes.",
          "**Spark:** transformations vs actions, lazy evaluation, narrow vs wide transformations, shuffles, partitioning, broadcast joins, data skew, caching, reading the Spark UI.",
          "**Data modeling:** star and snowflake schemas, fact and dimension tables, slowly changing dimensions (Type 1 and Type 2), grain, and modeling for analytics vs operations.",
          "**Pipelines and orchestration:** Airflow DAGs, task dependencies, retries, backfills, idempotent loads, incremental vs full loads, data quality checks.",
          "**Cloud data platforms:** S3 or ADLS data lakes, AWS Glue, Azure Data Factory, Databricks, Snowflake, BigQuery and Redshift, plus file formats like Parquet and Delta.",
          "**Streaming basics:** Kafka topics and partitions, consumer groups, at-least-once vs exactly-once, late-arriving data.",
        ],
      },
      {
        heading: 'Sample data engineer interview questions',
        bullets: [
          "From an orders table, return each customer's second most recent order. Now do it without a subquery.",
          "Calculate a 7-day rolling average of daily revenue using a window function.",
          "A Spark job finishes 199 tasks in two minutes and the last task runs for 40 minutes. What is happening and how do you fix it?",
          "When would you use a broadcast join, and when can it cause a failure?",
          "Design tables to track a customer's address history so reports can show the address at the time of each order.",
          "Your daily Airflow DAG failed for three days. How do you backfill without loading duplicate data?",
          "Why do teams store lake data in Parquet rather than CSV?",
        ],
      },
      {
        heading: 'Scenario round',
        paragraphs: [
          "Senior data engineering interviews often include an open problem. A typical one: \"Marketing wants near real-time dashboards from clickstream data arriving at high volume. Design the pipeline.\" You are scored on how you clarify requirements (latency, volume, accuracy), how you pick tools, and whether you plan for schema changes, late data and failures. In the mock you get to try this once before it counts.",
        ],
      },
      {
        heading: 'How it works',
        steps: [
          "Share your resume, target role and the job description on WhatsApp.",
          "Tell us your stack, for example Databricks on Azure or Glue and Redshift on AWS, so the questions match.",
          "Join the 1-on-1 video session and solve problems live.",
          "Receive spoken feedback and a written list of weak areas with suggested practice.",
        ],
      },
      {
        heading: 'Common gaps the mock reveals',
        bullets: [
          "Writing a correct query but not knowing the difference between RANK and DENSE_RANK, or how ties change the result.",
          "Using window functions with no PARTITION BY, then being surprised by the numbers.",
          "Saying \"increase executors\" for every slow Spark job instead of checking the Spark UI for skew, spills or too many small files.",
          "Explaining pipelines that load data, but not how they avoid duplicates when a task is retried.",
          "Mixing up a data lake, a warehouse and a lakehouse, or not being able to say why a team picked one.",
          "Describing a project only as a list of tools, without the data volume, schedule or who used the output.",
        ],
        paragraphs: [
          "Each of these shows up in your written feedback with a short note on what to practise. If cloud platforms are the weak spot, our [AWS interview questions](/blog/aws-interview-questions) and [Azure interview questions](/blog/azure-interview-questions) posts cover the services data teams use most.",
        ],
      },
      {
        heading: 'Who should book',
        bullets: [
          "ETL developers and BI engineers moving into data engineering roles.",
          "Data engineers going from mid-level to senior interviews.",
          "SQL-strong candidates who have not yet faced Spark or modeling questions.",
          "Engineers preparing for roles with US or UK teams who want practice in that interview style.",
        ],
      },
      {
        heading: 'Getting ready',
        paragraphs: [
          "Warm up with our [data engineer interview questions](/blog/data-engineer-interview-questions) post and pick one pipeline from your current job that you can explain end to end. If you are still learning Spark or Airflow, [data engineering training](/data-engineering-training) will help more than a mock right now. For help with live tasks at work, see [data engineer job support](/data-engineer-job-support).",
        ],
      },
    ],
    faqs: [
      {
        question: 'What is asked in a data engineer interview?',
        answer:
          "Usually SQL (often window functions), Spark or another processing engine, data modeling, pipeline design and orchestration, a cloud data platform, and questions about your own projects.",
      },
      {
        question: 'Do I write SQL live during the mock interview?',
        answer:
          "Yes. You write queries in a shared editor while explaining your logic, because that is how most data engineering interviews test SQL.",
      },
      {
        question: 'Can the mock focus on Databricks or Snowflake?',
        answer:
          "Yes. Share the platform named in your job description and we will include questions specific to it, such as Delta Lake features or Snowflake warehouses and clustering.",
      },
      {
        question: 'Is PySpark or Scala Spark covered?',
        answer:
          "We mostly use PySpark since most job descriptions ask for it. If your role uses Scala, tell us when booking.",
      },
      {
        question: 'How soon after booking can I take the data engineer mock interview?',
        answer:
          "It depends on interviewer availability in your time slot. Message us with your interview date and we will tell you what is possible.",
      },
    ],
    related: [
      '/mock-interview-preparation',
      '/data-engineer-job-support',
      '/data-engineering-training',
      '/blog/data-engineer-interview-questions',
      '/system-design-mock-interview',
      '/assignment-support', '/job-application', '/blog/sql-interview-questions'],
    schema: { type: 'Service', name: 'Data Engineer Mock Interview' },
  },

  // ---------------------------------------------------------------------------
  // System design mock interview
  // ---------------------------------------------------------------------------
  {
    path: '/system-design-mock-interview',
    cluster: 'interview',
    navLabel: 'System Design Mock Interview',
    title: 'System Design Mock Interview | CloudOpsDesk',
    description:
      "System design mock interview with an experienced engineer. Practise URL shortener, rate limiter, chat and feed designs and learn how seniors are judged.",
    h1: 'System Design Mock Interview',
    intro: [
      "A **system design mock interview** gives you a realistic 45 to 60 minute design round with an engineer who has built and run large systems. You get an open prompt, a whiteboard, and someone who keeps asking \"what happens when this fails?\"",
      "System design is where many experienced developers struggle. There is no single right answer, so candidates either freeze or talk for ten minutes without structure. Practising with a live interviewer is the fastest way to build a repeatable approach.",
    ],
    highlights: [
      'Live whiteboard session',
      'Senior and lead level focus',
      'Feedback on structure and trade-offs',
      'IST, US & UK time slots',
    ],
    sections: [
      {
        heading: 'A framework for system design answers',
        paragraphs: [
          "In the mock we coach a simple order that interviewers find easy to follow:",
        ],
        steps: [
          "**Clarify requirements.** Functional (what users can do) and non-functional (scale, latency, availability, consistency).",
          "**Estimate.** Rough reads and writes per second, storage per year, and bandwidth. Order of magnitude is enough.",
          "**Define the API.** A few key endpoints or events, with request and response shapes.",
          "**Draw the high-level design.** Clients, load balancer, services, data stores, caches, queues.",
          "**Choose the data model.** SQL vs NoSQL, keys, indexes, partitioning.",
          "**Deep dive.** Pick the hardest part, or the one the interviewer points to, and go deeper.",
          "**Address failure and scale.** Replication, retries, backpressure, monitoring, and what you would change at ten times the load.",
        ],
      },
      {
        heading: 'Common system design prompts we practise',
        bullets: [
          "**URL shortener:** generating short keys (hashing vs counters vs pre-generated keys), redirect latency, read-heavy caching, link expiry and analytics.",
          "**Rate limiter:** token bucket vs sliding window, where the limiter sits, storing counters in Redis, handling many API gateway nodes.",
          "**Chat application:** WebSockets and connection servers, message ordering, delivery and read receipts, offline users, group chats.",
          "**News feed:** fan-out on write vs fan-out on read, handling users with millions of followers, ranking, pagination.",
          "**Others on request:** notification service, file storage, ride matching, job scheduler, e-commerce checkout.",
        ],
      },
      {
        heading: 'Trade-offs interviewers want you to discuss',
        bullets: [
          "Consistency vs availability when a network partition happens, and which one the product actually needs.",
          "Caching: cache-aside vs write-through, TTLs, invalidation and the thundering herd problem.",
          "Synchronous calls vs queues (Kafka, SQS, RabbitMQ), and what happens to messages when a consumer is down.",
          "Sharding keys and the hot-partition problem.",
          "Cost and operational effort: a simpler design that a small team can run is often the better answer.",
        ],
      },
      {
        heading: 'How senior candidates are evaluated',
        paragraphs: [
          "For senior, staff and lead roles, interviewers look past the boxes and arrows. They watch whether you drive the conversation, state assumptions out loud, and change course when given new constraints. They expect numbers behind decisions and clear reasons for rejecting alternatives. They also notice whether you think about operations: deployments, alerts, data migrations and on-call pain.",
          "Your feedback report scores these areas separately, so you know whether to work on structure, depth or communication.",
        ],
      },
      {
        heading: 'Mistakes that sink a design round',
        bullets: [
          "Drawing boxes in the first minute, before asking a single question about scale or users.",
          "Adding Kafka, Redis and microservices to every design without saying what problem each one solves.",
          "Skipping the data model, then being unable to answer how a query is served.",
          "Ignoring failure: what happens when the cache is cold, a region goes down or a queue backs up.",
          "Talking non-stop and never checking whether the interviewer wants to go deeper somewhere else.",
          "Running out of time with no deep dive, which makes even a good high-level design look shallow.",
        ],
        paragraphs: [
          "The mock tracks your time across each stage, so you learn how long to spend on requirements versus the deep dive. Broader tips on behavioral and HR rounds are on our [interview preparation](/interview-preparation) page.",
        ],
      },
      {
        heading: 'How a session works',
        steps: [
          "Tell us your current level, target role and any company type you are aiming for.",
          "We pick a prompt you have not prepared for, so it feels like the real thing.",
          "You design live on a shared whiteboard over 1-on-1 video while the interviewer probes.",
          "You receive feedback on the spot and written notes after, including a better version of the weakest part of your design.",
        ],
      },
      {
        heading: 'Related preparation',
        paragraphs: [
          "Design rounds often come after a coding or domain round. Backend developers can pair this with a [Java mock interview](/java-mock-interview); infrastructure engineers usually face design questions about pipelines and clusters in a [DevOps mock interview](/devops-mock-interview). Data-heavy roles should also practise a [data engineer mock interview](/data-engineer-mock-interview).",
        ],
      },
    ],
    faqs: [
      {
        question: 'What is a system design mock interview?',
        answer:
          "It is a practice design round where you solve an open-ended problem, such as designing a chat app, with a live interviewer who asks follow-ups and then gives detailed feedback.",
      },
      {
        question: 'Who should take a system design mock interview?',
        answer:
          "Mostly developers and engineers with a few years of experience applying for senior, lead or architect roles. Some mid-level roles now include a lighter design round too.",
      },
      {
        question: 'Should I prepare specific designs in advance?',
        answer:
          "Learn the common building blocks and a few classic designs, but expect a new prompt in the mock. The goal is to practise the approach, not to recite a memorised answer.",
      },
      {
        question: 'Do you cover low-level design (LLD) as well?',
        answer:
          "Yes, on request. LLD rounds focus on classes, interfaces and design patterns, for example designing a parking lot or an elevator system in code.",
      },
      {
        question: 'Which tool is used for drawing during the session?',
        answer:
          "We use a shared online whiteboard. If your target company uses a specific tool, tell us and we can practise in a similar setup.",
      },
      {
        question: 'How many system design mocks do I need?',
        answer:
          "It varies. Many candidates book one to find gaps, study, and then book another to check progress. Contact us for current pricing.",
      },
    ],
    related: [
      '/mock-interview-preparation',
      '/java-mock-interview',
      '/devops-mock-interview',
      '/data-engineer-mock-interview',
      '/interview-preparation',
      '/assignment-support', '/blog/java-spring-boot-interview-questions'],
    schema: { type: 'Service', name: 'System Design Mock Interview' },
  },

  // ---------------------------------------------------------------------------
  // DevOps resume writing
  // ---------------------------------------------------------------------------
  {
    path: '/devops-resume-writing',
    cluster: 'resume',
    navLabel: 'DevOps Resume Writing',
    title: 'DevOps Resume Writing Service | CloudOpsDesk',
    description:
      "DevOps resume writing service that rewrites your bullets around impact, passes ATS keyword checks, and lines up your LinkedIn profile with the roles you want.",
    h1: 'DevOps Resume Writing Service',
    intro: [
      "Our **DevOps resume writing service** turns a list of tools into a resume that shows what you built, fixed and improved. It is written by people who work in DevOps, so the wording is technically correct and holds up when an interviewer asks about it.",
      "Most DevOps resumes we see have the same problem: a skills block with thirty tools and bullets like \"Worked on Jenkins and Kubernetes\". Recruiters and hiring managers learn nothing from that. We rewrite the resume so each line answers \"what did you do, with what, and what changed?\"",
    ],
    highlights: [
      'Written by DevOps practitioners',
      'ATS-friendly format',
      'LinkedIn alignment included',
      'Revisions based on your feedback',
    ],
    sections: [
      {
        heading: 'What we change on a DevOps resume',
        bullets: [
          "**Summary:** a short opening that states your role, main cloud, core tools and the kind of systems you run.",
          "**Skills section:** grouped by category (Cloud, CI/CD, Containers, IaC, Monitoring, Scripting) and trimmed to what you can defend in an interview.",
          "**Experience bullets:** rewritten around actions and outcomes rather than duties.",
          "**Projects:** for career switchers, home-lab or certification projects described like real work, with honest scope.",
          "**Certifications:** listed clearly, such as AWS, Azure, CKA or Terraform, without inflating what they mean.",
          "**Layout:** one consistent, single-column format that reads well on screen and in applicant tracking systems.",
        ],
      },
      {
        heading: 'Bullet rewriting examples',
        paragraphs: [
          "These are generic examples of the kind of change we make. Your bullets will use your real work and, where you have them, your real numbers.",
        ],
        bullets: [
          "**Before:** Responsible for Jenkins pipelines. **After:** Built Jenkins declarative pipelines for Java microservices with automated unit tests, SonarQube scans and Docker image builds pushed to Amazon ECR.",
          "**Before:** Worked on Kubernetes. **After:** Migrated services from VMs to Amazon EKS using Helm charts, added readiness probes and resource limits, and set up Horizontal Pod Autoscaling.",
          "**Before:** Used Terraform. **After:** Wrote reusable Terraform modules for VPC, RDS and IAM, with remote state in S3 and DynamoDB locking, used across dev, staging and production.",
          "**Before:** Handled monitoring. **After:** Set up Prometheus and Grafana dashboards with alert rules routed to on-call, reducing noise by removing duplicate alerts.",
        ],
      },
      {
        heading: 'Getting past ATS without keyword stuffing',
        paragraphs: [
          "Applicant tracking systems parse your resume into fields and match it against the job description. We use standard section headings, plain text without tables or text boxes for key content, and file formats that parse cleanly. Keywords from the job description appear where they are true: in the summary, skills and the bullets that prove them.",
          "We do not hide keywords or list tools you have never used. That gets you interviews you cannot pass. For the full checklist we follow, read our [DevOps resume guide](/blog/devops-resume-guide).",
        ],
      },
      {
        heading: 'LinkedIn alignment',
        paragraphs: [
          "Recruiters check LinkedIn after reading your resume. If the titles, dates or skills do not match, it raises doubts. We align your headline, About section, experience entries and top skills with the new resume, and suggest a headline that includes the role you are targeting. For a deeper profile rewrite, see our [resume and LinkedIn optimization](/resume-linkedin-optimization) service.",
        ],
      },
      {
        heading: 'Who this DevOps resume service is for',
        bullets: [
          "DevOps and cloud engineers whose resume still reads like a job description from years ago.",
          "Linux admins, build and release engineers, and support engineers moving into DevOps titles.",
          "Engineers who recently passed a certification such as [CKA](/cka-certification-training) or AWS and want the resume to reflect new skills properly.",
          "Senior engineers and SREs who need the resume to show ownership: platform design, reliability work, cost savings and mentoring.",
          "Indian professionals applying to roles with US, UK or other international teams, where a concise, achievement-led format is expected.",
        ],
        paragraphs: [
          "For senior profiles we also look at the order of your experience. Recent, relevant work goes into detail. Older roles in unrelated areas are shortened to a line or two so the page stays focused on DevOps.",
        ],
      },
      {
        heading: 'How the process works',
        steps: [
          "Send your current resume and two or three job descriptions you are targeting on WhatsApp.",
          "A short call to understand your projects, environments and what you actually did.",
          "We send a first draft of the resume and LinkedIn changes.",
          "You review it, and we revise based on your comments.",
          "You receive final files ready to upload.",
        ],
      },
      {
        heading: 'After the resume',
        paragraphs: [
          "A stronger resume brings tougher questions. Interviewers will pick any bullet and ask you to explain it. Practising that in a [DevOps mock interview](/devops-mock-interview) is a sensible next step, and our [job application support](/job-application) can help you apply to matching roles.",
        ],
      },
    ],
    faqs: [
      {
        question: 'What should a DevOps resume include?',
        answer:
          "A short summary, a grouped skills section, experience bullets that show what you built or improved, relevant certifications, and projects if you are new to DevOps. Each tool listed should appear in at least one bullet.",
      },
      {
        question: 'Is the resume written by a DevOps engineer?',
        answer:
          "It is written by people with hands-on DevOps experience, so pipeline, cloud and Kubernetes terms are used correctly and in context.",
      },
      {
        question: 'Will my DevOps resume be ATS-friendly?',
        answer:
          "Yes. We use a simple single-column layout, standard headings and plain text for important content so ATS software can parse it.",
      },
      {
        question: 'Can you write a DevOps resume for someone switching from support or testing?',
        answer:
          "Yes. We highlight transferable work such as scripting, deployments, monitoring and Linux administration, and present your DevOps projects honestly.",
      },
      {
        question: 'Do you add skills I do not have?',
        answer:
          "No. Listing tools you cannot discuss tends to fail you in the technical round. We help you present what you really did as clearly as possible.",
      },
      {
        question: 'How much does the DevOps resume writing service cost?',
        answer:
          "It depends on your experience level and whether you want LinkedIn alignment too. Contact us on WhatsApp for current pricing.",
      },
    ],
    related: [
      '/resume-linkedin-optimization',
      '/blog/devops-resume-guide',
      '/devops-mock-interview',
      '/job-application',
      '/devops-training',
    ],
    schema: { type: 'Service', name: 'DevOps Resume Writing Service' },
  },

  // ---------------------------------------------------------------------------
  // Fresher IT resume writing
  // ---------------------------------------------------------------------------
  {
    path: '/fresher-it-resume-writing',
    cluster: 'resume',
    navLabel: 'Fresher IT Resume',
    title: 'Fresher IT Resume Writing Service India | CloudOpsDesk',
    description:
      "Fresher resume writing service in India for IT jobs. We present your projects, internships, certifications and skills clearly so recruiters see your potential.",
    h1: 'Resume for Freshers in IT: Writing Service in India',
    intro: [
      "Writing a **resume for freshers in IT** is hard because you have little work history to show. Our **fresher resume writing service in India** helps you present what you do have, such as college projects, internships, certifications and practical skills, in a way that recruiters and ATS software can read quickly.",
      "We work with B.Tech, BCA, MCA, B.Sc and diploma graduates applying for developer, testing, cloud, support and data roles. The result is a one-page resume that is honest, specific and easy to scan in under a minute.",
    ],
    highlights: [
      'One-page, ATS-friendly format',
      'Projects written like real work',
      'Tailored to your target role',
      'LinkedIn tips for freshers',
    ],
    sections: [
      {
        heading: 'Projects: your strongest section',
        paragraphs: [
          "For a fresher, projects take the place of work experience. We help you describe each project with the problem, your role, the tech stack and what it does. Instead of \"Made an e-commerce website\", a better line is: \"Built an e-commerce web app using React, Node.js and MongoDB with user login, cart and order history; deployed on an AWS EC2 instance.\"",
          "If you have a GitHub link or a live demo, we place it where recruiters will see it. Group projects are fine, as long as the resume makes your own part clear.",
        ],
      },
      {
        heading: 'Internships and training',
        paragraphs: [
          "Even a short internship counts if you describe real tasks. We turn \"Intern at XYZ\" into bullets about what you worked on, such as writing test cases, fixing UI bugs, building a report in SQL, or setting up a CI job. Industrial training and hackathons can also go here if they produced something concrete.",
        ],
      },
      {
        heading: 'Certifications that are worth listing',
        paragraphs: [
          "Entry-level certifications such as AWS Cloud Practitioner, Microsoft Azure Fundamentals (AZ-900) or vendor courses in Java, Python or testing can help a fresher resume stand out when they match the job. We list them with the issuing body and put the relevant ones first. Course-completion certificates from free platforms are kept short or dropped if they crowd the page. If you want guidance on which exam to take next, see [certification guidance](/certification-guidance).",
        ],
      },
      {
        heading: 'Skills section that matches the job',
        bullets: [
          "**Languages:** only the ones you can write code in without help, for example Java, Python or JavaScript.",
          "**Frameworks and tools:** React, Spring Boot, Selenium, Git, Docker, depending on your target role.",
          "**Databases:** MySQL, PostgreSQL or MongoDB, with the level you can handle.",
          "**Cloud and OS basics:** Linux commands, AWS or Azure fundamentals if you have used them.",
          "**Soft skills:** shown through projects and activities rather than listed as single words.",
        ],
      },
      {
        heading: 'Common fresher resume mistakes we fix',
        bullets: [
          "Two or three pages for a fresher. One page is enough.",
          "A generic objective like \"seeking a challenging position\". We replace it with a short summary aimed at the role.",
          "Listing every subject studied in college instead of relevant skills.",
          "Skill bars or percentage ratings, which ATS cannot read and recruiters ignore.",
          "Photos, date of birth, parents' names and full address. These are not needed for most IT roles.",
          "Unprofessional email IDs and missing GitHub or LinkedIn links.",
          "Copying a friend's template, so dozens of resumes from the same college look identical.",
        ],
      },
      {
        heading: 'A simple fresher IT resume structure',
        steps: [
          "**Header:** name, phone, professional email, city, LinkedIn and GitHub links.",
          "**Summary:** two lines naming the role you want and your main skills, for example a Java developer fresher with Spring Boot and MySQL project experience.",
          "**Technical skills:** grouped by type and matched to the job.",
          "**Projects:** two to four, most relevant first, each with stack, your role and what it does.",
          "**Internships and training:** with dates and real tasks.",
          "**Certifications:** relevant ones only.",
          "**Education:** degree, college, year and CGPA or percentage.",
          "**Extras (optional):** hackathons, coding profiles, open-source contributions, technical clubs.",
        ],
        paragraphs: [
          "This order puts what recruiters look for first. Some campus drives ask for education at the top; we can switch the order for those applications.",
        ],
      },
      {
        heading: 'How it works',
        steps: [
          "Share your current resume (or your details if you have none), your degree, projects and the roles you want, on WhatsApp.",
          "We ask a few questions about your projects so we can describe them accurately.",
          "You get a first draft to review.",
          "We revise based on your feedback and send the final file.",
        ],
      },
      {
        heading: 'After your resume is ready',
        paragraphs: [
          "Once the resume is ready, a fresher's next challenge is the interview. Our [interview preparation](/interview-preparation) and [mock interview sessions](/mock-interview-preparation) help you practise explaining your projects. If you want to build job-ready skills first, look at our [IT training programs](/training).",
        ],
      },
    ],
    faqs: [
      {
        question: 'How should a fresher write a resume for an IT job?',
        answer:
          "Keep it to one page. Start with contact details and links, a two-line summary, then skills, projects, internships, certifications and education. Describe projects with the tech stack and what you built.",
      },
      {
        question: 'Should freshers include a career objective?',
        answer:
          "A generic objective adds little. A short summary naming the role you want and your main skills works better.",
      },
      {
        question: 'Do you write resumes for non-CS graduates moving into IT?',
        answer:
          "Yes. We focus on the IT skills, courses and projects you have built, and present your degree briefly.",
      },
      {
        question: 'Is a fresher resume different for testing, development and cloud roles?',
        answer:
          "Yes. The skills and project order change for each. Tell us the role you are aiming for, or ask for two versions if you are applying to more than one track.",
      },
      {
        question: 'Can you include a CGPA or percentage on a fresher resume?',
        answer:
          "Yes, many campus and off-campus recruiters in India ask for it. We include it in the education section in a clear format.",
      },
      {
        question: 'What is the cost of the fresher resume writing service?',
        answer:
          "Contact us on WhatsApp for current pricing. Tell us whether you also want LinkedIn profile help.",
      },
    ],
    related: [
      '/resume-linkedin-optimization',
      '/interview-preparation',
      '/mock-interview-preparation',
      '/certification-guidance',
      '/training',
      '/job-application',
    ],
    schema: { type: 'Service', name: 'Fresher IT Resume Writing Service' },
  },

  // ---------------------------------------------------------------------------
  // AWS mock interview
  // ---------------------------------------------------------------------------
  {
    path: '/aws-mock-interview',
    cluster: 'interview',
    navLabel: 'AWS Mock Interview',
    title: 'AWS Mock Interview with a Working Cloud Engineer',
    description:
      'AWS mock interview for cloud engineer, solutions architect and AWS DevOps roles: VPC, IAM, EC2, EKS, Lambda, S3 and design rounds, with written feedback.',
    h1: 'AWS Mock Interview for Cloud, DevOps and Architect Roles',
    intro: [
      'An **AWS mock interview** is a practice round run by an engineer who builds on AWS every day. You answer the kind of questions AWS-heavy roles ask, from "how does a private subnet reach the internet?" to "design this for two regions", and the interviewer keeps asking follow-ups until the gaps show.',
      'Knowing service names is not enough in these interviews. Panels test whether you understand how IAM policies are evaluated, why a route table sends traffic where it does, and what you would trade off between cost, availability and effort. The mock finds where your answers stop, before a real panel does.',
    ],
    highlights: [
      '1-on-1 video rounds',
      'Written gap report',
      'Cloud, DevOps & architect roles',
      'IST, UK & US time slots',
    ],
    sections: [
      {
        heading: 'Roles we run AWS mock interviews for',
        bullets: [
          '**AWS cloud engineer:** networking, IAM, compute, storage and day-to-day operations.',
          '**AWS solutions architect:** design rounds with requirements, trade-offs and the Well-Architected pillars.',
          '**AWS DevOps engineer:** CI/CD into AWS, infrastructure as code, EKS or ECS, and monitoring.',
          '**Data engineer on AWS:** S3 data lakes, Glue, Athena, EMR, Redshift and Kinesis.',
        ],
        paragraphs: [
          'Tell us the role and share the job description. We pick the rounds and the difficulty to match it.',
        ],
      },
      {
        heading: 'AWS topics covered',
        bullets: [
          '**Networking:** VPC design, public and private subnets, route tables, NAT gateways, security groups versus NACLs, VPC endpoints, peering and Transit Gateway.',
          '**IAM:** policy evaluation, explicit deny, roles and AssumeRole, instance profiles, permission boundaries and SCPs in AWS Organizations.',
          '**Compute:** EC2 and Auto Scaling groups, load balancers, Lambda limits and cold starts, ECS and EKS basics.',
          '**Storage and databases:** S3 storage classes, lifecycle rules and bucket policies, EBS versus EFS, RDS Multi-AZ versus read replicas, Aurora, and DynamoDB key design.',
          '**Infrastructure as code and delivery:** CloudFormation, CDK or Terraform, CodePipeline or GitHub Actions deploying to AWS.',
          '**Operations:** CloudWatch metrics, logs and alarms, CloudTrail, cost basics and backup and recovery.',
        ],
      },
      {
        heading: 'Sample AWS interview questions from a mock',
        paragraphs: [
          'These show the style. In the session, each one leads to two or three follow-ups.',
        ],
        bullets: [
          'An EC2 instance in a private subnet cannot download packages. Walk me through what you check.',
          'A user has an IAM policy that allows s3:GetObject, but gets Access Denied. What else could be blocking it?',
          'When would you choose RDS Multi-AZ, a read replica, or both?',
          'Design a web application that must survive the loss of one Availability Zone. Now make it cheaper.',
          'A Lambda function times out when it calls an RDS database. What are the likely causes?',
          'How would you give an application on EKS access to an S3 bucket without storing keys?',
        ],
      },
      {
        heading: 'How the AWS mock interview works',
        steps: [
          'Send your resume, the job description and your target role on WhatsApp.',
          'We agree the rounds and a time slot in IST, UK or US hours.',
          'The interview runs 1-on-1 over video in interview conditions: no notes, follow-up questions and a time limit. Design rounds use a shared whiteboard.',
          'You get spoken feedback straight away, then a written report on weak topics, answers to restructure and what to study next.',
          'You can book another round later to check that the gaps are closed.',
        ],
      },
      {
        heading: 'Prepare before your session',
        paragraphs: [
          'Work through our [AWS interview questions](/blog/aws-interview-questions) and be ready to explain one AWS architecture you have built or run, including why it was set up that way. If you hold or are studying for an AWS certification, the mock helps you turn exam knowledge into spoken answers; see [AWS Solutions Architect Associate](/aws-solutions-architect-associate-certification) or [AWS DevOps Engineer Professional](/aws-devops-engineer-professional-certification) guidance.',
          'For a general DevOps panel with Kubernetes, Terraform and Linux rounds, the [DevOps mock interview](/devops-mock-interview) is a better fit. For architecture-only rounds across any stack, see the [system design mock interview](/system-design-mock-interview).',
        ],
      },
    ],
    faqs: [
      {
        question: 'What is an AWS mock interview?',
        answer:
          'It is a practice interview with an engineer who works on AWS. You answer technical, scenario and design questions live, then get feedback on your gaps and on how you explained your answers.',
      },
      {
        question: 'Do you run AWS solutions architect mock interviews?',
        answer:
          'Yes. Architect mocks focus on design rounds: gathering requirements, choosing services, and explaining trade-offs in cost, availability, security and effort.',
      },
      {
        question: 'Can I do an AWS DevOps mock interview?',
        answer:
          'Yes. We cover CI/CD into AWS, CloudFormation, CDK or Terraform, EKS or ECS, IAM for pipelines, and monitoring with CloudWatch.',
      },
      {
        question: 'Will the questions match a specific company?',
        answer:
          'We use your job description to choose topics and difficulty. We do not claim to know any company\'s actual questions.',
      },
      {
        question: 'Is this useful if I have an AWS certification already?',
        answer:
          'Yes. Certifications test recognition of the right answer. Interviews test whether you can explain and defend it, which needs separate practice.',
      },
      {
        question: 'How much does an AWS mock interview cost?',
        answer:
          'It depends on the number of rounds. Message us on WhatsApp with your target role for a quote in INR, USD or GBP.',
      },
    ],
    related: [
      '/mock-interview-preparation',
      '/aws-job-support',
      '/aws-training',
      '/blog/aws-interview-questions',
      '/devops-mock-interview',
      '/system-design-mock-interview', '/job-application',
    ],
    schema: { type: 'Service', name: 'AWS Mock Interview' },
  },

  // ---------------------------------------------------------------------------
  // Software engineer resume writing
  // ---------------------------------------------------------------------------
  {
    path: '/software-engineer-resume-writing',
    cluster: 'resume',
    navLabel: 'Software Engineer Resume',
    title: 'Software Engineer Resume Writing Service | CloudOpsDesk',
    description:
      'Resume writing for software engineers: backend, frontend, full stack and mobile. Achievement-led bullets, ATS-friendly layout, written by working developers.',
    h1: 'Resume Writing Service for Software Engineers',
    intro: [
      'Our **software engineer resume writing** service rewrites your resume so it shows what you built, how it worked and what changed because of it. The people who write it are working developers, so the technical details are accurate and you can defend every line in an interview.',
      'Most developer resumes list a stack and then describe duties: "Developed REST APIs using Spring Boot." That tells a hiring manager very little. We turn it into evidence: what the service did, how much traffic or data it handled, what you designed yourself, and what improved.',
    ],
    highlights: [
      'Written by working developers',
      'ATS-friendly, single column',
      'Backend, frontend, full stack, mobile',
      'Quotes in INR, USD or GBP',
    ],
    sections: [
      {
        heading: 'What we change on a software engineer resume',
        bullets: [
          '**Summary:** two or three lines with your role, years of experience, main languages and the kind of systems you work on.',
          '**Skills:** grouped as languages, frameworks, data stores, cloud and tools, and cut down to what you can talk about in depth.',
          '**Experience bullets:** rewritten as action, technology and result, with real numbers where you have them.',
          '**Projects:** side projects, open-source work or final-year projects written like engineering work, with links to GitHub or a live demo.',
          '**Order and length:** recent, relevant work in detail; older or unrelated roles shortened.',
          '**Layout:** one clean column with standard headings, so it reads well to people and parses cleanly in applicant tracking systems.',
        ],
      },
      {
        heading: 'Before and after examples',
        paragraphs: [
          'These are generic examples. Your resume will use your own work and your own numbers.',
        ],
        bullets: [
          '**Before:** Developed REST APIs using Spring Boot. **After:** Built Spring Boot REST services for order management, with PostgreSQL, Redis caching and contract tests, deployed on Kubernetes.',
          '**Before:** Worked on frontend in React. **After:** Rebuilt the checkout flow in React and TypeScript, split the bundle by route and added end-to-end tests with Playwright.',
          '**Before:** Fixed bugs and did code reviews. **After:** Led the fix for an intermittent payment timeout by tracing it to a connection-pool limit, and added alerting so it was caught early next time.',
          '**Before:** Used AWS. **After:** Moved image processing from a cron server to AWS Lambda and S3 events, removing a server the team had to patch.',
        ],
      },
      {
        heading: 'Different roles, different emphasis',
        bullets: [
          '**Backend engineers:** APIs, data modelling, performance, reliability and the scale of the systems you run.',
          '**Frontend engineers:** user-facing features, performance and accessibility work, design systems and testing.',
          '**Full stack engineers:** features you delivered end to end, and the decisions you made at each layer.',
          '**Mobile engineers:** apps and releases, crash-rate or performance work, and native versus cross-platform experience.',
          '**Freshers and career switchers:** projects, internships and what you can show on GitHub. Freshers can also see our [fresher IT resume service](/fresher-it-resume-writing).',
        ],
      },
      {
        heading: 'Resumes for India, the US and the UK',
        paragraphs: [
          'Expectations differ by market. US employers usually expect a short resume with no photo or personal details. UK employers often say "CV" and accept two pages for experienced candidates. Indian employers vary, and some still ask for notice period and current location. Tell us where you are applying and we format it to suit.',
        ],
      },
      {
        heading: 'How the process works',
        steps: [
          'Send your current resume and two or three job descriptions you are targeting on WhatsApp.',
          'A short call to go through your projects and what you personally did on each.',
          'We send a first draft, with LinkedIn headline and About suggestions if you want them.',
          'You review it and we revise it based on your comments.',
          'You get the final files, ready to upload.',
        ],
      },
      {
        heading: 'After the resume',
        paragraphs: [
          'A better resume brings harder questions: interviewers pick a bullet and ask you to explain it. Practise that in a [Java mock interview](/java-mock-interview) or a [system design mock interview](/system-design-mock-interview). For a full LinkedIn rewrite as well, see [resume and LinkedIn optimization](/resume-linkedin-optimization).',
        ],
      },
    ],
    faqs: [
      {
        question: 'Who writes the software engineer resume?',
        answer:
          'People with hands-on software development experience, so languages, frameworks and architecture terms are used correctly and in context.',
      },
      {
        question: 'Will the resume pass ATS checks?',
        answer:
          'We use a single-column layout, standard headings and plain text for important content, so ATS software can parse it. Keywords from the job description appear only where they are true.',
      },
      {
        question: 'How long should a software engineer resume be?',
        answer:
          'One page is usually enough for under about ten years of experience; two pages for senior engineers with relevant work to show. UK CVs are often two pages.',
      },
      {
        question: 'Do you add skills I do not have?',
        answer:
          'No. Listing tools you cannot discuss tends to fail you in the technical round. We present what you really did as clearly as possible.',
      },
      {
        question: 'Can you include my GitHub and personal projects?',
        answer:
          'Yes. We pick the projects that best support the roles you want and describe them as engineering work, with links.',
      },
      {
        question: 'How much does the service cost?',
        answer:
          'It depends on your experience level and whether you want LinkedIn help too. Message us on WhatsApp for a quote in INR, USD or GBP.',
      },
    ],
    related: [
      '/resume-linkedin-optimization',
      '/fresher-it-resume-writing',
      '/devops-resume-writing',
      '/java-mock-interview',
      '/system-design-mock-interview',
      '/job-application',
    ],
    schema: { type: 'Service', name: 'Software Engineer Resume Writing Service' },
  },
];

export default pages;
