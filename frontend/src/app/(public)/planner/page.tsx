import type { Metadata } from 'next';
import { Calendar, Car, Compass, Send } from 'lucide-react';
import { HeroFeatureBar } from '@/components/common/HeroFeatureBar';
import { PageHeroBanner } from '@/components/common/PageHeroBanner';
import { SmartTripPlannerClient } from '@/features/planner/components/SmartTripPlannerClient';
import { fetchPublicDestinations, fetchPublicTourPackages } from '@/lib/catalog-api';
import { fetchPublicFleet } from '@/lib/fleet-api';

export const metadata: Metadata = {
  title: 'Smart Trip Planner',
  description:
    'Plan your custom Sri Lanka route, check real driving hours, and match the right private vehicle for your group and suitcases.',
};

interface PlannerPageProps {
  searchParams: Promise<{
    destination?: string;
    package?: string;
    vehicle?: string;
    days?: string;
    guests?: string;
    bags?: string;
  }>;
}

function parsePositiveInt(val: string | undefined, min: number, max: number): number | undefined {
  if (!val) return undefined;
  const num = Number.parseInt(val, 10);
  if (!Number.isFinite(num) || num < min || num > max) return undefined;
  return num;
}

export default async function PlannerPage({ searchParams }: PlannerPageProps) {
  const [sp, destinationsRes, packagesRes, fleetRes] = await Promise.all([
    searchParams,
    fetchPublicDestinations({ limit: 50 }),
    fetchPublicTourPackages({ limit: 50 }),
    fetchPublicFleet(),
  ]);

  const preselection = {
    destinationSlug: typeof sp.destination === 'string' ? sp.destination.trim() : undefined,
    packageSlug: typeof sp.package === 'string' ? sp.package.trim() : undefined,
    vehicleId: typeof sp.vehicle === 'string' ? sp.vehicle.trim() : undefined,
    days: parsePositiveInt(typeof sp.days === 'string' ? sp.days : undefined, 1, 30),
    guests: parsePositiveInt(typeof sp.guests === 'string' ? sp.guests : undefined, 1, 40),
    bags: parsePositiveInt(typeof sp.bags === 'string' ? sp.bags : undefined, 0, 30),
  };

  return (
    <div>
      <PageHeroBanner
        page="planner"
        title="Smart Trip Planner"
        subtitle="Pick your Sri Lanka stops, check real driving times, and match the right private vehicle for your bags."
        hasFloatingBar
      />

      <HeroFeatureBar
        items={[
          { icon: Compass, label: 'Step 1', value: 'Pick Route or Package' },
          { icon: Calendar, label: 'Step 2', value: 'Dates, Guests & Bags' },
          { icon: Car, label: 'Step 3', value: 'Match Your Vehicle' },
          { icon: Send, label: 'Step 4', value: 'Request Free Quote' },
        ]}
      />

      <SmartTripPlannerClient
        destinations={destinationsRes.items}
        packages={packagesRes.items}
        vehicles={fleetRes.items}
        preselection={preselection}
      />
    </div>
  );
}
