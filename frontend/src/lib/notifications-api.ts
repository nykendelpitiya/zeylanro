import type {
  AdminNotificationsResponseDto,
  ApiSuccessResponse,
  EmailNotificationLogDto,
} from '@zeylanro/shared';
import { apiFetch } from '@/services/api-client';

export async function fetchAdminNotifications(
  status?: string
): Promise<AdminNotificationsResponseDto> {
  const qs = status && status !== 'ALL' ? `?status=${encodeURIComponent(status)}` : '';
  const res = await apiFetch<ApiSuccessResponse<AdminNotificationsResponseDto>>(
    `/admin/notifications${qs}`,
    { method: 'GET', cache: 'no-store' }
  );
  return res.data;
}

export async function resendAdminNotification(
  notificationId: string
): Promise<EmailNotificationLogDto> {
  const res = await apiFetch<ApiSuccessResponse<EmailNotificationLogDto>>(
    `/admin/notifications/${encodeURIComponent(notificationId)}/resend`,
    { method: 'POST' }
  );
  return res.data;
}

export async function cancelAdminNotification(
  notificationId: string
): Promise<EmailNotificationLogDto> {
  const res = await apiFetch<ApiSuccessResponse<EmailNotificationLogDto>>(
    `/admin/notifications/${encodeURIComponent(notificationId)}/cancel`,
    { method: 'POST' }
  );
  return res.data;
}

export async function runNotificationCycleNow(): Promise<{
  alertsQueued: number;
  processed: number;
  sent: number;
  failed: number;
}> {
  const res = await apiFetch<
    ApiSuccessResponse<{
      alertsQueued: number;
      processed: number;
      sent: number;
      failed: number;
    }>
  >('/admin/notifications/run-cycle', { method: 'POST' });
  return res.data;
}
