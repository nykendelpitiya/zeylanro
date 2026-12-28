import type { Metadata } from 'next';
import Link from 'next/link';
import type { Route } from 'next';
import { notFound } from 'next/navigation';
import { PriceDisplay } from '@/components/common/PriceDisplay';
import {
  ArrowRight,
  Calendar,
  Car,
  Check,
  CheckCircle2,
  ChevronRight,
  Compass,
  MapPin,
  ShieldCheck,
  Tag,
} from '@/components/icons';
import { getDestinationImageAsset, getTourPackageImageAsset } from '@/data';
import { CatalogImage } from '@/features/catalog/components/CatalogImage';
import { fetchPublicTourPackageBySlug } from '@/lib/catalog-api';

interface PackageDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PackageDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const pkg = await fetchPublicTourPackageBySlug(slug);
  if (!pkg) {
    return { title: 'Tour Package Not Found' };
  }
  return {
    title: `${pkg.title} (${pkg.durationDays} Days)`,
    description: pkg.summary,
  };
}

export default async function PackageDetailPage({ params }: PackageDetailPageProps) {
  const { slug } = await params;
  const pkg = await fetchPublicTourPackageBySlug(slug);

  if (!pkg) {
    notFound();
  }

  const uniqueStops = Array.from(
    new Map(pkg.stops.map((s) => [s.destinationSlug, s])).values()
  );
  const savingsUsd =
    pkg.originalPrice && pkg.originalPrice > pkg.startingPrice
      ? Math.round(pkg.originalPrice - pkg.startingPrice)
      : 0;

  const localPkgImg = getTourPackageImageAsset(pkg.slug);
  const heroSrc = pkg.coverImageUrl?.startsWith('/images/uploads/')
    ? pkg.coverImageUrl
    : (localPkgImg?.src ?? pkg.coverImageUrl);

  return (
    <article className="overflow-x-clip">
      {/* 1. Full-Bleed Hero Banner (consistent height across all non-Home pages) */}
      <div className="relative min-h-[240px] w-full overflow-hidden bg-black sm:min-h-[280px] lg:min-h-[310px]">
        <CatalogImage
          src={heroSrc}
          alt={localPkgImg?.alt ?? pkg.title}
          width={localPkgImg?.width ?? 1600}
          height={localPkgImg?.height ?? 900}
          sizes="100vw"
          priority
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/20"
        />

        <div className="relative mx-auto flex min-h-[240px] max-w-7xl flex-col items-center justify-end px-4 pb-12 pt-8 text-center sm:min-h-[280px] sm:items-start sm:px-6 sm:text-left lg:min-h-[310px] lg:px-8">
          <div className="mb-2.5 flex flex-wrap items-center justify-center gap-2 text-xs text-white/80 sm:justify-start">
            <Link href="/packages" className="transition-colors hover:text-[#fce7a2]">
              Tour Packages
            </Link>
            <span>/</span>
            <span className="text-[#fce7a2]">{pkg.title}</span>
          </div>

          <h1 className="font-serif text-3xl font-bold tracking-tight text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.5)] sm:text-4xl lg:text-5xl">
            {pkg.title}
          </h1>

          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-white/90 sm:text-base">
            {pkg.summary}
          </p>
        </div>
      </div>

      {/* Main Content Container */}
      <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
        {/* 2. Elevated Architectural Quick Facts Bar */}
        <div className="relative z-10 -mt-8 overflow-hidden border border-border/90 bg-card shadow-[0_22px_48px_-22px_rgba(24,10,12,0.28)] dark:shadow-[0_24px_52px_-20px_rgba(0,0,0,0.75)]">
          <div
            aria-hidden="true"
            className="h-[3px] w-full bg-gradient-to-r from-brand via-[#f5c542] to-brand"
          />

          <div className="grid grid-cols-2 lg:grid-cols-4">
            <div className="group flex items-center gap-3.5 border-b border-r border-border/70 px-4 py-4 transition-colors hover:bg-brand/[0.025] sm:px-6 sm:py-5 lg:border-b-0">
              <div className="flex size-10 shrink-0 items-center justify-center border border-brand/20 bg-brand/[0.05] text-brand transition-colors group-hover:bg-brand group-hover:text-white dark:border-[#f5c542]/25 dark:bg-brand/15 dark:text-[#f5c542]">
                <Calendar className="size-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  Duration
                </p>
                <p className="mt-0.5 truncate text-sm font-bold text-foreground sm:text-[15px]">
                  {pkg.durationDays} Days / {pkg.durationNights} Nights
                </p>
              </div>
            </div>

            <div className="group flex items-center gap-3.5 border-b border-border/70 px-4 py-4 transition-colors hover:bg-brand/[0.025] sm:px-6 sm:py-5 lg:border-b-0 lg:border-r">
              <div className="flex size-10 shrink-0 items-center justify-center border border-brand/20 bg-brand/[0.05] text-brand transition-colors group-hover:bg-brand group-hover:text-white dark:border-[#f5c542]/25 dark:bg-brand/15 dark:text-[#f5c542]">
                <MapPin className="size-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  Destinations
                </p>
                <p className="mt-0.5 truncate text-sm font-bold text-foreground sm:text-[15px]">
                  {uniqueStops.length} Iconic Stops
                </p>
              </div>
            </div>

            <div className="group flex items-center gap-3.5 border-r border-border/70 px-4 py-4 transition-colors hover:bg-brand/[0.025] sm:px-6 sm:py-5">
              <div className="flex size-10 shrink-0 items-center justify-center border border-brand/20 bg-brand/[0.05] text-brand transition-colors group-hover:bg-brand group-hover:text-white dark:border-[#f5c542]/25 dark:bg-brand/15 dark:text-[#f5c542]">
                <Car className="size-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  Tour Style
                </p>
                <p className="mt-0.5 truncate text-sm font-bold text-foreground sm:text-[15px]">
                  100% Private Chauffeur
                </p>
              </div>
            </div>

            <div className="group flex items-center gap-3.5 px-4 py-4 transition-colors hover:bg-brand/[0.025] sm:px-6 sm:py-5">
              <div className="flex size-10 shrink-0 items-center justify-center border border-brand/20 bg-brand/[0.05] text-brand transition-colors group-hover:bg-brand group-hover:text-white dark:border-[#f5c542]/25 dark:bg-brand/15 dark:text-[#f5c542]">
                <Tag className="size-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  Starting From
                </p>
                <p className="mt-0.5 truncate text-sm font-bold text-brand sm:text-[15px] dark:text-[#fce7a2]">
                  <PriceDisplay amountUsd={pkg.startingPrice} /> / person
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Main Two-Column Dossier Grid */}
        <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left 8 Cols: Overview, Route Strip, Photo Timeline, Inclusions Ledger */}
          <div className="space-y-12 lg:col-span-8">
            {/* Overview + Clickable Route Flow */}
            <section className="text-center md:text-left">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand dark:text-[#f29ea7]">
                The Experience
              </p>
              <h2 className="mt-1.5 font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Journey Overview
              </h2>
              <p className="mt-3.5 whitespace-pre-line text-sm leading-7 text-muted-foreground sm:text-base">
                {pkg.description}
              </p>

              {/* Interactive Route Flow Strip */}
              {uniqueStops.length > 0 && (
                <div className="mt-6 flex flex-wrap items-center justify-center gap-1.5 border-y border-border/80 bg-muted/25 px-4 py-3.5 md:justify-start">
                  <span className="mr-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    Route:
                  </span>
                  {uniqueStops.map((stop, idx) => (
                    <span
                      key={stop.destinationSlug}
                      className="inline-flex items-center gap-1.5"
                    >
                      <Link
                        href={`/destinations/${stop.destinationSlug}` as Route}
                        className="border border-border bg-background px-2.5 py-1 text-xs font-semibold text-foreground transition-colors hover:border-brand hover:text-brand dark:hover:text-[#fce7a2]"
                      >
                        {stop.destinationName}
                      </Link>
                      {idx < uniqueStops.length - 1 && (
                        <ChevronRight className="size-3.5 text-brand/70 dark:text-[#f5c542]" />
                      )}
                    </span>
                  ))}
                </div>
              )}
            </section>

            {/* Day-by-Day Visual Photo Itinerary Timeline */}
            {pkg.stops.length > 0 && (
              <section>
                <div className="border-b border-border pb-3 text-center md:text-left">
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand dark:text-[#f29ea7]">
                    Route Breakdown
                  </p>
                  <h2 className="mt-1 font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                    Day-by-Day Itinerary
                  </h2>
                </div>

                <ol className="relative mt-7 space-y-5 before:absolute before:bottom-6 before:left-3 before:top-6 before:hidden before:w-px before:bg-gradient-to-b before:from-brand/50 before:via-[#f5c542]/60 before:to-brand/30 sm:pl-9 sm:before:block">
                  {pkg.stops.map((stop) => {
                    const imgAsset = getDestinationImageAsset(
                      stop.destinationSlug,
                      stop.destinationImageUrl,
                      stop.destinationName
                    );
                    const dayLabel =
                      stop.dayNumber < 10 ? `0${stop.dayNumber}` : String(stop.dayNumber);

                    return (
                      <li
                        key={`${stop.dayNumber}-${stop.destinationId}-${stop.stopOrder}`}
                        className="group relative"
                      >
                        {/* Timeline Waypoint Dot */}
                        <span
                          aria-hidden="true"
                          className="absolute -left-[30px] top-7 hidden size-3.5 rounded-full border-2 border-[#f5c542] bg-brand shadow-xs transition-transform duration-300 group-hover:scale-125 sm:block"
                        />

                        <div className="relative flex flex-col overflow-hidden border border-border/85 bg-card shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/70 hover:shadow-[0_18px_36px_-18px_rgba(123,30,40,0.24)] sm:flex-row dark:hover:border-[#f29ea7]">
                          {/* Left Destination Thumbnail */}
                          <Link
                            href={`/destinations/${stop.destinationSlug}` as Route}
                            className="relative block h-44 w-full shrink-0 overflow-hidden bg-muted sm:h-auto sm:w-44"
                          >
                            <CatalogImage
                              src={imgAsset?.src ?? stop.destinationImageUrl}
                              alt={stop.destinationName}
                              width={imgAsset?.width ?? 800}
                              height={imgAsset?.height ?? 600}
                              sizes="(max-width: 640px) 100vw, 176px"
                              className="group-hover:scale-105"
                            />
                            <span className="absolute left-3 top-3 border border-[#f5c542]/75 bg-brand/95 px-2.5 py-0.5 font-brand text-[10px] font-bold uppercase tracking-[0.18em] text-white shadow-sm">
                              Day {dayLabel}
                            </span>
                          </Link>

                          {/* Right Stop Editorial Content */}
                          <div className="flex flex-1 flex-col justify-between p-5">
                            <div>
                              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                                {stop.destinationRegion}
                              </p>
                              <h3 className="mt-1 font-serif text-xl font-bold text-foreground">
                                <Link
                                  href={`/destinations/${stop.destinationSlug}` as Route}
                                  className="inline-flex items-center gap-1.5 transition-colors hover:text-brand dark:hover:text-[#f29ea7]"
                                >
                                  <span>{stop.destinationName}</span>
                                  <ArrowRight className="size-4 opacity-50 transition-transform duration-200 group-hover:translate-x-1 group-hover:opacity-100" />
                                </Link>
                              </h3>

                              {stop.notes && (
                                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                                  {stop.notes}
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Unified Maroon-Gold Bottom Hover Bar */}
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-brand via-[#f5c542] to-brand transition-transform duration-300 group-hover:scale-x-100"
                          />
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </section>
            )}

            {/* Refined Split Inclusions & Exclusions Ledger */}
            <section className="overflow-hidden border border-border/90 bg-card shadow-xs">
              <div
                aria-hidden="true"
                className="h-[2px] w-full bg-gradient-to-r from-brand via-[#f5c542] to-brand"
              />
              <div className="grid divide-y divide-border/80 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                <div className="p-6 sm:p-7">
                  <div className="text-center sm:text-left">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-brand dark:text-[#f29ea7]">
                      Transparency Guaranteed
                    </p>
                    <h3 className="mt-1 font-serif text-xl font-bold text-foreground">
                      What&apos;s Included
                    </h3>
                  </div>
                  <ul className="mt-4 space-y-3 text-sm text-foreground/90">
                    {pkg.inclusions.map((inc) => (
                      <li key={inc} className="flex items-start gap-2.5">
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand dark:text-[#f5c542]" />
                        <span className="leading-relaxed">{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-muted/15 p-6 sm:p-7">
                  <div className="text-center sm:text-left">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                      Optional &amp; Personal
                    </p>
                    <h3 className="mt-1 font-serif text-xl font-bold text-foreground">
                      Not Included
                    </h3>
                  </div>
                  <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
                    {pkg.exclusions.map((exc) => (
                      <li key={exc} className="flex items-start gap-3">
                        <span
                          aria-hidden="true"
                          className="mt-2.5 h-px w-3 shrink-0 bg-muted-foreground/60"
                        />
                        <span className="leading-relaxed">{exc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          </div>

          {/* Right 4 Cols: Luxury Sticky Concierge & Pricing Card */}
          <aside className="lg:sticky lg:top-28 lg:col-span-4">
            <div className="overflow-hidden border border-border/90 bg-card shadow-[0_22px_50px_-22px_rgba(24,10,12,0.28)] dark:shadow-[0_24px_54px_-18px_rgba(0,0,0,0.78)]">
              {/* Deep Maroon Luxury Price Header */}
              <div className="relative bg-gradient-to-br from-[#5e151d] via-brand to-[#84202b] p-6 text-white">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#fce7a2]">
                    Starting Price Per Person
                  </p>
                  {savingsUsd > 0 && (
                    <span className="border border-[#f5c542]/70 bg-black/25 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#fce7a2]">
                      Save <PriceDisplay amountUsd={savingsUsd} />
                    </span>
                  )}
                </div>

                <div className="mt-2 flex items-baseline gap-2.5">
                  <PriceDisplay
                    amountUsd={pkg.startingPrice}
                    className="font-serif text-4xl font-bold text-[#fce7a2]"
                  />
                  {pkg.originalPrice && pkg.originalPrice > pkg.startingPrice && (
                    <PriceDisplay
                      amountUsd={pkg.originalPrice}
                      className="text-sm text-white/60 line-through"
                    />
                  )}
                </div>
                <p className="mt-1.5 text-xs text-white/80">
                  Based on 2 travelers sharing · Private A/C vehicle included
                </p>
              </div>

              {/* Card Body: Promises + Actions */}
              <div className="space-y-5 p-6">
                <div className="space-y-3 border-b border-border/80 pb-5 text-xs text-foreground/90">
                  <p className="flex items-center gap-2.5">
                    <Check className="size-4 shrink-0 text-brand dark:text-[#f5c542]" />
                    <span>100% private — never combined with strangers</span>
                  </p>
                  <p className="flex items-center gap-2.5">
                    <Check className="size-4 shrink-0 text-brand dark:text-[#f5c542]" />
                    <span>Fully customizable hotels, dates &amp; vehicle class</span>
                  </p>
                  <p className="flex items-center gap-2.5">
                    <ShieldCheck className="size-4 shrink-0 text-brand dark:text-[#f5c542]" />
                    <span>Zero-Commission Tourist Detour Pledge</span>
                  </p>
                </div>

                <div className="flex flex-col gap-3.5 pt-1">
                  <Link
                    href={{ pathname: '/planner', query: { package: pkg.slug } }}
                    className="btn-architectural inline-flex h-11 items-center justify-center bg-brand px-5 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:bg-brand-dark"
                  >
                    Request Custom Quotation
                  </Link>
                  <a
                    href={`https://wa.me/94742056697?text=${encodeURIComponent(
                      `Hello ZEYLANRO! I would like a quote for the "${pkg.title}" (${pkg.durationDays} Days) tour package.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-architectural-whatsapp inline-flex h-11 items-center justify-center bg-[#1f7a4c] px-5 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:bg-[#19663f]"
                  >
                    Ask on WhatsApp
                  </a>
                </div>

                <p className="text-center text-[11px] text-muted-foreground">
                  Direct Colombo Travel Desk · Replies within 12 hours
                </p>
              </div>
            </div>
          </aside>
        </div>

        {/* Back Link */}
        <div className="mt-14 flex items-center justify-center sm:justify-start">
          <Link
            href="/packages"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-brand dark:hover:text-[#f29ea7]"
          >
            <Compass className="size-4" />
            Back to All Tour Packages
          </Link>
        </div>
      </div>
    </article>
  );
}
