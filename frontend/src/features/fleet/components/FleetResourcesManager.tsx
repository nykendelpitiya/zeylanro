'use client';

import { useState } from 'react';
import type { DriverDto, TourGuideDto, VehicleDto } from '@zeylanro/shared';
import { Award, Car, UserCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { DriversTab } from './DriversTab';
import { GuidesTab } from './GuidesTab';
import { VehiclesTab } from './VehiclesTab';

interface FleetResourcesManagerProps {
  initialVehicles: VehicleDto[];
  initialDrivers: DriverDto[];
  initialGuides: TourGuideDto[];
}

type FleetTabKey = 'vehicles' | 'drivers' | 'guides';

export function FleetResourcesManager({
  initialVehicles,
  initialDrivers,
  initialGuides,
}: FleetResourcesManagerProps) {
  const [activeTab, setActiveTab] = useState<FleetTabKey>('vehicles');
  const [vehicles, setVehicles] = useState<VehicleDto[]>(initialVehicles);
  const [drivers, setDrivers] = useState<DriverDto[]>(initialDrivers);
  const [guides, setGuides] = useState<TourGuideDto[]>(initialGuides);

  const availableVehicles = vehicles.filter((v) => v.status === 'AVAILABLE').length;
  const activeDrivers = drivers.filter((d) => d.status === 'ACTIVE').length;
  const licenseAlerts = drivers.filter((d) => d.licenseStatus !== 'VALID').length;
  const activeGuides = guides.filter((g) => g.status === 'ACTIVE').length;

  const tabs: { key: FleetTabKey; label: string; count: number; icon: typeof Car }[] = [
    { key: 'vehicles', label: 'Vehicles & Maintenance', count: vehicles.length, icon: Car },
    { key: 'drivers', label: 'Drivers', count: drivers.length, icon: UserCheck },
    { key: 'guides', label: 'Tour Guides', count: guides.length, icon: Award },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Fleet, Drivers &amp; Tour Guides
        </h1>
        <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
          Manage your Sri Lanka touring vehicles, service date blocks, licensed chauffeurs, and SLTDA guides.
        </p>
      </div>

      {/* Quick KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="border border-border bg-card p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Available Vehicles
          </p>
          <p className="mt-1.5 font-serif text-2xl font-bold text-foreground">
            {availableVehicles}
            <span className="ml-1 text-xs font-normal text-muted-foreground">
              / {vehicles.length}
            </span>
          </p>
        </div>
        <div className="border border-border bg-card p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Active Drivers
          </p>
          <p className="mt-1.5 font-serif text-2xl font-bold text-foreground">
            {activeDrivers}
            <span className="ml-1 text-xs font-normal text-muted-foreground">
              / {drivers.length}
            </span>
          </p>
        </div>
        <div className="border border-border bg-card p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            License Alerts
          </p>
          <p
            className={cn(
              'mt-1.5 font-serif text-2xl font-bold',
              licenseAlerts > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'
            )}
          >
            {licenseAlerts}
          </p>
        </div>
        <div className="border border-border bg-card p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Active Tour Guides
          </p>
          <p className="mt-1.5 font-serif text-2xl font-bold text-foreground">
            {activeGuides}
            <span className="ml-1 text-xs font-normal text-muted-foreground">
              / {guides.length}
            </span>
          </p>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="no-scrollbar flex items-center gap-1 overflow-x-auto border-b border-border">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                'inline-flex shrink-0 cursor-pointer items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] transition-colors',
                active
                  ? 'border-brand text-brand dark:border-[#f5c542] dark:text-[#fce7a2]'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              )}
            >
              <Icon className="size-3.5" />
              <span>
                {tab.label} ({tab.count})
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Tab Content */}
      {activeTab === 'vehicles' && (
        <VehiclesTab vehicles={vehicles} onVehiclesChange={setVehicles} />
      )}
      {activeTab === 'drivers' && (
        <DriversTab drivers={drivers} onDriversChange={setDrivers} />
      )}
      {activeTab === 'guides' && (
        <GuidesTab guides={guides} onGuidesChange={setGuides} />
      )}
    </div>
  );
}
