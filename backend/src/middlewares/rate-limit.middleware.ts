import { rateLimit } from 'express-rate-limit';
import type { ApiErrorResponse } from '@zeylanro/shared';

function rateLimitPayload(message: string): ApiErrorResponse {
  return {
    success: false,
    error: {
      code: 'RATE_LIMITED',
      message,
    },
  };
}

export const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 15,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: rateLimitPayload(
    'Too many login attempts from this IP. Please wait 15 minutes and try again.'
  ),
});

export const passwordResetRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 6,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: rateLimitPayload(
    'Too many password reset requests. Please try again in 15 minutes.'
  ),
});
