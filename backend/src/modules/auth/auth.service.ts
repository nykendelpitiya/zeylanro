import bcrypt from 'bcryptjs';
import type {
  AuthUserProfile,
  ForgotPasswordInput,
  ForgotPasswordResponse,
  LoginInput,
  ResetPasswordInput,
} from '@zeylanro/shared';
import { env } from '../../config/env';
import { AppError } from '../../middlewares/error.middleware';
import { logger } from '../../utils/logger';
import {
  generateSecureToken,
  hashToken,
  signAuthToken,
} from '../../utils/token';
import {
  consumeResetTokenAndUpdatePassword,
  createPasswordResetToken,
  findUserWithAgencyByEmail,
  recordAuthAuditLog,
  updateLastLoginAt,
} from './auth.repo';

const BCRYPT_SALT_ROUNDS = 12;
const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

export async function loginStaffUser(
  input: LoginInput,
  ipAddress: string | null
): Promise<{ user: AuthUserProfile; token: string }> {
  const record = await findUserWithAgencyByEmail(input.email);

  if (!record) {
    throw new AppError(
      'Invalid email address or password.',
      401,
      'INVALID_CREDENTIALS'
    );
  }

  const passwordValid = await bcrypt.compare(input.password, record.passwordHash);
  if (!passwordValid) {
    throw new AppError(
      'Invalid email address or password.',
      401,
      'INVALID_CREDENTIALS'
    );
  }

  if (!record.isActive || !record.agencyIsActive) {
    throw new AppError(
      'This staff account is currently deactivated. Contact your agency administrator.',
      403,
      'ACCOUNT_DISABLED'
    );
  }

  if (input.expectedRole && record.profile.role !== input.expectedRole) {
    throw new AppError(
      'Your account does not match the selected role. Please go back and select your assigned role.',
      403,
      'ROLE_MISMATCH'
    );
  }

  const lastLoginAt = await updateLastLoginAt(record.profile.id);
  const updatedProfile: AuthUserProfile = {
    ...record.profile,
    lastLoginAt,
  };

  const token = signAuthToken({
    sub: updatedProfile.id,
    agencyId: updatedProfile.agencyId,
    role: updatedProfile.role,
  });

  await recordAuthAuditLog({
    agencyId: updatedProfile.agencyId,
    actorUserId: updatedProfile.id,
    action: 'AUTH_LOGIN',
    ipAddress,
  }).catch((err: unknown) => {
    logger.warn('Failed to write AUTH_LOGIN audit log', {
      message: err instanceof Error ? err.message : 'Unknown error',
    });
  });

  return { user: updatedProfile, token };
}

export async function requestStaffPasswordReset(
  input: ForgotPasswordInput,
  ipAddress: string | null
): Promise<ForgotPasswordResponse> {
  const genericMessage =
    'If an active staff account exists for that email, a password reset link has been generated.';

  const record = await findUserWithAgencyByEmail(input.email);
  if (!record || !record.isActive || !record.agencyIsActive) {
    return { message: genericMessage };
  }

  const rawToken = generateSecureToken(32);
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);

  await createPasswordResetToken(record.profile.id, tokenHash, expiresAt);

  await recordAuthAuditLog({
    agencyId: record.profile.agencyId,
    actorUserId: record.profile.id,
    action: 'AUTH_PASSWORD_RESET_REQUESTED',
    ipAddress,
  }).catch(() => undefined);

  const resetUrl = `${env.FRONTEND_URL.replace(/\/$/, '')}/reset-password?token=${encodeURIComponent(rawToken)}`;

  if (env.NODE_ENV !== 'production') {
    logger.info('Development password reset link generated', {
      email: record.profile.email,
      resetUrl,
    });
    return {
      message: genericMessage,
      devResetUrl: resetUrl,
    };
  }

  return { message: genericMessage };
}

export async function resetStaffPassword(
  input: ResetPasswordInput,
  ipAddress: string | null
): Promise<{ message: string }> {
  const tokenHash = hashToken(input.token);
  const newPasswordHash = await bcrypt.hash(input.newPassword, BCRYPT_SALT_ROUNDS);

  const updated = await consumeResetTokenAndUpdatePassword(
    tokenHash,
    newPasswordHash
  );

  if (!updated) {
    throw new AppError(
      'This password reset link is invalid or has expired. Please request a new one.',
      400,
      'INVALID_RESET_TOKEN'
    );
  }

  await recordAuthAuditLog({
    agencyId: updated.agencyId,
    actorUserId: updated.userId,
    action: 'AUTH_PASSWORD_RESET',
    ipAddress,
  }).catch(() => undefined);

  return {
    message: 'Your password has been updated. You can now sign in with your new password.',
  };
}
