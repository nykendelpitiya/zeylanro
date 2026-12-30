import { Router } from 'express';
import { requireAuth, requireRole } from '../../middlewares/auth.middleware';
import {
  cancelNotificationController,
  listAdminNotificationsController,
  resendNotificationController,
  runAlertsCheckController,
} from './notifications.controller';

// Strict AGENCY_ADMIN+ RBAC per Feature 10 spec
export const adminNotificationsRouter = Router();
adminNotificationsRouter.use(
  '/notifications',
  requireAuth,
  requireRole('SUPER_ADMIN', 'AGENCY_ADMIN')
);

adminNotificationsRouter.get('/notifications', listAdminNotificationsController);
adminNotificationsRouter.post('/notifications/:id/resend', resendNotificationController);
adminNotificationsRouter.post('/notifications/:id/cancel', cancelNotificationController);
adminNotificationsRouter.post('/notifications/run-cycle', runAlertsCheckController);
