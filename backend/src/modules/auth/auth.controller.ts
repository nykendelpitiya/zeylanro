import type { NextFunction, Request, Response } from 'express';
import {
  AUTH_COOKIE_NAME,
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  type ApiSuccessResponse,
  type AuthSessionResponse,
  type ForgotPasswordResponse,
} from '@zeylanro/shared';
import {
  getAuthCookieOptions,
  getClearAuthCookieOptions,
} from '../../utils/token';
import { recordAuthAuditLog } from './auth.repo';
import {
  loginStaffUser,
  requestStaffPasswordReset,
  resetStaffPassword,
} from './auth.service';

function extractClientIp(req: Request): string | null {
  return req.ip ?? req.socket.remoteAddress ?? null;
}

export async function handleLogin(
  req: Request,
  res: Response<ApiSuccessResponse<AuthSessionResponse>>,
  next: NextFunction
): Promise<void> {
  try {
    const input = loginSchema.parse(req.body);
    const { user, token } = await loginStaffUser(input, extractClientIp(req));

    res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());
    res.status(200).json({
      success: true,
      data: { user },
    });
  } catch (err) {
    next(err);
  }
}

export async function handleLogout(
  req: Request,
  res: Response<ApiSuccessResponse<{ message: string }>>,
  next: NextFunction
): Promise<void> {
  try {
    if (req.authUser) {
      await recordAuthAuditLog({
        agencyId: req.authUser.agencyId,
        actorUserId: req.authUser.id,
        action: 'AUTH_LOGOUT',
        ipAddress: extractClientIp(req),
      }).catch(() => undefined);
    }

    res.clearCookie(AUTH_COOKIE_NAME, getClearAuthCookieOptions());
    res.status(200).json({
      success: true,
      data: { message: 'Signed out successfully.' },
    });
  } catch (err) {
    next(err);
  }
}

export function handleGetMe(
  req: Request,
  res: Response<ApiSuccessResponse<AuthSessionResponse>>
): void {
  res.status(200).json({
    success: true,
    data: { user: req.authUser! },
  });
}

export async function handleForgotPassword(
  req: Request,
  res: Response<ApiSuccessResponse<ForgotPasswordResponse>>,
  next: NextFunction
): Promise<void> {
  try {
    const input = forgotPasswordSchema.parse(req.body);
    const result = await requestStaffPasswordReset(input, extractClientIp(req));

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

export async function handleResetPassword(
  req: Request,
  res: Response<ApiSuccessResponse<{ message: string }>>,
  next: NextFunction
): Promise<void> {
  try {
    const input = resetPasswordSchema.parse(req.body);
    const result = await resetStaffPassword(input, extractClientIp(req));

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
}
