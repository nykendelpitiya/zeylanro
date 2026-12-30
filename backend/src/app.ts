import express, { type Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import type { ApiSuccessResponse, HealthStatus } from '@zeylanro/shared';
import { env } from './config/env';
import { checkDatabaseConnection } from './config/db';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware';
import { authRouter } from './modules/auth/auth.routes';
import {
  adminCatalogRouter,
  publicCatalogRouter,
} from './modules/catalog/catalog.routes';
import { adminGovernanceRouter } from './modules/admin/admin.routes';
import { adminBookingsRouter } from './modules/bookings/bookings.routes';
import { adminCrmRouter } from './modules/crm/crm.routes';
import { adminFinanceRouter } from './modules/finance/finance.routes';
import { adminFleetRouter, publicFleetRouter } from './modules/fleet/fleet.routes';
import { adminInquiriesRouter, publicInquiriesRouter } from './modules/inquiries/inquiries.routes';
import { adminNotificationsRouter } from './modules/notifications/notifications.routes';
import { publicPlannerRouter } from './modules/planner/planner.routes';
import { adminReviewsRouter, publicReviewsRouter } from './modules/reviews/reviews.routes';

export function createApp(): Express {
  const app = express();

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  app.use(
    cors({
      origin: env.FRONTEND_URL,
      credentials: true,
    })
  );

  app.use(compression());
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());

  app.get('/api/health', async (_req, res) => {
    const db = await checkDatabaseConnection();
    const payload: ApiSuccessResponse<HealthStatus> = {
      success: true,
      data: {
        service: 'zeylanro-api',
        environment: env.NODE_ENV,
        database: db.connected ? 'connected' : 'disconnected',
        serverTime: db.serverTime,
      },
    };
    res.status(db.connected ? 200 : 503).json(payload);
  });

  app.use('/api/auth', authRouter);
  app.use('/api/public', publicCatalogRouter);
  app.use('/api/public', publicFleetRouter);
  app.use('/api/public', publicPlannerRouter);
  app.use('/api/public', publicInquiriesRouter);
  app.use('/api/public', publicReviewsRouter);
  app.use('/api/admin', adminCatalogRouter);
  app.use('/api/admin', adminFleetRouter);
  app.use('/api/admin', adminInquiriesRouter);
  app.use('/api/admin', adminBookingsRouter);
  app.use('/api/admin', adminCrmRouter);
  app.use('/api/admin', adminReviewsRouter);
  app.use('/api/admin', adminFinanceRouter);
  app.use('/api/admin', adminNotificationsRouter);
  app.use('/api/admin', adminGovernanceRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
