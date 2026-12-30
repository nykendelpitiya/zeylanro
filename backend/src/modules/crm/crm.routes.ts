import { Router } from 'express';
import { requireAuth, requireRole } from '../../middlewares/auth.middleware';
import {
  createCustomerController,
  getCustomer360Controller,
  listCustomersController,
  updateCustomerController,
} from './crm.controller';

export const adminCrmRouter = Router();

adminCrmRouter.use(
  '/customers',
  requireAuth,
  requireRole('SUPER_ADMIN', 'AGENCY_ADMIN', 'MANAGER', 'STAFF')
);

adminCrmRouter.get('/customers', listCustomersController);
adminCrmRouter.get('/customers/:id', getCustomer360Controller);
adminCrmRouter.post('/customers', createCustomerController);
adminCrmRouter.patch('/customers/:id', updateCustomerController);
