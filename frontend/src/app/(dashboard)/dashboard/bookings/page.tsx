import type { Metadata } from 'next';
import { AdminBookingsManager } from '@/features/bookings/components/AdminBookingsManager';

export const metadata: Metadata = {
  title: 'Bookings & Live Resource Availability — Admin Portal',
};

export default function DashboardBookingsPage() {
  return <AdminBookingsManager />;
}
