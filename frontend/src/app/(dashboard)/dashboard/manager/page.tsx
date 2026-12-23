import type { Metadata } from 'next';
import { RoleDashboardOverview } from '@/features/dashboard';
import { requireServerSession } from '@/lib/server-auth';

export const metadata: Metadata = {
  title: 'Manager Dashboard',
  description: 'Quotation management, booking coordination, resource assignments, and operational reports.',
};

export default async function ManagerDashboardPage() {
  const user = await requireServerSession(['MANAGER']);

  return (
    <RoleDashboardOverview
      user={user}
      eyebrow="Operations & Dispatch"
      heading="Manager Dashboard"
      description="Coordinate quotations, conflict-free fleet assignments, and financial reports"
      cards={[
        {
          label: 'Quotation Pipeline',
          value: 'Review & Approve',
          detail: 'Monitor pending requests, quotation revisions, and customer responses',
        },
        {
          label: 'Resource Allocation',
          value: 'Conflict-Free Dispatch',
          detail: 'Assign vehicles, drivers, and guides with PostgreSQL overlap protection',
        },
        {
          label: 'Fleet Readiness',
          value: 'Maintenance Blocks',
          detail: 'Track vehicle maintenance dates and driver license expirations',
        },
        {
          label: 'Operational Reports',
          value: 'Revenue & Expenses',
          detail: 'Log trip expenses and review live Recharts profit analytics',
        },
      ]}
    />
  );
}
