import Link from 'next/link';
import type { Route } from 'next';
import type { TourPackageDto } from '@zeylanro/shared';
import { EditorialLinkButton } from '@/components/common/EditorialLinkButton';
import { PriceDisplay } from '@/components/common/PriceDisplay';
import { Calendar, ChevronRight, MapPin } from '@/components/icons';
import { getTourPackageImageAsset } from '@/data';
import { CatalogImage } from './CatalogImage';

interface PackageCardProps {
  pkg: TourPackageDto;
  showCategoryRibbon?: boolean;
}

/**
 * Signature ZEYLANRO Arched-Dome Deep-Maroon Tour Package Card.
 * Matches the Home Featured Tour Packages aesthetic across /packages and /destinations/[slug].
 */
export function PackageCard({ pkg }: PackageCardProps) {
  const href = `/packages/${pkg.slug}` as Route;
  const localImg = getTourPackageImageAsset(pkg.slug);
  const resolvedSrc = pkg.coverImageUrl?.startsWith('/images/uploads/')
    ? pkg.coverImageUrl
    : (localImg?.src ?? pkg.coverImageUrl);

  const uniqueStops = Array.from(new Set(pkg.stops.map((s) => s.destinationName)));
  const visibleStops = uniqueStops.slice(0, 4);
  const stopCount = uniqueStops.length > 0 ? uniqueStops.length : pkg.stops.length;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-t-[9999px] rounded-b-xl border border-brand/25 bg-brand text-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#f5c542]/80 hover:shadow-[0_20px_42px_-16px_rgba(123,30,40,0.45)]">
      {/* Full-Arch Top Photo Stage */}
      <Link
        href={href}
        className="relative block h-56 w-full overflow-hidden rounded-t-[9999px] bg-[#1a0709] sm:h-60"
      >
        <CatalogImage
          src={resolvedSrc}
          alt={localImg?.alt ?? pkg.title}
          width={localImg?.width ?? 900}
          height={localImg?.height ?? 600}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="transition-transform duration-700 ease-out group-hover:scale-105"
        />

        {/* Frosted Dark Bottom Metadata Bar */}
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-black/55 px-4 py-2 text-[11px] font-medium text-white backdrop-blur-xs">
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <Calendar className="size-3.5 shrink-0 text-[#f5c542]" />
            {pkg.durationDays} Days / {pkg.durationNights} Nights
          </span>
          <span className="inline-flex items-center gap-1 whitespace-nowrap text-white/95">
            <MapPin className="size-3.5 shrink-0 text-[#f5c542]" />
            {stopCount > 0 ? `${stopCount} Stops` : 'Private Tour'}
          </span>
        </div>
      </Link>

      {/* Deep Maroon Theme Card Body */}
      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div className="space-y-2.5">
          <h2 className="font-serif text-lg font-bold leading-snug text-white transition-colors group-hover:text-[#fce7a2] sm:text-xl">
            <Link href={href}>{pkg.title}</Link>
          </h2>

          {visibleStops.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-1 gap-y-1 border-l-2 border-[#f5c542]/75 bg-black/15 px-2.5 py-1.5 text-[11px] font-medium tracking-wide text-[#fce7a2]/95">
              {visibleStops.map((stop, index) => (
                <span key={stop} className="inline-flex items-center gap-1">
                  <span>{stop}</span>
                  {index < visibleStops.length - 1 && (
                    <ChevronRight className="size-3 shrink-0 text-[#f5c542]/65" />
                  )}
                </span>
              ))}
            </div>
          )}

          <p className="line-clamp-3 text-xs leading-relaxed text-white/85 sm:text-[13px]">
            {pkg.summary}
          </p>
        </div>

        {/* Bottom Split Row: Starting From + Price (Left) & Explore Package (Right) */}
        <div className="mt-5 flex items-end justify-between gap-3 border-t border-white/15 pt-4">
          <div>
            <span className="block text-[10px] font-medium uppercase tracking-[0.14em] text-white/75">
              Starting From
            </span>
            <div className="mt-0.5 flex items-baseline gap-2">
              <PriceDisplay
                amountUsd={pkg.startingPrice}
                className="text-xl font-bold leading-none text-[#fce7a2]"
              />
              {pkg.originalPrice && pkg.originalPrice > pkg.startingPrice && (
                <PriceDisplay
                  amountUsd={pkg.originalPrice}
                  className="text-xs text-white/55 line-through"
                />
              )}
            </div>
          </div>

          <EditorialLinkButton href={href} tone="on-dark">
            Explore Package
          </EditorialLinkButton>
        </div>
      </div>

      {/* Consistent Maroon-Gold Bottom Accent Line on Hover */}
      <div
        aria-hidden="true"
        className="h-0.5 w-full bg-gradient-to-r from-brand via-[#f5c542] to-brand opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />
    </article>
  );
}
