import { Router } from 'express';
import { requireAuth, requireRole } from '../../middlewares/auth.middleware';
import * as bookingsController from './bookings.controller';

export const adminBookingsRouter = Router();

adminBookingsRouter.use(
  '/bookings',
  requireAuth,
  requireRole('SUPER_ADMIN', 'AGENCY_ADMIN', 'MANAGER', 'STAFF')
);

adminBookingsRouter.get('/bookings', bookingsController.listBookingsHandler);
adminBookingsRouter.get('/bookings/availability', bookingsController.getAvailabilityHandler);
adminBookingsRouter.post(
  '/bookings/from-quotation/:quotationId',
  bookingsController.convertQuotationHandler
);
adminBookingsRouter.patch('/bookings/:id/status', bookingsController.updateBookingStatusHandler);
adminBookingsRouter.put(
  '/bookings/:id/resources',
  bookingsController.assignBookingResourcesHandler
);
