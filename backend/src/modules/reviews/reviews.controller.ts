import type { Request, Response } from 'express';
import {
  moderateReviewStatusSchema,
  submitPublicReviewSchema,
  type AdminReviewDto,
  type ApiSuccessResponse,
  type PublicReviewDto,
} from '@zeylanro/shared';
import { AppError } from '../../middlewares/error.middleware';
import * as reviewsService from './reviews.service';

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function getClientIp(req: Request): string | null {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0]!.trim();
  }
  return req.ip ?? null;
}

export async function listPublicReviewsController(req: Request, res: Response): Promise<void> {
  const limit = req.query.limit ? Number(req.query.limit) : undefined;
  const data = await reviewsService.listPublicReviews(
    Number.isFinite(limit) ? limit : undefined
  );
  const payload: ApiSuccessResponse<PublicReviewDto[]> = {
    success: true,
    data,
  };
  res.json(payload);
}

export async function submitPublicReviewController(req: Request, res: Response): Promise<void> {
  const parsed = submitPublicReviewSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(
      parsed.error.issues[0]?.message ?? 'Please check your review details and try again.',
      400,
      'VALIDATION_ERROR'
    );
  }

  const data = await reviewsService.submitPublicReview(parsed.data);
  const payload: ApiSuccessResponse<{ submitted: boolean; message: string }> = {
    success: true,
    data,
  };
  res.status(201).json(payload);
}

export async function listAdminReviewsController(req: Request, res: Response): Promise<void> {
  const status = typeof req.query.status === 'string' ? req.query.status : undefined;
  const data = await reviewsService.listAdminReviews(req.authUser!.agency.id, status);
  const payload: ApiSuccessResponse<AdminReviewDto[]> = {
    success: true,
    data,
  };
  res.json(payload);
}

export async function moderateReviewStatusController(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id ?? '');
  if (!uuidRegex.test(id)) {
    throw new AppError('Invalid review ID.', 400, 'INVALID_ID');
  }

  const parsed = moderateReviewStatusSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(
      parsed.error.issues[0]?.message ?? 'Invalid review status.',
      400,
      'VALIDATION_ERROR'
    );
  }

  const data = await reviewsService.moderateReviewStatus({
    agencyId: req.authUser!.agency.id,
    actorUserId: req.authUser!.id,
    ipAddress: getClientIp(req),
    reviewId: id,
    status: parsed.data.status,
  });

  const payload: ApiSuccessResponse<AdminReviewDto> = {
    success: true,
    data,
  };
  res.json(payload);
}

export async function deleteReviewController(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id ?? '');
  if (!uuidRegex.test(id)) {
    throw new AppError('Invalid review ID.', 400, 'INVALID_ID');
  }

  await reviewsService.deleteReview({
    agencyId: req.authUser!.agency.id,
    actorUserId: req.authUser!.id,
    ipAddress: getClientIp(req),
    reviewId: id,
  });

  const payload: ApiSuccessResponse<{ deleted: boolean }> = {
    success: true,
    data: { deleted: true },
  };
  res.json(payload);
}
