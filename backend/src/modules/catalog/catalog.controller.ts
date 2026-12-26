import type { NextFunction, Request, Response } from 'express';
import {
  catalogListQuerySchema,
  createDestinationSchema,
  createTourPackageSchema,
  updateDestinationSchema,
  updateTourPackageSchema,
  upsertDestinationRouteSchema,
  type ApiSuccessResponse,
  type DestinationDetailDto,
  type DestinationDto,
  type DestinationRouteDto,
  type PaginatedResponse,
  type TourPackageDto,
} from '@zeylanro/shared';
import { AppError } from '../../middlewares/error.middleware';
import * as catalogService from './catalog.service';

function requireParam(req: Request, key: string): string {
  const val = req.params[key];
  if (typeof val !== 'string' || val.trim().length === 0) {
    throw new AppError(`Missing required parameter: ${key}`, 400, 'INVALID_PARAM');
  }
  return val.trim();
}

// ============================================================================
// Public Catalog Controllers
// ============================================================================

export async function listPublicDestinationsController(
  req: Request,
  res: Response<PaginatedResponse<DestinationDto>>,
  next: NextFunction
): Promise<void> {
  try {
    const query = catalogListQuerySchema.parse(req.query);
    const { items, total } = await catalogService.getPublicDestinations(query);

    res.status(200).json({
      success: true,
      data: items,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / query.limit)),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getPublicDestinationBySlugController(
  req: Request,
  res: Response<ApiSuccessResponse<DestinationDetailDto>>,
  next: NextFunction
): Promise<void> {
  try {
    const slug = requireParam(req, 'slug');
    const detail = await catalogService.getPublicDestinationBySlug(slug);
    res.status(200).json({ success: true, data: detail });
  } catch (err) {
    next(err);
  }
}

export async function listPublicPackagesController(
  req: Request,
  res: Response<PaginatedResponse<TourPackageDto>>,
  next: NextFunction
): Promise<void> {
  try {
    const query = catalogListQuerySchema.parse(req.query);
    const { items, total } = await catalogService.getPublicTourPackages(query);

    res.status(200).json({
      success: true,
      data: items,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / query.limit)),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getPublicPackageBySlugController(
  req: Request,
  res: Response<ApiSuccessResponse<TourPackageDto>>,
  next: NextFunction
): Promise<void> {
  try {
    const slug = requireParam(req, 'slug');
    const pkg = await catalogService.getPublicTourPackageBySlug(slug);
    res.status(200).json({ success: true, data: pkg });
  } catch (err) {
    next(err);
  }
}

// ============================================================================
// Admin CMS Controllers
// ============================================================================

export async function listAdminDestinationsController(
  req: Request,
  res: Response<PaginatedResponse<DestinationDto>>,
  next: NextFunction
): Promise<void> {
  try {
    const authUser = req.authUser;
    if (!authUser) throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');

    const query = catalogListQuerySchema.parse(req.query);
    const { items, total } = await catalogService.getAdminDestinations(
      authUser.agencyId,
      query
    );

    res.status(200).json({
      success: true,
      data: items,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / query.limit)),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function createAdminDestinationController(
  req: Request,
  res: Response<ApiSuccessResponse<DestinationDto>>,
  next: NextFunction
): Promise<void> {
  try {
    const authUser = req.authUser;
    if (!authUser) throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');

    const input = createDestinationSchema.parse(req.body);
    const created = await catalogService.createAdminDestination(
      authUser.agencyId,
      authUser.id,
      input,
      req.ip
    );
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
}

export async function updateAdminDestinationController(
  req: Request,
  res: Response<ApiSuccessResponse<DestinationDto>>,
  next: NextFunction
): Promise<void> {
  try {
    const authUser = req.authUser;
    if (!authUser) throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');

    const id = requireParam(req, 'id');
    const input = updateDestinationSchema.parse(req.body);
    const updated = await catalogService.updateAdminDestination(
      authUser.agencyId,
      authUser.id,
      id,
      input,
      req.ip
    );
    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

export async function deleteAdminDestinationController(
  req: Request,
  res: Response<ApiSuccessResponse<{ deleted: true }>>,
  next: NextFunction
): Promise<void> {
  try {
    const authUser = req.authUser;
    if (!authUser) throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');

    const id = requireParam(req, 'id');
    await catalogService.deleteAdminDestination(
      authUser.agencyId,
      authUser.id,
      id,
      req.ip
    );
    res.status(200).json({ success: true, data: { deleted: true } });
  } catch (err) {
    next(err);
  }
}

export async function listAdminRoutesController(
  req: Request,
  res: Response<ApiSuccessResponse<DestinationRouteDto[]>>,
  next: NextFunction
): Promise<void> {
  try {
    const authUser = req.authUser;
    if (!authUser) throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');

    const routes = await catalogService.getAdminDestinationRoutes(authUser.agencyId);
    res.status(200).json({ success: true, data: routes });
  } catch (err) {
    next(err);
  }
}

export async function upsertAdminRouteController(
  req: Request,
  res: Response<ApiSuccessResponse<DestinationRouteDto>>,
  next: NextFunction
): Promise<void> {
  try {
    const authUser = req.authUser;
    if (!authUser) throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');

    const input = upsertDestinationRouteSchema.parse(req.body);
    const route = await catalogService.upsertAdminDestinationRoute(
      authUser.agencyId,
      authUser.id,
      input,
      req.ip
    );
    res.status(200).json({ success: true, data: route });
  } catch (err) {
    next(err);
  }
}

export async function deleteAdminRouteController(
  req: Request,
  res: Response<ApiSuccessResponse<{ deleted: true }>>,
  next: NextFunction
): Promise<void> {
  try {
    const authUser = req.authUser;
    if (!authUser) throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');

    const id = requireParam(req, 'id');
    await catalogService.deleteAdminDestinationRoute(
      authUser.agencyId,
      authUser.id,
      id,
      req.ip
    );
    res.status(200).json({ success: true, data: { deleted: true } });
  } catch (err) {
    next(err);
  }
}

export async function listAdminPackagesController(
  req: Request,
  res: Response<PaginatedResponse<TourPackageDto>>,
  next: NextFunction
): Promise<void> {
  try {
    const authUser = req.authUser;
    if (!authUser) throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');

    const query = catalogListQuerySchema.parse(req.query);
    const { items, total } = await catalogService.getAdminTourPackages(
      authUser.agencyId,
      query
    );

    res.status(200).json({
      success: true,
      data: items,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / query.limit)),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function createAdminPackageController(
  req: Request,
  res: Response<ApiSuccessResponse<TourPackageDto>>,
  next: NextFunction
): Promise<void> {
  try {
    const authUser = req.authUser;
    if (!authUser) throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');

    const input = createTourPackageSchema.parse(req.body);
    const created = await catalogService.createAdminTourPackage(
      authUser.agencyId,
      authUser.id,
      input,
      req.ip
    );
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
}

export async function updateAdminPackageController(
  req: Request,
  res: Response<ApiSuccessResponse<TourPackageDto>>,
  next: NextFunction
): Promise<void> {
  try {
    const authUser = req.authUser;
    if (!authUser) throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');

    const id = requireParam(req, 'id');
    const input = updateTourPackageSchema.parse(req.body);
    const updated = await catalogService.updateAdminTourPackage(
      authUser.agencyId,
      authUser.id,
      id,
      input,
      req.ip
    );
    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

export async function deleteAdminPackageController(
  req: Request,
  res: Response<ApiSuccessResponse<{ deleted: true }>>,
  next: NextFunction
): Promise<void> {
  try {
    const authUser = req.authUser;
    if (!authUser) throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');

    const id = requireParam(req, 'id');
    await catalogService.deleteAdminTourPackage(
      authUser.agencyId,
      authUser.id,
      id,
      req.ip
    );
    res.status(200).json({ success: true, data: { deleted: true } });
  } catch (err) {
    next(err);
  }
}
