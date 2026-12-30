import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { env } from '../../config/env';
import { requireAuth, requireRole } from '../../middlewares/auth.middleware';
import * as inquiriesController from './inquiries.controller';

const publicInquiryLimiter = rateLimit({
  windowMs: env.INQUIRY_RATE_LIMIT_WINDOW_MS,
  max: env.INQUIRY_RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many requests from this IP. Please wait 15 minutes before trying again.',
    },
  },
});

const publicQuoteResponseLimiter = rateLimit({
  windowMs: env.INQUIRY_RATE_LIMIT_WINDOW_MS,
  max: Math.max(10, env.INQUIRY_RATE_LIMIT_MAX * 2),
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many requests. Please wait a few minutes and try again.',
    },
  },
});

// Public Write-Only Postbox + Secret-Tokenized Quotation Access (NO requireAuth)
export const publicInquiriesRouter = Router();

publicInquiriesRouter.post(
  '/inquiries',
  publicInquiryLimiter,
  inquiriesController.submitPublicInquiryHandler
);

publicInquiriesRouter.get(
  '/quotations/:token',
  inquiriesController.getPublicQuotationHandler
);

publicInquiriesRouter.post(
  '/quotations/:token/respond',
  publicQuoteResponseLimiter,
  inquiriesController.respondPublicQuotationHandler
);

// Protected Admin & Staff-Only Read & Quotation Builder (JWT Cookie + RBAC + Agency Isolation)
export const adminInquiriesRouter = Router();

adminInquiriesRouter.use(
  '/inquiries',
  requireAuth,
  requireRole('SUPER_ADMIN', 'AGENCY_ADMIN', 'MANAGER', 'STAFF')
);

adminInquiriesRouter.get('/inquiries', inquiriesController.listAdminInquiriesHandler);
adminInquiriesRouter.get('/inquiries/resources', inquiriesController.listTeamResourcesHandler);
adminInquiriesRouter.get('/inquiries/:id', inquiriesController.getAdminInquiryHandler);
adminInquiriesRouter.patch(
  '/inquiries/:id/status',
  inquiriesController.updateAdminInquiryStatusHandler
);
adminInquiriesRouter.post(
  '/inquiries/:id/quotations',
  inquiriesController.createQuotationHandler
);
