import type { LandingPageData } from './types';

const pages: LandingPageData[] = [
  // ---------------------------------------------------------------- .NET
  {
    path: '/dotnet-job-support',
    cluster: 'job-support',
    navLabel: '.NET Job Support',
    title: '.NET Job Support: C#, ASP.NET Core, EF Core | CloudOpsDesk',
    description:
      '.NET job support for C# developers: ASP.NET Core APIs, Entity Framework Core, dependency injection, Azure deployment and .NET upgrades, over screen share.',
    h1: '.NET Job Support for C# and ASP.NET Core Developers',
    intro: [
      '.NET job support is one-to-one help for developers who are stuck on a C# or ASP.NET Core task at work. You share your screen and keep your own IDE, repository and cloud console. An engineer who has shipped .NET services helps you find the cause, decide on the fix and understand why it works.',
      'Most of our .NET sessions involve ASP.NET Core Web APIs, Entity Framework Core, dependency injection, authentication, background services, unit tests and deployments to Azure App Service, containers or IIS. We also help teams moving legacy .NET Framework code to modern .NET.',
    ],
    highlights: ['C#, ASP.NET Core, EF Core', 'APIs, auth and DI problems', '.NET Framework to .NET 10 upgrades', 'Sessions in IST, US & UK hours'],
    sections: [
      {
        heading: '.NET areas we cover',
        bullets: [
          '**ASP.NET Core:** minimal APIs and controllers, middleware order, model binding and validation, filters, versioning and OpenAPI.',
          '**Entity Framework Core:** migrations, relationships, tracking vs no-tracking queries, N+1 queries, raw SQL and performance tuning on SQL Server or PostgreSQL.',
          '**Dependency injection:** service lifetimes (singleton, scoped, transient), options pattern, configuration and secrets.',
          '**Authentication:** JWT bearer, OpenID Connect with Entra ID (Azure AD), cookie auth, policies and role-based authorization.',
          '**Async and performance:** async/await mistakes, deadlocks, thread-pool starvation, memory leaks, caching and profiling with dotnet-counters and dotnet-trace.',
          '**Testing:** xUnit, NUnit, MSTest, Moq and NSubstitute, WebApplicationFactory integration tests and test containers.',
          '**Deployment:** Azure App Service, Azure Functions, Docker images, IIS hosting, GitHub Actions and Azure DevOps pipelines.',
          '**Front ends on .NET:** Blazor, Razor Pages and MVC, and APIs consumed by Angular or React apps.',
        ],
      },
      {
        heading: '.NET problems we help with',
        paragraphs: ['These are the errors that most often bring .NET developers to us:'],
        bullets: [
          '`Unable to resolve service for type ... while attempting to activate ...`. A service is missing from DI registration, or a scoped service is injected into a singleton.',
          '`A second operation was started on this context instance before a previous operation completed`. Usually a DbContext shared across threads or a missing `await`.',
          '`The instance of entity type ... cannot be tracked because another instance with the same key value is already being tracked` when updating entities in EF Core.',
          '`Cannot access a disposed context instance` from background work that outlives the request scope.',
          '`HTTP Error 500.30 - ASP.NET Core app failed to start` on IIS or App Service, usually a startup exception, a missing setting or the wrong hosting bundle.',
          'CORS errors in the browser (`No \'Access-Control-Allow-Origin\' header is present`) because of middleware order or a missing policy.',
          'NuGet `NU1605` package downgrade warnings and version conflicts after an upgrade.',
          'Slow endpoints caused by N+1 queries, missing indexes or synchronous calls blocking threads.',
        ],
      },
      {
        heading: 'Upgrading to modern .NET',
        paragraphs: [
          'Support for .NET 8 and .NET 9 ended in November 2026, so many teams are moving to .NET 10, the current long-term support release. Others still run .NET Framework 4.x applications and need a plan to move to modern .NET.',
          'We help you use the .NET Upgrade Assistant, replace APIs that no longer exist, move configuration from web.config to appsettings.json, update packages and fix the breaking changes that tests expose. We plan the upgrade in small steps so the application keeps working between them.',
        ],
      },
      {
        heading: 'How a .NET session works',
        steps: [
          'Message us on WhatsApp with the framework version, the project type (API, MVC, Blazor, Functions) and the exact exception text or stack trace.',
          'We assign an engineer who works with that part of .NET and agree on a time slot.',
          'You share your screen and drive Visual Studio, Rider or VS Code. The engineer reads the code and logs with you and explains each step.',
          'Once the fix works, we go over why it failed and what to test, so you can explain it in your pull request.',
        ],
        paragraphs: [
          'You never hand over repository or cloud access. Remove connection strings, keys and customer data from anything you show.',
        ],
      },
      {
        heading: 'Who asks for .NET job support',
        bullets: [
          'C# developers who joined a new project with a large, unfamiliar codebase.',
          'Developers moving from Java, Node.js or Python to .NET.',
          'Engineers upgrading .NET Framework or older .NET applications.',
          'Full stack developers whose Angular or React front end talks to an ASP.NET Core API.',
        ],
      },
      {
        heading: 'What to send before the session',
        bullets: [
          'The full exception message and stack trace.',
          'The target framework from your .csproj file and the versions of key packages.',
          'For EF Core, the query or LINQ expression and the generated SQL if you have it.',
          'For deployment problems, the hosting model and the startup log.',
        ],
        paragraphs: [
          'For more background on how this kind of help works, read [what IT job support is](/blog/what-is-it-job-support). If your project also runs on Azure, see [Azure job support](/azure-job-support).',
        ],
      },
    ],
    faqs: [
      {
        question: 'What does .NET job support include?',
        answer:
          'Live help with your real .NET work: C#, ASP.NET Core APIs, Entity Framework Core, authentication, testing, performance and deployment. You drive your own screen and the engineer guides the debugging and explains the fix.',
      },
      {
        question: 'Do you support .NET Framework as well as modern .NET?',
        answer:
          'Yes. We help with .NET Framework 4.x applications, including Web Forms, MVC 5 and WCF, and with planning their move to modern .NET.',
      },
      {
        question: 'Can you help me upgrade from .NET 8 to .NET 10?',
        answer:
          'Yes. .NET 8 support ended in November 2026. We help you update the target framework and packages, fix breaking changes and get your tests and pipeline passing on .NET 10.',
      },
      {
        question: 'Do you help with Entity Framework Core performance?',
        answer:
          'Yes. We look at the generated SQL, tracking behaviour, N+1 queries, indexes and connection usage, and help you rewrite the slow parts.',
      },
      {
        question: 'Will I need to share my code or credentials?',
        answer:
          'No. You share your screen and stay in your own environment. Never send passwords, keys or connection strings to anyone, including us.',
      },
      {
        question: 'How do I book .NET job support and what does it cost?',
        answer:
          'Send the details of your task on WhatsApp. We confirm an engineer and a time slot. Pricing depends on the hours you need, quoted in INR, USD or GBP.',
      },
    ],
    related: ['/azure-job-support', '/full-stack-job-support', '/angular-job-support', '/java-job-support'],
    schema: { type: 'Service', name: '.NET Job Support' },
  },

  // ---------------------------------------------------------------- Salesforce
  {
    path: '/salesforce-job-support',
    cluster: 'job-support',
    navLabel: 'Salesforce Job Support',
    title: 'Salesforce Job Support: Apex, LWC, Flows | CloudOpsDesk',
    description:
      'Salesforce job support for developers and admins: Apex, Lightning Web Components, Flows, governor limits, integrations and deployments, over screen share.',
    h1: 'Salesforce Job Support for Developers and Admins',
    intro: [
      'Salesforce job support is one-to-one help for developers, admins and consultants who are stuck on a Salesforce task at work. You share your screen and stay logged in to your own org. An engineer who has built on the platform helps you find the cause and choose a fix that respects governor limits and your org’s design.',
      'Most of our Salesforce sessions involve Apex triggers and classes, Lightning Web Components, Flows, SOQL, integrations through REST APIs and Platform Events, test coverage and deployments with the Salesforce CLI.',
    ],
    highlights: ['Apex, LWC, SOQL', 'Flows and automation', 'Governor limit errors', 'Sessions in IST, US & UK hours'],
    sections: [
      {
        heading: 'Salesforce areas we cover',
        bullets: [
          '**Apex:** triggers and trigger frameworks, bulkification, batch, queueable and scheduled Apex, and future methods.',
          '**Lightning Web Components:** wire adapters, Apex calls, events between components, Lightning Data Service and Jest tests.',
          '**Flows:** record-triggered, screen and scheduled flows, fault paths, and migrating old Workflow Rules and Process Builder automation to Flow.',
          '**Data and security:** SOQL and SOSL, sharing rules, profiles and permission sets, field-level security and large data volumes.',
          '**Integrations:** REST and SOAP APIs, named credentials, Platform Events, Change Data Capture and connections to middleware such as MuleSoft.',
          '**Testing and deployment:** test classes and coverage, the Salesforce CLI (sf), scratch orgs, sandboxes, change sets, DevOps Center and CI pipelines.',
          '**Clouds:** Sales Cloud, Service Cloud and Experience Cloud configuration.',
        ],
      },
      {
        heading: 'Salesforce problems we help with',
        paragraphs: ['These are the errors that most often bring Salesforce developers and admins to us:'],
        bullets: [
          '`System.LimitException: Too many SOQL queries: 101`. Queries inside loops or recursive triggers. We help you bulkify the code.',
          '`Apex CPU time limit exceeded` on large updates, often from several automations firing on the same object.',
          '`MIXED_DML_OPERATION` when setup objects such as users and non-setup records are changed in one transaction.',
          '`UNABLE_TO_LOCK_ROW` during batch jobs or integrations that update the same parent records.',
          '`FIELD_CUSTOM_VALIDATION_EXCEPTION` from validation rules that block a flow, test or integration.',
          '`Non-selective query against large object type` on objects with many records.',
          'Deployments failing on test coverage below 75% or on tests that depend on org data.',
          'A Lightning Web Component that does not refresh after a record changes, or a wired Apex method returning stale data.',
        ],
      },
      {
        heading: 'Moving automation to Flow',
        paragraphs: [
          'Salesforce ended support for Workflow Rules and Process Builder at the end of 2025, so many orgs are still moving that automation to Flow. Done in a hurry, the move can create duplicate updates, recursion and CPU limit errors.',
          'We help you map each rule and process to record-triggered flows, decide what runs before save and after save, add fault paths and test the result in a sandbox before deployment.',
        ],
      },
      {
        heading: 'How a Salesforce session works',
        steps: [
          'Message us on WhatsApp with the cloud, the feature (Apex, LWC, Flow, integration) and the exact error text or debug log line.',
          'We assign an engineer who works with that part of the platform and agree on a time slot.',
          'You share your screen and work in your own sandbox, Developer Console or VS Code with the Salesforce extensions. The engineer reads the code, logs and setup with you.',
          'Once the fix works, we go over why it failed and what to test before you deploy.',
        ],
        paragraphs: [
          'You never share your Salesforce login. Work in a sandbox where you can, and hide customer data on screen.',
        ],
      },
      {
        heading: 'Who asks for Salesforce job support',
        bullets: [
          'Salesforce developers new to a large org with many triggers and automations.',
          'Admins moving into development who need help with Apex and LWC.',
          'Java or JavaScript developers starting on a Salesforce project.',
          'Consultants who must deliver an integration or migration on a deadline.',
        ],
      },
      {
        heading: 'What to send before the session',
        bullets: [
          'The full error text and the relevant part of the debug log.',
          'Which object, trigger, flow or component is involved.',
          'Whether you are working in a sandbox, scratch org or production.',
          'For deployments, the failed component list and the test results.',
        ],
        paragraphs: [
          'For more background on how this kind of help works, read [what IT job support is](/blog/what-is-it-job-support).',
        ],
      },
    ],
    faqs: [
      {
        question: 'What does Salesforce job support include?',
        answer:
          'Live help with your real Salesforce work: Apex, Lightning Web Components, Flows, SOQL, integrations, testing and deployments. You stay in your own org and the engineer guides the troubleshooting.',
      },
      {
        question: 'Can you help with governor limit errors?',
        answer:
          'Yes. Too many SOQL queries, CPU time limits and DML limits are among the most common reasons people book. We help you find the code or automation causing them and rewrite it to work in bulk.',
      },
      {
        question: 'Do you help Salesforce admins as well as developers?',
        answer:
          'Yes. We help admins with Flows, security and sharing, validation rules, reports and the move from Workflow Rules and Process Builder to Flow.',
      },
      {
        question: 'Can you help with Salesforce integrations?',
        answer:
          'Yes. We help with REST and SOAP APIs, named credentials, Platform Events, Change Data Capture and integration errors from middleware.',
      },
      {
        question: 'Will I need to share my Salesforce login?',
        answer:
          'No. You share your screen and stay logged in yourself. Never share passwords or security tokens with anyone, including us.',
      },
      {
        question: 'How do I book Salesforce job support and what does it cost?',
        answer:
          'Send the details of your task on WhatsApp. We confirm an engineer and a time slot. Pricing depends on the hours you need, quoted in INR, USD or GBP.',
      },
    ],
    related: ['/servicenow-job-support', '/workday-job-support', '/java-job-support', '/full-stack-job-support'],
    schema: { type: 'Service', name: 'Salesforce Job Support' },
  },

  // ---------------------------------------------------------------- Angular
  {
    path: '/angular-job-support',
    cluster: 'job-support',
    navLabel: 'Angular Job Support',
    title: 'Angular Job Support: RxJS, Signals, Upgrades | CloudOpsDesk',
    description:
      'Angular job support for front-end developers: components, RxJS, signals, forms, routing, NgRx, testing and version upgrades, over screen share in any time zone.',
    h1: 'Angular Job Support for Front-End Developers',
    intro: [
      'Angular job support is one-to-one help for developers who are stuck on an Angular task at work. You share your screen and keep your own editor and repository. An engineer who has built and maintained Angular applications helps you find the cause, fix it and understand the framework behaviour behind it.',
      'Most of our Angular sessions involve components and change detection, RxJS, signals, reactive forms, routing and guards, HTTP interceptors, NgRx state, unit tests and upgrading older Angular versions.',
    ],
    highlights: ['Components, RxJS, signals', 'Forms, routing, NgRx', 'Angular version upgrades', 'Sessions in IST, US & UK hours'],
    sections: [
      {
        heading: 'Angular areas we cover',
        bullets: [
          '**Components:** standalone components, inputs and outputs, content projection, lifecycle hooks and the new control flow (`@if`, `@for`, `@defer`).',
          '**Change detection:** default vs OnPush, signals and computed values, and zoneless change detection.',
          '**RxJS:** choosing switchMap, mergeMap or concatMap, error handling, unsubscribing and avoiding memory leaks.',
          '**Forms:** reactive and template-driven forms, custom validators, dynamic form arrays and typed forms.',
          '**Routing:** lazy loading, guards and resolvers, route parameters and preloading.',
          '**State:** NgRx store, effects and selectors, NgRx SignalStore and service-based state.',
          '**HTTP and security:** interceptors, auth tokens, error handling and CORS problems with the API.',
          '**Testing and tooling:** Jasmine, Jest, Karma, Cypress and Playwright tests, the Angular CLI and build configuration.',
        ],
      },
      {
        heading: 'Angular problems we help with',
        paragraphs: ['These are the errors that most often bring Angular developers to us:'],
        bullets: [
          '`NG0100: ExpressionChangedAfterItHasBeenCheckedError`. A value changes during change detection, often in a lifecycle hook or a shared service.',
          '`NullInjectorError: No provider for HttpClient!` or for one of your own services, usually a missing provider in a standalone setup.',
          '`NG8001: \'app-...\' is not a known element` or `Can\'t bind to \'ngModel\' since it isn\'t a known property of \'input\'` because a component or module is not imported.',
          'Memory leaks and duplicate API calls from subscriptions that are never closed.',
          'A view that does not update with OnPush or signals because an object is changed in place.',
          'Errors after `ng update`, such as removed APIs, changed builders or broken third-party libraries.',
          'Slow pages caused by large bundles, missing lazy loading or heavy change detection cycles.',
        ],
      },
      {
        heading: 'Upgrading Angular',
        paragraphs: [
          'Many enterprise applications are several major versions behind. Angular must be upgraded one major version at a time with `ng update`, and libraries such as Angular Material and NgRx must move with it.',
          'We help you follow the Angular update guide, fix breaking changes, move to standalone components and the new control flow where it helps, and keep the application releasable at each step.',
        ],
      },
      {
        heading: 'How an Angular session works',
        steps: [
          'Message us on WhatsApp with the Angular version, the feature you are working on and the exact error from the console or build.',
          'We assign an engineer who works with that part of Angular and agree on a time slot.',
          'You share your screen and drive your editor and browser dev tools. The engineer reads the code with you and explains each change.',
          'Once the fix works, we go over why it failed and how to test it.',
        ],
        paragraphs: [
          'You never hand over repository access. Hide API keys and customer data on screen.',
        ],
      },
      {
        heading: 'Who asks for Angular job support',
        bullets: [
          'Front-end developers who joined a large Angular codebase.',
          'React or Vue developers moving to an Angular project.',
          'Back-end developers who now own the Angular side of a full stack application.',
          'Teams upgrading an old Angular application to a supported version.',
        ],
      },
      {
        heading: 'What to send before the session',
        bullets: [
          'The full error from the browser console or the build output.',
          'Your Angular version from `ng version`.',
          'The component, service or route involved.',
          'For upgrades, the version you are on and the version you need to reach.',
        ],
        paragraphs: [
          'For more background on how this kind of help works, read [what IT job support is](/blog/what-is-it-job-support). If your front end is in React, see [React job support](/react-job-support).',
        ],
      },
    ],
    faqs: [
      {
        question: 'What does Angular job support include?',
        answer:
          'Live help with your real Angular work: components, change detection, RxJS, signals, forms, routing, state management, testing and upgrades. You drive your own screen and the engineer guides you.',
      },
      {
        question: 'Can you help me upgrade an old Angular application?',
        answer:
          'Yes. We plan the upgrade one major version at a time with ng update, fix breaking changes and update libraries such as Angular Material and NgRx along the way.',
      },
      {
        question: 'Do you help with RxJS?',
        answer:
          'Yes. Choosing the right operator, handling errors and cleaning up subscriptions are some of the most common topics in our Angular sessions.',
      },
      {
        question: 'Do you support AngularJS (version 1.x)?',
        answer:
          'Yes. We help maintain AngularJS applications and plan their migration to modern Angular. AngularJS is no longer supported by Google, so migration planning is usually part of the work.',
      },
      {
        question: 'Will I need to share my code?',
        answer:
          'No. You share your screen and stay in your own environment. Never send passwords or keys to anyone, including us.',
      },
      {
        question: 'How do I book Angular job support and what does it cost?',
        answer:
          'Send the details of your task on WhatsApp. We confirm an engineer and a time slot. Pricing depends on the hours you need, quoted in INR, USD or GBP.',
      },
    ],
    related: ['/react-job-support', '/full-stack-job-support', '/dotnet-job-support', '/nodejs-job-support'],
    schema: { type: 'Service', name: 'Angular Job Support' },
  },

  // ---------------------------------------------------------------- Informatica
  {
    path: '/informatica-job-support',
    cluster: 'job-support',
    navLabel: 'Informatica Job Support',
    title: 'Informatica Job Support: PowerCenter, IDMC | CloudOpsDesk',
    description:
      'Informatica job support for ETL developers: PowerCenter mappings and workflows, IDMC (IICS) integration, performance tuning and migration, over screen share.',
    h1: 'Informatica Job Support for ETL Developers',
    intro: [
      'Informatica job support is one-to-one help for ETL developers who are stuck on an Informatica task at work. You share your screen and stay in your own Designer, Workflow Manager or IDMC console. An engineer who has built Informatica pipelines helps you find the cause and fix it.',
      'Most of our Informatica sessions involve PowerCenter mappings, sessions and workflows, Intelligent Data Management Cloud (IDMC, formerly IICS) Cloud Data Integration, performance tuning, slowly changing dimensions and moving jobs from PowerCenter to the cloud.',
    ],
    highlights: ['PowerCenter and IDMC (IICS)', 'Mappings, sessions, workflows', 'Performance tuning', 'Sessions in IST, US & UK hours'],
    sections: [
      {
        heading: 'Informatica areas we cover',
        bullets: [
          '**PowerCenter:** Designer mappings and mapplets, Workflow Manager sessions and workflows, Workflow Monitor and session logs.',
          '**Transformations:** Lookup, Joiner, Aggregator, Router, Rank, Update Strategy, Normalizer, Expression and SQL transformations.',
          '**IDMC / IICS:** Cloud Data Integration mappings and taskflows, mapping tasks, runtime environments (Secure Agents) and connections.',
          '**Data warehousing:** slowly changing dimensions (Type 1 and Type 2), incremental loads, surrogate keys and audit columns.',
          '**Performance:** pushdown optimization, partitioning, lookup and joiner cache sizing, sorted input and bottleneck analysis from session logs.',
          '**Parameters and scheduling:** parameter files, mapping variables, pmcmd, and scheduling with Control-M, Autosys or the built-in scheduler.',
          '**Sources and targets:** Oracle, SQL Server, Teradata, flat files, Snowflake, Redshift, Azure Synapse and Salesforce connectors (for work inside Salesforce itself, see [Salesforce job support](/salesforce-job-support)).',
        ],
      },
      {
        heading: 'Informatica problems we help with',
        paragraphs: ['These are the problems that most often bring Informatica developers to us:'],
        bullets: [
          'A session failing with `WRT_8229 Database errors occurred` from a constraint, data type or length mismatch at the target.',
          'Lookup cache errors or sessions running out of memory because cache sizes or the lookup condition are wrong.',
          'Sessions that used to finish in minutes now taking hours. We read the session log thread statistics to find whether the reader, transformation or writer is the bottleneck.',
          'Rows rejected silently because of the Update Strategy, data type conversion or truncation, found in the reject (bad) file.',
          'Parameter file values not being picked up, so a workflow runs against the wrong date range or connection.',
          'A Secure Agent that goes offline or a connection test failing in IDMC.',
          'Duplicate or missing rows in an SCD Type 2 dimension.',
        ],
      },
      {
        heading: 'Moving from PowerCenter to IDMC',
        paragraphs: [
          'Many teams are moving PowerCenter workloads to Informatica’s cloud platform, IDMC. Not every PowerCenter feature maps one-to-one, and parameters, connections and scheduling all work differently.',
          'We help you review the converted mappings, rebuild what the migration tools cannot convert, set up runtime environments and connections, and compare row counts and outputs between the old and new jobs before cut-over.',
        ],
      },
      {
        heading: 'How an Informatica session works',
        steps: [
          'Message us on WhatsApp with the product (PowerCenter or IDMC), the source and target, and the error from the session log or job log.',
          'We assign an engineer who works with that part of Informatica and agree on a time slot.',
          'You share your screen and open the mapping, session properties and logs. The engineer reads them with you and explains each step.',
          'Once the fix works, we go over why it failed and how to test it with your data.',
        ],
        paragraphs: [
          'You never hand over repository or database access. Mask customer data in previews and logs before sharing your screen.',
        ],
      },
      {
        heading: 'Who asks for Informatica job support',
        bullets: [
          'ETL developers who joined a project with many existing mappings and workflows.',
          'SQL or database developers moving into ETL work.',
          'Data engineers moving PowerCenter jobs to IDMC or to a cloud data warehouse.',
          'Production support engineers who must fix a failed overnight load quickly.',
        ],
      },
      {
        heading: 'What to send before the session',
        bullets: [
          'The error lines from the session log or job log.',
          'The source and target types and the transformation that fails.',
          'Row counts and timings if the problem is performance.',
          'For IDMC, the runtime environment and connection type.',
        ],
        paragraphs: [
          'For more background on how this kind of help works, read [what IT job support is](/blog/what-is-it-job-support). For cloud data platforms, see [Snowflake job support](/snowflake-job-support) and [data engineer job support](/data-engineer-job-support).',
        ],
      },
    ],
    faqs: [
      {
        question: 'What does Informatica job support include?',
        answer:
          'Live help with your real Informatica work: PowerCenter and IDMC mappings, sessions, workflows, transformations, performance tuning and migrations. You stay in your own tools and the engineer guides the troubleshooting.',
      },
      {
        question: 'Do you support both PowerCenter and IDMC (IICS)?',
        answer:
          'Yes. We help with on-premises PowerCenter and with Cloud Data Integration in IDMC, including moving jobs from one to the other.',
      },
      {
        question: 'Can you help with slow Informatica sessions?',
        answer:
          'Yes. We use the session log to find the bottleneck, then tune caches, partitioning, sorted input or pushdown optimization to fix it.',
      },
      {
        question: 'Do you help with SCD Type 2 mappings?',
        answer:
          'Yes. We help you design and debug slowly changing dimension mappings, including effective dates, current flags and surrogate keys.',
      },
      {
        question: 'Will I need to share my database or repository credentials?',
        answer:
          'No. You share your screen and stay logged in yourself. Never send passwords to anyone, including us.',
      },
      {
        question: 'How do I book Informatica job support and what does it cost?',
        answer:
          'Send the details of your task on WhatsApp. We confirm an engineer and a time slot. Pricing depends on the hours you need, quoted in INR, USD or GBP.',
      },
    ],
    related: ['/data-engineer-job-support', '/snowflake-job-support', '/power-bi-job-support', '/pyspark-job-support'],
    schema: { type: 'Service', name: 'Informatica Job Support' },
  },
];

export default pages;
