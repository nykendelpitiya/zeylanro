import type { NextFunction, Request, Response } from 'express';
import {
  estimateRouteSchema,
  matchVehiclesSchema,
  type ApiSuccessResponse,
  type RouteEstimateDto,
  type VehicleMatchResultDto,
} from '@zeylanro/shared';
import { AppError } from '../../middlewares/error.middleware';
import * as plannerService from './planner.service';

export async function estimateRouteHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = estimateRouteSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        'Invalid route estimation request',
        400,
        'VALIDATION_ERROR',
        parsed.error.flatten().fieldErrors
      );
    }

    const estimate = await plannerService.estimateRoute(parsed.data);
    const payload: ApiSuccessResponse<RouteEstimateDto> = {
      success: true,
      data: estimate,
    };
    res.json(payload);
  } catch (err) {
    next(err);
  }
}

export async function matchVehiclesHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = matchVehiclesSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        'Invalid vehicle matching request',
        400,
        'VALIDATION_ERROR',
        parsed.error.flatten().fieldErrors
      );
    }

    const result = await plannerService.matchVehicles(parsed.data);
    const payload: ApiSuccessResponse<VehicleMatchResultDto> = {
      success: true,
      data: result,
    };
    res.json(payload);
  } catch (err) {
    next(err);
  }
}
