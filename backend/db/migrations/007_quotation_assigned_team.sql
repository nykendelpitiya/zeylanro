-- ============================================================================
-- Migration 007: Assign Vehicle, Driver & Tour Guide to Quotations
-- ZEYLANRO Travel & Tour Management Platform (PostgreSQL Manual SQL)
-- ============================================================================

ALTER TABLE quotations
  ADD COLUMN IF NOT EXISTS vehicle_id UUID REFERENCES vehicles(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS driver_id UUID REFERENCES drivers(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS guide_id UUID REFERENCES tour_guides(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_quotations_vehicle ON quotations(vehicle_id);
CREATE INDEX IF NOT EXISTS idx_quotations_driver ON quotations(driver_id);
CREATE INDEX IF NOT EXISTS idx_quotations_guide ON quotations(guide_id);
