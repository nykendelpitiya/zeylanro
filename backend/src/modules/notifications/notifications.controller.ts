import type { Request, Response } from 'express';
import type {
  AdminNotificationsResponseDto,
  ApiSuccessResponse,
  EmailNotificationLogDto,
} from '@zeylanro/shared';
import { AppError } from '../../middlewares/error.middleware';
import * as notificationsService from './notifications.service';

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function getClientIp(req: Request): string | null {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0]!.trim();
  }
  return req.ip ?? null;
}

export async function listAdminNotificationsController(
  req: Request,
  res: Response
): Promise<void> {
  const status = typeof req.query.status === 'string' ? req.query.status : undefined;
  const data = await notificationsService.listAdminNotifications(req.authUser!.agency.id, status);
  const payload: ApiSuccessResponse<AdminNotificationsResponseDto> = {
    success: true,
    data,
  };
  res.json(payload);
}

export async function resendNotificationController(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id ?? '');
  if (!uuidRegex.test(id)) {
    throw new AppError('Invalid notification ID.', 400, 'INVALID_ID');
  }

  const data = await notificationsService.resendNotification({
    agencyId: req.authUser!.agency.id,
    actorUserId: req.authUser!.id,
    ipAddress: getClientIp(req),
    notificationId: id,
  });

  const payload: ApiSuccessResponse<EmailNotificationLogDto> = {
    success: true,
    data,
  };
  res.json(payload);
}

export async function cancelNotificationController(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id ?? '');
  if (!uuidRegex.test(id)) {
    throw new AppError('Invalid notification ID.', 400, 'INVALID_ID');
  }

  const data = await notificationsService.cancelNotification({
    agencyId: req.authUser!.agency.id,
    actorUserId: req.authUser!.id,
    ipAddress: getClientIp(req),
    notificationId: id,
  });

  const payload: ApiSuccessResponse<EmailNotificationLogDto> = {
    success: true,
    data,
  };
  res.json(payload);
}

export async function runAlertsCheckController(_req: Request, res: Response): Promise<void> {
  const data = await notificationsService.triggerManualAlertsCheck();
  res.json({ success: true, data });
}
