import { z } from 'zod';
import { USER_ROLES, type UserRole } from './auth.schema';
import { SUPPORTED_CURRENCIES, type SupportedCurrency } from './finance.schema';

function sanitizeWhatsappNumber(raw: string): string {
  // Strip spaces, plus signs (+), hyphens (-), and parentheses so https://wa.me/<number> never breaks
  return raw.replace(/[\s+\-()]/g, '').trim();
}

// ============================================================================
// Staff Management Schemas & DTOs
// ============================================================================

export const createStaffUserSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(150),
  email: z
    .string()
    .trim()
    .email('Valid email address is required')
    .max(255)
    .transform((v) => v.toLowerCase()),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128),
  role: z.enum(USER_ROLES),
});

export type CreateStaffUserInput = z.infer<typeof createStaffUserSchema>;

export const updateStaffUserSchema = z.object({
  fullName: z.string().trim().min(2).max(150).optional(),
  role: z.enum(USER_ROLES).optional(),
  isActive: z.boolean().optional(),
});

export type UpdateStaffUserInput = z.infer<typeof updateStaffUserSchema>;

export interface StaffUserDto {
  id: string;
  agencyId: string;
  fullName: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// Agency Settings Schemas & DTOs
// ============================================================================

export const updateAgencySettingsSchema = z.object({
  name: z.string().trim().min(2, 'Agency name is required').max(150),
  contactEmail: z
    .string()
    .trim()
    .email('Valid contact email is required')
    .max(255)
    .transform((v) => v.toLowerCase()),
  whatsappNumber: z
    .string()
    .trim()
    .max(40)
    .transform(sanitizeWhatsappNumber)
    .refine((v) => v === '' || /^\d{7,18}$/.test(v), {
      message: 'WhatsApp number must contain 7 to 18 digits (country code + number)',
    }),
  defaultCurrency: z.enum(SUPPORTED_CURRENCIES),
});

export type UpdateAgencySettingsInput = z.infer<typeof updateAgencySettingsSchema>;

export interface AgencySettingsDto {
  id: string;
  name: string;
  slug: string;
  contactEmail: string;
  whatsappNumber: string | null;
  defaultCurrency: SupportedCurrency;
  isActive: boolean;
  updatedAt: string;
}

// ============================================================================
// Immutable Audit Logs DTOs (Append-Only — No Update/Delete Endpoints)
// ============================================================================

export interface AuditLogItemDto {
  id: string;
  agencyId: string;
  actorUserId: string | null;
  actorName: string | null;
  actorEmail: string | null;
  actorRole: UserRole | null;
  action: string;
  entityType: string;
  entityId: string | null;
  metadata: Record<string, unknown>;
  ipAddress: string | null;
  createdAt: string;
}

export interface AuditLogsResponseDto {
  items: AuditLogItemDto[];
  total: number;
  limit: number;
  offset: number;
  availableActions: string[];
  availableEntityTypes: string[];
}
