export const EMAIL_NOTIFICATION_STATUSES = [
  'QUEUED',
  'SENT',
  'FAILED',
  'CANCELLED',
] as const;

export type EmailNotificationStatus = (typeof EMAIL_NOTIFICATION_STATUSES)[number];

export const EMAIL_TEMPLATE_KEYS = [
  'INQUIRY_RECEIVED_TOURIST',
  'INQUIRY_RECEIVED_ADMIN',
  'INQUIRY_DIRECT_REPLY',
  'QUOTATION_LINK_SENT',
  'QUOTATION_RESPONSE_ALERT',
  'BOOKING_CONFIRMED',
  'TRIP_REMINDER',
  'DRIVER_LICENSE_EXPIRY',
  'VEHICLE_MAINTENANCE_UPCOMING',
  'QUOTATION_EXPIRING',
] as const;

export type EmailTemplateKey = (typeof EMAIL_TEMPLATE_KEYS)[number];

export interface EmailNotificationLogDto {
  id: string;
  agencyId: string;
  bookingId: string | null;
  bookingReference: string | null;
  quotationId: string | null;
  quoteNumber: string | null;
  recipientEmail: string;
  templateKey: string;
  subject: string;
  /** Sensitive tokens/links are always masked before leaving the backend */
  maskedSummary: string;
  status: EmailNotificationStatus;
  retryCount: number;
  errorMessage: string | null;
  scheduledFor: string;
  lastAttemptAt: string | null;
  sentAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface EmailNotificationCountsDto {
  total: number;
  queued: number;
  sent: number;
  failed: number;
  cancelled: number;
}

export interface AdminNotificationsResponseDto {
  counts: EmailNotificationCountsDto;
  items: EmailNotificationLogDto[];
}
