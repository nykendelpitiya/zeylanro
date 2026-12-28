import type { Metadata } from 'next';
import Link from 'next/link';
import { Car, Compass, MapPin } from 'lucide-react';
import { PageHeroBanner } from '@/components/common/PageHeroBanner';

export const metadata: Metadata = {
  title: 'Smart Trip Planner',
  description:
    'Build your custom Sri Lanka itinerary, match the ideal private vehicle for your group and luggage, and request a transparent quotation.',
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

export default async function PlannerPage({ searchParams }: PlannerPageProps) {
  const sp = await searchParams;
  const destination = typeof sp.destination === 'string' ? sp.destination.trim() : '';
  const pkg = typeof sp.package === 'string' ? sp.package.trim() : '';
  const vehicle = typeof sp.vehicle === 'string' ? sp.vehicle.trim() : '';
  const days = typeof sp.days === 'string' ? sp.days.trim() : '';
  const guests = typeof sp.guests === 'string' ? sp.guests.trim() : '';
  const bags = typeof sp.bags === 'string' ? sp.bags.trim() : '';
  const hasPreselection = Boolean(destination || pkg || vehicle || days || guests || bags);

  return (
    <div>
      <PageHeroBanner
        page="planner"
        title="Smart Trip Planner"
        subtitle="Pick your destinations, travel dates, and group size to plan your trip and request a quote."
      />

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        {hasPreselection && (
          <div className="mb-8 border border-brand/30 bg-brand/[0.04] p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand dark:text-[#f5c542]">
              Pre-Selected For Your Quotation
            </p>
            <div className="mt-3 flex flex-wrap gap-3 text-xs font-semibold text-foreground">
              {destination && (
                <span className="inline-flex items-center gap-1.5 border border-border bg-card px-3 py-1.5">
                  <MapPin className="size-3.5 text-brand dark:text-[#f29ea7]" />
                  Destination: <span className="capitalize">{destination.replace(/-/g, ' ')}</span>
                </span>
              )}
              {pkg && (
                <span className="inline-flex items-center gap-1.5 border border-border bg-card px-3 py-1.5">
                  <Compass className="size-3.5 text-brand dark:text-[#f29ea7]" />
                  Tour Package: <span className="capitalize">{pkg.replace(/-/g, ' ')}</span>
                </span>
              )}
              {vehicle && (
                <span className="inline-flex items-center gap-1.5 border border-border bg-card px-3 py-1.5">
                  <Car className="size-3.5 text-brand dark:text-[#f29ea7]" />
                  Preferred Vehicle Selected
                </span>
              )}
              {days && (
                <span className="inline-flex items-center gap-1.5 border border-border bg-card px-3 py-1.5">
                  Trip Length: {days} Days
                </span>
              )}
              {guests && (
                <span className="inline-flex items-center gap-1.5 border border-border bg-card px-3 py-1.5">
                  Travelers: {guests}
                </span>
              )}
              {bags && (
                <span className="inline-flex items-center gap-1.5 border border-border bg-card px-3 py-1.5">
                  Large Suitcases: {bags}
                </span>
              )}
            </div>
          </div>
        )}

        <div className="border border-border bg-card p-8 text-center">
          <h2 className="font-serif text-2xl font-bold text-foreground">
            Unified Trip &amp; Quotation Builder (Branch 05)
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
            Your destination, tour package, and vehicle selections now flow directly into this unified planner. In Branch 05, we will connect the interactive multi-stop builder, automatic luggage-to-vehicle matcher, and PostgreSQL Quotation Requests inbox here.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/fleet"
              className="btn-architectural inline-flex items-center justify-center bg-brand px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] text-white"
            >
              Browse Fleet
            </Link>
            <Link
              href="/packages"
              className="btn-architectural-outline inline-flex items-center justify-center border border-brand/40 bg-background px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] text-foreground hover:text-brand"
            >
              Explore Packages
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
