import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Next.js 16 Request Proxy (replaces legacy middleware.ts).
 * Applies baseline security headers to all matched routes and provides
 * the central hook for upcoming /dashboard session authentication.
 */
export function proxy(_request: NextRequest) {
  const response = NextResponse.next();

  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('X-Frame-Options', 'SAMEORIGIN');

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except static assets, image files, and Next.js internals.
     */
    '/((?!_next/static|_next/image|favicon.ico|images/|icons/).*)',
  ],
};
