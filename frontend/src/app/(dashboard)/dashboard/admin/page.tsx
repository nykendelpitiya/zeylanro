import type { Metadata } from 'next';
import { RoleDashboardOverview } from '@/features/dashboard';
import { requireServerSession } from '@/lib/server-auth';

export const metadata: Metadata = {
  title: 'Agency Administrator Dashboard',
  description: 'Full travel agency operations, staff, packages, quotations, bookings, and resources.',
};

export default async function AgencyAdminDashboardPage() {
  const user = await requireServerSession(['AGENCY_ADMIN']);

  return (
    <RoleDashboardOverview
      user={user}
      eyebrow="Agency Operations"
      heading="Agency Administrator Dashboard"
      description="Daily operations, inquiries, bookings, and guest reviews at a glance."
      cards={[
        {
          label: 'Agency Workspace',
          value: user.agency.name,
          detail: `Default currency: ${user.agency.defaultCurrency}`,
        },
        {
          label: 'Travel CMS',
          value: 'Packages & Destinations',
          detail: 'Publish tour packages, Sri Lanka destinations, and drive routes',
        },
        {
          label: 'Team & Resources',
          value: 'Staff, Fleet & Guides',
          detail: 'Manage staff accounts, vehicle specs, drivers, and tour guides',
        },
        {
          label: 'Reviews & Emails',
          value: 'Moderation & Logs',
          detail: 'Approve verified guest reviews and monitor automated trip emails',
        },
      ]}
    />
  );
}
