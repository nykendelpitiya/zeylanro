import type { Metadata } from 'next';
import type {
  DestinationDto,
  PaginatedResponse,
  TourPackageDto,
} from '@zeylanro/shared';
import { PackagesCmsManager } from '@/features/catalog/components/PackagesCmsManager';
import { requireServerSession } from '@/lib/server-auth';
import { serverApiFetch } from '@/services/server-api';

export const metadata: Metadata = {
  title: 'Tour Packages CMS',
};

export default async function DashboardPackagesPage() {
  await requireServerSession(['SUPER_ADMIN', 'AGENCY_ADMIN']);

  const [pkgRes, destRes] = await Promise.all([
    serverApiFetch<PaginatedResponse<TourPackageDto>>('/admin/packages?limit=50', {
      cache: 'no-store',
    }).catch(() => ({ data: [] as TourPackageDto[] })),
    serverApiFetch<PaginatedResponse<DestinationDto>>('/admin/destinations?limit=50', {
      cache: 'no-store',
    }).catch(() => ({ data: [] as DestinationDto[] })),
  ]);

  return (
    <PackagesCmsManager
      initialPackages={pkgRes.data}
      destinations={destRes.data}
    />
  );
}
