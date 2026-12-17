import caseData from '@/data/case-studies.json';
import { RELATED_INDUSTRIES } from '@/lib/industries';
import { BUCKETS, BusinessInput, CaseStudy } from '@/lib/types';

export const CASE_STUDIES = caseData as CaseStudy[];

const STOPWORDS = new Set(
  'a an and are as at be by for from has have in into is it its of on or our that the their them they this to we with who what which will your you business company clients client services service'.split(' ')
);

function tokens(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(t => t.length > 2 && !STOPWORDS.has(t))
  );
}

function caseText(c: CaseStudy): string {
  return [c.title, c.businessType, c.businessDescription, c.problem, c.solution, c.tools.join(' ')].join(' ');
}

const CASE_TOKENS = new Map(CASE_STUDIES.map(c => [c.id, tokens(caseText(c))]));

export interface MatchResult {
  cases: CaseStudy[];
  coverage: 'strong' | 'partial' | 'thin';
}

/**
 * Shortlist the case library by industry and keyword overlap. Claude sees the
 * whole library; this shortlist is a starting hint and drives the coverage label.
 * Rank the case library against a prospect and return the most relevant
 * studies, keeping at least one per bucket where the library allows so the
 * roadmap spans the whole business.
 */
export function matchCases(input: BusinessInput, limit = 10): MatchResult {
  const industry = input.industry === 'Other' ? '' : input.industry;
  const related = new Set(RELATED_INDUSTRIES[industry] ?? []);
  const query = tokens(
    [input.industryOther, input.businessType, input.whatTheyDo, input.services, input.painPoints, input.goals, input.techStack].join(' ')
  );

  const scored = CASE_STUDIES.map(c => {
    let score = 0;
    if (industry && c.industry === industry) score += 6;
    else if (related.has(c.industry)) score += 2;
    const ct = CASE_TOKENS.get(c.id)!;
    for (const t of query) if (ct.has(t)) score += 1;
    return { c, score };
  }).sort((a, b) => b.score - a.score || a.c.id.localeCompare(b.c.id));

  const picked: CaseStudy[] = [];
  // Best match per bucket first, then fill by score.
  for (const bucket of BUCKETS) {
    const best = scored.find(s => s.c.bucket === bucket && !picked.includes(s.c));
    if (best) picked.push(best.c);
  }
  for (const s of scored) {
    if (picked.length >= limit) break;
    if (!picked.includes(s.c)) picked.push(s.c);
  }

  const sameIndustry = industry ? CASE_STUDIES.filter(c => c.industry === industry).length : 0;
  const relatedIndustry = CASE_STUDIES.filter(c => related.has(c.industry)).length;
  const coverage = sameIndustry >= 5 ? 'strong' : sameIndustry >= 1 || relatedIndustry >= 2 ? 'partial' : 'thin';

  return { cases: picked.slice(0, limit), coverage };
}
