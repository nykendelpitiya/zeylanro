import Link from 'next/link';
import type { Route } from 'next';
import {
  CATALOG_CATEGORY_LABELS,
  type CatalogCategory,
  type DestinationDto,
} from '@zeylanro/shared';
import { EditorialLinkButton } from '@/components/common/EditorialLinkButton';
import { Calendar, CheckCircle2, Clock, Sun } from '@/components/icons';
import { getDestinationImageAsset } from '@/data/destination-images';
import { CatalogImage } from './CatalogImage';

interface DestinationCardProps {
  destination: DestinationDto;
  showCategoryRibbon?: boolean;
}

export function DestinationCard({
  destination,
  showCategoryRibbon = true,
}: DestinationCardProps) {
  const categoryLabel =
    CATALOG_CATEGORY_LABELS[destination.category as CatalogCategory] ??
    destination.category;
  const href = `/destinations/${destination.slug}` as Route;
  const imageAsset = getDestinationImageAsset(
    destination.slug,
    destination.imageUrl,
    destination.name
  );
  const topHighlights = destination.highlights.slice(0, 2);

  return (
    <article className="group relative flex flex-col overflow-visible border border-border/80 bg-card shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-brand hover:shadow-[0_18px_38px_-14px_rgba(123,30,40,0.28)] dark:hover:border-[#f29ea7]">
      {/* 3D Pop-Out Wrapped Ribbon Banner (shown only on All Categories view) */}
      {showCategoryRibbon && (
        <div className="pointer-events-none absolute top-3.5 -left-2 z-20">
          <div className="relative flex items-center border-y border-[#f5c542]/75 bg-gradient-to-r from-[#5e151d] via-brand to-[#8e2330] py-1.5 pr-6 pl-4 text-white shadow-[0_8px_18px_rgba(0,0,0,0.32)] [clip-path:polygon(0_0,100%_0,calc(100%-10px)_50%,100%_100%,0_100%)]">
            <span className="font-brand text-[11px] font-bold uppercase tracking-[0.18em] text-white drop-shadow-xs sm:text-xs">
              {categoryLabel}
            </span>
          </div>
          {/* 3D Folded Under-Corner Shadow Tucked Behind Left Card Edge */}
          <span
            aria-hidden="true"
            className="block h-0 w-0 border-t-[7px] border-l-[8px] border-t-[#380a0f] border-l-transparent"
          />
        </div>
      )}

      {/* Clean Full-Bleed Image Stage */}
      <Link
        href={href}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-muted"
      >
        <CatalogImage
          src={destination.imageUrl ?? imageAsset?.src}
          fallbackSrc={imageAsset?.src}
          alt={imageAsset?.alt ?? destination.name}
          width={imageAsset?.width}
          height={imageAsset?.height}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="group-hover:scale-105"
        />
      </Link>

      {/* Modern Editorial White Body */}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        {/* Title & Summary */}
        <div>
          <h2 className="font-serif text-[22px] font-bold leading-snug tracking-tight text-foreground transition-colors group-hover:text-brand dark:group-hover:text-[#f29ea7]">
            <Link href={href}>{destination.name}</Link>
          </h2>
          <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">
            {destination.summary}
          </p>
        </div>

        {/* 3-Column Travel Facts Strip */}
        <div className="mt-5 grid grid-cols-3 divide-x divide-border/80 border-y border-border/80 bg-muted/25 py-3 text-center">
          <div className="px-1.5">
            <Clock className="mx-auto size-3.5 text-brand dark:text-[#f29ea7]" />
            <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Drive
            </span>
            <span className="mt-0.5 block truncate text-[11px] font-semibold text-foreground">
              {destination.driveFromColombo
                ?.replace(/\s+from\s+(Airport|Colombo)/i, '')
                .replace(/\s+via\s+Expressway/i, '')
                .replace(/\s+Scenic\s+Drive/i, '') ?? 'Private'}
            </span>
          </div>

          <div className="px-1.5">
            <Sun className="mx-auto size-3.5 text-brand dark:text-[#f29ea7]" />
            <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Season
            </span>
            <span className="mt-0.5 block truncate text-[11px] font-semibold text-foreground">
              {destination.bestSeason ?? 'Year-round'}
            </span>
          </div>

          <div className="px-1.5">
            <Calendar className="mx-auto size-3.5 text-brand dark:text-[#f29ea7]" />
            <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Stay
            </span>
            <span className="mt-0.5 block truncate text-[11px] font-semibold text-foreground">
              {destination.idealStay ?? '2 Nights'}
            </span>
          </div>
        </div>

        {/* Top 2 Highlights */}
        {topHighlights.length > 0 && (
          <ul className="mt-4 space-y-1.5 text-xs text-foreground/85">
            {topHighlights.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <CheckCircle2 className="size-3.5 shrink-0 text-brand dark:text-[#f5c542]" />
                <span className="line-clamp-1">{item}</span>
              </li>
            ))}
          </ul>
        )}

        {/* Centered Read More CTA */}
        <div className="mt-auto pt-5">
          <div className="flex justify-center border-t border-border/60 pt-4">
            <EditorialLinkButton href={href}>Read More</EditorialLinkButton>
          </div>
        </div>
      </div>

      {/* Unified Maroon-Gold Bottom Hover Accent Bar */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-brand via-[#f5c542] to-brand transition-transform duration-300 group-hover:scale-x-100"
      />
    </article>
  );
}
