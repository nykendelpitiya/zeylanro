import type { NextFunction, Request, Response } from 'express';
import {
  createDriverSchema,
  createMaintenanceBlockSchema,
  createTourGuideSchema,
  createVehicleSchema,
  updateDriverSchema,
  updateTourGuideSchema,
  updateVehicleSchema,
  type ApiSuccessResponse,
  type DriverDto,
  type TourGuideDto,
  type VehicleDto,
  type VehicleMaintenanceBlockDto,
} from '@zeylanro/shared';
import { AppError } from '../../middlewares/error.middleware';
import * as fleetService from './fleet.service';

function requireParam(req: Request, key: string): string {
  const val = req.params[key];
  if (typeof val !== 'string' || val.trim().length === 0) {
    throw new AppError(`Missing required parameter: ${key}`, 400, 'INVALID_PARAM');
  }
  return val.trim();
}

function getActor(req: Request) {
  if (!req.authUser) {
    throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');
  }
  return {
    agencyId: req.authUser.agency.id,
    userId: req.authUser.id,
    ipAddress: req.ip,
  };
}

// ============================================================================
// Public Fleet Controller
// ============================================================================

export async function listPublicFleetController(
  req: Request,
  res: Response<ApiSuccessResponse<VehicleDto[]>>,
  next: NextFunction
): Promise<void> {
  try {
    const category =
      typeof req.query.category === 'string' ? req.query.category.trim() : undefined;
    const vehicles = await fleetService.getPublicFleet(category);
    res.status(200).json({ success: true, data: vehicles });
  } catch (err) {
    next(err);
  }
}

// ============================================================================
// Admin Vehicles & Maintenance Controllers
// ============================================================================

export async function listAdminVehiclesController(
  req: Request,
  res: Response<ApiSuccessResponse<VehicleDto[]>>,
  next: NextFunction
): Promise<void> {
  try {
    const actor = getActor(req);
    const vehicles = await fleetService.listAdminVehicles(actor.agencyId);
    res.status(200).json({ success: true, data: vehicles });
  } catch (err) {
    next(err);
  }
}

export async function createAdminVehicleController(
  req: Request,
  res: Response<ApiSuccessResponse<VehicleDto>>,
  next: NextFunction
): Promise<void> {
  try {
    const actor = getActor(req);
    const input = createVehicleSchema.parse(req.body);
    const vehicle = await fleetService.createAdminVehicle(actor, input);
    res.status(201).json({ success: true, data: vehicle });
  } catch (err) {
    next(err);
  }
}

export async function updateAdminVehicleController(
  req: Request,
  res: Response<ApiSuccessResponse<VehicleDto>>,
  next: NextFunction
): Promise<void> {
  try {
    const actor = getActor(req);
    const id = requireParam(req, 'id');
    const input = updateVehicleSchema.parse(req.body);
    const vehicle = await fleetService.updateAdminVehicle(actor, id, input);
    res.status(200).json({ success: true, data: vehicle });
  } catch (err) {
    next(err);
  }
}

export async function deleteAdminVehicleController(
  req: Request,
  res: Response<ApiSuccessResponse<{ deleted: true }>>,
  next: NextFunction
): Promise<void> {
  try {
    const actor = getActor(req);
    const id = requireParam(req, 'id');
    await fleetService.deleteAdminVehicle(actor, id);
    res.status(200).json({ success: true, data: { deleted: true } });
  } catch (err) {
    next(err);
  }
}

export async function listMaintenanceBlocksController(
  req: Request,
  res: Response<ApiSuccessResponse<VehicleMaintenanceBlockDto[]>>,
  next: NextFunction
): Promise<void> {
  try {
    const actor = getActor(req);
    const vehicleId = requireParam(req, 'id');
    const blocks = await fleetService.listVehicleMaintenanceBlocks(actor.agencyId, vehicleId);
    res.status(200).json({ success: true, data: blocks });
  } catch (err) {
    next(err);
  }
}

export async function createMaintenanceBlockController(
  req: Request,
  res: Response<ApiSuccessResponse<VehicleMaintenanceBlockDto>>,
  next: NextFunction
): Promise<void> {
  try {
    const actor = getActor(req);
    const vehicleId = requireParam(req, 'id');
    const input = createMaintenanceBlockSchema.parse(req.body);
    const block = await fleetService.createVehicleMaintenanceBlock(actor, vehicleId, input);
    res.status(201).json({ success: true, data: block });
  } catch (err) {
    next(err);
  }
}

export async function deleteMaintenanceBlockController(
  req: Request,
  res: Response<ApiSuccessResponse<{ deleted: true }>>,
  next: NextFunction
): Promise<void> {
  try {
    const actor = getActor(req);
    const blockId = requireParam(req, 'blockId');
    await fleetService.deleteVehicleMaintenanceBlock(actor, blockId);
    res.status(200).json({ success: true, data: { deleted: true } });
  } catch (err) {
    next(err);
  }
}

// ============================================================================
// Admin Drivers Controllers
// ============================================================================

export async function listAdminDriversController(
  req: Request,
  res: Response<ApiSuccessResponse<DriverDto[]>>,
  next: NextFunction
): Promise<void> {
  try {
    const actor = getActor(req);
    const drivers = await fleetService.listAdminDrivers(actor.agencyId);
    res.status(200).json({ success: true, data: drivers });
  } catch (err) {
    next(err);
  }
}

export async function createAdminDriverController(
  req: Request,
  res: Response<ApiSuccessResponse<DriverDto>>,
  next: NextFunction
): Promise<void> {
  try {
    const actor = getActor(req);
    const input = createDriverSchema.parse(req.body);
    const driver = await fleetService.createAdminDriver(actor, input);
    res.status(201).json({ success: true, data: driver });
  } catch (err) {
    next(err);
  }
}

export async function updateAdminDriverController(
  req: Request,
  res: Response<ApiSuccessResponse<DriverDto>>,
  next: NextFunction
): Promise<void> {
  try {
    const actor = getActor(req);
    const id = requireParam(req, 'id');
    const input = updateDriverSchema.parse(req.body);
    const driver = await fleetService.updateAdminDriver(actor, id, input);
    res.status(200).json({ success: true, data: driver });
  } catch (err) {
    next(err);
  }
}

export async function deleteAdminDriverController(
  req: Request,
  res: Response<ApiSuccessResponse<{ deleted: true }>>,
  next: NextFunction
): Promise<void> {
  try {
    const actor = getActor(req);
    const id = requireParam(req, 'id');
    await fleetService.deleteAdminDriver(actor, id);
    res.status(200).json({ success: true, data: { deleted: true } });
  } catch (err) {
    next(err);
  }
}

// ============================================================================
// Admin Tour Guides Controllers
// ============================================================================

export async function listAdminTourGuidesController(
  req: Request,
  res: Response<ApiSuccessResponse<TourGuideDto[]>>,
  next: NextFunction
): Promise<void> {
  try {
    const actor = getActor(req);
    const guides = await fleetService.listAdminTourGuides(actor.agencyId);
    res.status(200).json({ success: true, data: guides });
  } catch (err) {
    next(err);
  }
}

export async function createAdminTourGuideController(
  req: Request,
  res: Response<ApiSuccessResponse<TourGuideDto>>,
  next: NextFunction
): Promise<void> {
  try {
    const actor = getActor(req);
    const input = createTourGuideSchema.parse(req.body);
    const guide = await fleetService.createAdminTourGuide(actor, input);
    res.status(201).json({ success: true, data: guide });
  } catch (err) {
    next(err);
  }
}

export async function updateAdminTourGuideController(
  req: Request,
  res: Response<ApiSuccessResponse<TourGuideDto>>,
  next: NextFunction
): Promise<void> {
  try {
    const actor = getActor(req);
    const id = requireParam(req, 'id');
    const input = updateTourGuideSchema.parse(req.body);
    const guide = await fleetService.updateAdminTourGuide(actor, id, input);
    res.status(200).json({ success: true, data: guide });
  } catch (err) {
    next(err);
  }
}

export async function deleteAdminTourGuideController(
  req: Request,
  res: Response<ApiSuccessResponse<{ deleted: true }>>,
  next: NextFunction
): Promise<void> {
  try {
    const actor = getActor(req);
    const id = requireParam(req, 'id');
    await fleetService.deleteAdminTourGuide(actor, id);
    res.status(200).json({ success: true, data: { deleted: true } });
  } catch (err) {
    next(err);
  }
}
