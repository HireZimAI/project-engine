'use client';

import { Bucket, CaseStudy, Evidence, Project } from '@/lib/types';

function ScoreBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-gray-600 w-24 shrink-0">{label}</span>
      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full`} style={{ width: `${(value / 10) * 100}%` }} />
      </div>
      <span className="text-xs font-medium text-gray-700 w-6">{value}</span>
    </div>
  );
}

export const bucketColors: Record<Bucket, string> = {
  Sales: 'bg-green-100 text-green-800',
  Marketing: 'bg-pink-100 text-pink-800',
  'Fulfillment & Operations': 'bg-gray-100 text-gray-800',
  'Customer Experience & Retention': 'bg-red-100 text-red-800',
  'Intelligence & Reporting': 'bg-blue-100 text-blue-800',
};

export const evidenceStyles: Record<Evidence, { label: string; className: string; hint: string }> = {
  Proven: {
    label: '✅ Proven',
    className: 'bg-emerald-100 text-emerald-800',
    hint: 'We have delivered this for a similar business.',
  },
  Adapted: {
    label: '🔁 Adapted',
    className: 'bg-amber-100 text-amber-800',
    hint: 'Built on a project we delivered in a different setting.',
  },
  'New idea': {
    label: '💡 New idea',
    className: 'bg-slate-100 text-slate-700',
    hint: 'Not yet delivered by us. Validate before promising results.',
  },
};

const PHASES = [
  { key: 'diagnose', label: 'Diagnose', icon: '🔍' },
  { key: 'design', label: 'Design', icon: '🎨' },
  { key: 'deploy', label: 'Deploy', icon: '🚀' },
  { key: 'execute', label: 'Execute', icon: '⚡' },
] as const;

const OBJECTIONS = [
  { key: 'data', question: '"What happens to our data?"' },
  { key: 'staff', question: '"What does this mean for my staff?"' },
  { key: 'cost', question: '"What will it cost?"' },
  { key: 'whoBuilds', question: '"Who actually builds and supports it?"' },
] as const;

interface ProjectCardProps {
  project: Project;
  cases: CaseStudy[];
  isExpanded: boolean;
  onToggle: () => void;
}

export function ProjectCard({ project, cases, isExpanded, onToggle }: ProjectCardProps) {
  const evidence = evidenceStyles[project.evidence] ?? evidenceStyles['New idea'];
  const sources = cases.filter(c => project.basedOn.includes(c.id));

  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden hover:shadow-lg transition-all">
      <button
        onClick={onToggle}
        className="w-full p-5 text-left flex items-start justify-between gap-4 hover:bg-gray-50 transition-colors"
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${bucketColors[project.bucket]}`}>
              {project.bucket}
            </span>
            <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${evidence.className}`} title={evidence.hint}>
              {evidence.label}
            </span>
            {project.fromIdea && (
              <span
                className="px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200"
                title={`From the HireZim ideas list: ${project.fromIdea}. A service the Pods offer, not yet a written case study.`}
              >
                From our ideas list
              </span>
            )}
            <span className="text-xs text-gray-500">{project.implementation.timeline}</span>
          </div>
          <h3 className="text-lg font-semibold text-gray-900">{project.name}</h3>
          <p className="text-sm text-gray-600 mt-1 line-clamp-2">{project.description}</p>
        </div>
        <div className="flex flex-col items-center shrink-0">
          <div className="text-2xl font-bold text-primary-600">{project.scores.total.toFixed(1)}</div>
          <div className="text-[10px] uppercase tracking-wide text-gray-500">score</div>
          <svg
            className={`w-5 h-5 text-gray-400 mt-2 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {isExpanded && (
        <div className="px-5 pb-5 border-t border-gray-100">
          <div className="pt-4 space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <h4 className="text-sm font-semibold text-gray-900 mb-1">Problem it solves</h4>
                <p className="text-sm text-gray-600">{project.problem}</p>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-gray-900 mb-1">Why it fits this business</h4>
                <p className="text-sm text-gray-600">{project.whyItFits}</p>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-gray-900 mb-3">Impact scores</h4>
              <div className="space-y-2">
                <ScoreBar label="Revenue" value={project.scores.revenue} color="bg-green-500" />
                <ScoreBar label="Ease" value={project.scores.ease} color="bg-blue-500" />
                <ScoreBar label="Time to ROI" value={project.scores.roiSpeed} color="bg-purple-500" />
                <ScoreBar label="Differentiation" value={project.scores.differentiation} color="bg-amber-500" />
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-gray-900 mb-2">
                3DX implementation plan <span className="text-xs font-normal text-gray-500">({project.implementation.timeline})</span>
              </h4>
              <div className="bg-gray-50 rounded-lg p-4 space-y-4">
                <p className="text-sm text-gray-700">{project.implementation.overview}</p>
                <div className="flex flex-wrap gap-2">
                  {project.implementation.tools.map(tool => (
                    <span key={tool} className="px-2 py-1 bg-white border border-gray-200 rounded text-xs text-gray-700">
                      {tool}
                    </span>
                  ))}
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {PHASES.map(phase => (
                    <div key={phase.key}>
                      <div className="text-xs font-semibold uppercase text-gray-500 mb-1">
                        {phase.icon} {phase.label}
                      </div>
                      <ul className="list-disc pl-5 space-y-1">
                        {project.implementation[phase.key].map((step, i) => (
                          <li key={i} className="text-sm text-gray-700">{step}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                <div>
                  <span className="text-xs font-semibold uppercase text-gray-500">Estimated ROI</span>
                  <p className="text-sm text-gray-700 mt-1">{project.implementation.roiEstimate}</p>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-primary-100 bg-primary-50 p-4 space-y-3">
              <h4 className="text-sm font-semibold text-gray-900">🎯 Selling kit</h4>
              <div>
                <span className="text-xs font-semibold uppercase text-gray-500">One-line offer</span>
                <p className="text-sm font-medium text-gray-900 mt-1">&ldquo;{project.sellingKit.oneLineOffer}&rdquo;</p>
              </div>
              <div>
                <span className="text-xs font-semibold uppercase text-gray-500">Pitch</span>
                <p className="text-sm text-gray-800 mt-1">{project.sellingKit.pitch}</p>
              </div>
              <div>
                <span className="text-xs font-semibold uppercase text-gray-500">Discovery questions</span>
                <ol className="list-decimal pl-5 mt-1 space-y-1">
                  {project.sellingKit.discoveryQuestions.map((q, i) => (
                    <li key={i} className="text-sm text-gray-800">{q}</li>
                  ))}
                </ol>
              </div>
              <div>
                <span className="text-xs font-semibold uppercase text-gray-500">Proof story</span>
                <p className="text-sm text-gray-800 mt-1">{project.sellingKit.proofStory}</p>
              </div>
              <div>
                <span className="text-xs font-semibold uppercase text-gray-500">When the owner asks...</span>
                <dl className="mt-1 space-y-2">
                  {OBJECTIONS.map(o => (
                    <div key={o.key}>
                      <dt className="text-sm font-medium text-gray-900">{o.question}</dt>
                      <dd className="text-sm text-gray-800">{project.sellingKit.objections[o.key]}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            {sources.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-gray-900 mb-2">Based on our delivery work</h4>
                <div className="space-y-2">
                  {sources.map(c => (
                    <details key={c.id} className="rounded-lg border border-gray-200 p-3">
                      <summary className="cursor-pointer text-sm font-medium text-gray-800">
                        {c.title} <span className="text-xs font-normal text-gray-500">· {c.businessType} · ~{c.durationWeeks} weeks</span>
                      </summary>
                      <div className="mt-2 space-y-2 text-sm text-gray-700">
                        <p><strong>Problem:</strong> {c.problem}</p>
                        <p><strong>What we built:</strong> {c.solution}</p>
                        {c.outcomes.length > 0 && (
                          <div>
                            <strong>Results:</strong>
                            <ul className="list-disc pl-5">{c.outcomes.map((o, i) => <li key={i}>{o}</li>)}</ul>
                          </div>
                        )}
                        {c.lessons && c.lessons.length > 0 && (
                          <div>
                            <strong>Lessons from delivery:</strong>
                            <ul className="list-disc pl-5">{c.lessons.map((l, i) => <li key={i}>{l}</li>)}</ul>
                          </div>
                        )}
                      </div>
                    </details>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
