import type { Metadata } from 'next';
import type {
  ApiSuccessResponse,
  DestinationDto,
  DestinationRouteDto,
  PaginatedResponse,
} from '@zeylanro/shared';
import { DestinationsCmsManager } from '@/features/catalog/components/DestinationsCmsManager';
import { requireServerSession } from '@/lib/server-auth';
import { serverApiFetch } from '@/services/server-api';

export const metadata: Metadata = {
  title: 'Destinations & Routes CMS',
};

export default async function DashboardDestinationsPage() {
  await requireServerSession(['SUPER_ADMIN', 'AGENCY_ADMIN']);

  const [destRes, routesRes] = await Promise.all([
    serverApiFetch<PaginatedResponse<DestinationDto>>('/admin/destinations?limit=50', {
      cache: 'no-store',
    }).catch(() => ({ data: [] as DestinationDto[] })),
    serverApiFetch<ApiSuccessResponse<DestinationRouteDto[]>>('/admin/routes', {
      cache: 'no-store',
    }).catch(() => ({ data: [] as DestinationRouteDto[] })),
  ]);

  return (
    <DestinationsCmsManager
      initialDestinations={destRes.data}
      initialRoutes={routesRes.data}
    />
  );
}
