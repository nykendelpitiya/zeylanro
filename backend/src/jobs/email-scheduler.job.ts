import cron, { type ScheduledTask } from 'node-cron';
import { env } from '../config/env';
import { logger } from '../utils/logger';
import {
  enqueueIdempotentStaffAlerts,
  processDueNotificationsBatch,
} from '../modules/notifications/notifications.repo';

let dispatchTask: ScheduledTask | null = null;
let alertsTask: ScheduledTask | null = null;
let drainInFlight = false;

/**
 * Non-blocking fire-and-forget trigger called right after a transaction commits
 * a new QUEUED email notification, so immediate emails send in the background
 * without slowing down HTTP responses.
 */
export function triggerNotificationDrainAsync(): void {
  setImmediate(() => {
    if (drainInFlight) return;
    drainInFlight = true;
    void processDueNotificationsBatch(25)
      .then((res) => {
        if (res.processed > 0) {
          logger.info('Background email dispatch cycle finished', res);
        }
      })
      .catch((err) => {
        logger.error('Background email dispatch cycle failed', {
          message: err instanceof Error ? err.message : String(err),
        });
      })
      .finally(() => {
        drainInFlight = false;
      });
  });
}

export function startEmailScheduler(): void {
  if (dispatchTask || alertsTask) return;

  dispatchTask = cron.schedule(env.EMAIL_CRON_SCHEDULE, () => {
    triggerNotificationDrainAsync();
  });

  alertsTask = cron.schedule(env.ALERTS_CRON_SCHEDULE, () => {
    void enqueueIdempotentStaffAlerts()
      .then((queued) => {
        if (queued > 0) {
          logger.info('Idempotent staff alerts queued', { queued });
          triggerNotificationDrainAsync();
        }
      })
      .catch((err) => {
        logger.error('Scheduled staff alerts check failed', {
          message: err instanceof Error ? err.message : String(err),
        });
      });
  });

  logger.info('Email notification & reminder scheduler started', {
    dispatchCron: env.EMAIL_CRON_SCHEDULE,
    alertsCron: env.ALERTS_CRON_SCHEDULE,
  });
}

export function stopEmailScheduler(): void {
  dispatchTask?.stop();
  alertsTask?.stop();
  dispatchTask = null;
  alertsTask = null;
}
