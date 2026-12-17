import { NextRequest, NextResponse } from 'next/server';
import { generateProjects, GenerationError } from '@/lib/claude';
import { INDUSTRIES } from '@/lib/industries';
import { BusinessInput } from '@/lib/types';

export const maxDuration = 300;

// Simple per-IP limit so a shared link can't run up the API bill.
// In-memory: resets on redeploy and is per instance, which is fine for one replica.
const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = Number(process.env.RATE_LIMIT_PER_HOUR || 15);
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter(t => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

const str = (v: unknown, max = 2000) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export async function POST(request: NextRequest) {
  // Optional class access code. When ACCESS_CODE is set, callers must send it.
  const accessCode = process.env.ACCESS_CODE;
  if (accessCode && request.headers.get('x-access-code')?.trim() !== accessCode) {
    return NextResponse.json({ error: 'Invalid access code.' }, { status: 401 });
  }

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
  if (rateLimited(ip)) {
    return NextResponse.json(
      { error: `Limit reached: ${MAX_PER_WINDOW} roadmaps per hour. Please try again later.` },
      { status: 429 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const input: BusinessInput = {
    industry: str(body.industry, 100),
    industryOther: str(body.industryOther, 300),
    businessType: str(body.businessType, 300),
    whatTheyDo: str(body.whatTheyDo),
    services: str(body.services),
    painPoints: str(body.painPoints),
    goals: str(body.goals),
    techStack: str(body.techStack, 500),
  };

  if (!(INDUSTRIES as readonly string[]).includes(input.industry)) {
    return NextResponse.json({ error: 'Please choose an industry.' }, { status: 400 });
  }
  if (input.industry === 'Other' && !input.industryOther) {
    return NextResponse.json({ error: 'Please describe the industry.' }, { status: 400 });
  }
  if (!input.businessType || !input.whatTheyDo || !input.services) {
    return NextResponse.json(
      { error: 'Type of business, what it does and its services are required.' },
      { status: 400 }
    );
  }

  try {
    const result = await generateProjects(input);
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof GenerationError) {
      return NextResponse.json({ error: error.message }, { status: 502 });
    }
    console.error('Generate failed:', error);
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
  }
}
