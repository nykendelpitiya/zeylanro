import type { Metadata } from 'next';
import { AdminExpensesManager } from '@/features/finance/components/AdminExpensesManager';

export const metadata: Metadata = {
  title: 'Analytics & Reports | ZEYLANRO Admin Portal',
};

export default function DashboardReportsPage() {
  return <AdminExpensesManager initialTab="analytics" />;
}
