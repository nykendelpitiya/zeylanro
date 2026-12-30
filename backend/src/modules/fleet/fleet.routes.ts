import { Router } from 'express';
import { requireAuth, requireRole } from '../../middlewares/auth.middleware';
import {
  createAdminDriverController,
  createAdminTourGuideController,
  createAdminVehicleController,
  createMaintenanceBlockController,
  deleteAdminDriverController,
  deleteAdminTourGuideController,
  deleteAdminVehicleController,
  deleteMaintenanceBlockController,
  listAdminDriversController,
  listAdminTourGuidesController,
  listAdminVehiclesController,
  listMaintenanceBlocksController,
  listPublicFleetController,
  updateAdminDriverController,
  updateAdminTourGuideController,
  updateAdminVehicleController,
} from './fleet.controller';

export const publicFleetRouter = Router();

publicFleetRouter.get('/fleet', listPublicFleetController);

export const adminFleetRouter = Router();

adminFleetRouter.use(
  ['/fleet', '/drivers', '/guides'],
  requireAuth,
  requireRole('SUPER_ADMIN', 'AGENCY_ADMIN', 'MANAGER')
);

// Vehicles & Maintenance Blocks
adminFleetRouter.get('/fleet', listAdminVehiclesController);
adminFleetRouter.post('/fleet', createAdminVehicleController);
adminFleetRouter.patch('/fleet/:id', updateAdminVehicleController);
adminFleetRouter.delete('/fleet/:id', deleteAdminVehicleController);

adminFleetRouter.get('/fleet/:id/maintenance', listMaintenanceBlocksController);
adminFleetRouter.post('/fleet/:id/maintenance', createMaintenanceBlockController);
adminFleetRouter.delete('/fleet/maintenance/:blockId', deleteMaintenanceBlockController);

// Drivers
adminFleetRouter.get('/drivers', listAdminDriversController);
adminFleetRouter.post('/drivers', createAdminDriverController);
adminFleetRouter.patch('/drivers/:id', updateAdminDriverController);
adminFleetRouter.delete('/drivers/:id', deleteAdminDriverController);

// Tour Guides
adminFleetRouter.get('/guides', listAdminTourGuidesController);
adminFleetRouter.post('/guides', createAdminTourGuideController);
adminFleetRouter.patch('/guides/:id', updateAdminTourGuideController);
adminFleetRouter.delete('/guides/:id', deleteAdminTourGuideController);
