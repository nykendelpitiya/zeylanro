'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { Route } from 'next';
import { AdaptiveImage } from '@/components/common/AdaptiveImage';
import { CarouselArrowButton } from '@/components/common/CarouselArrowButton';
import { EditorialLinkButton } from '@/components/common/EditorialLinkButton';
import { Calendar, CheckCircle2, Clock } from '@/components/icons';
import { cn } from '@/lib/utils';
import type { DestinationHighlight } from '../config/home-data';

const PAGE_TURN_DURATION_MS = 720;

interface DestinationsExplorerProps {
  destinations: readonly DestinationHighlight[];
}

interface PhotoPrintFrameProps {
  dest: DestinationHighlight;
  index: number;
  total: number;
  isFront?: boolean;
  tapeTiltClass?: string;
}

function PhotoPrintFrame({
  dest,
  index,
  total,
  isFront = false,
  tapeTiltClass,
}: PhotoPrintFrameProps) {
  return (
    <div
      className={cn(
        'relative h-full w-full select-none border bg-white p-2.5 pb-10 shadow-[0_18px_42px_-16px_rgba(24,10,12,0.34)] transition-colors duration-300 dark:bg-[#1e1517] dark:shadow-[0_22px_48px_-14px_rgba(0,0,0,0.75)]',
        isFront
          ? 'border-border/90 hover:border-brand/70 dark:hover:border-[#f5c542]/60'
          : 'border-border/75'
      )}
    >
      {/* Archival Masking Tape Accent */}
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute -top-2.5 left-1/2 z-40 h-5 w-16 -translate-x-1/2 border border-[#d6c7a8]/65 bg-[#f3ead6]/90 shadow-xs backdrop-blur-[1px] dark:border-[#f5c542]/25 dark:bg-[#3a2a24]/90',
          tapeTiltClass
        )}
      />

      {/* Clean Full-Bleed Photography (No Text Overlay) */}
      <div className="relative h-full w-full overflow-hidden bg-muted">
        <AdaptiveImage
          image={dest.image}
          sizes="(max-width: 640px) 245px, 310px"
          fallbackClassName={dest.fallbackGradient}
          className={cn(
            'transition-transform duration-700',
            isFront && 'hover:scale-105'
          )}
        />
      </div>

      {/* Archival Print Caption Footer */}
      <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-between text-[11px]">
        <span className="font-serif font-semibold tracking-tight text-foreground">
          {dest.shortName}
        </span>
        <span className="font-brand text-[10px] font-bold tracking-[0.18em] text-muted-foreground">
          0{index + 1} / 0{total}
        </span>
      </div>
    </div>
  );
}

interface DestinationEditorialCardProps {
  destination: DestinationHighlight;
  index: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
}

function DestinationEditorialCard({
  destination,
  index,
  total,
  onPrev,
  onNext,
}: DestinationEditorialCardProps) {
  const detailHref = `/destinations/${destination.slug}` as Route;

  return (
    <div className="group relative flex h-full flex-col justify-between border border-border bg-card p-6 shadow-xs transition-all duration-300 hover:border-brand/60 hover:shadow-[0_18px_38px_-14px_rgba(123,30,40,0.24)] sm:p-8 dark:hover:border-[#f29ea7]">
      <div>
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-serif text-2xl font-bold tracking-tight text-foreground transition-colors group-hover:text-brand sm:text-3xl dark:group-hover:text-[#f29ea7]">
            <Link href={detailHref}>{destination.name}</Link>
          </h3>
          <span className="shrink-0 pt-1.5 font-brand text-xs font-bold tracking-[0.16em] text-muted-foreground">
            0{index + 1} / 0{total}
          </span>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {destination.summary}
        </p>

        {/* Quick Travel Facts */}
        <div className="mt-6 grid grid-cols-3 gap-3 border-y border-border py-4 text-xs">
          <div>
            <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              <Clock className="size-3 text-brand dark:text-[#f29ea7]" />
              Drive
            </span>
            <span className="mt-1 block font-semibold text-foreground">
              {destination.driveFromColombo}
            </span>
          </div>
          <div className="border-l border-border pl-3">
            <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              <Calendar className="size-3 text-brand dark:text-[#f29ea7]" />
              Best Time
            </span>
            <span className="mt-1 block font-semibold text-foreground">
              {destination.bestSeason}
            </span>
          </div>
          <div className="border-l border-border pl-3">
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Ideal Stay
            </span>
            <span className="mt-1 block font-semibold text-foreground">
              {destination.idealStay}
            </span>
          </div>
        </div>

        {/* Signature Experiences */}
        <div className="mt-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Top Highlights
          </p>
          <ul className="mt-3 space-y-2 text-xs text-foreground/90 sm:text-sm">
            {destination.highlights.map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <CheckCircle2 className="size-4 shrink-0 text-brand dark:text-[#f5c542]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Bottom Actions: Read More + Signature Arrows */}
      <div className="mt-7 flex flex-col items-center justify-between gap-4 border-t border-border pt-5 sm:flex-row">
        <EditorialLinkButton href={detailHref}>Read more</EditorialLinkButton>

        <div className="flex items-center gap-2.5">
          <CarouselArrowButton
            direction="prev"
            onClick={onPrev}
            ariaLabel="Previous destination"
          />
          <CarouselArrowButton
            direction="next"
            onClick={onNext}
            ariaLabel="Next destination"
          />
        </div>
      </div>

      {/* Unified Maroon-Gold Bottom Accent Line on Hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-brand via-[#f5c542] to-brand transition-transform duration-300 group-hover:scale-x-100"
      />
    </div>
  );
}

/**
 * Interactive Scattered Photo Prints Deck with 3D Book Page-Turn Transitions.
 * Displays naturally scattered destination prints on the left and a page-turning
 * editorial spotlight card on the right.
 */
export function DestinationsExplorer({ destinations }: DestinationsExplorerProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [leavingState, setLeavingState] = useState<{
    index: number;
    direction: 'next' | 'prev';
    turnId: number;
  } | null>(null);
  const turnTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const turnCounterRef = useRef(0);

  const total = destinations.length;

  useEffect(() => {
    return () => {
      if (turnTimerRef.current) {
        clearTimeout(turnTimerRef.current);
      }
    };
  }, []);

  const navigateTo = (nextIndex: number, forcedDirection?: 'next' | 'prev') => {
    if (nextIndex === activeIndex || total === 0) return;

    const direction: 'next' | 'prev' =
      forcedDirection ?? (nextIndex > activeIndex ? 'next' : 'prev');

    if (turnTimerRef.current) {
      clearTimeout(turnTimerRef.current);
    }

    turnCounterRef.current += 1;
    setLeavingState({
      index: activeIndex,
      direction,
      turnId: turnCounterRef.current,
    });
    setActiveIndex(nextIndex);

    turnTimerRef.current = setTimeout(() => {
      setLeavingState(null);
    }, PAGE_TURN_DURATION_MS);
  };

  const active = destinations[activeIndex] ?? destinations[0];
  if (!active || total === 0) return null;

  const leaving =
    leavingState !== null ? destinations[leavingState.index] : undefined;

  const nextIndex = (activeIndex + 1) % total;
  const thirdIndex = (activeIndex + 2) % total;
  const prevIndex = (activeIndex - 1 + total) % total;

  const handlePrev = () => navigateTo(prevIndex, 'prev');
  const handleNext = () => navigateTo(nextIndex, 'next');

  const scatteredCards = [
    {
      dest: destinations[thirdIndex] ?? active,
      idx: thirdIndex,
      direction: 'next' as const,
      positionClass:
        'z-10 -translate-x-14 -translate-y-10 -rotate-[14deg] scale-[0.78] opacity-80 hover:-translate-x-16 hover:-translate-y-12 hover:opacity-95 sm:-translate-x-24 sm:-translate-y-12 sm:scale-[0.82]',
      tapeTiltClass: 'rotate-[4deg]',
    },
    {
      dest: destinations[prevIndex] ?? active,
      idx: prevIndex,
      direction: 'prev' as const,
      positionClass:
        'z-20 -translate-x-16 translate-y-9 -rotate-[10deg] scale-[0.85] opacity-90 hover:-translate-x-20 hover:-rotate-[12deg] hover:opacity-100 sm:-translate-x-28 sm:translate-y-10 sm:scale-[0.88]',
      tapeTiltClass: 'rotate-[-3deg]',
    },
    {
      dest: destinations[nextIndex] ?? active,
      idx: nextIndex,
      direction: 'next' as const,
      positionClass:
        'z-20 translate-x-16 -translate-y-6 rotate-[10deg] scale-[0.86] opacity-95 hover:translate-x-20 hover:rotate-[12deg] hover:opacity-100 sm:translate-x-28 sm:-translate-y-7 sm:scale-[0.89]',
      tapeTiltClass: 'rotate-[3deg]',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left 6 Cols: Naturally Scattered Photo Prints + 3D Page-Turn Front Print */}
        <div className="relative flex min-h-[410px] items-center justify-center py-8 sm:min-h-[480px] lg:col-span-6 lg:min-h-[510px]">
          {/* Soft Warm Desk Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2 bg-[radial-gradient(ellipse_at_center,rgba(123,30,40,0.09)_0%,rgba(245,197,66,0.09)_42%,transparent_75%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(123,30,40,0.22)_0%,rgba(245,197,66,0.07)_45%,transparent_75%)]"
          />

          <div className="relative h-[310px] w-[235px] sm:h-[375px] sm:w-[295px] lg:h-[395px] lg:w-[310px]">
            {/* Scattered Background Prints (Clickable to bring forward) */}
            {scatteredCards.map(({ dest, idx, direction, positionClass, tapeTiltClass }) => (
              <button
                key={`scatter-${dest.slug}-${idx}`}
                type="button"
                onClick={() => navigateTo(idx, direction)}
                aria-label={`View ${dest.name}`}
                className={cn(
                  'absolute inset-0 cursor-pointer text-left outline-none transition-all duration-500 ease-out',
                  positionClass
                )}
              >
                <PhotoPrintFrame
                  dest={dest}
                  index={idx}
                  total={total}
                  tapeTiltClass={tapeTiltClass}
                />
              </button>
            ))}

            {/* Front Active Print with Smooth 3D Book Page-Turn Transition */}
            <div className="relative z-30 h-full w-full [perspective:1800px]">
              {/* Incoming Front Print */}
              <div
                key={`front-active-${active.slug}`}
                className={cn(
                  'h-full w-full -rotate-[1deg] transition-transform duration-300 hover:rotate-0',
                  leavingState && 'animate-atlas-reveal'
                )}
              >
                <PhotoPrintFrame
                  dest={active}
                  index={activeIndex}
                  total={total}
                  isFront
                  tapeTiltClass="-rotate-[1deg]"
                />
              </div>

              {/* Turning Outgoing Print Overlay */}
              {leaving && leavingState && (
                <div
                  key={`front-leaving-${leaving.slug}-${leavingState.turnId}`}
                  aria-hidden="true"
                  className={cn(
                    'pointer-events-none absolute inset-0 z-40 [transform-style:preserve-3d]',
                    leavingState.direction === 'next'
                      ? 'animate-atlas-turn-next'
                      : 'animate-atlas-turn-prev'
                  )}
                >
                  <PhotoPrintFrame
                    dest={leaving}
                    index={leavingState.index}
                    total={total}
                    isFront
                  />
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
          </div>
        </div>

        {/* Right 6 Cols: Editorial Destination Card with Synced Book Page-Turn */}
        <div className="relative lg:col-span-6 [perspective:1800px]">
          <div
            key={`card-active-${active.slug}`}
            className={cn('h-full', leavingState && 'animate-atlas-reveal')}
          >
            <DestinationEditorialCard
              destination={active}
              index={activeIndex}
              total={total}
              onPrev={handlePrev}
              onNext={handleNext}
            />
          </div>

          {leaving && leavingState && (
            <div
              key={`card-leaving-${leaving.slug}-${leavingState.turnId}`}
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute inset-0 z-20 [transform-style:preserve-3d]',
                leavingState.direction === 'next'
                  ? 'animate-atlas-turn-next'
                  : 'animate-atlas-turn-prev'
              )}
            >
              <DestinationEditorialCard
                destination={leaving}
                index={leavingState.index}
                total={total}
                onPrev={handlePrev}
                onNext={handleNext}
              />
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
      </div>

      {/* Bottom 5-Destination Quick Selector Bar */}
      <div
        role="tablist"
        aria-label="Select Sri Lanka destination"
        className="flex snap-x snap-mandatory gap-2.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-5 sm:overflow-visible sm:pb-0"
      >
        {destinations.map((dest, index) => {
          const isSelected = index === activeIndex;
          return (
            <button
              key={dest.slug}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => navigateTo(index)}
              className={cn(
                'group relative flex min-w-[116px] shrink-0 snap-start cursor-pointer flex-col items-start border px-4 py-3 text-left transition-all duration-200 sm:min-w-0',
                isSelected
                  ? 'border-brand bg-brand text-white shadow-xs'
                  : 'border-border bg-card text-foreground hover:border-brand/55 hover:bg-muted/40'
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
              <span className="mt-0.5 text-xs font-semibold tracking-wide sm:text-sm">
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
  );
}
