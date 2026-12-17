'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { INDUSTRIES } from '@/lib/industries';
import { BusinessInput } from '@/lib/types';

const EMPTY: BusinessInput = {
  industry: '',
  industryOther: '',
  businessType: '',
  whatTheyDo: '',
  services: '',
  painPoints: '',
  goals: '',
  techStack: '',
};

const inputClass =
  'w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary';

export default function InputForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState<BusinessInput>(EMPTY);
  const [accessCode, setAccessCode] = useState('');

  useEffect(() => {
    setAccessCode(localStorage.getItem('accessCode') ?? '');
  }, []);

  const set = (key: keyof BusinessInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(prev => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    localStorage.setItem('accessCode', accessCode);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-access-code': accessCode },
        body: JSON.stringify(form),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Request failed. Please try again.');

      localStorage.setItem('businessInput', JSON.stringify(form));
      localStorage.setItem('projects', JSON.stringify(data));
      router.push('/results');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-medium mb-1">Industry *</label>
        <select required value={form.industry} onChange={set('industry')} className={inputClass}>
          <option value="">Select an industry...</option>
          {INDUSTRIES.map(i => (
            <option key={i} value={i}>{i}</option>
          ))}
        </select>
      </div>

      {form.industry === 'Other' && (
        <div>
          <label className="block text-sm font-medium mb-1">Describe the industry *</label>
          <input
            required
            type="text"
            value={form.industryOther}
            onChange={set('industryOther')}
            placeholder="e.g., Commercial solar installation"
            className={inputClass}
          />
        </div>
      )}

      <div>
        <label className="block text-sm font-medium mb-1">Type of business *</label>
        <input
          required
          type="text"
          value={form.businessType}
          onChange={set('businessType')}
          placeholder="e.g., Residential HVAC contractor with 12 technicians"
          className={inputClass}
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">What does the business do? *</label>
        <textarea
          required
          value={form.whatTheyDo}
          onChange={set('whatTheyDo')}
          placeholder="Who they serve, how they get customers, how the work gets delivered"
          rows={3}
          className={inputClass}
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Services or products they provide *</label>
        <textarea
          required
          value={form.services}
          onChange={set('services')}
          placeholder="e.g., AC installs, furnace repair, annual maintenance plans, emergency callouts"
          rows={2}
          className={inputClass}
        />
      </div>

      <details className="group rounded-lg border border-gray-200 p-4">
        <summary className="cursor-pointer text-sm font-medium text-gray-700">
          Optional: pain points, goals and current tools (better results)
        </summary>
        <div className="mt-4 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Known pain points</label>
            <textarea
              value={form.painPoints}
              onChange={set('painPoints')}
              placeholder="e.g., Missed calls after hours, slow quote follow-up, manual scheduling"
              rows={2}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Goals</label>
            <textarea
              value={form.goals}
              onChange={set('goals')}
              placeholder="e.g., Book more maintenance plans, grow without hiring office staff"
              rows={2}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Current tools</label>
            <input
              type="text"
              value={form.techStack}
              onChange={set('techStack')}
              placeholder="e.g., GoHighLevel, ServiceTitan, QuickBooks"
              className={inputClass}
            />
          </div>
        </div>
      </details>

      <div>
        <label className="block text-sm font-medium mb-1">Class access code</label>
        <input
          type="text"
          value={accessCode}
          onChange={e => setAccessCode(e.target.value)}
          placeholder="From your course portal"
          className={inputClass}
          autoComplete="off"
        />
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700" role="alert">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full py-4 bg-primary text-white font-bold rounded-lg hover:bg-primary-dark transition-colors disabled:bg-gray-400"
      >
        {loading ? 'Building the roadmap (about a minute)...' : 'Generate AI Use Cases'}
      </button>
    </form>
  );
}
