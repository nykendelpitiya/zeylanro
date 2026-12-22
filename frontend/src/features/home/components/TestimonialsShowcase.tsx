'use client';

import { useEffect, useRef, useState } from 'react';
import { CarouselArrowButton } from '@/components/common/CarouselArrowButton';
import { Quote, Star } from '@/components/icons';
import { cn } from '@/lib/utils';
import type { TestimonialItem } from '../config/home-data';

const PAGE_TURN_DURATION_MS = 720;

interface TestimonialsShowcaseProps {
  reviews: readonly TestimonialItem[];
}

function ReviewPageSheet({ review }: { review: TestimonialItem }) {
  return (
    <div className="flex h-full flex-col justify-between border border-border/80 bg-card p-6 shadow-xs sm:p-7">
      <div className="space-y-5">
        {/* Top Row: Quote Mark + 5-Star Rating */}
        <div className="flex items-center justify-between gap-4">
          <Quote className="size-8 text-brand/35 dark:text-[#f5c542]/40" />
          <div
            className="flex items-center gap-1"
            aria-label={`${review.rating} out of 5 stars`}
          >
            {Array.from({ length: review.rating }).map((_, idx) => (
              <Star
                key={idx}
                className="size-3.5 fill-[#e5a928] text-[#e5a928]"
              />
            ))}
          </div>
        </div>

        {/* Editorial Pull-Quote with Maroon Left Rule */}
        <blockquote className="border-l-2 border-brand pl-5 font-serif text-lg leading-relaxed text-foreground sm:text-xl lg:text-[21px] lg:leading-relaxed">
          &ldquo;{review.quote}&rdquo;
        </blockquote>
      </div>

      {/* Guest Attribution (Slash separator, no dots) */}
      <div className="mt-6 space-y-1 border-t border-border/70 pt-4 text-center sm:text-left">
        <p className="text-sm font-bold tracking-wide text-foreground">
          {review.name}
        </p>
        <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground sm:justify-start">
          <span className="font-semibold text-brand dark:text-[#f29ea7]">
            {review.origin}
          </span>
          <span aria-hidden="true" className="text-muted-foreground/45">
            /
          </span>
          <span>{review.tripTitle}</span>
        </p>
      </div>
    </div>
  );
}

/**
 * Interactive Guest Testimonial Slider (Client Leaf).
 * Uses the same smooth 3D book page-turning animation as the Popular Destinations atlas.
 */
export function TestimonialsShowcase({ reviews }: TestimonialsShowcaseProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [leavingState, setLeavingState] = useState<{
    index: number;
    direction: 'next' | 'prev';
    turnId: number;
  } | null>(null);
  const turnTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const total = reviews.length;

  useEffect(() => {
    return () => {
      if (turnTimerRef.current) clearTimeout(turnTimerRef.current);
    };
  }, []);

  const active = reviews[activeIndex] ?? reviews[0];
  if (!active) return null;

  const leaving =
    leavingState !== null ? reviews[leavingState.index] : undefined;

  const navigate = (direction: 'next' | 'prev') => {
    if (total <= 1) return;
    const nextIndex =
      direction === 'next'
        ? (activeIndex + 1) % total
        : (activeIndex - 1 + total) % total;

    if (turnTimerRef.current) clearTimeout(turnTimerRef.current);

    setLeavingState({
      index: activeIndex,
      direction,
      turnId: Date.now(),
    });
    setActiveIndex(nextIndex);

    turnTimerRef.current = setTimeout(() => {
      setLeavingState(null);
    }, PAGE_TURN_DURATION_MS);
  };

  return (
    <div className="flex flex-col justify-between">
      {/* 3D Page-Turn Stage */}
      <div className="relative grid min-h-[295px] [perspective:1800px] sm:min-h-[310px]">
        {/* Underlying Incoming Review Page */}
        <div
          key={`active-${active.id}`}
          className={cn(
            'col-start-1 row-start-1 h-full',
            leavingState && 'animate-atlas-reveal'
          )}
        >
          <ReviewPageSheet review={active} />
        </div>

        {/* Turning Outgoing Review Page Overlay */}
        {leaving && leavingState && (
          <div
            key={`leaving-${leaving.id}-${leavingState.turnId}`}
            aria-hidden="true"
            className={cn(
              'pointer-events-none col-start-1 row-start-1 h-full z-20 [transform-style:preserve-3d]',
              leavingState.direction === 'next'
                ? 'animate-atlas-turn-next'
                : 'animate-atlas-turn-prev'
            )}
          >
            <ReviewPageSheet review={leaving} />
            {/* Soft Paper Fold Shadow */}
            <div
              className={cn(
                'animate-atlas-fold-shadow pointer-events-none absolute inset-0',
                leavingState.direction === 'next'
                  ? 'bg-gradient-to-r from-black/30 via-black/10 to-transparent'
                  : 'bg-gradient-to-l from-black/30 via-black/10 to-transparent'
              )}
            />
          </div>
        )}
      </div>

      {/* Unified Arrow Controls (Centered on mobile/iPad, right-aligned on desktop) */}
      <div className="mt-6 flex items-center justify-center gap-2.5 pt-2 lg:justify-end">
        <CarouselArrowButton
          direction="prev"
          onClick={() => navigate('prev')}
          ariaLabel="Previous guest review"
          className="border border-border"
        />
        <CarouselArrowButton
          direction="next"
          onClick={() => navigate('next')}
          ariaLabel="Next guest review"
          className="border border-border"
        />
      </div>
    </div>
  );
}
