import type { Metadata } from 'next';
import { RoleDashboardOverview } from '@/features/dashboard';
import { requireServerSession } from '@/lib/server-auth';

export const metadata: Metadata = {
  title: 'Super Administrator Dashboard',
  description: 'Platform-wide governance, agency accounts, system settings, and audit logs.',
};

export default async function SuperAdminDashboardPage() {
  const user = await requireServerSession(['SUPER_ADMIN']);

  return (
    <RoleDashboardOverview
      user={user}
      eyebrow="Platform Governance"
      heading="Super Administrator Dashboard"
      description="Real-time financial performance, fleet utilization, and agency overview."
      cards={[
        {
          label: 'Active Agency',
          value: user.agency.name,
          detail: `Slug: ${user.agency.slug} · Default currency: ${user.agency.defaultCurrency}`,
        },
        {
          label: 'Platform Permissions',
          value: 'Full RBAC Control',
          detail: 'Manage Super Admin, Agency Admin, Manager & Staff access levels',
        },
        {
          label: 'Audit Trail',
          value: 'PostgreSQL Logging',
          detail: 'All authentication & administrative actions recorded in audit_logs',
        },
        {
          label: 'System Health',
          value: 'API & DB Active',
          detail: 'Multi-agency isolation enforced across all manual SQL queries',
        },
      ]}
    />
  );
}
