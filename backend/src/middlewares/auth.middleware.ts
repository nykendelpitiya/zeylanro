import type { NextFunction, Request, Response } from 'express';
import {
  AUTH_COOKIE_NAME,
  type AuthUserProfile,
  type UserRole,
} from '@zeylanro/shared';
import { AppError } from './error.middleware';
import { verifyAuthToken } from '../utils/token';
import { findActiveUserWithAgencyById } from '../modules/auth/auth.repo';

declare global {
  namespace Express {
    interface Request {
      authUser?: AuthUserProfile;
    }
  }
}

/**
 * Verifies the HttpOnly JWT session cookie and confirms the staff account
 * and its agency are still active in PostgreSQL.
 */
export async function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const rawCookie: unknown = req.cookies?.[AUTH_COOKIE_NAME];
    if (typeof rawCookie !== 'string' || rawCookie.length === 0) {
      throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');
    }

    const payload = verifyAuthToken(rawCookie);
    if (!payload) {
      throw new AppError('Session is invalid or expired.', 401, 'INVALID_SESSION');
    }

    const user = await findActiveUserWithAgencyById(payload.sub);
    if (!user) {
      throw new AppError(
        'Account is inactive or no longer exists.',
        401,
        'ACCOUNT_INACTIVE'
      );
    }

    req.authUser = user;
    next();
  } catch (err) {
    next(err);
  }
}

/**
 * Enforces Role-Based Access Control (RBAC) on protected staff routes.
 */
export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.authUser) {
      next(new AppError('Authentication required.', 401, 'UNAUTHORIZED'));
      return;
    }

    if (!allowedRoles.includes(req.authUser.role)) {
      next(
        new AppError(
          'You do not have permission to perform this action.',
          403,
          'FORBIDDEN'
        )
      );
      return;
    }

    next();
  };
}
