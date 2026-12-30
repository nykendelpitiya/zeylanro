import type { Metadata } from 'next';
import { AdminGovernanceManager } from '@/features/admin/components/AdminGovernanceManager';
import { requireServerSession } from '@/lib/server-auth';

export const metadata: Metadata = {
  title: 'Staff, Settings & Audit | ZEYLANRO Admin Portal',
};

export default async function DashboardSettingsPage() {
  const user = await requireServerSession(['SUPER_ADMIN', 'AGENCY_ADMIN']);
  return <AdminGovernanceManager currentUser={user} initialTab="staff" />;
}
