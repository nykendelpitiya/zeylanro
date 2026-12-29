import type { Metadata } from 'next';
import { AdminInquiriesManager } from '@/features/inquiries/components/AdminInquiriesManager';

export const metadata: Metadata = {
  title: 'Quotation Requests & Inquiries — Admin Portal',
};

export default function DashboardInquiriesPage() {
  return <AdminInquiriesManager />;
}
