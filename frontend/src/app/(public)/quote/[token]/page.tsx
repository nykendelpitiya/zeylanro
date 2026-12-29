import type { Metadata } from 'next';
import { PublicQuotationClient } from '@/features/inquiries/components/PublicQuotationClient';

export const metadata: Metadata = {
  title: 'Private Online Quotation',
  robots: { index: false, follow: false },
};

interface QuoteTokenPageProps {
  params: Promise<{ token: string }>;
}

export default async function PublicQuoteTokenPage({ params }: QuoteTokenPageProps) {
  const { token } = await params;
  return <PublicQuotationClient token={token} />;
}
