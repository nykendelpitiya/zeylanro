'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { Route } from 'next';
import { ArrowUpRight, Sun, Users } from 'lucide-react';
import { SRI_LANKA_MAP_IMAGE } from '@/data/destination-images';
import { cn } from '@/lib/utils';

type SunZone = 'south-west' | 'east-north' | 'central-parks';

interface MapCalloutPin {
  readonly slug: string;
  readonly name: string;
  /** Pin coordinate on the 3:4 map (%) */
  readonly x: number;
  readonly y: number;
  /** Label anchor position (%) for clean SVG leader line */
  readonly labelX: number;
  readonly labelY: number;
  readonly align: 'left' | 'right';
}

interface MonthData {
  readonly short: string;
  readonly name: string;
  readonly seasonWindow: string;
  readonly seasonSublabel: string;
  readonly avgTempC: number;
  /** 1–5 crowd dots scaled from 2025 SLTDA monthly seasonality */
  readonly crowdDots: 2 | 3 | 4 | 5;
  readonly crowdWord: string;
  readonly tag: string;
  readonly bestRegion: string;
  readonly weatherShort: string;
  readonly coastTagTitle: string;
  readonly coastTagSub: string;
  readonly sunZone: SunZone;
  readonly wavePositionPct: number;
  readonly places: readonly MapCalloutPin[];
}

const PIN_PRESETS: Record<
  string,
  { x: number; y: number; labelX: number; labelY: number; align: 'left' | 'right' }
> = {
  sigiriya: { x: 52, y: 44, labelX: 86, labelY: 22, align: 'right' },
  kandy: { x: 48, y: 57, labelX: 86, labelY: 44, align: 'right' },
  polonnaruwa: { x: 60, y: 46, labelX: 86, labelY: 44, align: 'right' },
  ella: { x: 58, y: 65, labelX: 86, labelY: 62, align: 'right' },
  'nuwara-eliya': { x: 52, y: 62, labelX: 86, labelY: 54, align: 'right' },
  yala: { x: 67, y: 72, labelX: 86, labelY: 76, align: 'right' },
  minneriya: { x: 57, y: 44, labelX: 86, labelY: 44, align: 'right' },
  udawalawe: { x: 55, y: 70, labelX: 14, labelY: 76, align: 'left' },
  galle: { x: 41, y: 78, labelX: 15, labelY: 91, align: 'left' },
  bentota: { x: 37, y: 71, labelX: 15, labelY: 73, align: 'left' },
  trincomalee: { x: 62, y: 34, labelX: 86, labelY: 22, align: 'right' },
  mirissa: { x: 47, y: 80, labelX: 84, labelY: 88, align: 'right' },
  'arugam-bay': { x: 72, y: 64, labelX: 86, labelY: 70, align: 'right' },
  pasikudah: { x: 68, y: 47, labelX: 86, labelY: 46, align: 'right' },
};

/**
 * Guarantees minimum vertical spacing (16%) between any two callout labels
 * on the same side of the map so markers never overlap or hide each other.
 */
function resolveNonOverlappingPlaces(
  places: readonly MapCalloutPin[]
): MapCalloutPin[] {
  const MIN_GAP = 16;
  const adjustSide = (items: MapCalloutPin[]) => {
    const sorted = [...items].sort((a, b) => a.labelY - b.labelY);
    for (let i = 1; i < sorted.length; i++) {
      const prev = sorted[i - 1]!;
      const curr = sorted[i]!;
      if (curr.labelY - prev.labelY < MIN_GAP) {
        sorted[i] = { ...curr, labelY: Math.min(93, prev.labelY + MIN_GAP) };
      }
    }
    return sorted;
  };

  const lefts = adjustSide(places.filter((p) => p.align === 'left'));
  const rights = adjustSide(places.filter((p) => p.align === 'right'));
  return [...lefts, ...rights];
}

function makePin(slug: string, name: string): MapCalloutPin {
  const p = PIN_PRESETS[slug] ?? { x: 50, y: 55, labelX: 84, labelY: 50, align: 'right' as const };
  return { slug, name, ...p };
}

const MONTHS_DATA: readonly MonthData[] = [
  {
    short: 'JAN',
    name: 'January',
    seasonWindow: 'DEC – APR: Dry South & West',
    seasonSublabel: 'Peak Season',
    avgTempC: 29,
    crowdDots: 5,
    crowdWord: 'Busy',
    tag: 'Peak Sunshine',
    bestRegion: 'South & West Coast',
    weatherShort: 'Dry, sunny & calm',
    coastTagTitle: 'South & West',
    coastTagSub: 'Sunny · Calm Seas',
    sunZone: 'south-west',
    wavePositionPct: 16,
    places: [makePin('galle', 'Galle'), makePin('mirissa', 'Mirissa'), makePin('ella', 'Ella')],
  },
  {
    short: 'FEB',
    name: 'February',
    seasonWindow: 'DEC – APR: Dry South & West',
    seasonSublabel: 'Peak Season',
    avgTempC: 30,
    crowdDots: 5,
    crowdWord: 'Busy',
    tag: 'Clear Skies',
    bestRegion: 'South Coast & Hills',
    weatherShort: 'Dry & bright skies',
    coastTagTitle: 'South & West',
    coastTagSub: 'Sunny · Calm Seas',
    sunZone: 'south-west',
    wavePositionPct: 24,
    places: [makePin('ella', 'Ella'), makePin('yala', 'Yala'), makePin('mirissa', 'Mirissa')],
  },
  {
    short: 'MAR',
    name: 'March',
    seasonWindow: 'DEC – APR: Dry South & West',
    seasonSublabel: 'Peak Season',
    avgTempC: 30,
    crowdDots: 5,
    crowdWord: 'Popular',
    tag: 'Best All-Round',
    bestRegion: 'West Coast & Heritage',
    weatherShort: 'Warm, bright & dry',
    coastTagTitle: 'South & West',
    coastTagSub: 'Sunny · Calm Seas',
    sunZone: 'south-west',
    wavePositionPct: 32,
    places: [
      makePin('sigiriya', 'Sigiriya'),
      makePin('kandy', 'Kandy'),
      makePin('bentota', 'Bentota'),
    ],
  },
  {
    short: 'APR',
    name: 'April',
    seasonWindow: 'DEC – APR: Dry South & West',
    seasonSublabel: 'New Year',
    avgTempC: 31,
    crowdDots: 3,
    crowdWord: 'Moderate',
    tag: 'Warm & Festive',
    bestRegion: 'Hill Country & South',
    weatherShort: 'Warm coasts, cool hills',
    coastTagTitle: 'Hill Country',
    coastTagSub: 'Cool · Festive',
    sunZone: 'south-west',
    wavePositionPct: 40,
    places: [
      makePin('kandy', 'Kandy'),
      makePin('nuwara-eliya', 'Nuwara Eliya'),
      makePin('galle', 'Galle'),
    ],
  },
  {
    short: 'MAY',
    name: 'May',
    seasonWindow: 'MAY – SEP: Dry East Coast',
    seasonSublabel: 'Quietest',
    avgTempC: 30,
    crowdDots: 2,
    crowdWord: 'Quiet',
    tag: 'Best Value',
    bestRegion: 'East Coast & Heritage',
    weatherShort: 'Sunny east, green west',
    coastTagTitle: 'East Coast',
    coastTagSub: 'Sunny · Calm Seas',
    sunZone: 'east-north',
    wavePositionPct: 50,
    places: [
      makePin('trincomalee', 'Trincomalee'),
      makePin('polonnaruwa', 'Polonnaruwa'),
      makePin('sigiriya', 'Sigiriya'),
    ],
  },
  {
    short: 'JUN',
    name: 'June',
    seasonWindow: 'MAY – SEP: Dry East Coast',
    seasonSublabel: 'Low Season',
    avgTempC: 30,
    crowdDots: 2,
    crowdWord: 'Quiet',
    tag: 'East Coast Sun',
    bestRegion: 'East Coast Beaches',
    weatherShort: 'Dry east & clear water',
    coastTagTitle: 'East Coast',
    coastTagSub: 'Sunny · Clear Water',
    sunZone: 'east-north',
    wavePositionPct: 58,
    places: [
      makePin('trincomalee', 'Trincomalee'),
      makePin('pasikudah', 'Pasikudah'),
      makePin('arugam-bay', 'Arugam Bay'),
    ],
  },
  {
    short: 'JUL',
    name: 'July',
    seasonWindow: 'MAY – SEP: Dry East Coast',
    seasonSublabel: 'Summer Peak',
    avgTempC: 30,
    crowdDots: 4,
    crowdWord: 'High',
    tag: 'Surf & Safaris',
    bestRegion: 'East Coast & Heritage',
    weatherShort: 'Dry east & dry north',
    coastTagTitle: 'East Coast',
    coastTagSub: 'Sunny · Surf Season',
    sunZone: 'east-north',
    wavePositionPct: 68,
    places: [
      makePin('sigiriya', 'Sigiriya'),
      makePin('minneriya', 'Minneriya'),
      makePin('arugam-bay', 'Arugam Bay'),
    ],
  },
  {
    short: 'AUG',
    name: 'August',
    seasonWindow: 'MAY – SEP: Dry East Coast',
    seasonSublabel: 'Perahera',
    avgTempC: 30,
    crowdDots: 4,
    crowdWord: 'High',
    tag: 'Festival Season',
    bestRegion: 'Kandy & East Coast',
    weatherShort: 'Warm, dry east & hills',
    coastTagTitle: 'East & Kandy',
    coastTagSub: 'Sunny · Festival',
    sunZone: 'east-north',
    wavePositionPct: 76,
    places: [
      makePin('trincomalee', 'Trincomalee'),
      makePin('minneriya', 'Minneriya'),
      makePin('kandy', 'Kandy'),
    ],
  },
  {
    short: 'SEP',
    name: 'September',
    seasonWindow: 'MAY – SEP: Dry East Coast',
    seasonSublabel: 'Wildlife',
    avgTempC: 29,
    crowdDots: 3,
    crowdWord: 'Moderate',
    tag: 'Elephant Gathering',
    bestRegion: 'Cultural Triangle & East',
    weatherShort: 'Warm & lighter crowds',
    coastTagTitle: 'East & Parks',
    coastTagSub: 'Sunny · Dry Skies',
    sunZone: 'east-north',
    wavePositionPct: 82,
    places: [
      makePin('trincomalee', 'Trincomalee'),
      makePin('sigiriya', 'Sigiriya'),
      makePin('minneriya', 'Minneriya'),
    ],
  },
  {
    short: 'OCT',
    name: 'October',
    seasonWindow: 'OCT – NOV: Green Shoulder',
    seasonSublabel: 'Peaceful',
    avgTempC: 28,
    crowdDots: 3,
    crowdWord: 'Moderate',
    tag: 'Green & Quiet',
    bestRegion: 'Wildlife Parks & Hills',
    weatherShort: 'Sunny mornings, brief rain',
    coastTagTitle: 'Central & Parks',
    coastTagSub: 'Lush · Morning Sun',
    sunZone: 'central-parks',
    wavePositionPct: 88,
    places: [makePin('kandy', 'Kandy'), makePin('yala', 'Yala'), makePin('udawalawe', 'Udawalawe')],
  },
  {
    short: 'NOV',
    name: 'November',
    seasonWindow: 'DEC – APR: Dry South & West',
    seasonSublabel: 'Rising',
    avgTempC: 28,
    crowdDots: 4,
    crowdWord: 'High',
    tag: 'Winter Opening',
    bestRegion: 'South & West Coast',
    weatherShort: 'Clearing south beaches',
    coastTagTitle: 'South & West',
    coastTagSub: 'Clearing · Warm',
    sunZone: 'south-west',
    wavePositionPct: 92,
    places: [makePin('ella', 'Ella'), makePin('bentota', 'Bentota'), makePin('galle', 'Galle')],
  },
  {
    short: 'DEC',
    name: 'December',
    seasonWindow: 'DEC – APR: Dry South & West',
    seasonSublabel: 'Peak Season',
    avgTempC: 28,
    crowdDots: 5,
    crowdWord: 'Busy',
    tag: 'Holiday Peak',
    bestRegion: 'South Coast & Hills',
    weatherShort: 'Sunny south, festive air',
    coastTagTitle: 'South & West',
    coastTagSub: 'Sunny · Peak Season',
    sunZone: 'south-west',
    wavePositionPct: 96,
    places: [
      makePin('nuwara-eliya', 'Nuwara Eliya'),
      makePin('galle', 'Galle'),
      makePin('mirissa', 'Mirissa'),
    ],
  },
] as const;

/**
 * Home Section 4: Interactive Sri Lanka Travel Month & Map Guide.
 * Pure white background with ZEYLANRO's deep-maroon & warm-gold palette:
 * - Top: Clean 12-month architectural box selector (6x2 on mobile, 12x1 on desktop)
 * - Middle: Seasonal Rhythm wave (desktop), Sri Lanka Map with non-overlapping callouts, and White Month Card
 */
export function SeasonGuideSection() {
  const [selectedIdx, setSelectedIdx] = useState<number>(2); // March default
  const active = MONTHS_DATA[selectedIdx] ?? MONTHS_DATA[0]!;
  const resolvedPlaces = resolveNonOverlappingPlaces(active.places);

  return (
    <section
      aria-labelledby="season-guide-heading"
      className="border-y border-border/60 bg-background py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Clean Section Header (Centered on Mobile, Left-Aligned on Tablet & Desktop) */}
        <div className="mb-8 text-center sm:text-left lg:mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand dark:text-[#f5c542]">
            When to Visit Sri Lanka
          </p>
          <h2
            id="season-guide-heading"
            className="mt-2 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
          >
            Best Time for Your Trip
          </h2>
        </div>

        {/* All Screen Sizes: Clean 12-Month Box Selector (6x2 Mobile, 12x1 Desktop) */}
        <div className="mx-auto mb-8 max-w-4xl lg:mb-10">
          <div
            role="tablist"
            aria-label="Select travel month"
            className="grid grid-cols-6 gap-2 md:grid-cols-12 md:gap-2.5"
          >
            {MONTHS_DATA.map((m, idx) => {
              const isSelected = idx === selectedIdx;
              return (
                <button
                  key={m.short}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-label={m.name}
                  onClick={() => setSelectedIdx(idx)}
                  className={cn(
                    'relative cursor-pointer py-2.5 text-center font-mono text-[11px] font-bold uppercase tracking-wider transition-all sm:text-xs',
                    isSelected
                      ? 'btn-architectural bg-brand text-[#fce7a2]'
                      : 'btn-architectural-outline border border-border/80 bg-card text-muted-foreground hover:border-brand hover:text-brand'
                  )}
                >
                  {m.short}
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-center text-[11px] font-semibold tracking-wide text-muted-foreground lg:hidden">
            {active.seasonWindow}
          </p>
        </div>

        {/* Top 3-Column Stage */}
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-8">
          {/* Left 3 Cols (Desktop Only): Seasonal Wave & Clean Legend */}
          <div className="hidden flex-col items-start text-left lg:col-span-3 lg:flex">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
              Seasonal Rhythm
            </p>

            {/* Minimal Seasonal Wave Graphic */}
            <div className="relative mt-4 w-48">
              <svg viewBox="0 0 200 44" className="h-11 w-full overflow-visible" aria-hidden="true">
                <defs>
                  <linearGradient id="seasonWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#7b1e28" stopOpacity="0.25" />
                    <stop offset="50%" stopColor="#c99738" stopOpacity="0.85" />
                    <stop offset="100%" stopColor="#7b1e28" stopOpacity="0.25" />
                  </linearGradient>
                </defs>
                <path
                  d="M 4 28 Q 52 4, 100 24 T 196 20"
                  fill="none"
                  stroke="url(#seasonWaveGrad)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <circle
                  cx={4 + (active.wavePositionPct / 100) * 192}
                  cy={20}
                  r="5.5"
                  className="fill-brand stroke-[#f5c542] stroke-2 transition-all duration-500"
                />
              </svg>
            </div>

            <p className="mt-2 text-xs font-semibold tracking-wide text-foreground">
              {active.seasonWindow}
            </p>

            <div className="mt-6 w-full max-w-[220px] space-y-3 border-t border-border/80 pt-5 text-xs text-muted-foreground">
              <div className="flex items-center justify-center gap-2.5 lg:justify-start">
                <span className="flex size-7 items-center justify-center rounded-full border border-border bg-[#FAF6F0] text-amber-600 dark:bg-muted dark:text-[#f5c542]">
                  <Sun className="size-3.5" />
                </span>
                <span>Sunlit Coast Zone</span>
              </div>
              <div className="flex items-center justify-center gap-2.5 lg:justify-start">
                <span className="flex size-7 items-center justify-center rounded-full border border-border bg-[#FAF6F0] text-brand dark:bg-muted dark:text-[#f29ea7]">
                  <Users className="size-3.5" />
                </span>
                <span>Monthly Crowd Pace</span>
              </div>
            </div>
          </div>

          {/* Center 5 Cols: Interactive Hoverable Sri Lanka Map */}
          <div className="group/map relative mx-auto w-full max-w-[320px] sm:max-w-[380px] lg:col-span-5 lg:max-w-[420px]">
            <div className="relative aspect-[4/4.3] w-full">
              {/* Dynamic Warm Sunlit Glow on Active Coast */}
              <div
                aria-hidden="true"
                className={cn(
                  'pointer-events-none absolute inset-0 opacity-80 transition-all duration-700 group-hover/map:scale-105 group-hover/map:opacity-100',
                  active.sunZone === 'south-west' &&
                    'bg-[radial-gradient(circle_at_42%_76%,rgba(245,197,66,0.34),transparent_44%)]',
                  active.sunZone === 'east-north' &&
                    'bg-[radial-gradient(circle_at_60%_44%,rgba(245,197,66,0.34),transparent_44%)]',
                  active.sunZone === 'central-parks' &&
                    'bg-[radial-gradient(circle_at_52%_64%,rgba(245,197,66,0.3),transparent_44%)]'
                )}
              />

              {/* Sri Lanka Illustrated Map with Subtle Hover Lift & Glow */}
              <div className="relative mx-auto h-full w-[76%] transition-transform duration-500 ease-out group-hover/map:scale-[1.03]">
                <Image
                  src={SRI_LANKA_MAP_IMAGE.src}
                  alt={SRI_LANKA_MAP_IMAGE.alt}
                  fill
                  sizes="340px"
                  className="object-contain select-none drop-shadow-[0_10px_22px_rgba(24,10,12,0.1)] transition-all duration-500 group-hover/map:drop-shadow-[0_18px_32px_rgba(123,30,40,0.18)]"
                />
              </div>

              {/* SVG Leader Lines Connecting Dots to Place Labels */}
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 h-full w-full"
              >
                {resolvedPlaces.map((p) => {
                  const dotX = 12 + p.x * 0.76;
                  const dotY = p.y;
                  const elbowX = p.align === 'right' ? p.labelX - 10 : p.labelX + 10;
                  return (
                    <polyline
                      key={p.slug}
                      points={`${dotX},${dotY} ${elbowX},${p.labelY} ${p.labelX},${p.labelY}`}
                      fill="none"
                      stroke="#7b1e28"
                      strokeWidth="0.45"
                      className="opacity-40 transition-opacity duration-300 group-hover/map:opacity-75"
                    />
                  );
                })}
              </svg>

              {/* Glowing Map Dots */}
              {resolvedPlaces.map((p) => {
                const dotX = 12 + p.x * 0.76;
                return (
                  <span
                    key={`dot-${p.slug}`}
                    style={{ left: `${dotX}%`, top: `${p.y}%` }}
                    aria-hidden="true"
                    className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2"
                  >
                    <span className="block size-2.5 rounded-full border-2 border-white bg-brand shadow-sm ring-2 ring-[#f5c542]/70 dark:border-[#181012]" />
                  </span>
                );
              })}

              {/* Clickable Place Callout Pills */}
              {resolvedPlaces.map((p) => (
                <Link
                  key={`label-${p.slug}`}
                  href={`/destinations/${p.slug}` as Route}
                  style={{ left: `${p.labelX}%`, top: `${p.labelY}%` }}
                  className="absolute z-30 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-md border border-border/90 bg-card/95 px-2.5 py-1 text-[11px] font-bold text-foreground shadow-sm backdrop-blur-xs transition-all hover:z-40 hover:scale-105 hover:border-brand hover:bg-brand hover:text-white"
                >
                  {p.name}
                </Link>
              ))}

              {/* Active Sunlit Coast Floating Pill (Positioned Clear of All Pins) */}
              <div
                className={cn(
                  'pointer-events-none absolute z-20 rounded-lg border border-[#c99738]/40 bg-card/95 px-3 py-2 shadow-md backdrop-blur-xs transition-all duration-500',
                  active.sunZone === 'east-north'
                    ? 'top-[22%] left-[2%]'
                    : 'top-[38%] left-[2%]'
                )}
              >
                <p className="text-[11px] font-bold text-foreground">{active.coastTagTitle}</p>
                <p className="mt-0.5 text-[10px] font-medium text-brand dark:text-[#f5c542]">
                  {active.coastTagSub}
                </p>
              </div>
            </div>
          </div>

          {/* Right 4 Cols: Clean White Hoverable Month Card with Pop-Out Right Ribbon */}
          <div className="group relative overflow-visible border border-border/90 bg-card shadow-[0_18px_46px_-22px_rgba(24,10,12,0.14)] transition-all duration-300 hover:-translate-y-1 hover:border-brand/55 hover:shadow-[0_24px_56px_-20px_rgba(123,30,40,0.22)] lg:col-span-4 dark:shadow-[0_20px_50px_-22px_rgba(0,0,0,0.7)]">
            {/* 3D Pop-Out Wrapped Ribbon Matching Site-Wide Vehicle & Destination Ribbons */}
            <div className="pointer-events-none absolute top-5 -right-2 z-20 flex flex-col items-end">
              <div className="relative flex items-center gap-1.5 border-y border-[#f5c542]/75 bg-gradient-to-l from-[#5e151d] via-brand to-[#8e2330] py-1.5 pr-4 pl-6 text-white shadow-[0_8px_18px_rgba(0,0,0,0.32)] [clip-path:polygon(10px_50%,0_0,100%_0,100%_100%,0_100%)]">
                <span className="font-brand text-[11px] font-bold uppercase tracking-[0.18em] text-white drop-shadow-xs">
                  {active.tag} &middot; {active.avgTempC}°C
                </span>
              </div>
              {/* Realistic Folded Under-Corner Shadow Tucked Behind Right Card Edge */}
              <span
                aria-hidden="true"
                className="block h-0 w-0 border-t-[7px] border-r-[8px] border-t-[#380a0f] border-r-transparent"
              />
            </div>

            <div
              aria-hidden="true"
              className="h-[3px] w-full bg-gradient-to-r from-brand via-[#f5c542] to-brand"
            />

            <div className="p-6 sm:p-7">
              <h3 className="pr-24 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                {active.name}
              </h3>

              <div className="mt-5 border-t border-border/80 pt-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  Best Region
                </p>
                <p className="mt-1 font-serif text-lg font-bold text-foreground">
                  {active.bestRegion}
                </p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4 border-y border-border/80 py-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                    Crowd Level
                  </p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <span className="text-xs font-bold text-foreground">{active.crowdWord}</span>
                    <span className="flex items-center gap-0.5" aria-hidden="true">
                      {[1, 2, 3, 4, 5].map((dot) => (
                        <span
                          key={dot}
                          className={cn(
                            'size-1.5 rounded-full',
                            dot <= active.crowdDots
                              ? 'bg-brand dark:bg-[#f5c542]'
                              : 'bg-border'
                          )}
                        />
                      ))}
                    </span>
                  </div>
                </div>

                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                    Weather
                  </p>
                  <p className="mt-1.5 text-xs font-semibold text-foreground">
                    {active.weatherShort}
                  </p>
                </div>
              </div>

              <div className="mt-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  Top Places
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2.5">
                  {active.places.map((p) => (
                    <Link
                      key={p.slug}
                      href={`/destinations/${p.slug}` as Route}
                      className="group/place inline-flex items-center gap-1.5 text-sm font-bold text-foreground transition-colors hover:text-brand dark:hover:text-[#fce7a2]"
                    >
                      <span
                        aria-hidden="true"
                        className="size-1.5 rotate-45 bg-[#c99738] transition-transform duration-200 group-hover/place:scale-125 group-hover/place:bg-brand dark:group-hover/place:bg-[#f5c542]"
                      />
                      <span className="border-b-2 border-brand/25 pb-0.5 transition-colors duration-200 group-hover/place:border-brand dark:border-[#f5c542]/30 dark:group-hover/place:border-[#f5c542]">
                        {p.name}
                      </span>
                      <ArrowUpRight className="size-3.5 text-brand/70 transition-transform duration-200 group-hover/place:translate-x-0.5 group-hover/place:-translate-y-0.5 group-hover/place:text-brand dark:text-[#f5c542]" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Consistent Site-Wide Maroon-Gold Bottom Hover Accent */}
            <div
              aria-hidden="true"
              className="h-[3px] w-full bg-gradient-to-r from-brand via-[#f5c542] to-brand opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
