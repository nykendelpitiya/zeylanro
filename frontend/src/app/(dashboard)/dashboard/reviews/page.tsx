import type { Metadata } from 'next';
import { AdminReviewsManager } from '@/features/reviews/components/AdminReviewsManager';

export const metadata: Metadata = {
  title: 'Reviews & Testimonials | ZEYLANRO Admin Portal',
};

export default function DashboardReviewsPage() {
  return <AdminReviewsManager />;
}
