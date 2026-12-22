import { AdaptiveImage } from '@/components/common/AdaptiveImage';
import { WELCOME_IMAGES } from '../data';

/**
 * Home Section 2: Editorial Welcome Section (Server Component).
 * Two tall equal-sized square images shifted left (~78% width) overlapping
 * into a bold offset deep maroon box (~24% inset from left, extending far right).
 */
export function WelcomeSection() {
  return (
    <section
      id="welcome-section"
      aria-labelledby="welcome-heading"
      className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24"
    >
      <div className="relative">
        {/* Top Layer: Two Equal-Sized Images Side-by-Side (Portrait on mobile, Square on tablet/desktop) */}
        <div className="relative z-10 grid w-[84%] grid-cols-2 gap-3 sm:w-[82%] sm:gap-5 md:w-[80%] lg:w-[78%] lg:gap-6">
          <div className="group relative aspect-[3/4] w-full overflow-hidden bg-muted shadow-lg ring-1 ring-transparent transition-all duration-500 ease-out hover:-translate-y-1.5 hover:shadow-2xl hover:ring-[#f5c542]/70 sm:aspect-square">
            <AdaptiveImage
              image={WELCOME_IMAGES.welcome1}
              sizes="(max-width: 640px) 40vw, (max-width: 1024px) 38vw, 460px"
              fallbackClassName="bg-[radial-gradient(circle_at_30%_30%,rgba(245,197,66,0.22),transparent_60%),linear-gradient(145deg,#3d1016_0%,#1c070a_100%)]"
              className="transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-brand via-[#f5c542] to-brand opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            />
          </div>

          <div className="group relative aspect-[3/4] w-full overflow-hidden bg-muted shadow-lg ring-1 ring-transparent transition-all duration-500 ease-out hover:-translate-y-1.5 hover:shadow-2xl hover:ring-[#f5c542]/70 sm:aspect-square">
            <AdaptiveImage
              image={WELCOME_IMAGES.welcome2}
              sizes="(max-width: 640px) 40vw, (max-width: 1024px) 38vw, 460px"
              fallbackClassName="bg-[radial-gradient(circle_at_70%_30%,rgba(245,197,66,0.22),transparent_60%),linear-gradient(145deg,#24352c_0%,#1c070a_100%)]"
              className="transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-brand via-[#f5c542] to-brand opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            />
          </div>
        </div>

        {/* Bottom Overlapping Deep Maroon Box: Identical asymmetric overlap on mobile, iPad & desktop */}
        <div className="relative z-0 -mt-16 ml-[16%] bg-brand px-4 pt-20 pb-8 text-center text-white shadow-md sm:-mt-32 sm:ml-[20%] sm:px-10 sm:pt-40 sm:pb-14 md:-mt-40 md:ml-[22%] md:pt-48 lg:-mt-48 lg:ml-[24%] lg:px-14 lg:pt-56 lg:pb-16">
          <div className="mx-auto max-w-2xl space-y-3 sm:space-y-4">
            <h2
              id="welcome-heading"
              className="font-serif text-xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl"
            >
              Welcome to ZEYLANRO Travels
            </h2>

            <p className="font-sans text-xs leading-relaxed text-white/90 sm:text-sm lg:text-[15px] lg:leading-relaxed">
              Discover the timeless beauty of Sri Lanka with a travel partner built on complete
              transparency, personal care, and local expertise. From ancient kingdoms and misty
              hill-country tea trails to wild national parks and golden southern beaches,
              ZEYLANRO crafts every journey around your pace—backed by verified vehicle &amp;
              luggage matching, clear online quotations, and our Zero-Commission Tourist Detour
              Pledge.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
