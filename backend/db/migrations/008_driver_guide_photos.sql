-- ============================================================================
-- Migration 008: Driver & Tour Guide Profile Photos
-- ZEYLANRO Travel & Tour Management Platform (PostgreSQL Manual SQL)
-- ============================================================================

ALTER TABLE drivers
  ADD COLUMN IF NOT EXISTS photo_url TEXT;

ALTER TABLE tour_guides
  ADD COLUMN IF NOT EXISTS photo_url TEXT;
