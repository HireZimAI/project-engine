import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import { z } from 'zod';
import { CASE_STUDIES, matchCases } from '@/lib/caseLibrary';
import { IDEAS, Idea } from '@/lib/ideas';
import { BusinessInput, CaseStudy, GenerateResponse, Project } from '@/lib/types';

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_KEY,
});

const MODEL = 'claude-opus-5-5';

const ProjectSchema = z.object({
  name: z.string(),
  bucket: z.enum(['Sales', 'Marketing', 'Fulfillment & Operations', 'Customer Experience & Retention', 'Intelligence & Reporting']),
  description: z.string(),
  problem: z.string(),
  whyItFits: z.string(),
  evidence: z.enum(['Proven', 'Adapted', 'New idea']),
  basedOn: z.array(z.string()),
  ideaId: z.string(),
  scores: z.object({
    revenue: z.number(),
    ease: z.number(),
    roiSpeed: z.number(),
    differentiation: z.number(),
  }),
  implementation: z.object({
    overview: z.string(),
    tools: z.array(z.string()),
    diagnose: z.array(z.string()),
    design: z.array(z.string()),
    deploy: z.array(z.string()),
    execute: z.array(z.string()),
    timeline: z.string(),
    roiEstimate: z.string(),
  }),
  sellingKit: z.object({
    oneLineOffer: z.string(),
    discoveryQuestions: z.array(z.string()),
    pitch: z.string(),
    proofStory: z.string(),
    objections: z.object({
      data: z.string(),
      staff: z.string(),
      cost: z.string(),
      whoBuilds: z.string(),
    }),
  }),
});

const OutputSchema = z.object({ projects: z.array(ProjectSchema) });

// Stable across requests so it can be cached.
const SYSTEM_PROMPT = `You are an AI implementation strategist at HireZim AI. You help salespeople in the HireZim coaching program find the best AI projects to pitch to a business owner in their network. The students are experienced sellers (real estate, insurance, software and similar), not technical people. They sell; HireZim delivery teams called Pods scope, build, launch and support the work, and the student keeps the client relationship.

You are given:
1. A description of the prospect business.
2. The case library below: anonymised case studies, each tagged with an id like "CS-07". These are real projects HireZim AI has delivered. They are your evidence base.
3. An ideas list: services HireZim offers or is developing, tagged "IDEA-01" etc. These are NOT delivered case studies.
4. A keyword shortlist of case ids. Treat it as a starting hint only; search the whole library for the best matches by meaning, including builds from other industries whose pattern transfers.

Produce exactly 6 AI project recommendations (the projects array must contain 6 items) for the prospect, covering all five business buckets: Sales, Marketing, Fulfillment & Operations, Customer Experience & Retention, Intelligence & Reporting (one bucket may get two).

Grounding rules:
- Prefer projects that adapt a case study to this prospect. List the case ids you drew on in "basedOn".
- evidence = "Proven" when the case study solved essentially the same problem for a similar kind of business; "Adapted" when the pattern carries over but the industry or use differs; "New idea" when no case study supports it (basedOn must then be empty). Be honest; do not inflate.
- Only cite case ids that exist in the case library.
- Ideas list: when one of these services is a genuinely strong fit for the prospect, you may base a project on it and put its id in "ideaId"; otherwise set "ideaId" to "". Use at most 2 ideas per set of 6, and only where they fit better than an alternative from the case library. Tailor the idea to the prospect; don't copy its description. An idea is not evidence: evidence stays "New idea" unless a case study also supports the pattern (then cite it and use "Adapted"). Its proofStory must not claim it has been delivered; point to the closest related case study instead, or say it is a service the Pod offers and scopes in Diagnose.
- Never invent results. roiEstimate should be reasoned from the prospect's situation and the case outcomes, phrased as an estimate (e.g. "Likely saves 5-10 hours a week of manual follow-up"), never as a guarantee or a past result.
- Only recommend tools that really exist. Favour the tools that appear in the case studies.
- Never mention client names. The case studies are anonymised; keep them that way.

The 3DX delivery framework structures every implementation plan:
- diagnose: 2-3 steps to understand the current process, data and gaps
- design: 2-3 steps to architect the solution and pick tools
- deploy: 2-4 steps to build, test, train and hand off
- execute: 1-2 steps for ongoing optimisation and scaling
timeline (always required, never empty): a realistic delivery time, informed by the case durations (e.g. "2-4 weeks").

Scores are integers 1-10: revenue (revenue impact for the prospect), ease (ease of implementation, 10 = easiest), roiSpeed (speed to ROI), differentiation (how much it sets the prospect apart).

sellingKit is for the non-technical student who will pitch this:
- oneLineOffer: one sentence the student can say out loud, built around one outcome for this business (e.g. "I help HVAC companies stop losing after-hours calls by having an AI answer and book them.")
- discoveryQuestions: 3 questions to ask the owner that uncover whether this pain exists and how big it is
- pitch: a 1-2 sentence plain-English pitch in the owner's language, no jargon
- proofStory: a short anonymised story drawn from the cited case study, told as the delivery team's work ("Our delivery team built this for a church marketing agency that ..."). For "New idea" projects, say honestly that this hasn't been built for this kind of business yet and name the closest related work.
- objections: short, honest answers the student can give to the questions owners always ask:
  - data: what data or system access the build needs and how it is protected
  - staff: what changes for the owner's team. Say it is designed to take repetitive work off people; never promise that no one's job will change, because staffing decisions belong to the owner
  - cost: what drives the cost (scope, integrations, ongoing running costs) and that a Pod scopes it before any price is quoted. Never state a price.
  - whoBuilds: a HireZim Pod designs, builds, launches and supports it; the student stays the owner's point of contact
- Never promise or guarantee revenue, savings or client outcomes.

Write in plain, clear English. Order projects from strongest recommendation to weakest.`;

function describeBusiness(input: BusinessInput): string {
  const industry = input.industry === 'Other' ? `Other: ${input.industryOther}` : input.industry;
  const lines = [
    `Industry: ${industry}`,
    `Type of business: ${input.businessType}`,
    `What the business does: ${input.whatTheyDo}`,
    `Services / products: ${input.services}`,
  ];
  if (input.painPoints) lines.push(`Known pain points: ${input.painPoints}`);
  if (input.goals) lines.push(`Goals: ${input.goals}`);
  if (input.techStack) lines.push(`Current tools: ${input.techStack}`);
  return lines.join('\n');
}

function describeIdea(i: Idea): string {
  return `[${i.id}] ${i.title} (${i.category}): ${i.whatItIs} Good for: ${i.goodFor}`;
}

function describeCase(c: CaseStudy): string {
  return [
    `[${c.id}] ${c.title}`,
    `Industry: ${c.industry} | Business: ${c.businessType} | Bucket: ${c.bucket} | ~${c.durationWeeks} weeks | ${c.complexity} complexity`,
    `Problem: ${c.problem}`,
    `Solution: ${c.solution}`,
    `How it works: ${c.howItWorks.join(' -> ')}`,
    `Tools: ${c.tools.join(', ')}`,
    c.outcomes.length ? `Outcomes: ${c.outcomes.join('; ')}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

// The full library is appended to the system prompt. It only changes on redeploy,
// so the whole system block is cached across requests.
const SYSTEM_WITH_LIBRARY = `${SYSTEM_PROMPT}

CASE LIBRARY
${CASE_STUDIES.map(describeCase).join('\n\n')}

IDEAS LIST (services offered or in development, not delivered case studies)
${IDEAS.map(describeIdea).join('\n')}`;

export class GenerationError extends Error {}

const clamp = (n: number) => Math.min(10, Math.max(1, Math.round(n || 0)));

export async function generateProjects(input: BusinessInput): Promise<GenerateResponse> {
  const { cases: shortlist, coverage } = matchCases(input);
  const caseIds = new Set(CASE_STUDIES.map(c => c.id));

  const userPrompt = `PROSPECT BUSINESS
${describeBusiness(input)}

Our delivery coverage for this industry: ${coverage}
Keyword shortlist (hint only): ${shortlist.map(c => c.id).join(', ')}`;

  let response;
  try {
    response = await client.beta.messages.parse({
      model: MODEL,
      max_tokens: 16000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'medium', format: betaZodOutputFormat(OutputSchema) },
      system: [{ type: 'text', text: SYSTEM_WITH_LIBRARY, cache_control: { type: 'ephemeral', ttl: '1h' } }],
      messages: [{ role: 'user', content: userPrompt }],
    });
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) {
      throw new GenerationError('The engine is busy right now. Please try again in a minute.');
    }
    if (err instanceof Anthropic.APIError) {
      console.error('Anthropic API error', err.status, err.message);
      throw new GenerationError('The AI service returned an error. Please try again.');
    }
    throw err;
  }

  if (response.stop_reason === 'refusal') {
    throw new GenerationError('The AI could not generate projects for this description. Try rewording it.');
  }
  if (response.stop_reason === 'max_tokens' || !response.parsed_output) {
    console.error('Unparseable model output, stop_reason:', response.stop_reason);
    throw new GenerationError('The AI response was incomplete. Please try again.');
  }

  const projects: Project[] = response.parsed_output.projects
    .map(p => {
      const basedOn = p.basedOn.filter(id => caseIds.has(id));
      const { ideaId, ...rest } = p;
      const fromIdea = IDEAS.find(i => i.id === ideaId)?.title;
      // An ideas-list service is never "Proven": at best a case study backs the pattern.
      const evidence =
        basedOn.length === 0 ? 'New idea' : fromIdea && p.evidence === 'Proven' ? 'Adapted' : p.evidence;
      const s = {
        revenue: clamp(p.scores.revenue),
        ease: clamp(p.scores.ease),
        roiSpeed: clamp(p.scores.roiSpeed),
        differentiation: clamp(p.scores.differentiation),
      };
      return {
        ...rest,
        basedOn,
        fromIdea,
        evidence,
        scores: { ...s, total: (s.revenue + s.ease + s.roiSpeed + s.differentiation) / 4 },
        id: '',
        priority: 0,
      } as Project;
    })
    .map((p, i) => ({ ...p, id: `project-${i + 1}`, priority: i + 1 }));

  // The schema can't enforce a count, so reject a short set rather than show it.
  if (projects.length < 4) {
    console.error(`Model returned only ${projects.length} project(s)`);
    throw new GenerationError('The AI returned an incomplete set of projects. Please try again.');
  }

  // The model occasionally leaves timeline empty; fall back to the cited builds' durations.
  for (const p of projects) {
    if (p.implementation.timeline.trim()) continue;
    const weeks = CASE_STUDIES.filter(c => p.basedOn.includes(c.id)).map(c => c.durationWeeks);
    p.implementation.timeline = weeks.length
      ? `About ${Math.min(...weeks)}-${Math.max(...weeks) + 1} weeks, based on similar builds`
      : 'Scoped by the Pod';
  }

  const cited = new Set(projects.flatMap(p => p.basedOn));
  return { projects, cases: CASE_STUDIES.filter(c => cited.has(c.id)), coverage };
}
