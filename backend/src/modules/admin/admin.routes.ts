import { Router } from 'express';
import { requireAuth, requireRole } from '../../middlewares/auth.middleware';
import {
  createStaffUserController,
  getAgencySettingsController,
  listAuditLogsController,
  listStaffUsersController,
  updateAgencySettingsController,
  updateStaffUserController,
} from './admin.controller';

// Strict AGENCY_ADMIN+ RBAC; audit_logs is strictly append-only (GET only — no PUT/PATCH/DELETE)
export const adminGovernanceRouter = Router();
adminGovernanceRouter.use(
  ['/users', '/settings', '/audit-logs'],
  requireAuth,
  requireRole('SUPER_ADMIN', 'AGENCY_ADMIN')
);

adminGovernanceRouter.get('/users', listStaffUsersController);
adminGovernanceRouter.post('/users', createStaffUserController);
adminGovernanceRouter.patch('/users/:id', updateStaffUserController);

adminGovernanceRouter.get('/settings', getAgencySettingsController);
adminGovernanceRouter.patch('/settings', updateAgencySettingsController);

adminGovernanceRouter.get('/audit-logs', listAuditLogsController);
