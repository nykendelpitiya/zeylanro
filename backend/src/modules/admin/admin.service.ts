import bcrypt from 'bcryptjs';
import type {
  AgencySettingsDto,
  AuditLogsResponseDto,
  CreateStaffUserInput,
  StaffUserDto,
  UpdateAgencySettingsInput,
  UpdateStaffUserInput,
  UserRole,
} from '@zeylanro/shared';
import { AppError } from '../../middlewares/error.middleware';
import * as adminRepo from './admin.repo';

export async function listStaffUsers(agencyId: string): Promise<StaffUserDto[]> {
  return adminRepo.findAgencyStaffUsers(agencyId);
}

export async function createStaffUser(params: {
  agencyId: string;
  actorUserId: string;
  actorRole: UserRole;
  ipAddress: string | null;
  input: CreateStaffUserInput;
}): Promise<StaffUserDto> {
  // Anti-Privilege Escalation: AGENCY_ADMIN cannot create SUPER_ADMIN accounts
  if (params.actorRole !== 'SUPER_ADMIN' && params.input.role === 'SUPER_ADMIN') {
    throw new AppError(
      'Only a Super Admin can create a Super Admin account.',
      403,
      'PRIVILEGE_ESCALATION_BLOCKED'
    );
  }

  const passwordHash = await bcrypt.hash(params.input.password, 12);

  return adminRepo.createStaffUserTransaction({
    agencyId: params.agencyId,
    actorUserId: params.actorUserId,
    ipAddress: params.ipAddress,
    fullName: params.input.fullName,
    email: params.input.email,
    passwordHash,
    role: params.input.role,
  });
}

export async function updateStaffUser(params: {
  agencyId: string;
  actorUserId: string;
  actorRole: UserRole;
  ipAddress: string | null;
  targetUserId: string;
  input: UpdateStaffUserInput;
}): Promise<StaffUserDto> {
  // 1. Anti-Privilege Escalation: AGENCY_ADMIN cannot promote anyone to SUPER_ADMIN
  if (params.actorRole !== 'SUPER_ADMIN' && params.input.role === 'SUPER_ADMIN') {
    throw new AppError(
      'Only a Super Admin can assign the Super Admin role.',
      403,
      'PRIVILEGE_ESCALATION_BLOCKED'
    );
  }

  // 2. Self-Lockout Block: Users cannot deactivate themselves or change their own role
  if (params.targetUserId === params.actorUserId) {
    if (params.input.isActive === false) {
      throw new AppError(
        'You cannot deactivate your own administrator account.',
        400,
        'SELF_DEACTIVATION_BLOCKED'
      );
    }
    if (params.input.role !== undefined && params.input.role !== params.actorRole) {
      throw new AppError(
        'You cannot change your own role. Ask another administrator to update your role.',
        400,
        'SELF_ROLE_CHANGE_BLOCKED'
      );
    }
  }

  return adminRepo.updateStaffUserTransaction(params);
}

export async function getAgencySettings(agencyId: string): Promise<AgencySettingsDto> {
  return adminRepo.findAgencySettings(agencyId);
}

export async function updateAgencySettings(params: {
  agencyId: string;
  actorUserId: string;
  ipAddress: string | null;
  input: UpdateAgencySettingsInput;
}): Promise<AgencySettingsDto> {
  return adminRepo.updateAgencySettingsTransaction(params);
}

export async function listAuditLogs(
  agencyId: string,
  filters: {
    action?: string;
    entityType?: string;
    actorUserId?: string;
    startDate?: string;
    endDate?: string;
    limit?: number;
    offset?: number;
  }
): Promise<AuditLogsResponseDto> {
  const limit = Math.min(Math.max(1, filters.limit ?? 30), 100);
  const offset = Math.max(0, filters.offset ?? 0);
  return adminRepo.findAuditLogs(agencyId, {
    ...filters,
    limit,
    offset,
  });
}
