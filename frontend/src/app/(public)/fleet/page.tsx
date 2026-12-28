import type { Metadata } from 'next';
import Link from 'next/link';
import { Car, ShieldCheck, Luggage, UserCheck } from 'lucide-react';
import { HeroFeatureBar, type HeroFeatureBarItem } from '@/components/common/HeroFeatureBar';
import { PageHeroBanner } from '@/components/common/PageHeroBanner';
import { FleetShowcaseClient } from '@/features/fleet/components/FleetShowcaseClient';
import { fetchPublicFleet } from '@/lib/fleet-api';

export const metadata: Metadata = {
  title: 'Private Vehicles',
  description:
    'Explore ZEYLANRO Travels private Sri Lanka vehicles with verified passenger seats, exact Large/Medium/Cabin luggage capacities, and licensed English-speaking chauffeurs.',
};

const FLEET_STANDARDS: readonly HeroFeatureBarItem[] = [
  {
    icon: Luggage,
    label: 'Luggage Space',
    value: 'Clear Bag Limits',
    detail: 'We list exact suitcase limits so everyone has plenty of room.',
  },
  {
    icon: UserCheck,
    label: 'Trusted Drivers',
    value: 'Friendly Local Drivers',
    detail: 'Licensed, English-speaking drivers with no hidden shop stops.',
  },
  {
    icon: ShieldCheck,
    label: 'Safe & Clean',
    value: 'Regular Vehicle Checks',
    detail: 'Every car and van is serviced and cleaned before your trip.',
  },
] as const;

export default async function FleetPage() {
  const { items, offline } = await fetchPublicFleet();

  return (
    <div>
      <PageHeroBanner
        page="fleet"
        title="Private Vehicles"
        subtitle="Comfortable, air-conditioned cars, SUVs, vans, and coaches with clear seat and luggage limits."
        hasFloatingBar
      />

      {/* Elevated Signature Standards Bar */}
      <HeroFeatureBar items={FLEET_STANDARDS} />

      {/* Live Fleet Grid */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        {items.length > 0 ? (
          <FleetShowcaseClient vehicles={items} />
        ) : (
          <div className="border border-border bg-card p-12 text-center">
            <Car className="mx-auto size-10 text-brand/70 dark:text-[#f29ea7]" />
            <h2 className="mt-4 font-serif text-xl font-bold text-foreground">
              {offline ? 'Fleet Directory Connecting' : 'No Active Vehicles Listed Yet'}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              {offline
                ? 'Run the SQL migration 005 and fleet seed script to display live vehicles from PostgreSQL.'
                : 'Add vehicles in the Agency Management Portal to showcase them here.'}
            </p>
          </div>
        )}

        {/* Smart Planner CTA Band */}
        <div className="mt-14 border border-border bg-card p-8 text-center sm:p-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand dark:text-[#f5c542]">
            Need Help Choosing?
          </p>
          <h2 className="mt-2 font-serif text-2xl font-bold text-foreground sm:text-3xl">
            Find the Right Vehicle for Your Trip
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
            Tell us how many people and bags you have, and we&apos;ll suggest the best option for your route.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/planner"
              className="btn-architectural inline-flex items-center justify-center bg-brand px-6 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-white"
            >
              Open Trip Planner
            </Link>
            <Link
              href="/contact"
              className="btn-architectural-outline inline-flex items-center justify-center border border-brand/40 bg-background px-6 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-foreground hover:text-brand"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
