import type { Metadata } from 'next';
import { AdminContactMessagesManager } from '@/features/contact/components/AdminContactMessagesManager';

export const metadata: Metadata = {
  title: 'Contact Messages | ZEYLANRO Admin Portal',
};

export default function DashboardMessagesPage() {
  return <AdminContactMessagesManager />;
}
