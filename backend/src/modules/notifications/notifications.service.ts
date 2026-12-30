import type {
  AdminNotificationsResponseDto,
  EmailNotificationLogDto,
} from '@zeylanro/shared';
import * as notificationsRepo from './notifications.repo';

export async function listAdminNotifications(
  agencyId: string,
  status?: string
): Promise<AdminNotificationsResponseDto> {
  return notificationsRepo.findAdminNotifications(agencyId, status);
}

export async function resendNotification(params: {
  agencyId: string;
  actorUserId: string;
  ipAddress: string | null;
  notificationId: string;
}): Promise<EmailNotificationLogDto> {
  return notificationsRepo.requeueNotificationByAdmin(params);
}

export async function cancelNotification(params: {
  agencyId: string;
  actorUserId: string;
  ipAddress: string | null;
  notificationId: string;
}): Promise<EmailNotificationLogDto> {
  return notificationsRepo.cancelNotificationByAdmin(params);
}

export async function triggerManualAlertsCheck(): Promise<{
  alertsQueued: number;
  processed: number;
  sent: number;
  failed: number;
}> {
  const alertsQueued = await notificationsRepo.enqueueIdempotentStaffAlerts();
  const dispatch = await notificationsRepo.processDueNotificationsBatch(25);
  return { alertsQueued, ...dispatch };
}
