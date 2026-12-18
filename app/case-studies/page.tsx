'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Header from '@/components/Header';
import { bucketColors } from '@/components/ProjectCard';
import { Bucket, BUCKETS, CaseStudy } from '@/lib/types';
import { PROJECTS_HEADLINE } from '@/lib/brand';
import type { Idea } from '@/lib/ideas';

const PHASES = [
  { key: 'diagnose', label: 'Diagnose', icon: '🔍' },
  { key: 'design', label: 'Design', icon: '🎨' },
  { key: 'deploy', label: 'Deploy', icon: '🚀' },
  { key: 'execute', label: 'Execute', icon: '⚡' },
] as const;

type Status = 'loading' | 'ready' | 'locked' | 'error';

export default function CaseStudiesPage() {
  const [status, setStatus] = useState<Status>('loading');
  const [cases, setCases] = useState<CaseStudy[]>([]);
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState('');
  const [query, setQuery] = useState('');
  const [industry, setIndustry] = useState('All');
  const [bucket, setBucket] = useState<Bucket | 'All'>('All');
  const [openId, setOpenId] = useState('');

  const load = useCallback(async (accessCode: string) => {
    try {
      const res = await fetch('/api/cases', { headers: { 'x-access-code': accessCode } });
      if (res.status === 401) {
        setStatus('locked');
        return false;
      }
      if (!res.ok) throw new Error();
      const data = await res.json();
      setCases(data.cases);
      setIdeas(data.ideas ?? []);
      setStatus('ready');
      return true;
    } catch {
      setStatus('error');
      return false;
    }
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem('accessCode') ?? '';
    setCode(saved);
    load(saved);
  }, [load]);

  const unlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setCodeError('');
    if (await load(code)) localStorage.setItem('accessCode', code);
    else setCodeError('That code did not work. Check your course portal.');
  };

  // Verticals we have case studies for, alphabetical. Counts are deliberately
  // not shown: the headline figure covers more work than the library holds.
  const industries = useMemo(
    () => [...new Set(cases.map(c => c.industry))].filter(i => i !== 'Other').sort(),
    [cases],
  );
  const hasOther = useMemo(() => cases.some(c => c.industry === 'Other'), [cases]);
  const filtering = query.trim() !== '' || industry !== 'All' || bucket !== 'All';

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return cases.filter(c => {
      if (industry !== 'All' && c.industry !== industry) return false;
      if (bucket !== 'All' && c.bucket !== bucket) return false;
      if (!q) return true;
      return [c.title, c.businessType, c.problem, c.solution, c.tools.join(' ')].join(' ').toLowerCase().includes(q);
    });
  }, [cases, query, industry, bucket]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-6xl mx-auto px-4 py-8 sm:px-6 lg:py-12">
        <div className="mb-8">
          <p className="text-sm font-medium text-brand-purple">Proof library</p>
          <h1 className="text-3xl font-bold text-gray-900">{PROJECTS_HEADLINE} AI projects delivered by HireZim Pods</h1>
          <p className="text-gray-600 mt-2 max-w-3xl">
            Below is a selection of those projects, written up as case studies. Client details are removed, so you can
            share these stories freely. Find one close to your prospect&apos;s business and use it as your proof on the
            call. Only quote the results listed on a case study.
          </p>
        </div>

        {status === 'loading' && (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {status === 'error' && (
          <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            Could not load the case studies. Please refresh the page.
          </p>
        )}

        {status === 'locked' && (
          <form onSubmit={unlock} className="max-w-md bg-white rounded-xl border border-gray-200 p-6 shadow-sm space-y-3">
            <label className="block text-sm font-medium">Class access code</label>
            <input
              value={code}
              onChange={e => setCode(e.target.value)}
              placeholder="From your course portal"
              className="w-full p-3 border border-gray-300 rounded-lg"
              autoComplete="off"
            />
            {codeError && <p className="text-sm text-red-700">{codeError}</p>}
            <button className="w-full py-3 bg-primary text-white font-semibold rounded-lg hover:bg-primary-dark">
              Unlock case studies
            </button>
          </form>
        )}

        {status === 'ready' && (
          <>
            <section className="mb-8 bg-white rounded-xl border border-gray-200 p-5">
              <h2 className="font-semibold text-gray-900">Industries we have built for</h2>
              <p className="text-sm text-gray-500 mb-3">Tap one to see its case studies.</p>
              <div className="flex flex-wrap gap-2">
                {industries.map(name => (
                  <button
                    key={name}
                    onClick={() => setIndustry(industry === name ? 'All' : name)}
                    className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                      industry === name
                        ? 'bg-primary-600 border-primary-600 text-white'
                        : 'bg-purple-50 border-purple-100 text-gray-800 hover:border-primary-400'
                    }`}
                  >
                    {name}
                  </button>
                ))}
              </div>
            </section>

            <div className="mb-4 flex flex-col sm:flex-row gap-3">
              <input
                type="search"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search: missed calls, reporting, voice AI, GoHighLevel..."
                className="flex-1 p-3 border border-gray-300 rounded-lg bg-white"
              />
              <select
                value={industry}
                onChange={e => setIndustry(e.target.value)}
                className="p-3 border border-gray-300 rounded-lg bg-white sm:w-72"
              >
                <option value="All">All industries</option>
                {industries.map(name => (
                  <option key={name} value={name}>{name}</option>
                ))}
                {hasOther && <option value="Other">Other</option>}
              </select>
            </div>

            <div className="mb-6 flex flex-wrap gap-2">
              {(['All', ...BUCKETS] as const).map(b => (
                <button
                  key={b}
                  onClick={() => setBucket(b)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    bucket === b
                      ? 'bg-primary-600 text-white'
                      : `border border-gray-300 hover:opacity-80 ${b === 'All' ? 'bg-white text-gray-600' : bucketColors[b]}`
                  }`}
                >
                  {b === 'All' ? 'All areas' : b}
                </button>
              ))}
            </div>

            {filtering && filtered.length > 0 && (
              <p className="mb-4 text-sm text-gray-500">
                {filtered.length} matching {filtered.length === 1 ? 'case study' : 'case studies'}
              </p>
            )}

            <div className="grid gap-4 md:grid-cols-2 items-start">
              {filtered.map(c => (
                <CaseCard key={c.id} c={c} open={openId === c.id} onToggle={() => setOpenId(openId === c.id ? '' : c.id)} />
              ))}
            </div>

            {filtered.length === 0 && (
              <p className="py-12 text-center text-gray-500">
                No case studies match. Try a broader search: most builds transfer across industries.
              </p>
            )}

            {ideas.length > 0 && <IdeasSection ideas={ideas} />}
          </>
        )}
      </main>
    </div>
  );
}

function IdeasSection({ ideas }: { ideas: Idea[] }) {
  return (
    <section className="mt-14">
      <p className="text-sm font-medium text-brand-purple">More to offer</p>
      <h2 className="text-2xl font-bold text-gray-900">Other ideas the Pods can build</h2>
      <p className="text-gray-600 mt-2 mb-5 max-w-3xl">
        Services we are offering or developing that go beyond the case studies above. Use them to open a conversation.
        They are ideas, not finished case studies, so don&apos;t promise results: the Pod scopes each one in the Diagnose
        phase.
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ideas.map(i => (
          <article key={i.title} className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
            <span className="text-xs font-medium uppercase tracking-wide text-gray-500">{i.category}</span>
            <h3 className="font-semibold text-gray-900 mt-1">{i.title}</h3>
            <p className="text-sm text-gray-700 mt-2">{i.whatItIs}</p>
            <p className="text-sm text-gray-500 mt-3">
              <span className="font-medium text-gray-700">Good for: </span>
              {i.goodFor}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}

function CaseCard({ c, open, onToggle }: { c: CaseStudy; open: boolean; onToggle: () => void }) {
  return (
    <article className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <button onClick={onToggle} className="w-full text-left p-5 hover:bg-gray-50 transition-colors">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${bucketColors[c.bucket]}`}>{c.bucket}</span>
          <span className="text-xs text-gray-500">
            {c.industry} · ~{c.durationWeeks} {c.durationWeeks === 1 ? 'week' : 'weeks'} · {c.complexity} complexity
          </span>
        </div>
        <h2 className="font-semibold text-gray-900">{c.title}</h2>
        <p className="text-sm text-gray-500 mt-0.5">{c.businessType}</p>
        <p className="text-sm text-gray-700 mt-2 line-clamp-2">{c.problem}</p>
        <span className="mt-2 inline-block text-xs font-medium text-brand-purple">{open ? 'Hide details' : 'Read the full story'}</span>
      </button>

      {open && (
        <div className="px-5 pb-5 border-t border-gray-100 pt-4 space-y-4 text-sm text-gray-700">
          <section>
            <h3 className="font-semibold text-gray-900 mb-1">The problem</h3>
            <p>{c.problem}</p>
          </section>
          <section>
            <h3 className="font-semibold text-gray-900 mb-1">What the Pod built</h3>
            <p>{c.solution}</p>
          </section>
          {c.howItWorks.length > 0 && (
            <section>
              <h3 className="font-semibold text-gray-900 mb-1">How it works</h3>
              <ol className="list-decimal pl-5 space-y-1">
                {c.howItWorks.map((s, i) => <li key={i}>{s}</li>)}
              </ol>
            </section>
          )}
          {c.tools.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {c.tools.map(t => (
                <span key={t} className="px-2 py-1 bg-gray-50 border border-gray-200 rounded text-xs">{t}</span>
              ))}
            </div>
          )}
          <section>
            <h3 className="font-semibold text-gray-900 mb-2">3DX delivery</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {PHASES.map(p => (
                <div key={p.key} className="bg-gray-50 rounded-lg p-3">
                  <div className="text-xs font-semibold uppercase text-gray-500 mb-1">{p.icon} {p.label}</div>
                  <p>{c.phases[p.key]}</p>
                </div>
              ))}
            </div>
          </section>
          {c.outcomes.length > 0 && (
            <section>
              <h3 className="font-semibold text-gray-900 mb-1">Results</h3>
              <ul className="list-disc pl-5 space-y-1">{c.outcomes.map((o, i) => <li key={i}>{o}</li>)}</ul>
            </section>
          )}
          {c.lessons && c.lessons.length > 0 && (
            <section>
              <h3 className="font-semibold text-gray-900 mb-1">Lessons from delivery</h3>
              <ul className="list-disc pl-5 space-y-1">{c.lessons.map((l, i) => <li key={i}>{l}</li>)}</ul>
            </section>
          )}
        </div>
      )}
    </article>
  );
}
