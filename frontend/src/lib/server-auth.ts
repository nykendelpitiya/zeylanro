import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import {
  AUTH_COOKIE_NAME,
  ROLE_DASHBOARD_PATHS,
  type ApiSuccessResponse,
  type AuthSessionResponse,
  type AuthUserProfile,
  type UserRole,
} from '@zeylanro/shared';
import type { Route } from 'next';
import { serverApiFetch } from '@/services/server-api';

/**
 * Fetches the authenticated staff profile from Express /api/auth/me using the
 * incoming HttpOnly session cookie. Returns null when unauthenticated or unreachable.
 */
export async function getServerSessionUser(): Promise<AuthUserProfile | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(AUTH_COOKIE_NAME);

  if (!sessionCookie?.value) {
    return null;
  }

  try {
    const response = await serverApiFetch<ApiSuccessResponse<AuthSessionResponse>>(
      '/auth/me',
      { cache: 'no-store' }
    );
    return response.data.user;
  } catch {
    return null;
  }
}

/**
 * Enforces authentication (and optional role restrictions) inside Server Components.
 * Redirects unauthenticated visitors to /login and unauthorized roles to /dashboard.
 */
export async function requireServerSession(
  allowedRoles?: readonly UserRole[]
): Promise<AuthUserProfile> {
  const user = await getServerSessionUser();

  if (!user) {
    redirect('/login');
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    redirect(ROLE_DASHBOARD_PATHS[user.role] as Route);
  }

  return user;
}
