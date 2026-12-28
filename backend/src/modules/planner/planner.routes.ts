import { Router } from 'express';
import * as plannerController from './planner.controller';

export const publicPlannerRouter = Router();

publicPlannerRouter.post('/planner/estimate-route', plannerController.estimateRouteHandler);
publicPlannerRouter.post('/planner/match-vehicles', plannerController.matchVehiclesHandler);
