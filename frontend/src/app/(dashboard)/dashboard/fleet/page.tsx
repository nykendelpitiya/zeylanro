import type { Metadata } from 'next';
import type {
  ApiSuccessResponse,
  DriverDto,
  TourGuideDto,
  VehicleDto,
} from '@zeylanro/shared';
import { FleetResourcesManager } from '@/features/fleet/components/FleetResourcesManager';
import { requireServerSession } from '@/lib/server-auth';
import { serverApiFetch } from '@/services/server-api';

export const metadata: Metadata = {
  title: 'Fleet, Drivers & Tour Guides',
};

export default async function DashboardFleetPage() {
  await requireServerSession(['SUPER_ADMIN', 'AGENCY_ADMIN', 'MANAGER']);

  const [vehiclesRes, driversRes, guidesRes] = await Promise.all([
    serverApiFetch<ApiSuccessResponse<VehicleDto[]>>('/admin/fleet', {
      cache: 'no-store',
    }).catch(() => ({ data: [] as VehicleDto[] })),
    serverApiFetch<ApiSuccessResponse<DriverDto[]>>('/admin/drivers', {
      cache: 'no-store',
    }).catch(() => ({ data: [] as DriverDto[] })),
    serverApiFetch<ApiSuccessResponse<TourGuideDto[]>>('/admin/guides', {
      cache: 'no-store',
    }).catch(() => ({ data: [] as TourGuideDto[] })),
  ]);

  return (
    <FleetResourcesManager
      initialVehicles={vehiclesRes.data}
      initialDrivers={driversRes.data}
      initialGuides={guidesRes.data}
    />
  );
}
