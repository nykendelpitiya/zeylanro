import type { Request, Response } from 'express';
import {
  createExpenseSchema,
  updateExpenseSchema,
  type AnalyticsOverviewDto,
  type AnalyticsUtilizationDto,
  type ApiSuccessResponse,
  type MonthlyPerformanceDto,
  type OperationalExpenseDto,
} from '@zeylanro/shared';
import { AppError } from '../../middlewares/error.middleware';
import * as financeService from './finance.service';

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;

function getClientIp(req: Request): string | null {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0]!.trim();
  }
  return req.ip ?? null;
}

export async function listExpensesController(req: Request, res: Response): Promise<void> {
  const category = typeof req.query.category === 'string' ? req.query.category : undefined;
  const startDate =
    typeof req.query.startDate === 'string' && isoDateRegex.test(req.query.startDate)
      ? req.query.startDate
      : undefined;
  const endDate =
    typeof req.query.endDate === 'string' && isoDateRegex.test(req.query.endDate)
      ? req.query.endDate
      : undefined;
  const bookingId =
    typeof req.query.bookingId === 'string' && uuidRegex.test(req.query.bookingId)
      ? req.query.bookingId
      : undefined;
  const vehicleId =
    typeof req.query.vehicleId === 'string' && uuidRegex.test(req.query.vehicleId)
      ? req.query.vehicleId
      : undefined;

  const data = await financeService.listExpenses(req.authUser!.agency.id, {
    category,
    startDate,
    endDate,
    bookingId,
    vehicleId,
  });

  const payload: ApiSuccessResponse<OperationalExpenseDto[]> = {
    success: true,
    data,
  };
  res.json(payload);
}

export async function createExpenseController(req: Request, res: Response): Promise<void> {
  const parsed = createExpenseSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(
      parsed.error.issues[0]?.message ?? 'Invalid expense payload.',
      400,
      'VALIDATION_ERROR'
    );
  }

  const data = await financeService.createExpense({
    agencyId: req.authUser!.agency.id,
    actorUserId: req.authUser!.id,
    ipAddress: getClientIp(req),
    input: parsed.data,
  });

  const payload: ApiSuccessResponse<OperationalExpenseDto> = {
    success: true,
    data,
  };
  res.status(201).json(payload);
}

export async function updateExpenseController(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id ?? '');
  if (!uuidRegex.test(id)) {
    throw new AppError('Invalid expense ID.', 400, 'INVALID_ID');
  }

  const parsed = updateExpenseSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(
      parsed.error.issues[0]?.message ?? 'Invalid expense update payload.',
      400,
      'VALIDATION_ERROR'
    );
  }

  const data = await financeService.updateExpense({
    agencyId: req.authUser!.agency.id,
    actorUserId: req.authUser!.id,
    ipAddress: getClientIp(req),
    expenseId: id,
    input: parsed.data,
  });

  const payload: ApiSuccessResponse<OperationalExpenseDto> = {
    success: true,
    data,
  };
  res.json(payload);
}

export async function deleteExpenseController(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id ?? '');
  if (!uuidRegex.test(id)) {
    throw new AppError('Invalid expense ID.', 400, 'INVALID_ID');
  }

  await financeService.deleteExpense({
    agencyId: req.authUser!.agency.id,
    actorUserId: req.authUser!.id,
    ipAddress: getClientIp(req),
    expenseId: id,
  });

  const payload: ApiSuccessResponse<{ deleted: boolean }> = {
    success: true,
    data: { deleted: true },
  };
  res.json(payload);
}

export async function getAnalyticsOverviewController(req: Request, res: Response): Promise<void> {
  const data = await financeService.getAnalyticsOverview(req.authUser!.agency.id);
  const payload: ApiSuccessResponse<AnalyticsOverviewDto> = {
    success: true,
    data,
  };
  res.json(payload);
}

export async function getMonthlyPerformanceController(
  req: Request,
  res: Response
): Promise<void> {
  const months = req.query.months ? Number(req.query.months) : 6;
  const data = await financeService.getMonthlyPerformance(
    req.authUser!.agency.id,
    Number.isFinite(months) ? months : 6
  );
  const payload: ApiSuccessResponse<MonthlyPerformanceDto> = {
    success: true,
    data,
  };
  res.json(payload);
}

export async function getAnalyticsUtilizationController(
  req: Request,
  res: Response
): Promise<void> {
  const startDate =
    typeof req.query.startDate === 'string' && isoDateRegex.test(req.query.startDate)
      ? req.query.startDate
      : undefined;
  const endDate =
    typeof req.query.endDate === 'string' && isoDateRegex.test(req.query.endDate)
      ? req.query.endDate
      : undefined;

  const data = await financeService.getAnalyticsUtilization(
    req.authUser!.agency.id,
    startDate,
    endDate
  );
  const payload: ApiSuccessResponse<AnalyticsUtilizationDto> = {
    success: true,
    data,
  };
  res.json(payload);
}
