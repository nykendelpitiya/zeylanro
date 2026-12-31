'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import type { Route } from 'next';
import type {
  DestinationDto,
  RouteEstimateDto,
  TourPackageDto,
  VehicleDto,
  VehicleMatchItemDto,
  VehicleMatchResultDto,
  VehicleMatchTier,
} from '@zeylanro/shared';
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Briefcase,
  Calendar,
  Car,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  Loader2,
  Luggage,
  MapPin,
  Minus,
  Navigation,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Users,
  XCircle,
} from 'lucide-react';
import { getVehicleImageAsset } from '@/data';
import { CatalogImage } from '@/features/catalog/components/CatalogImage';
import { estimatePlannerRoute, matchPlannerVehicles } from '@/lib/planner-api';
import { cn } from '@/lib/utils';

export interface PlannerPreselection {
  destinationSlug?: string;
  packageSlug?: string;
  vehicleId?: string;
  days?: number;
  guests?: number;
  bags?: number;
}

interface SmartTripPlannerClientProps {
  destinations: DestinationDto[];
  packages: TourPackageDto[];
  vehicles: VehicleDto[];
  preselection: PlannerPreselection;
}

type PlannerStep = 1 | 2 | 3 | 4;
type TripMode = 'custom' | 'package';

const TIER_STYLES: Record<VehicleMatchTier, { label: string; badgeClass: string }> = {
  BEST_FIT: {
    label: 'Best Fit',
    badgeClass:
      'border-emerald-600/30 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-950/60 dark:text-emerald-300',
  },
  TIGHT_FIT: {
    label: 'Tight Fit',
    badgeClass:
      'border-amber-600/30 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-950/60 dark:text-amber-300',
  },
  NOT_SUITABLE: {
    label: 'Not Suitable',
    badgeClass:
      'border-rose-600/25 bg-rose-50 text-rose-800 dark:border-rose-500/40 dark:bg-rose-950/50 dark:text-rose-300',
  },
  UNAVAILABLE: {
    label: 'Unavailable',
    badgeClass: 'border-border bg-muted text-muted-foreground',
  },
};

function formatMinutes(minutes: number): string {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins} min`;
  if (mins === 0) return `${hrs} hr${hrs > 1 ? 's' : ''}`;
  return `${hrs}h ${mins}m`;
}

function diffDaysInclusive(start: string, end: string): number | null {
  if (!start || !end || end < start) return null;
  const s = new Date(`${start}T00:00:00Z`).getTime();
  const e = new Date(`${end}T00:00:00Z`).getTime();
  if (Number.isNaN(s) || Number.isNaN(e)) return null;
  return Math.max(1, Math.round((e - s) / (1000 * 60 * 60 * 24)) + 1);
}

function CounterCard({
  label,
  hint,
  value,
  min = 0,
  max = 30,
  onChange,
}: {
  label: string;
  hint: string;
  value: number;
  min?: number;
  max?: number;
  onChange: (next: number) => void;
}) {
  return (
    <div className="flex flex-col justify-between gap-4 border border-border/90 bg-background/70 p-4 transition-colors hover:border-brand/40">
      <div>
        <p className="text-sm font-bold text-foreground">{label}</p>
        <p className="mt-0.5 text-[11px] text-muted-foreground">{hint}</p>
      </div>
      <div className="flex items-center justify-between border-t border-border/70 pt-3">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          aria-label={`Decrease ${label}`}
          className="flex size-9 cursor-pointer items-center justify-center border border-border bg-card text-foreground transition-colors hover:border-brand hover:text-brand disabled:cursor-not-allowed disabled:opacity-35"
        >
          <Minus className="size-3.5" />
        </button>
        <span className="font-mono text-lg font-bold text-foreground">{value}</span>
        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          aria-label={`Increase ${label}`}
          className="flex size-9 cursor-pointer items-center justify-center border border-border bg-card text-foreground transition-colors hover:border-brand hover:text-brand disabled:cursor-not-allowed disabled:opacity-35"
        >
          <Plus className="size-3.5" />
        </button>
      </div>
    </div>
  );
}

function RecommendedVehicleShowcase({
  match,
  isSelected,
  onSelect,
}: {
  match: VehicleMatchItemDto;
  isSelected: boolean;
  onSelect: (id: string) => void;
}) {
  const { vehicle, tier, isPreferred, headline, reasons } = match;
  const style = TIER_STYLES[tier];
  const localImg = getVehicleImageAsset(vehicle.registrationNumber, vehicle.category);
  const uploadedImg = vehicle.images[0]?.startsWith('/images/uploads/')
    ? vehicle.images[0]
    : null;
  const primaryImage = uploadedImg ?? localImg.src;

  return (
    <article className="card-architectural group overflow-visible">
      {/* 3D Pop-Out Wrapped Ribbon Matching Site-Wide Ribbons */}
      <div className="pointer-events-none absolute top-4 -left-2 z-20">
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

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left 6 Cols: Full 3:2 Landscape Photo (Zero Cropping) */}
        <div className="relative aspect-[3/2] w-full overflow-hidden bg-muted lg:col-span-6 lg:aspect-auto lg:min-h-[340px]">
          <CatalogImage
            src={primaryImage}
            alt={`${vehicle.name} — ${vehicle.make} ${vehicle.model}`}
            width={900}
            height={600}
            sizes="(max-width: 1024px) 100vw, 600px"
            className="h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/10"
          />
        </div>

        {/* Right 6 Cols: Spacious Vehicle Details */}
        <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-serif text-2xl font-bold text-foreground sm:text-3xl">
                    {vehicle.name}
                  </h3>
                  {isPreferred && (
                    <span className="border border-brand/30 bg-brand/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand dark:text-[#fce7a2]">
                      Your Pick
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs font-medium text-muted-foreground">
                  {vehicle.make} {vehicle.model} &middot; {vehicle.category}
                </p>
              </div>

              <span
                className={cn(
                  'inline-flex shrink-0 items-center gap-1.5 border px-3 py-1 text-[11px] font-bold uppercase tracking-wider',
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

            <p className="mt-4 text-sm font-semibold text-foreground">{headline}</p>

            <ul className="mt-2.5 space-y-1.5 text-xs text-muted-foreground">
              {reasons.map((reason) => (
                <li key={reason} className="flex items-start gap-2">
                  <Check className="mt-0.5 size-3.5 shrink-0 text-brand dark:text-[#f5c542]" />
                  <span>{reason}</span>
                </li>
              ))}
            </ul>

            {/* 4-Column Exact Capacity Matrix */}
            <div className="mt-6 grid grid-cols-4 divide-x divide-border border border-border bg-background/60 py-3 text-center">
              <div className="px-1">
                <Users className="mx-auto size-4 text-brand dark:text-[#f29ea7]" />
                <span className="mt-1 block text-sm font-bold text-foreground">
                  {vehicle.passengerCapacity}
                </span>
                <span className="block text-[9px] uppercase tracking-wider text-muted-foreground">
                  Guests
                </span>
              </div>
              <div className="px-1">
                <Luggage className="mx-auto size-4 text-brand dark:text-[#f29ea7]" />
                <span className="mt-1 block text-sm font-bold text-foreground">
                  {vehicle.largeLuggageCap}
                </span>
                <span className="block text-[9px] uppercase tracking-wider text-muted-foreground">
                  Large
                </span>
              </div>
              <div className="px-1">
                <Briefcase className="mx-auto size-4 text-brand dark:text-[#f29ea7]" />
                <span className="mt-1 block text-sm font-bold text-foreground">
                  {vehicle.mediumLuggageCap}
                </span>
                <span className="block text-[9px] uppercase tracking-wider text-muted-foreground">
                  Medium
                </span>
              </div>
              <div className="px-1">
                <ShieldCheck className="mx-auto size-4 text-brand dark:text-[#f29ea7]" />
                <span className="mt-1 block text-sm font-bold text-foreground">
                  {vehicle.cabinLuggageCap}
                </span>
                <span className="block text-[9px] uppercase tracking-wider text-muted-foreground">
                  Cabin
                </span>
              </div>
            </div>

            {/* Facilities */}
            {vehicle.facilities.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
                {vehicle.facilities.slice(0, 4).map((feat) => (
                  <span key={feat} className="inline-flex items-center gap-1.5">
                    <span className="size-1.5 rotate-45 bg-[#c99738]" />
                    {feat}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="mt-6 flex justify-center border-t border-border/80 pt-5 sm:justify-start">
            <button
              type="button"
              onClick={() => onSelect(vehicle.id)}
              className={cn(
                'inline-flex cursor-pointer items-center justify-center gap-2 px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.15em]',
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
                'Select This Vehicle'
              )}
            </button>
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="h-[3px] w-full bg-gradient-to-r from-brand via-[#f5c542] to-brand"
      />
    </article>
  );
}

export function SmartTripPlannerClient({
  destinations,
  packages,
  vehicles,
  preselection,
}: SmartTripPlannerClientProps) {
  const initialPackage = useMemo(
    () =>
      preselection.packageSlug
        ? packages.find((p) => p.slug === preselection.packageSlug) ?? null
        : null,
    [packages, preselection.packageSlug]
  );

  const initialDestination = useMemo(
    () =>
      preselection.destinationSlug
        ? destinations.find((d) => d.slug === preselection.destinationSlug) ?? null
        : null,
    [destinations, preselection.destinationSlug]
  );

  const initialVehicle = useMemo(
    () =>
      preselection.vehicleId
        ? vehicles.find(
            (v) => v.id === preselection.vehicleId || v.registrationNumber === preselection.vehicleId
          ) ?? null
        : null,
    [vehicles, preselection.vehicleId]
  );

  const plannerTopRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState<PlannerStep>(1);
  const [maxUnlockedStep, setMaxUnlockedStep] = useState<PlannerStep>(1);
  const [step1Warning, setStep1Warning] = useState<string | null>(null);

  const [tripMode, setTripMode] = useState<TripMode>(initialPackage ? 'package' : 'custom');
  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(
    initialPackage?.id ?? null
  );
  const [selectedStopIds, setSelectedStopIds] = useState<string[]>(() => {
    if (initialPackage?.stops && initialPackage.stops.length > 0) {
      return initialPackage.stops.map((s) => s.destinationId);
    }
    if (initialDestination) {
      return [initialDestination.id];
    }
    return [];
  });

  const [destSearch, setDestSearch] = useState('');
  const [pkgSearch, setPkgSearch] = useState('');
  const [visiblePkgCount, setVisiblePkgCount] = useState(6);

  // Step 2: Dates, Travelers & Luggage
  const [tripDays, setTripDays] = useState<number>(
    preselection.days ?? initialPackage?.durationDays ?? 7
  );
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [adults, setAdults] = useState<number>(preselection.guests ?? 1);
  const [children, setChildren] = useState<number>(0);
  const [largeBags, setLargeBags] = useState<number>(preselection.bags ?? 0);
  const [mediumBags, setMediumBags] = useState<number>(0);
  const [cabinBags, setCabinBags] = useState<number>(0);

  // Live API states
  const [routeEstimate, setRouteEstimate] = useState<RouteEstimateDto | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);

  const [matchResult, setMatchResult] = useState<VehicleMatchResultDto | null>(null);
  const [matchLoading, setMatchLoading] = useState(false);
  const [matchError, setMatchError] = useState<string | null>(null);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(
    initialVehicle?.id ?? null
  );

  const destById = useMemo(() => {
    const map = new Map<string, DestinationDto>();
    for (const d of destinations) map.set(d.id, d);
    return map;
  }, [destinations]);

  const selectedPackage = useMemo(
    () => packages.find((p) => p.id === selectedPackageId) ?? null,
    [packages, selectedPackageId]
  );

  const filteredDestinations = useMemo(() => {
    const q = destSearch.trim().toLowerCase();
    if (!q) return destinations;
    return destinations.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.region.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q)
    );
  }, [destinations, destSearch]);

  const filteredPackages = useMemo(() => {
    const q = pkgSearch.trim().toLowerCase();
    if (!q) return packages;
    return packages.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q)
    );
  }, [packages, pkgSearch]);

  const handleStartDateChange = (nextStart: string) => {
    setStartDate(nextStart);
    const days = diffDaysInclusive(nextStart, endDate);
    if (days !== null) setTripDays(days);
    if (nextStart && endDate && endDate < nextStart) {
      setMatchError('Return date must be on or after the start date.');
    } else {
      setMatchError(null);
    }
  };

  const handleEndDateChange = (nextEnd: string) => {
    setEndDate(nextEnd);
    const days = diffDaysInclusive(startDate, nextEnd);
    if (days !== null) setTripDays(days);
    if (startDate && nextEnd && nextEnd < startDate) {
      setMatchError('Return date must be on or after the start date.');
    } else {
      setMatchError(null);
    }
  };

  // Live route estimation via POST /api/public/planner/estimate-route
  useEffect(() => {
    if (selectedStopIds.length === 0) {
      return;
    }

    let cancelled = false;

    estimatePlannerRoute({
      destinationIds: selectedStopIds,
      tripDays,
    })
      .then((data) => {
        if (!cancelled) {
          setRouteEstimate(data);
          setRouteError(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setRouteError(
            err instanceof Error ? err.message : 'Could not calculate driving time right now.'
          );
        }
      })
      .finally(() => {
        if (!cancelled) setRouteLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedStopIds, tripDays]);

  // Live vehicle matching via POST /api/public/planner/match-vehicles
  useEffect(() => {
    if (startDate && endDate && endDate < startDate) {
      return;
    }

    let cancelled = false;

    matchPlannerVehicles({
      adults,
      children,
      largeBags,
      mediumBags,
      cabinBags,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      preferredVehicleId: initialVehicle?.id || undefined,
    })
      .then((data) => {
        if (cancelled) return;
        setMatchResult(data);
        setMatchError(null);
        setSelectedVehicleId((prev) => {
          if (prev) {
            const stillValid = data.matches.find(
              (m) =>
                m.vehicle.id === prev &&
                (m.tier === 'BEST_FIT' || m.tier === 'TIGHT_FIT')
            );
            if (stillValid) return prev;
          }
          return data.recommendedVehicleId;
        });
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setMatchError(
            err instanceof Error ? err.message : 'Could not match vehicles right now.'
          );
        }
      })
      .finally(() => {
        if (!cancelled) setMatchLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [adults, children, largeBags, mediumBags, cabinBags, startDate, endDate, initialVehicle?.id]);

  const isStep1Complete =
    tripMode === 'package' ? Boolean(selectedPackageId) : selectedStopIds.length > 0;

  const goToStep = (nextStep: PlannerStep) => {
    if (nextStep > step) {
      if (step === 1 && !isStep1Complete) {
        setStep1Warning(
          tripMode === 'package'
            ? 'Please select a tour package before moving to Step 2.'
            : 'Please add at least one Sri Lanka destination stop before moving to Step 2.'
        );
        return;
      }
      if (step === 2 && startDate && endDate && endDate < startDate) {
        setMatchError('Departure date must be on or after the arrival date.');
        return;
      }
    }

    setStep1Warning(null);
    setStep(nextStep);
    setMaxUnlockedStep((prev) => (nextStep > prev ? nextStep : prev));
    requestAnimationFrame(() => {
      plannerTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleSelectPackage = (pkg: TourPackageDto) => {
    setSelectedPackageId(pkg.id);
    setStep1Warning(null);
    setTripDays(pkg.durationDays);
    if (pkg.stops && pkg.stops.length > 0) {
      setSelectedStopIds(pkg.stops.map((s) => s.destinationId));
    }
  };

  const handleAddStop = (destId: string) => {
    setStep1Warning(null);
    setSelectedStopIds((prev) => {
      if (prev.length >= 12) return prev;
      return [...prev, destId];
    });
  };

  const handleRemoveStop = (index: number) => {
    setSelectedStopIds((prev) => prev.filter((_, i) => i !== index));
  };

  const handleMoveStop = (index: number, direction: -1 | 1) => {
    setSelectedStopIds((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const temp = next[index]!;
      next[index] = next[target]!;
      next[target] = temp;
      return next;
    });
  };

  const selectedVehicle = useMemo(
    () =>
      matchResult?.matches.find((m) => m.vehicle.id === selectedVehicleId)?.vehicle ??
      vehicles.find((v) => v.id === selectedVehicleId) ??
      null,
    [matchResult, selectedVehicleId, vehicles]
  );

  const recommendedMatch = useMemo(() => {
    if (!matchResult) return null;
    return (
      matchResult.matches.find((m) => m.isRecommended) ??
      matchResult.matches.find((m) => m.tier === 'BEST_FIT' || m.tier === 'TIGHT_FIT') ??
      null
    );
  }, [matchResult]);

  const totalGuests = adults + children;
  const totalBags = largeBags + mediumBags + cabinBags;

  const quoteHref = useMemo(() => {
    const query: Record<string, string> = {
      mode: tripMode,
      days: String(tripDays),
      adults: String(adults),
      children: String(children),
      largeBags: String(largeBags),
      mediumBags: String(mediumBags),
      cabinBags: String(cabinBags),
    };
    if (tripMode === 'package' && selectedPackage) {
      query.package = selectedPackage.title;
    }
    if (selectedStopIds.length > 0) {
      const stopNames = selectedStopIds
        .map((id) => destById.get(id)?.name)
        .filter((n): n is string => Boolean(n));
      if (stopNames.length > 0) {
        query.stops = stopNames.join('|');
      }
    }
    if (startDate) query.startDate = startDate;
    if (endDate) query.endDate = endDate;
    if (selectedVehicle) {
      query.vehicleId = selectedVehicle.id;
      query.vehicle = `${selectedVehicle.name} (${selectedVehicle.make} ${selectedVehicle.model})`;
    }
    return { pathname: '/planner/quote', query };
  }, [
    tripMode,
    tripDays,
    adults,
    children,
    largeBags,
    mediumBags,
    cabinBags,
    selectedPackage,
    selectedStopIds,
    destById,
    startDate,
    endDate,
    selectedVehicle,
  ]);

  const steps: { num: PlannerStep; code: string; label: string; sub: string }[] = [
    { num: 1, code: '01', label: 'Route & Stops', sub: 'Package or custom places' },
    { num: 2, code: '02', label: 'Dates, Guests & Bags', sub: 'Travelers & suitcase sizes' },
    { num: 3, code: '03', label: 'Vehicle Match', sub: 'Best private vehicle fit' },
    { num: 4, code: '04', label: 'Quote Summary', sub: 'Review & request quote' },
  ];

  return (
    <div
      ref={plannerTopRef}
      className="mx-auto max-w-7xl scroll-mt-24 px-4 py-10 sm:px-6 lg:px-8 lg:py-14"
    >
      {/* Unified Connected 4-Step Progress Bar (Future Steps Locked Until Previous Step Completed) */}
      <nav
        aria-label="Trip planner steps"
        className="card-surface mb-10 grid grid-cols-2 divide-x divide-y divide-border lg:grid-cols-4 lg:divide-y-0"
      >
        {steps.map((s) => {
          const active = step === s.num;
          const completed = step > s.num || (s.num < maxUnlockedStep && !active);
          const isLocked = s.num > maxUnlockedStep;
          return (
            <button
              key={s.num}
              type="button"
              disabled={isLocked}
              aria-disabled={isLocked}
              onClick={() => {
                if (!isLocked) goToStep(s.num);
              }}
              className={cn(
                'relative flex items-center gap-3.5 px-4 py-4 text-left transition-colors sm:px-5',
                active
                  ? 'cursor-default bg-brand/[0.04]'
                  : isLocked
                    ? 'cursor-not-allowed bg-card opacity-45'
                    : 'cursor-pointer bg-card hover:bg-muted/40'
              )}
            >
              <span
                className={cn(
                  'flex size-8 shrink-0 items-center justify-center font-mono text-xs font-bold transition-colors',
                  active
                    ? 'bg-brand text-[#fce7a2]'
                    : completed
                      ? 'bg-brand/15 text-brand dark:text-[#f5c542]'
                      : 'border border-border bg-background text-muted-foreground'
                )}
              >
                {completed ? <Check className="size-4" /> : s.code}
              </span>
              <div className="min-w-0">
                <p
                  className={cn(
                    'truncate text-xs font-bold uppercase tracking-[0.12em]',
                    active ? 'text-brand dark:text-[#f5c542]' : 'text-foreground'
                  )}
                >
                  {s.label}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                  {s.sub}
                </p>
              </div>
              {active && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-brand via-[#f5c542] to-brand"
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* ── STEP 1: ROUTE & STOPS ─────────────────────────────────────────── */}
      {step === 1 && (
        <div className="space-y-8">
          {/* Editorial Header + Inline Mode Switcher */}
          <div className="flex flex-col items-center justify-between gap-5 border-b border-border pb-6 text-center md:flex-row md:items-end md:text-left">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand dark:text-[#f5c542]">
                Step 01 &mdash; Route &amp; Stops
              </p>
              <h2 className="mt-1.5 font-serif text-3xl font-bold tracking-tight text-foreground">
                Plan Your Sri Lanka Route
              </h2>
              <p className="mt-1.5 max-w-xl text-sm text-muted-foreground">
                Build your own multi-stop itinerary with live driving times, or start from a ready-made tour package.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setTripMode('custom')}
                className={cn(
                  'inline-flex cursor-pointer items-center gap-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em]',
                  tripMode === 'custom'
                    ? 'btn-architectural bg-brand text-white'
                    : 'btn-architectural-outline border border-border bg-card text-muted-foreground hover:border-brand hover:text-brand'
                )}
              >
                <MapPin className="size-3.5" />
                Custom Route
              </button>
              <button
                type="button"
                onClick={() => setTripMode('package')}
                className={cn(
                  'inline-flex cursor-pointer items-center gap-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em]',
                  tripMode === 'package'
                    ? 'btn-architectural bg-brand text-white'
                    : 'btn-architectural-outline border border-border bg-card text-muted-foreground hover:border-brand hover:text-brand'
                )}
              >
                <Compass className="size-3.5" />
                Tour Package
              </button>
            </div>
          </div>

          {/* Tour Package Mode */}
          {tripMode === 'package' && (
            <div className="space-y-6">
              <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
                <p className="text-xs font-medium text-muted-foreground">
                  Showing <strong className="text-foreground">{Math.min(visiblePkgCount, filteredPackages.length)}</strong> of{' '}
                  <strong className="text-foreground">{filteredPackages.length}</strong> tour packages
                </p>
                <div className="relative w-full sm:w-72">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    value={pkgSearch}
                    onChange={(e) => {
                      setPkgSearch(e.target.value);
                      setVisiblePkgCount(6);
                    }}
                    placeholder="Search packages by name or style..."
                    className="w-full border border-border bg-card py-2.5 pr-4 pl-10 text-xs text-foreground placeholder:text-muted-foreground focus:border-brand focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {filteredPackages.slice(0, visiblePkgCount).map((pkg) => {
                  const active = selectedPackageId === pkg.id;
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => handleSelectPackage(pkg)}
                      className={cn(
                        'card-architectural group flex cursor-pointer flex-col justify-between p-6 text-left',
                        active && '!border-brand ring-1 ring-brand/30'
                      )}
                    >
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-brand via-[#f5c542] to-brand"
                        />
                      )}
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand dark:text-[#f5c542]">
                            {pkg.category}
                          </span>
                          <span className="border border-border bg-background px-2 py-0.5 font-mono text-[10px] font-semibold text-muted-foreground">
                            {pkg.durationDays}D / {pkg.durationNights}N
                          </span>
                        </div>
                        <h3 className="mt-2.5 font-serif text-lg font-bold text-foreground transition-colors group-hover:text-brand dark:group-hover:text-[#fce7a2]">
                          {pkg.title}
                        </h3>
                        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                          {pkg.summary}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-border/80 pt-3.5 text-xs">
                        <span className="font-bold text-foreground">
                          From ${pkg.startingPrice}
                        </span>
                        <span
                          className={cn(
                            'inline-flex items-center gap-1 font-semibold uppercase tracking-wider',
                            active ? 'text-brand dark:text-[#f5c542]' : 'text-muted-foreground group-hover:text-brand'
                          )}
                        >
                          {active ? (
                            <>
                              <Check className="size-3.5" /> Selected
                            </>
                          ) : (
                            'Select →'
                          )}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {visiblePkgCount < filteredPackages.length && (
                <div className="flex justify-center pt-2">
                  <button
                    type="button"
                    onClick={() => setVisiblePkgCount((c) => c + 6)}
                    className="btn-architectural-outline cursor-pointer border border-border bg-card px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] text-foreground hover:border-brand hover:text-brand"
                  >
                    Show More Packages
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Custom Route Mode: Balanced 12-Col Split (Picker + Live Route Timeline) */}
          {tripMode === 'custom' && (
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
              {/* Left 7 Cols: Searchable Destinations */}
              <div className="card-surface overflow-hidden lg:col-span-7">
                <div
                  aria-hidden="true"
                  className="h-[3px] w-full bg-gradient-to-r from-brand via-[#f5c542] to-brand"
                />
                <div className="p-6">
                <div className="flex flex-col gap-3 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
                  <div>
                    <h3 className="font-serif text-xl font-bold text-foreground">
                      Pick Your Stops
                    </h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Click destinations in the order you want to travel (up to 12 stops).
                    </p>
                  </div>
                  <div className="relative w-full sm:w-60">
                    <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="text"
                      value={destSearch}
                      onChange={(e) => setDestSearch(e.target.value)}
                      placeholder="Search Sigiriya, Ella..."
                      className="w-full border border-border bg-background py-2 pr-3 pl-9 text-xs text-foreground placeholder:text-muted-foreground focus:border-brand focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-5 grid max-h-[430px] grid-cols-1 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
                  {filteredDestinations.map((dest) => {
                    const isAdded = selectedStopIds.includes(dest.id);
                    return (
                      <button
                        key={dest.id}
                        type="button"
                        onClick={() => handleAddStop(dest.id)}
                        className={cn(
                          'flex cursor-pointer items-center justify-between gap-2.5 border px-3.5 py-3 text-left transition-all',
                          isAdded
                            ? 'border-brand/60 bg-brand/[0.04]'
                            : 'border-border bg-background/70 hover:border-brand/45 hover:bg-card'
                        )}
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-foreground">
                            {dest.name}
                          </p>
                          <p className="truncate text-[11px] text-muted-foreground">
                            {dest.region}
                          </p>
                        </div>
                        <span className="flex size-7 shrink-0 items-center justify-center border border-border bg-card text-brand dark:text-[#f5c542]">
                          <Plus className="size-3.5" />
                        </span>
                      </button>
                    );
                  })}
                </div>
                </div>
              </div>

              {/* Right 5 Cols: Route Timeline & Live Drive-Time Card */}
              <div className="card-surface overflow-hidden lg:col-span-5">
                <div
                  aria-hidden="true"
                  className="h-[3px] w-full bg-gradient-to-r from-brand via-[#f5c542] to-brand"
                />
                <div className="p-6">
                  <div className="flex flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
                    <h3 className="font-serif text-xl font-bold text-foreground">
                      Your Route &amp; Drive Time
                    </h3>
                    {routeEstimate && (
                      <span
                        className={cn(
                          'border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider',
                          routeEstimate.paceLevel === 'RELAXED' &&
                            'border-emerald-600/30 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
                          routeEstimate.paceLevel === 'BALANCED' &&
                            'border-amber-600/30 bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
                          routeEstimate.paceLevel === 'PACKED' &&
                            'border-rose-600/30 bg-rose-50 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                        )}
                      >
                        {routeEstimate.paceLevel === 'RELAXED'
                          ? 'Relaxed'
                          : routeEstimate.paceLevel === 'BALANCED'
                            ? 'Balanced'
                            : 'Busy Pace'}
                      </span>
                    )}
                  </div>

                  {selectedStopIds.length === 0 ? (
                    <div className="mt-6 border border-dashed border-border bg-background/60 p-6 text-center">
                      <MapPin className="mx-auto size-6 text-muted-foreground/60" />
                      <p className="mt-2 text-xs font-semibold text-foreground">
                        No stops added yet
                      </p>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        Click destinations on the left to build your route and see live road distances.
                      </p>
                    </div>
                  ) : (
                    <div className="mt-5 space-y-5">
                      <ol className="space-y-2">
                        {selectedStopIds.map((id, idx) => {
                          const d = destById.get(id);
                          if (!d) return null;
                          return (
                            <li
                              key={`${id}-${idx}`}
                              className="flex items-center justify-between gap-2 border border-border bg-background/70 px-3 py-2.5 text-xs"
                            >
                              <div className="flex min-w-0 items-center gap-2.5">
                                <span className="flex size-5 shrink-0 items-center justify-center bg-brand font-mono text-[10px] font-bold text-[#fce7a2]">
                                  {idx + 1}
                                </span>
                                <span className="truncate font-semibold text-foreground">
                                  {d.name}
                                </span>
                              </div>
                              <div className="flex shrink-0 items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleMoveStop(idx, -1)}
                                  disabled={idx === 0}
                                  aria-label="Move stop up"
                                  className="cursor-pointer p-1 text-muted-foreground hover:text-brand disabled:opacity-30"
                                >
                                  <ArrowUp className="size-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleMoveStop(idx, 1)}
                                  disabled={idx === selectedStopIds.length - 1}
                                  aria-label="Move stop down"
                                  className="cursor-pointer p-1 text-muted-foreground hover:text-brand disabled:opacity-30"
                                >
                                  <ArrowDown className="size-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveStop(idx)}
                                  aria-label="Remove stop"
                                  className="cursor-pointer p-1 text-muted-foreground hover:text-rose-600"
                                >
                                  <Trash2 className="size-3.5" />
                                </button>
                              </div>
                            </li>
                          );
                        })}
                      </ol>

                      {routeLoading && (
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Loader2 className="size-4 animate-spin text-brand" />
                          Calculating road distances...
                        </div>
                      )}

                      {routeError && (
                        <p className="text-xs text-rose-600 dark:text-rose-400">{routeError}</p>
                      )}

                      {!routeLoading && routeEstimate && (
                        <div className="space-y-4 border-t border-border pt-4">
                          <p className="text-xs leading-relaxed text-muted-foreground">
                            {routeEstimate.paceSummary}
                          </p>

                          {routeEstimate.legs.length > 0 && (
                            <>
                              <div className="grid grid-cols-3 divide-x divide-border border border-border bg-background/60 py-2.5 text-center">
                                <div>
                                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                                    Distance
                                  </p>
                                  <p className="mt-0.5 text-xs font-bold text-foreground">
                                    {routeEstimate.totalDistanceKm} km
                                  </p>
                                </div>
                                <div>
                                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                                    Driving
                                  </p>
                                  <p className="mt-0.5 text-xs font-bold text-foreground">
                                    {formatMinutes(routeEstimate.totalDurationMinutes)}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                                    Suggested
                                  </p>
                                  <p className="mt-0.5 text-xs font-bold text-foreground">
                                    {routeEstimate.recommendedMinDays}+ Days
                                  </p>
                                </div>
                              </div>

                              <ul className="space-y-1.5 text-[11px]">
                                {routeEstimate.legs.map((leg, i) => (
                                  <li
                                    key={`${leg.fromId}-${leg.toId}-${i}`}
                                    className="flex items-center justify-between gap-2 text-muted-foreground"
                                  >
                                    <span className="truncate font-medium text-foreground">
                                      {leg.fromName} &rarr; {leg.toName}
                                    </span>
                                    <span className="inline-flex shrink-0 items-center gap-2">
                                      <span className="inline-flex items-center gap-1">
                                        <Navigation className="size-3 text-brand dark:text-[#f5c542]" />
                                        {leg.distanceKm} km
                                      </span>
                                      <span className="inline-flex items-center gap-1">
                                        <Clock className="size-3 text-brand dark:text-[#f5c542]" />
                                        {formatMinutes(leg.durationMinutes)}
                                      </span>
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Step 1 Footer */}
          <div className="flex flex-col items-center gap-3 border-t border-border pt-6 sm:flex-row sm:justify-between">
            <div className="text-center sm:text-left">
              {step1Warning && (
                <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                  {step1Warning}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => goToStep(2)}
              className="btn-architectural inline-flex cursor-pointer items-center gap-2 bg-brand px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white"
            >
              Next: Dates, Guests &amp; Bags
              <ArrowRight className="size-4" />
            </button>
          </div>
        </div>
      )}

      {/* ── STEP 2: DATES, TRAVELERS & LUGGAGE ────────────────────────────── */}
      {step === 2 && (
        <div className="space-y-8">
          <div className="border-b border-border pb-6 text-center md:text-left">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand dark:text-[#f5c542]">
              Step 02 &mdash; Dates, Guests &amp; Bags
            </p>
            <h2 className="mt-1.5 font-serif text-3xl font-bold tracking-tight text-foreground">
              Tell Us Your Dates, Group &amp; Luggage
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">
              We check real passenger seats, suitcase limits, and vehicle service dates so your trip is comfortable from day one.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left 5 Cols: Travel Dates Card */}
            <div className="card-surface overflow-hidden lg:col-span-5">
              <div
                aria-hidden="true"
                className="h-[3px] w-full bg-gradient-to-r from-brand via-[#f5c542] to-brand"
              />
              <div className="p-6 sm:p-7">
                <div className="text-center sm:text-left">
                  <h3 className="font-serif text-xl font-bold text-foreground">
                    Travel Dates &amp; Length
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Optional — leave blank if your dates are still flexible.
                  </p>
                </div>

                <div className="mt-6 space-y-4">
                  <div>
                    <label
                      htmlFor="planner-start-date"
                      className="block text-xs font-semibold text-foreground"
                    >
                      Arrival Date
                    </label>
                    <input
                      id="planner-start-date"
                      type="date"
                      value={startDate}
                      onChange={(e) => handleStartDateChange(e.target.value)}
                      className="mt-1.5 w-full border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-brand focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="planner-end-date"
                      className="block text-xs font-semibold text-foreground"
                    >
                      Departure Date
                    </label>
                    <input
                      id="planner-end-date"
                      type="date"
                      value={endDate}
                      min={startDate || undefined}
                      onChange={(e) => handleEndDateChange(e.target.value)}
                      className="mt-1.5 w-full border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-brand focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="planner-days"
                      className="block text-xs font-semibold text-foreground"
                    >
                      Total Trip Days
                    </label>
                    <input
                      id="planner-days"
                      type="number"
                      min={1}
                      max={30}
                      value={tripDays}
                      onChange={(e) =>
                        setTripDays(Math.max(1, Math.min(30, Number(e.target.value) || 1)))
                      }
                      className="mt-1.5 w-full border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-brand focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right 7 Cols: Travelers & Luggage Steppers */}
            <div className="card-surface overflow-hidden lg:col-span-7">
              <div
                aria-hidden="true"
                className="h-[3px] w-full bg-gradient-to-r from-brand via-[#f5c542] to-brand"
              />
              <div className="p-6 sm:p-7">
                <div className="text-center sm:text-left">
                  <h3 className="font-serif text-xl font-bold text-foreground">
                    Travelers &amp; Suitcase Count
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Count every passenger and bag so we pick a vehicle with proper boot space.
                  </p>
                </div>

              <div className="mt-6 space-y-6">
                <div>
                  <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                    Travelers ({totalGuests} total)
                  </p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <CounterCard
                      label="Adults"
                      hint="Ages 12 and above"
                      value={adults}
                      min={1}
                      max={30}
                      onChange={setAdults}
                    />
                    <CounterCard
                      label="Children"
                      hint="Ages 0 – 11"
                      value={children}
                      min={0}
                      max={20}
                      onChange={setChildren}
                    />
                  </div>
                </div>

                <div>
                  <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                    Luggage ({totalBags} bags total)
                  </p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <CounterCard
                      label="Large Suitcases"
                      hint="28–30 inch check-in"
                      value={largeBags}
                      min={0}
                      max={25}
                      onChange={setLargeBags}
                    />
                    <CounterCard
                      label="Medium Bags"
                      hint="24 inch medium"
                      value={mediumBags}
                      min={0}
                      max={25}
                      onChange={setMediumBags}
                    />
                    <CounterCard
                      label="Cabin Bags"
                      hint="Carry-on & packs"
                      value={cabinBags}
                      min={0}
                      max={25}
                      onChange={setCabinBags}
                    />
                  </div>
                </div>
              </div>
              </div>
            </div>
          </div>

          {/* Step 2 Footer */}
          <div className="flex flex-col-reverse items-center gap-3 border-t border-border pt-6 sm:flex-row sm:justify-between">
            <button
              type="button"
              onClick={() => goToStep(1)}
              className="btn-architectural-outline inline-flex cursor-pointer items-center gap-2 border border-border bg-card px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-foreground hover:border-brand hover:text-brand"
            >
              &larr; Back to Route
            </button>
            <button
              type="button"
              onClick={() => goToStep(3)}
              className="btn-architectural inline-flex cursor-pointer items-center gap-2 bg-brand px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white"
            >
              Match My Vehicle
              <ArrowRight className="size-4" />
            </button>
          </div>
        </div>
      )}

      {/* ── STEP 3: RECOMMENDED VEHICLE MATCH ─────────────────────────────── */}
      {step === 3 && (
        <div className="space-y-8">
          <div className="flex flex-col items-center justify-between gap-4 border-b border-border pb-6 text-center md:flex-row md:items-end md:text-left">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand dark:text-[#f5c542]">
                Step 03 &mdash; Vehicle Match
              </p>
              <h2 className="mt-1.5 font-serif text-3xl font-bold tracking-tight text-foreground">
                Your Best Vehicle Match
              </h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Matched for <strong className="text-foreground">{totalGuests}</strong>{' '}
                {totalGuests === 1 ? 'traveler' : 'travelers'} and{' '}
                <strong className="text-foreground">{totalBags}</strong>{' '}
                {totalBags === 1 ? 'bag' : 'bags'} ({largeBags} large, {mediumBags} medium,{' '}
                {cabinBags} cabin)
                {startDate && endDate ? ` · ${startDate} to ${endDate}` : ''}.
              </p>
            </div>
            <button
              type="button"
              onClick={() => goToStep(2)}
              className="btn-architectural-outline shrink-0 cursor-pointer border border-border bg-card px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-foreground hover:border-brand hover:text-brand"
            >
              Adjust Guests / Bags
            </button>
          </div>

          {matchLoading && (
            <div className="flex items-center justify-center gap-2.5 border border-border bg-card py-16 text-sm text-muted-foreground">
              <Loader2 className="size-5 animate-spin text-brand" />
              Matching your group and suitcases against our live fleet...
            </div>
          )}

          {matchError && (
            <p className="border border-rose-500/30 bg-rose-50 p-4 text-xs text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
              {matchError}
            </p>
          )}

          {!matchLoading && matchResult && (
            recommendedMatch ? (
              <RecommendedVehicleShowcase
                match={recommendedMatch}
                isSelected={selectedVehicleId === recommendedMatch.vehicle.id}
                onSelect={setSelectedVehicleId}
              />
            ) : (
              <div className="border border-border bg-card p-10 text-center">
                <Car className="mx-auto size-10 text-brand dark:text-[#f5c542]" />
                <h3 className="mt-4 font-serif text-2xl font-bold text-foreground">
                  Custom Group Transport Needed
                </h3>
                <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
                  No single vehicle fits {totalGuests} travelers and {totalBags} bags on these dates. Continue to the next step and our Colombo team will arrange a custom coach or multi-vehicle setup for your group.
                </p>
              </div>
            )
          )}

          {/* Step 3 Footer */}
          <div className="flex flex-col-reverse items-center gap-3 border-t border-border pt-6 sm:flex-row sm:justify-between">
            <button
              type="button"
              onClick={() => goToStep(2)}
              className="btn-architectural-outline inline-flex cursor-pointer items-center gap-2 border border-border bg-card px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-foreground hover:border-brand hover:text-brand"
            >
              &larr; Back to Guests &amp; Bags
            </button>
            <button
              type="button"
              onClick={() => goToStep(4)}
              className="btn-architectural inline-flex cursor-pointer items-center gap-2 bg-brand px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white"
            >
              Continue to Request Quote
              <ArrowRight className="size-4" />
            </button>
          </div>
        </div>
      )}

      {/* ── STEP 4: FULL-WIDTH EDITORIAL TRIP SUMMARY & QUOTE DOSSIER ─────── */}
      {step === 4 && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
            {/* Left 7 Cols: Crisp White Trip Summary Card */}
            <div className="card-surface flex flex-col justify-between overflow-hidden lg:col-span-7">
              <div>
                <div
                  aria-hidden="true"
                  className="h-[3px] w-full bg-gradient-to-r from-brand via-[#f5c542] to-brand"
                />
                <div className="p-6 sm:p-8 lg:p-10">
                  <div className="text-center sm:text-left">
                    <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-brand dark:text-[#f5c542]">
                      Your Trip Summary
                    </p>
                    <h2 className="mt-1.5 font-serif text-3xl font-bold text-foreground">
                      Sri Lanka Plan
                    </h2>
                  </div>

                  <dl className="mt-7 grid grid-cols-1 gap-6 border-t border-border pt-6 text-sm sm:grid-cols-2">
                    <div className="flex items-start gap-3">
                      <MapPin className="mt-0.5 size-4 shrink-0 text-brand dark:text-[#f5c542]" />
                      <div className="min-w-0 flex-1">
                        <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                          {tripMode === 'package' ? 'Selected Package' : 'Route Stops'}
                        </dt>
                        <dd className="mt-1 font-semibold text-foreground">
                          {tripMode === 'package' && selectedPackage ? (
                            selectedPackage.title
                          ) : selectedStopIds.length > 0 ? (
                            selectedStopIds
                              .map((id) => destById.get(id)?.name)
                              .filter(Boolean)
                              .join(' → ')
                          ) : (
                            <span className="font-normal text-muted-foreground">
                              Custom Sri Lanka route
                            </span>
                          )}
                        </dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Calendar className="mt-0.5 size-4 shrink-0 text-brand dark:text-[#f5c542]" />
                      <div>
                        <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                          Dates &amp; Length
                        </dt>
                        <dd className="mt-1 font-semibold text-foreground">
                          {startDate && endDate
                            ? `${startDate} to ${endDate} (${tripDays} ${tripDays === 1 ? 'day' : 'days'})`
                            : `${tripDays} ${tripDays === 1 ? 'Day' : 'Days'} (flexible dates)`}
                        </dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Users className="mt-0.5 size-4 shrink-0 text-brand dark:text-[#f5c542]" />
                      <div>
                        <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                          Travelers
                        </dt>
                        <dd className="mt-1 font-semibold text-foreground">
                          {adults} {adults === 1 ? 'Adult' : 'Adults'}
                          {children > 0
                            ? `, ${children} ${children === 1 ? 'Child' : 'Children'}`
                            : ''}
                        </dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Luggage className="mt-0.5 size-4 shrink-0 text-brand dark:text-[#f5c542]" />
                      <div>
                        <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                          Luggage ({totalBags} total)
                        </dt>
                        <dd className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-foreground">
                          <span className="inline-flex items-center gap-1.5 font-semibold">
                            <Luggage className="size-3.5 text-muted-foreground" />
                            {largeBags} Large
                          </span>
                          <span className="inline-flex items-center gap-1.5 font-semibold">
                            <Briefcase className="size-3.5 text-muted-foreground" />
                            {mediumBags} Med
                          </span>
                          <span className="inline-flex items-center gap-1.5 font-semibold">
                            <ShieldCheck className="size-3.5 text-muted-foreground" />
                            {cabinBags} Cabin
                          </span>
                        </dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 sm:col-span-2">
                      <Car className="mt-0.5 size-4 shrink-0 text-brand dark:text-[#f5c542]" />
                      <div>
                        <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                          Matched Vehicle
                        </dt>
                        <dd className="mt-1 font-semibold text-foreground">
                          {selectedVehicle ? (
                            `${selectedVehicle.name} (${selectedVehicle.make} ${selectedVehicle.model})`
                          ) : (
                            <span className="font-normal text-muted-foreground">
                              Custom group transport
                            </span>
                          )}
                        </dd>
                      </div>
                    </div>
                  </dl>
                </div>
              </div>

              {/* Quick Jump Links */}
              <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-border/80 bg-background/50 px-6 py-4 text-xs sm:justify-start sm:px-8 lg:px-10">
                <button
                  type="button"
                  onClick={() => goToStep(1)}
                  className="cursor-pointer font-semibold text-muted-foreground underline-offset-4 hover:text-brand hover:underline"
                >
                  Edit Route
                </button>
                <button
                  type="button"
                  onClick={() => goToStep(2)}
                  className="cursor-pointer font-semibold text-muted-foreground underline-offset-4 hover:text-brand hover:underline"
                >
                  Edit Dates &amp; Bags
                </button>
                <button
                  type="button"
                  onClick={() => goToStep(3)}
                  className="cursor-pointer font-semibold text-muted-foreground underline-offset-4 hover:text-brand hover:underline"
                >
                  Review Vehicle
                </button>
              </div>
            </div>

            {/* Right 5 Cols: Deep-Maroon Concierge Action Panel (Matches Tour Package Cards) */}
            <div className="flex flex-col justify-between border border-brand/25 bg-brand text-white shadow-md lg:col-span-5">
              <div>
                <div
                  aria-hidden="true"
                  className="h-[3px] w-full bg-gradient-to-r from-brand via-[#f5c542] to-brand"
                />
                <div className="p-6 sm:p-8 lg:p-10">
                  <div className="text-center sm:text-left">
                    <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#f5c542]">
                      Ready to Quote
                    </p>
                    <h3 className="mt-2 font-serif text-2xl font-bold text-[#fce7a2] sm:text-3xl">
                      Get Your Free Custom Quote
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-white/85">
                      Our Colombo travel desk will review your route, dates, and matched vehicle and send a clear, all-inclusive price within 12 hours.
                    </p>
                  </div>

                  <ul className="mt-6 space-y-3 border-t border-white/15 pt-6 text-xs text-white/90">
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="size-4 shrink-0 text-[#f5c542]" />
                      <span>No payment or account required</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="size-4 shrink-0 text-[#f5c542]" />
                      <span>Private driver &amp; exact matched vehicle</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="size-4 shrink-0 text-[#f5c542]" />
                      <span>Zero forced spice, gem, or souvenir stops</span>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="flex justify-center px-6 pb-6 sm:px-8 sm:pb-8 lg:px-10 lg:pb-10">
                <Link
                  href={quoteHref as unknown as Route}
                  className="btn-architectural inline-flex items-center justify-center gap-2 !border-brand bg-[#f5c542] px-8 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[#2a080d] hover:bg-[#fce7a2]"
                >
                  Request Custom Quote
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>
          </div>

          {/* Step 4 Footer */}
          <div className="flex justify-center border-t border-border pt-6 sm:justify-start">
            <button
              type="button"
              onClick={() => goToStep(3)}
              className="btn-architectural-outline inline-flex cursor-pointer items-center gap-2 border border-border bg-card px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-foreground hover:border-brand hover:text-brand"
            >
              &larr; Back to Vehicle Match
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
