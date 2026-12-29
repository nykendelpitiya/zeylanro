import type { Metadata } from 'next';
import { AdminCustomersManager } from '@/features/crm/components/AdminCustomersManager';

export const metadata: Metadata = {
  title: 'Customers CRM | ZEYLANRO Admin Portal',
};

export default function DashboardCustomersPage() {
  return <AdminCustomersManager />;
}
