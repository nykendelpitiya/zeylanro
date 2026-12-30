import type {
  AgencySettingsDto,
  ApiSuccessResponse,
  AuditLogsResponseDto,
  CreateStaffUserInput,
  StaffUserDto,
  UpdateAgencySettingsInput,
  UpdateStaffUserInput,
} from '@zeylanro/shared';
import { apiFetch } from '@/services/api-client';

export async function fetchAdminUsers(): Promise<StaffUserDto[]> {
  const res = await apiFetch<ApiSuccessResponse<StaffUserDto[]>>('/admin/users', {
    method: 'GET',
    cache: 'no-store',
  });
  return res.data;
}

export async function createAdminUser(input: CreateStaffUserInput): Promise<StaffUserDto> {
  const res = await apiFetch<ApiSuccessResponse<StaffUserDto>>('/admin/users', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return res.data;
}

export async function updateAdminUser(
  userId: string,
  input: UpdateStaffUserInput
): Promise<StaffUserDto> {
  const res = await apiFetch<ApiSuccessResponse<StaffUserDto>>(
    `/admin/users/${encodeURIComponent(userId)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(input),
    }
  );
  return res.data;
}

export async function fetchAgencySettings(): Promise<AgencySettingsDto> {
  const res = await apiFetch<ApiSuccessResponse<AgencySettingsDto>>('/admin/settings', {
    method: 'GET',
    cache: 'no-store',
  });
  return res.data;
}

export async function updateAgencySettings(
  input: UpdateAgencySettingsInput
): Promise<AgencySettingsDto> {
  const res = await apiFetch<ApiSuccessResponse<AgencySettingsDto>>('/admin/settings', {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
  return res.data;
}

export async function fetchAuditLogs(filters?: {
  action?: string;
  entityType?: string;
  startDate?: string;
  endDate?: string;
  limit?: number;
  offset?: number;
}): Promise<AuditLogsResponseDto> {
  const sp = new URLSearchParams();
  if (filters?.action && filters.action !== 'ALL') sp.set('action', filters.action);
  if (filters?.entityType && filters.entityType !== 'ALL') sp.set('entityType', filters.entityType);
  if (filters?.startDate) sp.set('startDate', filters.startDate);
  if (filters?.endDate) sp.set('endDate', filters.endDate);
  if (filters?.limit) sp.set('limit', String(filters.limit));
  if (filters?.offset) sp.set('offset', String(filters.offset));
  const qs = sp.toString() ? `?${sp.toString()}` : '';
  const res = await apiFetch<ApiSuccessResponse<AuditLogsResponseDto>>(`/admin/audit-logs${qs}`, {
    method: 'GET',
    cache: 'no-store',
  });
  return res.data;
}
