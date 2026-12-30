import type { Request, Response } from 'express';
import {
  createStaffUserSchema,
  updateAgencySettingsSchema,
  updateStaffUserSchema,
  type AgencySettingsDto,
  type ApiSuccessResponse,
  type AuditLogsResponseDto,
  type StaffUserDto,
} from '@zeylanro/shared';
import { AppError } from '../../middlewares/error.middleware';
import * as adminService from './admin.service';

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;

function getClientIp(req: Request): string | null {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0]!.trim();
  }
  return req.ip ?? null;
}

export async function listStaffUsersController(req: Request, res: Response): Promise<void> {
  const data = await adminService.listStaffUsers(req.authUser!.agency.id);
  const payload: ApiSuccessResponse<StaffUserDto[]> = { success: true, data };
  res.json(payload);
}

export async function createStaffUserController(req: Request, res: Response): Promise<void> {
  const parsed = createStaffUserSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(
      parsed.error.issues[0]?.message ?? 'Invalid staff account payload.',
      400,
      'VALIDATION_ERROR'
    );
  }

  const data = await adminService.createStaffUser({
    agencyId: req.authUser!.agency.id,
    actorUserId: req.authUser!.id,
    actorRole: req.authUser!.role,
    ipAddress: getClientIp(req),
    input: parsed.data,
  });

  const payload: ApiSuccessResponse<StaffUserDto> = { success: true, data };
  res.status(201).json(payload);
}

export async function updateStaffUserController(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id ?? '');
  if (!uuidRegex.test(id)) {
    throw new AppError('Invalid user ID.', 400, 'INVALID_ID');
  }

  const parsed = updateStaffUserSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(
      parsed.error.issues[0]?.message ?? 'Invalid staff update payload.',
      400,
      'VALIDATION_ERROR'
    );
  }

  const data = await adminService.updateStaffUser({
    agencyId: req.authUser!.agency.id,
    actorUserId: req.authUser!.id,
    actorRole: req.authUser!.role,
    ipAddress: getClientIp(req),
    targetUserId: id,
    input: parsed.data,
  });

  const payload: ApiSuccessResponse<StaffUserDto> = { success: true, data };
  res.json(payload);
}

export async function getAgencySettingsController(req: Request, res: Response): Promise<void> {
  const data = await adminService.getAgencySettings(req.authUser!.agency.id);
  const payload: ApiSuccessResponse<AgencySettingsDto> = { success: true, data };
  res.json(payload);
}

export async function updateAgencySettingsController(req: Request, res: Response): Promise<void> {
  const parsed = updateAgencySettingsSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(
      parsed.error.issues[0]?.message ?? 'Invalid agency settings payload.',
      400,
      'VALIDATION_ERROR'
    );
  }

  const data = await adminService.updateAgencySettings({
    agencyId: req.authUser!.agency.id,
    actorUserId: req.authUser!.id,
    ipAddress: getClientIp(req),
    input: parsed.data,
  });

  const payload: ApiSuccessResponse<AgencySettingsDto> = { success: true, data };
  res.json(payload);
}

export async function listAuditLogsController(req: Request, res: Response): Promise<void> {
  const action = typeof req.query.action === 'string' ? req.query.action : undefined;
  const entityType = typeof req.query.entityType === 'string' ? req.query.entityType : undefined;
  const actorUserId =
    typeof req.query.actorUserId === 'string' && uuidRegex.test(req.query.actorUserId)
      ? req.query.actorUserId
      : undefined;
  const startDate =
    typeof req.query.startDate === 'string' && isoDateRegex.test(req.query.startDate)
      ? req.query.startDate
      : undefined;
  const endDate =
    typeof req.query.endDate === 'string' && isoDateRegex.test(req.query.endDate)
      ? req.query.endDate
      : undefined;
  const limit = req.query.limit ? Number(req.query.limit) : undefined;
  const offset = req.query.offset ? Number(req.query.offset) : undefined;

  const data = await adminService.listAuditLogs(req.authUser!.agency.id, {
    action,
    entityType,
    actorUserId,
    startDate,
    endDate,
    limit: Number.isFinite(limit) ? limit : undefined,
    offset: Number.isFinite(offset) ? offset : undefined,
  });

  const payload: ApiSuccessResponse<AuditLogsResponseDto> = { success: true, data };
  res.json(payload);
}
