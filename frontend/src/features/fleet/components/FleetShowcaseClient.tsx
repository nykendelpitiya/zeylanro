'use client';

import { useMemo, useState } from 'react';
import type { VehicleDto } from '@zeylanro/shared';
import {
  Briefcase,
  Car,
  Check,
  Luggage,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { EditorialLinkButton } from '@/components/common/EditorialLinkButton';
import { getVehicleImageAsset } from '@/data';
import { CatalogImage } from '@/features/catalog/components/CatalogImage';
import { cn } from '@/lib/utils';

interface FleetShowcaseClientProps {
  vehicles: VehicleDto[];
}

const INITIAL_VISIBLE = 6;
const LOAD_STEP = 3;

export function FleetShowcaseClient({ vehicles }: FleetShowcaseClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [visibleCount, setVisibleCount] = useState<number>(INITIAL_VISIBLE);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(vehicles.map((v) => v.category)));
    return ['all', ...unique];
  }, [vehicles]);

  const filteredVehicles = useMemo(() => {
    if (selectedCategory === 'all') return vehicles;
    return vehicles.filter(
      (v) => v.category.toLowerCase() === selectedCategory.toLowerCase()
    );
  }, [vehicles, selectedCategory]);

  const visibleVehicles = useMemo(
    () => filteredVehicles.slice(0, visibleCount),
    [filteredVehicles, visibleCount]
  );

  const hasMore = visibleCount < filteredVehicles.length;

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    setVisibleCount(INITIAL_VISIBLE);
  };

  return (
    <div>
      {/* Horizontally Swipeable Category Filter Bar */}
      <div className="border border-border bg-card p-3 sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="no-scrollbar flex items-center gap-3 overflow-x-auto pb-1.5 pl-2 pt-2 sm:overflow-visible sm:pb-0">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              const label = cat === 'all' ? 'All Vehicles' : cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryChange(cat)}
                  className={cn(
                    'shrink-0 cursor-pointer px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em]',
                    active
                      ? 'btn-architectural bg-brand text-white'
                      : 'btn-architectural-outline border border-border bg-background text-muted-foreground hover:border-brand hover:text-brand'
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <p className="text-center text-xs text-muted-foreground sm:text-right">
            Showing <strong className="text-foreground">{visibleVehicles.length}</strong> of{' '}
            <strong className="text-foreground">{filteredVehicles.length}</strong>{' '}
            {filteredVehicles.length === 1 ? 'vehicle' : 'vehicles'}
          </p>
        </div>
      </div>

      {/* Vehicle Cards Grid */}
      {visibleVehicles.length > 0 ? (
        <>
          <div className="mt-8 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {visibleVehicles.map((vehicle) => {
            const localVehicleImg = getVehicleImageAsset(
              vehicle.registrationNumber,
              vehicle.category
            );
            const uploadedImg = vehicle.images[0]?.startsWith('/images/uploads/')
              ? vehicle.images[0]
              : null;
            const primaryImage = uploadedImg ?? localVehicleImg.src;
            return (
              <article
                key={vehicle.id}
                className="group relative flex flex-col overflow-visible border border-border bg-card shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-brand/55 hover:shadow-md"
              >
                {/* 3D Pop-Out Ribbon only on All Vehicles view */}
                {selectedCategory === 'all' && vehicle.idealFor && (
                  <div className="pointer-events-none absolute top-3.5 -left-2 z-20">
                    <div className="relative flex items-center border-y border-[#f5c542]/75 bg-gradient-to-r from-[#5e151d] via-brand to-[#8e2330] py-1.5 pr-6 pl-4 text-white shadow-[0_8px_18px_rgba(0,0,0,0.32)] [clip-path:polygon(0_0,100%_0,calc(100%-10px)_50%,100%_100%,0_100%)]">
                      <span className="font-brand text-[11px] font-bold uppercase tracking-[0.16em] text-white">
                        {vehicle.idealFor}
                      </span>
                    </div>
                    <span
                      aria-hidden="true"
                      className="block h-0 w-0 border-t-[7px] border-l-[8px] border-t-[#380a0f] border-l-transparent"
                    />
                  </div>
                )}

                {/* Vehicle Photo */}
                <div className="relative h-52 w-full overflow-hidden bg-muted sm:h-56">
                  <CatalogImage
                    src={primaryImage}
                    alt={`${vehicle.name} — ${vehicle.make} ${vehicle.model}`}
                    width={900}
                    height={600}
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10"
                  />
                </div>

                {/* Vehicle Body */}
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div>
                      <h3 className="font-serif text-2xl font-bold tracking-tight text-foreground transition-colors group-hover:text-brand dark:group-hover:text-[#f29ea7]">
                        {vehicle.name}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-muted-foreground">
                        {vehicle.make} {vehicle.model}
                      </p>
                    </div>

                    {vehicle.notes && (
                      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                        {vehicle.notes}
                      </p>
                    )}

                    {/* 4-Column Exact Passenger & Luggage Capacity Matrix */}
                    <div className="mt-5 grid grid-cols-4 divide-x divide-border border-y border-border py-3 text-center">
                      <div className="px-1">
                        <Users className="mx-auto size-3.5 text-brand dark:text-[#f29ea7]" />
                        <span className="mt-1 block text-xs font-bold text-foreground">
                          {vehicle.passengerCapacity}
                        </span>
                        <span className="block text-[9px] uppercase tracking-wider text-muted-foreground">
                          Guests
                        </span>
                      </div>
                      <div className="px-1">
                        <Luggage className="mx-auto size-3.5 text-brand dark:text-[#f29ea7]" />
                        <span className="mt-1 block text-xs font-bold text-foreground">
                          {vehicle.largeLuggageCap}
                        </span>
                        <span className="block text-[9px] uppercase tracking-wider text-muted-foreground">
                          Large
                        </span>
                      </div>
                      <div className="px-1">
                        <Briefcase className="mx-auto size-3.5 text-brand dark:text-[#f29ea7]" />
                        <span className="mt-1 block text-xs font-bold text-foreground">
                          {vehicle.mediumLuggageCap}
                        </span>
                        <span className="block text-[9px] uppercase tracking-wider text-muted-foreground">
                          Medium
                        </span>
                      </div>
                      <div className="px-1">
                        <ShieldCheck className="mx-auto size-3.5 text-brand dark:text-[#f29ea7]" />
                        <span className="mt-1 block text-xs font-bold text-foreground">
                          {vehicle.cabinLuggageCap}
                        </span>
                        <span className="block text-[9px] uppercase tracking-wider text-muted-foreground">
                          Cabin
                        </span>
                      </div>
                    </div>

                    {/* Facilities */}
                    {vehicle.facilities.length > 0 && (
                      <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
                        {vehicle.facilities.slice(0, 6).map((facility) => (
                          <li key={facility} className="flex items-center gap-1.5">
                            <Check className="size-3.5 shrink-0 text-brand dark:text-[#f5c542]" />
                            <span className="truncate">{facility}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Centered Editorial Action */}
                  <div className="mt-6 flex justify-center border-t border-border pt-5">
                    <EditorialLinkButton
                      href={{ pathname: '/planner', query: { vehicle: vehicle.id } }}
                    >
                      Book Vehicle
                    </EditorialLinkButton>
                  </div>
                </div>

                {/* Hover Bottom Maroon-Gold Accent */}
                <div
                  aria-hidden="true"
                  className="h-0.5 w-full bg-gradient-to-r from-brand via-[#f5c542] to-brand opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                />
              </article>
            );
          })}
          </div>

          {hasMore && (
            <div className="mt-10 flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + LOAD_STEP)}
                className="btn-architectural inline-flex cursor-pointer items-center justify-center bg-brand px-8 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white"
              >
                Load More
              </button>
              <p className="text-xs text-muted-foreground">
                Showing {visibleVehicles.length} of {filteredVehicles.length} vehicles
              </p>
            </div>
          )}
        </>
      ) : (
        <div className="mt-8 border border-border bg-card p-12 text-center">
          <Car className="mx-auto size-10 text-brand/70 dark:text-[#f29ea7]" />
          <h2 className="mt-4 font-serif text-xl font-bold text-foreground">
            No Vehicles in This Category
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Select another vehicle class above or contact our Colombo desk for custom group transport.
          </p>
        </div>
      )}
    </div>
  );
}
