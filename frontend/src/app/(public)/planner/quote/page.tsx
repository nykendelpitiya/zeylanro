import type { Metadata } from 'next';
import { PageHeroBanner } from '@/components/common/PageHeroBanner';
import {
  QuoteRequestFormClient,
  type QuotePrefillSummary,
} from '@/features/planner/components/QuoteRequestFormClient';

export const metadata: Metadata = {
  title: 'Request Custom Quote',
  description:
    'Submit your private Sri Lanka trip plan to our Colombo travel desk and receive a transparent online quotation within 12 hours.',
};

interface QuotePageProps {
  searchParams: Promise<{
    mode?: string;
    package?: string;
    stops?: string;
    startDate?: string;
    endDate?: string;
    days?: string;
    adults?: string;
    children?: string;
    largeBags?: string;
    mediumBags?: string;
    cabinBags?: string;
    vehicleId?: string;
    vehicle?: string;
  }>;
}

function parseIntSafe(val: string | undefined, fallback: number, min: number, max: number): number {
  if (!val) return fallback;
  const n = Number.parseInt(val, 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

export default async function PlannerQuotePage({ searchParams }: QuotePageProps) {
  const sp = await searchParams;
  const rawStops = typeof sp.stops === 'string' ? sp.stops : '';
  const routeStops = rawStops
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);

  const prefill: QuotePrefillSummary = {
    tripMode: sp.mode === 'package' ? 'package' : sp.mode === 'custom' ? 'custom' : undefined,
    packageTitle: typeof sp.package === 'string' && sp.package.trim() ? sp.package.trim() : undefined,
    routeStops,
    startDate:
      typeof sp.startDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(sp.startDate)
        ? sp.startDate
        : undefined,
    endDate:
      typeof sp.endDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(sp.endDate)
        ? sp.endDate
        : undefined,
    tripDays: parseIntSafe(sp.days, 7, 1, 30),
    adults: parseIntSafe(sp.adults, 1, 1, 40),
    children: parseIntSafe(sp.children, 0, 0, 20),
    largeBags: parseIntSafe(sp.largeBags, 0, 0, 30),
    mediumBags: parseIntSafe(sp.mediumBags, 0, 0, 30),
    cabinBags: parseIntSafe(sp.cabinBags, 0, 0, 30),
    matchedVehicleId:
      typeof sp.vehicleId === 'string' && sp.vehicleId.trim() ? sp.vehicleId.trim() : undefined,
    matchedVehicleLabel:
      typeof sp.vehicle === 'string' && sp.vehicle.trim() ? sp.vehicle.trim() : undefined,
  };

  return (
    <div>
      <PageHeroBanner
        page="planner"
        title="Request Your Custom Quote"
        subtitle="Review your trip plan and tell us where to send your private online quotation."
      />
      <QuoteRequestFormClient prefill={prefill} />
    </div>
  );
}
