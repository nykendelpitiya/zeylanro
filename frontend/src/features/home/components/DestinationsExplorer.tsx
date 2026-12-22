'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import type { Route } from 'next';
import { AdaptiveImage } from '@/components/common/AdaptiveImage';
import { EditorialLinkButton } from '@/components/common/EditorialLinkButton';
import { Calendar, CheckCircle2, Clock } from '@/components/icons';
import { cn } from '@/lib/utils';
import type { ImageAsset } from '@/types';
import type { DestinationHighlight } from '../config/home-data';

const PAGE_TURN_DURATION_MS = 720;

interface DestinationsExplorerProps {
  destinations: readonly DestinationHighlight[];
  mapImage: ImageAsset;
}

interface DestinationPageCardProps {
  destination: DestinationHighlight;
  index: number;
  total: number;
  className?: string;
}

/**
 * Single sharp-rectangular atlas page for a Sri Lanka destination.
 */
function DestinationPageCard({
  destination,
  index,
  total,
  className,
}: DestinationPageCardProps) {
  const href = `/destinations?q=${encodeURIComponent(destination.slug)}` as Route;

  return (
    <div
      className={cn(
        'group relative grid h-full grid-cols-1 overflow-hidden border border-border bg-card shadow-xs transition-all duration-300 hover:border-brand/55 hover:shadow-md sm:grid-cols-12',
        className
      )}
    >
      {/* Left Photo */}
      <div className="relative min-h-[220px] sm:col-span-5 sm:min-h-[300px]">
        <AdaptiveImage
          image={destination.image}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 45vw, 300px"
          fallbackClassName={destination.fallbackGradient}
        />
      </div>

      {/* Right Editorial Info */}
      <div className="flex flex-col justify-between p-5 sm:col-span-7 sm:p-6">
        <div className="space-y-3.5">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-serif text-2xl font-bold tracking-tight text-foreground transition-colors group-hover:text-brand dark:group-hover:text-[#f29ea7]">
              {destination.name}
            </h3>
            <span className="shrink-0 pt-1 font-brand text-xs font-bold text-muted-foreground">
              0{index + 1} / 0{total}
            </span>
          </div>

          <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
            {destination.summary}
          </p>

          {/* Quick Travel Facts Grid */}
          <div className="grid grid-cols-3 gap-2 border-y border-border py-3 text-[11px]">
            <div>
              <span className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-muted-foreground">
                <Clock className="size-3 text-brand dark:text-[#f29ea7]" />
                Drive
              </span>
              <span className="mt-0.5 block font-semibold text-foreground">
                {destination.driveFromColombo}
              </span>
            </div>
            <div className="border-l border-border pl-2.5">
              <span className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-muted-foreground">
                <Calendar className="size-3 text-brand dark:text-[#f29ea7]" />
                Best Time
              </span>
              <span className="mt-0.5 block font-semibold text-foreground">
                {destination.bestSeason}
              </span>
            </div>
            <div className="border-l border-border pl-2.5">
              <span className="block text-[10px] uppercase tracking-wider text-muted-foreground">
                Ideal Stay
              </span>
              <span className="mt-0.5 block font-semibold text-foreground">
                {destination.idealStay}
              </span>
            </div>
          </div>

          {/* Signature Experiences List */}
          <div className="space-y-2 pt-0.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Top Highlights
            </p>
            <ul className="space-y-1.5 text-xs text-foreground/90">
              {destination.highlights.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <CheckCircle2 className="size-3.5 shrink-0 text-brand dark:text-[#f5c542]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-5 flex justify-center border-t border-border pt-4">
          <EditorialLinkButton href={href}>Read more</EditorialLinkButton>
        </div>
      </div>

      {/* Consistent Maroon-Gold Bottom Accent Line on Hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-brand via-[#f5c542] to-brand opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />
    </div>
  );
}

/**
 * Interactive Sri Lanka Island Atlas & Sharp Rectangular Spotlight.
 * Visitors click pins directly on the Sri Lanka map or pick a destination tab to flip pages.
 */
export function DestinationsExplorer({
  destinations,
  mapImage,
}: DestinationsExplorerProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [leavingState, setLeavingState] = useState<{
    index: number;
    direction: 'next' | 'prev';
    turnId: number;
  } | null>(null);
  const [mapError, setMapError] = useState(false);
  const turnTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (turnTimerRef.current) {
        clearTimeout(turnTimerRef.current);
      }
    };
  }, []);

  const handleSelectDestination = (nextIndex: number) => {
    if (nextIndex === activeIndex) return;

    const direction: 'next' | 'prev' = nextIndex > activeIndex ? 'next' : 'prev';

    if (turnTimerRef.current) {
      clearTimeout(turnTimerRef.current);
    }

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

  const active = destinations[activeIndex] ?? destinations[0];
  if (!active) return null;

  const leaving = leavingState !== null ? destinations[leavingState.index] : undefined;

  return (
    <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-8">
      {/* Left 6 Cols: Larger Borderless Sri Lanka Map aligned to exact same height as right panel */}
      <div className="relative flex min-h-[460px] items-center justify-center overflow-visible sm:min-h-[520px] lg:col-span-6 lg:h-[540px] lg:min-h-0">
        {/* Soft Indian Ocean Watercolor Sea Halo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_68%_78%_at_50%_52%,rgba(116,196,219,0.36)_0%,rgba(156,216,232,0.22)_38%,rgba(196,234,242,0.09)_62%,transparent_80%)] dark:bg-[radial-gradient(ellipse_66%_76%_at_50%_52%,rgba(45,155,184,0.34)_0%,rgba(24,104,128,0.20)_42%,rgba(14,62,78,0.08)_64%,transparent_80%)]"
        />

        {/* Subtle Cartographic Sea Contour / Coastal Wave Rings */}
        <svg
          aria-hidden="true"
          viewBox="0 0 400 520"
          fill="none"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-55 dark:opacity-45"
        >
          <ellipse
            cx="200"
            cy="270"
            rx="128"
            ry="198"
            stroke="#59adc6"
            strokeWidth="0.9"
            strokeDasharray="4 6"
          />
          <ellipse
            cx="200"
            cy="270"
            rx="154"
            ry="224"
            stroke="#7ec2d6"
            strokeWidth="0.7"
            strokeOpacity="0.65"
          />
          <ellipse
            cx="200"
            cy="270"
            rx="178"
            ry="246"
            stroke="#9cd2e2"
            strokeWidth="0.6"
            strokeOpacity="0.4"
            strokeDasharray="2 8"
          />
        </svg>

        <div className="relative aspect-[3/4] w-full max-w-[440px] sm:max-w-[480px] lg:h-full lg:w-auto lg:max-w-none">
          {!mapError ? (
            <Image
              src={mapImage.src}
              alt={mapImage.alt}
              width={mapImage.width}
              height={mapImage.height}
              quality={90}
              sizes="(max-width: 1024px) 480px, 540px"
              className="h-full w-full scale-[1.16] object-contain dark:brightness-95 dark:contrast-[1.04]"
              onError={() => setMapError(true)}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
              Sri Lanka Map
            </div>
          )}

          {/* Interactive Geographic Destination Pins */}
          {destinations.map((dest, index) => {
            const isSelected = index === activeIndex;
            return (
              <button
                key={dest.slug}
                type="button"
                onClick={() => handleSelectDestination(index)}
                aria-label={`Explore ${dest.name}`}
                aria-pressed={isSelected}
                style={{
                  left: `${dest.mapPin.x}%`,
                  top: `${dest.mapPin.y}%`,
                }}
                className="group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer outline-none"
              >
                {/* Pulsing ring for active destination */}
                {isSelected && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 -m-2 animate-ping rounded-full bg-brand/40"
                  />
                )}

                <span
                  className={cn(
                    'relative flex items-center gap-1.5 border px-2 py-0.5 text-[10px] font-semibold tracking-wide whitespace-nowrap shadow-sm transition-all duration-200',
                    isSelected
                      ? 'z-20 scale-105 border-[#f5c542] bg-brand text-white'
                      : 'z-10 border-border bg-background/95 text-foreground hover:border-brand hover:text-brand dark:hover:text-[#f29ea7]'
                  )}
                >
                  <span
                    className={cn(
                      'size-1.5 rounded-full',
                      isSelected ? 'bg-[#f5c542]' : 'bg-brand dark:bg-[#f29ea7]'
                    )}
                  />
                  {dest.shortName}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right 6 Cols: More Compact Spotlight Card + Selector Bar aligned to exact same height */}
      <div className="flex flex-col justify-between gap-4 lg:col-span-6 lg:h-[540px]">
        {/* 3D Atlas Page-Turn Stage */}
        <div className="relative flex-1 [perspective:1800px]">
          {/* Underlying Incoming Page */}
          <div
            key={`active-${active.slug}`}
            className={cn('h-full', leavingState && 'animate-atlas-reveal')}
          >
            <DestinationPageCard
              destination={active}
              index={activeIndex}
              total={destinations.length}
            />
          </div>

          {/* Turning Outgoing Page Overlay */}
          {leaving && leavingState && (
            <div
              key={`leaving-${leaving.slug}-${leavingState.turnId}`}
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute inset-0 z-20 [transform-style:preserve-3d]',
                leavingState.direction === 'next'
                  ? 'animate-atlas-turn-next'
                  : 'animate-atlas-turn-prev'
              )}
            >
              <DestinationPageCard
                destination={leaving}
                index={leavingState.index}
                total={destinations.length}
              />
              {/* Soft Paper Fold Shadow */}
              <div
                className={cn(
                  'animate-atlas-fold-shadow pointer-events-none absolute inset-0',
                  leavingState.direction === 'next'
                    ? 'bg-gradient-to-r from-black/35 via-black/10 to-transparent'
                    : 'bg-gradient-to-l from-black/35 via-black/10 to-transparent'
                )}
              />
            </div>
          )}
        </div>

        {/* Bottom 5-Destination Selector Bar (Horizontal swipe row on mobile, 5-col grid on tablet/desktop) */}
        <div
          role="tablist"
          aria-label="Select Sri Lanka destination"
          className="flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-5 sm:overflow-visible sm:pb-0"
        >
          {destinations.map((dest, index) => {
            const isSelected = index === activeIndex;
            return (
              <button
                key={dest.slug}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelectDestination(index)}
                className={cn(
                  'group relative flex min-w-[104px] shrink-0 snap-start cursor-pointer flex-col items-start border px-3.5 py-3 text-left transition-all duration-200 sm:min-w-0',
                  isSelected
                    ? 'border-brand bg-brand text-white shadow-xs'
                    : 'border-border bg-card text-foreground hover:border-brand/50 hover:bg-muted/50'
                )}
              >
                <span
                  className={cn(
                    'font-brand text-[10px] font-bold tracking-widest',
                    isSelected ? 'text-[#fce7a2]' : 'text-muted-foreground'
                  )}
                >
                  0{index + 1}
                </span>
                <span className="mt-0.5 text-xs font-semibold tracking-wide">
                  {dest.shortName}
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute inset-x-0 bottom-0 h-0.5 transition-all duration-200',
                    isSelected ? 'bg-[#f5c542]' : 'bg-transparent group-hover:bg-brand/40'
                  )}
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
