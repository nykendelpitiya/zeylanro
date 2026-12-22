import { AdaptiveImage } from '@/components/common/AdaptiveImage';
import { EditorialLinkButton } from '@/components/common/EditorialLinkButton';
import { Briefcase, CheckCircle2, Luggage, Users } from '@/components/icons';
import { FLEET_PREVIEW_ITEMS } from '../config/home-data';

/**
 * Home Section 6: Authentic Private Fleet Showroom (Server Component).
 * Sharp rectangular editorial vehicle cards with studio photo stage,
 * 3-column automotive capacity spec bar, verified facilities, and consistent CTA.
 */
export function FleetPreviewSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mb-12 flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:items-end sm:text-left">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand dark:text-[#f29ea7]">
            Verified Fleet Specifications
          </p>
          <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Exact Seat &amp; Luggage Capacity, Zero Surprises.
          </h2>
        </div>
        <EditorialLinkButton href="/planner" className="sm:text-xs lg:text-sm">
          Find my ideal vehicle
        </EditorialLinkButton>
      </div>

      {/* Showroom Vehicle Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {FLEET_PREVIEW_ITEMS.map((vehicle) => (
          <article
            key={vehicle.id}
            className="group relative flex flex-col overflow-visible rounded-none border border-border bg-card shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-brand/55 hover:shadow-md"
          >
            {/* 3D Pop-Out Wrapped Ribbon Banner (protrudes cleanly past left card edge with folded shadow) */}
            <div className="pointer-events-none absolute top-3.5 -left-2 z-20">
              <div className="relative flex items-center border-y border-[#f5c542]/75 bg-gradient-to-r from-[#5e151d] via-brand to-[#8e2330] py-1.5 pr-6 pl-4 text-white shadow-[0_8px_18px_rgba(0,0,0,0.32)] [clip-path:polygon(0_0,100%_0,calc(100%-10px)_50%,100%_100%,0_100%)]">
                <span className="font-brand text-[11px] font-bold uppercase tracking-[0.18em] text-white drop-shadow-xs sm:text-xs">
                  {vehicle.idealFor}
                </span>
              </div>
              {/* 3D Folded Under-Corner Shadow Tucked Behind Left Card Edge */}
              <span
                aria-hidden="true"
                className="block h-0 w-0 border-t-[7px] border-l-[8px] border-t-[#380a0f] border-l-transparent"
              />
            </div>

            {/* Studio Vehicle Photo Stage */}
            <div className="relative h-48 w-full overflow-hidden bg-muted sm:h-52">
              <AdaptiveImage
                image={vehicle.image}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                fallbackClassName={vehicle.fallbackGradient}
                className="transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/15"
              />
            </div>

            {/* Editorial Vehicle Specs Body */}
            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <h3 className="font-serif text-xl font-bold tracking-tight text-foreground transition-colors group-hover:text-brand dark:group-hover:text-[#f29ea7]">
                  {vehicle.name}
                </h3>
                <p className="mt-1 text-xs font-medium tracking-wide text-muted-foreground">
                  {vehicle.category}
                </p>

                {/* 3-Column Automotive Capacity Spec Strip */}
                <div className="mt-4 grid grid-cols-3 divide-x divide-border border-y border-border py-3 text-center">
                  <div className="px-1">
                    <Users className="mx-auto size-3.5 text-brand dark:text-[#f29ea7]" />
                    <span className="mt-1 block text-xs font-bold text-foreground">
                      {vehicle.passengers}
                    </span>
                    <span className="block text-[10px] uppercase tracking-wider text-muted-foreground">
                      Guests
                    </span>
                  </div>

                  <div className="px-1">
                    <Luggage className="mx-auto size-3.5 text-brand dark:text-[#f29ea7]" />
                    <span className="mt-1 block text-xs font-bold text-foreground">
                      {vehicle.largeBags}
                    </span>
                    <span className="block text-[10px] uppercase tracking-wider text-muted-foreground">
                      Large
                    </span>
                  </div>

                  <div className="px-1">
                    <Briefcase className="mx-auto size-3.5 text-brand dark:text-[#f29ea7]" />
                    <span className="mt-1 block text-xs font-bold text-foreground">
                      {vehicle.mediumBags}M·{vehicle.cabinBags}C
                    </span>
                    <span className="block text-[10px] uppercase tracking-wider text-muted-foreground">
                      Cabin
                    </span>
                  </div>
                </div>

                {/* Verified Chauffeur Features */}
                <ul className="mt-4 space-y-1.5 text-xs text-muted-foreground">
                  {vehicle.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-2">
                      <CheckCircle2 className="size-3.5 shrink-0 text-brand dark:text-[#f5c542]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Centered Editorial Action */}
              <div className="mt-5 flex justify-center border-t border-border pt-4">
                <EditorialLinkButton href="/fleet">Read more</EditorialLinkButton>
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
