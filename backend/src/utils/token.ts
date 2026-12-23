import crypto from 'crypto';
import type { CookieOptions } from 'express';
import jwt, { type SignOptions } from 'jsonwebtoken';
import type { UserRole } from '@zeylanro/shared';
import { env } from '../config/env';

export interface AuthJwtPayload {
  sub: string;
  agencyId: string;
  role: UserRole;
}

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export function signAuthToken(payload: AuthJwtPayload): string {
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  };
  return jwt.sign(payload, env.JWT_SECRET, options);
}

export function verifyAuthToken(token: string): AuthJwtPayload | null {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    if (
      typeof decoded === 'object' &&
      decoded !== null &&
      typeof decoded.sub === 'string' &&
      typeof (decoded as Record<string, unknown>).agencyId === 'string' &&
      typeof (decoded as Record<string, unknown>).role === 'string'
    ) {
      return {
        sub: decoded.sub,
        agencyId: (decoded as Record<string, unknown>).agencyId as string,
        role: (decoded as Record<string, unknown>).role as UserRole,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function generateSecureToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString('hex');
}

export function hashToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export function getAuthCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SEVEN_DAYS_MS,
  };
}

export function getClearAuthCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  };
}
