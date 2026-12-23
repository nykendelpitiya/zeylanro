import type { Route } from 'next';
import { redirect } from 'next/navigation';
import { ROLE_DASHBOARD_PATHS } from '@zeylanro/shared';
import { requireServerSession } from '@/lib/server-auth';

/**
 * Root /dashboard route automatically redirects authenticated staff
 * to their dedicated role-specific dashboard.
 */
export default async function DashboardRootRedirectPage() {
  const user = await requireServerSession();
  redirect(ROLE_DASHBOARD_PATHS[user.role] as Route);
}
