import { AdaptiveImage } from '@/components/common/AdaptiveImage';
import { EditorialLinkButton } from '@/components/common/EditorialLinkButton';
import { FEATURED_PACKAGES } from '../config/home-data';
import { PACKAGES_BG_IMAGE } from '../data';
import { FeaturedPackagesCarousel } from './FeaturedPackagesCarousel';

/**
 * Home Section 5: Featured Tour Packages (Server Component).
 * Lightly-blurred full-bleed background image (frontend/public/images/packages-bg.webp)
 * with arched-dome package browser and bottom-right arrow navigation.
 */
export function FeaturedPackagesSection() {
  return (
    <section className="relative isolate overflow-hidden border-y border-white/10 bg-[#140608] py-20 text-white">
      {/* Full-Bleed Background Image (frontend/public/images/packages-bg.webp) */}
      <AdaptiveImage
        image={PACKAGES_BG_IMAGE}
        sizes="100vw"
        fallbackClassName="bg-[radial-gradient(ellipse_at_top,rgba(123,30,40,0.5),transparent_60%),linear-gradient(160deg,#1f080c_0%,#110507_100%)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/15 to-black/35"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:items-end sm:text-left">
          <div className="drop-shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#fce7a2]">
              Signature Itineraries
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Featured Tour Packages
            </h2>
          </div>
          <EditorialLinkButton href="/packages" tone="on-dark">
            Explore all packages
          </EditorialLinkButton>
        </div>

        <FeaturedPackagesCarousel packages={FEATURED_PACKAGES} />
      </div>
    </section>
  );
}
