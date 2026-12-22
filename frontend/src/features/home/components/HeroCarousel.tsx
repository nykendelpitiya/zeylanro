'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { CarouselArrowButton } from '@/components/common/CarouselArrowButton';
import { cn } from '@/lib/utils';
import type { HeroSlide } from '../config/home-data';
import { HeroEditorialCaption } from './HeroEditorialCaption';
import { HeroScrollCue } from './HeroScrollCue';
import { HeroTransitionOverlay } from './HeroTransitionOverlay';

interface HeroCarouselProps {
  slides: readonly HeroSlide[];
}

function SlideImage({
  slide,
  priority,
}: {
  slide: HeroSlide;
  priority: boolean;
}) {
  const [missing, setMissing] = useState(false);

  if (missing) {
    return (
      <div
        className={cn(
          'flex h-full w-full flex-col items-center justify-center px-6 text-center text-white',
          slide.fallbackGradient
        )}
      >
        <p className="font-serif text-2xl font-semibold tracking-wide sm:text-3xl">
          {slide.image.alt}
        </p>
        <p className="mt-2 rounded-full border border-white/25 bg-black/25 px-3.5 py-1 text-xs text-[#fce7a2]">
          Add WebP ({slide.image.width}×{slide.image.height}) at frontend/public{slide.image.src}
        </p>
      </div>
    );
  }

  return (
    <Image
      src={slide.image.src}
      alt={slide.image.alt}
      width={slide.image.width}
      height={slide.image.height}
      quality={95}
      priority={priority}
      sizes="100vw"
      className="h-full w-full object-cover object-center"
      onError={() => setMissing(true)}
    />
  );
}

// Overlay animates smoothly for ~1450ms; swap hidden base at 1480ms and remove overlay at 1580ms
const SWAP_BASE_MS = 1480;
const END_OVERLAY_MS = 1580;

/**
 * KTB / Revolution-Slider-Inspired 6-Slide WebP Hero Carousel.
 * Preloads all slides and performs double-buffered handoffs for 60fps zero-flicker transitions.
 */
export function HeroCarousel({ slides }: HeroCarouselProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [baseIndex, setBaseIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [transitionTick, setTransitionTick] = useState(0);
  const [paused, setPaused] = useState(false);
  const [dims, setDims] = useState({ width: 1440, height: 490 });

  // Preload all hero WebP images into browser cache on mount so transitions never stutter
  useEffect(() => {
    for (const slide of slides) {
      const img = new window.Image();
      img.decoding = 'async';
      img.src = slide.image.src;
    }
  }, [slides]);

  // Keep container dimensions synced for sub-pixel tile alignment
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      setDims({ width: el.clientWidth, height: el.clientHeight });
    };
    updateSize();

    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const goToSlide = useCallback(
    (nextIndex: number) => {
      if (isTransitioning || nextIndex === activeIndex) return;
      setBaseIndex(activeIndex);
      setActiveIndex(nextIndex);
      setIsTransitioning(true);
      setTransitionTick((t) => t + 1);
    },
    [isTransitioning, activeIndex]
  );

  // Two-step double-buffered handoff: swap base image first while overlay still covers it, then unmount overlay
  useEffect(() => {
    if (!isTransitioning) return;

    const swapTimer = setTimeout(() => {
      setBaseIndex(activeIndex);
    }, SWAP_BASE_MS);

    const endTimer = setTimeout(() => {
      setIsTransitioning(false);
    }, END_OVERLAY_MS);

    return () => {
      clearTimeout(swapTimer);
      clearTimeout(endTimer);
    };
  }, [isTransitioning, activeIndex, transitionTick]);

  const goNext = useCallback(() => {
    goToSlide((activeIndex + 1) % slides.length);
  }, [activeIndex, goToSlide, slides.length]);

  const goPrev = useCallback(() => {
    goToSlide((activeIndex - 1 + slides.length) % slides.length);
  }, [activeIndex, goToSlide, slides.length]);

  useEffect(() => {
    if (paused || isTransitioning || slides.length <= 1) return;
    const timer = setInterval(() => {
      goNext();
    }, 6000);
    return () => clearInterval(timer);
  }, [paused, isTransitioning, slides.length, goNext]);

  const incomingSlide = slides[activeIndex];
  if (!incomingSlide) return null;

  return (
    <section
      ref={containerRef}
      aria-label="ZEYLANRO Sri Lanka Hero Showcase"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative h-[340px] w-full overflow-hidden bg-[#140608] sm:h-[420px] md:h-[490px] lg:h-[550px]"
    >
      {/* Keep all base slides pre-rendered so switching baseIndex is instant with zero decode flash */}
      {slides.map((slide, index) => (
        <div
          key={slide.id}
          aria-hidden={index !== baseIndex}
          className={cn(
            'absolute inset-0 transition-none',
            index === baseIndex ? 'z-10 opacity-100' : 'z-0 opacity-0 pointer-events-none'
          )}
        >
          <SlideImage slide={slide} priority={index === 0} />
        </div>
      ))}

      {/* GPU-Accelerated Multi-Slot / 3D Transition Overlay */}
      {isTransitioning && (
        <HeroTransitionOverlay
          key={`transition-${incomingSlide.id}-${transitionTick}`}
          imageSrc={incomingSlide.image.src}
          effect={incomingSlide.effect}
          containerWidth={dims.width}
          containerHeight={dims.height}
        />
      )}

      {/* Editorial Hero Typography (Bottom-Left on Desktop/Tablet, Centered on Mobile) */}
      <HeroEditorialCaption />

      {/* Bespoke Rotating Compass Seal Scroll Button (Bottom-Right) */}
      <HeroScrollCue />

      {/* Left Side Hover Zone — arrow reveals smoothly only when hovering left side */}
      <div className="group/left absolute inset-y-0 left-0 z-30 flex w-24 items-center justify-start pl-3 sm:w-32 sm:pl-5">
        <CarouselArrowButton
          direction="prev"
          onClick={goPrev}
          disabled={isTransitioning}
          ariaLabel="Previous hero image"
          className="-translate-x-2 opacity-0 group-hover/left:translate-x-0 group-hover/left:opacity-100 focus-visible:translate-x-0 focus-visible:opacity-100 disabled:opacity-0"
        />
      </div>

      {/* Right Side Hover Zone — arrow reveals smoothly only when hovering right side */}
      <div className="group/right absolute inset-y-0 right-0 z-30 flex w-24 items-center justify-end pr-3 sm:w-32 sm:pr-5">
        <CarouselArrowButton
          direction="next"
          onClick={goNext}
          disabled={isTransitioning}
          ariaLabel="Next hero image"
          className="translate-x-2 opacity-0 group-hover/right:translate-x-0 group-hover/right:opacity-100 focus-visible:translate-x-0 focus-visible:opacity-100 disabled:opacity-0"
        />
      </div>
    </section>
  );
}
