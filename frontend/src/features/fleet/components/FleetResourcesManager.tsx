'use client';

import { useState } from 'react';
import type { DriverDto, TourGuideDto, VehicleDto } from '@zeylanro/shared';
import { AlertTriangle, Award, Car, UserCheck } from 'lucide-react';
import {
  DashboardStatCard,
  SwipeableStatStrip,
  SwipeableTabStrip,
} from '@/features/dashboard/components/DashboardUiPrimitives';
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

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="dashboard-panel space-y-4 p-5">
        <div className="text-center sm:text-left">
          <h1 className="font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Fleet, Drivers &amp; Tour Guides
          </h1>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            Manage your Sri Lanka touring vehicles, service date blocks, licensed chauffeurs, and SLTDA guides.
          </p>
        </div>

        {/* Horizontally Swipeable Category Tabs */}
        <SwipeableTabStrip
          tabs={[
            { id: 'vehicles' as const, label: 'Vehicles & Maintenance', count: vehicles.length, icon: Car },
            { id: 'drivers' as const, label: 'Drivers', count: drivers.length, icon: UserCheck },
            { id: 'guides' as const, label: 'Tour Guides', count: guides.length, icon: Award },
          ]}
          activeId={activeTab}
          onChange={setActiveTab}
        />
      </div>

      {/* Quick KPI Strip (Horizontally swipeable on mobile & iPad) */}
      <SwipeableStatStrip columns={4}>
        <DashboardStatCard
          label="Available Vehicles"
          value={`${availableVehicles} / ${vehicles.length}`}
          detail="Ready for Sri Lanka tour dispatch"
          icon={Car}
          tone="brand"
        />
        <DashboardStatCard
          label="Active Drivers"
          value={`${activeDrivers} / ${drivers.length}`}
          detail="Verified English-speaking chauffeurs"
          icon={UserCheck}
          tone="emerald"
        />
        <DashboardStatCard
          label="License Alerts"
          value={licenseAlerts}
          detail={licenseAlerts > 0 ? 'Expiring or expired driver licenses' : 'All driver licenses valid'}
          icon={AlertTriangle}
          tone={licenseAlerts > 0 ? 'rose' : 'emerald'}
        />
        <DashboardStatCard
          label="Active Tour Guides"
          value={`${activeGuides} / ${guides.length}`}
          detail="SLTDA licensed specialist guides"
          icon={Award}
          tone="gold"
        />
      </SwipeableStatStrip>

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
