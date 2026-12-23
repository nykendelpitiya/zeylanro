import { DashboardShell } from '@/features/dashboard';
import { requireServerSession } from '@/lib/server-auth';

/**
 * Protected Dashboard Layout (Server Component).
 * Validates the HttpOnly JWT session against Express /api/auth/me before rendering.
 */
export default async function DashboardRouteLayout({ children }: LayoutProps<'/'>) {
  const user = await requireServerSession();

  return <DashboardShell user={user}>{children}</DashboardShell>;
}
