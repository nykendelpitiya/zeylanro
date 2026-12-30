import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { env } from '../../config/env';
import { requireAuth, requireRole } from '../../middlewares/auth.middleware';
import {
  deleteReviewController,
  listAdminReviewsController,
  listPublicReviewsController,
  moderateReviewStatusController,
  submitPublicReviewController,
} from './reviews.controller';

const publicReviewLimiter = rateLimit({
  windowMs: env.REVIEW_RATE_LIMIT_WINDOW_MS,
  max: env.REVIEW_RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMITED',
      message: 'You have submitted too many reviews recently. Please try again later.',
    },
  },
});

export const publicReviewsRouter = Router();
publicReviewsRouter.get('/reviews', listPublicReviewsController);
publicReviewsRouter.post('/reviews', publicReviewLimiter, submitPublicReviewController);

// Strict RBAC: Only AGENCY_ADMIN and SUPER_ADMIN may moderate or delete public testimonials
export const adminReviewsRouter = Router();
adminReviewsRouter.use('/reviews', requireAuth, requireRole('SUPER_ADMIN', 'AGENCY_ADMIN'));
adminReviewsRouter.get('/reviews', listAdminReviewsController);
adminReviewsRouter.patch('/reviews/:id/status', moderateReviewStatusController);
adminReviewsRouter.delete('/reviews/:id', deleteReviewController);
