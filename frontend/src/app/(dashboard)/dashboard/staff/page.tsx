import type { Metadata } from 'next';
import { RoleDashboardOverview } from '@/features/dashboard';
import { requireServerSession } from '@/lib/server-auth';

export const metadata: Metadata = {
  title: 'Staff Member Dashboard',
  description: 'Assigned customer inquiries, quotation updates, and daily operational tasks.',
};

export default async function StaffDashboardPage() {
  const user = await requireServerSession(['STAFF']);

  return (
    <RoleDashboardOverview
      user={user}
      eyebrow="Daily Operations"
      heading="Staff Member Dashboard"
      description="Handle assigned customer inquiries, quotation updates, and daily trip coordination"
      cards={[
        {
          label: 'Assigned Inquiries',
          value: 'Quotation Queue',
          detail: 'Inspect traveler itineraries, passenger counts, and luggage specs',
        },
        {
          label: 'Quotation Updates',
          value: 'Draft & Revise',
          detail: 'Prepare itemized quotes and share secure customer review links',
        },
        {
          label: 'Customer Follow-Up',
          value: 'WhatsApp & CRM',
          detail: 'Track traveler preferences, notes, and booking confirmations',
        },
        {
          label: 'Daily Trips',
          value: 'Active Schedules',
          detail: 'Stay on top of upcoming pickups, transfers, and active tours',
        },
      ]}
    />
  );
}
