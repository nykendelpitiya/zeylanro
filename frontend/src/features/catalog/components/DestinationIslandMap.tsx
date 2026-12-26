'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Clock, Compass, MapPin } from '@/components/icons';
import { SRI_LANKA_MAP_IMAGE } from '@/data/destination-images';

interface DestinationIslandMapProps {
  slug: string;
  name: string;
  region: string;
  coordsLabel?: string | null;
  pinX?: number | null;
  pinY?: number | null;
  driveFromColombo?: string | null;
}

/**
 * Geographic pin coordinates (% within the 3:4 Sri Lanka map frame)
 * for all 36 Sri Lanka destinations.
 */
const SRI_LANKA_PIN_COORDS: Record<string, { x: number; y: number }> = {
  // Cultural & Heritage
  sigiriya: { x: 52, y: 46 },
  kandy: { x: 48, y: 61 },
  polonnaruwa: { x: 60, y: 48 },
  anuradhapura: { x: 45, y: 38 },
  dambulla: { x: 50, y: 50 },
  jaffna: { x: 37, y: 12 },

  // Hill Country
  ella: { x: 58, y: 71 },
  'nuwara-eliya': { x: 52, y: 67 },
  'horton-plains': { x: 53, y: 70 },
  haputale: { x: 55, y: 72 },
  knuckles: { x: 53, y: 58 },
  hatton: { x: 47, y: 68 },

  // Wildlife & Safari
  yala: { x: 69, y: 79 },
  minneriya: { x: 57, y: 46 },
  udawalawe: { x: 55, y: 78 },
  wilpattu: { x: 36, y: 39 },
  sinharaja: { x: 45, y: 78 },
  kumana: { x: 75, y: 75 },

  // Beaches & Coast
  galle: { x: 40, y: 86 },
  bentota: { x: 35, y: 78 },
  trincomalee: { x: 63, y: 34 },
  mirissa: { x: 46, y: 89 },
  'arugam-bay': { x: 75, y: 69 },
  pasikudah: { x: 70, y: 49 },

  // Ayurveda & Wellness
  beruwala: { x: 34, y: 76 },
  koggala: { x: 42, y: 87 },
  kandalama: { x: 51, y: 48 },
  waskaduwa: { x: 33, y: 74 },
  matale: { x: 50, y: 56 },
  ahungalla: { x: 36, y: 81 },

  // Honeymoon & Luxury
  tangalle: { x: 55, y: 88 },
  castlereagh: { x: 46, y: 69 },
  weligama: { x: 44, y: 88 },
  thalpe: { x: 41, y: 87 },
  'negombo-lagoon': { x: 32, y: 64 },
  kalpitiya: { x: 29, y: 45 },

  colombo: { x: 33, y: 69 },
};

const DEFAULT_PIN = { x: 50, y: 58 };

/**
 * Eye-catching, cartographic single-pin Sri Lanka island locator map
 * for individual Destination Detail pages.
 */
export function DestinationIslandMap({
  slug,
  name,
  region,
  coordsLabel,
  pinX,
  pinY,
  driveFromColombo,
}: DestinationIslandMapProps) {
  const [mapError, setMapError] = useState(false);
  const fallbackPin = SRI_LANKA_PIN_COORDS[slug.toLowerCase()] ?? DEFAULT_PIN;
  const pin = {
    x: typeof pinX === 'number' ? pinX : fallbackPin.x,
    y: typeof pinY === 'number' ? pinY : fallbackPin.y,
  };

  // Keep callout cleanly inside frame when pin is near northern tip (e.g. Jaffna)
  const labelBelow = pin.y < 22;

  return (
    <div className="group relative overflow-hidden border border-border/90 bg-card shadow-[0_18px_42px_-20px_rgba(24,10,12,0.22)] transition-all duration-300 hover:-translate-y-1 hover:border-brand hover:shadow-[0_22px_46px_-18px_rgba(123,30,40,0.32)] dark:hover:border-[#f29ea7]">
      {/* Top Maroon-Gold Accent Bar */}
      <div
        aria-hidden="true"
        className="h-[3px] w-full bg-gradient-to-r from-brand via-[#f5c542] to-brand"
      />

      {/* Editorial Map Header */}
      <div className="flex items-start justify-between gap-3 border-b border-border/70 px-5 py-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-brand dark:text-[#f29ea7]">
            Island Locator
          </p>
          <h3 className="mt-0.5 font-serif text-xl font-bold text-foreground">
            Location in Sri Lanka
          </h3>
        </div>
        {coordsLabel && (
          <span className="shrink-0 border border-border bg-muted/40 px-2.5 py-1 font-mono text-[10px] font-medium text-muted-foreground transition-colors duration-300 group-hover:border-brand/40 group-hover:text-brand dark:group-hover:border-[#f5c542]/40 dark:group-hover:text-[#fce7a2]">
            {coordsLabel}
          </span>
        )}
      </div>

      {/* Cartographic Map Stage */}
      <div className="relative flex items-center justify-center overflow-hidden bg-gradient-to-b from-[#eef7fa] via-[#f4f9fb] to-[#fbf7f4] px-4 py-6 dark:from-[#131e23] dark:via-[#151c20] dark:to-[#1a1315]">
        {/* Soft Indian Ocean Radial Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_72%_at_50%_52%,rgba(94,185,212,0.28)_0%,rgba(148,212,230,0.12)_48%,transparent_78%)] dark:bg-[radial-gradient(ellipse_62%_72%_at_50%_52%,rgba(45,155,184,0.24)_0%,rgba(24,104,128,0.1)_48%,transparent_78%)]"
        />

        {/* Subtle Cartographic Graticule & Sea Rings */}
        <svg
          aria-hidden="true"
          viewBox="0 0 400 520"
          fill="none"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-55 dark:opacity-35"
        >
          <ellipse
            cx="200"
            cy="268"
            rx="126"
            ry="196"
            stroke="#4fa3bd"
            strokeWidth="0.9"
            strokeDasharray="4 6"
          />
          <ellipse
            cx="200"
            cy="268"
            rx="156"
            ry="226"
            stroke="#7ec2d6"
            strokeWidth="0.7"
            strokeOpacity="0.6"
          />
          <line x1="200" y1="24" x2="200" y2="496" stroke="#7ec2d6" strokeWidth="0.4" strokeOpacity="0.35" />
          <line x1="32" y1="268" x2="368" y2="268" stroke="#7ec2d6" strokeWidth="0.4" strokeOpacity="0.35" />
        </svg>

        {/* Compass Watermark */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-4 top-4 flex flex-col items-center gap-0.5 text-[9px] font-bold tracking-[0.2em] text-brand/55 transition-colors duration-300 group-hover:text-brand dark:text-[#f5c542]/50 dark:group-hover:text-[#f5c542]"
        >
          <span>N</span>
          <Compass className="size-4 transition-transform duration-500 group-hover:rotate-12" />
        </div>

        {/* Sri Lanka Island Silhouette + Precision Beacon */}
        <div className="relative aspect-[3/4] w-full max-w-[285px]">
          {!mapError ? (
            <Image
              src={SRI_LANKA_MAP_IMAGE.src}
              alt={`Map of Sri Lanka highlighting ${name}`}
              width={SRI_LANKA_MAP_IMAGE.width}
              height={SRI_LANKA_MAP_IMAGE.height}
              quality={90}
              sizes="285px"
              className="h-full w-full scale-[1.12] object-contain drop-shadow-[0_14px_24px_rgba(24,52,66,0.18)] transition-transform duration-500 ease-out group-hover:scale-[1.16] dark:brightness-95 dark:contrast-[1.06]"
              onError={() => setMapError(true)}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
              Sri Lanka Map
            </div>
          )}

          {/* Single Precision Geographic Beacon + Floating Callout */}
          <div
            style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
            className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
          >
            {/* Tight Circular Radar Pulse */}
            <span
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 size-9 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full bg-brand/35"
            />
            <span
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 size-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f5c542]/35"
            />

            {/* Exact Coordinate Core Dot */}
            <span className="relative block size-3.5 rounded-full border-2 border-[#f5c542] bg-brand shadow-[0_0_0_3px_rgba(255,255,255,0.92)] dark:shadow-[0_0_0_3px_rgba(18,14,15,0.9)]" />

            {/* Floating Destination Callout Flag */}
            <div
              className={
                labelBelow
                  ? 'absolute left-1/2 top-5 -translate-x-1/2 whitespace-nowrap'
                  : 'absolute bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap'
              }
            >
              <div className="relative border border-[#f5c542]/80 bg-brand px-3 py-1 text-[11px] font-semibold tracking-wide text-white shadow-[0_8px_20px_rgba(123,30,40,0.45)] transition-all duration-300 group-hover:scale-105 group-hover:shadow-[0_12px_26px_rgba(123,30,40,0.55)]">
                {name}
                <span
                  aria-hidden="true"
                  className={
                    labelBelow
                      ? 'absolute -top-1.5 left-1/2 size-2.5 -translate-x-1/2 rotate-45 border-l border-t border-[#f5c542]/80 bg-brand'
                      : 'absolute -bottom-1.5 left-1/2 size-2.5 -translate-x-1/2 rotate-45 border-b border-r border-[#f5c542]/80 bg-brand'
                  }
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Info Strip */}
      <div className="grid grid-cols-2 divide-x divide-border/70 border-t border-border/70 bg-muted/20 px-4 py-3 text-xs">
        <div className="flex items-center gap-2 pr-3">
          <MapPin className="size-3.5 shrink-0 text-brand dark:text-[#f29ea7]" />
          <div className="min-w-0">
            <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Region
            </p>
            <p className="truncate font-semibold text-foreground">{region}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 pl-3">
          <Clock className="size-3.5 shrink-0 text-brand dark:text-[#f29ea7]" />
          <div className="min-w-0">
            <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Transfer
            </p>
            <p className="truncate font-semibold text-foreground">
              {driveFromColombo ?? 'Private Chauffeur'}
            </p>
          </div>
        </div>
      </div>
      {/* Unified Maroon-Gold Bottom Hover Accent Bar */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-brand via-[#f5c542] to-brand transition-transform duration-300 group-hover:scale-x-100"
      />
    </div>
  );
}
