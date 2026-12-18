// What a student tells us about the business they are prospecting.
export interface BusinessInput {
  industry: string;
  industryOther: string; // required when industry === 'Other'
  businessType: string; // e.g. "Residential HVAC contractor"
  whatTheyDo: string; // what the business does, who it serves
  services: string; // services / products it sells
  painPoints: string; // optional
  goals: string; // optional
  techStack: string; // optional
}

// Five business buckets
export type Bucket =
  | 'Sales'
  | 'Marketing'
  | 'Fulfillment & Operations'
  | 'Customer Experience & Retention'
  | 'Intelligence & Reporting';

export const BUCKETS: Bucket[] = [
  'Sales',
  'Marketing',
  'Fulfillment & Operations',
  'Customer Experience & Retention',
  'Intelligence & Reporting',
];

// How much of our delivery history backs a recommendation.
export type Evidence = 'Proven' | 'Adapted' | 'New idea';

// An anonymised project from our delivery history (data/case-studies.json).
export interface CaseStudy {
  id: string; // e.g. "CS-07"
  title: string;
  industry: string;
  businessType: string;
  businessDescription: string;
  bucket: Bucket;
  problem: string;
  solution: string;
  howItWorks: string[];
  tools: string[];
  phases: { diagnose: string; design: string; deploy: string; execute: string };
  outcomes: string[];
  durationWeeks: number;
  complexity: 'Low' | 'Medium' | 'High';
  lessons?: string[];
}

export interface ProjectScores {
  revenue: number;
  ease: number;
  roiSpeed: number;
  differentiation: number;
  total: number;
}

export interface Project {
  id: string;
  priority: number;
  name: string;
  bucket: Bucket;
  description: string;
  problem: string;
  whyItFits: string;
  evidence: Evidence;
  basedOn: string[]; // case study ids
  fromIdea?: string; // title of the ideas-list service this project uses, if any
  scores: ProjectScores;
  implementation: {
    overview: string;
    tools: string[];
    diagnose: string[];
    design: string[];
    deploy: string[];
    execute: string[];
    timeline: string;
    roiEstimate: string;
  };
  sellingKit: {
    oneLineOffer: string;
    discoveryQuestions: string[];
    pitch: string;
    proofStory: string;
    objections: { data: string; staff: string; cost: string; whoBuilds: string };
  };
}

export interface GenerateResponse {
  projects: Project[];
  cases: CaseStudy[]; // the case studies the projects draw on
  coverage: 'strong' | 'partial' | 'thin'; // how well our history covers this industry
}
