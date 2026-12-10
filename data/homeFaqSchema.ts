// Homepage-only FAQPage schema (moved out of index.html so it is not repeated on every page)
const homeFaqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "What services does CloudOpsDesk provide?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "CloudOpsDesk provides IT job support, resume and LinkedIn optimization, mock interview preparation, profile marketing to attract recruiter calls, interview-day preparation, IT certification guidance, technical assignment help, and corporate team training across all domains including DevOps, Full Stack, Data Engineering, AI/ML, Cloud and QA."
      }
    },
    {
      "@type": "Question",
      "name": "Who can use CloudOpsDesk services?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "CloudOpsDesk serves IT professionals at all levels — freshers entering the job market, experienced professionals needing job support, candidates preparing for interviews, people wanting resume/LinkedIn help, and companies needing team training. We work with all tech domains and also help non-IT professionals with resume and interview services."
      }
    },
    {
      "@type": "Question",
      "name": "Do you provide job support for Full Stack, Data Engineering, and AI engineers?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes, CloudOpsDesk provides real-time job support for DevOps, Full Stack (React, Node.js, Java, Python), Data Engineering (Spark, Snowflake, dbt), AI/ML (TensorFlow, LangChain), Cloud (AWS, Azure, GCP), and QA/Automation professionals."
      }
    },
    {
      "@type": "Question",
      "name": "How does the mock interview preparation work?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Our mock interview preparation includes 1-on-1 sessions with domain experts, realistic interview simulations with real company questions, detailed performance feedback, resume review, and guidance on common mistakes. Sessions are available via video call and can be scheduled flexibly including weekends."
      }
    },
    {
      "@type": "Question",
      "name": "Do you offer corporate team training in India?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes, CloudOpsDesk offers customized corporate team training for companies in India across DevOps, Cloud, Full Stack, Data Engineering, and AI/ML domains. Training can be conducted online or on-site. Contact us for a customized training proposal and pricing."
      }
    }
  ]
};

export default homeFaqSchema;
