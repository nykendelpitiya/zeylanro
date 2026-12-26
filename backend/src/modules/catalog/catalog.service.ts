import type {
  CreateDestinationInput,
  CreateTourPackageInput,
  DestinationDetailDto,
  DestinationDto,
  DestinationRouteDto,
  TourPackageDto,
  UpdateDestinationInput,
  UpdateTourPackageInput,
  UpsertDestinationRouteInput,
} from '@zeylanro/shared';
import { AppError } from '../../middlewares/error.middleware';
import * as catalogRepo from './catalog.repo';

async function resolvePublicAgencyId(): Promise<string> {
  const agencyId = await catalogRepo.findDefaultPublicAgencyId();
  if (!agencyId) {
    throw new AppError('Agency catalog is not configured yet.', 503, 'AGENCY_UNAVAILABLE');
  }
  return agencyId;
}

export async function getPublicDestinations(params: {
  q?: string;
  category?: string;
  featured?: boolean;
  page: number;
  limit: number;
}) {
  const agencyId = await resolvePublicAgencyId();
  return catalogRepo.listDestinations({
    agencyId,
    publishedOnly: true,
    ...params,
  });
}

export async function getPublicDestinationBySlug(
  slug: string
): Promise<DestinationDetailDto> {
  const agencyId = await resolvePublicAgencyId();
  const destination = await catalogRepo.findDestinationBySlug(agencyId, slug, true);
  if (!destination) {
    throw new AppError('Destination not found.', 404, 'DESTINATION_NOT_FOUND');
  }

  const [outgoingRoutes, relatedPackages] = await Promise.all([
    catalogRepo.listDestinationRoutes(agencyId, destination.id),
    catalogRepo.listRelatedPackagesByDestination(
      agencyId,
      destination.id,
      destination.category
    ),
  ]);

  return {
    destination,
    outgoingRoutes,
    relatedPackages,
  };
}

export async function getPublicTourPackages(params: {
  q?: string;
  category?: string;
  featured?: boolean;
  minDays?: number;
  maxDays?: number;
  page: number;
  limit: number;
}) {
  const agencyId = await resolvePublicAgencyId();
  return catalogRepo.listTourPackages({
    agencyId,
    publishedOnly: true,
    ...params,
  });
}

export async function getPublicTourPackageBySlug(
  slug: string
): Promise<TourPackageDto> {
  const agencyId = await resolvePublicAgencyId();
  const pkg = await catalogRepo.findTourPackageBySlug(agencyId, slug, true);
  if (!pkg) {
    throw new AppError('Tour package not found.', 404, 'PACKAGE_NOT_FOUND');
  }
  return pkg;
}

// ============================================================================
// Admin CMS Operations (agency-scoped)
// ============================================================================

export async function getAdminDestinations(
  agencyId: string,
  params: {
    q?: string;
    category?: string;
    featured?: boolean;
    page: number;
    limit: number;
  }
) {
  return catalogRepo.listDestinations({
    agencyId,
    publishedOnly: false,
    ...params,
  });
}

export async function createAdminDestination(
  agencyId: string,
  userId: string,
  input: CreateDestinationInput,
  ipAddress?: string
): Promise<DestinationDto> {
  const created = await catalogRepo.createDestination(agencyId, input);
  await catalogRepo.recordCatalogAuditLog({
    agencyId,
    userId,
    action: 'DESTINATION_CREATED',
    entityType: 'destination',
    entityId: created.id,
    metadata: { name: created.name, slug: created.slug },
    ipAddress,
  });
  return created;
}

export async function updateAdminDestination(
  agencyId: string,
  userId: string,
  id: string,
  input: UpdateDestinationInput,
  ipAddress?: string
): Promise<DestinationDto> {
  const updated = await catalogRepo.updateDestination(agencyId, id, input);
  if (!updated) {
    throw new AppError('Destination not found.', 404, 'DESTINATION_NOT_FOUND');
  }
  await catalogRepo.recordCatalogAuditLog({
    agencyId,
    userId,
    action: 'DESTINATION_UPDATED',
    entityType: 'destination',
    entityId: updated.id,
    metadata: { name: updated.name, slug: updated.slug },
    ipAddress,
  });
  return updated;
}

export async function deleteAdminDestination(
  agencyId: string,
  userId: string,
  id: string,
  ipAddress?: string
): Promise<void> {
  const deleted = await catalogRepo.deleteDestination(agencyId, id);
  if (!deleted) {
    throw new AppError('Destination not found.', 404, 'DESTINATION_NOT_FOUND');
  }
  await catalogRepo.recordCatalogAuditLog({
    agencyId,
    userId,
    action: 'DESTINATION_DELETED',
    entityType: 'destination',
    entityId: id,
    ipAddress,
  });
}

export async function getAdminDestinationRoutes(
  agencyId: string
): Promise<DestinationRouteDto[]> {
  return catalogRepo.listDestinationRoutes(agencyId);
}

export async function upsertAdminDestinationRoute(
  agencyId: string,
  userId: string,
  input: UpsertDestinationRouteInput,
  ipAddress?: string
): Promise<DestinationRouteDto> {
  const [origin, target] = await Promise.all([
    catalogRepo.findDestinationById(agencyId, input.originDestinationId),
    catalogRepo.findDestinationById(agencyId, input.targetDestinationId),
  ]);

  if (!origin || !target) {
    throw new AppError(
      'Both origin and target destinations must belong to your agency.',
      400,
      'INVALID_DESTINATION_PAIR'
    );
  }

  const route = await catalogRepo.upsertDestinationRoute(agencyId, input);
  await catalogRepo.recordCatalogAuditLog({
    agencyId,
    userId,
    action: 'DESTINATION_ROUTE_SAVED',
    entityType: 'destination_route',
    entityId: route.id,
    metadata: {
      origin: route.originName,
      target: route.targetName,
      durationMinutes: route.durationMinutes,
      distanceKm: route.distanceKm,
    },
    ipAddress,
  });
  return route;
}

export async function deleteAdminDestinationRoute(
  agencyId: string,
  userId: string,
  id: string,
  ipAddress?: string
): Promise<void> {
  const deleted = await catalogRepo.deleteDestinationRoute(agencyId, id);
  if (!deleted) {
    throw new AppError('Destination route not found.', 404, 'ROUTE_NOT_FOUND');
  }
  await catalogRepo.recordCatalogAuditLog({
    agencyId,
    userId,
    action: 'DESTINATION_ROUTE_DELETED',
    entityType: 'destination_route',
    entityId: id,
    ipAddress,
  });
}

export async function getAdminTourPackages(
  agencyId: string,
  params: {
    q?: string;
    category?: string;
    featured?: boolean;
    minDays?: number;
    maxDays?: number;
    page: number;
    limit: number;
  }
) {
  return catalogRepo.listTourPackages({
    agencyId,
    publishedOnly: false,
    ...params,
  });
}

export async function createAdminTourPackage(
  agencyId: string,
  userId: string,
  input: CreateTourPackageInput,
  ipAddress?: string
): Promise<TourPackageDto> {
  if (
    input.originalPrice !== undefined &&
    input.originalPrice !== null &&
    input.originalPrice < input.startingPrice
  ) {
    throw new AppError(
      'Original price must be greater than or equal to starting price.',
      400,
      'INVALID_PRICE_RANGE'
    );
  }

  const created = await catalogRepo.createTourPackage(agencyId, input);
  await catalogRepo.recordCatalogAuditLog({
    agencyId,
    userId,
    action: 'PACKAGE_CREATED',
    entityType: 'tour_package',
    entityId: created.id,
    metadata: { title: created.title, slug: created.slug },
    ipAddress,
  });
  return created;
}

export async function updateAdminTourPackage(
  agencyId: string,
  userId: string,
  id: string,
  input: UpdateTourPackageInput,
  ipAddress?: string
): Promise<TourPackageDto> {
  if (
    input.startingPrice !== undefined &&
    input.originalPrice !== undefined &&
    input.originalPrice !== null &&
    input.originalPrice < input.startingPrice
  ) {
    throw new AppError(
      'Original price must be greater than or equal to starting price.',
      400,
      'INVALID_PRICE_RANGE'
    );
  }

  const updated = await catalogRepo.updateTourPackage(agencyId, id, input);
  if (!updated) {
    throw new AppError('Tour package not found.', 404, 'PACKAGE_NOT_FOUND');
  }
  await catalogRepo.recordCatalogAuditLog({
    agencyId,
    userId,
    action: 'PACKAGE_UPDATED',
    entityType: 'tour_package',
    entityId: updated.id,
    metadata: { title: updated.title, slug: updated.slug },
    ipAddress,
  });
  return updated;
}

export async function deleteAdminTourPackage(
  agencyId: string,
  userId: string,
  id: string,
  ipAddress?: string
): Promise<void> {
  const deleted = await catalogRepo.deleteTourPackage(agencyId, id);
  if (!deleted) {
    throw new AppError('Tour package not found.', 404, 'PACKAGE_NOT_FOUND');
  }
  await catalogRepo.recordCatalogAuditLog({
    agencyId,
    userId,
    action: 'PACKAGE_DELETED',
    entityType: 'tour_package',
    entityId: id,
    ipAddress,
  });
}
