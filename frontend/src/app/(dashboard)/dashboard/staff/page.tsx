import type { Metadata } from 'next';
import { RoleDashboardOverview } from '@/features/dashboard';
import { requireServerSession } from '@/lib/server-auth';

export const metadata: Metadata = {
  title: 'Staff Dashboard',
  description: 'Travel coordinator workspace for quotation requests, customer CRM, and confirmed bookings.',
};

export default async function StaffDashboardPage() {
  const user = await requireServerSession(['STAFF']);

  return (
    <RoleDashboardOverview
      user={user}
      eyebrow="Travel Coordination"
      heading="Travel Coordinator Dashboard"
      description="Respond to private inquiries, prepare custom quotations, and coordinate confirmed trips"
      cards={[
        {
          label: 'Inquiries & Quotes',
          value: 'Private Inbox',
          detail: 'Review new Smart Trip Planner requests and send secure tokenized quote links',
        },
        {
          label: 'Bookings & Trips',
          value: 'Trip Lifecycle',
          detail: 'Convert accepted quotes into confirmed bookings with conflict-free vehicle & driver checks',
        },
        {
          label: 'Customers (CRM)',
          value: '360° Profiles',
          detail: 'Inspect repeat traveler histories, WhatsApp contacts, and private coordination notes',
        },
        {
          label: 'Zero-Commission Pledge',
          value: 'Verified Service',
          detail: 'Ensure transparent pricing and direct driver coordination on every itinerary',
        },
      ]}
    />
  );
}
