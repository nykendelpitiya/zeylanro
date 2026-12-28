import { Briefcase, Check, Luggage, ShieldCheck, Users } from 'lucide-react';
import { AdaptiveImage } from '@/components/common/AdaptiveImage';
import { EditorialLinkButton } from '@/components/common/EditorialLinkButton';
import { FLEET_PREVIEW_ITEMS } from '../config/home-data';

/**
 * Home Section 6: Private Vehicles Preview (Server Component).
 * Displays 3 vehicle cards matching the exact /fleet card layout,
 * 4-column seat & luggage spec bar, 2-column amenities, and Book Vehicle CTA.
 */
export function FleetPreviewSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mb-12 flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:items-end sm:text-left">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand dark:text-[#f29ea7]">
            Private Vehicles
          </p>
          <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Clear Seat &amp; Luggage Space, No Surprises.
          </h2>
        </div>
        <EditorialLinkButton href="/fleet" className="sm:text-xs lg:text-sm">
          View All Vehicles
        </EditorialLinkButton>
      </div>

      {/* 3-Card Vehicle Grid (Identical Design to /fleet) */}
      <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
        {FLEET_PREVIEW_ITEMS.map((vehicle) => (
          <article
            key={vehicle.id}
            className="group relative flex flex-col overflow-visible rounded-none border border-border bg-card shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-brand/55 hover:shadow-md"
          >
            {/* 3D Pop-Out Wrapped Ribbon Banner */}
            <div className="pointer-events-none absolute top-3.5 -left-2 z-20">
              <div className="relative flex items-center border-y border-[#f5c542]/75 bg-gradient-to-r from-[#5e151d] via-brand to-[#8e2330] py-1.5 pr-6 pl-4 text-white shadow-[0_8px_18px_rgba(0,0,0,0.32)] [clip-path:polygon(0_0,100%_0,calc(100%-10px)_50%,100%_100%,0_100%)]">
                <span className="font-brand text-[11px] font-bold uppercase tracking-[0.16em] text-white">
                  {vehicle.idealFor}
                </span>
              </div>
              <span
                aria-hidden="true"
                className="block h-0 w-0 border-t-[7px] border-l-[8px] border-t-[#380a0f] border-l-transparent"
              />
            </div>

            {/* Studio Vehicle Photo Stage */}
            <div className="relative h-52 w-full overflow-hidden bg-muted sm:h-56">
              <AdaptiveImage
                image={vehicle.image}
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                fallbackClassName={vehicle.fallbackGradient}
                className="transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10"
              />
            </div>

            {/* Vehicle Card Body */}
            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <div>
                  <h3 className="font-serif text-2xl font-bold tracking-tight text-foreground transition-colors group-hover:text-brand dark:group-hover:text-[#f29ea7]">
                    {vehicle.name}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-muted-foreground">
                    {vehicle.category}
                  </p>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                  {vehicle.notes}
                </p>

                {/* 4-Column Exact Passenger & Luggage Capacity Matrix */}
                <div className="mt-5 grid grid-cols-4 divide-x divide-border border-y border-border py-3 text-center">
                  <div className="px-1">
                    <Users className="mx-auto size-3.5 text-brand dark:text-[#f29ea7]" />
                    <span className="mt-1 block text-xs font-bold text-foreground">
                      {vehicle.passengers}
                    </span>
                    <span className="block text-[9px] uppercase tracking-wider text-muted-foreground">
                      Guests
                    </span>
                  </div>
                  <div className="px-1">
                    <Luggage className="mx-auto size-3.5 text-brand dark:text-[#f29ea7]" />
                    <span className="mt-1 block text-xs font-bold text-foreground">
                      {vehicle.largeBags}
                    </span>
                    <span className="block text-[9px] uppercase tracking-wider text-muted-foreground">
                      Large
                    </span>
                  </div>
                  <div className="px-1">
                    <Briefcase className="mx-auto size-3.5 text-brand dark:text-[#f29ea7]" />
                    <span className="mt-1 block text-xs font-bold text-foreground">
                      {vehicle.mediumBags}
                    </span>
                    <span className="block text-[9px] uppercase tracking-wider text-muted-foreground">
                      Medium
                    </span>
                  </div>
                  <div className="px-1">
                    <ShieldCheck className="mx-auto size-3.5 text-brand dark:text-[#f29ea7]" />
                    <span className="mt-1 block text-xs font-bold text-foreground">
                      {vehicle.cabinBags}
                    </span>
                    <span className="block text-[9px] uppercase tracking-wider text-muted-foreground">
                      Cabin
                    </span>
                  </div>
                </div>

                {/* 2-Column Facilities Checklist */}
                <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
                  {vehicle.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-1.5">
                      <Check className="size-3.5 shrink-0 text-brand dark:text-[#f5c542]" />
                      <span className="truncate">{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Centered Editorial Action */}
              <div className="mt-6 flex justify-center border-t border-border pt-5">
                <EditorialLinkButton
                  href={{ pathname: '/planner', query: { vehicle: vehicle.id } }}
                >
                  Book Vehicle
                </EditorialLinkButton>
              </div>
            </div>

            {/* Subtle Maroon-Gold Bottom Accent Line on Hover */}
            <div
              aria-hidden="true"
              className="h-0.5 w-full bg-gradient-to-r from-brand via-[#f5c542] to-brand opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            />
          </article>
        ))}
      </div>
    </section>
  );
}
