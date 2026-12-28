import type { Metadata } from 'next';
import Link from 'next/link';
import type { Route } from 'next';
import { notFound } from 'next/navigation';
import {
  ArrowRight,
  Calendar,
  Clock,
  Compass,
  MapPin,
  Route as RouteIcon,
  Sun,
} from '@/components/icons';
import {
  getDestinationDetailMeta,
  getNearbyPlaceImageConfig,
} from '@/data/destination-details';
import { getDestinationHeroImageAsset } from '@/data/destination-hero-images';
import { getDestinationImageAsset } from '@/data/destination-images';
import { CatalogImage } from '@/features/catalog/components/CatalogImage';
import { DestinationIslandMap } from '@/features/catalog/components/DestinationIslandMap';
import { PackageCard } from '@/features/catalog/components/PackageCard';
import { fetchPublicDestinationBySlug } from '@/lib/catalog-api';

interface DestinationDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: DestinationDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const detail = await fetchPublicDestinationBySlug(slug);
  if (!detail) {
    return { title: 'Destination Not Found' };
  }
  return {
    title: `${detail.destination.name} — Sri Lanka Travel Guide`,
    description: detail.destination.summary,
  };
}

function formatDuration(minutes: number): string {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins} mins`;
  if (mins === 0) return `${hrs} hr${hrs > 1 ? 's' : ''}`;
  return `${hrs}h ${mins}m`;
}

export default async function DestinationDetailPage({
  params,
}: DestinationDetailPageProps) {
  const { slug } = await params;
  const detail = await fetchPublicDestinationBySlug(slug);

  if (!detail) {
    notFound();
  }

  const { destination, outgoingRoutes, relatedPackages } = detail;
  const cardImage = getDestinationImageAsset(
    destination.slug,
    destination.imageUrl,
    destination.name
  );
  const heroImage = getDestinationHeroImageAsset(
    destination.slug,
    cardImage?.src ?? destination.imageUrl,
    destination.name
  );
  const detailMeta = getDestinationDetailMeta(destination.slug);

  // Build exactly 3 nearby places: prioritize live Admin Portal / PostgreSQL data first,
  // falling back to local destination-details.ts defaults when not yet customized in DB.
  const nearbyPlaces =
    destination.nearbyPlaces && destination.nearbyPlaces.length > 0
      ? destination.nearbyPlaces.slice(0, 3).map((spot, idx) => {
          const cfg = getNearbyPlaceImageConfig(
            destination.slug,
            destination.category,
            idx
          );
          return {
            name: spot.name,
            distance: spot.distance,
            description: spot.description,
            image: {
              src: spot.imageUrl || cfg.src,
              alt: spot.name,
              width: cfg.width,
              height: cfg.height,
            },
          };
        })
      : detailMeta
        ? detailMeta.nearbyPlaces
        : destination.attractions.slice(0, 3).map((spot, idx) => {
            const cfg = getNearbyPlaceImageConfig(
              destination.slug,
              destination.category,
              idx
            );
            return {
              name: spot,
              distance: `Near ${destination.name}`,
              description: `A signature landmark located within easy reach of ${destination.name}, easily paired with your private chauffeur itinerary.`,
              image: {
                src: cfg.src,
                alt: spot,
                width: cfg.width,
                height: cfg.height,
              },
            };
          });

  return (
    <article className="overflow-x-clip">
      {/* 1. Full-Bleed Widescreen Hero Banner (consistent height across all non-Home pages) */}
      <div className="relative min-h-[240px] w-full overflow-hidden bg-black sm:min-h-[280px] lg:min-h-[310px]">
        <CatalogImage
          src={destination.heroImageUrl ?? heroImage?.src ?? cardImage?.src ?? destination.imageUrl}
          fallbackSrc={cardImage?.src ?? destination.imageUrl}
          alt={heroImage?.alt ?? destination.name}
          width={heroImage?.width ?? 1920}
          height={heroImage?.height ?? 1080}
          sizes="100vw"
          priority
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/20"
        />

        <div className="relative mx-auto flex min-h-[240px] max-w-7xl flex-col items-center justify-end px-4 pb-12 pt-8 text-center sm:min-h-[280px] sm:items-start sm:px-6 sm:text-left lg:min-h-[310px] lg:px-8">
          <div className="mb-3 flex flex-wrap items-center justify-center gap-2 text-xs text-white/80 sm:justify-start">
            <Link href="/destinations" className="transition-colors hover:text-[#fce7a2]">
              Destinations
            </Link>
            <span>/</span>
            <span className="text-[#fce7a2]">{destination.name}</span>
          </div>

          <h1 className="font-serif text-3xl font-bold tracking-tight text-white sm:text-5xl lg:text-[54px]">
            {destination.name}
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/90 sm:text-base">
            {destination.summary}
          </p>
        </div>
      </div>

      {/* Main Content Container */}
      <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
        {/* 2. Elevated Architectural Quick Travel Facts Bar */}
        <div className="relative z-10 -mt-9 overflow-hidden border border-border/90 bg-card shadow-[0_22px_48px_-22px_rgba(24,10,12,0.28)] dark:shadow-[0_24px_52px_-20px_rgba(0,0,0,0.75)]">
          {/* Top Maroon-Gold Signature Accent */}
          <div
            aria-hidden="true"
            className="h-[3px] w-full bg-gradient-to-r from-brand via-[#f5c542] to-brand"
          />

          <div className="grid grid-cols-2 lg:grid-cols-4">
            <div className="group flex items-center gap-3.5 border-b border-r border-border/70 px-4 py-4 transition-colors duration-200 hover:bg-brand/[0.025] sm:px-6 sm:py-5 lg:border-b-0">
              <div className="flex size-10 shrink-0 items-center justify-center border border-brand/20 bg-brand/[0.05] text-brand transition-colors duration-200 group-hover:border-brand/45 group-hover:bg-brand group-hover:text-white dark:border-[#f5c542]/25 dark:bg-brand/15 dark:text-[#f5c542]">
                <MapPin className="size-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  Region
                </p>
                <p className="mt-0.5 truncate text-sm font-bold text-foreground sm:text-[15px]">
                  {destination.region}
                </p>
              </div>
            </div>

            <div className="group flex items-center gap-3.5 border-b border-border/70 px-4 py-4 transition-colors duration-200 hover:bg-brand/[0.025] sm:px-6 sm:py-5 lg:border-b-0 lg:border-r">
              <div className="flex size-10 shrink-0 items-center justify-center border border-brand/20 bg-brand/[0.05] text-brand transition-colors duration-200 group-hover:border-brand/45 group-hover:bg-brand group-hover:text-white dark:border-[#f5c542]/25 dark:bg-brand/15 dark:text-[#f5c542]">
                <Clock className="size-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  From Colombo
                </p>
                <p className="mt-0.5 truncate text-sm font-bold text-foreground sm:text-[15px]">
                  {destination.driveFromColombo ?? 'Private Transfer'}
                </p>
              </div>
            </div>

            <div className="group flex items-center gap-3.5 border-r border-border/70 px-4 py-4 transition-colors duration-200 hover:bg-brand/[0.025] sm:px-6 sm:py-5">
              <div className="flex size-10 shrink-0 items-center justify-center border border-brand/20 bg-brand/[0.05] text-brand transition-colors duration-200 group-hover:border-brand/45 group-hover:bg-brand group-hover:text-white dark:border-[#f5c542]/25 dark:bg-brand/15 dark:text-[#f5c542]">
                <Sun className="size-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  Best Season
                </p>
                <p className="mt-0.5 truncate text-sm font-bold text-foreground sm:text-[15px]">
                  {destination.bestSeason ?? 'Year-round'}
                </p>
              </div>
            </div>

            <div className="group flex items-center gap-3.5 px-4 py-4 transition-colors duration-200 hover:bg-brand/[0.025] sm:px-6 sm:py-5">
              <div className="flex size-10 shrink-0 items-center justify-center border border-brand/20 bg-brand/[0.05] text-brand transition-colors duration-200 group-hover:border-brand/45 group-hover:bg-brand group-hover:text-white dark:border-[#f5c542]/25 dark:bg-brand/15 dark:text-[#f5c542]">
                <Calendar className="size-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  Ideal Stay
                </p>
                <p className="mt-0.5 truncate text-sm font-bold text-foreground sm:text-[15px]">
                  {destination.idealStay ?? '1–2 Nights'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Balanced Two-Column Overview + Eye-Catching Sri Lanka Map */}
        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
          {/* Left 7 Cols: Story, Signature Highlights, and Connecting Drive Times (or Quote CTA if no routes) */}
          <div className="space-y-8 lg:col-span-7">
            <div className="text-center md:text-left">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand dark:text-[#f29ea7]">
                Destination Guide
              </p>
              <h2 className="mt-1.5 font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                About {destination.name}
              </h2>
              <p className="mt-3.5 whitespace-pre-line text-sm leading-7 text-muted-foreground sm:text-base">
                {destination.description}
              </p>
            </div>

            {destination.highlights.length > 0 && (
              <div>
                <div className="border-b border-border pb-3 text-center md:text-left">
                  <h3 className="font-serif text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                    Signature Highlights
                  </h3>
                </div>

                <ol className="divide-y divide-border/70">
                  {destination.highlights.map((item, index) => (
                    <li
                      key={item}
                      className="group flex items-baseline gap-5 py-3.5 transition-colors"
                    >
                      <span className="w-7 shrink-0 font-serif text-base italic text-brand/85 dark:text-[#f5c542]/90">
                        {index + 1 < 10 ? `0${index + 1}` : index + 1}
                      </span>
                      <span
                        aria-hidden="true"
                        className="h-px w-4 shrink-0 self-center bg-border transition-all duration-300 group-hover:w-6 group-hover:bg-brand dark:group-hover:bg-[#f5c542]"
                      />
                      <span className="text-[15px] font-medium leading-relaxed text-foreground/95 transition-transform duration-300 group-hover:translate-x-1">
                        {item}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {outgoingRoutes.length > 0 ? (
              <div className="overflow-hidden border border-border/90 bg-card shadow-[0_16px_38px_-20px_rgba(24,10,12,0.18)]">
                <div
                  aria-hidden="true"
                  className="h-[2px] w-full bg-gradient-to-r from-brand via-[#f5c542] to-brand"
                />

                <div className="flex items-center justify-between gap-3 border-b border-border/70 px-5 py-3.5">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-brand dark:text-[#f29ea7]">
                      Onward Journeys
                    </p>
                    <h3 className="mt-0.5 font-serif text-lg font-bold text-foreground sm:text-xl">
                      Connecting Drive Times
                    </h3>
                  </div>
                  <div className="flex size-9 shrink-0 items-center justify-center border border-brand/20 bg-brand/[0.05] text-brand dark:border-[#f5c542]/25 dark:text-[#f5c542]">
                    <RouteIcon className="size-4" />
                  </div>
                </div>

                <ul className="divide-y divide-border/70">
                  {outgoingRoutes.map((route) => (
                    <li key={route.id}>
                      <Link
                        href={`/destinations/${route.targetSlug}` as Route}
                        className="group flex items-stretch justify-between gap-4 px-5 py-3.5 transition-colors duration-200 hover:bg-muted/35"
                      >
                        <div className="flex min-w-0 items-start gap-3.5">
                          <div
                            aria-hidden="true"
                            className="mt-1.5 flex flex-col items-center gap-1"
                          >
                            <span className="size-1.5 rounded-full bg-[#f5c542]" />
                            <span className="h-5 w-px bg-border transition-colors group-hover:bg-brand/50" />
                            <span className="size-2 rounded-full border border-brand bg-brand/20 dark:border-[#f29ea7]" />
                          </div>

                          <div className="min-w-0">
                            <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                              From {destination.name}
                            </p>
                            <p className="mt-0.5 flex items-center gap-1.5 font-serif text-base font-bold text-foreground transition-colors group-hover:text-brand dark:group-hover:text-[#f29ea7]">
                              <span className="truncate">{route.targetName}</span>
                              <ArrowRight className="size-3.5 shrink-0 opacity-60 transition-transform duration-200 group-hover:translate-x-1 group-hover:opacity-100" />
                            </p>
                            {route.notes && (
                              <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                                {route.notes}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-col items-end justify-center border-l border-border/60 pl-4 text-right">
                          <span className="font-brand text-xs font-bold tracking-[0.08em] text-brand dark:text-[#fce7a2]">
                            {formatDuration(route.durationMinutes)}
                          </span>
                          <span className="mt-0.5 text-[11px] font-medium text-muted-foreground">
                            {route.distanceKm} km
                          </span>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="border border-brand/25 bg-brand/[0.04] p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-brand dark:text-[#f29ea7]">
                      Private Chauffeur Travel
                    </p>
                    <h3 className="mt-1 font-serif text-xl font-bold text-foreground">
                      Include {destination.name} in Your Sri Lanka Trip
                    </h3>
                    <p className="mt-1.5 max-w-md text-xs leading-relaxed text-muted-foreground">
                      100% private vehicle &amp; licensed chauffeur-guide with our
                      Zero-Commission Tourist Detour Pledge.
                    </p>
                  </div>
                  <Link
                    href={{ pathname: '/planner', query: { destination: destination.slug } }}
                    className="btn-architectural inline-flex h-11 shrink-0 items-center justify-center bg-brand px-6 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:bg-brand-dark"
                  >
                    Request Quote
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Right 5 Cols: Sri Lanka Island Map (balanced height with left column) */}
          <aside className="lg:col-span-5">
            <DestinationIslandMap
              slug={destination.slug}
              name={destination.name}
              region={destination.region}
              coordsLabel={destination.coordsLabel ?? detailMeta?.coordsLabel}
              pinX={destination.mapPinX}
              pinY={destination.mapPinY}
              driveFromColombo={destination.driveFromColombo}
            />
          </aside>
        </div>

        {/* Full-Width Private Chauffeur CTA Strip (when routes are shown above) */}
        {outgoingRoutes.length > 0 && (
          <div className="mt-10 border border-brand/25 bg-brand/[0.04] px-6 py-6 sm:px-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-brand dark:text-[#f29ea7]">
                  Private Chauffeur Travel
                </p>
                <h3 className="mt-1 font-serif text-xl font-bold text-foreground sm:text-2xl">
                  Include {destination.name} in Your Sri Lanka Trip
                </h3>
                <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  100% private vehicle &amp; licensed chauffeur-guide with our
                  Zero-Commission Tourist Detour Pledge.
                </p>
              </div>
              <Link
                href={{ pathname: '/planner', query: { destination: destination.slug } }}
                className="btn-architectural inline-flex h-11 shrink-0 items-center justify-center bg-brand px-7 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:bg-brand-dark"
              >
                Request Quote
              </Link>
            </div>
          </div>
        )}

        {/* 4. Nearby Places to Visit (Exactly 3 Cards — No Buttons) */}
        {nearbyPlaces.length > 0 && (
          <section className="mt-12 border-t border-border pt-12">
            <div className="text-center md:text-left">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand dark:text-[#f29ea7]">
                Around {destination.name}
              </p>
              <h2 className="mt-1.5 font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Nearby Places to Visit
              </h2>
              <p className="mx-auto mt-2 max-w-2xl text-sm text-muted-foreground md:mx-0">
                Three must-see tourist attractions located within easy driving reach of{' '}
                {destination.name}.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {nearbyPlaces.slice(0, 3).map((place, index) => {
                const imgCfg = getNearbyPlaceImageConfig(
                  destination.slug,
                  destination.category,
                  index
                );
                return (
                  <div
                    key={place.name}
                    className="group relative flex flex-col overflow-hidden border border-border/80 bg-card shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-brand/70 hover:shadow-[0_18px_36px_-16px_rgba(123,30,40,0.24)] dark:hover:border-[#f29ea7]"
                  >
                    {/* Attraction Image Stage */}
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
                      <CatalogImage
                        src={place.image.src}
                        fallbackSrc={imgCfg.fallbackSrc}
                        alt={place.image.alt}
                        width={place.image.width}
                        height={place.image.height}
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="group-hover:scale-105"
                      />
                      <span className="absolute right-3 top-3 border border-[#f5c542]/60 bg-black/65 px-2.5 py-0.5 font-brand text-[11px] font-bold tracking-[0.18em] text-[#fce7a2] backdrop-blur-xs">
                        0{index + 1}
                      </span>
                    </div>

                    {/* Clean Card Body (No Tag Badge, No Buttons) */}
                    <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                      <div>
                        <h3 className="font-serif text-xl font-bold leading-snug text-foreground transition-colors group-hover:text-brand dark:group-hover:text-[#f29ea7]">
                          {place.name}
                        </h3>

                        <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                          {place.description}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center gap-1.5 border-t border-border/70 pt-3.5 text-xs font-medium text-foreground/85">
                        <MapPin className="size-3.5 shrink-0 text-brand dark:text-[#f5c542]" />
                        <span>{place.distance}</span>
                      </div>
                    </div>

                    {/* Unified Maroon-Gold Hover Hairline */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-brand via-[#f5c542] to-brand transition-transform duration-300 group-hover:scale-x-100"
                    />
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* 5. Recommended Tour Packages (3 Relevant Packages for Each Destination) */}
        {relatedPackages.length > 0 && (
          <section className="mt-16 border-t border-border pt-14">
            <div className="text-center md:text-left">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand dark:text-[#f29ea7]">
                Curated Itineraries
              </p>
              <h2 className="mt-1.5 font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Recommended Tour Packages
              </h2>
              <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground md:mx-0">
                Handcrafted private Sri Lanka journeys tailored around {destination.name}.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedPackages.slice(0, 3).map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          </section>
        )}

        {/* Back Link */}
        <div className="mt-14 flex items-center justify-center sm:justify-start">
          <Link
            href="/destinations"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-brand dark:hover:text-[#f29ea7]"
          >
            <Compass className="size-4" />
            Back to All Destinations
          </Link>
        </div>
      </div>
    </article>
  );
}
