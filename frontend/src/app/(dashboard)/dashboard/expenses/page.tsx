import type { Metadata } from 'next';
import { AdminExpensesManager } from '@/features/finance/components/AdminExpensesManager';

export const metadata: Metadata = {
  title: 'Expenses & Reports | ZEYLANRO Admin Portal',
};

export default function DashboardExpensesPage() {
  return <AdminExpensesManager initialTab="expenses" />;
}
