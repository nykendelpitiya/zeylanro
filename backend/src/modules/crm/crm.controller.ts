import type { Request, Response } from 'express';
import {
  createCustomerSchema,
  updateCustomerSchema,
  type ApiSuccessResponse,
  type CustomerDirectoryResponseDto,
  type CustomerProfile360Dto,
} from '@zeylanro/shared';
import { AppError } from '../../middlewares/error.middleware';
import * as crmService from './crm.service';

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function getClientIp(req: Request): string | null {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0]!.trim();
  }
  return req.ip ?? null;
}

export async function listCustomersController(req: Request, res: Response): Promise<void> {
  const agencyId = req.authUser!.agency.id;
  const search = typeof req.query.search === 'string' ? req.query.search : undefined;
  const limit = req.query.limit ? Number(req.query.limit) : undefined;
  const offset = req.query.offset ? Number(req.query.offset) : undefined;

  const data = await crmService.listCustomers(agencyId, {
    search,
    limit: Number.isFinite(limit) ? limit : undefined,
    offset: Number.isFinite(offset) ? offset : undefined,
  });

  const payload: ApiSuccessResponse<CustomerDirectoryResponseDto> = {
    success: true,
    data,
  };
  res.json(payload);
}

export async function getCustomer360Controller(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id ?? '');
  if (!uuidRegex.test(id)) {
    throw new AppError('Invalid customer ID.', 400, 'INVALID_ID');
  }

  const data = await crmService.getCustomer360(req.authUser!.agency.id, id);
  const payload: ApiSuccessResponse<CustomerProfile360Dto> = {
    success: true,
    data,
  };
  res.json(payload);
}

export async function createCustomerController(req: Request, res: Response): Promise<void> {
  const parsed = createCustomerSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(
      parsed.error.issues[0]?.message ?? 'Invalid customer payload.',
      400,
      'VALIDATION_ERROR'
    );
  }

  const data = await crmService.createCustomer({
    agencyId: req.authUser!.agency.id,
    actorUserId: req.authUser!.id,
    ipAddress: getClientIp(req),
    input: parsed.data,
  });

  const payload: ApiSuccessResponse<CustomerProfile360Dto> = {
    success: true,
    data,
  };
  res.status(201).json(payload);
}

export async function updateCustomerController(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id ?? '');
  if (!uuidRegex.test(id)) {
    throw new AppError('Invalid customer ID.', 400, 'INVALID_ID');
  }

  const parsed = updateCustomerSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(
      parsed.error.issues[0]?.message ?? 'Invalid customer update payload.',
      400,
      'VALIDATION_ERROR'
    );
  }

  const data = await crmService.updateCustomer({
    agencyId: req.authUser!.agency.id,
    actorUserId: req.authUser!.id,
    ipAddress: getClientIp(req),
    customerId: id,
    input: parsed.data,
  });

  const payload: ApiSuccessResponse<CustomerProfile360Dto> = {
    success: true,
    data,
  };
  res.json(payload);
}
