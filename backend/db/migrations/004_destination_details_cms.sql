-- ============================================================================
-- Migration 004: Full Admin CMS Fields for Destination Details
-- Adds hero_image_url, GPS coords_label, Sri Lanka map_pin_x / map_pin_y,
-- and structured nearby_places JSONB array to destinations.
-- ============================================================================

ALTER TABLE destinations
  ADD COLUMN IF NOT EXISTS hero_image_url TEXT,
  ADD COLUMN IF NOT EXISTS coords_label VARCHAR(80),
  ADD COLUMN IF NOT EXISTS map_pin_x NUMERIC(5, 2) CHECK (map_pin_x IS NULL OR (map_pin_x >= 0 AND map_pin_x <= 100)),
  ADD COLUMN IF NOT EXISTS map_pin_y NUMERIC(5, 2) CHECK (map_pin_y IS NULL OR (map_pin_y >= 0 AND map_pin_y <= 100)),
  ADD COLUMN IF NOT EXISTS nearby_places JSONB NOT NULL DEFAULT '[]'::jsonb;
