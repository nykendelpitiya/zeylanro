import type { NextFunction, Request, Response } from 'express';
import {
  assignBookingResourcesSchema,
  convertQuotationToBookingSchema,
  updateBookingStatusSchema,
  type ApiSuccessResponse,
  type BookingDto,
  type ResourceAvailabilityDto,
} from '@zeylanro/shared';
import { AppError } from '../../middlewares/error.middleware';
import * as bookingsService from './bookings.service';

const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;

function getActor(req: Request) {
  if (!req.authUser) {
    throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');
  }
  return {
    agencyId: req.authUser.agency.id,
    userId: req.authUser.id,
  };
}

function requireParam(req: Request, key: string): string {
  const val = req.params[key];
  if (typeof val !== 'string' || val.trim().length === 0) {
    throw new AppError(`Missing parameter: ${key}`, 400, 'INVALID_PARAM');
  }
  return val.trim();
}

export async function listBookingsHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { agencyId } = getActor(req);
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const bookings = await bookingsService.listBookings(agencyId, status);
    const payload: ApiSuccessResponse<BookingDto[]> = { success: true, data: bookings };
    res.json(payload);
  } catch (err) {
    next(err);
  }
}

export async function getAvailabilityHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { agencyId } = getActor(req);
    const startDate = typeof req.query.startDate === 'string' ? req.query.startDate : '';
    const endDate = typeof req.query.endDate === 'string' ? req.query.endDate : '';
    const excludeBookingId =
      typeof req.query.excludeBookingId === 'string' && req.query.excludeBookingId.trim()
        ? req.query.excludeBookingId.trim()
        : undefined;

    if (!isoDateRegex.test(startDate) || !isoDateRegex.test(endDate)) {
      throw new AppError('startDate and endDate must be YYYY-MM-DD.', 400, 'INVALID_DATES');
    }

    const availability = await bookingsService.getAvailability(
      agencyId,
      startDate,
      endDate,
      excludeBookingId
    );
    const payload: ApiSuccessResponse<ResourceAvailabilityDto> = {
      success: true,
      data: availability,
    };
    res.json(payload);
  } catch (err) {
    next(err);
  }
}

export async function convertQuotationHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { agencyId, userId } = getActor(req);
    const quotationId = requireParam(req, 'quotationId');
    const parsed = convertQuotationToBookingSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        'Please check the booking dates and resource fields.',
        400,
        'VALIDATION_ERROR',
        parsed.error.flatten().fieldErrors
      );
    }

    const booking = await bookingsService.convertQuotationToBooking({
      agencyId,
      actorUserId: userId,
      quotationId,
      input: parsed.data,
    });
    const payload: ApiSuccessResponse<BookingDto> = { success: true, data: booking };
    res.status(201).json(payload);
  } catch (err) {
    next(err);
  }
}

export async function updateBookingStatusHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { agencyId, userId } = getActor(req);
    const bookingId = requireParam(req, 'id');
    const parsed = updateBookingStatusSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        'Invalid booking status update.',
        400,
        'VALIDATION_ERROR',
        parsed.error.flatten().fieldErrors
      );
    }

    const updated = await bookingsService.updateBookingStatus({
      agencyId,
      actorUserId: userId,
      bookingId,
      status: parsed.data.status,
      operationalNotes: parsed.data.operationalNotes,
    });
    const payload: ApiSuccessResponse<BookingDto> = { success: true, data: updated };
    res.json(payload);
  } catch (err) {
    next(err);
  }
}

export async function assignBookingResourcesHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { agencyId, userId } = getActor(req);
    const bookingId = requireParam(req, 'id');
    const parsed = assignBookingResourcesSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        'Invalid resource assignment payload.',
        400,
        'VALIDATION_ERROR',
        parsed.error.flatten().fieldErrors
      );
    }

    const updated = await bookingsService.assignBookingResources({
      agencyId,
      actorUserId: userId,
      bookingId,
      input: parsed.data,
    });
    const payload: ApiSuccessResponse<BookingDto> = { success: true, data: updated };
    res.json(payload);
  } catch (err) {
    next(err);
  }
}
