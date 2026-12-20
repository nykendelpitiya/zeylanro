import Link from 'next/link';
import { BrandLogoSlot } from './BrandLogoSlot';

/**
 * Tier 2: Centered crisp white/dark brand band with PNG logo, Cinzel title, and tagline.
 */
export function BrandHeaderBand() {
  return (
    <div className="border-b border-border bg-background transition-colors">
      <div className="mx-auto flex max-w-7xl items-center justify-center px-3 py-3 sm:px-6 sm:py-3.5 lg:px-8">
        <Link href="/" className="flex items-center gap-2 sm:gap-2.5 group">
          <BrandLogoSlot />
          <div className="leading-tight">
            <span className="block font-brand text-base font-bold tracking-[0.1em] text-brand uppercase whitespace-nowrap sm:text-3xl sm:tracking-[0.12em] dark:text-[#f29ea7]">
              ZEYLANRO TRAVELS
            </span>
            <span className="mt-0.5 block text-[8.5px] font-medium tracking-[0.11em] text-muted-foreground uppercase whitespace-nowrap sm:text-xs sm:tracking-[0.18em]">
              Bespoke Journeys Across Sri Lanka
            </span>
          </div>
        </Link>
      </div>
    </div>
  );
}
