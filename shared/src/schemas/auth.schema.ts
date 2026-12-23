import { z } from 'zod';

export const AUTH_COOKIE_NAME = 'zeylanro_session';

export const USER_ROLES = [
  'SUPER_ADMIN',
  'AGENCY_ADMIN',
  'MANAGER',
  'STAFF',
] as const;

export const userRoleSchema = z.enum(USER_ROLES);
export type UserRole = z.infer<typeof userRoleSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid work email address').max(255),
  password: z.string().min(1, 'Password is required').max(128),
  expectedRole: userRoleSchema.optional(),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const ROLE_DASHBOARD_PATHS: Record<UserRole, string> = {
  SUPER_ADMIN: '/dashboard/super-admin',
  AGENCY_ADMIN: '/dashboard/admin',
  MANAGER: '/dashboard/manager',
  STAFF: '/dashboard/staff',
};

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Please enter a valid work email address').max(255),
});
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(32, 'Invalid or malformed reset token').max(256),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password is too long')
    .regex(/[A-Z]/, 'Password must include at least one uppercase letter')
    .regex(/[a-z]/, 'Password must include at least one lowercase letter')
    .regex(/[0-9]/, 'Password must include at least one number'),
});
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

export interface AuthAgencySummary {
  id: string;
  name: string;
  slug: string;
  defaultCurrency: string;
}

export interface AuthUserProfile {
  id: string;
  agencyId: string;
  fullName: string;
  email: string;
  role: UserRole;
  lastLoginAt: string | null;
  agency: AuthAgencySummary;
}

export interface AuthSessionResponse {
  user: AuthUserProfile;
}

export interface ForgotPasswordResponse {
  message: string;
  /** Returned only in non-production environments to simplify local testing without SMTP */
  devResetUrl?: string;
}
