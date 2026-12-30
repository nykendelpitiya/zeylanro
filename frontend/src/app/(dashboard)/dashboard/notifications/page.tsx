import type { Metadata } from 'next';
import { AdminNotificationsManager } from '@/features/notifications/components/AdminNotificationsManager';

export const metadata: Metadata = {
  title: 'Email & Reminders | ZEYLANRO Admin Portal',
};

export default function DashboardNotificationsPage() {
  return <AdminNotificationsManager />;
}
