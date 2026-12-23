import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { AUTH_COOKIE_NAME } from '@zeylanro/shared';

function applySecurityHeaders(response: NextResponse): NextResponse {
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('X-Frame-Options', 'SAMEORIGIN');
  return response;
}

/**
 * Next.js 16 Request Proxy (replaces legacy middleware.ts).
 * Guards /dashboard/* routes when the HttpOnly session cookie is absent,
 * redirects already-signed-in staff away from /login, and sets security headers.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasSessionCookie = Boolean(request.cookies.get(AUTH_COOKIE_NAME)?.value);

  if (pathname.startsWith('/dashboard') && !hasSessionCookie) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', `${pathname}${search}`);
    return applySecurityHeaders(NextResponse.redirect(loginUrl));
  }

  if (pathname === '/login' && hasSessionCookie) {
    return applySecurityHeaders(
      NextResponse.redirect(new URL('/dashboard', request.url))
    );
  }

  return applySecurityHeaders(NextResponse.next());
}

export const config = {
  matcher: [
    /*
     * Match all request paths except static assets, image files, and Next.js internals.
     */
    '/((?!_next/static|_next/image|favicon.ico|images/|icons/).*)',
  ],
};
