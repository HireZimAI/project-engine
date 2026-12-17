// Industries shown in the intake dropdown. Students target any of these;
// the case library is tagged with the subset we have delivered in.
export const INDUSTRIES = [
  'Marketing & Advertising Agency',
  'Home Services & Trades',
  'Construction & Roofing',
  'Healthcare & Medical',
  'Dental',
  'Legal',
  'Real Estate',
  'Financial Services & Insurance',
  'Church & Faith-Based',
  'Nonprofit',
  'Education & Coaching',
  'E-commerce & Retail',
  'Restaurants & Hospitality',
  'Fitness & Wellness',
  'Automotive',
  'Software & SaaS',
  'Professional Services',
  'Staffing & HR',
  'Manufacturing & Distribution',
  'Other',
] as const;

export type Industry = (typeof INDUSTRIES)[number];

// Industries close enough that a build in one usually transfers to the other.
// Used to rank case studies when there is no exact industry match.
export const RELATED_INDUSTRIES: Partial<Record<string, string[]>> = {
  'Marketing & Advertising Agency': ['Professional Services', 'Software & SaaS'],
  'Home Services & Trades': ['Construction & Roofing', 'Automotive'],
  'Construction & Roofing': ['Home Services & Trades', 'Manufacturing & Distribution'],
  'Healthcare & Medical': ['Dental', 'Fitness & Wellness'],
  Dental: ['Healthcare & Medical'],
  Legal: ['Professional Services', 'Financial Services & Insurance'],
  'Real Estate': ['Financial Services & Insurance', 'Home Services & Trades'],
  'Financial Services & Insurance': ['Professional Services', 'Real Estate'],
  'Church & Faith-Based': ['Nonprofit', 'Education & Coaching'],
  Nonprofit: ['Church & Faith-Based', 'Education & Coaching'],
  'Education & Coaching': ['Professional Services', 'Church & Faith-Based'],
  'E-commerce & Retail': ['Restaurants & Hospitality', 'Manufacturing & Distribution'],
  'Restaurants & Hospitality': ['E-commerce & Retail', 'Fitness & Wellness'],
  'Fitness & Wellness': ['Healthcare & Medical', 'Restaurants & Hospitality'],
  Automotive: ['Home Services & Trades', 'E-commerce & Retail'],
  'Software & SaaS': ['Marketing & Advertising Agency', 'Professional Services'],
  'Professional Services': ['Marketing & Advertising Agency', 'Legal', 'Staffing & HR'],
  'Staffing & HR': ['Professional Services'],
  'Manufacturing & Distribution': ['Construction & Roofing', 'E-commerce & Retail'],
};
