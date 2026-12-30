import type {
  AssignBookingResourcesInput,
  BookingDto,
  BookingLifecycleStatus,
  ConvertQuotationToBookingInput,
  ResourceAvailabilityDto,
} from '@zeylanro/shared';
import { withTransaction } from '../../config/db';
import { env } from '../../config/env';
import { triggerNotificationDrainAsync } from '../../jobs/email-scheduler.job';
import { AppError } from '../../middlewares/error.middleware';
import { generateBookingCode } from '../../utils/reference-code';
import {
  enqueueNotification,
  enqueueTripReminderIfFuture,
} from '../notifications/notifications.repo';
import * as bookingsRepo from './bookings.repo';

async function generateUniqueBookingReference(agencyId: string): Promise<string> {
  for (let attempt = 0; attempt < 12; attempt++) {
    const candidate = generateBookingCode(env.BOOKING_REFERENCE_PREFIX, 4);
    const exists = await bookingsRepo.bookingReferenceExists(agencyId, candidate);
    if (!exists) return candidate;
  }
  return generateBookingCode(env.BOOKING_REFERENCE_PREFIX, 5);
}

export async function listBookings(agencyId: string, status?: string): Promise<BookingDto[]> {
  return bookingsRepo.findAdminBookings(agencyId, status);
}

export async function getAvailability(
  agencyId: string,
  startDate: string,
  endDate: string,
  excludeBookingId?: string
): Promise<ResourceAvailabilityDto> {
  if (endDate < startDate) {
    throw new AppError('End date must be on or after start date.', 400, 'INVALID_DATES');
  }
  return bookingsRepo.findLiveResourceAvailability(
    agencyId,
    startDate,
    endDate,
    excludeBookingId
  );
}

export async function convertQuotationToBooking(params: {
  agencyId: string;
  actorUserId: string;
  quotationId: string;
  input: ConvertQuotationToBookingInput;
}): Promise<BookingDto> {
  const quotation = await bookingsRepo.findQuotationForConversion(
    params.agencyId,
    params.quotationId
  );
  if (!quotation) {
    throw new AppError('Quotation not found for your agency.', 404, 'QUOTATION_NOT_FOUND');
  }

  const vehicleId = params.input.vehicleId || quotation.vehicle_id || null;
  const driverId = params.input.driverId || quotation.driver_id || null;
  const guideId = params.input.guideId || quotation.guide_id || null;

  if (vehicleId) {
    const maint = await bookingsRepo.checkVehicleMaintenanceConflict(
      vehicleId,
      params.input.startDate,
      params.input.endDate
    );
    if (maint) {
      throw new AppError(
        `Selected vehicle is scheduled for maintenance from ${maint.startDate} to ${maint.endDate} (${maint.reason}).`,
        409,
        'VEHICLE_MAINTENANCE_CONFLICT'
      );
    }
  }

  const bookingReference = await generateUniqueBookingReference(params.agencyId);

  const bookingId = await bookingsRepo.createBookingFromQuotationTransaction({
    agencyId: params.agencyId,
    actorUserId: params.actorUserId,
    bookingReference,
    quotation,
    startDate: params.input.startDate,
    endDate: params.input.endDate,
    vehicleId,
    driverId,
    guideId,
    operationalNotes: params.input.operationalNotes || null,
  });

  const booking = await bookingsRepo.findAdminBookingById(params.agencyId, bookingId);
  if (!booking) {
    throw new AppError('Failed to load created booking.', 500, 'BOOKING_LOAD_FAILED');
  }

  // Queue BOOKING_CONFIRMED (immediate) + TRIP_REMINDER (48h before departure) and dispatch async
  const vehicleLabel = booking.assignment?.vehicle
    ? `${booking.assignment.vehicle.name} (${booking.assignment.vehicle.make} ${booking.assignment.vehicle.model} · ${booking.assignment.vehicle.registrationNumber})`
    : null;
  const driverLabel = booking.assignment?.driver
    ? `${booking.assignment.driver.fullName} (${booking.assignment.driver.experienceYears}+ yrs exp)`
    : null;
  const driverPhone = booking.assignment?.driver?.phone ?? null;
  const guideLabel = booking.assignment?.guide
    ? `${booking.assignment.guide.fullName} (${booking.assignment.guide.languages.join(', ')})`
    : null;

  await withTransaction(async (client) => {
    await enqueueNotification(
      {
        agencyId: params.agencyId,
        bookingId: booking.id,
        quotationId: booking.quotationId,
        recipientEmail: booking.customerEmail,
        templateKey: 'BOOKING_CONFIRMED',
        subject: `Booking Confirmed (${booking.bookingReference}) — ZEYLANRO Travels`,
        payload: {
          touristName: booking.customerName,
          bookingReference: booking.bookingReference,
          tourTitle: booking.tourTitle,
          startDate: booking.startDate,
          endDate: booking.endDate,
          agreedAmount: booking.agreedAmount,
          currency: booking.currency,
          vehicleLabel,
          driverLabel,
          driverPhone,
          guideLabel,
        },
      },
      client
    );

    await enqueueTripReminderIfFuture(client, {
      agencyId: params.agencyId,
      bookingId: booking.id,
      recipientEmail: booking.customerEmail,
      bookingReference: booking.bookingReference,
      touristName: booking.customerName,
      tourTitle: booking.tourTitle,
      startDate: booking.startDate,
      endDate: booking.endDate,
      vehicleLabel,
      driverLabel,
      driverPhone,
      guideLabel,
    });
  });

  triggerNotificationDrainAsync();

  return booking;
}

export async function updateBookingStatus(params: {
  agencyId: string;
  actorUserId: string;
  bookingId: string;
  status: BookingLifecycleStatus;
  operationalNotes?: string | null;
}): Promise<BookingDto> {
  const ok = await bookingsRepo.updateBookingStatusTransaction(params);
  if (!ok) {
    throw new AppError('Booking not found.', 404, 'BOOKING_NOT_FOUND');
  }
  const updated = await bookingsRepo.findAdminBookingById(params.agencyId, params.bookingId);
  if (!updated) {
    throw new AppError('Booking not found.', 404, 'BOOKING_NOT_FOUND');
  }
  return updated;
}

export async function assignBookingResources(params: {
  agencyId: string;
  actorUserId: string;
  bookingId: string;
  input: AssignBookingResourcesInput;
}): Promise<BookingDto> {
  const existing = await bookingsRepo.findAdminBookingById(params.agencyId, params.bookingId);
  if (!existing) {
    throw new AppError('Booking not found.', 404, 'BOOKING_NOT_FOUND');
  }
  if (existing.status === 'CANCELLED' || existing.status === 'COMPLETED') {
    throw new AppError(
      'Cannot reassign resources on a completed or cancelled booking.',
      400,
      'BOOKING_CLOSED'
    );
  }

  const startDate = params.input.startDate ?? existing.startDate;
  const endDate = params.input.endDate ?? existing.endDate;
  const vehicleId = params.input.vehicleId || null;
  const driverId = params.input.driverId || null;
  const guideId = params.input.guideId || null;

  if (vehicleId) {
    const maint = await bookingsRepo.checkVehicleMaintenanceConflict(
      vehicleId,
      startDate,
      endDate
    );
    if (maint) {
      throw new AppError(
        `Selected vehicle is scheduled for maintenance from ${maint.startDate} to ${maint.endDate} (${maint.reason}).`,
        409,
        'VEHICLE_MAINTENANCE_CONFLICT'
      );
    }
  }

  await bookingsRepo.reassignBookingResourcesTransaction({
    agencyId: params.agencyId,
    actorUserId: params.actorUserId,
    bookingId: params.bookingId,
    startDate,
    endDate,
    vehicleId,
    driverId,
    guideId,
  });

  const updated = await bookingsRepo.findAdminBookingById(params.agencyId, params.bookingId);
  if (!updated) {
    throw new AppError('Booking not found.', 404, 'BOOKING_NOT_FOUND');
  }
  return updated;
}
