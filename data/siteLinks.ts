// Single list of indexable service URLs, grouped for the footer, hub pages and sitemap.
// Every landing page in data/landing must appear here (the prerender step checks this).
export interface SiteLink { label: string; path: string }
export interface SiteLinkGroup { heading: string; hub: string; links: SiteLink[] }

export const siteLinkGroups: SiteLinkGroup[] = [
  {
    heading: 'Job Support',
    hub: '/job-support',
    links: [
      { label: 'IT Job Support', path: '/job-support' },
      { label: 'DevOps Job Support', path: '/devops-job-support' },
      { label: 'AWS Job Support', path: '/aws-job-support' },
      { label: 'Azure Job Support', path: '/azure-job-support' },
      { label: 'Cloud Job Support', path: '/cloud-job-support' },
      { label: 'Kubernetes Job Support', path: '/kubernetes-job-support' },
      { label: 'Java Job Support', path: '/java-job-support' },
      { label: 'Python Job Support', path: '/python-job-support' },
      { label: 'Full Stack Job Support', path: '/full-stack-job-support' },
      { label: 'Data Engineer Job Support', path: '/data-engineer-job-support' },
      { label: 'AI/ML Job Support', path: '/ai-ml-job-support' },
      { label: 'QA Automation Job Support', path: '/qa-job-support' },
      { label: 'SAP Job Support', path: '/sap-job-support' },
      { label: 'Workday Job Support', path: '/workday-job-support' },
      { label: 'ServiceNow Job Support', path: '/servicenow-job-support' },
      { label: 'Oracle EPM Job Support', path: '/oracle-epm-job-support' },
    ],
  },
  {
    heading: 'Training',
    hub: '/training',
    links: [
      { label: 'IT Training Programs', path: '/training' },
      { label: 'DevOps Training', path: '/devops-training' },
      { label: 'AWS Training', path: '/aws-training' },
      { label: 'Azure Training', path: '/azure-training' },
      { label: 'Kubernetes Training', path: '/kubernetes-training' },
      { label: 'Terraform Training', path: '/terraform-training' },
      { label: 'Data Engineering Training', path: '/data-engineering-training' },
      { label: 'AI/ML Training', path: '/ai-ml-training' },
      { label: 'Corporate Training', path: '/corporate-training' },
    ],
  },
  {
    heading: 'Certifications',
    hub: '/certification-guidance',
    links: [
      { label: 'Certification Guidance', path: '/certification-guidance' },
      { label: 'AWS Solutions Architect Associate', path: '/aws-solutions-architect-associate-certification' },
      { label: 'AWS DevOps Engineer Professional', path: '/aws-devops-engineer-professional-certification' },
      { label: 'CKA Kubernetes Certification', path: '/cka-certification-training' },
      { label: 'Azure AZ-104', path: '/azure-az-104-certification' },
      { label: 'Azure AZ-400 DevOps', path: '/azure-az-400-certification' },
      { label: 'Terraform Associate', path: '/terraform-associate-certification' },
      { label: 'Google Cloud ACE', path: '/gcp-associate-cloud-engineer-certification' },
    ],
  },
  {
    heading: 'Interviews & Resume',
    hub: '/interview-preparation',
    links: [
      { label: 'Interview Preparation', path: '/interview-preparation' },
      { label: 'Mock Interviews', path: '/mock-interview-preparation' },
      { label: 'DevOps Mock Interview', path: '/devops-mock-interview' },
      { label: 'Java Mock Interview', path: '/java-mock-interview' },
      { label: 'Data Engineer Mock Interview', path: '/data-engineer-mock-interview' },
      { label: 'System Design Mock Interview', path: '/system-design-mock-interview' },
      { label: 'Resume & LinkedIn', path: '/resume-linkedin-optimization' },
      { label: 'DevOps Resume Writing', path: '/devops-resume-writing' },
      { label: 'Fresher IT Resume', path: '/fresher-it-resume-writing' },
      { label: 'Job Application Support', path: '/job-application' },
      { label: 'Assignment Support', path: '/assignment-support' },
    ],
  },
];
