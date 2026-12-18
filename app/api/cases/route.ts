import { NextRequest, NextResponse } from 'next/server';
import { CASE_STUDIES } from '@/lib/caseLibrary';
import { IDEAS } from '@/lib/ideas';
import { hasAccess } from '@/lib/access';

// Served through an API route (not bundled into the page) so the library
// sits behind the same class access code as the generator.
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  if (!hasAccess(request)) {
    return NextResponse.json({ error: 'Invalid access code.' }, { status: 401 });
  }
  return NextResponse.json({ cases: CASE_STUDIES, ideas: IDEAS });
}
