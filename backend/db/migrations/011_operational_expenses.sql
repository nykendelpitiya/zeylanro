-- ============================================================================
-- Migration 011: Operational Expenses & Financial Analytics
-- ZEYLANRO Travel & Tour Management Platform (PostgreSQL Manual SQL)
-- Reuses ENUM from 001_init_core.sql:
--   expense_category ('FUEL', 'MAINTENANCE', 'REPAIR', 'DRIVER',
--                     'GUIDE', 'PARKING_TOLL', 'ACCOMMODATION', 'OTHER')
-- ============================================================================

CREATE TABLE IF NOT EXISTS operational_expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id UUID NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
  booking_id UUID REFERENCES bookings(id) ON DELETE SET NULL,
  vehicle_id UUID REFERENCES vehicles(id) ON DELETE SET NULL,
  driver_id UUID REFERENCES drivers(id) ON DELETE SET NULL,
  guide_id UUID REFERENCES tour_guides(id) ON DELETE SET NULL,
  recorded_by UUID REFERENCES users(id) ON DELETE SET NULL,
  category expense_category NOT NULL DEFAULT 'OTHER',
  amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
  currency VARCHAR(10) NOT NULL DEFAULT 'LKR',
  expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
  description TEXT NOT NULL,
  receipt_reference VARCHAR(120),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_expenses_agency_date
  ON operational_expenses (agency_id, expense_date DESC);

CREATE INDEX IF NOT EXISTS idx_expenses_agency_category
  ON operational_expenses (agency_id, category, expense_date DESC);

CREATE INDEX IF NOT EXISTS idx_expenses_booking_id
  ON operational_expenses (booking_id)
  WHERE booking_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_expenses_vehicle_id
  ON operational_expenses (vehicle_id)
  WHERE vehicle_id IS NOT NULL;

DROP TRIGGER IF EXISTS trg_operational_expenses_updated_at ON operational_expenses;
CREATE TRIGGER trg_operational_expenses_updated_at
  BEFORE UPDATE ON operational_expenses
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
