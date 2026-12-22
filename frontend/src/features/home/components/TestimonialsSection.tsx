import { AdaptiveImage } from '@/components/common/AdaptiveImage';
import { HOME_TESTIMONIALS } from '../config/home-data';
import { TESTIMONIAL_IMAGES } from '../data';
import { TestimonialsShowcase } from './TestimonialsShowcase';

/**
 * Home Section 7: Editorial Guest Reviews & Overlapping Traveler Collage (Server Component).
 * Original ZEYLANRO layout: interactive editorial review story on the left paired with
 * a 3-photo asymmetric overlapping memory collage (1 large backdrop + 2 framed foreground snapshots) on the right.
 */
export function TestimonialsSection() {
  return (
    <section
      aria-labelledby="testimonials-heading"
      className="overflow-x-clip border-y border-brand/15 bg-[#F0E4DF] py-20 dark:border-white/10 dark:bg-[#221518]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-x-12 lg:gap-y-8">
          {/* 1. Section Heading (Always top on mobile, top-left on desktop) */}
          <div className="text-center lg:col-span-5 lg:col-start-1 lg:row-start-1 lg:self-end lg:text-left">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand dark:text-[#f29ea7]">
              Verified Traveler Stories
            </p>
            <h2
              id="testimonials-heading"
              className="mt-2 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
            >
              Memories Crafted Across Sri Lanka
            </h2>
          </div>

          {/* 2. Original 3-Photo Overlapping Traveler Collage (Above review card on mobile, right 7 cols on desktop) */}
          <div className="relative lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1 lg:self-center">
            {/* Subtle Architectural Offset Accent Frame behind Top-Right */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-3 right-0 hidden h-[68%] w-[78%] border border-brand/25 sm:block"
            />

            {/* Large Hero Traveler Photo (Shifted Right) */}
            <div className="group relative ml-auto w-[92%] overflow-hidden bg-muted shadow-md sm:w-[86%]">
              <div className="relative aspect-[16/11] w-full">
                <AdaptiveImage
                  image={TESTIMONIAL_IMAGES.main}
                  sizes="(max-width: 1024px) 92vw, 50vw"
                  fallbackClassName="bg-[radial-gradient(circle_at_75%_25%,rgba(245,197,66,0.28),transparent_55%),linear-gradient(155deg,#6e1b24_0%,#1b070a_100%)]"
                  className="transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-brand via-[#f5c542] to-brand opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                />
              </div>
            </div>

            {/* Two Staggered Overlapping Foreground Memory Photos */}
            <div className="relative z-10 -mt-12 grid grid-cols-12 items-start gap-3 pr-2 sm:-mt-20 sm:gap-5 sm:pr-6">
              {/* Foreground Snapshot 1 (Bottom-Left, Taller Portrait) */}
              <div className="group col-span-5 bg-background p-1.5 shadow-lg transition-all duration-300 hover:-translate-y-1 sm:p-2">
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-muted">
                  <AdaptiveImage
                    image={TESTIMONIAL_IMAGES.memory1}
                    sizes="(max-width: 640px) 42vw, 240px"
                    fallbackClassName="bg-[linear-gradient(155deg,#21382c_0%,#160709_100%)]"
                    className="transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-brand via-[#f5c542] to-brand opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  />
                </div>
              </div>

              {/* Foreground Snapshot 2 (Bottom-Center/Right, Stepped Down Slightly for Rhythm) */}
              <div className="group col-span-7 mt-5 bg-background p-1.5 shadow-lg transition-all duration-300 hover:-translate-y-1 sm:mt-8 sm:p-2">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
                  <AdaptiveImage
                    image={TESTIMONIAL_IMAGES.memory2}
                    sizes="(max-width: 640px) 56vw, 340px"
                    fallbackClassName="bg-[linear-gradient(155deg,#4f2a13_0%,#19070a_100%)]"
                    className="transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-brand via-[#f5c542] to-brand opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 3. Interactive Review Slider (Below overlapping images on mobile, bottom-left on desktop) */}
          <div className="lg:col-span-5 lg:col-start-1 lg:row-start-2 lg:self-start">
            <TestimonialsShowcase reviews={HOME_TESTIMONIALS} />
          </div>
        </div>
      </div>
    </section>
  );
}
