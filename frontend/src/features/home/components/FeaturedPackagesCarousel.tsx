'use client';

import { useRef, useState } from 'react';
import { AdaptiveImage } from '@/components/common/AdaptiveImage';
import { CarouselArrowButton } from '@/components/common/CarouselArrowButton';
import { EditorialLinkButton } from '@/components/common/EditorialLinkButton';
import { PriceDisplay } from '@/components/common/PriceDisplay';
import { Calendar, MapPin } from '@/components/icons';
import { cn } from '@/lib/utils';
import type { FeaturedPackageItem } from '../config/home-data';

interface FeaturedPackagesCarouselProps {
  packages: readonly FeaturedPackageItem[];
}

/**
 * Infinite Horizontal Sliding Tour Packages Carousel.
 * Slides smoothly left/right with no start/end restriction via a seamless triple-cloned track.
 */
export function FeaturedPackagesCarousel({
  packages,
}: FeaturedPackagesCarouselProps) {
  const total = packages.length;
  // Start at the middle clone so users can slide infinitely in both directions
  const [trackIndex, setTrackIndex] = useState(total);
  const [isTransitioning, setIsTransitioning] = useState(true);
  const touchStartXRef = useRef<number | null>(null);

  // Triple-cloned list for seamless infinite looping without bounds
  const slides = [...packages, ...packages, ...packages];

  const moveBy = (delta: number) => {
    setIsTransitioning(true);
    setTrackIndex((prev) => {
      const next = prev + delta;
      // Keep index safely inside bounds even on rapid clicks
      if (next < 1) return prev + total + delta;
      if (next > total * 2 + (total - 1)) return prev - total + delta;
      return next;
    });
  };

  const handleTransitionEnd = () => {
    // Silently recenter into the middle clone with zero visual jump
    if (trackIndex >= total * 2) {
      setIsTransitioning(false);
      setTrackIndex((prev) => prev - total);
    } else if (trackIndex < total) {
      setIsTransitioning(false);
      setTrackIndex((prev) => prev + total);
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const startX = touchStartXRef.current;
    const endX = e.changedTouches[0]?.clientX;
    touchStartXRef.current = null;
    if (startX === null || endX === undefined) return;
    const diff = startX - endX;
    if (Math.abs(diff) > 45) {
      moveBy(diff > 0 ? 1 : -1);
    }
  };

  if (total === 0) return null;

  return (
    <div>
      {/* Horizontal Sliding Viewport:
          Mobile: 1 full card centered + adjacent cards peeking on both sides (--visible: 1.48, --center-shift: 0.24)
          Tablet/Desktop: 2 -> 3 cards matching the exact card width of the main /packages page */}
      <div
        className="-mx-4 overflow-hidden py-1 [--center-shift:0.24] [--visible:1.48] sm:mx-0 sm:[--center-shift:0] sm:[--visible:2] lg:[--visible:3]"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="-mx-3.5">
          <div
            onTransitionEnd={handleTransitionEnd}
            style={
              {
                '--track-index': trackIndex,
                transform:
                  'translate3d(calc((var(--track-index) - var(--center-shift)) * -100% / var(--visible)), 0, 0)',
              } as React.CSSProperties
            }
            className={cn(
              'flex will-change-transform',
              isTransitioning
                ? 'transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]'
                : 'transition-none'
            )}
          >
            {slides.map((pkg, idx) => (
              <div
                key={`${pkg.id}-${idx}`}
                className="w-[calc(100%/var(--visible))] shrink-0 px-3.5"
              >
                <article className="group relative flex h-full flex-col overflow-hidden rounded-t-[9999px] rounded-b-xl border border-brand/25 bg-brand text-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#f5c542]/80 hover:shadow-lg">
                  {/* Full-Arch Top Photo */}
                  <div className="relative h-56 w-full overflow-hidden rounded-t-[9999px] bg-[#1a0709] sm:h-60">
                    <AdaptiveImage
                      image={pkg.image}
                      sizes="(max-width: 640px) 70vw, (max-width: 1024px) 50vw, 33vw"
                      fallbackClassName={pkg.fallbackGradient}
                      className="transition-transform duration-700 ease-out group-hover:scale-105"
                    />

                    {/* Frosted Dark Bottom Metadata Bar */}
                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-black/55 px-4 py-2 text-[11px] font-medium text-white backdrop-blur-xs">
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                        <Calendar className="size-3.5 shrink-0 text-[#f5c542]" />
                        {pkg.duration}
                      </span>
                      <span className="inline-flex items-center gap-1 whitespace-nowrap text-white/95">
                        <MapPin className="size-3.5 shrink-0 text-[#f5c542]" />
                        {pkg.stops.length} Stops
                      </span>
                    </div>
                  </div>

                  {/* Deep Maroon Theme Card Body */}
                  <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                    <div className="space-y-2.5">
                      <h3 className="font-serif text-lg font-bold leading-snug text-white transition-colors group-hover:text-[#fce7a2] sm:text-xl">
                        {pkg.title}
                      </h3>
                      <p className="text-xs leading-relaxed text-white/85 sm:text-[13px]">
                        {pkg.summary}
                      </p>
                    </div>

                    {/* Bottom Split Row: Starting From + Price (Left) & Editorial Book Now (Right) */}
                    <div className="mt-5 flex items-end justify-between gap-2 border-t border-white/15 pt-3.5">
                      <div>
                        <span className="block text-[10px] font-medium text-white/75">
                          Starting From
                        </span>
                        <div className="mt-0.5 flex items-baseline gap-1.5">
                          <PriceDisplay
                            amountUsd={pkg.startingPrice}
                            className="text-lg font-bold leading-none text-[#fce7a2]"
                          />
                          <PriceDisplay
                            amountUsd={pkg.originalPrice}
                            className="text-[11px] text-white/55 line-through"
                          />
                        </div>
                      </div>

                      <EditorialLinkButton href={pkg.href} tone="on-dark">
                        Read More
                      </EditorialLinkButton>
                    </div>
                  </div>

                  {/* Consistent Maroon-Gold Bottom Accent Line on Hover */}
                  <div
                    aria-hidden="true"
                    className="h-0.5 w-full bg-gradient-to-r from-brand via-[#f5c542] to-brand opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  />
                </article>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Prev / Next Arrow Controls (Centered on mobile, bottom-right on tablet/desktop) */}
      <div className="mt-8 flex items-center justify-center gap-3 sm:justify-end">
        <CarouselArrowButton
          direction="prev"
          onClick={() => moveBy(-1)}
          ariaLabel="Previous tour package"
        />
        <CarouselArrowButton
          direction="next"
          onClick={() => moveBy(1)}
          ariaLabel="Next tour package"
        />
      </div>
    </div>
  );
}
