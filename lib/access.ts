import { NextRequest } from 'next/server';

/** True when no ACCESS_CODE is configured, or the request carries the right one. */
export function hasAccess(request: NextRequest): boolean {
  const accessCode = process.env.ACCESS_CODE;
  return !accessCode || request.headers.get('x-access-code')?.trim() === accessCode;
}
