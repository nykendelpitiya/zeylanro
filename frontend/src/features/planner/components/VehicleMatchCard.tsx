'use client';

import type { VehicleMatchItemDto, VehicleMatchTier } from '@zeylanro/shared';
import {
  AlertTriangle,
  Briefcase,
  Check,
  CheckCircle2,
  Luggage,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { getVehicleImageAsset } from '@/data';
import { CatalogImage } from '@/features/catalog/components/CatalogImage';
import { cn } from '@/lib/utils';

interface VehicleMatchCardProps {
  match: VehicleMatchItemDto;
  isSelected: boolean;
  onSelect: (vehicleId: string) => void;
}

const TIER_STYLES: Record<
  VehicleMatchTier,
  { label: string; badgeClass: string; borderClass: string }
> = {
  BEST_FIT: {
    label: 'Best Fit',
    badgeClass:
      'border-emerald-600/30 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-950/60 dark:text-emerald-300',
    borderClass: 'border-border hover:border-brand/55',
  },
  TIGHT_FIT: {
    label: 'Tight Fit',
    badgeClass:
      'border-amber-600/30 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-950/60 dark:text-amber-300',
    borderClass: 'border-border hover:border-amber-500/60',
  },
  NOT_SUITABLE: {
    label: 'Not Suitable',
    badgeClass:
      'border-rose-600/25 bg-rose-50 text-rose-800 dark:border-rose-500/40 dark:bg-rose-950/50 dark:text-rose-300',
    borderClass: 'border-border/70 opacity-80',
  },
  UNAVAILABLE: {
    label: 'Unavailable',
    badgeClass: 'border-border bg-muted text-muted-foreground',
    borderClass: 'border-border/70 opacity-75',
  },
};

export function VehicleMatchCard({
  match,
  isSelected,
  onSelect,
}: VehicleMatchCardProps) {
  const { vehicle, tier, isRecommended, isPreferred, headline, reasons } = match;
  const style = TIER_STYLES[tier];
  const canSelect = tier === 'BEST_FIT' || tier === 'TIGHT_FIT';

  const localVehicleImg = getVehicleImageAsset(vehicle.registrationNumber, vehicle.category);
  const uploadedImg = vehicle.images[0]?.startsWith('/images/uploads/')
    ? vehicle.images[0]
    : null;
  const primaryImage = uploadedImg ?? localVehicleImg.src;

  return (
    <article
      className={cn(
        'group relative flex flex-col overflow-visible border bg-card transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md',
        isSelected
          ? 'border-brand ring-1 ring-brand/30 shadow-md'
          : style.borderClass
      )}
    >
      {/* 3D Pop-Out Wrapped Ribbon Matching Site-Wide Vehicle & Destination Ribbons */}
      {isRecommended && (
        <div className="pointer-events-none absolute top-3.5 -left-2 z-20">
          <div className="relative flex items-center border-y border-[#f5c542]/75 bg-gradient-to-r from-[#5e151d] via-brand to-[#8e2330] py-1.5 pr-6 pl-4 text-white shadow-[0_8px_18px_rgba(0,0,0,0.32)] [clip-path:polygon(0_0,100%_0,calc(100%-10px)_50%,100%_100%,0_100%)]">
            <span className="font-brand text-[11px] font-bold uppercase tracking-[0.16em] text-white">
              Recommended
            </span>
          </div>
          <span
            aria-hidden="true"
            className="block h-0 w-0 border-t-[7px] border-l-[8px] border-t-[#380a0f] border-l-transparent"
          />
        </div>
      )}

      {/* Landscape 3:2 Vehicle Photo (Full Vehicle Clearly Visible) */}
      <div className="relative aspect-[3/2] w-full overflow-hidden bg-muted">
        <CatalogImage
          src={primaryImage}
          alt={`${vehicle.name} — ${vehicle.make} ${vehicle.model}`}
          width={900}
          height={600}
          sizes="(max-width: 768px) 100vw, 420px"
          className={cn(
            'h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105',
            !canSelect && 'grayscale-[45%]'
          )}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/10"
        />
      </div>

      {/* Vehicle Details */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="font-serif text-xl font-bold text-foreground">
                  {vehicle.name}
                </h4>
                {isPreferred && (
                  <span className="border border-brand/30 bg-brand/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand dark:text-[#fce7a2]">
                    Your Pick
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {vehicle.make} {vehicle.model} &middot; {vehicle.category}
              </p>
            </div>

            <span
              className={cn(
                'inline-flex shrink-0 items-center gap-1 border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider',
                style.badgeClass
              )}
            >
              {tier === 'BEST_FIT' && <CheckCircle2 className="size-3.5" />}
              {tier === 'TIGHT_FIT' && <AlertTriangle className="size-3.5" />}
              {(tier === 'NOT_SUITABLE' || tier === 'UNAVAILABLE') && (
                <XCircle className="size-3.5" />
              )}
              {style.label}
            </span>
          </div>

          <p className="mt-2.5 text-xs font-semibold text-foreground">{headline}</p>

          {/* Reasons List */}
          <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
            {reasons.map((reason) => (
              <li key={reason} className="flex items-start gap-1.5">
                <span className="mt-1.5 size-1 shrink-0 rounded-full bg-brand/70 dark:bg-[#f5c542]" />
                <span>{reason}</span>
              </li>
            ))}
          </ul>

          {/* 4-Column Capacity Matrix */}
          <div className="mt-4 grid grid-cols-4 divide-x divide-border border border-border/80 bg-background/60 py-2.5 text-center">
            <div className="px-1">
              <Users className="mx-auto size-3.5 text-brand dark:text-[#f29ea7]" />
              <span className="mt-0.5 block text-xs font-bold text-foreground">
                {vehicle.passengerCapacity}
              </span>
              <span className="block text-[9px] uppercase tracking-wider text-muted-foreground">
                Guests
              </span>
            </div>
            <div className="px-1">
              <Luggage className="mx-auto size-3.5 text-brand dark:text-[#f29ea7]" />
              <span className="mt-0.5 block text-xs font-bold text-foreground">
                {vehicle.largeLuggageCap}
              </span>
              <span className="block text-[9px] uppercase tracking-wider text-muted-foreground">
                Large
              </span>
            </div>
            <div className="px-1">
              <Briefcase className="mx-auto size-3.5 text-brand dark:text-[#f29ea7]" />
              <span className="mt-0.5 block text-xs font-bold text-foreground">
                {vehicle.mediumLuggageCap}
              </span>
              <span className="block text-[9px] uppercase tracking-wider text-muted-foreground">
                Medium
              </span>
            </div>
            <div className="px-1">
              <ShieldCheck className="mx-auto size-3.5 text-brand dark:text-[#f29ea7]" />
              <span className="mt-0.5 block text-xs font-bold text-foreground">
                {vehicle.cabinLuggageCap}
              </span>
              <span className="block text-[9px] uppercase tracking-wider text-muted-foreground">
                Cabin
              </span>
            </div>
          </div>
        </div>

        {/* Select Action */}
        <div className="mt-4 flex items-center justify-center border-t border-border/70 pt-4">
          {canSelect ? (
            <button
              type="button"
              onClick={() => onSelect(vehicle.id)}
              className={cn(
                'inline-flex w-full cursor-pointer items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em]',
                isSelected
                  ? 'btn-architectural bg-brand text-white'
                  : 'btn-architectural-outline border border-brand/40 bg-background text-foreground hover:border-brand hover:text-brand'
              )}
            >
              {isSelected ? (
                <>
                  <Check className="size-3.5" />
                  Selected for Trip
                </>
              ) : (
                'Choose This Vehicle'
              )}
            </button>
          ) : (
            <span className="text-center text-xs font-medium text-muted-foreground">
              {tier === 'UNAVAILABLE'
                ? 'Choose different dates or another vehicle'
                : 'Pick a larger vehicle for your group & bags'}
            </span>
          )}
        </div>
      </div>

      {/* Consistent Site-Wide Maroon-Gold Bottom Hover Accent */}
      <div
        aria-hidden="true"
        className="h-0.5 w-full bg-gradient-to-r from-brand via-[#f5c542] to-brand opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />
    </article>
  );
}
