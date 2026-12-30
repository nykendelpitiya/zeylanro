-- ============================================================================
-- Migration 014: Direct Admin Email Replies (inquiry_replies)
-- ZEYLANRO Travel & Tour Management Platform (PostgreSQL Manual SQL)
-- Links each staff reply to inquiries(id), users(id), and email_notifications(id)
-- so the Admin Dashboard displays live delivery badges (QUEUED / SENT / FAILED).
-- ============================================================================

CREATE TABLE IF NOT EXISTS inquiry_replies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id UUID NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
  inquiry_id UUID NOT NULL REFERENCES inquiries(id) ON DELETE CASCADE,
  replied_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  email_notification_id UUID REFERENCES email_notifications(id) ON DELETE SET NULL,
  subject VARCHAR(255) NOT NULL,
  body TEXT NOT NULL CHECK (char_length(body) <= 5000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_inquiry_replies_inquiry_created
  ON inquiry_replies (inquiry_id, created_at ASC);

CREATE INDEX IF NOT EXISTS idx_inquiry_replies_agency_inquiry
  ON inquiry_replies (agency_id, inquiry_id, created_at DESC);
