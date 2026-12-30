import { Router } from 'express';
import { requireAuth, requireRole } from '../../middlewares/auth.middleware';
import {
  createAdminDestinationController,
  createAdminPackageController,
  deleteAdminDestinationController,
  deleteAdminPackageController,
  deleteAdminRouteController,
  getPublicDestinationBySlugController,
  getPublicPackageBySlugController,
  listAdminDestinationsController,
  listAdminPackagesController,
  listAdminRoutesController,
  listPublicDestinationsController,
  listPublicPackagesController,
  updateAdminDestinationController,
  updateAdminPackageController,
  upsertAdminRouteController,
} from './catalog.controller';

export const publicCatalogRouter = Router();

publicCatalogRouter.get('/destinations', listPublicDestinationsController);
publicCatalogRouter.get('/destinations/:slug', getPublicDestinationBySlugController);
publicCatalogRouter.get('/packages', listPublicPackagesController);
publicCatalogRouter.get('/packages/:slug', getPublicPackageBySlugController);

export const adminCatalogRouter = Router();

adminCatalogRouter.use(
  ['/destinations', '/routes', '/packages'],
  requireAuth,
  requireRole('SUPER_ADMIN', 'AGENCY_ADMIN')
);

adminCatalogRouter.get('/destinations', listAdminDestinationsController);
adminCatalogRouter.post('/destinations', createAdminDestinationController);
adminCatalogRouter.patch('/destinations/:id', updateAdminDestinationController);
adminCatalogRouter.delete('/destinations/:id', deleteAdminDestinationController);

adminCatalogRouter.get('/routes', listAdminRoutesController);
adminCatalogRouter.post('/routes', upsertAdminRouteController);
adminCatalogRouter.delete('/routes/:id', deleteAdminRouteController);

adminCatalogRouter.get('/packages', listAdminPackagesController);
adminCatalogRouter.post('/packages', createAdminPackageController);
adminCatalogRouter.patch('/packages/:id', updateAdminPackageController);
adminCatalogRouter.delete('/packages/:id', deleteAdminPackageController);
