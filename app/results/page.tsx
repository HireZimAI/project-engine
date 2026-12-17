'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Bucket, BusinessInput, GenerateResponse } from '@/lib/types';
import { ProjectCard, bucketColors, evidenceStyles } from '@/components/ProjectCard';
import ExportButtons from '@/components/ExportButtons';
import Header from '@/components/Header';

const BUCKET_LABELS: Record<Bucket, string> = {
  Sales: '💰 Sales',
  Marketing: '📣 Marketing',
  'Fulfillment & Operations': '⚙️ Fulfillment & Ops',
  'Customer Experience & Retention': '❤️ CX & Retention',
  'Intelligence & Reporting': '📊 Intelligence',
};

const COVERAGE_TEXT: Record<GenerateResponse['coverage'], string> = {
  strong: 'We have delivered many projects in this industry, so most ideas below are backed by real builds.',
  partial: 'We have some delivery history in this industry. Ideas marked Adapted carry a proven build over from a related business.',
  thin: 'We have not delivered in this industry yet. These ideas adapt builds from other industries. Validate them in discovery before promising results.',
};

export default function ResultsPage() {
  const router = useRouter();
  const [data, setData] = useState<GenerateResponse | null>(null);
  const [input, setInput] = useState<BusinessInput | null>(null);
  const [expandedId, setExpandedId] = useState('project-1');
  const [filter, setFilter] = useState<Bucket | 'All'>('All');

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('projects') ?? 'null');
      const storedInput = JSON.parse(localStorage.getItem('businessInput') ?? 'null');
      // Older saved results (before the case library) lack these fields.
      if (!stored?.projects?.length || !storedInput || !stored.projects[0].sellingKit?.objections) {
        router.push('/');
        return;
      }
      setData(stored);
      setInput(storedInput);
    } catch {
      router.push('/');
    }
  }, [router]);

  if (!data || !input) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const { projects, cases, coverage } = data;
  const presentBuckets = [...new Set(projects.map(p => p.bucket))];
  const filtered = filter === 'All' ? projects : projects.filter(p => p.bucket === filter);
  const industry = input.industry === 'Other' ? input.industryOther : input.industry;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-5xl mx-auto px-4 py-8 sm:px-6 lg:py-12">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-brand-purple">{industry}</p>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">AI use cases for: {input.businessType}</h1>
            <p className="text-gray-600 mt-1">
              {projects.length} projects across the business, drawn from {cases.length} of our past builds
            </p>
          </div>
          <Link
            href="/"
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors shrink-0"
          >
            New business
          </Link>
        </div>

        <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2">
          <p className="text-sm text-blue-900">{COVERAGE_TEXT[coverage]}</p>
          <div className="flex flex-wrap gap-3 text-xs text-blue-900">
            {Object.values(evidenceStyles).map(e => (
              <span key={e.label}>
                <span className={`px-2 py-0.5 rounded-full font-medium ${e.className}`}>{e.label}</span> {e.hint}
              </span>
            ))}
          </div>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {(['All', ...presentBuckets] as const).map(b => (
            <button
              key={b}
              onClick={() => setFilter(b)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                filter === b
                  ? 'bg-primary-600 text-white'
                  : `border border-gray-300 hover:bg-gray-50 ${b === 'All' ? 'bg-white text-gray-600' : bucketColors[b as Bucket]}`
              }`}
            >
              {b === 'All' ? 'All areas' : BUCKET_LABELS[b as Bucket]}
            </button>
          ))}
        </div>

        <div className="mb-6">
          <ExportButtons projects={projects} input={input} />
        </div>

        <div className="space-y-4">
          {filtered.map(project => (
            <ProjectCard
              key={project.id}
              project={project}
              cases={cases}
              isExpanded={expandedId === project.id}
              onToggle={() => setExpandedId(expandedId === project.id ? '' : project.id)}
            />
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-gray-200 text-center">
          <p className="text-sm text-gray-500">
            Built by HireZim AI • Case studies are anonymised from real client delivery
          </p>
        </div>
      </main>
    </div>
  );
}
