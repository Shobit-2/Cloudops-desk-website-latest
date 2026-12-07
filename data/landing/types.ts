// Content model for keyword-targeted landing pages rendered by pages/LandingPage.tsx.
// Text fields support two inline marks: [link text](/internal-path) and **bold**.

export type Cluster = 'job-support' | 'training' | 'certification' | 'interview' | 'resume';

export interface LandingSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  /** Rendered as a numbered list */
  steps?: string[];
}

export interface LandingPageData {
  /** URL path, e.g. '/sap-job-support' */
  path: string;
  cluster: Cluster;
  /** Short label for menus, footer and hub lists, e.g. 'SAP Job Support' */
  navLabel: string;
  /** <title>, max ~60 characters */
  title: string;
  /** Meta description, 140-160 characters */
  description: string;
  h1: string;
  intro: string[];
  /** 3-5 short chips shown under the intro */
  highlights: string[];
  sections: LandingSection[];
  faqs: { question: string; answer: string }[];
  /** 4-6 internal paths shown as related links */
  related: string[];
  schema: { type: 'Service' | 'Course'; name: string };
}
