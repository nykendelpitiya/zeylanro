import type {
  CreateDriverInput,
  CreateMaintenanceBlockInput,
  CreateTourGuideInput,
  CreateVehicleInput,
  DriverDto,
  TourGuideDto,
  UpdateDriverInput,
  UpdateTourGuideInput,
  UpdateVehicleInput,
  VehicleDto,
  VehicleMaintenanceBlockDto,
} from '@zeylanro/shared';
import { AppError } from '../../middlewares/error.middleware';
import * as fleetRepo from './fleet.repo';

interface ActorContext {
  agencyId: string;
  userId: string;
  ipAddress?: string;
}

function isPgUniqueViolation(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: string }).code === '23505'
  );
}

// ============================================================================
// Public Fleet
// ============================================================================

export async function getPublicFleet(category?: string): Promise<VehicleDto[]> {
  return fleetRepo.findPublicVehicles(category);
}

// ============================================================================
// Admin Vehicles & Maintenance Blocks
// ============================================================================

export async function listAdminVehicles(agencyId: string): Promise<VehicleDto[]> {
  return fleetRepo.findAdminVehicles(agencyId);
}

export async function createAdminVehicle(
  actor: ActorContext,
  input: CreateVehicleInput
): Promise<VehicleDto> {
  try {
    const vehicle = await fleetRepo.createVehicle(actor.agencyId, input);
    await fleetRepo.insertFleetAuditLog({
      agencyId: actor.agencyId,
      actorUserId: actor.userId,
      action: 'VEHICLE_CREATED',
      entityType: 'vehicle',
      entityId: vehicle.id,
      metadata: {
        registrationNumber: vehicle.registrationNumber,
        name: vehicle.name,
        category: vehicle.category,
      },
      ipAddress: actor.ipAddress,
    });
    return vehicle;
  } catch (err) {
    if (isPgUniqueViolation(err)) {
      throw new AppError(
        'A vehicle with this registration number already exists.',
        409,
        'DUPLICATE_REGISTRATION'
      );
    }
    throw err;
  }
}

export async function updateAdminVehicle(
  actor: ActorContext,
  id: string,
  input: UpdateVehicleInput
): Promise<VehicleDto> {
  try {
    const updated = await fleetRepo.updateVehicle(actor.agencyId, id, input);
    if (!updated) {
      throw new AppError('Vehicle not found.', 404, 'VEHICLE_NOT_FOUND');
    }
    await fleetRepo.insertFleetAuditLog({
      agencyId: actor.agencyId,
      actorUserId: actor.userId,
      action: 'VEHICLE_UPDATED',
      entityType: 'vehicle',
      entityId: updated.id,
      metadata: {
        registrationNumber: updated.registrationNumber,
        status: updated.status,
      },
      ipAddress: actor.ipAddress,
    });
    return updated;
  } catch (err) {
    if (isPgUniqueViolation(err)) {
      throw new AppError(
        'A vehicle with this registration number already exists.',
        409,
        'DUPLICATE_REGISTRATION'
      );
    }
    throw err;
  }
}

export async function deleteAdminVehicle(actor: ActorContext, id: string): Promise<void> {
  const deleted = await fleetRepo.deleteVehicle(actor.agencyId, id);
  if (!deleted) {
    throw new AppError('Vehicle not found.', 404, 'VEHICLE_NOT_FOUND');
  }
  await fleetRepo.insertFleetAuditLog({
    agencyId: actor.agencyId,
    actorUserId: actor.userId,
    action: 'VEHICLE_DELETED',
    entityType: 'vehicle',
    entityId: id,
    ipAddress: actor.ipAddress,
  });
}

export async function listVehicleMaintenanceBlocks(
  agencyId: string,
  vehicleId: string
): Promise<VehicleMaintenanceBlockDto[]> {
  const vehicle = await fleetRepo.findVehicleById(agencyId, vehicleId);
  if (!vehicle) {
    throw new AppError('Vehicle not found.', 404, 'VEHICLE_NOT_FOUND');
  }
  return fleetRepo.findMaintenanceBlocksByVehicle(agencyId, vehicleId);
}

export async function createVehicleMaintenanceBlock(
  actor: ActorContext,
  vehicleId: string,
  input: CreateMaintenanceBlockInput
): Promise<VehicleMaintenanceBlockDto> {
  const vehicle = await fleetRepo.findVehicleById(actor.agencyId, vehicleId);
  if (!vehicle) {
    throw new AppError('Vehicle not found.', 404, 'VEHICLE_NOT_FOUND');
  }

  const block = await fleetRepo.createMaintenanceBlock(vehicleId, actor.userId, input);
  await fleetRepo.insertFleetAuditLog({
    agencyId: actor.agencyId,
    actorUserId: actor.userId,
    action: 'MAINTENANCE_BLOCK_CREATED',
    entityType: 'vehicle_maintenance_block',
    entityId: block.id,
    metadata: {
      vehicleId,
      registrationNumber: vehicle.registrationNumber,
      startDate: block.startDate,
      endDate: block.endDate,
    },
    ipAddress: actor.ipAddress,
  });
  return block;
}

export async function deleteVehicleMaintenanceBlock(
  actor: ActorContext,
  blockId: string
): Promise<void> {
  const deleted = await fleetRepo.deleteMaintenanceBlock(actor.agencyId, blockId);
  if (!deleted) {
    throw new AppError('Maintenance block not found.', 404, 'MAINTENANCE_BLOCK_NOT_FOUND');
  }
  await fleetRepo.insertFleetAuditLog({
    agencyId: actor.agencyId,
    actorUserId: actor.userId,
    action: 'MAINTENANCE_BLOCK_DELETED',
    entityType: 'vehicle_maintenance_block',
    entityId: blockId,
    ipAddress: actor.ipAddress,
  });
}

// ============================================================================
// Admin Drivers
// ============================================================================

export async function listAdminDrivers(agencyId: string): Promise<DriverDto[]> {
  return fleetRepo.findAdminDrivers(agencyId);
}

export async function createAdminDriver(
  actor: ActorContext,
  input: CreateDriverInput
): Promise<DriverDto> {
  try {
    const driver = await fleetRepo.createDriver(actor.agencyId, input);
    await fleetRepo.insertFleetAuditLog({
      agencyId: actor.agencyId,
      actorUserId: actor.userId,
      action: 'DRIVER_CREATED',
      entityType: 'driver',
      entityId: driver.id,
      metadata: { fullName: driver.fullName, licenseNumber: driver.licenseNumber },
      ipAddress: actor.ipAddress,
    });
    return driver;
  } catch (err) {
    if (isPgUniqueViolation(err)) {
      throw new AppError(
        'A driver with this license number already exists.',
        409,
        'DUPLICATE_LICENSE'
      );
    }
    throw err;
  }
}

export async function updateAdminDriver(
  actor: ActorContext,
  id: string,
  input: UpdateDriverInput
): Promise<DriverDto> {
  try {
    const updated = await fleetRepo.updateDriver(actor.agencyId, id, input);
    if (!updated) {
      throw new AppError('Driver not found.', 404, 'DRIVER_NOT_FOUND');
    }
    await fleetRepo.insertFleetAuditLog({
      agencyId: actor.agencyId,
      actorUserId: actor.userId,
      action: 'DRIVER_UPDATED',
      entityType: 'driver',
      entityId: updated.id,
      metadata: { fullName: updated.fullName, status: updated.status },
      ipAddress: actor.ipAddress,
    });
    return updated;
  } catch (err) {
    if (isPgUniqueViolation(err)) {
      throw new AppError(
        'A driver with this license number already exists.',
        409,
        'DUPLICATE_LICENSE'
      );
    }
    throw err;
  }
}

export async function deleteAdminDriver(actor: ActorContext, id: string): Promise<void> {
  const deleted = await fleetRepo.deleteDriver(actor.agencyId, id);
  if (!deleted) {
    throw new AppError('Driver not found.', 404, 'DRIVER_NOT_FOUND');
  }
  await fleetRepo.insertFleetAuditLog({
    agencyId: actor.agencyId,
    actorUserId: actor.userId,
    action: 'DRIVER_DELETED',
    entityType: 'driver',
    entityId: id,
    ipAddress: actor.ipAddress,
  });
}

// ============================================================================
// Admin Tour Guides
// ============================================================================

export async function listAdminTourGuides(agencyId: string): Promise<TourGuideDto[]> {
  return fleetRepo.findAdminTourGuides(agencyId);
}

export async function createAdminTourGuide(
  actor: ActorContext,
  input: CreateTourGuideInput
): Promise<TourGuideDto> {
  const guide = await fleetRepo.createTourGuide(actor.agencyId, input);
  await fleetRepo.insertFleetAuditLog({
    agencyId: actor.agencyId,
    actorUserId: actor.userId,
    action: 'GUIDE_CREATED',
    entityType: 'tour_guide',
    entityId: guide.id,
    metadata: { fullName: guide.fullName, languages: guide.languages },
    ipAddress: actor.ipAddress,
  });
  return guide;
}

export async function updateAdminTourGuide(
  actor: ActorContext,
  id: string,
  input: UpdateTourGuideInput
): Promise<TourGuideDto> {
  const updated = await fleetRepo.updateTourGuide(actor.agencyId, id, input);
  if (!updated) {
    throw new AppError('Tour guide not found.', 404, 'GUIDE_NOT_FOUND');
  }
  await fleetRepo.insertFleetAuditLog({
    agencyId: actor.agencyId,
    actorUserId: actor.userId,
    action: 'GUIDE_UPDATED',
    entityType: 'tour_guide',
    entityId: updated.id,
    metadata: { fullName: updated.fullName, status: updated.status },
    ipAddress: actor.ipAddress,
  });
  return updated;
}

export async function deleteAdminTourGuide(actor: ActorContext, id: string): Promise<void> {
  const deleted = await fleetRepo.deleteTourGuide(actor.agencyId, id);
  if (!deleted) {
    throw new AppError('Tour guide not found.', 404, 'GUIDE_NOT_FOUND');
  }
  await fleetRepo.insertFleetAuditLog({
    agencyId: actor.agencyId,
    actorUserId: actor.userId,
    action: 'GUIDE_DELETED',
    entityType: 'tour_guide',
    entityId: id,
    ipAddress: actor.ipAddress,
  });
}
