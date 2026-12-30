import type { PoolClient } from 'pg';
import type {
  AdminNotificationsResponseDto,
  EmailNotificationLogDto,
  EmailNotificationStatus,
  EmailTemplateKey,
} from '@zeylanro/shared';
import { query, withTransaction } from '../../config/db';
import { env } from '../../config/env';
import { AppError } from '../../middlewares/error.middleware';
import { sendRenderedHtmlEmail } from '../../utils/mailer';
import {
  buildMaskedPayloadSummary,
  renderNotificationEmailHtml,
} from './notifications.templates';

interface NotificationRow {
  id: string;
  agency_id: string;
  booking_id: string | null;
  b_ref: string | null;
  quotation_id: string | null;
  q_num: string | null;
  recipient_email: string;
  reply_to_email: string | null;
  template_key: string;
  subject: string;
  payload: Record<string, unknown>;
  status: EmailNotificationStatus;
  retry_count: number;
  error_message: string | null;
  scheduled_for: Date | string;
  last_attempt_at: Date | string | null;
  sent_at: Date | string | null;
  created_at: Date | string;
  updated_at: Date | string;
}

interface ClaimedNotificationRow {
  id: string;
  recipient_email: string;
  reply_to_email: string | null;
  template_key: string;
  subject: string;
  payload: Record<string, unknown>;
  retry_count: number;
}

function toIso(val: Date | string): string {
  return val instanceof Date ? val.toISOString() : new Date(val).toISOString();
}

function mapLogRow(row: NotificationRow): EmailNotificationLogDto {
  const payloadObj =
    row.payload && typeof row.payload === 'object' ? row.payload : ({} as Record<string, unknown>);
  return {
    id: row.id,
    agencyId: row.agency_id,
    bookingId: row.booking_id,
    bookingReference: row.b_ref,
    quotationId: row.quotation_id,
    quoteNumber: row.q_num,
    recipientEmail: row.recipient_email,
    templateKey: row.template_key,
    subject: row.subject,
    maskedSummary: buildMaskedPayloadSummary(row.template_key, payloadObj),
    status: row.status,
    retryCount: Number(row.retry_count ?? 0),
    errorMessage: row.error_message,
    scheduledFor: toIso(row.scheduled_for),
    lastAttemptAt: row.last_attempt_at ? toIso(row.last_attempt_at) : null,
    sentAt: row.sent_at ? toIso(row.sent_at) : null,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
}

export interface EnqueueNotificationParams {
  agencyId: string;
  bookingId?: string | null;
  quotationId?: string | null;
  recipientEmail: string;
  replyToEmail?: string | null;
  templateKey: EmailTemplateKey;
  subject: string;
  payload: Record<string, unknown>;
  scheduledFor?: Date | string;
}

/**
 * Inserts a QUEUED email notification inside an existing transaction (or standalone).
 * Non-blocking: caller commits immediately and lets the async worker/cron deliver via Brevo SMTP.
 */
export async function enqueueNotification(
  params: EnqueueNotificationParams,
  client?: PoolClient
): Promise<string> {
  const sql = `
    INSERT INTO email_notifications (
      agency_id, booking_id, quotation_id, recipient_email, reply_to_email,
      template_key, subject, payload, status, scheduled_for
    ) VALUES (
      $1, $2::uuid, $3::uuid, $4, $5,
      $6, $7, $8::jsonb, 'QUEUED'::email_status, COALESCE($9::timestamptz, NOW())
    )
    RETURNING id
  `;
  const values = [
    params.agencyId,
    params.bookingId ?? null,
    params.quotationId ?? null,
    params.recipientEmail.trim().toLowerCase(),
    params.replyToEmail?.trim().toLowerCase() ?? null,
    params.templateKey,
    params.subject,
    JSON.stringify(params.payload),
    params.scheduledFor
      ? params.scheduledFor instanceof Date
        ? params.scheduledFor.toISOString()
        : params.scheduledFor
      : null,
  ];

  const res = client
    ? await client.query<{ id: string }>(sql, values)
    : await query<{ id: string }>(sql, values);

  return res.rows[0]!.id;
}

/**
 * Cancels all pending QUEUED reminders for a booking inside the cancellation/reschedule transaction.
 */
export async function cancelQueuedBookingReminders(
  client: PoolClient,
  bookingId: string,
  reason: string
): Promise<number> {
  const res = await client.query(
    `UPDATE email_notifications
     SET status = 'CANCELLED'::email_status,
         error_message = $2,
         updated_at = NOW()
     WHERE booking_id = $1
       AND status = 'QUEUED'::email_status`,
    [bookingId, reason]
  );
  return res.rowCount ?? 0;
}

/**
 * Schedules a TRIP_REMINDER for start_date - TRIP_REMINDER_HOURS_BEFORE (default 48h)
 * only if that reminder time is still in the future.
 */
export async function enqueueTripReminderIfFuture(
  client: PoolClient,
  params: {
    agencyId: string;
    bookingId: string;
    recipientEmail: string;
    bookingReference: string;
    touristName: string;
    tourTitle: string;
    startDate: string;
    endDate: string;
    vehicleLabel: string | null;
    driverLabel: string | null;
    driverPhone: string | null;
    guideLabel: string | null;
  }
): Promise<string | null> {
  // Compute start_date 08:00 local-ish UTC minus lead hours
  const startDt = new Date(`${params.startDate}T08:00:00Z`);
  const reminderDt = new Date(
    startDt.getTime() - env.TRIP_REMINDER_HOURS_BEFORE * 60 * 60 * 1000
  );

  if (reminderDt.getTime() <= Date.now()) {
    return null;
  }

  return enqueueNotification(
    {
      agencyId: params.agencyId,
      bookingId: params.bookingId,
      recipientEmail: params.recipientEmail,
      templateKey: 'TRIP_REMINDER',
      subject: `Upcoming Trip Reminder (${params.bookingReference}) — ZEYLANRO Travels`,
      payload: {
        bookingReference: params.bookingReference,
        touristName: params.touristName,
        tourTitle: params.tourTitle,
        startDate: params.startDate,
        endDate: params.endDate,
        vehicleLabel: params.vehicleLabel,
        driverLabel: params.driverLabel,
        driverPhone: params.driverPhone,
        guideLabel: params.guideLabel,
      },
      scheduledFor: reminderDt,
    },
    client
  );
}

/**
 * Concurrency-safe batch dispatcher using PostgreSQL FOR UPDATE SKIP LOCKED.
 * Prevents duplicate email delivery across overlapping cron ticks or multiple instances.
 * Automatically retries FAILED rows up to EMAIL_MAX_RETRIES (default 3).
 */
export async function processDueNotificationsBatch(batchSize = 25): Promise<{
  processed: number;
  sent: number;
  failed: number;
}> {
  let processed = 0;
  let sent = 0;
  let failed = 0;

  await withTransaction(async (client) => {
    const dueRes = await client.query<ClaimedNotificationRow>(
      `SELECT id, recipient_email, reply_to_email, template_key, subject, payload, retry_count
       FROM email_notifications
       WHERE (
         (status = 'QUEUED'::email_status AND scheduled_for <= NOW())
         OR (
           status = 'FAILED'::email_status
           AND retry_count < $1
           AND COALESCE(last_attempt_at, updated_at) <= NOW() - INTERVAL '5 minutes'
         )
       )
       ORDER BY scheduled_for ASC
       LIMIT $2
       FOR UPDATE SKIP LOCKED`,
      [env.EMAIL_MAX_RETRIES, batchSize]
    );

    for (const row of dueRes.rows) {
      processed += 1;
      try {
        const html = renderNotificationEmailHtml(
          row.template_key,
          row.payload && typeof row.payload === 'object' ? row.payload : {}
        );
        const result = await sendRenderedHtmlEmail({
          to: row.recipient_email,
          replyTo: row.reply_to_email,
          subject: row.subject,
          html,
        });

        if (!result.delivered) {
          throw new Error(result.skippedReason ?? 'SMTP transport not configured');
        }

        await client.query(
          `UPDATE email_notifications
           SET status = 'SENT'::email_status,
               sent_at = NOW(),
               last_attempt_at = NOW(),
               error_message = NULL,
               updated_at = NOW()
           WHERE id = $1`,
          [row.id]
        );
        sent += 1;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unknown SMTP delivery error';
        await client.query(
          `UPDATE email_notifications
           SET status = 'FAILED'::email_status,
               retry_count = retry_count + 1,
               last_attempt_at = NOW(),
               error_message = $2,
               updated_at = NOW()
           WHERE id = $1`,
          [row.id, msg.slice(0, 1000)]
        );
        failed += 1;
      }
    }
  });

  return { processed, sent, failed };
}

/**
 * Idempotent recurring staff alerts using SQL NOT EXISTS deduplication:
 * 1. Driver licenses expiring within 30 days (7-day dedupe window)
 * 2. Vehicle maintenance blocks starting within 48 hours (24-hour dedupe window)
 * 3. Sent/Viewed quotations expiring within 24 hours (24-hour dedupe window)
 */
export async function enqueueIdempotentStaffAlerts(): Promise<number> {
  let queuedCount = 0;

  // 1. Driver License Expiry Alerts (trailing 7-day idempotency guard)
  const driverRes = await query(
    `INSERT INTO email_notifications (
       agency_id, recipient_email, template_key, subject, payload, status, scheduled_for
     )
     SELECT
       d.agency_id,
       COALESCE(NULLIF(TRIM(a.contact_email), ''), $1),
       'DRIVER_LICENSE_EXPIRY',
       'Driver License Renewal Alert: ' || d.full_name || ' — ZEYLANRO',
       jsonb_build_object(
         'entityId', d.id::text,
         'entityLabel', d.full_name,
         'licenseNumber', d.license_number,
         'expiryDate', TO_CHAR(d.license_expiry_date, 'YYYY-MM-DD'),
         'daysRemaining', (d.license_expiry_date - CURRENT_DATE)
       ),
       'QUEUED'::email_status,
       NOW()
     FROM drivers d
     JOIN agencies a ON a.id = d.agency_id AND a.is_active = TRUE
     WHERE d.status = 'ACTIVE'::staff_resource_status
       AND d.license_expiry_date <= CURRENT_DATE + INTERVAL '30 days'
       AND NOT EXISTS (
         SELECT 1 FROM email_notifications en
         WHERE en.agency_id = d.agency_id
           AND en.template_key = 'DRIVER_LICENSE_EXPIRY'
           AND en.payload->>'entityId' = d.id::text
           AND en.status IN ('QUEUED'::email_status, 'SENT'::email_status)
           AND en.created_at >= NOW() - INTERVAL '7 days'
       )`,
    [env.AGENCY_NOTIFICATION_EMAIL]
  );
  queuedCount += driverRes.rowCount ?? 0;

  // 2. Upcoming Vehicle Maintenance Blocks (trailing 24-hour idempotency guard)
  const maintRes = await query(
    `INSERT INTO email_notifications (
       agency_id, recipient_email, template_key, subject, payload, status, scheduled_for
     )
     SELECT
       v.agency_id,
       COALESCE(NULLIF(TRIM(a.contact_email), ''), $1),
       'VEHICLE_MAINTENANCE_UPCOMING',
       'Upcoming Maintenance: ' || v.name || ' (' || v.registration_number || ') — ZEYLANRO',
       jsonb_build_object(
         'entityId', mb.id::text,
         'entityLabel', v.name || ' (' || v.registration_number || ')',
         'startDate', TO_CHAR(mb.start_date, 'YYYY-MM-DD'),
         'endDate', TO_CHAR(mb.end_date, 'YYYY-MM-DD'),
         'reason', mb.reason
       ),
       'QUEUED'::email_status,
       NOW()
     FROM vehicle_maintenance_blocks mb
     JOIN vehicles v ON v.id = mb.vehicle_id
     JOIN agencies a ON a.id = v.agency_id AND a.is_active = TRUE
     WHERE mb.start_date BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '2 days'
       AND NOT EXISTS (
         SELECT 1 FROM email_notifications en
         WHERE en.agency_id = v.agency_id
           AND en.template_key = 'VEHICLE_MAINTENANCE_UPCOMING'
           AND en.payload->>'entityId' = mb.id::text
           AND en.status IN ('QUEUED'::email_status, 'SENT'::email_status)
           AND en.created_at >= NOW() - INTERVAL '24 hours'
       )`,
    [env.AGENCY_NOTIFICATION_EMAIL]
  );
  queuedCount += maintRes.rowCount ?? 0;

  // 3. Expiring Quotations within 24 hours (trailing 24-hour idempotency guard)
  const quoteRes = await query(
    `INSERT INTO email_notifications (
       agency_id, quotation_id, recipient_email, template_key, subject, payload, status, scheduled_for
     )
     SELECT
       q.agency_id,
       q.id,
       COALESCE(NULLIF(TRIM(a.contact_email), ''), $1),
       'QUOTATION_EXPIRING',
       'Quotation Expiring Soon (' || q.quote_number || ') — ZEYLANRO',
       jsonb_build_object(
         'entityId', q.id::text,
         'quoteNumber', q.quote_number,
         'title', q.title,
         'customerName', i.full_name,
         'validUntil', TO_CHAR(q.valid_until, 'YYYY-MM-DD')
       ),
       'QUEUED'::email_status,
       NOW()
     FROM quotations q
     JOIN inquiries i ON i.id = q.inquiry_id
     JOIN agencies a ON a.id = q.agency_id AND a.is_active = TRUE
     WHERE q.status IN ('SENT'::quotation_status, 'VIEWED'::quotation_status)
       AND q.valid_until > NOW()
       AND q.valid_until <= NOW() + INTERVAL '24 hours'
       AND NOT EXISTS (
         SELECT 1 FROM email_notifications en
         WHERE en.agency_id = q.agency_id
           AND en.template_key = 'QUOTATION_EXPIRING'
           AND en.payload->>'entityId' = q.id::text
           AND en.status IN ('QUEUED'::email_status, 'SENT'::email_status)
           AND en.created_at >= NOW() - INTERVAL '24 hours'
       )`,
    [env.AGENCY_NOTIFICATION_EMAIL]
  );
  queuedCount += quoteRes.rowCount ?? 0;

  return queuedCount;
}

/**
 * Admin Portal delivery log listing scoped strictly to session agency_id.
 */
export async function findAdminNotifications(
  agencyId: string,
  statusFilter?: string
): Promise<AdminNotificationsResponseDto> {
  const params: unknown[] = [agencyId];
  let statusClause = '';

  if (statusFilter && ['QUEUED', 'SENT', 'FAILED', 'CANCELLED'].includes(statusFilter)) {
    params.push(statusFilter);
    statusClause = `AND n.status = $${params.length}::email_status`;
  }

  const [countsRes, listRes] = await Promise.all([
    query<{
      total: string | number;
      queued: string | number;
      sent: string | number;
      failed: string | number;
      cancelled: string | number;
    }>(
      `SELECT
         COUNT(*)::int AS total,
         COUNT(*) FILTER (WHERE status = 'QUEUED'::email_status)::int AS queued,
         COUNT(*) FILTER (WHERE status = 'SENT'::email_status)::int AS sent,
         COUNT(*) FILTER (WHERE status = 'FAILED'::email_status)::int AS failed,
         COUNT(*) FILTER (WHERE status = 'CANCELLED'::email_status)::int AS cancelled
       FROM email_notifications
       WHERE agency_id = $1`,
      [agencyId]
    ),
    query<NotificationRow>(
      `SELECT
         n.id, n.agency_id, n.booking_id, b.booking_reference AS b_ref,
         n.quotation_id, q.quote_number AS q_num,
         n.recipient_email, n.reply_to_email, n.template_key, n.subject,
         n.payload, n.status, n.retry_count, n.error_message,
         n.scheduled_for, n.last_attempt_at, n.sent_at, n.created_at, n.updated_at
       FROM email_notifications n
       LEFT JOIN bookings b ON b.id = n.booking_id AND b.agency_id = n.agency_id
       LEFT JOIN quotations q ON q.id = n.quotation_id AND q.agency_id = n.agency_id
       WHERE n.agency_id = $1
       ${statusClause}
       ORDER BY n.created_at DESC
       LIMIT 150`,
      params
    ),
  ]);

  const c = countsRes.rows[0];
  return {
    counts: {
      total: Number(c?.total ?? 0),
      queued: Number(c?.queued ?? 0),
      sent: Number(c?.sent ?? 0),
      failed: Number(c?.failed ?? 0),
      cancelled: Number(c?.cancelled ?? 0),
    },
    items: listRes.rows.map(mapLogRow),
  };
}

/**
 * Manual Admin Resend: resets status to QUEUED, clears error_message, logs audit_logs,
 * and returns the updated record so the service can immediately trigger async dispatch.
 */
export async function requeueNotificationByAdmin(params: {
  agencyId: string;
  actorUserId: string;
  ipAddress: string | null;
  notificationId: string;
}): Promise<EmailNotificationLogDto> {
  await withTransaction(async (client) => {
    const res = await client.query<{ id: string; template_key: string; recipient_email: string }>(
      `UPDATE email_notifications
       SET status = 'QUEUED'::email_status,
           scheduled_for = NOW(),
           error_message = NULL,
           updated_at = NOW()
       WHERE id = $1 AND agency_id = $2
       RETURNING id, template_key, recipient_email`,
      [params.notificationId, params.agencyId]
    );

    const row = res.rows[0];
    if (!row) {
      throw new AppError('Notification record not found.', 404, 'NOT_FOUND');
    }

    await client.query(
      `INSERT INTO audit_logs (agency_id, actor_user_id, action, entity_type, entity_id, metadata, ip_address)
       VALUES ($1, $2, 'NOTIFICATION_RESENT', 'email_notification', $3, $4::jsonb, $5)`,
      [
        params.agencyId,
        params.actorUserId,
        params.notificationId,
        JSON.stringify({
          templateKey: row.template_key,
          recipientEmail: row.recipient_email,
        }),
        params.ipAddress,
      ]
    );
  });

  // Immediately run one dispatch pass so admin sees live delivery result
  await processDueNotificationsBatch(10);

  const list = await findAdminNotifications(params.agencyId);
  const found = list.items.find((n) => n.id === params.notificationId);
  if (!found) throw new AppError('Notification record not found.', 404, 'NOT_FOUND');
  return found;
}

/**
 * Manual Admin Cancel for QUEUED reminders (with audit logging).
 */
export async function cancelNotificationByAdmin(params: {
  agencyId: string;
  actorUserId: string;
  ipAddress: string | null;
  notificationId: string;
}): Promise<EmailNotificationLogDto> {
  await withTransaction(async (client) => {
    const res = await client.query<{ id: string; template_key: string }>(
      `UPDATE email_notifications
       SET status = 'CANCELLED'::email_status,
           error_message = 'Cancelled manually by admin',
           updated_at = NOW()
       WHERE id = $1 AND agency_id = $2 AND status = 'QUEUED'::email_status
       RETURNING id, template_key`,
      [params.notificationId, params.agencyId]
    );

    if (!res.rows[0]) {
      throw new AppError(
        'Only queued notifications can be cancelled (or record not found).',
        400,
        'CANNOT_CANCEL'
      );
    }

    await client.query(
      `INSERT INTO audit_logs (agency_id, actor_user_id, action, entity_type, entity_id, metadata, ip_address)
       VALUES ($1, $2, 'NOTIFICATION_CANCELLED', 'email_notification', $3, $4::jsonb, $5)`,
      [
        params.agencyId,
        params.actorUserId,
        params.notificationId,
        JSON.stringify({ templateKey: res.rows[0].template_key }),
        params.ipAddress,
      ]
    );
  });

  const list = await findAdminNotifications(params.agencyId);
  const found = list.items.find((n) => n.id === params.notificationId);
  if (!found) throw new AppError('Notification record not found.', 404, 'NOT_FOUND');
  return found;
}
