import type { LandingPageData } from './types';

const pages: LandingPageData[] = [
  // ---------------------------------------------------------------- SAP
  {
    path: '/sap-job-support',
    cluster: 'job-support',
    navLabel: 'SAP Job Support',
    title: 'SAP Job Support Online: FI/CO, MM, SD, ABAP | CloudOpsDesk',
    description:
      'SAP job support for working consultants: FI/CO, MM, SD, ABAP, S/4HANA and BASIS help over screen share, in IST, US and UK shifts. Bring your ticket and fix it.',
    h1: 'SAP Job Support for Functional and Technical Consultants',
    intro: [
      'SAP job support is for consultants who already have the role and now need to close tickets, finish configuration and get through go-lives. You work in your own SAP system. An experienced SAP consultant joins you over screen share and helps you find the cause and the right fix.',
      'Our SAP online job support covers the modules most project teams run into every week: FI/CO, MM, SD, ABAP, S/4HANA, BASIS and SuccessFactors. You keep control of your system and your login at all times. You do the work and learn why it works.',
    ],
    highlights: [
      'FI/CO, MM, SD, ABAP',
      'S/4HANA migration issues',
      'IST, US & UK shifts',
      'Screen share, you stay in control',
    ],
    sections: [
      {
        heading: 'SAP modules we support',
        bullets: [
          '**FI/CO:** GL account determination, document splitting, automatic payment program (F110), asset accounting, cost center and internal order settlement, period-end closing steps.',
          '**MM:** purchasing document types, release strategies, account determination via OBYC, MIGO and MIRO posting errors, batch and serial number setup.',
          '**SD:** pricing procedures and condition records, output determination, copy control, credit management, billing and revenue account determination (VKOA).',
          '**ABAP:** reports, ALV, BAdIs and enhancement spots, user exits, SmartForms and Adobe Forms, CDS views, RAP basics and performance tuning with ST05 and SAT.',
          '**S/4HANA:** Business Partner (CVI) errors, Universal Journal (ACDOCA) questions, simplification item checks and custom code adaptation with ATC.',
          '**BASIS and SuccessFactors:** transport management (STMS), client copies, job scheduling, kernel and support pack questions; Employee Central and integration basics.',
        ],
      },
      {
        heading: 'Typical SAP tasks people bring to a session',
        paragraphs: [
          'Most requests start with a ticket that has been open too long. A few examples of what we help consultants work through:',
        ],
        bullets: [
          'An IDoc stuck in status 51 or 56. We read the status record in WE02 or BD87, trace the partner profile in WE20 and fix the mapping or master data.',
          'A transport that fails in quality with return code 8. We check the import log, missing objects and dependencies before you re-import.',
          'A short dump in ST22 from a custom ABAP report. We debug it together, find the bad SELECT or field symbol, and you write the fix.',
          'A pricing condition that does not show up on the sales order. We use the pricing analysis to walk through access sequences and requirements.',
          'An S/4HANA conversion issue where custom code uses tables that no longer behave as before, such as old index tables in FI.',
        ],
      },
      {
        heading: 'How a session runs',
        steps: [
          'Send a short note on WhatsApp: module, system type (ECC or S/4HANA), what you are trying to do and any error message or screenshot with client data hidden.',
          'We match you with a consultant who works in that module and agree a time.',
          'You share your screen and drive. The consultant asks questions, points you to the right transaction or table and explains the reasoning.',
          'You make the change, test it and note the steps for your own documentation and future tickets.',
        ],
        paragraphs: [
          'We never ask for your SAP user ID or password. If something needs a change you cannot make with your own authorisations, we help you write the request to your BASIS or security team.',
        ],
      },
      {
        heading: 'Support across IST, US and UK hours',
        paragraphs: [
          'Many SAP consultants in India work on onshore projects and attend calls late in the evening. We schedule SAP sessions in Indian daytime, overlapping UK working hours and US night-shift hours, so you can get help close to when the issue is raised.',
          'For a go-live or hypercare week, tell us in advance and we will try to keep the same consultant available for your daily slot.',
        ],
      },
      {
        heading: 'Who this suits',
        bullets: [
          'Functional consultants moving from one module to another, such as MM to SD.',
          'ABAP developers starting their first S/4HANA or RAP project.',
          'Freshers or career changers placed on an SAP support project with little handover.',
          'Consultants handling a migration from ECC to S/4HANA for the first time.',
        ],
      },
      {
        heading: 'What to have ready before an SAP session',
        bullets: [
          'The transaction code where the problem shows up, and the message number (for example from the message long text or SE91).',
          'Whether the issue is in development, quality or production, and the transport request number if one is involved.',
          'For ABAP issues, the program or class name and the ST22 dump or debugger screenshot.',
          'For interface issues, the IDoc number, message type and partner details.',
          'What the business user expected to happen, in their own words.',
        ],
        paragraphs: [
          'With these details the consultant can usually go straight to the right configuration node or code block, instead of spending the first half of the call on discovery.',
        ],
      },
      {
        heading: 'Related help beyond the ticket',
        paragraphs: [
          'If you are also preparing to switch roles, our [mock interview preparation](/mock-interview-preparation) and [resume and LinkedIn optimization](/resume-linkedin-optimization) services help you present your SAP project work clearly. To see how on-the-job help differs from a course, read [what IT job support is](/blog/what-is-it-job-support).',
        ],
      },
    ],
    faqs: [
      {
        question: 'What is SAP job support?',
        answer:
          'It is one-to-one help for people already working on SAP projects. An experienced consultant joins you over screen share to work through your real tickets, configuration and ABAP issues while you stay in control of the system.',
      },
      {
        question: 'Which SAP modules do you cover?',
        answer:
          'FI/CO, MM, SD, ABAP, S/4HANA, BASIS and SuccessFactors are the most common. If your module is less common, such as PP, QM or EWM, message us and we will tell you honestly whether we have someone suitable.',
      },
      {
        question: 'Do you help with ECC to S/4HANA migration issues?',
        answer:
          'Yes. We help with readiness checks, Business Partner conversion errors, custom code remediation using ATC results and testing after conversion. You run the steps; we guide the analysis.',
      },
      {
        question: 'Will you need access to my SAP system?',
        answer:
          'No. You share your screen and use your own login. We never ask for credentials. Mask any client-sensitive data before the session if your project requires it.',
      },
      {
        question: 'Can I get SAP online job support for a few days only?',
        answer:
          'Yes. Some people need help for a single go-live week, others for a few months. Contact us on WhatsApp for current pricing and available schedules.',
      },
      {
        question: 'Do you support ABAP on Cloud or BTP?',
        answer:
          'We can help with ABAP RESTful Application Programming Model concepts and CDS views. For specific BTP services, share the details first so we can confirm the right consultant is available.',
      },
    ],
    related: ['/oracle-epm-job-support', '/workday-job-support', '/salesforce-job-support', '/mock-interview-preparation', '/blog/what-is-it-job-support'],
    schema: { type: 'Service', name: 'SAP Job Support' },
  },

  // ---------------------------------------------------------------- Workday
  {
    path: '/workday-job-support',
    cluster: 'job-support',
    navLabel: 'Workday Job Support',
    title: 'Workday Job Support: HCM, EIB, Studio | CloudOpsDesk',
    description:
      'Workday job support for HCM, Financials and integration consultants. Get help with EIB, Studio, Core Connectors, BIRT and security, in IST, US or UK hours.',
    h1: 'Workday Job Support for HCM, Financials and Integration Work',
    intro: [
      'Workday job support gives you a second pair of experienced eyes on your tenant work. You might be configuring a business process, building an EIB, or chasing a calculated field that returns blank. A Workday practitioner works through it with you on a screen share call.',
      'You stay logged in as yourself, in your own tenant. We explain the setup, you make the changes, and you leave the session understanding how the pieces connect.',
    ],
    highlights: [
      'HCM & Financials',
      'EIB, Studio, Core Connectors',
      'Reports & BIRT',
      'Morning, evening and night slots',
    ],
    sections: [
      {
        heading: 'Workday areas we help with',
        bullets: [
          '**HCM:** hire, job change and termination business processes, supervisory organizations, compensation plans, absence and time tracking setup.',
          '**Financials:** chart of accounts with worktags, supplier invoices, customer accounts, business assets and the period close process.',
          '**Integrations:** EIB inbound and outbound, Core Connector: Worker, Cloud Connect for benefits, Workday Studio assemblies and PECI or PICOF style outbound feeds.',
          '**Reporting:** advanced, matrix and composite reports, calculated fields, report data sources and filters, and BIRT layouts for letters and documents.',
          '**Security:** user-based and role-based security groups, domain and business process security policies, and why a user can or cannot see a field.',
          '**Business processes:** conditions, routing, approval chains, notifications and sub-processes.',
        ],
      },
      {
        heading: 'Problems we see often',
        paragraphs: [
          'Workday rarely throws long stack traces. The difficulty is usually in understanding how configuration objects affect each other. Some common examples:',
        ],
        bullets: [
          'An EIB load that fails on a reference ID. We check the spreadsheet template, the reference ID type and the integration event messages.',
          'A Studio integration that works in the sandbox but times out in production. We look at paging, the web service version and how the assembly handles large responses.',
          'A calculated field that returns nothing for some workers. We trace the related business object and check effective dates.',
          'A security change that was activated but has no effect. We check pending security policy changes and group membership.',
          'A BIRT offer letter where fields shift or wrap badly. We adjust the layout and the data source behind it.',
        ],
      },
      {
        heading: 'What happens in a Workday session',
        steps: [
          'Message us with your area (HCM, Financials, integrations or reporting) and a description of the task, with any error text copied out.',
          'We confirm a practitioner who works in that area and fix a time that suits your shift.',
          'On the call, you share your screen while logged into your own tenant. We walk the configuration together, starting from the task or integration event.',
          'You make each change and test in sandbox or implementation tenant first. We help you note what changed so you can repeat it during migration to production.',
        ],
      },
      {
        heading: 'Scheduling around your client\'s time zone',
        paragraphs: [
          'Workday consultants often support clients in North America while sitting in India. That means testing and deployments happen during the US day, which is night in IST. We offer Workday sessions in Indian business hours as well as late-evening and night slots that match US and UK working days.',
          'If your tenant refresh or release window is fixed, share the date early so we can line up help before and after it.',
        ],
      },
      {
        heading: 'Who uses Workday job support',
        bullets: [
          'HR technology professionals who recently moved into Workday from SAP or Oracle HCM.',
          'Integration developers new to Workday Studio or XSLT transformations.',
          'Report writers asked to own reporting for the first time.',
          'Consultants handling a semi-annual Workday release and its impact on existing setup.',
        ],
      },
      {
        heading: 'Making sense of Workday releases',
        paragraphs: [
          'Workday ships major feature releases twice a year, and each one can change delivered business processes, report data sources or web service versions. Teams often get a short preview window to test.',
          'We help you read the release notes for your areas, decide which features to switch on, and build a small test plan for integrations and reports that depend on changed objects. You run the tests in your preview tenant; we help you interpret failures and plan the fix.',
        ],
      },
      {
        heading: 'Your data and access',
        paragraphs: [
          'Workday holds sensitive employee and financial data. We never ask for credentials or proxy access. If your project rules require it, use test data or blur personal fields during the call. Our role is to explain and guide; the work in the tenant is done by you.',
          'Planning your next role? Our [job application service](/job-application) and [interview preparation](/interview-preparation) services can help once your project is stable. You can also browse every area we cover on the [IT job support](/job-support) page.',
        ],
      },
    ],
    faqs: [
      {
        question: 'What does Workday job support include?',
        answer:
          'One-to-one help with your real Workday tasks: business process configuration, HCM and Financials setup, EIB and Studio integrations, custom reports, calculated fields and security. You share your screen and work in your own tenant.',
      },
      {
        question: 'Can you help with Workday Studio integrations?',
        answer:
          'Yes. We help with assembly design, web service calls, error handling, XSLT and debugging integration events. If you are new to Studio, we also explain when EIB or a Core Connector is the simpler choice.',
      },
      {
        question: 'Do you support Workday Financials as well as HCM?',
        answer:
          'Yes. Financials questions usually involve worktags, accounting rules, supplier and customer processes, and period close. Share your task first so we can match the right person.',
      },
      {
        question: 'Can you help me understand why a report shows wrong data?',
        answer:
          'Yes. We trace the data source, filters, prompts, effective dating and calculated fields with you. Most report issues come from one of these, and learning to trace them saves a lot of time later.',
      },
      {
        question: 'Will you log in to my Workday tenant?',
        answer:
          'No. You log in with your own account and share your screen. We never ask for passwords, and you make every change yourself.',
      },
      {
        question: 'How do I start and what does it cost?',
        answer:
          'Send your Workday area and task on WhatsApp. We will confirm availability and share current pricing and schedule options.',
      },
    ],
    related: ['/servicenow-job-support', '/sap-job-support', '/salesforce-job-support', '/interview-preparation', '/blog/what-is-it-job-support'],
    schema: { type: 'Service', name: 'Workday Job Support' },
  },

  // ---------------------------------------------------------------- ServiceNow
  {
    path: '/servicenow-job-support',
    cluster: 'job-support',
    navLabel: 'ServiceNow Job Support',
    title: 'ServiceNow Job Support: ITSM, Admin, Dev | CloudOpsDesk',
    description:
      'ServiceNow job support for admins and developers: business rules, client scripts, Flow Designer, CMDB, Service Portal and upgrades. Live help in your shift.',
    h1: 'ServiceNow Job Support for Admins and Developers',
    intro: [
      'ServiceNow job support is practical help with the instance you work on every day. Maybe a business rule runs twice, a catalog item variable will not hide, or an upgrade left skipped records you do not understand. An experienced ServiceNow developer works through it with you on a call.',
      'You use your own sub-production instance and your own login. We guide the debugging and explain platform behaviour. You write the script, update the record and commit the update set.',
    ],
    highlights: [
      'ITSM, CMDB, Service Portal',
      'Scripting & Flow Designer',
      'Upgrade and clone help',
      'Shift-friendly sessions',
    ],
    sections: [
      {
        heading: 'What we help with on the ServiceNow platform',
        bullets: [
          '**ITSM:** incident, problem, change and request configuration, assignment rules, SLAs and notifications.',
          '**Server-side scripting:** business rules (before, after, async, display), script includes, GlideRecord and GlideAggregate queries, scheduled jobs and fix scripts.',
          '**Client-side scripting:** client scripts, UI policies, GlideAjax calls and catalog client scripts.',
          '**Flow Designer and IntegrationHub:** flows, subflows, actions, spokes and REST steps, plus migrating older workflows to flows.',
          '**Service Portal:** widgets, server and client controllers, AngularJS basics, and portal pages for catalog and knowledge.',
          '**CMDB:** CI classes, relationships, Identification and Reconciliation rules, and Discovery or Service Mapping data issues.',
          '**Administration:** ACLs, update sets, scoped applications, clones and family upgrades.',
        ],
      },
      {
        heading: 'Examples of ServiceNow tickets we work through',
        bullets: [
          'A before business rule updates a field, but an after rule overwrites it. We use the script debugger and session debug logs to see the order of execution.',
          'A GlideAjax call returns null on the form. We check the script include is client callable and the ACL on it.',
          'An integration with an external REST API fails after a certificate change. We test the REST message, review the outbound HTTP log and check MID Server settings if used.',
          'Duplicate CIs keep appearing after Discovery. We review identification rules and the data source priorities.',
          'Post-upgrade skipped records in the upgrade history. We compare customised files with the new baseline and help you decide what to merge or revert.',
        ],
      },
      {
        heading: 'How we work together on a call',
        paragraphs: [
          'Before the call, send the story or incident text and what you have already tried. A clear problem statement often saves half the session.',
          'During the call you share your screen in a development or test instance. We start by reproducing the issue, then turn on the right debugging tool: script tracer, debug business rule, session log or the REST API explorer. Once the cause is clear, you write the fix while we review it, and you move it through your normal update set process.',
          'At the end, we suggest what to test and how to explain the change in your ticket or change request.',
        ],
      },
      {
        heading: 'Hours that fit ServiceNow support rotations',
        paragraphs: [
          'Many ServiceNow teams run follow-the-sun support with India covering the morning and the US or UK picking up later. We offer ServiceNow sessions in Indian daytime, UK afternoon and US overlap hours, so you can get help on a P2 ticket or a release task inside your own shift.',
          'If your team freezes changes before a release window, book help a few days before so the fix can go through testing on time.',
        ],
      },
      {
        heading: 'Who this is for',
        bullets: [
          'ServiceNow administrators moving into development work.',
          'Developers from Java or JavaScript backgrounds who are new to Glide APIs.',
          'ITSM process consultants who need to understand the configuration behind the process.',
          'Engineers handling their first family upgrade or clone.',
        ],
      },
      {
        heading: 'Habits that make ServiceNow work easier',
        bullets: [
          'Check which update set is current before you touch anything. Many lost changes come from working in Default.',
          'Prefer configuration over code. A UI policy or flow is easier to upgrade than a custom script.',
          'Avoid current.update() inside before business rules; it causes recursion and double writes.',
          'Use GlideAggregate for counts instead of looping over GlideRecord results.',
          'Test as a real user with impersonation, not only as admin, so ACL problems show up early.',
        ],
        paragraphs: [
          'We point these out as they come up in your own tickets, so they stick.',
        ],
      },
      {
        heading: 'Keep growing after the ticket is closed',
        paragraphs: [
          'Once your work is under control, you might be thinking about the next move. Our [mock interview preparation](/mock-interview-preparation) and [resume and LinkedIn optimization](/resume-linkedin-optimization) can help you present your ServiceNow projects. For other platforms we cover, see [Workday job support](/workday-job-support) and the main [IT job support](/job-support) page.',
        ],
      },
    ],
    faqs: [
      {
        question: 'What is ServiceNow job support?',
        answer:
          'It is one-to-one guidance on your actual ServiceNow work. An experienced developer helps you debug scripts, configure ITSM, build flows or plan upgrades over screen share, while you work in your own instance.',
      },
      {
        question: 'Do you help with both admin and development work?',
        answer:
          'Yes. We cover administration (ACLs, update sets, clones, users and groups) and development (business rules, client scripts, script includes, Flow Designer, IntegrationHub and Service Portal widgets).',
      },
      {
        question: 'Can you help with a ServiceNow upgrade?',
        answer:
          'Yes. We help you review skipped records, test customised areas, check deprecated APIs and plan remediation. The upgrade itself is run by your team; we help you understand the impact.',
      },
      {
        question: 'Do you support CMDB and Discovery issues?',
        answer:
          'Yes, including CI class design, relationship types, identification and reconciliation rules and duplicate CI clean-up. Share your use case first so we can match the right person.',
      },
      {
        question: 'Will you work directly in my instance?',
        answer:
          'No. You share your screen and use your own account. We never ask for credentials. You write and commit every change.',
      },
      {
        question: 'How quickly can I get a session?',
        answer:
          'It depends on the topic and your preferred time. Message us on WhatsApp with your issue and shift, and we will confirm availability and current pricing.',
      },
    ],
    related: ['/workday-job-support', '/salesforce-job-support', '/java-job-support', '/mock-interview-preparation', '/blog/what-is-it-job-support'],
    schema: { type: 'Service', name: 'ServiceNow Job Support' },
  },

  // ---------------------------------------------------------------- Oracle EPM
  {
    path: '/oracle-epm-job-support',
    cluster: 'job-support',
    navLabel: 'Oracle EPM Job Support',
    title: 'Oracle EPM Job Support: Planning, FCCS, ARCS | CloudOpsDesk',
    description:
      'Oracle EPM job support for Planning (PBCS/EPBCS), FCCS, ARCS, Essbase and Data Management. Get help with rules, Groovy and EPM Automate in your shift.',
    h1: 'Oracle EPM Job Support for Planning, Consolidation and Reconciliation',
    intro: [
      'Oracle EPM job support is for consultants and finance system admins who are already on an EPM Cloud or on-premise project. Common work includes a data load that rejects half the rows, a business rule that runs for an hour, or a consolidation that does not tie out. An experienced EPM consultant works through it with you over screen share.',
      'You work in your own environment with your own login. We help you read the job console, the logs and the rule logic, and you make the fix.',
    ],
    highlights: [
      'Planning, FCCS, ARCS',
      'Essbase & business rules',
      'Data Management & EPM Automate',
      'Month-end close help',
    ],
    sections: [
      {
        heading: 'Oracle EPM products we cover',
        bullets: [
          '**Planning (PBCS / EPBCS):** dimensions, forms, smart lists, task lists, approval units and the Financials, Workforce, Capital and Projects modules.',
          '**FCCS:** consolidation and translation, intercompany eliminations, ownership, journals, configurable consolidation rules and close manager.',
          '**ARCS:** reconciliation formats, profiles, matching rules in Transaction Matching and auto-reconciliation.',
          '**Essbase:** BSO and ASO cubes, calc scripts, member formulas, MDX, and outline design for performance.',
          '**Data Integration / Data Management:** import formats, location setup, mapping rules, period mapping and drill-through.',
          '**Automation:** EPM Automate scripts, REST API calls, scheduled jobs and Groovy business rules in Calculation Manager.',
        ],
      },
      {
        heading: 'Issues people bring to EPM sessions',
        bullets: [
          'Data load fails with dimension member not found errors. We trace mappings and check whether the member exists or needs a new mapping rule.',
          'A Planning business rule is slow. We look at FIX statements, dense and sparse settings and whether a Groovy rule could limit the calculation to edited cells.',
          'FCCS translated balances do not match the expected rate. We review the rate accounts, override settings and the translation rules.',
          'An EPM Automate script fails overnight. We read the output, check the login method and fix the order of uploads, imports and rule runs.',
          'ARCS auto-match is missing obvious pairs. We check the matching rules, tolerances and the source data format.',
        ],
      },
      {
        heading: 'A session, step by step',
        steps: [
          'Share the product, the module, and the exact error or symptom on WhatsApp. A screenshot of the job details helps.',
          'We pair you with an EPM consultant who knows that product.',
          'In the call, you open the application and walk us to the problem. We ask for the logs, rule script or mapping that matters.',
          'Together we identify the cause. You update the rule, mapping or setting, rerun the job and validate the numbers.',
          'We summarise what changed and what to retest, so you can explain it to your finance users.',
        ],
      },
      {
        heading: 'Close calendar and time-zone coverage',
        paragraphs: [
          'EPM work bunches around month-end, quarter-end and budget cycles. Many finance teams sit in the US or UK while the EPM consultant sits in India. We offer EPM sessions during Indian working hours and in the evening and night slots that overlap UK and US close calendars.',
          'If you already know your close dates or planning cycle deadlines, tell us early so help is lined up for those days.',
        ],
      },
      {
        heading: 'Who it helps',
        bullets: [
          'Hyperion on-premise consultants moving to EPM Cloud.',
          'Planning consultants asked to support FCCS or ARCS for the first time.',
          'Finance professionals who have become application admins.',
          'Developers writing their first Groovy rules or EPM Automate scripts.',
        ],
      },
      {
        heading: 'Preparing for an EPM session',
        paragraphs: [
          'EPM problems often span several objects, so a little preparation goes a long way. Before the call, open the Jobs console and note the job ID and status of the failed run. For data loads, export the process details or the validation errors. For rules, have the rule name, its runtime prompts and the point of view you used.',
          'If the issue appeared after the monthly EPM Cloud update, mention that too. We will check whether a recent change in behaviour could explain it, and you can raise a service request with Oracle if it looks like a product defect.',
        ],
      },
      {
        heading: 'Confidential numbers stay confidential',
        paragraphs: [
          'Financial data is sensitive. We do not need your credentials and you can work with test data or hide figures during the call. The focus is on logic, setup and logs, not on your company\'s numbers.',
          'You may also find [SAP job support](/sap-job-support) useful if your EPM application loads from SAP. If you are aiming for a new role, our [resume and LinkedIn optimization](/resume-linkedin-optimization) service can help you describe your EPM project work. All our support areas are listed on the [IT job support](/job-support) page.',
        ],
      },
    ],
    faqs: [
      {
        question: 'What is Oracle EPM job support?',
        answer:
          'It is one-to-one help on your live Oracle EPM work, covering Planning, FCCS, ARCS, Essbase and data integration. A consultant guides you over screen share while you work in your own environment.',
      },
      {
        question: 'Do you support both EPM Cloud and on-premise Hyperion?',
        answer:
          'Most requests are for EPM Cloud, but we also help with on-premise Hyperion Planning, Essbase and HFM questions. Share your version and module so we can match the right person.',
      },
      {
        question: 'Can you help me write Groovy business rules?',
        answer:
          'Yes. We explain the EPM Groovy API, help you work with edited cells and data grids, and review your script for performance and errors. You write and deploy the rule.',
      },
      {
        question: 'Can you help automate data loads with EPM Automate?',
        answer:
          'Yes. We help you build and debug scripts that upload files, run integrations, launch rules and export data, and check how they are scheduled on your server.',
      },
      {
        question: 'Can I get help during month-end close?',
        answer:
          'Yes, if you plan ahead. Tell us your close dates and shift, and we will confirm availability. Contact us on WhatsApp for current pricing.',
      },
      {
        question: 'Do I need to share financial data?',
        answer:
          'No. You keep control of the screen and can hide or use test figures. We focus on the setup, rules and logs.',
      },
    ],
    related: ['/sap-job-support', '/workday-job-support', '/resume-linkedin-optimization', '/blog/what-is-it-job-support'],
    schema: { type: 'Service', name: 'Oracle EPM Job Support' },
  },

  // ---------------------------------------------------------------- Java
  {
    path: '/java-job-support',
    cluster: 'job-support',
    navLabel: 'Java Job Support',
    title: 'Java Job Support: Spring Boot, Microservices | CloudOpsDesk',
    description:
      'Java job support for developers on Spring Boot, microservices, JPA/Hibernate and Kafka. Debug memory leaks, slow APIs and failing tests with a senior engineer.',
    h1: 'Java Job Support for Spring Boot and Microservices Developers',
    intro: [
      'Java job support helps developers who are stuck on a real story or production bug. You might have a Spring Boot service that will not start, a Hibernate query that loads the whole table, or a Kafka consumer that keeps rebalancing. A senior Java engineer pairs with you over screen share until the cause is clear.',
      'You write the code in your own IDE and repository. We read stack traces with you, suggest what to check next and review your fix before you raise the pull request.',
    ],
    highlights: [
      'Spring Boot & microservices',
      'JPA, Hibernate, Kafka',
      'Memory and performance',
      'IST, US & UK slots',
    ],
    sections: [
      {
        heading: 'Java topics we cover',
        bullets: [
          '**Spring Boot:** auto-configuration, profiles, bean creation errors, Spring Security filters, OAuth2 and JWT, and actuator endpoints.',
          '**Microservices:** service-to-service calls with Feign or WebClient, Resilience4j circuit breakers, API gateways, config servers and distributed tracing.',
          '**Persistence:** JPA entity mapping, Hibernate lazy loading and LazyInitializationException, the N+1 select problem, transactions and Flyway or Liquibase migrations.',
          '**Messaging:** Kafka producers and consumers, consumer groups, offsets, retries and dead-letter topics; RabbitMQ basics.',
          '**Performance:** heap dumps, OutOfMemoryError, GC logs, thread dumps for deadlocks and high CPU, and connection pool tuning with HikariCP.',
          '**Testing and CI:** JUnit 5, Mockito, Testcontainers, Spring Boot test slices, and Maven or Gradle builds failing in Jenkins or GitHub Actions.',
        ],
      },
      {
        heading: 'Real situations we help untangle',
        bullets: [
          'The application fails at startup with UnsatisfiedDependencyException. We read the full cause chain and find the missing bean or circular dependency.',
          'An endpoint takes seconds under load. We enable SQL logging, find the N+1 queries and you rewrite them with a fetch join or entity graph.',
          'A pod restarts with OOMKilled in Kubernetes. We compare container memory limits with JVM heap settings and look at a heap dump for the leak.',
          'Kafka messages are processed twice. We review commit settings, idempotency and how the consumer handles exceptions.',
          'Tests pass locally but fail in CI. We check test order, shared state, time zones and container availability in the pipeline.',
        ],
      },
      {
        heading: 'How the pairing works',
        paragraphs: [
          'Message us with the stack trace, Java and Spring Boot versions and a short description of the story. We confirm an engineer with matching experience.',
          'On the call you share your IDE and terminal. We usually start by reproducing the problem locally or reading the logs from the failing environment. You set breakpoints, run the tests and make changes; the engineer explains what each clue means. Before ending, we go over the diff together so you can defend it in code review.',
        ],
      },
      {
        heading: 'When we are available',
        paragraphs: [
          'Java developers in India often work with US product teams or UK banks, and stand-ups land at odd hours. We run Java sessions in the Indian morning and afternoon, plus late evening and night slots that line up with UK and US working days.',
          'For a release with a fixed date, book a few sessions across the week instead of one long call the night before.',
        ],
      },
      {
        heading: 'Good fit for',
        bullets: [
          'Developers moving from monoliths to Spring Boot microservices.',
          'Engineers joining a project with Kafka or event-driven design for the first time.',
          'Developers on call for a Java service who need help with production debugging.',
          'Testers or support engineers moving into Java development.',
        ],
        paragraphs: [
          'It also helps developers who know core Java well but have not yet worked with Spring\'s annotations, dependency injection and configuration properties, which can feel like magic until someone explains what happens at startup.',
        ],
      },
      {
        heading: 'Information that speeds up Java debugging',
        bullets: [
          'The full stack trace, including every "Caused by" section, not only the first line.',
          'Your Java, Spring Boot and key library versions from the pom.xml or build.gradle.',
          'Whether the problem happens locally, in a shared environment or only in production.',
          'Recent changes: a dependency upgrade, a new config property or a schema migration.',
          'For performance issues, a thread dump, GC log or APM trace if your team has one.',
        ],
        paragraphs: [
          'With these to hand, the first few minutes go to finding the cause instead of collecting context.',
        ],
      },
      {
        heading: 'Next steps for your Java career',
        paragraphs: [
          'Getting comfortable at work often leads to the next interview. Practise with our [Java mock interview](/java-mock-interview), go through these [Java Spring Boot interview questions](/blog/java-spring-boot-interview-questions), or prepare for design rounds with a [system design mock interview](/system-design-mock-interview). If your work spans front end too, see [full stack job support](/full-stack-job-support).',
        ],
      },
    ],
    faqs: [
      {
        question: 'What does Java job support cover?',
        answer:
          'Help with your real Java work: Spring Boot services, microservices communication, JPA and Hibernate, Kafka, performance and memory problems, unit and integration tests, and build or CI failures.',
      },
      {
        question: 'Can you help me debug a memory leak or OutOfMemoryError?',
        answer:
          'Yes. We help you capture a heap dump, open it in a tool such as Eclipse MAT or VisualVM, find what is holding references and fix the code or configuration.',
      },
      {
        question: 'Do you support older Java versions or only the latest?',
        answer:
          'Many projects still run Java 8 or 11 alongside newer LTS releases. We help with whatever version your project uses, including upgrade issues between versions.',
      },
      {
        question: 'Will you write the code for me?',
        answer:
          'No. You write the code in your own environment. We explain, suggest approaches and review your changes, so you understand them and can maintain them.',
      },
      {
        question: 'Can you help with Kafka in Spring Boot?',
        answer:
          'Yes. Common topics are consumer configuration, error handling, retries and dead-letter topics, serialization and how offsets are committed.',
      },
      {
        question: 'How do I book Java job support?',
        answer:
          'Send your stack trace or task summary on WhatsApp with your preferred time. We will confirm an engineer and share current pricing.',
      },
    ],
    related: ['/python-job-support', '/full-stack-job-support', '/java-mock-interview', '/blog/java-spring-boot-interview-questions', '/selenium-job-support', '/blog/selenium-interview-questions'],
    schema: { type: 'Service', name: 'Java Job Support' },
  },

  // ---------------------------------------------------------------- Python
  {
    path: '/python-job-support',
    cluster: 'job-support',
    navLabel: 'Python Job Support',
    title: 'Python Job Support: Django, FastAPI | CloudOpsDesk',
    description:
      'Python job support for developers and automation engineers: Django, FastAPI, Flask, pandas, pytest and packaging. Fix bugs and slow code with an expert guide.',
    h1: 'Python Job Support for Web, Automation and Data Work',
    intro: [
      'Python job support is for people who use Python at work and hit a wall. The task might be a Django migration that breaks in staging, a FastAPI endpoint that blocks under load, or a pandas script that runs out of memory on the real file. An experienced Python developer works through it with you on a call.',
      'You keep your code, repository and environment. We help you read tracebacks, choose a better approach and review your change.',
    ],
    highlights: [
      'Django, FastAPI, Flask',
      'Scripts & automation',
      'pandas and data tasks',
      'Sessions in your shift',
    ],
    sections: [
      {
        heading: 'Where we help in Python',
        bullets: [
          '**Web frameworks:** Django models, migrations, ORM queries and admin; Django REST Framework serializers and permissions; FastAPI with Pydantic, dependencies and async routes; Flask blueprints and extensions.',
          '**Automation:** scripts that call REST APIs, parse logs, move files, work with boto3 or the Azure SDK, and run from cron or a CI job.',
          '**Data work:** pandas joins, groupby and reshaping, reading large CSV or Parquet files, and SQLAlchemy for database access.',
          '**Testing:** pytest fixtures, parametrize, mocking with unittest.mock, coverage, and tests that fail only in CI.',
          '**Packaging and environments:** virtualenv, pip, Poetry, pyproject.toml, dependency conflicts and Docker images for Python apps.',
          '**Performance:** profiling with cProfile, async versus threads versus processes, Celery task queues and caching.',
        ],
      },
      {
        heading: 'Common Python problems we work through',
        bullets: [
          'ModuleNotFoundError only inside Docker or CI. We check the working directory, install step and package layout.',
          'A Django view makes hundreds of queries. We use the debug toolbar or query logging and fix it with select_related or prefetch_related.',
          'A FastAPI service slows down when one route calls a blocking library. We move the call off the event loop or change the route definition.',
          'A pandas job runs out of memory. We read the file in chunks, set dtypes and drop unneeded columns early.',
          'A pip install fails with a resolver conflict. We pin versions properly and explain why the conflict appeared.',
        ],
      },
      {
        heading: 'What a Python session looks like',
        steps: [
          'Send the traceback or a short description of the task, your Python version and the framework you use.',
          'We pick a developer who works with that stack and agree a time.',
          'You share your editor and terminal. We reproduce the problem first, then narrow it down with prints, a debugger or a failing test.',
          'You write the fix and a test that proves it. We review it with you before you push.',
        ],
      },
      {
        heading: 'Morning, evening or night: pick what suits you',
        paragraphs: [
          'Python work spans product teams, data teams and operations, so working hours vary a lot. We schedule Python sessions in Indian daytime and also in the evening and overnight hours that line up with UK and US teams.',
          'If you prefer short daily check-ins during a hard sprint, say so when you message us.',
        ],
      },
      {
        heading: 'Who asks for Python job support',
        bullets: [
          'Backend developers new to Django or FastAPI.',
          'DevOps and QA engineers writing automation scripts in Python for the first time.',
          'Analysts moving from Excel to pandas.',
          'Developers maintaining older Python code during an upgrade to a newer Python 3 release.',
        ],
        paragraphs: [
          'A typical request: a script written by a former colleague runs every night, nobody fully understands it, and it has started failing after a library update. We read it with you, add logging where it is blind, pin the dependency and write a small test so the next change is safer.',
        ],
      },
      {
        heading: 'Writing Python your team will accept',
        paragraphs: [
          'Fixing the bug is half the job. Code review is the other half. During sessions we also point out the small things reviewers usually flag: missing type hints on public functions, bare except blocks that hide errors, mutable default arguments, and logging with print instead of the logging module.',
          'If your team uses tools like ruff, black, flake8 or mypy in CI, we help you read their output and fix warnings properly instead of silencing them. Over time this makes your pull requests faster to approve.',
        ],
      },
      {
        heading: 'Related services',
        paragraphs: [
          'If your Python work is mainly about pipelines and Spark, see [data engineer job support](/data-engineer-job-support). For model training and deployment, see [AI/ML job support](/ai-ml-job-support). Python scripts that automate tests fit well with [QA automation job support](/qa-job-support). Everything else is listed on the [IT job support](/job-support) page.',
        ],
      },
    ],
    faqs: [
      {
        question: 'What is Python job support?',
        answer:
          'It is one-to-one help with the Python tasks you have at work, from web APIs and automation scripts to pandas processing and tests. You work in your own environment while an experienced developer guides you.',
      },
      {
        question: 'Which Python frameworks do you support?',
        answer:
          'Django, Django REST Framework, FastAPI and Flask are the most common. We also help with Celery, SQLAlchemy, pandas and pytest.',
      },
      {
        question: 'Can you help with Python automation for DevOps tasks?',
        answer:
          'Yes. Typical work includes scripts using boto3 or cloud SDKs, parsing logs, calling REST APIs and running scripts from CI pipelines or scheduled jobs.',
      },
      {
        question: 'My code works locally but fails in Docker. Can you help?',
        answer:
          'Yes. This is common. We check the base image, how dependencies are installed, environment variables and file paths inside the container.',
      },
      {
        question: 'Do you write the Python code for me?',
        answer:
          'No. You write and commit the code. We explain the problem, suggest approaches and review your work so you can handle similar issues on your own.',
      },
      {
        question: 'How do I get started?',
        answer:
          'Message us on WhatsApp with your task, traceback and preferred time. We will confirm a developer and share current pricing.',
      },
    ],
    related: ['/java-job-support', '/data-engineer-job-support', '/ai-ml-job-support', '/qa-job-support'],
    schema: { type: 'Service', name: 'Python Job Support' },
  },

  // ---------------------------------------------------------------- Azure
  {
    path: '/azure-job-support',
    cluster: 'job-support',
    navLabel: 'Azure Job Support',
    title: 'Azure Job Support: AKS, DevOps, Terraform | CloudOpsDesk',
    description:
      'Azure job support for cloud and DevOps engineers: AKS, Azure DevOps pipelines, Bicep and Terraform, VNets and Private Endpoints, Entra ID RBAC. Live help.',
    h1: 'Azure Job Support for Cloud and DevOps Engineers',
    intro: [
      'Azure job support helps engineers who are building or running workloads on Microsoft Azure. The task might be an Azure DevOps pipeline that fails on a service connection, an AKS cluster that cannot pull from ACR, or a Private Endpoint that resolves to a public IP. An experienced Azure engineer works through it with you.',
      'You use your own subscription access and tools. We guide the troubleshooting and explain the Azure behaviour; you run the commands and change the code.',
    ],
    highlights: [
      'AKS & App Service',
      'Azure DevOps pipelines',
      'Bicep, ARM, Terraform',
      'Networking & Entra ID',
    ],
    sections: [
      {
        heading: 'Azure services we help with',
        bullets: [
          '**AKS:** node pools, Azure CNI versus kubenet, ACR integration, workload identity, ingress and cluster upgrades.',
          '**Azure DevOps:** YAML pipelines, templates, variable groups, Key Vault links, service connections, self-hosted agents and release approvals.',
          '**Infrastructure as Code:** ARM templates, Bicep modules, and Terraform with the azurerm provider, remote state in a storage account and state locks.',
          '**Networking:** VNets and subnets, NSGs, route tables, VNet peering, Private Endpoints with Private DNS zones, Application Gateway and Azure Firewall.',
          '**Identity:** Entra ID app registrations, service principals, managed identities and Azure RBAC role assignments at the right scope.',
          '**Compute and apps:** App Service and deployment slots, Azure Functions triggers and bindings, VM scale sets.',
          '**Monitoring:** Azure Monitor, Log Analytics KQL queries, Application Insights and alert rules.',
        ],
      },
      {
        heading: 'Typical Azure issues we troubleshoot',
        bullets: [
          'AuthorizationFailed when a pipeline deploys. We check which identity the service connection uses and what role it has at which scope.',
          'AKS pods in ImagePullBackOff from ACR. We check the AcrPull role on the kubelet identity and any network rules on the registry.',
          'An App Service cannot reach a database through a Private Endpoint. We test DNS resolution from inside the app and check VNet integration and the Private DNS zone link.',
          'Terraform plan wants to recreate a resource after a manual change in the portal. We read the diff and decide whether to import, ignore or fix the drift.',
          'An Azure Function stops triggering from a queue. We check the storage connection setting, the host logs and the scale settings.',
        ],
      },
      {
        heading: 'Inside an Azure support session',
        paragraphs: [
          'Start by sending the error output, the resource type and whether you deploy with the portal, Azure CLI, Bicep or Terraform. We confirm an engineer with matching experience.',
          'In the session you share your screen with the portal, terminal or pipeline run open. We go from the symptom to the evidence: activity logs, deployment operations, KQL queries or effective NSG rules. You make the change through your usual process, ideally in code, and rerun to confirm the fix.',
          'We never ask for your subscription credentials or keys.',
        ],
      },
      {
        heading: 'Time zones and booking',
        paragraphs: [
          'Azure teams are often spread across India, the UK and the US, and change windows tend to fall outside business hours. We have Azure sessions in Indian business hours and in the evening and late-night slots that match UK and US schedules.',
          'Planning a migration or cutover weekend? Share the date early so help is lined up.',
        ],
      },
      {
        heading: 'Who uses Azure job support',
        bullets: [
          'AWS engineers moving to an Azure project.',
          'System administrators moving into Azure DevOps and Infrastructure as Code.',
          'Developers deploying to App Service or Functions for the first time.',
          'Engineers taking over an AKS platform built by someone else.',
        ],
        paragraphs: [
          'If you know AWS already, many ideas carry over, but the names and scopes differ. We map what you know (IAM roles, security groups, VPC endpoints) to the Azure equivalents as we go.',
        ],
      },
      {
        heading: 'Getting the most from an Azure session',
        paragraphs: [
          'Have the failing pipeline run, deployment or resource open before the call. Copy the correlation ID from the error if Azure shows one; it makes the activity log much easier to search. Check that your own account has at least Reader access on the resource group, so we can look at settings together without asking anyone else.',
          'For networking problems, note the source and destination, the port, and whether traffic goes through a firewall, Application Gateway or peered VNet. A quick sketch of the path often shows the gap before we open a single blade.',
        ],
      },
      {
        heading: 'Training and certification',
        paragraphs: [
          'If you want structured learning alongside support, see our [Azure training](/azure-training). For exam preparation, look at [AZ-104 certification guidance](/azure-az-104-certification) or [Azure DevOps training for AZ-400 and AZ-401](/azure-az-400-certification). Before a job switch, review these [Azure interview questions](/blog/azure-interview-questions). For AKS-specific issues, see [Kubernetes job support](/kubernetes-job-support).',
        ],
      },
    ],
    faqs: [
      {
        question: 'What does Azure job support include?',
        answer:
          'Help with real Azure work: AKS, Azure DevOps pipelines, Bicep, ARM and Terraform, networking, Entra ID and RBAC, App Service, Functions and monitoring. You share your screen and run every change yourself.',
      },
      {
        question: 'Can you help with Azure DevOps YAML pipelines?',
        answer:
          'Yes. We help with multi-stage pipelines, templates, variable groups, Key Vault secrets, service connections and agent issues, and with converting classic release pipelines to YAML.',
      },
      {
        question: 'Do you support Terraform on Azure as well as Bicep?',
        answer:
          'Yes. We help with the azurerm provider, remote state in Azure Storage, state locks, module design and drift, as well as Bicep and ARM templates.',
      },
      {
        question: 'Can you help with Private Endpoint and DNS issues?',
        answer:
          'Yes. Most Private Endpoint problems come down to DNS. We test name resolution from the right network and check Private DNS zone links, custom DNS servers and forwarders.',
      },
      {
        question: 'Do you need access to my Azure subscription?',
        answer:
          'No. You use your own access and share your screen. We never ask for passwords, keys or tokens.',
      },
      {
        question: 'How do I book Azure job support?',
        answer:
          'Send your issue and preferred time on WhatsApp. We will confirm an engineer and share current pricing.',
      },
    ],
    related: ['/kubernetes-job-support', '/devops-job-support', '/cloud-job-support', '/azure-training', '/azure-az-104-certification', '/blog/azure-interview-questions'],
    schema: { type: 'Service', name: 'Azure Job Support' },
  },

  // ---------------------------------------------------------------- Kubernetes
  {
    path: '/kubernetes-job-support',
    cluster: 'job-support',
    navLabel: 'Kubernetes Job Support',
    title: 'Kubernetes Job Support: EKS, AKS, GKE, Helm | CloudOpsDesk',
    description:
      'Kubernetes job support on EKS, AKS, GKE and OpenShift. Fix CrashLoopBackOff, ingress, storage, RBAC and autoscaling issues with an experienced K8s engineer.',
    h1: 'Kubernetes Job Support for Platform and DevOps Engineers',
    intro: [
      'Kubernetes job support helps engineers who run or deploy to clusters at work. Pods stuck in Pending, a Helm upgrade that fails halfway, ingress returning 502s, a PVC that will not bind. An experienced Kubernetes engineer helps you read the signals and fix the cause, not just restart the pod.',
      'You run kubectl and helm from your own terminal with your own access. We guide the investigation and explain how the pieces fit, so the next incident goes faster.',
    ],
    highlights: [
      'EKS, AKS, GKE, OpenShift',
      'Helm & ingress',
      'Pod troubleshooting',
      'Help across IST, UK & US hours',
    ],
    sections: [
      {
        heading: 'Kubernetes areas we cover',
        bullets: [
          '**Managed platforms:** Amazon EKS (IAM roles for service accounts, VPC CNI, managed node groups), AKS, GKE and Red Hat OpenShift (routes, SCCs, projects).',
          '**Workloads:** Deployments, StatefulSets, DaemonSets, Jobs and CronJobs, probes, resource requests and limits.',
          '**Helm:** chart structure, values files, templating errors, hooks, failed releases and rollbacks.',
          '**Networking:** Services, Gateway API and ingress controllers, migrating off the retired community ingress-nginx controller, cert-manager, NetworkPolicies, CoreDNS and CNI plugins.',
          '**Storage:** StorageClasses, PersistentVolumes, PVCs, CSI drivers and volume attach problems.',
          '**Security:** RBAC Roles and ClusterRoles, ServiceAccounts, Pod Security admission and secrets handling.',
          '**Scaling:** Horizontal Pod Autoscaler, metrics-server, Cluster Autoscaler and Karpenter basics.',
        ],
      },
      {
        heading: 'Cluster problems we troubleshoot with you',
        bullets: [
          '**CrashLoopBackOff:** we check previous container logs, exit codes, probes and config or secret mounts.',
          '**Pending pods:** we read scheduler events for insufficient CPU or memory, taints, node selectors or unbound PVCs.',
          '**OOMKilled:** we compare limits with real usage and the application\'s memory settings.',
          '**Ingress 502 or 504:** we follow the path from ingress controller to Service to endpoints to the pod port.',
          '**Forbidden errors:** we use kubectl auth can-i to find the missing RBAC permission.',
          '**HPA not scaling:** we check metrics-server, resource requests and the target metric.',
        ],
        paragraphs: [
          'For a fuller walk-through of these patterns, read our guide to [Kubernetes production troubleshooting](/blog/kubernetes-production-troubleshooting).',
        ],
      },
      {
        heading: 'How a Kubernetes session goes',
        steps: [
          'Send the output of kubectl describe or kubectl get events for the failing object, plus your platform and how you deploy (Helm, Kustomize, Argo CD or plain manifests).',
          'We confirm an engineer who has worked on that platform.',
          'On the call you run the commands. We start broad (nodes, namespace events) and narrow down to the failing pod, Service or volume.',
          'You change the manifest or values file in Git, redeploy through your normal pipeline and confirm the fix.',
        ],
        paragraphs: [
          'We never ask for kubeconfig files, cloud keys or tokens.',
        ],
      },
      {
        heading: 'Available when your cluster needs it',
        paragraphs: [
          'Clusters break at inconvenient times, and many Indian platform engineers support US or UK production. We offer Kubernetes sessions in Indian daytime, as well as evening and night slots that overlap UK and US working hours.',
          'For planned work such as a cluster version upgrade, share your window ahead of time so we can review the plan with you before the change.',
        ],
      },
      {
        heading: 'Who this suits',
        bullets: [
          'DevOps engineers who have moved from VMs to containers.',
          'Developers who now own their Helm charts and deployments.',
          'Engineers taking over a cluster with little documentation.',
          'Platform teams moving between EKS, AKS, GKE or OpenShift.',
        ],
        paragraphs: [
          'A typical request: after a node group upgrade, some pods stay Pending and others cannot reach a database. We look at node labels and taints that changed, then check whether the new nodes sit in a subnet or security group the database does not allow. You fix the infrastructure code and roll the change forward.',
        ],
      },
      {
        heading: 'Commands worth running before you message us',
        bullets: [
          'kubectl get pods -n <namespace> -o wide, to see status, restarts and the node each pod runs on.',
          'kubectl describe pod <name>, and read the Events section at the bottom.',
          'kubectl logs <pod> --previous, for the logs of the last crashed container.',
          'kubectl get events -n <namespace> --sort-by=.lastTimestamp, for the recent timeline.',
          'helm history <release>, if a Helm upgrade is involved.',
        ],
        paragraphs: [
          'Paste the output with any secrets or internal hostnames removed. Often the answer is already in it, and we can show you where to look.',
        ],
      },
      {
        heading: 'Build deeper Kubernetes skills',
        paragraphs: [
          'For structured learning, see our [Kubernetes training](/kubernetes-training). If you are preparing for the CKA exam, our [CKA certification training](/cka-certification-training) focuses on hands-on cluster tasks. Before interviews, practise with these [Kubernetes interview questions](/blog/kubernetes-interview-questions). For cloud-side issues around your cluster, see [Azure job support](/azure-job-support) or [AWS job support](/aws-job-support).',
        ],
      },
    ],
    faqs: [
      {
        question: 'What is Kubernetes job support?',
        answer:
          'It is one-to-one help on your real Kubernetes work. An experienced engineer guides you through deployments, Helm, networking, storage, RBAC and troubleshooting while you run the commands on your own cluster.',
      },
      {
        question: 'Do you support EKS, AKS, GKE and OpenShift?',
        answer:
          'Yes. Core Kubernetes is the same everywhere, but each platform has its own networking, identity and storage integration. We match you with someone who has worked on your platform.',
      },
      {
        question: 'Can you help me fix CrashLoopBackOff?',
        answer:
          'Yes. We look at the previous container logs, the exit code, probe settings and mounted config to find why the container keeps exiting, then you fix the cause.',
      },
      {
        question: 'Can you help with Helm chart errors?',
        answer:
          'Yes. We help with template rendering errors, values overrides, failed or stuck releases, hooks and rollbacks. Running helm template locally is often the first step.',
      },
      {
        question: 'Do you need my kubeconfig?',
        answer:
          'No. You keep your access and share your screen. We never ask for kubeconfig files, tokens or cloud credentials.',
      },
      {
        question: 'How do I book Kubernetes job support?',
        answer:
          'Message us on WhatsApp with your platform, the issue and your preferred time. We will confirm an engineer and share current pricing.',
      },
    ],
    related: ['/azure-job-support', '/devops-job-support', '/cloud-job-support', '/kubernetes-training', '/cka-certification-training', '/blog/kubernetes-production-troubleshooting'],
    schema: { type: 'Service', name: 'Kubernetes Job Support' },
  },
];

export default pages;
