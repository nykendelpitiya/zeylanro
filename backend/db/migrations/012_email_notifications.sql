-- ============================================================================
-- Migration 012: Automated Email Notifications & Scheduled Trip Reminders
-- ZEYLANRO Travel & Tour Management Platform (PostgreSQL Manual SQL)
-- Reuses ENUM from 001_init_core.sql:
--   email_status ('QUEUED', 'SENT', 'FAILED', 'CANCELLED')
-- ============================================================================

CREATE TABLE IF NOT EXISTS email_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id UUID NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
  booking_id UUID REFERENCES bookings(id) ON DELETE SET NULL,
  quotation_id UUID REFERENCES quotations(id) ON DELETE SET NULL,
  recipient_email VARCHAR(255) NOT NULL,
  reply_to_email VARCHAR(255),
  template_key VARCHAR(64) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  status email_status NOT NULL DEFAULT 'QUEUED',
  retry_count SMALLINT NOT NULL DEFAULT 0 CHECK (retry_count >= 0),
  error_message TEXT,
  scheduled_for TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_attempt_at TIMESTAMPTZ,
  sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Fast index for FOR UPDATE SKIP LOCKED cron worker polling
CREATE INDEX IF NOT EXISTS idx_email_notifications_due_queue
  ON email_notifications (status, scheduled_for ASC)
  WHERE status IN ('QUEUED', 'FAILED');

CREATE INDEX IF NOT EXISTS idx_email_notifications_agency_created
  ON email_notifications (agency_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_email_notifications_booking_queued
  ON email_notifications (booking_id)
  WHERE booking_id IS NOT NULL AND status = 'QUEUED';

-- Index to accelerate NOT EXISTS idempotency checks for recurring staff alerts
CREATE INDEX IF NOT EXISTS idx_email_notifications_idempotency
  ON email_notifications (agency_id, template_key, (payload->>'entityId'), created_at DESC)
  WHERE status IN ('QUEUED', 'SENT');

DROP TRIGGER IF EXISTS trg_email_notifications_updated_at ON email_notifications;
CREATE TRIGGER trg_email_notifications_updated_at
  BEFORE UPDATE ON email_notifications
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
