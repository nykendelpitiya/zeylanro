import { PAGE_HERO_BANNERS, type PageHeroKey } from '@/data/hero-banner';
import { CatalogImage } from '@/features/catalog/components/CatalogImage';

interface PageHeroBannerProps {
  page: PageHeroKey;
  title: string;
  subtitle: string;
  hasFloatingBar?: boolean;
}

/**
 * Reusable full-bleed editorial Hero Banner for all non-Home public pages.
 * Reads image paths & dimensions from src/data/hero-banner.ts, aligns text
 * bottom-left on tablet/desktop and centered on mobile.
 */
export function PageHeroBanner({
  page,
  title,
  subtitle,
  hasFloatingBar = false,
}: PageHeroBannerProps) {
  const banner = PAGE_HERO_BANNERS[page];

  return (
    <section className="relative isolate min-h-[240px] overflow-hidden border-b border-white/10 bg-[#140608] text-white sm:min-h-[280px] lg:min-h-[310px]">
      <CatalogImage
        src={banner.src}
        alt={banner.alt}
        width={banner.width}
        height={banner.height}
        sizes="100vw"
        priority
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/75 via-black/35 to-transparent sm:bg-gradient-to-tr sm:from-black/75 sm:via-black/25 sm:to-transparent"
      />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20">
        <div
          className={`flex w-full flex-col items-center px-5 text-center sm:items-start sm:px-8 sm:text-left lg:px-12 ${
            hasFloatingBar ? 'pb-14 sm:pb-16 lg:pb-16' : 'pb-8 sm:pb-9 lg:pb-11'
          }`}
        >
          <h1 className="drop-shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
            <span className="block font-serif text-2xl font-bold leading-[1.08] tracking-tight text-white sm:whitespace-nowrap sm:text-4xl md:text-5xl lg:text-[50px]">
              {title}
            </span>
          </h1>

          <p className="mt-2.5 max-w-xs text-xs font-medium leading-relaxed text-white/95 drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] sm:mt-3 sm:max-w-xl sm:text-sm lg:text-[15px]">
            {subtitle}
          </p>
        </div>
      </div>
    </section>
  );
}
